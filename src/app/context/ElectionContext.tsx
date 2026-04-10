import React, { createContext, useContext, useState, useCallback } from 'react';

export type ElectionStatus = 'inactive' | 'active' | 'voting' | 'closed';

export interface Election {
  name: string;
  totalElectors: number;       // total de eleitores cadastrados
  createdAt: string;
  lastVoteAt: string | null;
  totalVotes: number;
  status: ElectionStatus;
  closedAt: string | null;
}

export interface Candidate {
  id: string;
  number: string; // 2-digit string e.g. "01", "13"
  name: string;
  info: string;
  photo: string | null; // base64 data URL
  color?: string;       // custom chart color (hex)
}

interface ElectionContextType {
  election: Election | null;
  candidates: Candidate[];
  votes: Record<string, number>;
  createElection: (name: string, totalElectors: number) => void;
  addCandidate: (c: Omit<Candidate, 'id'>) => { success: boolean; error?: string };
  editCandidate: (id: string, c: Omit<Candidate, 'id'>) => { success: boolean; error?: string };
  deleteCandidate: (id: string) => void;
  startVoting: () => void;
  castVote: (key: string) => void;
  endElection: () => void;
  newElection: () => void;
}

const ElectionContext = createContext<ElectionContextType | null>(null);

const STORAGE_KEY = 'urna_eletronica_data';

interface StoredData {
  election: Election | null;
  candidates: Candidate[];
  votes: Record<string, number>;
}

function loadData(): StoredData {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored) as StoredData;
      // Migrate old data: ensure totalElectors exists
      if (parsed.election && parsed.election.totalElectors == null) {
        parsed.election.totalElectors = 0;
      }
      return parsed;
    }
  } catch {}
  return { election: null, candidates: [], votes: {} };
}

function saveData(data: StoredData) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (e) {
    console.error('Falha ao salvar dados', e);
  }
}

export async function compressImage(file: File, maxSize = 320): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      let w = img.width, h = img.height;
      if (w > h) { h = Math.round(h * maxSize / w); w = maxSize; }
      else { w = Math.round(w * maxSize / h); h = maxSize; }
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d')!;
      ctx.drawImage(img, 0, 0, w, h);
      resolve(canvas.toDataURL('image/jpeg', 0.82));
    };
    img.onerror = reject;
    img.src = URL.createObjectURL(file);
  });
}

export function ElectionProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<StoredData>(loadData);

  const update = useCallback((updater: (prev: StoredData) => StoredData) => {
    setData(prev => {
      const next = updater(prev);
      saveData(next);
      return next;
    });
  }, []);

  const createElection = useCallback((name: string, totalElectors: number) => {
    update(() => ({
      election: {
        name,
        totalElectors,
        createdAt: new Date().toISOString(),
        lastVoteAt: null,
        totalVotes: 0,
        status: 'active',
        closedAt: null,
      },
      candidates: [],
      votes: {},
    }));
  }, [update]);

  const addCandidate = useCallback((c: Omit<Candidate, 'id'>): { success: boolean; error?: string } => {
    const existing = loadData().candidates;
    if (existing.some(x => x.number === c.number)) {
      return { success: false, error: `Número ${c.number} já está em uso por outro candidato.` };
    }
    if (existing.some(x => x.name.trim().toLowerCase() === c.name.trim().toLowerCase())) {
      return { success: false, error: `O candidato "${c.name}" já está cadastrado.` };
    }
    update(prev => ({
      ...prev,
      candidates: [...prev.candidates, { ...c, id: crypto.randomUUID() }],
    }));
    return { success: true };
  }, [update]);

  const editCandidate = useCallback((id: string, c: Omit<Candidate, 'id'>): { success: boolean; error?: string } => {
    const existing = loadData().candidates.filter(x => x.id !== id);
    if (existing.some(x => x.number === c.number)) {
      return { success: false, error: `Número ${c.number} já está em uso por outro candidato.` };
    }
    if (existing.some(x => x.name.trim().toLowerCase() === c.name.trim().toLowerCase())) {
      return { success: false, error: `O candidato "${c.name}" já está cadastrado.` };
    }
    update(prev => ({
      ...prev,
      candidates: prev.candidates.map(x => x.id === id ? { ...c, id } : x),
    }));
    return { success: true };
  }, [update]);

  const deleteCandidate = useCallback((id: string) => {
    update(prev => ({ ...prev, candidates: prev.candidates.filter(x => x.id !== id) }));
  }, [update]);

  const startVoting = useCallback(() => {
    update(prev => ({
      ...prev,
      election: prev.election ? { ...prev.election, status: 'voting' } : null,
    }));
  }, [update]);

  const castVote = useCallback((key: string) => {
    update(prev => ({
      ...prev,
      election: prev.election ? {
        ...prev.election,
        lastVoteAt: new Date().toISOString(),
        totalVotes: prev.election.totalVotes + 1,
      } : null,
      votes: { ...prev.votes, [key]: (prev.votes[key] || 0) + 1 },
    }));
  }, [update]);

  const endElection = useCallback(() => {
    update(prev => ({
      ...prev,
      election: prev.election ? {
        ...prev.election,
        status: 'closed',
        closedAt: new Date().toISOString(),
      } : null,
    }));
  }, [update]);

  const newElection = useCallback(() => {
    update(() => ({ election: null, candidates: [], votes: {} }));
  }, [update]);

  return (
    <ElectionContext.Provider value={{
      election: data.election,
      candidates: data.candidates,
      votes: data.votes,
      createElection,
      addCandidate,
      editCandidate,
      deleteCandidate,
      startVoting,
      castVote,
      endElection,
      newElection,
    }}>
      {children}
    </ElectionContext.Provider>
  );
}

export function useElection() {
  const ctx = useContext(ElectionContext);
  if (!ctx) throw new Error('useElection must be used within ElectionProvider');
  return ctx;
}
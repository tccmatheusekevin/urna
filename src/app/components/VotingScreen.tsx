import { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router';
import { useElection, Candidate } from '../context/ElectionContext';
import { LogOut, User } from 'lucide-react';
import AppHeader from './AppHeader';
import { useTheme } from '../context/ThemeContext';

type VoteMode = 'idle' | 'typing' | 'branco' | 'confirmed';

function playSound(type: 'click' | 'corrige' | 'confirm') {
  try {
    const ctx = new AudioContext();
    const configs = {
      click:   { freq: 880,  dur: 0.08, vol: 0.2, wave: 'square'  as OscillatorType },
      corrige: { freq: 330,  dur: 0.25, vol: 0.3, wave: 'square'  as OscillatorType },
      confirm: { freq: 1047, dur: 0.4,  vol: 0.35, wave: 'sine'   as OscillatorType },
    };
    const { freq, dur, vol, wave } = configs[type];
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain); gain.connect(ctx.destination);
    osc.frequency.value = freq; osc.type = wave;
    gain.gain.setValueAtTime(vol, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
    osc.start(); osc.stop(ctx.currentTime + dur);

    if (type === 'confirm') {
      const o2 = ctx.createOscillator(); const g2 = ctx.createGain();
      o2.connect(g2); g2.connect(ctx.destination);
      o2.frequency.value = 1319; o2.type = 'sine';
      g2.gain.setValueAtTime(0.25, ctx.currentTime + 0.15);
      g2.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.55);
      o2.start(ctx.currentTime + 0.15); o2.stop(ctx.currentTime + 0.55);
    }
  } catch {}
}

export default function VotingScreen() {
  const navigate = useNavigate();
  const { election, candidates, castVote } = useElection();
  const { theme } = useTheme();

  const [digits, setDigits] = useState('');
  const [mode, setMode] = useState<VoteMode>('idle');
  const [countdown, setCountdown] = useState(3);
  const [showExit, setShowExit] = useState(false);
  const countdownRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (!election || election.status !== 'voting') navigate('/');
  }, [election, navigate]);

  useEffect(() => {
    document.documentElement.requestFullscreen?.().catch(() => {});
    return () => { if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {}); };
  }, []);

  useEffect(() => {
    if (mode !== 'confirmed') return;
    setCountdown(3);
    countdownRef.current = setInterval(() => {
      setCountdown(prev => {
        if (prev <= 1) {
          clearInterval(countdownRef.current!);
          setDigits(''); setMode('idle');
          return 3;
        }
        return prev - 1;
      });
    }, 1000);
    return () => { if (countdownRef.current) clearInterval(countdownRef.current); };
  }, [mode]);

  const candidate: Candidate | null =
    digits.length === 2 ? (candidates.find(c => c.number === digits) ?? null) : null;

  const handleDigit = useCallback((d: string) => {
    if (mode === 'confirmed' || mode === 'branco') return;
    if (digits.length >= 2) return;
    playSound('click');
    setDigits(prev => prev + d);
    setMode('typing');
  }, [mode, digits]);

  const handleCorrige = useCallback(() => {
    if (mode === 'confirmed') return;
    playSound('corrige');
    setDigits(''); setMode('idle');
  }, [mode]);

  const handleBranco = useCallback(() => {
    if (mode === 'confirmed') return;
    playSound('click');
    setDigits(''); setMode('branco');
  }, [mode]);

  const handleConfirma = useCallback(() => {
    if (mode === 'confirmed' || mode === 'idle') return;
    if (mode === 'typing' && digits.length < 2) return;
    const voteKey = mode === 'branco' ? 'branco' : (candidate ? candidate.number : 'nulo');
    playSound('confirm');
    castVote(voteKey);
    setMode('confirmed');
  }, [mode, digits, candidate, castVote]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key >= '0' && e.key <= '9') { handleDigit(e.key); return; }
      if (e.key === 'Enter') { handleConfirma(); return; }
      if (['Backspace', 'Delete', 'Escape'].includes(e.key)) { handleCorrige(); return; }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [handleDigit, handleConfirma, handleCorrige]);

  const d0 = digits[0] ?? null;
  const d1 = digits[1] ?? null;
  const isConfirmed = mode === 'confirmed';
  const isBranco = mode === 'branco';
  const isNotFound = digits.length === 2 && !candidate;
  const canConfirm = !isConfirmed && (isBranco || (mode === 'typing' && digits.length === 2));

  return (
    <div className="fixed inset-0 flex flex-col select-none overflow-hidden" style={{ background: theme.urnaColor }}>
      {/* Header */}
      <AppHeader showSettings={false} />

      {/* Subtle exit button */}
      <button
        onClick={() => setShowExit(true)}
        className="absolute right-3 z-20 text-white/30 hover:text-white/70 p-2 rounded-lg transition-colors"
        style={{ top: '70px' }}
        title="Sair da urna"
      >
        <LogOut className="w-4 h-4" />
      </button>

      {/* Main urna container — fills space below header */}
      <div className="flex flex-1 overflow-hidden" style={{ padding: '12px' }}>
        <div
          className="flex w-full h-full mx-auto"
          style={{ maxWidth: '960px' }}
        >

          {/* ── LEFT PANEL: Keypad ── */}
          <div className="flex flex-col bg-[#111] w-[38%] flex-shrink-0 p-5 gap-4">
            {/* Numeric keypad */}
            <div className="grid grid-cols-3 gap-3 flex-1">
              {['1','2','3','4','5','6','7','8','9'].map(n => (
                <NumKey
                  key={n}
                  label={n}
                  onClick={() => handleDigit(n)}
                  disabled={isConfirmed || isBranco || digits.length >= 2}
                />
              ))}
              <div />
              <NumKey
                label="0"
                onClick={() => handleDigit('0')}
                disabled={isConfirmed || isBranco || digits.length >= 2}
              />
              <div />
            </div>

            {/* Action buttons */}
            <div className="grid grid-cols-3 gap-2">
              <button
                onClick={handleBranco}
                disabled={isConfirmed}
                className="py-3 rounded bg-white text-black font-bold text-sm hover:bg-gray-100 active:brightness-90 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
              >
                BRANCO
              </button>
              <button
                onClick={handleCorrige}
                disabled={isConfirmed}
                className="py-3 rounded bg-orange-500 text-white font-bold text-sm hover:bg-orange-600 active:brightness-90 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
              >
                CORRIGE
              </button>
              <button
                onClick={handleConfirma}
                disabled={!canConfirm}
                className={`py-3 rounded font-bold text-sm text-white transition-all active:brightness-90
                  ${canConfirm
                    ? 'bg-[#1a7a1a] hover:bg-green-700'
                    : 'bg-[#1a7a1a] opacity-30 cursor-not-allowed'
                  }`}
              >
                CONFIRMA
              </button>
            </div>

            {/* Logo area */}
            <div className="rounded flex items-center justify-center py-3 text-white text-xs font-semibold tracking-wide" style={{ background: theme.resultsBg || '#cc0000' }}>
              URNA ELETRÔNICA — SIMULADOR
            </div>
          </div>

          {/* ── RIGHT PANEL: Info ── */}
          <div className="flex flex-col bg-white flex-1 overflow-hidden">

            {isConfirmed ? (
              /* ── Confirmed state ── */
              <div className="flex-1 flex flex-col items-center justify-center gap-4 bg-white">
                <div className="text-green-600 text-8xl">✓</div>
                <div className="font-bold text-gray-800 text-2xl">VOTO REGISTRADO</div>
                <div className="text-gray-500 text-base">
                  {isBranco ? 'Voto em Branco' : candidate ? candidate.name : 'Voto Nulo'}
                </div>
                <div className="text-gray-400 text-sm mt-2 animate-pulse">
                  Próximo eleitor em {countdown}s...
                </div>
              </div>
            ) : (
              <>
                {/* Candidate photo — top, full width */}
                <div className="w-full bg-gray-100 border-b border-gray-200 overflow-hidden flex items-center justify-center flex-shrink-0" style={{ height: '45%' }}>
                  {isBranco ? (
                    <div className="flex flex-col items-center gap-2 text-gray-400">
                      <span className="text-5xl">⬜</span>
                      <span className="text-sm">Voto em Branco</span>
                    </div>
                  ) : candidate?.photo ? (
                    <img
                      src={candidate.photo}
                      alt={candidate.name}
                      className="w-full h-full object-cover"
                    />
                  ) : candidate ? (
                    <div className="flex flex-col items-center gap-2 text-gray-400">
                      <User className="w-16 h-16" />
                      <span className="text-sm">Sem foto</span>
                    </div>
                  ) : isNotFound ? (
                    <div className="flex flex-col items-center gap-2 text-red-400">
                      <span className="text-5xl">✗</span>
                      <span className="text-sm font-semibold">Número inválido</span>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center gap-2 text-gray-300">
                      <User className="w-16 h-16" />
                      <span className="text-sm">Imagem do concorrente</span>
                    </div>
                  )}
                </div>

                {/* Bottom section: info + hints */}
                <div className="flex flex-col flex-1 overflow-hidden">
                  <div className="flex flex-col px-5 pt-3 pb-2 flex-1 min-h-0">
                    {/* Mode / election label */}
                    <div className="text-[#cc0000] font-bold text-xs tracking-wide mb-0.5">
                      {isBranco ? 'VOTO EM BRANCO' : isNotFound ? 'NÚMERO INVÁLIDO' : 'MODO VOTAÇÃO'}
                    </div>
                    <div className="text-gray-500 text-xs mb-1">VOTE PARA</div>

                    {/* Cargo / election name */}
                    <div className="font-bold text-gray-800 text-lg mb-2 leading-tight">
                      {election?.name ?? 'Eleição'}
                    </div>

                    {/* Digit display */}
                    <div className="flex gap-3 mb-3">
                      <DigitBox value={isBranco ? 'B' : d0} />
                      <DigitBox value={isBranco ? 'R' : d1} />
                    </div>

                    {/* Candidate name */}
                    <div className="font-bold text-gray-800 text-base leading-tight truncate">
                      {isBranco
                        ? 'VOTO EM BRANCO'
                        : candidate
                          ? candidate.name
                          : isNotFound
                            ? 'Número não encontrado'
                            : digits.length === 0
                              ? '...'
                              : 'Aguardando...'
                      }
                    </div>

                    {/* Candidate details */}
                    <div className="text-gray-500 text-sm mt-1 truncate">
                      {isBranco
                        ? 'Pressione CONFIRMA para registrar'
                        : candidate
                          ? (candidate.info || ' ')
                          : isNotFound
                            ? 'Pressione CORRIGE ou CONFIRMA para Nulo'
                            : 'Digite o número do candidato no teclado'
                      }
                    </div>
                  </div>

                  {/* Divider + hints */}
                  <div className="border-t border-gray-200 px-5 py-2 flex-shrink-0">
                    <div className="text-gray-500 text-xs space-y-0.5">
                      <div><span className="font-semibold text-green-700">VERDE</span> para CONFIRMAR</div>
                      <div><span className="font-semibold text-orange-600">LARANJA</span> para CORRIGIR</div>
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Exit modal */}
      {showExit && (
        <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6">
            <h2 className="font-bold text-gray-800 text-lg mb-3">Sair da Urna</h2>
            <p className="text-gray-600 text-sm mb-5">
              Deseja sair e voltar ao painel? A votação continuará ativa.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowExit(false)}
                className="flex-1 border border-gray-300 text-gray-600 rounded-lg py-2 text-sm hover:bg-gray-50 transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={() => navigate('/')}
                className="flex-1 bg-blue-600 text-white rounded-lg py-2 text-sm font-semibold hover:bg-blue-700 transition-colors"
              >
                Sair
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function DigitBox({ value }: { value: string | null }) {
  return (
    <div
      className="flex items-center justify-center border-2 border-gray-800 bg-white"
      style={{ width: '64px', height: '80px' }}
    >
      <span className="font-bold text-gray-800" style={{ fontSize: '3rem', lineHeight: 1 }}>
        {value ?? ''}
      </span>
    </div>
  );
}

function NumKey({ label, onClick, disabled }: { label: string; onClick: () => void; disabled: boolean }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`rounded-lg font-bold text-2xl transition-all duration-75 flex items-center justify-center
        ${disabled
          ? 'bg-[#2a2a2a] text-[#444] cursor-not-allowed'
          : 'bg-[#222] text-white hover:bg-[#333] active:scale-95 cursor-pointer'
        }`}
      style={{ aspectRatio: '1/1' }}
    >
      {label}
    </button>
  );
}
import { useState } from 'react';
import { useNavigate } from 'react-router';
import { useElection } from '../context/ElectionContext';
import {
  Vote, Users, PlayCircle, StopCircle, FileText, PlusCircle, RefreshCw, Calendar, Clock, Hash,
} from 'lucide-react';
import AppHeader from './AppHeader';
import { useTheme, darken } from '../context/ThemeContext';

function formatDate(iso: string | null) {
  if (!iso) return '—';
  const d = new Date(iso);
  return d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

export default function MainScreen() {
  const navigate = useNavigate();
  const { election, candidates, endElection, newElection, startVoting, createElection } = useElection();
  const { theme } = useTheme();
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEndModal, setShowEndModal] = useState(false);
  const [showNewModal, setShowNewModal] = useState(false);
  const [electionName, setElectionName] = useState('');
  const [totalElectors, setTotalElectors] = useState('');
  const [nameError, setNameError] = useState('');
  const [electorError, setElectorError] = useState('');

  const status = election?.status ?? 'inactive';

  function handleCreateElection() {
    const name = electionName.trim();
    if (!name) { setNameError('Informe o nome da eleição.'); return; }
    const n = parseInt(totalElectors, 10);
    if (!totalElectors || isNaN(n) || n < 1) { setElectorError('Informe um número válido de eleitores (mínimo 1).'); return; }
    createElection(name, n);
    setShowCreateModal(false);
    setElectionName('');
    setTotalElectors('');
    setNameError('');
    setElectorError('');
  }

  function handleStartVoting() {
    if (candidates.length === 0) return alert('Cadastre pelo menos um candidato antes de iniciar a votação.');
    startVoting();
    navigate('/votar');
  }

  function handleEndElection() {
    endElection();
    setShowEndModal(false);
  }

  function handleNewElection() {
    newElection();
    setShowNewModal(false);
  }

  return (
    <div className="min-h-screen flex flex-col" style={{ background: theme.appBg }}>
      <AppHeader showSettings={true} />

      <main className="flex-1 flex items-start justify-center px-4 py-10">
        <div className="w-full max-w-2xl space-y-6">

          {/* Election card */}
          <div className="bg-white rounded-2xl shadow-2xl overflow-hidden">
            <div className="px-6 py-4 flex items-center justify-between" style={{ background: theme.primaryColor }}>
              <div className="flex items-center gap-2 text-white">
                <Vote className="w-5 h-5" />
                <span className="font-bold text-lg">
                  {election ? election.name : 'Nenhuma eleição ativa'}
                </span>
              </div>
              <StatusBadge status={status} />
            </div>

            <div className="px-6 py-5 grid grid-cols-3 gap-4 border-b border-gray-100">
              <InfoCard icon={<Calendar className="w-4 h-4" />} label="Criada em" value={formatDate(election?.createdAt ?? null)} textColor={theme.bodyText} />
              <InfoCard icon={<Clock className="w-4 h-4" />} label="Último voto" value={formatDate(election?.lastVoteAt ?? null)} textColor={theme.bodyText} />
              <InfoCard icon={<Hash className="w-4 h-4" />} label="Total de votos" value={election?.totalVotes?.toString() ?? '0'} highlight accentColor={theme.primaryColor} textColor={theme.bodyText} />
            </div>

            <div className="px-6 py-5">
              <div className="flex items-center gap-2 mb-2 text-gray-500 text-sm">
                <Users className="w-4 h-4" />
                <span style={{ color: theme.bodyText }}>Candidatos cadastrados: <strong>{candidates.length}</strong></span>
                {election?.totalElectors != null && (
                  <span className="ml-4 text-gray-400">· Eleitores: <strong className="text-gray-700">{election.totalElectors}</strong></span>
                )}
              </div>
              {candidates.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-2">
                  {candidates.map(c => (
                    <span key={c.id} className="text-xs bg-blue-50 text-blue-700 border border-blue-200 px-2 py-1 rounded-full">
                      {c.number} – {c.name}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Action buttons */}
          <div className="space-y-3">
            {status === 'inactive' && (
              <ActionBtn icon={<PlusCircle />} label="Criar Nova Eleição" bg={theme.primaryColor} onClick={() => setShowCreateModal(true)} />
            )}

            {status === 'active' && (
              <>
                <ActionBtn icon={<Users />} label="Gerenciar Candidatos" bg={theme.urnaColor} onClick={() => navigate('/candidatos')} />
                <ActionBtn icon={<PlayCircle />} label="Iniciar Votação" bg={theme.primaryColor} onClick={handleStartVoting} />
                <ActionBtn icon={<StopCircle />} label="Encerrar Eleição" bg="#dc2626" onClick={() => setShowEndModal(true)} />
              </>
            )}

            {status === 'voting' && (
              <>
                <ActionBtn icon={<Vote />} label="Abrir Urna (Votar)" bg={theme.primaryColor} onClick={() => navigate('/votar')} />
                <ActionBtn icon={<StopCircle />} label="Encerrar Eleição" bg="#dc2626" onClick={() => setShowEndModal(true)} />
              </>
            )}

            {status === 'closed' && (
              <>
                <ActionBtn icon={<FileText />} label="Ver Resultado / Relatório" bg={theme.urnaColor} onClick={() => navigate('/resultados')} />
                <ActionBtn icon={<RefreshCw />} label="Nova Eleição" bg="#d97706" onClick={() => setShowNewModal(true)} />
              </>
            )}
          </div>

          <p className="text-center text-sm mt-4 opacity-60" style={{ color: '#7eb8ff' }}>
            Sistema educativo — Nenhum dado é transmitido. Tudo fica salvo localmente neste navegador.
          </p>
        </div>
      </main>

      {/* Modal: Create election */}
      {showCreateModal && (
        <Modal title="Nova Eleição" accentColor={theme.primaryColor} onClose={() => { setShowCreateModal(false); setElectionName(''); setTotalElectors(''); setNameError(''); setElectorError(''); }}>
          <p className="text-gray-600 text-sm mb-4">Preencha os dados para criar uma nova eleição.</p>
          <label className="block text-sm font-medium text-gray-700 mb-1">Nome da eleição</label>
          <input
            autoFocus
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
            placeholder="Ex: Eleição do Grêmio Estudantil 2025"
            value={electionName}
            onChange={e => { setElectionName(e.target.value); setNameError(''); }}
            onKeyDown={e => e.key === 'Enter' && handleCreateElection()}
          />
          {nameError && <p className="text-red-500 text-xs mt-1">{nameError}</p>}
          <label className="block text-sm font-medium text-gray-700 mt-4 mb-1">Quantidade de eleitores</label>
          <input
            type="number" min={1}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
            placeholder="Ex: 120"
            value={totalElectors}
            onChange={e => { setTotalElectors(e.target.value); setElectorError(''); }}
            onKeyDown={e => e.key === 'Enter' && handleCreateElection()}
          />
          {electorError && <p className="text-red-500 text-xs mt-1">{electorError}</p>}
          <div className="flex gap-3 mt-5">
            <button onClick={() => { setShowCreateModal(false); setElectionName(''); setTotalElectors(''); setNameError(''); setElectorError(''); }} className="flex-1 border border-gray-300 text-gray-600 rounded-lg py-2 text-sm hover:bg-gray-50 transition-colors">Cancelar</button>
            <button onClick={handleCreateElection} className="flex-1 text-white rounded-lg py-2 text-sm font-semibold hover:brightness-110 transition-all" style={{ background: theme.primaryColor }}>Criar Eleição</button>
          </div>
        </Modal>
      )}

      {/* Modal: End election */}
      {showEndModal && (
        <Modal title="Encerrar Eleição" accentColor="#dc2626" onClose={() => setShowEndModal(false)}>
          <p className="text-gray-600 text-sm mb-2">Tem certeza que deseja encerrar a eleição <strong>"{election?.name}"</strong>?</p>
          <p className="text-orange-600 text-sm mb-5">⚠️ Esta ação é irreversível. Novas votações serão bloqueadas.</p>
          <div className="flex gap-3">
            <button onClick={() => setShowEndModal(false)} className="flex-1 border border-gray-300 text-gray-600 rounded-lg py-2 text-sm hover:bg-gray-50 transition-colors">Cancelar</button>
            <button onClick={handleEndElection} className="flex-1 bg-red-600 text-white rounded-lg py-2 text-sm font-semibold hover:bg-red-700 transition-colors">Encerrar Eleição</button>
          </div>
        </Modal>
      )}

      {/* Modal: New election */}
      {showNewModal && (
        <Modal title="Nova Eleição" accentColor="#d97706" onClose={() => setShowNewModal(false)}>
          <p className="text-gray-600 text-sm mb-2">Deseja iniciar uma nova eleição?</p>
          <p className="text-red-600 text-sm mb-5">⚠️ Todos os candidatos, votos e fotos serão apagados permanentemente.</p>
          <div className="flex gap-3">
            <button onClick={() => setShowNewModal(false)} className="flex-1 border border-gray-300 text-gray-600 rounded-lg py-2 text-sm hover:bg-gray-50 transition-colors">Cancelar</button>
            <button onClick={handleNewElection} className="flex-1 bg-yellow-600 text-white rounded-lg py-2 text-sm font-semibold hover:bg-yellow-700 transition-colors">Apagar Tudo e Recomeçar</button>
          </div>
        </Modal>
      )}
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, { label: string; cls: string }> = {
    inactive: { label: 'Sem eleição', cls: 'bg-gray-200 text-gray-700' },
    active: { label: 'Ativa', cls: 'bg-yellow-300 text-yellow-900' },
    voting: { label: 'Votação em andamento', cls: 'bg-green-300 text-green-900 animate-pulse' },
    closed: { label: 'Encerrada', cls: 'bg-red-200 text-red-800' },
  };
  const { label, cls } = map[status] ?? map.inactive;
  return <span className={`text-xs font-bold px-3 py-1 rounded-full ${cls}`}>{label}</span>;
}

function InfoCard({ icon, label, value, highlight, accentColor, textColor }: {
  icon: React.ReactNode; label: string; value: string; highlight?: boolean; accentColor?: string; textColor?: string;
}) {
  return (
    <div className="text-center">
      <div className="flex items-center justify-center gap-1 text-gray-400 text-xs mb-1">{icon} {label}</div>
      <div
        className="font-bold text-sm"
        style={{ color: highlight && accentColor ? accentColor : textColor ?? '#111827', fontSize: highlight ? '1.25rem' : undefined }}
      >
        {value}
      </div>
    </div>
  );
}

function ActionBtn({ icon, label, bg, onClick }: { icon: React.ReactNode; label: string; bg: string; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="w-full flex items-center gap-3 px-6 py-4 rounded-xl text-white font-semibold text-base shadow-lg transition-all duration-150 hover:brightness-110 active:brightness-90"
      style={{ background: bg }}
    >
      <span className="w-6 h-6">{icon}</span>
      {label}
    </button>
  );
}

function Modal({ title, onClose, children, accentColor }: { title: string; onClose: () => void; children: React.ReactNode; accentColor?: string }) {
  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6" onClick={e => e.stopPropagation()}>
        <h2
          className="font-bold text-gray-800 text-lg mb-4 border-b pb-3"
          style={accentColor ? { borderColor: accentColor + '33' } : undefined}
        >
          {title}
        </h2>
        {children}
      </div>
    </div>
  );
}
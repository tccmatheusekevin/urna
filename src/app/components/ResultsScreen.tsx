import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import { useElection, Candidate } from '../context/ElectionContext';
import { ArrowLeft, FileDown, Trophy, User, Loader2, Settings } from 'lucide-react';
import {
  PieChart, Pie, Cell, Tooltip, BarChart, Bar, XAxis, YAxis,
  CartesianGrid, LabelList, ResponsiveContainer,
} from 'recharts';
import PdfReportTemplate, { CandidateResult } from './PdfReportTemplate';
import { useTheme } from '../context/ThemeContext';
import { CANDIDATE_PALETTE } from './CandidateManagement';

const SPECIAL_COLORS: Record<string, string> = { branco: '#9ca3af', nulo: '#6b7280' };
const ABSENT_COLOR = '#b91c1c';

function getColor(r: CandidateResult, index: number) {
  if (r.isSpecial) return SPECIAL_COLORS[r.key] ?? '#aaa';
  // Use candidate's custom color if set, else fall back to palette
  if (r.candidate?.color) return r.candidate.color;
  return CANDIDATE_PALETTE[index % CANDIDATE_PALETTE.length];
}

function formatDate(iso: string | null) {
  if (!iso) return '—';
  return new Date(iso).toLocaleString('pt-BR', {
    day: '2-digit', month: '2-digit', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
}

export default function ResultsScreen() {
  const navigate = useNavigate();
  const { election, candidates, votes } = useElection();
  const { theme } = useTheme();
  const pdfRef = useRef<HTMLDivElement>(null);
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    if (!election || election.status !== 'closed') navigate('/');
  }, [election, navigate]);

  const totalVotes = election?.totalVotes ?? 0;
  const totalElectors = election?.totalElectors ?? 0;
  const absents = totalElectors > 0 ? Math.max(0, totalElectors - totalVotes) : 0;
  const absentsPerc = totalElectors > 0 ? (absents / totalElectors) * 100 : 0;
  const participationPerc = totalElectors > 0 ? (totalVotes / totalElectors) * 100 : 0;

  // Build full results
  const results: CandidateResult[] = candidates.map(c => ({
    candidate: c,
    key: c.number,
    label: `${c.number} – ${c.name}`,
    name: c.name,
    votes: votes[c.number] ?? 0,
    percentage: totalVotes > 0 ? ((votes[c.number] ?? 0) / totalVotes) * 100 : 0,
    isSpecial: false,
  }));
  results.push({
    candidate: null, key: 'branco', label: 'BRANCO', name: 'Branco',
    votes: votes['branco'] ?? 0,
    percentage: totalVotes > 0 ? ((votes['branco'] ?? 0) / totalVotes) * 100 : 0,
    isSpecial: true,
  });
  results.push({
    candidate: null, key: 'nulo', label: 'NULO', name: 'Nulo',
    votes: votes['nulo'] ?? 0,
    percentage: totalVotes > 0 ? ((votes['nulo'] ?? 0) / totalVotes) * 100 : 0,
    isSpecial: true,
  });

  const sorted = [...results].sort((a, b) => b.votes - a.votes);
  const regularResults = sorted.filter(r => !r.isSpecial);
  const maxVotes = regularResults[0]?.votes ?? 0;
  const winners = maxVotes > 0 ? regularResults.filter(r => r.votes === maxVotes) : [];
  const hasWinner = winners.length === 1;
  const hasTie = winners.length > 1;

  const pieData = sorted.filter(r => r.votes > 0).map((r, i) => ({
    name: r.name,
    value: r.votes,
    pct: totalElectors > 0 ? (r.votes / totalElectors) * 100 : r.percentage,
    pctOfVotes: r.percentage,
    color: getColor(r, sorted.indexOf(r)),
    isAbsent: false,
  }));

  // Add faltantes slice to pie if applicable
  if (totalElectors > 0 && absents > 0) {
    pieData.push({
      name: 'Faltantes',
      value: absents,
      pct: absentsPerc,
      pctOfVotes: 0,
      color: ABSENT_COLOR,
      isAbsent: true,
    });
  }

  const barData = sorted.map((r, i) => ({
    name: r.name.length > 14 ? r.name.slice(0, 12) + '…' : r.name,
    votes: r.votes,
    pct: r.percentage,
    color: getColor(r, i),
    isAbsent: false,
  }));

  // Add faltantes bar if applicable
  if (totalElectors > 0 && absents > 0) {
    barData.push({
      name: 'Faltantes',
      votes: absents,
      pct: absentsPerc,
      color: ABSENT_COLOR,
      isAbsent: true,
    });
  }

  async function handleGeneratePdf() {
    if (!pdfRef.current || !election) return;
    setGenerating(true);
    try {
      const html2canvas = (await import('html2canvas')).default;
      const { jsPDF } = await import('jspdf');

      // Allow charts to finish rendering (isAnimationActive=false still needs a tick)
      await new Promise(r => setTimeout(r, 300));

      const canvas = await html2canvas(pdfRef.current, {
        scale: 2,
        useCORS: true,
        allowTaint: true,
        backgroundColor: '#ffffff',
        logging: false,
        foreignObjectRendering: false,
      });

      const imgData = canvas.toDataURL('image/jpeg', 0.95);
      const pdf = new jsPDF({ orientation: 'portrait', unit: 'pt', format: 'a4' });

      const pdfW = pdf.internal.pageSize.getWidth();
      const pdfH = pdf.internal.pageSize.getHeight();

      const imgW = canvas.width;
      const imgH = canvas.height;
      const ratio = pdfW / imgW;
      const scaledH = imgH * ratio;

      let yOffset = 0;
      while (yOffset < scaledH) {
        if (yOffset > 0) pdf.addPage();

        pdf.addImage(
          imgData,
          'JPEG',
          0,
          -yOffset,
          pdfW,
          scaledH,
        );
        yOffset += pdfH;
      }

      const safeName = (election.name ?? 'eleicao').replace(/[^a-zA-Z0-9_\- ]/g, '').trim().replace(/ /g, '_');
      pdf.save(`Resultado_${safeName}.pdf`);
    } catch (err) {
      console.error('Erro ao gerar PDF:', err);
      alert('Não foi possível gerar o PDF. Tente novamente.');
    } finally {
      setGenerating(false);
    }
  }

  if (!election) return null;

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Nav header */}
      <header className="px-6 py-4 flex items-center gap-4 shadow-lg" style={{ background: theme.resultsBg }}>
        <button onClick={() => navigate('/')} className="text-white/80 hover:text-white flex items-center gap-2 text-sm transition-colors">
          <ArrowLeft className="w-5 h-5" /> Voltar
        </button>
        <div className="flex-1 text-center">
          <span className="text-white font-bold text-lg flex items-center justify-center gap-2">
            <Trophy className="w-5 h-5 text-[#FFDF00]" />
            Resultado da Eleição
          </span>
        </div>
        <button
          onClick={handleGeneratePdf}
          disabled={generating}
          className="flex items-center gap-2 disabled:opacity-60 text-white px-4 py-2 rounded-lg text-sm font-semibold transition-colors hover:brightness-110"
          style={{ background: theme.resultsAccent }}
        >
          {generating
            ? <><Loader2 className="w-4 h-4 animate-spin" /> Gerando PDF...</>
            : <><FileDown className="w-4 h-4" /> Gerar PDF</>
          }
        </button>
      </header>

      {/* ── ON-SCREEN RESULTS ── */}
      <main className="max-w-3xl mx-auto px-4 py-8 space-y-6">

        {/* Report header */}
        <div className="bg-white rounded-2xl shadow border border-gray-200 overflow-hidden">
          <div className="text-white px-6 py-5 text-center" style={{ background: theme.resultsBg }}>
            <div className="text-xs tracking-widest mb-1" style={{ color: theme.headerAccent ?? '#bfdbfe' }}>SIMULADOR EDUCATIVO DE URNA ELETRÔNICA</div>
            <div className="text-2xl font-bold">{election.name}</div>
            <div className="text-sm mt-1 opacity-70">RESULTADO OFICIAL DA APURAÇÃO</div>
          </div>
          <div className={`px-6 py-4 grid border-b border-gray-100 text-center ${totalElectors > 0 ? 'grid-cols-5' : 'grid-cols-3'} divide-x divide-gray-100`}>
            <div>
              <div className="text-xs text-gray-400 mb-1">Início</div>
              <div className="text-sm font-semibold" style={{ color: theme.bodyText }}>{formatDate(election.createdAt)}</div>
            </div>
            <div>
              <div className="text-xs text-gray-400 mb-1">Encerramento</div>
              <div className="text-sm font-semibold" style={{ color: theme.bodyText }}>{formatDate(election.closedAt)}</div>
            </div>
            <div>
              <div className="text-xs text-gray-400 mb-1">Total de Votos</div>
              <div className="text-2xl font-bold" style={{ color: theme.resultsBg }}>{totalVotes}</div>
            </div>
            {totalElectors > 0 && (
              <>
                <div>
                  <div className="text-xs text-gray-400 mb-1">Eleitores</div>
                  <div className="text-2xl font-bold text-gray-700">{totalElectors}</div>
                </div>
                <div>
                  <div className="text-xs text-gray-400 mb-1">Faltantes</div>
                  <div className={`text-2xl font-bold ${absents > 0 ? 'text-red-500' : 'text-green-600'}`}>{absents}</div>
                </div>
              </>
            )}
          </div>
          {/* Participation bar */}
          {totalElectors > 0 && (
            <div className="px-6 py-3">
              <div className="flex justify-between text-xs text-gray-500 mb-1">
                <span>Participação: <strong style={{ color: theme.resultsBg }}>{participationPerc.toFixed(1)}%</strong></span>
                <span>Abstenção: <strong className="text-red-500">{absentsPerc.toFixed(1)}%</strong></span>
              </div>
              <div className="w-full h-3 bg-gray-100 rounded-full overflow-hidden">
                <div className="h-full rounded-full" style={{ width: `${participationPerc}%`, background: theme.resultsAccent }} />
              </div>
            </div>
          )}
        </div>

        {/* Absents card */}
        {totalElectors > 0 && absents > 0 && (
          <div className="bg-red-50 border border-red-200 rounded-2xl p-5 flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center flex-shrink-0">
              <span className="text-red-600 font-bold text-lg">{absents}</span>
            </div>
            <div>
              <div className="text-red-700 font-bold">Eleitores que não votaram</div>
              <div className="text-red-500 text-sm">
                {absents} de {totalElectors} eleitores faltaram — abstenção de {absentsPerc.toFixed(1)}%
              </div>
            </div>
          </div>
        )}
        {totalElectors > 0 && absents === 0 && totalVotes > 0 && (
          <div className="bg-green-50 border border-green-200 rounded-2xl p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0 text-green-600 font-bold">✓</div>
            <div className="text-green-700 font-semibold text-sm">100% dos eleitores participaram!</div>
          </div>
        )}

        {/* Winner */}
        {hasWinner && (
          <div className="bg-gradient-to-r from-yellow-400 to-yellow-300 rounded-2xl p-5 flex items-center gap-4 shadow-lg">
            <Trophy className="w-10 h-10 text-yellow-700 flex-shrink-0" />
            <div>
              <div className="text-yellow-800 text-xs font-bold uppercase tracking-wide">Vencedor(a)</div>
              <div className="text-gray-800 font-bold text-xl">{winners[0].name}</div>
              <div className="text-yellow-700 text-sm">{winners[0].votes} votos ({winners[0].percentage.toFixed(1)}%)</div>
            </div>
            {winners[0].candidate?.photo && (
              <img src={winners[0].candidate.photo} alt="" className="w-16 h-16 rounded-full object-cover border-4 border-yellow-600 ml-auto" />
            )}
          </div>
        )}
        {hasTie && (
          <div className="bg-orange-50 border border-orange-300 rounded-2xl p-4 text-center">
            <div className="text-orange-700 font-bold text-lg">⚖️ EMPATE!</div>
            <div className="text-orange-600 text-sm mt-1">
              {winners.map(w => w.name).join(' × ')} — {maxVotes} votos cada
            </div>
          </div>
        )}
        {totalVotes === 0 && (
          <div className="bg-gray-100 rounded-2xl p-6 text-center text-gray-500">Nenhum voto foi registrado.</div>
        )}

        {/* Charts */}
        {totalVotes > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Pie */}
            <div className="bg-white rounded-2xl shadow border border-gray-200 p-5">
              <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-1">Distribuição dos Votos</h3>
              {totalElectors > 0 && (
                <p className="text-[10px] text-gray-400 mb-3">% calculado sobre total de eleitores ({totalElectors})</p>
              )}
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={55} outerRadius={88} paddingAngle={2} dataKey="value">
                    {pieData.map((entry, index) => <Cell key={index} fill={entry.color} />)}
                  </Pie>
                  <Tooltip formatter={(value: number, _: string, props: any) =>
                    [`${value} ${props.payload.isAbsent ? 'eleitores' : 'votos'} (${props.payload.pct.toFixed(1)}% ${props.payload.isAbsent ? 'dos eleitores' : 'dos votos'})`, props.payload.name]
                  } />
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-2 mt-1">
                {pieData.map((d, i) => (
                  <div key={i} className="flex items-center gap-2 text-xs">
                    <div className="w-3 h-3 rounded flex-shrink-0" style={{ background: d.color }} />
                    <span className={`flex-1 truncate ${d.isAbsent ? 'text-red-700 font-semibold' : ''}`} style={!d.isAbsent ? { color: theme.bodyText } : undefined}>{d.name}</span>
                    <span className="text-gray-500 font-semibold">{d.pct.toFixed(1)}%</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Bar */}
            <div className="bg-white rounded-2xl shadow border border-gray-200 p-5">
              <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-4">Votos por Candidato</h3>
              <ResponsiveContainer width="100%" height={Math.max(200, sorted.length * 38)}>
                <BarChart data={barData} layout="vertical" margin={{ top: 0, right: 50, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f3f4f6" />
                  <XAxis type="number" tick={{ fontSize: 10, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
                  <YAxis type="category" dataKey="name" width={88} tick={{ fontSize: 10, fill: '#374151' }} axisLine={false} tickLine={false} />
                  <Bar dataKey="votes" radius={[0, 4, 4, 0]} barSize={20}>
                    {barData.map((entry, index) => <Cell key={index} fill={entry.color} />)}
                    <LabelList dataKey="votes" position="right" style={{ fontSize: '11px', fill: '#374151', fontWeight: 'bold' }} />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {/* Table */}
        <div className="bg-white rounded-2xl shadow border border-gray-200 overflow-hidden">
          <div className="px-5 py-3 bg-gray-50 border-b border-gray-100 text-xs text-gray-500 font-semibold uppercase tracking-wide">
            Apuração dos Votos
          </div>
          <div className="divide-y divide-gray-100">
            {sorted.map((r, i) => {
              const isWinner = hasWinner && winners[0].key === r.key;
              const color = getColor(r, i);
              return (
                <div key={r.key} className={`px-5 py-4 flex items-center gap-4 ${isWinner ? 'bg-yellow-50' : ''}`}>
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0 ${
                    i === 0 && !r.isSpecial ? 'bg-yellow-400 text-yellow-900' :
                    i === 1 && !r.isSpecial ? 'bg-gray-300 text-gray-700' :
                    i === 2 && !r.isSpecial ? 'bg-orange-300 text-orange-800' :
                    'bg-gray-100 text-gray-500'
                  }`}>
                    {r.isSpecial ? '—' : `${i + 1}º`}
                  </div>
                  {!r.isSpecial ? (
                    <div className="w-10 h-10 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0 border border-gray-200">
                      {r.candidate?.photo
                        ? <img src={r.candidate.photo} alt="" className="w-full h-full object-cover" />
                        : <div className="w-full h-full flex items-center justify-center text-gray-300"><User className="w-5 h-5" /></div>
                      }
                    </div>
                  ) : (
                    <div className="w-10 h-10 rounded-lg bg-gray-100 flex items-center justify-center flex-shrink-0 text-lg">
                      {r.key === 'branco' ? '⬜' : '❌'}
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <span className={`text-sm font-semibold truncate ${r.isSpecial ? 'text-gray-500 italic' : ''}`} style={!r.isSpecial ? { color: theme.bodyText } : undefined}>
                        {!r.isSpecial && <span className="text-gray-400 font-mono text-xs mr-2">{r.candidate?.number}</span>}
                        {r.isSpecial ? r.label : r.candidate?.name}
                      </span>
                      <div className="text-right ml-3 flex-shrink-0">
                        <span className="font-bold text-sm" style={{ color: theme.bodyText }}>{r.votes}</span>
                        <span className="text-gray-400 text-xs ml-1">({r.percentage.toFixed(1)}%)</span>
                      </div>
                    </div>
                    {r.candidate?.info && <div className="text-gray-400 text-xs mb-1 truncate">{r.candidate.info}</div>}
                    <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                      <div className="h-full rounded-full" style={{ width: `${r.percentage}%`, background: color }} />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="text-center text-gray-400 text-xs py-4">
          Relatório gerado em {new Date().toLocaleString('pt-BR')} — Urna Eletrônica Simulador Educativo
        </div>
      </main>

      {/* ── HIDDEN PDF TEMPLATE (rendered off-screen for html2canvas) ── */}
      <div
        style={{
          position: 'fixed',
          top: 0,
          left: '-9999px',
          zIndex: -1,
          pointerEvents: 'none',
        }}
      >
        <PdfReportTemplate
          ref={pdfRef}
          electionName={election.name}
          createdAt={election.createdAt}
          closedAt={election.closedAt ?? new Date().toISOString()}
          totalVotes={totalVotes}
          totalElectors={totalElectors}
          absents={absents}
          sorted={sorted}
          winners={winners}
          hasWinner={hasWinner}
          hasTie={hasTie}
          generatedAt={new Date().toLocaleString('pt-BR')}
        />
      </div>
    </div>
  );
}
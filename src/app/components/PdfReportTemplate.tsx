import React from 'react';
import {
  PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis,
  CartesianGrid, LabelList,
} from 'recharts';
import { Candidate } from '../context/ElectionContext';

export interface CandidateResult {
  candidate: Candidate | null;
  key: string;
  label: string;
  name: string;
  votes: number;
  percentage: number;
  isSpecial: boolean;
}

interface Props {
  electionName: string;
  createdAt: string;
  closedAt: string;
  totalVotes: number;
  totalElectors: number;
  absents: number;
  sorted: CandidateResult[];
  winners: CandidateResult[];
  hasWinner: boolean;
  hasTie: boolean;
  generatedAt: string;
}

const PALETTE = [
  '#1e40af', '#059669', '#dc2626', '#d97706',
  '#7c3aed', '#0891b2', '#be185d', '#65a30d',
  '#c2410c', '#0f766e',
];
const SPECIAL_COLORS: Record<string, string> = { branco: '#9ca3af', nulo: '#6b7280' };

function getColor(r: CandidateResult, index: number) {
  if (r.isSpecial) return SPECIAL_COLORS[r.key] ?? '#aaa';
  return PALETTE[index % PALETTE.length];
}

function fmt(iso: string) {
  return new Date(iso).toLocaleString('pt-BR', {
    day: '2-digit', month: '2-digit', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
}

// Rank badge as text only (no emoji)
function rankLabel(i: number) {
  if (i === 0) return '1o';
  if (i === 1) return '2o';
  if (i === 2) return '3o';
  return `${i + 1}o`;
}

const PdfReportTemplate = React.forwardRef<HTMLDivElement, Props>(
  ({ electionName, createdAt, closedAt, totalVotes, totalElectors, absents, sorted, winners, hasWinner, hasTie, generatedAt }, ref) => {
    const regularSorted = sorted.filter(r => !r.isSpecial);
    const specialSorted = sorted.filter(r => r.isSpecial);

    const pieData = sorted
      .filter(r => r.votes > 0)
      .map(r => ({
        name: r.name,
        value: r.votes,
        pct: r.percentage,
        color: getColor(r, sorted.indexOf(r)),
      }));

    const barData = sorted.map((r, i) => ({
      name: r.name.length > 14 ? r.name.slice(0, 12) + '.' : r.name,
      votes: r.votes,
      pct: r.percentage,
      color: getColor(r, i),
    }));

    const PIE_W = 320;
    const BAR_W = 406;
    const barHeight = Math.max(160, barData.length * 36);

    return (
      <div
        ref={ref}
        style={{
          width: '794px',
          fontFamily: 'Arial, Helvetica, sans-serif',
          fontSize: '13px',
          background: '#ffffff',
          color: '#1a1a1a',
          boxSizing: 'border-box',
        }}
      >
        {/* ── HEADER ── */}
        <div style={{ background: '#002776', color: '#fff', padding: '24px 36px 18px' }}>
          <div style={{ fontSize: '9px', letterSpacing: '2px', color: '#93c5fd', marginBottom: '6px' }}>
            TRIBUNAL SUPERIOR ELEITORAL — SIMULADOR EDUCATIVO
          </div>
          <div style={{ fontSize: '22px', fontWeight: 'bold', marginBottom: '4px' }}>{electionName}</div>
          <div style={{ fontSize: '11px', color: '#bfdbfe' }}>RESULTADO OFICIAL DA APURACAO</div>
        </div>

        {/* ── META INFO — use table to avoid flex issues ── */}
        <table style={{ width: '100%', borderCollapse: 'collapse', borderBottom: '2px solid #e5e7eb' }}>
          <tbody>
            <tr>
              {[
                { label: 'Inicio da Eleicao', value: fmt(createdAt) },
                { label: 'Encerramento',       value: fmt(closedAt)  },
                { label: 'Total de Votos',     value: String(totalVotes), big: true },
                ...(totalElectors > 0 ? [
                  { label: 'Eleitores',  value: String(totalElectors), big: true },
                  { label: 'Faltantes',  value: String(absents), big: true, red: absents > 0 },
                ] : []),
              ].map(({ label, value, big, red }: any) => (
                <td key={label} style={{ textAlign: 'center', padding: '12px 8px', borderRight: '1px solid #e5e7eb' }}>
                  <div style={{ fontSize: '9px', color: '#9ca3af', marginBottom: '4px' }}>{label}</div>
                  <div style={{ fontSize: big ? '22px' : '13px', fontWeight: 'bold', color: red ? '#ef4444' : big ? '#002776' : '#374151' }}>
                    {value}
                  </div>
                </td>
              ))}
            </tr>
          </tbody>
        </table>

        {/* Participation bar */}
        {totalElectors > 0 && (
          <div style={{ padding: '10px 28px', borderBottom: '1px solid #e5e7eb' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '6px' }}>
              <tbody>
                <tr>
                  <td style={{ fontSize: '9px', color: '#374151' }}>
                    Participacao: <strong style={{ color: '#002776' }}>{((totalVotes / totalElectors) * 100).toFixed(1)}%</strong>
                  </td>
                  <td style={{ fontSize: '9px', color: '#374151', textAlign: 'right' }}>
                    Abstencao: <strong style={{ color: '#ef4444' }}>{((absents / totalElectors) * 100).toFixed(1)}%</strong>
                  </td>
                </tr>
              </tbody>
            </table>
            <div style={{ background: '#f3f4f6', borderRadius: '4px', height: '8px', overflow: 'hidden' }}>
              <div style={{ background: '#009C3B', height: '8px', width: `${(totalVotes / totalElectors) * 100}%` }} />
            </div>
          </div>
        )}

        {/* ── WINNER BANNER — no emoji ── */}
        {hasWinner && (
          <div style={{
            margin: '18px 28px 0',
            background: '#fef9c3',
            border: '2px solid #fbbf24',
            borderRadius: '8px',
            padding: '12px 18px',
            overflow: 'hidden',
          }}>
            <div style={{ display: 'inline-block', verticalAlign: 'middle', marginRight: '16px' }}>
              <div style={{
                width: '42px', height: '42px', borderRadius: '50%',
                background: '#d97706', color: '#fff',
                fontSize: '18px', fontWeight: 'bold',
                textAlign: 'center', lineHeight: '42px',
              }}>
                1o
              </div>
            </div>
            <div style={{ display: 'inline-block', verticalAlign: 'middle' }}>
              <div style={{ fontSize: '9px', fontWeight: 'bold', color: '#92400e', letterSpacing: '1px' }}>VENCEDOR(A)</div>
              <div style={{ fontSize: '18px', fontWeight: 'bold', color: '#1c1917' }}>{winners[0].name}</div>
              <div style={{ fontSize: '11px', color: '#b45309' }}>
                {winners[0].votes} votos  —  {winners[0].percentage.toFixed(1)}% do total
              </div>
            </div>
            {winners[0].candidate?.photo && (
              <img
                src={winners[0].candidate.photo}
                alt=""
                style={{
                  float: 'right', width: '52px', height: '52px',
                  borderRadius: '50%', objectFit: 'cover',
                  border: '3px solid #d97706',
                }}
              />
            )}
          </div>
        )}

        {hasTie && (
          <div style={{
            margin: '18px 28px 0',
            background: '#fff7ed',
            border: '2px solid #fdba74',
            borderRadius: '8px',
            padding: '12px 18px',
            textAlign: 'center',
          }}>
            <div style={{ fontSize: '16px', fontWeight: 'bold', color: '#c2410c' }}>EMPATE!</div>
            <div style={{ fontSize: '11px', color: '#ea580c', marginTop: '4px' }}>
              {winners.map(w => w.name).join(' x ')} — {winners[0].votes} votos cada
            </div>
          </div>
        )}

        {/* ── CHARTS — inline-block columns, no flex ── */}
        <div style={{ padding: '20px 28px 0', overflow: 'hidden', whiteSpace: 'nowrap' }}>

          {/* Pie chart column */}
          <div style={{ display: 'inline-block', width: `${PIE_W}px`, verticalAlign: 'top', whiteSpace: 'normal' }}>
            <div style={{ fontSize: '10px', fontWeight: 'bold', color: '#6b7280', letterSpacing: '1px', marginBottom: '6px', textTransform: 'uppercase' }}>
              Distribuicao dos Votos
            </div>
            <PieChart width={PIE_W} height={200}>
              <Pie
                data={pieData}
                cx={100}
                cy={96}
                innerRadius={50}
                outerRadius={88}
                paddingAngle={2}
                dataKey="value"
                isAnimationActive={false}
              >
                {pieData.map((entry, index) => (
                  <Cell key={index} fill={entry.color} />
                ))}
              </Pie>
            </PieChart>

            {/* Legend — use table for reliable alignment */}
            <table style={{ borderCollapse: 'collapse', width: '100%', marginTop: '6px' }}>
              <tbody>
                {pieData.map((d, i) => (
                  <tr key={i}>
                    <td style={{ width: '18px', paddingBottom: '5px', verticalAlign: 'middle' }}>
                      <div style={{
                        width: '12px', height: '12px', borderRadius: '3px',
                        background: d.color, display: 'inline-block',
                      }} />
                    </td>
                    <td style={{ paddingBottom: '5px', paddingLeft: '4px', fontSize: '11px', color: '#374151', verticalAlign: 'middle' }}>
                      {d.name}
                    </td>
                    <td style={{ paddingBottom: '5px', fontSize: '11px', fontWeight: 'bold', color: '#6b7280', textAlign: 'right', verticalAlign: 'middle', width: '46px' }}>
                      {d.pct.toFixed(1)}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Bar chart column */}
          <div style={{ display: 'inline-block', width: `${BAR_W}px`, verticalAlign: 'top', marginLeft: '18px', whiteSpace: 'normal' }}>
            <div style={{ fontSize: '10px', fontWeight: 'bold', color: '#6b7280', letterSpacing: '1px', marginBottom: '6px', textTransform: 'uppercase' }}>
              Votos por Candidato
            </div>
            <BarChart
              width={BAR_W}
              height={barHeight}
              data={barData}
              layout="vertical"
              margin={{ top: 0, right: 50, left: 4, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f3f4f6" />
              <XAxis type="number" tick={{ fontSize: 10, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
              <YAxis
                type="category"
                dataKey="name"
                width={96}
                tick={{ fontSize: 10, fill: '#374151' }}
                axisLine={false}
                tickLine={false}
              />
              <Bar dataKey="votes" radius={[0, 4, 4, 0]} barSize={20} isAnimationActive={false}>
                {barData.map((entry, index) => (
                  <Cell key={index} fill={entry.color} />
                ))}
                <LabelList
                  dataKey="votes"
                  position="right"
                  style={{ fontSize: '10px', fill: '#374151', fontWeight: 'bold' }}
                  formatter={(v: number) => String(v)}
                />
              </Bar>
            </BarChart>
          </div>
        </div>

        {/* ── RESULTS TABLE ── */}
        <div style={{ margin: '22px 28px 0' }}>
          <div style={{ fontSize: '10px', fontWeight: 'bold', color: '#6b7280', letterSpacing: '1px', marginBottom: '8px', textTransform: 'uppercase' }}>
            Apuracao Completa dos Votos
          </div>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px' }}>
            <thead>
              <tr style={{ background: '#f1f5f9' }}>
                <th style={{ padding: '8px 10px', textAlign: 'center', color: '#64748b', fontWeight: '600', width: '40px' }}>#</th>
                <th style={{ padding: '8px 10px', textAlign: 'left',   color: '#64748b', fontWeight: '600' }}>Candidato</th>
                <th style={{ padding: '8px 10px', textAlign: 'center', color: '#64748b', fontWeight: '600', width: '60px' }}>No.</th>
                <th style={{ padding: '8px 10px', textAlign: 'right',  color: '#64748b', fontWeight: '600', width: '60px' }}>Votos</th>
                <th style={{ padding: '8px 10px', textAlign: 'right',  color: '#64748b', fontWeight: '600', width: '56px' }}>%</th>
                <th style={{ padding: '8px 10px', textAlign: 'left',   color: '#64748b', fontWeight: '600', width: '160px' }}>Barra</th>
              </tr>
            </thead>
            <tbody>
              {regularSorted.map((r, i) => {
                const isWinner = hasWinner && winners[0].key === r.key;
                const color = getColor(r, sorted.indexOf(r));
                return (
                  <tr
                    key={r.key}
                    style={{
                      background: isWinner ? '#fefce8' : i % 2 === 0 ? '#ffffff' : '#f9fafb',
                      borderBottom: '1px solid #f1f5f9',
                    }}
                  >
                    {/* Position */}
                    <td style={{ padding: '9px 10px', textAlign: 'center' }}>
                      <div style={{
                        display: 'inline-block',
                        width: '26px', height: '26px', borderRadius: '50%',
                        background: i === 0 ? '#fbbf24' : i === 1 ? '#d1d5db' : i === 2 ? '#fdba74' : '#f3f4f6',
                        color: i === 0 ? '#78350f' : i === 1 ? '#374151' : i === 2 ? '#7c2d12' : '#6b7280',
                        fontSize: '10px', fontWeight: 'bold',
                        textAlign: 'center', lineHeight: '26px',
                      }}>
                        {rankLabel(i)}
                      </div>
                    </td>

                    {/* Name + info */}
                    <td style={{ padding: '9px 10px' }}>
                      <div style={{ fontWeight: isWinner ? 'bold' : 'normal', color: '#1f2937' }}>
                        {r.candidate?.name}
                      </div>
                      {r.candidate?.info && (
                        <div style={{ fontSize: '10px', color: '#9ca3af', marginTop: '1px' }}>{r.candidate.info}</div>
                      )}
                    </td>

                    {/* Number badge */}
                    <td style={{ padding: '9px 10px', textAlign: 'center' }}>
                      <span style={{
                        background: color, color: '#fff',
                        borderRadius: '4px', padding: '2px 7px',
                        fontSize: '10px', fontWeight: 'bold', fontFamily: 'monospace',
                        display: 'inline-block',
                      }}>
                        {r.candidate?.number}
                      </span>
                    </td>

                    {/* Votes */}
                    <td style={{ padding: '9px 10px', textAlign: 'right', fontWeight: 'bold', color: '#1f2937' }}>
                      {r.votes}
                    </td>

                    {/* Percentage */}
                    <td style={{ padding: '9px 10px', textAlign: 'right', color: '#6b7280' }}>
                      {r.percentage.toFixed(1)}%
                    </td>

                    {/* Progress bar */}
                    <td style={{ padding: '9px 10px' }}>
                      <div style={{ background: '#f3f4f6', borderRadius: '4px', height: '10px', overflow: 'hidden' }}>
                        <div style={{ background: color, height: '10px', width: `${r.percentage}%` }} />
                      </div>
                    </td>
                  </tr>
                );
              })}

              {/* Special rows */}
              {specialSorted.map((r, i) => (
                <tr
                  key={r.key}
                  style={{
                    background: '#f9fafb',
                    borderTop: i === 0 ? '2px solid #e5e7eb' : '1px solid #f1f5f9',
                  }}
                >
                  <td style={{ padding: '9px 10px', textAlign: 'center', color: '#9ca3af', fontSize: '11px' }}>—</td>
                  <td style={{ padding: '9px 10px', color: '#6b7280', fontStyle: 'italic', fontSize: '11px' }}>
                    {r.key === 'branco' ? '[ B ] Voto em Branco' : '[ N ] Voto Nulo'}
                  </td>
                  <td style={{ padding: '9px 10px', textAlign: 'center', color: '#9ca3af', fontSize: '11px' }}>—</td>
                  <td style={{ padding: '9px 10px', textAlign: 'right', fontWeight: 'bold', color: '#6b7280' }}>{r.votes}</td>
                  <td style={{ padding: '9px 10px', textAlign: 'right', color: '#9ca3af' }}>{r.percentage.toFixed(1)}%</td>
                  <td style={{ padding: '9px 10px' }}>
                    <div style={{ background: '#f3f4f6', borderRadius: '4px', height: '10px', overflow: 'hidden' }}>
                      <div style={{ background: '#d1d5db', height: '10px', width: `${r.percentage}%` }} />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* ── FOOTER — table for reliable two-column layout ── */}
        <table style={{ width: '100%', borderCollapse: 'collapse', margin: '20px 0 0', borderTop: '1px solid #e5e7eb' }}>
          <tbody>
            <tr>
              <td style={{ padding: '12px 28px', fontSize: '9px', color: '#9ca3af' }}>
                Urna Eletronica — Simulador Educativo
              </td>
              <td style={{ padding: '12px 28px', fontSize: '9px', color: '#9ca3af', textAlign: 'right' }}>
                Relatorio gerado em {generatedAt}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    );
  }
);

PdfReportTemplate.displayName = 'PdfReportTemplate';
export default PdfReportTemplate;
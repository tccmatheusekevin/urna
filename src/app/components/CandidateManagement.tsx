import { useState, useRef } from 'react';
import { useNavigate } from 'react-router';
import { useElection, compressImage, Candidate } from '../context/ElectionContext';
import { ArrowLeft, UserPlus, Pencil, Trash2, User, Save, X, Upload } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

/* ── Chart color palette for candidates ─────────────────────────────────── */
export const CANDIDATE_PALETTE = [
  '#1e40af','#059669','#dc2626','#d97706',
  '#7c3aed','#0891b2','#be185d','#65a30d',
  '#c2410c','#0f766e','#0369a1','#4f46e5',
  '#b45309','#166534','#9f1239','#374151',
];

const EMPTY_FORM = {
  number: '',
  name: '',
  info: '',
  photo: null as string | null,
  color: '' as string,
};

function CandidateColorPicker({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <div>
      <div className="flex items-center justify-between mb-1">
        <label className="block text-sm font-medium text-gray-700">
          Cor nos gráficos <span className="text-gray-400 text-xs">(opcional)</span>
        </label>
        <div className="flex items-center gap-2">
          {value && (
            <div className="w-6 h-6 rounded border border-gray-300" style={{ background: value }} />
          )}
          <input
            type="color"
            value={value || '#1e40af'}
            onChange={e => onChange(e.target.value)}
            className="w-8 h-7 rounded border border-gray-300 cursor-pointer p-0.5 bg-white"
            title="Cor personalizada"
          />
        </div>
      </div>
      <p className="text-[10px] text-gray-400 mb-2">Escolha a cor que representará este candidato nos gráficos de resultado</p>
      <div className="flex flex-wrap gap-2">
        {CANDIDATE_PALETTE.map(sw => (
          <button
            key={sw}
            type="button"
            onClick={() => onChange(sw)}
            className="w-7 h-7 rounded-full border-2 transition-transform hover:scale-110 focus:outline-none"
            style={{
              background: sw,
              borderColor: value === sw ? '#000' : '#e5e7eb',
              boxShadow: value === sw ? '0 0 0 2px #fff, 0 0 0 3.5px #000' : undefined,
            }}
            title={sw}
          />
        ))}
        {value && !CANDIDATE_PALETTE.includes(value) && (
          <button
            type="button"
            onClick={() => onChange('')}
            className="w-7 h-7 rounded-full border-2 border-dashed border-gray-300 flex items-center justify-center text-gray-400 hover:text-red-400 text-xs transition-colors"
            title="Remover cor personalizada"
          >
            ✕
          </button>
        )}
      </div>
    </div>
  );
}

export default function CandidateManagement() {
  const navigate = useNavigate();
  const { candidates, addCandidate, editCandidate, deleteCandidate } = useElection();
  const { theme } = useTheme();
  const [form, setForm] = useState(EMPTY_FORM);
  const [editId, setEditId] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  function handleNumberInput(val: string) {
    const clean = val.replace(/\D/g, '').slice(0, 2);
    setForm(f => ({ ...f, number: clean }));
  }

  async function handlePhotoChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImage(file);
      setForm(f => ({ ...f, photo: compressed }));
    } catch {
      setError('Não foi possível carregar a imagem.');
    }
  }

  function handleEdit(c: Candidate) {
    setForm({ number: c.number, name: c.name, info: c.info, photo: c.photo, color: c.color ?? '' });
    setEditId(c.id);
    setShowForm(true);
    setError('');
  }

  function handleCancel() {
    setForm(EMPTY_FORM);
    setEditId(null);
    setShowForm(false);
    setError('');
  }

  function handleSave() {
    if (!form.number || form.number.length < 2) {
      setError('O número deve ter exatamente 2 dígitos (00 a 99).');
      return;
    }
    if (!form.name.trim()) {
      setError('Informe o nome completo do candidato.');
      return;
    }
    setError('');
    const payload = {
      number: form.number,
      name: form.name.trim(),
      info: form.info.trim(),
      photo: form.photo,
      color: form.color || undefined,
    };
    const result = editId
      ? editCandidate(editId, payload)
      : addCandidate(payload);
    if (!result.success) { setError(result.error ?? 'Erro ao salvar.'); return; }
    handleCancel();
  }

  function handleDelete(id: string) {
    deleteCandidate(id);
    setDeleteConfirm(null);
  }

  /* Assign default palette color by index if no color set */
  function candidateColor(c: Candidate, idx: number) {
    return c.color || CANDIDATE_PALETTE[idx % CANDIDATE_PALETTE.length];
  }

  return (
    <div className="min-h-screen" style={{ background: '#f3f4f6' }}>
      {/* Header */}
      <header className="px-6 py-4 flex items-center gap-4 shadow-lg" style={{ background: theme.appBg }}>
        <button onClick={() => navigate('/')} className="text-white/80 hover:text-white flex items-center gap-2 text-sm transition-colors">
          <ArrowLeft className="w-5 h-5" />
          Voltar
        </button>
        <div className="flex-1 text-center">
          <span className="text-white font-bold text-lg flex items-center justify-center gap-2">
            <User className="w-5 h-5" style={{ color: theme.headerAccent }} />
            Cadastro de Candidatos
          </span>
        </div>
        <button
          onClick={() => { setShowForm(true); setEditId(null); setForm(EMPTY_FORM); setError(''); }}
          className="flex items-center gap-2 text-white px-4 py-2 rounded-lg text-sm font-semibold transition-colors hover:brightness-110"
          style={{ background: theme.primaryColor }}
        >
          <UserPlus className="w-4 h-4" />
          Adicionar
        </button>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-8 space-y-6">
        {/* Form */}
        {showForm && (
          <div className="bg-white rounded-2xl shadow-lg border border-gray-200 overflow-hidden">
            <div className="px-5 py-3 text-white font-semibold flex items-center gap-2" style={{ background: theme.urnaColor }}>
              {editId ? <Pencil className="w-4 h-4" /> : <UserPlus className="w-4 h-4" />}
              {editId ? 'Editar Candidato' : 'Novo Candidato'}
            </div>
            <div className="p-5 grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Photo */}
              <div className="flex flex-col items-center gap-3 md:row-span-4">
                <div
                  className="w-36 h-36 rounded-xl border-2 border-dashed border-gray-300 bg-gray-50 flex items-center justify-center overflow-hidden cursor-pointer hover:border-blue-400 transition-colors"
                  onClick={() => fileRef.current?.click()}
                >
                  {form.photo
                    ? <img src={form.photo} alt="foto" className="w-full h-full object-cover" />
                    : <div className="flex flex-col items-center text-gray-400 gap-2">
                        <User className="w-10 h-10" />
                        <span className="text-xs">Clique para foto</span>
                      </div>
                  }
                </div>
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  className="flex items-center gap-1 text-sm font-medium transition-colors"
                  style={{ color: theme.urnaColor }}
                >
                  <Upload className="w-4 h-4" /> {form.photo ? 'Trocar foto' : 'Escolher foto'}
                </button>
                {form.photo && (
                  <button
                    type="button"
                    onClick={() => setForm(f => ({ ...f, photo: null }))}
                    className="text-red-500 hover:text-red-700 text-xs transition-colors"
                  >
                    Remover foto
                  </button>
                )}
                <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handlePhotoChange} />

                {/* Color swatch preview */}
                {form.color && (
                  <div className="flex items-center gap-2 mt-1">
                    <div className="w-5 h-5 rounded-full border border-gray-300" style={{ background: form.color }} />
                    <span className="text-xs text-gray-500">Cor selecionada</span>
                  </div>
                )}
              </div>

              {/* Number */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Número do candidato <span className="text-red-500">*</span>
                  <span className="text-gray-400 text-xs ml-1">(2 dígitos, 00–99)</span>
                </label>
                <input
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm font-mono text-center focus:outline-none focus:ring-2"
                  style={{ '--tw-ring-color': theme.primaryColor } as React.CSSProperties}
                  placeholder="Ex: 01"
                  value={form.number}
                  onChange={e => handleNumberInput(e.target.value)}
                  maxLength={2}
                  autoFocus
                />
              </div>

              {/* Name */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Nome completo <span className="text-red-500">*</span>
                </label>
                <input
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Ex: João Silva"
                  value={form.name}
                  onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                />
              </div>

              {/* Info */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Informação adicional <span className="text-gray-400 text-xs">(opcional)</span>
                </label>
                <input
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Ex: Partido, cargo, lema..."
                  value={form.info}
                  onChange={e => setForm(f => ({ ...f, info: e.target.value }))}
                />
              </div>

              {/* Color picker — full width */}
              <div className="md:col-span-1">
                <CandidateColorPicker
                  value={form.color}
                  onChange={v => setForm(f => ({ ...f, color: v }))}
                />
              </div>
            </div>

            {error && (
              <div className="mx-5 mb-3 bg-red-50 border border-red-200 text-red-700 text-sm px-3 py-2 rounded-lg">
                {error}
              </div>
            )}

            <div className="px-5 pb-5 flex gap-3 justify-end">
              <button onClick={handleCancel} className="flex items-center gap-2 border border-gray-300 text-gray-600 px-4 py-2 rounded-lg text-sm hover:bg-gray-50 transition-colors">
                <X className="w-4 h-4" /> Cancelar
              </button>
              <button
                onClick={handleSave}
                className="flex items-center gap-2 text-white px-5 py-2 rounded-lg text-sm font-semibold transition-colors hover:brightness-110"
                style={{ background: theme.primaryColor }}
              >
                <Save className="w-4 h-4" /> Salvar Candidato
              </button>
            </div>
          </div>
        )}

        {/* Candidate list */}
        {candidates.length === 0 ? (
          <div className="text-center py-16 text-gray-400">
            <User className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p className="text-lg">Nenhum candidato cadastrado</p>
            <p className="text-sm mt-1">Clique em "Adicionar" para cadastrar o primeiro candidato.</p>
          </div>
        ) : (
          <div className="space-y-3">
            <h2 className="text-gray-600 text-sm font-semibold uppercase tracking-wide px-1">
              {candidates.length} candidato{candidates.length > 1 ? 's' : ''} cadastrado{candidates.length > 1 ? 's' : ''}
            </h2>
            {candidates.map((c, idx) => (
              <div key={c.id} className="bg-white rounded-xl shadow border border-gray-100 flex items-center gap-4 p-4">
                {/* Color dot + photo */}
                <div className="relative flex-shrink-0">
                  <div className="w-16 h-16 rounded-xl overflow-hidden bg-gray-100 border border-gray-200">
                    {c.photo
                      ? <img src={c.photo} alt={c.name} className="w-full h-full object-cover" />
                      : <div className="w-full h-full flex items-center justify-center text-gray-300"><User className="w-8 h-8" /></div>
                    }
                  </div>
                  {/* Color indicator */}
                  <div
                    className="absolute -top-1 -right-1 w-4 h-4 rounded-full border-2 border-white shadow"
                    style={{ background: candidateColor(c, idx) }}
                    title={`Cor nos gráficos: ${candidateColor(c, idx)}`}
                  />
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span
                      className="text-white text-xs font-bold px-2 py-0.5 rounded-md font-mono"
                      style={{ background: theme.urnaColor }}
                    >
                      {c.number}
                    </span>
                    <span className="font-semibold truncate" style={{ color: theme.bodyText }}>{c.name}</span>
                  </div>
                  {c.info && <p className="text-gray-500 text-xs mt-1 truncate">{c.info}</p>}
                  <div className="flex items-center gap-1 mt-1.5">
                    <div className="w-3 h-3 rounded-full" style={{ background: candidateColor(c, idx) }} />
                    <span className="text-[10px] text-gray-400">{candidateColor(c, idx)}</span>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-2 flex-shrink-0">
                  <button
                    onClick={() => handleEdit(c)}
                    className="p-2 rounded-lg transition-colors hover:bg-blue-50"
                    style={{ color: theme.urnaColor }}
                    title="Editar"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setDeleteConfirm(c.id)}
                    className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                    title="Excluir"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Delete confirm modal */}
      {deleteConfirm && (() => {
        const c = candidates.find(x => x.id === deleteConfirm);
        return (
          <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6">
              <h2 className="font-bold text-gray-800 text-lg mb-3">Excluir Candidato</h2>
              <p className="text-gray-600 text-sm mb-5">
                Deseja excluir o candidato <strong>{c?.name}</strong> (nº {c?.number})?
              </p>
              <div className="flex gap-3">
                <button onClick={() => setDeleteConfirm(null)} className="flex-1 border border-gray-300 text-gray-600 rounded-lg py-2 text-sm hover:bg-gray-50 transition-colors">Cancelar</button>
                <button onClick={() => handleDelete(deleteConfirm)} className="flex-1 bg-red-600 text-white rounded-lg py-2 text-sm font-semibold hover:bg-red-700 transition-colors">Excluir</button>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}

import { useState, useRef } from 'react';
import { Settings, Vote, X, Upload, Trash2, RotateCcw } from 'lucide-react';
import { useHeader } from '../context/HeaderContext';
import { useTheme, ThemeSettings, DEFAULT_THEME, darken } from '../context/ThemeContext';

/* ─── Compress logo ─────────────────────────────────────────────────────── */
async function compressLogo(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const MAX = 200;
      let w = img.width, h = img.height;
      if (w > MAX || h > MAX) {
        if (w >= h) { h = Math.round(h * MAX / w); w = MAX; }
        else { w = Math.round(w * MAX / h); h = MAX; }
      }
      const canvas = document.createElement('canvas');
      canvas.width = w; canvas.height = h;
      canvas.getContext('2d')!.drawImage(img, 0, 0, w, h);
      resolve(canvas.toDataURL('image/png'));
    };
    img.onerror = reject;
    img.src = URL.createObjectURL(file);
  });
}

/* ─── Default logo ──────────────────────────────────────────────────────── */
function DefaultLogo() {
  return (
    <div className="h-9 w-12 rounded overflow-hidden flex-shrink-0 bg-[#009C3B] flex items-center justify-center shadow-md">
      <svg viewBox="0 0 40 30" className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
        <rect width="40" height="30" fill="#009C3B" />
        <polygon points="6,5 6,25 30,15" fill="#FFDF00" />
        <circle cx="22" cy="15" r="5" fill="#002776" opacity="0.7" />
      </svg>
    </div>
  );
}

/* ─── Preset color swatches ─────────────────────────────────────────────── */
const SWATCHES = [
  '#001a55','#002776','#003399','#1577d4','#0891b2','#0369a1',
  '#009C3B','#065f46','#15803d','#4ade80',
  '#dc2626','#9f1239','#be185d','#c2410c',
  '#d97706','#ff8c00','#ca8a04','#f59e0b',
  '#7c3aed','#6d28d9','#4f46e5',
  '#374151','#111827','#6b7280','#e5e7eb','#ffffff',
];

interface ColorFieldProps {
  label: string;
  value: string;
  onChange: (v: string) => void;
  description?: string;
}

function ColorField({ label, value, onChange, description }: ColorFieldProps) {
  return (
    <div className="mb-4">
      <div className="flex items-center justify-between mb-1">
        <label className="text-sm font-medium text-gray-700">{label}</label>
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded border border-gray-300 flex-shrink-0" style={{ background: value }} />
          <input
            type="color"
            value={value}
            onChange={e => onChange(e.target.value)}
            className="w-8 h-7 rounded border border-gray-300 cursor-pointer p-0.5 bg-white"
            title="Escolher cor personalizada"
          />
        </div>
      </div>
      {description && <p className="text-[10px] text-gray-400 mb-2">{description}</p>}
      <div className="flex flex-wrap gap-1.5">
        {SWATCHES.map(sw => (
          <button
            key={sw}
            onClick={() => onChange(sw)}
            className="w-6 h-6 rounded border transition-transform hover:scale-110 focus:outline-none"
            style={{
              background: sw,
              borderColor: value === sw ? '#000' : '#d1d5db',
              boxShadow: value === sw ? '0 0 0 2px #fff, 0 0 0 3px #000' : undefined,
            }}
            title={sw}
          />
        ))}
      </div>
    </div>
  );
}

/* ─── Tab type ──────────────────────────────────────────────────────────── */
type Tab = 'cabecalho' | 'cores' | 'resultados';

interface AppHeaderProps {
  showSettings?: boolean;
}

export default function AppHeader({ showSettings = true }: AppHeaderProps) {
  const { settings, updateSettings } = useHeader();
  const { theme, updateTheme, resetTheme } = useTheme();

  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<Tab>('cabecalho');

  // Cabeçalho draft
  const [draft, setDraft] = useState({ ...settings });
  const [logoPreview, setLogoPreview] = useState<string | null>(settings.logo);

  // Theme draft
  const [themeDraft, setThemeDraft] = useState<ThemeSettings>({ ...theme });

  const fileRef = useRef<HTMLInputElement>(null);

  function openModal() {
    setDraft({ ...settings });
    setLogoPreview(settings.logo);
    setThemeDraft({ ...theme });
    setTab('cabecalho');
    setOpen(true);
  }

  function closeModal() { setOpen(false); }

  async function handleLogoFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressLogo(file);
      setLogoPreview(compressed);
      setDraft(prev => ({ ...prev, logo: compressed }));
    } catch {}
    e.target.value = '';
  }

  function removeLogo() {
    setLogoPreview(null);
    setDraft(prev => ({ ...prev, logo: null }));
  }

  function handleSave() {
    updateSettings(draft);
    updateTheme(themeDraft);
    setOpen(false);
  }

  function handleReset() {
    const t = { ...DEFAULT_THEME };
    setThemeDraft(t);
  }

  const tc = (k: keyof ThemeSettings) => (v: string) =>
    setThemeDraft(prev => ({ ...prev, [k]: v }));

  /* Live preview colors (from draft) */
  const previewBg = themeDraft.headerBg;
  const previewAccent = themeDraft.headerAccent;

  const TABS: { id: Tab; label: string }[] = [
    { id: 'cabecalho', label: 'Cabeçalho' },
    { id: 'cores', label: 'Cores do App' },
    { id: 'resultados', label: 'Resultados' },
  ];

  return (
    <>
      {/* ── Header bar ── */}
      <header
        className="w-full flex-shrink-0 flex items-center justify-between px-5 shadow-lg select-none"
        style={{ height: '60px', background: theme.headerBg }}
      >
        <div className="flex items-center gap-3 min-w-0">
          {/* Logo slot */}
          <div className="flex-shrink-0 flex items-center" style={{ height: '40px', maxWidth: '120px' }}>
            {settings.logo ? (
              <img src={settings.logo} alt="Logo" className="h-full w-auto max-w-full object-contain rounded" />
            ) : (
              <DefaultLogo />
            )}
          </div>
          {/* Texts */}
          <div className="min-w-0">
            <div
              className="font-bold text-[10px] tracking-widest uppercase truncate"
              style={{ color: theme.headerAccent }}
            >
              {settings.institutionName}
            </div>
            <div className="text-white font-bold text-lg flex items-center gap-2 leading-tight truncate">
              <Vote className="w-5 h-5 flex-shrink-0" style={{ color: theme.headerAccent }} />
              <span className="truncate">{settings.subtitle}</span>
            </div>
          </div>
        </div>

        {showSettings && (
          <button
            onClick={openModal}
            className="ml-4 flex-shrink-0 p-2 rounded-lg transition-colors text-white/40 hover:text-white/90"
            title="Personalizar"
          >
            <Settings className="w-5 h-5" />
          </button>
        )}
      </header>

      {/* ── Settings modal ── */}
      {open && (
        <div className="fixed inset-0 bg-black/60 z-[9999] flex items-center justify-center p-4" onClick={closeModal}>
          <div
            className="bg-white rounded-2xl shadow-2xl w-full flex flex-col"
            style={{ maxWidth: '520px', maxHeight: '90vh' }}
            onClick={e => e.stopPropagation()}
          >
            {/* Modal header */}
            <div className="flex items-center justify-between px-6 pt-5 pb-0 flex-shrink-0">
              <h2 className="font-bold text-gray-800 text-lg flex items-center gap-2">
                <Settings className="w-5 h-5 text-gray-400" /> Personalizar
              </h2>
              <button onClick={closeModal} className="text-gray-400 hover:text-gray-700 p-1 rounded transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Tabs */}
            <div className="flex gap-0 px-6 pt-4 pb-0 border-b border-gray-200 flex-shrink-0">
              {TABS.map(t => (
                <button
                  key={t.id}
                  onClick={() => setTab(t.id)}
                  className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors -mb-px ${
                    tab === t.id
                      ? 'border-blue-600 text-blue-700'
                      : 'border-transparent text-gray-500 hover:text-gray-700'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {/* Tab content (scrollable) */}
            <div className="flex-1 overflow-y-auto px-6 py-5">

              {/* ── TAB: Cabeçalho ── */}
              {tab === 'cabecalho' && (
                <>
                  {/* Logo upload */}
                  <div className="mb-5">
                    <label className="block text-sm font-medium text-gray-700 mb-2">Logo da Instituição</label>
                    <div
                      className="w-full h-24 border-2 border-dashed border-gray-300 rounded-xl flex items-center justify-center bg-gray-50 mb-3 overflow-hidden cursor-pointer hover:border-blue-400 transition-colors"
                      onClick={() => fileRef.current?.click()}
                    >
                      {logoPreview ? (
                        <img src={logoPreview} alt="preview" className="max-h-full max-w-full object-contain" />
                      ) : (
                        <div className="flex flex-col items-center gap-1 text-gray-400 pointer-events-none">
                          <Upload className="w-7 h-7" />
                          <span className="text-xs">Clique para enviar logo (PNG, JPG, SVG)</span>
                          <span className="text-[10px]">Aceita logos quadradas e retangulares</span>
                        </div>
                      )}
                    </div>
                    <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleLogoFile} />
                    <div className="flex gap-2">
                      <button
                        onClick={() => fileRef.current?.click()}
                        className="flex-1 flex items-center justify-center gap-2 border border-gray-300 text-gray-600 rounded-lg py-2 text-sm hover:bg-gray-50 transition-colors"
                      >
                        <Upload className="w-4 h-4" /> {logoPreview ? 'Trocar logo' : 'Enviar logo'}
                      </button>
                      {logoPreview && (
                        <button
                          onClick={removeLogo}
                          className="flex items-center justify-center gap-2 border border-red-200 text-red-500 rounded-lg px-3 py-2 text-sm hover:bg-red-50 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Nome da instituição <span className="text-gray-400 font-normal text-xs">(linha superior)</span>
                    </label>
                    <input
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Ex: MINHA ESCOLA"
                      value={draft.institutionName}
                      onChange={e => setDraft(prev => ({ ...prev, institutionName: e.target.value }))}
                      maxLength={60}
                    />
                  </div>

                  <div className="mb-5">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Subtítulo <span className="text-gray-400 font-normal text-xs">(linha principal)</span>
                    </label>
                    <input
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Ex: Urna Eletrônica — Simulador Educativo"
                      value={draft.subtitle}
                      onChange={e => setDraft(prev => ({ ...prev, subtitle: e.target.value }))}
                      maxLength={80}
                    />
                  </div>

                  {/* Live preview */}
                  <div className="rounded-xl overflow-hidden border border-gray-200">
                    <div className="px-4 flex items-center gap-3" style={{ height: '52px', background: previewBg }}>
                      <div className="flex-shrink-0 flex items-center" style={{ height: '34px', maxWidth: '100px' }}>
                        {logoPreview
                          ? <img src={logoPreview} alt="preview" className="h-full w-auto max-w-full object-contain rounded" />
                          : <DefaultLogo />
                        }
                      </div>
                      <div className="min-w-0">
                        <div className="font-bold text-[9px] tracking-widest uppercase truncate" style={{ color: previewAccent }}>
                          {draft.institutionName || 'Nome da instituição'}
                        </div>
                        <div className="text-white font-bold text-sm flex items-center gap-1 leading-tight truncate">
                          <Vote className="w-4 h-4 flex-shrink-0" style={{ color: previewAccent }} />
                          <span className="truncate">{draft.subtitle || 'Subtítulo'}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              )}

              {/* ── TAB: Cores do App ── */}
              {tab === 'cores' && (
                <>
                  <p className="text-xs text-gray-400 mb-4">
                    Personalize as cores de todo o sistema. Clique em uma bolinha ou use o seletor de cor.
                  </p>

                  <div className="bg-gray-50 rounded-xl p-4 mb-4">
                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">Cabeçalho</p>
                    <ColorField
                      label="Fundo do cabeçalho"
                      value={themeDraft.headerBg}
                      onChange={tc('headerBg')}
                    />
                    <ColorField
                      label="Cor do texto / ícones"
                      value={themeDraft.headerAccent}
                      onChange={tc('headerAccent')}
                      description="Cor da linha superior e ícone de votação"
                    />
                  </div>

                  <div className="bg-gray-50 rounded-xl p-4 mb-4">
                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">Aplicativo</p>
                    <ColorField
                      label="Fundo das telas"
                      value={themeDraft.appBg}
                      onChange={tc('appBg')}
                      description="Cor de fundo da tela principal e subpáginas"
                    />
                    <ColorField
                      label="Cor primária (botões e destaques)"
                      value={themeDraft.primaryColor}
                      onChange={tc('primaryColor')}
                    />
                    <ColorField
                      label="Cor do texto geral"
                      value={themeDraft.bodyText}
                      onChange={tc('bodyText')}
                      description="Cor do texto nos cards e conteúdo"
                    />
                  </div>

                  <div className="bg-gray-50 rounded-xl p-4">
                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">Urna Eletrônica</p>
                    <ColorField
                      label="Cor de fundo da urna"
                      value={themeDraft.urnaColor}
                      onChange={tc('urnaColor')}
                      description="Cor do fundo externo na tela de votação"
                    />
                  </div>

                  <button
                    onClick={handleReset}
                    className="mt-4 flex items-center gap-2 text-xs text-gray-400 hover:text-red-500 transition-colors"
                  >
                    <RotateCcw className="w-3 h-3" /> Restaurar cores padrão
                  </button>
                </>
              )}

              {/* ── TAB: Resultados ── */}
              {tab === 'resultados' && (
                <>
                  <p className="text-xs text-gray-400 mb-4">
                    Personalize as cores da tela de resultados e relatórios.
                  </p>

                  <div className="bg-gray-50 rounded-xl p-4 mb-4">
                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">Tela de Resultados</p>
                    <ColorField
                      label="Cor do cabeçalho de resultados"
                      value={themeDraft.resultsBg}
                      onChange={tc('resultsBg')}
                      description="Fundo do cabeçalho do relatório de apuração"
                    />
                    <ColorField
                      label="Cor de destaque / participação"
                      value={themeDraft.resultsAccent}
                      onChange={tc('resultsAccent')}
                      description="Barra de participação, botão PDF e destaques"
                    />
                  </div>

                  {/* Preview */}
                  <div className="rounded-xl overflow-hidden border border-gray-200">
                    <div className="px-4 py-3" style={{ background: themeDraft.resultsBg }}>
                      <div className="text-white font-bold text-sm text-center">Resultado da Eleição</div>
                    </div>
                    <div className="bg-white p-3">
                      <div className="text-xs text-gray-400 mb-1">Participação: 75%</div>
                      <div className="w-full h-3 bg-gray-100 rounded-full overflow-hidden">
                        <div className="h-full rounded-full w-3/4 transition-all" style={{ background: themeDraft.resultsAccent }} />
                      </div>
                      <div className="mt-3">
                        <button
                          className="text-xs px-3 py-1.5 rounded-lg text-white font-semibold"
                          style={{ background: themeDraft.resultsAccent }}
                        >
                          Gerar PDF
                        </button>
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Actions */}
            <div className="flex gap-3 px-6 pb-5 pt-3 border-t border-gray-100 flex-shrink-0">
              <button onClick={closeModal} className="flex-1 border border-gray-300 text-gray-600 rounded-lg py-2 text-sm hover:bg-gray-50 transition-colors">
                Cancelar
              </button>
              <button onClick={handleSave} className="flex-1 text-white rounded-lg py-2 text-sm font-semibold hover:brightness-110 transition-all" style={{ background: themeDraft.primaryColor }}>
                Salvar
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export { darken };

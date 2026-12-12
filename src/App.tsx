import { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, Moon, RotateCcw, Sun, XCircle } from 'lucide-react';
import { CampaignSimulator } from './components/CampaignSimulator';
import { FormulasSection } from './components/FormulasSection';
import { InputPanel } from './components/InputPanel';
import { KpiSummary } from './components/KpiSummary';
import { ScenariosSection } from './components/ScenariosSection';
import { TopBar } from './components/TopBar';
import { CalculatorInputs, CurrencyCode, SavedScenario } from './types/calculator';
import {
  CURRENCIES,
  DEFAULT_INPUTS,
  INITIAL_SAVED_SCENARIOS,
  PRESET_TEMPLATES,
  buildSensitivityTable,
  calculateUnitEconomics,
  formatMoney,
  formatPercent,
  formatRoas,
  simulateCampaign,
} from './utils/economics';

const INPUTS_STORAGE_KEY = 'margenreal_inputs_v1';
const SCENARIOS_STORAGE_KEY = 'margenreal_scenarios_v1';
const THEME_STORAGE_KEY = 'margenreal_theme_v1';

function loadInitialInputs(): CalculatorInputs {
  try {
    const raw = localStorage.getItem(INPUTS_STORAGE_KEY);
    if (!raw) return DEFAULT_INPUTS;
    const parsed = JSON.parse(raw) as Partial<CalculatorInputs>;
    return { ...DEFAULT_INPUTS, ...parsed };
  } catch {
    return DEFAULT_INPUTS;
  }
}

function loadInitialScenarios(): SavedScenario[] {
  try {
    const raw = localStorage.getItem(SCENARIOS_STORAGE_KEY);
    if (!raw) return INITIAL_SAVED_SCENARIOS;
    const parsed = JSON.parse(raw) as SavedScenario[];
    return Array.isArray(parsed) ? parsed : INITIAL_SAVED_SCENARIOS;
  } catch {
    return INITIAL_SAVED_SCENARIOS;
  }
}

function loadInitialTheme(): boolean {
  try {
    return localStorage.getItem(THEME_STORAGE_KEY) === 'dark';
  } catch {
    return false;
  }
}

function findMatchingPresetId(input: CalculatorInputs): string {
  const match = PRESET_TEMPLATES.find(
    (p) =>
      p.inputs.sellingPrice === input.sellingPrice &&
      p.inputs.cogs === input.cogs &&
      p.inputs.shippingCost === input.shippingCost &&
      p.inputs.taxRate === input.taxRate &&
      p.inputs.otherVariablePercent === input.otherVariablePercent &&
      p.inputs.targetProfitValue === input.targetProfitValue
  );
  return match ? match.id : '';
}

export default function App() {
  const [inputs, setInputs] = useState<CalculatorInputs>(loadInitialInputs);
  const [scenarios, setScenarios] = useState<SavedScenario[]>(loadInitialScenarios);
  const [activePresetId, setActivePresetId] = useState<string>(() =>
    findMatchingPresetId(loadInitialInputs())
  );
  const [isDark, setIsDark] = useState<boolean>(loadInitialTheme);
  const [justSaved, setJustSaved] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, isDark ? 'dark' : 'light');
    } catch {
      // ignore storage errors
    }
  }, [isDark]);

  useEffect(() => {
    try {
      localStorage.setItem(INPUTS_STORAGE_KEY, JSON.stringify(inputs));
    } catch {
      // ignore storage errors
    }
  }, [inputs]);

  useEffect(() => {
    try {
      localStorage.setItem(SCENARIOS_STORAGE_KEY, JSON.stringify(scenarios));
    } catch {
      // ignore storage errors
    }
  }, [scenarios]);

  const economics = useMemo(() => calculateUnitEconomics(inputs), [inputs]);
  const simulation = useMemo(() => simulateCampaign(inputs, economics), [inputs, economics]);
  const sensitivityRows = useMemo(
    () => buildSensitivityTable(inputs, economics),
    [inputs, economics]
  );

  function handleFieldChange<K extends keyof CalculatorInputs>(
    field: K,
    value: CalculatorInputs[K]
  ) {
    if (field !== 'currency') {
      setActivePresetId('');
    }
    setInputs((prev) => ({ ...prev, [field]: value }));
  }

  function handleApplyPreset(presetId: string) {
    const found = PRESET_TEMPLATES.find((p) => p.id === presetId);
    if (!found) return;
    setActivePresetId(presetId);
    setInputs({ ...found.inputs, currency: inputs.currency });
  }

  function handleReset() {
    setActivePresetId('ecommerce-estandar');
    setInputs(DEFAULT_INPUTS);
  }

  function handleSaveScenario() {
    const newScenario: SavedScenario = {
      id: `sc-${Date.now()}`,
      updatedAt: new Date().toISOString(),
      inputs: {
        ...inputs,
        scenarioName: inputs.scenarioName.trim() || 'Escenario sin título',
      },
    };
    setScenarios((prev) => [newScenario, ...prev]);
    setJustSaved(true);
    window.setTimeout(() => setJustSaved(false), 2000);
  }

  function handleLoadScenario(loadedInputs: CalculatorInputs) {
    setActivePresetId('');
    setInputs({ ...loadedInputs });
    const el = document.getElementById('calculadora');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  }

  function handleDeleteScenario(id: string) {
    setScenarios((prev) => prev.filter((item) => item.id !== id));
  }

  async function handleCopySummary() {
    const cur = inputs.currency;
    const lines = [
      `Resumen Meta Ads — ${inputs.scenarioName || 'Sin título'} (${cur})`,
      `Precio de venta: ${formatMoney(economics.sellingPrice, cur)}`,
      `Margen antes de pauta: ${formatMoney(economics.contributionMargin, cur)} (${formatPercent(economics.contributionMarginPercent)})`,
      `CPA Máximo (Tope sin pérdida): ${economics.isUnitViable ? formatMoney(economics.maxCpa, cur) : 'Inviable'}`,
      `CPA Objetivo (Verde · Escalar): ${economics.isTargetAchievable ? formatMoney(economics.targetCpa, cur) : 'No viable'}`,
      `ROAS de Equilibrio: ${formatRoas(economics.breakEvenRoas)}`,
      `ROAS Objetivo: ${economics.isTargetAchievable ? formatRoas(economics.targetRoas) : '—'}`,
      `Simulación (${formatMoney(inputs.monthlyAdSpend, cur)}/mes a ROAS ${formatRoas(inputs.expectedRoas)}): Facturación ${formatMoney(simulation.projectedRevenue, cur)} -> Ganancia limpia ${formatMoney(simulation.netProfit, cur)}`,
    ].join('\n');

    try {
      await navigator.clipboard.writeText(lines);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  }

  function handleExportCsv() {
    const headers = [
      'Escenario',
      'Moneda',
      'Precio_Venta',
      'IVA_%',
      'Costo_Producto',
      'Envio',
      'Margen_Antes_Ads',
      'Margen_%',
      'CPA_Maximo',
      'CPA_Objetivo',
      'ROAS_Equilibrio',
      'ROAS_Objetivo',
      'Inversion_Mensual',
      'ROAS_Proyectado',
      'Facturacion_Bruta',
      'Ganancia_Limpia',
    ];

    const list = scenarios.length > 0 ? scenarios : [{ id: 'current', updatedAt: '', inputs }];
    const rows = list.map((s) => {
      const e = calculateUnitEconomics(s.inputs);
      const sim = simulateCampaign(s.inputs, e);
      return [
        `"${(s.inputs.scenarioName || 'Sin título').replace(/"/g, '""')}"`,
        s.inputs.currency,
        e.sellingPrice.toFixed(2),
        s.inputs.taxRate.toFixed(2),
        e.cogs.toFixed(2),
        e.shippingCost.toFixed(2),
        e.contributionMargin.toFixed(2),
        e.contributionMarginPercent.toFixed(2),
        e.maxCpa.toFixed(2),
        e.targetCpa.toFixed(2),
        Number.isFinite(e.breakEvenRoas) ? e.breakEvenRoas.toFixed(2) : 'Inviable',
        Number.isFinite(e.targetRoas) ? e.targetRoas.toFixed(2) : 'Inviable',
        sim.monthlyAdSpend.toFixed(2),
        sim.expectedRoas.toFixed(2),
        sim.projectedRevenue.toFixed(2),
        sim.netProfit.toFixed(2),
      ].join(',');
    });

    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'margenreal-meta-ads.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  return (
    <div className="min-h-screen bg-white text-[#06182B] transition-colors dark:bg-[#030C17] dark:text-slate-100">
      <TopBar onSaveScenario={handleSaveScenario} justSaved={justSaved} />

      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Hero & Workspace Toolbar */}
        <section id="calculadora" className="scroll-mt-20 pt-7 sm:pt-9">
          <div className="max-w-3xl">
            <p className="font-mono text-xs font-semibold tracking-wider text-[#0284C7] dark:text-cyan-400">
              LECTURA DE DATOS Y CONTROL OPERATIVO · META ADS
            </p>
            <h1
              className="mt-2 font-display text-3xl font-extrabold tracking-tight text-[#06182B] sm:text-4xl dark:text-white"
              style={{ textWrap: 'balance' }}
            >
              Facturar no es ganar. Controla tus márgenes con un{' '}
              <span className="text-[#0284C7] dark:text-cyan-400">semáforo real de decisión</span>.
            </h1>
            <p className="mt-2.5 text-base leading-relaxed text-slate-600 dark:text-slate-400">
              Calcula tu margen real por pedido, tu CPA máximo, tu CPA objetivo y tu ROAS de equilibrio para saber exactamente cuándo escalar, optimizar o apagar tus anuncios.
            </p>

            {/* Unboxed Traffic Light Legend echoing reference slide */}
            <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 font-mono text-xs font-semibold">
              <span className="inline-flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400">
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                VERDE · ESCALAR
              </span>
              <span className="inline-flex items-center gap-1.5 text-amber-600 dark:text-amber-400">
                <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                ÁMBAR · OPTIMIZAR
              </span>
              <span className="inline-flex items-center gap-1.5 text-red-600 dark:text-red-400">
                <XCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                ROJO · APAGAR
              </span>
            </div>
          </div>

          {/* Workspace Toolbar */}
          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-y border-slate-200 py-3.5 dark:border-slate-800">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="mr-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
                Plantillas:
              </span>
              {PRESET_TEMPLATES.map((tpl) => (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => handleApplyPreset(tpl.id)}
                  className={`min-h-[36px] rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    activePresetId === tpl.id
                      ? 'bg-[#06182B] text-white dark:bg-cyan-500 dark:text-[#06182B]'
                      : 'bg-white text-[#06182B] border border-slate-200 hover:border-[#0284C7] hover:text-[#0284C7] dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-cyan-400'
                  }`}
                >
                  {tpl.name}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <label htmlFor="currency-select" className="sr-only">
                Moneda
              </label>
              <select
                id="currency-select"
                value={inputs.currency}
                onChange={(e) => handleFieldChange('currency', e.target.value as CurrencyCode)}
                className="min-h-[36px] rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-mono text-xs font-semibold text-[#06182B] focus:border-[#0284C7] focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
              >
                {Object.values(CURRENCIES).map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.label}
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={handleReset}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-[#0284C7] hover:text-[#0284C7] whitespace-nowrap shrink-0 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-cyan-400"
              >
                <RotateCcw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Restablecer</span>
              </button>

              <button
                type="button"
                onClick={() => setIsDark((prev) => !prev)}
                aria-label={isDark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-[#0284C7] hover:text-[#0284C7] whitespace-nowrap shrink-0 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-cyan-400"
              >
                {isDark ? (
                  <Sun className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                ) : (
                  <Moon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                )}
                <span>{isDark ? 'Claro' : 'Oscuro'}</span>
              </button>
            </div>
          </div>

          {activePresetId && (
            <p className="mt-2.5 font-mono text-xs text-[#0369A1] dark:text-cyan-400">
              {(() => {
                const tpl = PRESET_TEMPLATES.find((p) => p.id === activePresetId);
                if (!tpl) return null;
                return `Plantilla cargada (${tpl.name}): ${tpl.subtitle} · IVA ${inputs.taxRate}% · Pasarela ${inputs.gatewayPercent}% · Devoluciones ${inputs.otherVariablePercent}% · Inversión ${formatMoney(inputs.monthlyAdSpend, inputs.currency)} · ROAS ${formatRoas(inputs.expectedRoas)} (edita cualquier campo para recalcular).`;
              })()}
            </p>
          )}

          {/* 2-Column Calculator Split */}
          <div className="mt-7 grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <InputPanel inputs={inputs} economics={economics} onChange={handleFieldChange} />
            </div>
            <div className="lg:col-span-7">
              <KpiSummary currency={inputs.currency} economics={economics} />
            </div>
          </div>
        </section>

        {/* Campaign Profit Simulator */}
        <CampaignSimulator
          inputs={inputs}
          economics={economics}
          simulation={simulation}
          sensitivityRows={sensitivityRows}
          onChange={handleFieldChange}
        />

        {/* Saved Scenarios Comparison */}
        <ScenariosSection
          scenarios={scenarios}
          onLoadScenario={handleLoadScenario}
          onDeleteScenario={handleDeleteScenario}
          onSaveCurrent={handleSaveScenario}
          onCopySummary={handleCopySummary}
          onExportCsv={handleExportCsv}
          copied={copied}
        />

        {/* Transparent Formulas & Criteria */}
        <FormulasSection />
      </main>

      <footer className="border-t border-slate-200 bg-[#06182B] py-6 text-xs text-slate-300 dark:border-slate-800 dark:bg-[#020810]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <span className="font-medium text-white">
            MargenReal · Calculadora y semáforo de rentabilidad para Meta Ads
          </span>
          <span className="font-mono text-cyan-300">
            Los cálculos se guardan localmente en tu navegador
          </span>
        </div>
      </footer>
    </div>
  );
}

import { ArrowUpRight, Copy, Download, Trash2 } from 'lucide-react';
import { CalculatorInputs, SavedScenario } from '../types/calculator';
import {
  calculateUnitEconomics,
  formatMoney,
  formatPercent,
  formatRoas,
  simulateCampaign,
} from '../utils/economics';

interface ScenariosSectionProps {
  scenarios: SavedScenario[];
  onLoadScenario: (inputs: CalculatorInputs) => void;
  onDeleteScenario: (id: string) => void;
  onSaveCurrent: () => void;
  onCopySummary: () => void;
  onExportCsv: () => void;
  copied: boolean;
}

export function ScenariosSection({
  scenarios,
  onLoadScenario,
  onDeleteScenario,
  onSaveCurrent,
  onCopySummary,
  onExportCsv,
  copied,
}: ScenariosSectionProps) {
  return (
    <section id="escenarios" className="scroll-mt-24 pt-12">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-xs font-semibold tracking-wider text-[#0284C7] dark:text-cyan-400">
            COMPARATIVA DE OFERTAS
          </p>
          <h2 className="mt-1 font-display text-2xl font-bold tracking-tight text-[#06182B] dark:text-slate-50">
            Escenarios Guardados
          </h2>
          <p className="mt-1 max-w-2xl text-sm text-slate-600 dark:text-slate-400">
            Guarda tus productos o packs en este navegador para comparar qué oferta soporta mejor la subasta de Meta Ads.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onCopySummary}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-[#06182B] transition-colors hover:border-[#0284C7] hover:text-[#0284C7] whitespace-nowrap shrink-0 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-cyan-400 dark:hover:text-cyan-400"
          >
            <Copy className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{copied ? 'Resumen copiado' : 'Copiar resumen'}</span>
          </button>

          <button
            type="button"
            onClick={onExportCsv}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#06182B] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#0B2645] whitespace-nowrap shrink-0 dark:bg-cyan-600 dark:hover:bg-cyan-500"
          >
            <Download className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Exportar CSV</span>
          </button>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        {scenarios.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <p className="text-sm font-medium text-[#06182B] dark:text-slate-200">
              Aún no tienes escenarios guardados.
            </p>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Guarda tu configuración actual para compararla con otros productos o packs.
            </p>
            <button
              type="button"
              onClick={onSaveCurrent}
              className="mt-4 inline-flex min-h-[40px] items-center rounded-lg bg-[#0284C7] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#0369A1]"
            >
              Guardar escenario actual
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-500 dark:border-slate-800 dark:bg-slate-950/40 dark:text-slate-400">
                  <th className="px-5 py-3.5 font-medium">Producto / Oferta</th>
                  <th className="px-3 py-3.5 text-right font-medium">Precio</th>
                  <th className="px-3 py-3.5 text-right font-medium">Margen</th>
                  <th className="px-3 py-3.5 text-right font-medium">CPA Máx.</th>
                  <th className="px-3 py-3.5 text-right font-medium">CPA Obj.</th>
                  <th className="px-3 py-3.5 text-right font-medium">ROAS Equil.</th>
                  <th className="px-3 py-3.5 text-right font-medium">ROAS Obj.</th>
                  <th className="px-3 py-3.5 text-right font-medium">Ganancia limpia</th>
                  <th className="px-5 py-3.5 text-right font-medium">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {scenarios.map((item) => {
                  const econ = calculateUnitEconomics(item.inputs);
                  const sim = simulateCampaign(item.inputs, econ);
                  const cur = item.inputs.currency;

                  return (
                    <tr
                      key={item.id}
                      className="transition-colors hover:bg-sky-50/50 dark:hover:bg-slate-800/40"
                    >
                      <td className="px-5 py-3.5">
                        <div className="font-semibold text-[#06182B] dark:text-slate-100">
                          {item.inputs.scenarioName || 'Escenario sin nombre'}
                        </div>
                        <div className="mt-0.5 font-mono text-xs text-slate-500 dark:text-slate-400">
                          {cur} · Inversión {formatMoney(item.inputs.monthlyAdSpend, cur)} · ROAS{' '}
                          {formatRoas(item.inputs.expectedRoas)}
                        </div>
                      </td>
                      <td className="px-3 py-3.5 text-right font-mono tabular-nums text-[#06182B] dark:text-slate-200">
                        {formatMoney(econ.sellingPrice, cur)}
                      </td>
                      <td className="px-3 py-3.5 text-right font-mono tabular-nums text-[#06182B] dark:text-slate-200">
                        {formatPercent(econ.contributionMarginPercent)}
                      </td>
                      <td className="px-3 py-3.5 text-right font-mono font-semibold tabular-nums text-amber-600 dark:text-amber-400">
                        {econ.isUnitViable ? formatMoney(econ.maxCpa, cur) : 'Inviable'}
                      </td>
                      <td className="px-3 py-3.5 text-right font-mono font-semibold tabular-nums text-emerald-600 dark:text-emerald-400">
                        {econ.isTargetAchievable ? formatMoney(econ.targetCpa, cur) : '—'}
                      </td>
                      <td className="px-3 py-3.5 text-right font-mono font-bold tabular-nums text-[#0284C7] dark:text-cyan-400">
                        {formatRoas(econ.breakEvenRoas)}
                      </td>
                      <td className="px-3 py-3.5 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300">
                        {econ.isTargetAchievable ? formatRoas(econ.targetRoas) : '—'}
                      </td>
                      <td
                        className={`px-3 py-3.5 text-right font-mono font-bold tabular-nums ${
                          sim.trafficLight === 'scale'
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : sim.trafficLight === 'optimize'
                              ? 'text-amber-600 dark:text-amber-400'
                              : 'text-red-600 dark:text-red-400'
                        }`}
                      >
                        {sim.netProfit > 0 ? '+' : ''}
                        {formatMoney(sim.netProfit, cur)}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <div className="inline-flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => onLoadScenario(item.inputs)}
                            className="inline-flex min-h-[34px] items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-[#06182B] transition-colors hover:border-[#0284C7] hover:text-[#0284C7] whitespace-nowrap shrink-0 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:hover:border-cyan-400 dark:hover:text-cyan-400"
                          >
                            <span>Cargar</span>
                            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteScenario(item.id)}
                            aria-label={`Eliminar ${item.inputs.scenarioName}`}
                            className="inline-flex min-h-[34px] min-w-[34px] items-center justify-center rounded-md text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40 dark:hover:text-red-400"
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}

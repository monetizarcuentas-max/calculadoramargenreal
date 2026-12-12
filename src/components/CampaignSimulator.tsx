import { AlertTriangle, CheckCircle2, XCircle } from 'lucide-react';
import {
  CalculatorInputs,
  EconomicsResult,
  SensitivityRow,
  SimulationResult,
  TrafficLightState,
} from '../types/calculator';
import { CURRENCIES, formatMoney, formatPercent, formatRoas } from '../utils/economics';
import { NumericInput } from './NumericInput';

interface CampaignSimulatorProps {
  inputs: CalculatorInputs;
  economics: EconomicsResult;
  simulation: SimulationResult;
  sensitivityRows: SensitivityRow[];
  onChange: <K extends keyof CalculatorInputs>(field: K, value: CalculatorInputs[K]) => void;
}

function TrafficLightLabel({
  state,
  onDark = false,
}: {
  state: TrafficLightState;
  onDark?: boolean;
}) {
  if (state === 'scale') {
    return (
      <span
        className={`inline-flex items-center gap-1.5 font-mono text-xs font-semibold ${
          onDark ? 'text-emerald-400' : 'text-emerald-700 dark:text-emerald-400'
        }`}
      >
        <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        VERDE · ESCALAR
      </span>
    );
  }
  if (state === 'optimize') {
    return (
      <span
        className={`inline-flex items-center gap-1.5 font-mono text-xs font-semibold ${
          onDark ? 'text-amber-400' : 'text-amber-700 dark:text-amber-400'
        }`}
      >
        <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        ÁMBAR · OPTIMIZAR
      </span>
    );
  }
  return (
    <span
      className={`inline-flex items-center gap-1.5 font-mono text-xs font-semibold ${
        onDark ? 'text-red-400' : 'text-red-600 dark:text-red-400'
      }`}
    >
      <XCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      ROJO · APAGAR
    </span>
  );
}

export function CampaignSimulator({
  inputs,
  economics,
  simulation,
  sensitivityRows,
  onChange,
}: CampaignSimulatorProps) {
  const symbol = CURRENCIES[inputs.currency].symbol;
  const spendPresets = [1000, 3000, 5000, 10000, 25000];

  const isLosingWhileBilling =
    simulation.projectedRevenue > 0 && simulation.netProfit < 0;

  return (
    <section id="simulador" className="scroll-mt-24 pt-12">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-xs font-semibold tracking-wider text-[#0284C7] dark:text-cyan-400">
            SEMÁFORO DE DECISIONES Y PROYECCIÓN
          </p>
          <h2 className="mt-1 font-display text-2xl font-bold tracking-tight text-[#06182B] dark:text-slate-50">
            Simulador de Campaña: Facturar no es Ganar
          </h2>
          <p className="mt-1 max-w-2xl text-sm text-slate-600 dark:text-slate-400">
            Mueve el ROAS para ver en qué color del semáforo cae tu campaña y cuánto dinero limpio te queda al final del mes.
          </p>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        {/* Midnight Navy Traffic Light Banner */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 bg-[#06182B] px-5 py-3.5 text-white dark:border-slate-800 sm:px-6">
          <div className="flex flex-wrap items-center gap-3">
            <span className="font-mono text-xs text-slate-300">
              DIAGNÓSTICO CON ROAS{' '}
              <strong className="text-cyan-300 tabular-nums">
                {formatRoas(inputs.expectedRoas)}
              </strong>
              :
            </span>
            <TrafficLightLabel state={simulation.trafficLight} onDark />
          </div>
          <span className="font-mono text-xs text-slate-300 tabular-nums">
            CPA actual: <strong className="text-white">{formatMoney(simulation.impliedCpa, inputs.currency)}</strong>
          </span>
        </div>

        {/* Simulator Controls */}
        <div className="grid grid-cols-1 gap-6 border-b border-slate-200 p-5 dark:border-slate-800 sm:p-6 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-6">
            <div className="flex items-baseline justify-between gap-2">
              <label
                htmlFor="monthly-spend"
                className="text-sm font-medium text-[#06182B] dark:text-slate-200"
              >
                Inversión mensual en Meta Ads
              </label>
              <span className="font-mono text-xs text-slate-500 tabular-nums dark:text-slate-400">
                {formatMoney(inputs.monthlyAdSpend / 30, inputs.currency)} / día aprox.
              </span>
            </div>
            <div className="relative flex items-center">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute left-3 font-mono text-sm text-slate-500 dark:text-slate-400"
              >
                {symbol}
              </span>
              <NumericInput
                id="monthly-spend"
                value={inputs.monthlyAdSpend}
                onChange={(val) => onChange('monthlyAdSpend', val)}
                className="min-h-[42px] w-full rounded-lg border border-slate-300 bg-white py-2 pl-8 pr-3 font-mono text-sm font-semibold text-[#06182B] tabular-nums placeholder:text-slate-400 focus:border-[#0284C7] focus:outline-none focus:ring-2 focus:ring-[#0284C7]/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </div>
            <div className="flex flex-wrap gap-1.5">
              {spendPresets.map((amount) => (
                <button
                  key={amount}
                  type="button"
                  onClick={() => onChange('monthlyAdSpend', amount)}
                  className={`rounded-md px-2.5 py-1 font-mono text-xs font-semibold tabular-nums transition-colors whitespace-nowrap shrink-0 ${
                    inputs.monthlyAdSpend === amount
                      ? 'bg-[#06182B] text-white dark:bg-cyan-500 dark:text-[#06182B]'
                      : 'bg-slate-100 text-slate-700 hover:bg-sky-50 hover:text-[#0369A1] dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                  }`}
                >
                  {formatMoney(amount, inputs.currency)}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3 lg:col-span-6">
            <div className="flex items-baseline justify-between gap-2">
              <label
                htmlFor="expected-roas"
                className="text-sm font-medium text-[#06182B] dark:text-slate-200"
              >
                ROAS actual o proyectado en Meta Ads
              </label>
              <span className="font-mono text-xs font-medium text-[#0284C7] tabular-nums dark:text-cyan-400">
                Costo por venta: {formatMoney(simulation.impliedCpa, inputs.currency)}
              </span>
            </div>
            <div className="flex items-center gap-4">
              <input
                aria-label="Deslizador de ROAS"
                type="range"
                min={0.5}
                max={8}
                step={0.05}
                value={Math.min(8, Math.max(0.5, inputs.expectedRoas))}
                onChange={(e) => onChange('expectedRoas', parseFloat(e.target.value))}
                className="h-2 w-full cursor-pointer accent-[#0284C7] dark:accent-cyan-400"
              />
              <div className="relative flex w-28 shrink-0 items-center">
                <NumericInput
                  id="expected-roas"
                  value={inputs.expectedRoas}
                  onChange={(val) => onChange('expectedRoas', val)}
                  className="min-h-[42px] w-full rounded-lg border border-slate-300 bg-white py-2 pl-3 pr-7 font-mono text-sm font-semibold text-[#06182B] tabular-nums placeholder:text-slate-400 focus:border-[#0284C7] focus:outline-none focus:ring-2 focus:ring-[#0284C7]/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute right-2.5 font-mono text-sm text-slate-500"
                >
                  x
                </span>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
              <span>Ir directo a:</span>
              {economics.isUnitViable && (
                <button
                  type="button"
                  onClick={() =>
                    onChange('expectedRoas', Number(economics.breakEvenRoas.toFixed(2)))
                  }
                  className="rounded-md border border-sky-200 bg-sky-50 px-2.5 py-1 font-mono text-xs font-semibold text-[#0369A1] transition-colors hover:bg-sky-100 dark:border-cyan-900 dark:bg-cyan-950/40 dark:text-cyan-300"
                >
                  Equilibrio ({formatRoas(economics.breakEvenRoas)})
                </button>
              )}
              {economics.isTargetAchievable && (
                <button
                  type="button"
                  onClick={() =>
                    onChange('expectedRoas', Number(economics.targetRoas.toFixed(2)))
                  }
                  className="rounded-md border border-emerald-200 bg-emerald-50 px-2.5 py-1 font-mono text-xs font-semibold text-emerald-700 transition-colors hover:bg-emerald-100 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300"
                >
                  Objetivo Verde ({formatRoas(economics.targetRoas)})
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Contrast Strip: Facturación Bruta vs. Ganancia Neta Real */}
        <div className="grid grid-cols-1 divide-y divide-slate-200 border-b border-slate-200 md:grid-cols-4 md:divide-x md:divide-y-0 dark:divide-slate-800 dark:border-slate-800">
          <div className="p-5 sm:p-6">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Lo que vendes (Facturación bruta)
            </p>
            <p className="mt-2 font-mono text-2xl font-bold text-[#06182B] tabular-nums dark:text-slate-50">
              {formatMoney(simulation.projectedRevenue, inputs.currency)}
            </p>
            <p className="mt-1 font-mono text-xs text-slate-500 tabular-nums dark:text-slate-400">
              {Math.round(simulation.estimatedOrders).toLocaleString('es-ES')} pedidos estimados
            </p>
          </div>

          <div className="p-5 sm:p-6">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Costos de producto, envío e IVA
            </p>
            <p className="mt-2 font-mono text-2xl font-bold text-[#06182B] tabular-nums dark:text-slate-50">
              -{formatMoney(simulation.totalProductAndOpsCost, inputs.currency)}
            </p>
            <p className="mt-1 font-mono text-xs text-slate-500 tabular-nums dark:text-slate-400">
              Producto {formatMoney(simulation.totalCogsCost, inputs.currency)} · IVA{' '}
              {formatMoney(simulation.totalTaxCost, inputs.currency)}
            </p>
          </div>

          <div className="p-5 sm:p-6">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Gasto en Meta Ads
            </p>
            <p className="mt-2 font-mono text-2xl font-bold text-[#0284C7] tabular-nums dark:text-cyan-400">
              -{formatMoney(simulation.monthlyAdSpend, inputs.currency)}
            </p>
            <p className="mt-1 font-mono text-xs text-slate-500 tabular-nums dark:text-slate-400">
              Costo por venta {formatMoney(simulation.impliedCpa, inputs.currency)}
            </p>
          </div>

          <div className="bg-slate-50/80 p-5 sm:p-6 dark:bg-slate-950/60">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-semibold text-[#06182B] dark:text-slate-300">
                Ganancia limpia en tu bolsillo
              </p>
            </div>
            <p
              className={`mt-2 font-mono text-2xl font-bold tabular-nums ${
                simulation.trafficLight === 'scale'
                  ? 'text-emerald-600 dark:text-emerald-400'
                  : simulation.trafficLight === 'optimize'
                    ? 'text-amber-600 dark:text-amber-400'
                    : 'text-red-600 dark:text-red-400'
              }`}
            >
              {simulation.netProfit > 0 ? '+' : ''}
              {formatMoney(simulation.netProfit, inputs.currency)}
            </p>
            <div className="mt-1.5 flex items-center justify-between gap-2">
              <span className="font-mono text-xs text-slate-600 tabular-nums dark:text-slate-400">
                Margen: {formatPercent(simulation.netProfitMarginPercent)}
              </span>
              <TrafficLightLabel state={simulation.trafficLight} />
            </div>
          </div>
        </div>

        {/* Plain-language Reality Check */}
        {isLosingWhileBilling && (
          <div className="border-b border-slate-200 bg-red-50/80 px-5 py-3.5 text-sm text-red-800 dark:border-slate-800 dark:bg-red-950/30 dark:text-red-300 sm:px-6">
            <strong className="font-semibold">Semáforo en rojo — Trampa de facturación:</strong> Con ROAS{' '}
            <span className="font-mono font-semibold tabular-nums">
              {formatRoas(inputs.expectedRoas)}
            </span>{' '}
            facturas{' '}
            <span className="font-mono font-semibold tabular-nums">
              {formatMoney(simulation.projectedRevenue, inputs.currency)}
            </span>{' '}
            al mes, pero pierdes{' '}
            <span className="font-mono font-semibold tabular-nums">
              {formatMoney(Math.abs(simulation.netProfit), inputs.currency)}
            </span>{' '}
            de tu bolsillo. Necesitas al menos ROAS{' '}
            <span className="font-mono font-semibold tabular-nums">
              {formatRoas(economics.breakEvenRoas)}
            </span>{' '}
            para salir del rojo.
          </div>
        )}

        {/* Sensitivity Table */}
        <div className="p-5 sm:p-6">
          <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="font-display text-base font-bold text-[#06182B] dark:text-slate-50">
              Semáforo por Niveles de ROAS (Inversión de{' '}
              <span className="font-mono text-[#0284C7] tabular-nums dark:text-cyan-400">
                {formatMoney(inputs.monthlyAdSpend, inputs.currency)}
              </span>
              )
            </h3>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Haz clic en cualquier fila para probar ese ROAS
            </span>
          </div>

          {sensitivityRows.length === 0 ? (
            <p className="py-6 text-center text-sm text-slate-500 dark:text-slate-400">
              Ajusta el precio de venta y los costos para obtener un margen positivo y ver el semáforo de ROAS.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[700px] text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs font-medium text-slate-500 dark:border-slate-800 dark:text-slate-400">
                    <th className="pb-2.5 font-medium">Escenario</th>
                    <th className="pb-2.5 text-right font-medium">ROAS</th>
                    <th className="pb-2.5 text-right font-medium">CPA</th>
                    <th className="pb-2.5 text-right font-medium">Pedidos</th>
                    <th className="pb-2.5 text-right font-medium">Facturación</th>
                    <th className="pb-2.5 text-right font-medium">Ganancia limpia</th>
                    <th className="pb-2.5 text-right font-medium">Margen</th>
                    <th className="pb-2.5 text-right font-medium">Semáforo</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
                  {sensitivityRows.map((row) => (
                    <tr
                      key={`${row.roas}-${row.label}`}
                      onClick={() => onChange('expectedRoas', row.roas)}
                      className={`cursor-pointer transition-colors hover:bg-sky-50/60 dark:hover:bg-slate-800/50 ${
                        row.isCurrent ? 'bg-sky-50/80 dark:bg-cyan-950/30' : ''
                      }`}
                    >
                      <td className="py-2.5 pr-3 font-medium text-[#06182B] dark:text-slate-200">
                        <span>{row.label}</span>
                        {row.isCurrent && (
                          <span className="ml-2 font-mono text-xs font-semibold text-[#0284C7] dark:text-cyan-400">
                            · Actual
                          </span>
                        )}
                      </td>
                      <td className="py-2.5 text-right font-mono font-bold tabular-nums text-[#06182B] dark:text-slate-100">
                        {formatRoas(row.roas)}
                      </td>
                      <td className="py-2.5 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300">
                        {formatMoney(row.impliedCpa, inputs.currency)}
                      </td>
                      <td className="py-2.5 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300">
                        {Math.round(row.orders).toLocaleString('es-ES')}
                      </td>
                      <td className="py-2.5 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300">
                        {formatMoney(row.revenue, inputs.currency)}
                      </td>
                      <td
                        className={`py-2.5 text-right font-mono font-bold tabular-nums ${
                          row.trafficLight === 'scale'
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : row.trafficLight === 'optimize'
                              ? 'text-amber-600 dark:text-amber-400'
                              : 'text-red-600 dark:text-red-400'
                        }`}
                      >
                        {row.netProfit > 0 ? '+' : ''}
                        {formatMoney(row.netProfit, inputs.currency)}
                      </td>
                      <td className="py-2.5 text-right font-mono tabular-nums text-slate-600 dark:text-slate-400">
                        {formatPercent(row.netMarginPercent)}
                      </td>
                      <td className="py-2.5 pl-3 text-right">
                        <TrafficLightLabel state={row.trafficLight} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

import { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  TrendingUp,
  XCircle,
} from 'lucide-react';
import { CurrencyCode, EconomicsResult } from '../types/calculator';
import { formatMoney, formatPercent, formatRoas } from '../utils/economics';

interface KpiSummaryProps {
  currency: CurrencyCode;
  economics: EconomicsResult;
}

export function KpiSummary({ currency, economics }: KpiSummaryProps) {
  const [showBreakdown, setShowBreakdown] = useState(false);
  const {
    sellingPrice,
    taxAmount,
    cogs,
    shippingCost,
    gatewayFee,
    otherVariableCost,
    contributionMargin,
    contributionMarginPercent,
    contributionMarginOnNetPercent,
    maxCpa,
    breakEvenRoas,
    desiredProfitPerOrder,
    targetCpa,
    targetRoas,
    isUnitViable,
    isTargetAchievable,
  } = economics;

  const fulfillmentAndFees = shippingCost + gatewayFee + otherVariableCost;

  const segments =
    sellingPrice > 0
      ? [
          {
            key: 'tax',
            label: 'IVA',
            amount: taxAmount,
            pct: (taxAmount / sellingPrice) * 100,
            barClass: 'bg-slate-400 dark:bg-slate-600',
          },
          {
            key: 'cogs',
            label: 'Producto',
            amount: cogs,
            pct: (cogs / sellingPrice) * 100,
            barClass: 'bg-[#06182B] dark:bg-slate-400',
          },
          {
            key: 'ops',
            label: 'Envío y comisiones',
            amount: fulfillmentAndFees,
            pct: (fulfillmentAndFees / sellingPrice) * 100,
            barClass: 'bg-amber-500 dark:bg-amber-400',
          },
          {
            key: 'ads',
            label: 'Meta Ads (CPA Obj.)',
            amount: Math.max(0, targetCpa),
            pct: Math.max(0, (targetCpa / sellingPrice) * 100),
            barClass: 'bg-[#0284C7] dark:bg-cyan-500',
          },
          {
            key: 'profit',
            label: 'Ganancia limpia',
            amount: isTargetAchievable ? desiredProfitPerOrder : Math.max(0, contributionMargin),
            pct: isTargetAchievable
              ? (desiredProfitPerOrder / sellingPrice) * 100
              : Math.max(0, contributionMarginPercent),
            barClass: 'bg-emerald-600 dark:bg-emerald-500',
          },
        ]
      : [];

  return (
    <div className="space-y-4">
      {/* Primary 2x2 KPI Grid with Midnight Navy contrast header */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-[#06182B] px-5 py-4 text-white dark:border-slate-800 sm:px-6">
          <div>
            <p className="font-mono text-xs font-medium tracking-wider text-cyan-300">
              TABLERO DE LÍMITES · META ADS
            </p>
            <h2 className="mt-1 font-display text-lg font-bold tracking-tight text-white">
              Tus Límites Reales de Rentabilidad
            </h2>
          </div>

          <div className="flex items-center gap-2 font-mono text-xs font-semibold">
            {!isUnitViable ? (
              <span className="inline-flex items-center gap-1.5 text-red-400">
                <XCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                ROJO · COSTOS SUPERAN AL PRECIO
              </span>
            ) : !isTargetAchievable ? (
              <span className="inline-flex items-center gap-1.5 text-amber-400">
                <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
                ÁMBAR · MARGEN AJUSTADO
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-emerald-400">
                <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                VERDE · ESTRUCTURA VIABLE
              </span>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 divide-y divide-slate-200 sm:grid-cols-2 sm:divide-y-0 dark:divide-slate-800">
          {/* KPI 1: Margen antes de anuncios */}
          <div className="p-5 sm:border-b sm:border-r sm:border-slate-200 dark:sm:border-slate-800">
            <p className="text-sm font-medium text-slate-600 dark:text-slate-400">
              Tu margen antes de anuncios
            </p>
            <div className="mt-1.5 flex items-baseline gap-3">
              <span
                className={`font-mono text-3xl font-bold tracking-tight tabular-nums ${
                  isUnitViable
                    ? 'text-[#06182B] dark:text-white'
                    : 'text-red-600 dark:text-red-400'
                }`}
              >
                {formatMoney(contributionMargin, currency)}
              </span>
              <span className="font-mono text-sm font-semibold text-[#0284C7] tabular-nums dark:text-cyan-400">
                {formatPercent(contributionMarginPercent)}
              </span>
            </div>
            <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
              {economics.taxAmount > 0
                ? `Lo que te sobra de cada pedido (${formatPercent(contributionMarginOnNetPercent)} sin IVA).`
                : 'Lo que te sobra de cada pedido tras producto y envío.'}
            </p>
          </div>

          {/* KPI 2: CPA Máximo */}
          <div className="p-5 sm:border-b sm:border-slate-200 dark:sm:border-slate-800">
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm font-medium text-slate-600 dark:text-slate-400">
                CPA Máximo (Tope sin pérdida)
              </p>
              <span className="font-mono text-[11px] font-semibold text-amber-700 dark:text-amber-400">
                ÁMBAR · LÍMITE
              </span>
            </div>
            <div className="mt-1.5 flex items-baseline gap-3">
              <span
                className={`font-mono text-3xl font-bold tracking-tight tabular-nums ${
                  isUnitViable
                    ? 'text-amber-600 dark:text-amber-400'
                    : 'text-red-600 dark:text-red-400'
                }`}
              >
                {isUnitViable ? formatMoney(maxCpa, currency) : 'Inviable'}
              </span>
            </div>
            <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
              Arriba de este CPA entras en rojo: apaga el anuncio para no quemar caja.
            </p>
          </div>

          {/* KPI 3: CPA Objetivo */}
          <div className="p-5 sm:border-r sm:border-slate-200 dark:sm:border-slate-800">
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm font-medium text-slate-600 dark:text-slate-400">
                CPA Objetivo (Para escalar)
              </p>
              <span className="font-mono text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                VERDE · ESCALAR
              </span>
            </div>
            <div className="mt-1.5 flex items-baseline gap-3">
              <span
                className={`font-mono text-3xl font-bold tracking-tight tabular-nums ${
                  isTargetAchievable
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-red-600 dark:text-red-400'
                }`}
              >
                {isTargetAchievable ? formatMoney(targetCpa, currency) : 'No viable'}
              </span>
              {isTargetAchievable && (
                <span className="font-mono text-xs font-semibold text-emerald-700 tabular-nums dark:text-emerald-400">
                  +{formatMoney(desiredProfitPerOrder, currency)} limpios
                </span>
              )}
            </div>
            <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
              {isTargetAchievable
                ? 'Costo por compra ideal para quedarte con tu ganancia limpia.'
                : 'Baja la ganancia deseada o sube el precio para dejar margen a Meta.'}
            </p>
          </div>

          {/* KPI 4: ROAS de Equilibrio y ROAS Objetivo */}
          <div className="p-5">
            <p className="text-sm font-medium text-slate-600 dark:text-slate-400">
              ROAS de Equilibrio / Objetivo
            </p>
            <div className="mt-1.5 flex flex-wrap items-baseline gap-3">
              <span
                className={`font-mono text-3xl font-bold tracking-tight tabular-nums ${
                  isUnitViable
                    ? 'text-[#0284C7] dark:text-cyan-400'
                    : 'text-red-600 dark:text-red-400'
                }`}
              >
                {formatRoas(breakEvenRoas)}
              </span>
              <span className="text-sm text-slate-400" aria-hidden="true">
                /
              </span>
              <span className="font-mono text-xl font-bold text-emerald-600 tabular-nums dark:text-emerald-400">
                {isTargetAchievable ? `${formatRoas(targetRoas)} obj.` : '—'}
              </span>
            </div>
            <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
              {isUnitViable
                ? `Debajo de ${formatRoas(breakEvenRoas)} es semáforo rojo aunque factures.`
                : 'Sin margen positivo ningún ROAS salva la campaña.'}
            </p>
          </div>
        </div>

        {/* Compact distribution bar + collapsible full ledger */}
        <div className="border-t border-slate-200 px-5 py-4 dark:border-slate-800 sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-medium text-[#06182B] dark:text-slate-300">
              Reparto de cada {formatMoney(sellingPrice, currency)} vendido
            </span>
            <button
              type="button"
              onClick={() => setShowBreakdown((prev) => !prev)}
              aria-expanded={showBreakdown}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#0284C7] hover:underline dark:text-cyan-400"
            >
              <span>{showBreakdown ? 'Ocultar detalle' : 'Ver detalle por concepto'}</span>
              {showBreakdown ? (
                <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
              )}
            </button>
          </div>

          {sellingPrice > 0 && isUnitViable ? (
            <>
              <div
                className="mt-2.5 flex h-3 w-full overflow-hidden rounded-md bg-slate-100 dark:bg-slate-800"
                role="img"
                aria-label="Distribución porcentual del precio de venta"
              >
                {segments.map(
                  (seg) =>
                    seg.pct > 0 && (
                      <div
                        key={seg.key}
                        style={{ width: `${Math.min(100, Math.max(0, seg.pct))}%` }}
                        title={`${seg.label}: ${formatMoney(seg.amount, currency)} (${formatPercent(seg.pct)})`}
                        className={`${seg.barClass} transition-all duration-200`}
                      />
                    )
                )}
              </div>
              <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600 dark:text-slate-400">
                {segments
                  .filter((s) => s.pct > 0.1)
                  .map((seg) => (
                    <span key={seg.key} className="inline-flex items-center gap-1.5">
                      <span className={`h-2 w-2 rounded-xs ${seg.barClass}`} aria-hidden="true" />
                      <span>{seg.label}:</span>
                      <span className="font-mono font-semibold text-[#06182B] tabular-nums dark:text-slate-200">
                        {formatPercent(seg.pct)}
                      </span>
                    </span>
                  ))}
              </div>
            </>
          ) : (
            <div className="mt-2.5 flex h-4 w-full items-center justify-center rounded-md bg-red-100 text-[11px] font-medium text-red-700 dark:bg-red-950/60 dark:text-red-300">
              Tus costos superan el precio de venta
            </div>
          )}

          {showBreakdown && (
            <div className="mt-4 overflow-x-auto border-t border-slate-200 pt-4 dark:border-slate-800">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs font-medium text-slate-500 dark:border-slate-800 dark:text-slate-400">
                    <th className="pb-2 font-medium">Concepto por cada pedido</th>
                    <th className="pb-2 text-right font-medium">Monto</th>
                    <th className="pb-2 text-right font-medium">% del precio</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
                  <tr>
                    <td className="py-2 text-slate-700 dark:text-slate-300">
                      Impuestos (IVA incluido)
                    </td>
                    <td className="py-2 text-right font-mono tabular-nums text-[#06182B] dark:text-slate-100">
                      {formatMoney(taxAmount, currency)}
                    </td>
                    <td className="py-2 text-right font-mono tabular-nums text-slate-500 dark:text-slate-400">
                      {sellingPrice > 0 ? formatPercent((taxAmount / sellingPrice) * 100) : '0.0%'}
                    </td>
                  </tr>
                  <tr>
                    <td className="py-2 text-slate-700 dark:text-slate-300">
                      Costo del producto (lo que pagas tú)
                    </td>
                    <td className="py-2 text-right font-mono tabular-nums text-[#06182B] dark:text-slate-100">
                      {formatMoney(cogs, currency)}
                    </td>
                    <td className="py-2 text-right font-mono tabular-nums text-slate-500 dark:text-slate-400">
                      {sellingPrice > 0 ? formatPercent((cogs / sellingPrice) * 100) : '0.0%'}
                    </td>
                  </tr>
                  <tr>
                    <td className="py-2 text-slate-700 dark:text-slate-300">
                      Envío, comisiones de cobro y devoluciones
                    </td>
                    <td className="py-2 text-right font-mono tabular-nums text-[#06182B] dark:text-slate-100">
                      {formatMoney(fulfillmentAndFees, currency)}
                    </td>
                    <td className="py-2 text-right font-mono tabular-nums text-slate-500 dark:text-slate-400">
                      {sellingPrice > 0
                        ? formatPercent((fulfillmentAndFees / sellingPrice) * 100)
                        : '0.0%'}
                    </td>
                  </tr>
                  <tr>
                    <td className="py-2 font-medium text-[#0284C7] dark:text-cyan-400">
                      Presupuesto para Meta Ads (CPA Objetivo)
                    </td>
                    <td className="py-2 text-right font-mono font-semibold tabular-nums text-[#0284C7] dark:text-cyan-400">
                      {isTargetAchievable ? formatMoney(targetCpa, currency) : '—'}
                    </td>
                    <td className="py-2 text-right font-mono tabular-nums text-[#0284C7] dark:text-cyan-400">
                      {isTargetAchievable && sellingPrice > 0
                        ? formatPercent((targetCpa / sellingPrice) * 100)
                        : '—'}
                    </td>
                  </tr>
                  <tr className="bg-slate-50/80 dark:bg-slate-800/40">
                    <td className="py-2 pl-2 font-semibold text-emerald-700 dark:text-emerald-400">
                      Ganancia limpia para tu bolsillo
                    </td>
                    <td className="py-2 text-right font-mono font-bold tabular-nums text-emerald-700 dark:text-emerald-400">
                      {isTargetAchievable
                        ? formatMoney(desiredProfitPerOrder, currency)
                        : formatMoney(contributionMargin, currency)}
                    </td>
                    <td className="py-2 pr-1 text-right font-mono font-semibold tabular-nums text-emerald-700 dark:text-emerald-400">
                      {isTargetAchievable && sellingPrice > 0
                        ? formatPercent((desiredProfitPerOrder / sellingPrice) * 100)
                        : formatPercent(contributionMarginPercent)}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          )}

          {/* Diagnostic Callout */}
          <div className="mt-4 flex items-start gap-2.5 rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs leading-relaxed text-slate-700 dark:border-slate-800 dark:bg-slate-950/70 dark:text-slate-300">
            <TrendingUp className="mt-0.5 h-4 w-4 shrink-0 text-[#0284C7] dark:text-cyan-400" aria-hidden="true" />
            <div>
              {!isUnitViable ? (
                <span>
                  <strong className="font-semibold text-red-700 dark:text-red-400">
                    Semáforo en rojo:
                  </strong>{' '}
                  Lo que te cuesta entregar el producto supera el precio de venta. Sube el precio o arma un pack antes de anunciar.
                </span>
              ) : !isTargetAchievable ? (
                <span>
                  <strong className="font-semibold text-amber-700 dark:text-amber-400">
                    Semáforo en ámbar:
                  </strong>{' '}
                  Te sobra {formatPercent(contributionMarginPercent)} antes de anuncios, menos de lo que quieres ganar limpio. Ajusta tu meta o sube el precio.
                </span>
              ) : (
                <span>
                  <strong className="font-semibold text-[#06182B] dark:text-slate-100">
                    Criterio del semáforo:
                  </strong>{' '}
                  CPA ≤{' '}
                  <span className="font-mono font-semibold text-emerald-700 tabular-nums dark:text-emerald-400">
                    {formatMoney(targetCpa, currency)}
                  </span>{' '}
                  es <strong>Verde (Escalar)</strong> · entre{' '}
                  <span className="font-mono font-semibold text-amber-700 tabular-nums dark:text-amber-400">
                    {formatMoney(targetCpa, currency)} y {formatMoney(maxCpa, currency)}
                  </span>{' '}
                  es <strong>Ámbar (Optimizar)</strong> · mayor a{' '}
                  <span className="font-mono font-semibold text-red-600 tabular-nums dark:text-red-400">
                    {formatMoney(maxCpa, currency)}
                  </span>{' '}
                  es <strong>Rojo (Apagar)</strong>.
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

import { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { CalculatorInputs, EconomicsResult } from '../types/calculator';
import { CURRENCIES, formatMoney } from '../utils/economics';
import { NumericInput } from './NumericInput';

interface InputPanelProps {
  inputs: CalculatorInputs;
  economics: EconomicsResult;
  onChange: <K extends keyof CalculatorInputs>(field: K, value: CalculatorInputs[K]) => void;
}

interface NumberFieldProps {
  id: string;
  label: string;
  helper?: string;
  value: number;
  onChange: (val: number) => void;
  prefix?: string;
  suffix?: string;
  max?: number;
}

function NumberField({
  id,
  label,
  helper,
  value,
  onChange,
  prefix,
  suffix,
  max,
}: NumberFieldProps) {
  return (
    <div>
      <label
        htmlFor={id}
        className="block text-sm font-medium text-[#06182B] dark:text-slate-200"
      >
        {label}
      </label>
      {helper && (
        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{helper}</p>
      )}
      <div className="relative mt-1.5 flex items-center">
        {prefix && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute left-3 font-mono text-sm text-slate-500 dark:text-slate-400"
          >
            {prefix}
          </span>
        )}
        <NumericInput
          id={id}
          value={value}
          onChange={onChange}
          max={max}
          className={`min-h-[42px] w-full rounded-lg border border-slate-300 bg-white py-2 font-mono text-sm font-semibold text-[#06182B] tabular-nums transition-colors placeholder:text-slate-400 focus:border-[#0284C7] focus:outline-none focus:ring-2 focus:ring-[#0284C7]/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-cyan-400 ${
            prefix ? 'pl-8' : 'pl-3'
          } ${suffix ? 'pr-9' : 'pr-3'}`}
        />
        {suffix && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute right-3 font-mono text-sm text-slate-500 dark:text-slate-400"
          >
            {suffix}
          </span>
        )}
      </div>
    </div>
  );
}

export function InputPanel({ inputs, economics, onChange }: InputPanelProps) {
  const [showAdvanced, setShowAdvanced] = useState(false);
  const symbol = CURRENCIES[inputs.currency].symbol;
  const taxPresets = [0, 16, 19, 21];
  const profitPresets = inputs.targetProfitMode === 'percent' ? [10, 15, 20, 25] : [5, 10, 15, 25];

  const extraCostsPerOrder =
    economics.taxAmount + economics.gatewayFee + economics.otherVariableCost;

  function handleClearExtras() {
    onChange('taxRate', 0);
    onChange('gatewayPercent', 0);
    onChange('gatewayFixed', 0);
    onChange('otherVariablePercent', 0);
  }

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
      <div className="border-b border-slate-200 bg-[#06182B] px-5 py-4 text-white dark:border-slate-800 sm:px-6">
        <p className="font-mono text-xs font-medium tracking-wider text-cyan-300">
          DATOS DEL PRODUCTO
        </p>
        <h2 className="mt-1 font-display text-lg font-bold tracking-tight text-white">
          4 datos rápidos para empezar
        </h2>
      </div>

      {/* 4 Core Inputs */}
      <div className="space-y-4 px-5 py-5 sm:px-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <NumberField
            id="selling-price"
            label="Precio de venta"
            helper="Lo que paga tu cliente"
            value={inputs.sellingPrice}
            onChange={(val) => onChange('sellingPrice', val)}
            prefix={symbol}
          />

          <NumberField
            id="cogs"
            label="Costo del producto"
            helper="Lo que te cuesta a ti"
            value={inputs.cogs}
            onChange={(val) => onChange('cogs', val)}
            prefix={symbol}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <NumberField
            id="shipping"
            label="Costo de envío"
            helper="Flete y empaque por pedido"
            value={inputs.shippingCost}
            onChange={(val) => onChange('shippingCost', val)}
            prefix={symbol}
          />

          <div>
            <NumberField
              id="target-profit"
              label={
                inputs.targetProfitMode === 'percent'
                  ? 'Ganancia limpia deseada (%)'
                  : `Ganancia limpia deseada (${symbol})`
              }
              helper="Tu ganancia libre tras anuncios"
              value={inputs.targetProfitValue}
              onChange={(val) => onChange('targetProfitValue', val)}
              prefix={inputs.targetProfitMode === 'fixed' ? symbol : undefined}
              suffix={inputs.targetProfitMode === 'percent' ? '%' : undefined}
              max={inputs.targetProfitMode === 'percent' ? 95 : undefined}
            />
            <div className="mt-2 flex flex-wrap gap-1.5">
              {profitPresets.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => onChange('targetProfitValue', preset)}
                  className={`rounded-md px-2.5 py-1 font-mono text-xs font-semibold tabular-nums transition-colors whitespace-nowrap shrink-0 ${
                    inputs.targetProfitValue === preset
                      ? 'bg-[#0284C7] text-white dark:bg-cyan-500 dark:text-[#06182B]'
                      : 'bg-slate-100 text-slate-700 hover:bg-sky-50 hover:text-[#0369A1] dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                  }`}
                >
                  {inputs.targetProfitMode === 'percent' ? `${preset}%` : `${symbol}${preset}`}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Collapsible Advanced Taxes & Fees */}
      <div className="border-t border-slate-200 dark:border-slate-800">
        <button
          type="button"
          onClick={() => setShowAdvanced((prev) => !prev)}
          aria-expanded={showAdvanced}
          className="flex w-full items-center justify-between gap-3 px-5 py-3.5 text-left transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/50 sm:px-6"
        >
          <div>
            <span className="text-sm font-medium text-[#06182B] dark:text-slate-200">
              Ajustes opcionales: IVA, pasarela y devoluciones
            </span>
            <p className="mt-0.5 font-mono text-xs text-[#0369A1] tabular-nums dark:text-cyan-400">
              {extraCostsPerOrder > 0
                ? `Descuenta ${formatMoney(extraCostsPerOrder, inputs.currency)} por venta (IVA ${inputs.taxRate}% · Pasarela ${inputs.gatewayPercent}% · Merma ${inputs.otherVariablePercent}%)`
                : 'Sin impuestos ni comisiones extra activas'}
            </p>
          </div>
          {showAdvanced ? (
            <ChevronUp className="h-4 w-4 shrink-0 text-[#0284C7]" aria-hidden="true" />
          ) : (
            <ChevronDown className="h-4 w-4 shrink-0 text-[#0284C7]" aria-hidden="true" />
          )}
        </button>

        {showAdvanced && (
          <div className="space-y-4 border-t border-slate-200 bg-slate-50/70 px-5 py-5 dark:border-slate-800 dark:bg-slate-950/50 sm:px-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
                Personaliza gastos fiscales o bancarios si aplican a tu tienda
              </span>
              <button
                type="button"
                onClick={handleClearExtras}
                className="text-xs font-semibold text-[#0284C7] hover:underline dark:text-cyan-400"
              >
                Dejar todo en 0%
              </button>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <NumberField
                  id="tax-rate"
                  label="IVA incluido en el precio (%)"
                  helper="Pon 0% si vendes sin IVA"
                  value={inputs.taxRate}
                  onChange={(val) => onChange('taxRate', val)}
                  suffix="%"
                  max={60}
                />
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {taxPresets.map((pct) => (
                    <button
                      key={pct}
                      type="button"
                      onClick={() => onChange('taxRate', pct)}
                      className={`rounded-md px-2 py-1 font-mono text-xs font-semibold tabular-nums transition-colors ${
                        inputs.taxRate === pct
                          ? 'bg-[#06182B] text-white dark:bg-cyan-500 dark:text-[#06182B]'
                          : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
                      }`}
                    >
                      {pct}%
                    </button>
                  ))}
                </div>
              </div>

              <NumberField
                id="other-var"
                label="Devoluciones / imprevistos (%)"
                helper="Porcentaje del precio de venta"
                value={inputs.otherVariablePercent}
                onChange={(val) => onChange('otherVariablePercent', val)}
                suffix="%"
                max={60}
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <NumberField
                id="gateway-pct"
                label="Comisión pasarela de pago (%)"
                helper="Ej. Stripe, Mercado Pago"
                value={inputs.gatewayPercent}
                onChange={(val) => onChange('gatewayPercent', val)}
                suffix="%"
                max={40}
              />

              <NumberField
                id="gateway-fixed"
                label="Cargo fijo por cobro"
                helper="Tarifa fija por transacción"
                value={inputs.gatewayFixed}
                onChange={(val) => onChange('gatewayFixed', val)}
                prefix={symbol}
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="scenario-name"
                  className="block text-sm font-medium text-[#06182B] dark:text-slate-200"
                >
                  Nombre para guardar escenario
                </label>
                <input
                  id="scenario-name"
                  type="text"
                  value={inputs.scenarioName}
                  onChange={(e) => onChange('scenarioName', e.target.value)}
                  placeholder="Ej. Producto Estrella"
                  className="mt-1.5 min-h-[42px] w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-[#06182B] transition-colors focus:border-[#0284C7] focus:outline-none focus:ring-2 focus:ring-[#0284C7]/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                />
              </div>

              <div>
                <span className="block text-sm font-medium text-[#06182B] dark:text-slate-200">
                  Formato de ganancia deseada
                </span>
                <div className="mt-2 inline-flex rounded-lg bg-slate-200/80 p-1 dark:bg-slate-800">
                  <button
                    type="button"
                    onClick={() => onChange('targetProfitMode', 'percent')}
                    className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      inputs.targetProfitMode === 'percent'
                        ? 'bg-white text-[#06182B] shadow-xs dark:bg-slate-950 dark:text-slate-100'
                        : 'text-slate-600 hover:text-[#06182B] dark:text-slate-400 dark:hover:text-slate-200'
                    }`}
                  >
                    % de la venta
                  </button>
                  <button
                    type="button"
                    onClick={() => onChange('targetProfitMode', 'fixed')}
                    className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      inputs.targetProfitMode === 'fixed'
                        ? 'bg-white text-[#06182B] shadow-xs dark:bg-slate-950 dark:text-slate-100'
                        : 'text-slate-600 hover:text-[#06182B] dark:text-slate-400 dark:hover:text-slate-200'
                    }`}
                  >
                    Monto fijo
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

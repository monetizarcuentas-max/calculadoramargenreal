import {
  CalculatorInputs,
  CurrencyCode,
  CurrencyConfig,
  EconomicsResult,
  ProfitabilityStatus,
  SavedScenario,
  SensitivityRow,
  SimulationResult,
  TrafficLightState,
} from '../types/calculator';

export const CURRENCIES: Record<CurrencyCode, CurrencyConfig> = {
  USD: { code: 'USD', symbol: '$', label: 'USD ($)', locale: 'en-US', decimals: 2 },
  EUR: { code: 'EUR', symbol: '€', label: 'EUR (€)', locale: 'es-ES', decimals: 2 },
  MXN: { code: 'MXN', symbol: '$', label: 'MXN ($)', locale: 'es-MX', decimals: 2 },
  COP: { code: 'COP', symbol: '$', label: 'COP ($)', locale: 'es-CO', decimals: 0 },
  ARS: { code: 'ARS', symbol: '$', label: 'ARS ($)', locale: 'es-AR', decimals: 0 },
  CLP: { code: 'CLP', symbol: '$', label: 'CLP ($)', locale: 'es-CL', decimals: 0 },
  PEN: { code: 'PEN', symbol: 'S/', label: 'PEN (S/)', locale: 'es-PE', decimals: 2 },
};

export const DEFAULT_INPUTS: CalculatorInputs = {
  scenarioName: 'Producto Estrella · Ticket Medio',
  currency: 'USD',
  sellingPrice: 65,
  taxRate: 16,
  cogs: 16,
  shippingCost: 5.5,
  gatewayPercent: 2.9,
  gatewayFixed: 0.3,
  otherVariablePercent: 3,
  targetProfitMode: 'percent',
  targetProfitValue: 15,
  monthlyAdSpend: 3000,
  expectedRoas: 2.6,
};

export const PRESET_TEMPLATES: { id: string; name: string; subtitle: string; inputs: CalculatorInputs }[] = [
  {
    id: 'ecommerce-estandar',
    name: 'E-commerce D2C Estándar',
    subtitle: 'Ticket medio con envío e IVA incluido',
    inputs: { ...DEFAULT_INPUTS },
  },
  {
    id: 'high-ticket',
    name: 'High Ticket / Pack x2',
    subtitle: 'Mayor valor por pedido para absorber el CPA de Meta',
    inputs: {
      scenarioName: 'Pack x2 · High Ticket',
      currency: 'USD',
      sellingPrice: 120,
      taxRate: 16,
      cogs: 28,
      shippingCost: 6.5,
      gatewayPercent: 2.9,
      gatewayFixed: 0.3,
      otherVariablePercent: 2.5,
      targetProfitMode: 'percent',
      targetProfitValue: 20,
      monthlyAdSpend: 6000,
      expectedRoas: 3.1,
    },
  },
  {
    id: 'cod-latam',
    name: 'Contraentrega (COD)',
    subtitle: 'Alta tasa de devolución y flete elevado',
    inputs: {
      scenarioName: 'Campaña COD · Alta Merma',
      currency: 'USD',
      sellingPrice: 49,
      taxRate: 0,
      cogs: 11,
      shippingCost: 8.5,
      gatewayPercent: 1.5,
      gatewayFixed: 0,
      otherVariablePercent: 12,
      targetProfitMode: 'percent',
      targetProfitValue: 15,
      monthlyAdSpend: 2500,
      expectedRoas: 2.4,
    },
  },
  {
    id: 'infoproducto',
    name: 'Infoproducto / Digital',
    subtitle: 'Sin envío físico, alto margen de contribución',
    inputs: {
      scenarioName: 'Curso Digital · Evergreen',
      currency: 'USD',
      sellingPrice: 97,
      taxRate: 0,
      cogs: 0,
      shippingCost: 0,
      gatewayPercent: 4.5,
      gatewayFixed: 0.5,
      otherVariablePercent: 4,
      targetProfitMode: 'percent',
      targetProfitValue: 35,
      monthlyAdSpend: 4000,
      expectedRoas: 2.2,
    },
  },
];

export const INITIAL_SAVED_SCENARIOS: SavedScenario[] = PRESET_TEMPLATES.slice(0, 3).map((tpl, idx) => ({
  id: `seed-${tpl.id}`,
  updatedAt: new Date(Date.now() - idx * 86400000).toISOString(),
  inputs: tpl.inputs,
}));

function safeNum(val: number): number {
  return Number.isFinite(val) && val >= 0 ? val : 0;
}

export function calculateUnitEconomics(raw: CalculatorInputs): EconomicsResult {
  const sellingPrice = safeNum(raw.sellingPrice);
  const taxRate = safeNum(raw.taxRate);
  const cogs = safeNum(raw.cogs);
  const shippingCost = safeNum(raw.shippingCost);
  const gatewayPercent = safeNum(raw.gatewayPercent);
  const gatewayFixed = safeNum(raw.gatewayFixed);
  const otherVariablePercent = safeNum(raw.otherVariablePercent);
  const targetProfitValue = safeNum(raw.targetProfitValue);

  const netRevenue = taxRate > 0 ? sellingPrice / (1 + taxRate / 100) : sellingPrice;
  const taxAmount = Math.max(0, sellingPrice - netRevenue);
  const gatewayFee = sellingPrice > 0 ? sellingPrice * (gatewayPercent / 100) + gatewayFixed : 0;
  const otherVariableCost = sellingPrice * (otherVariablePercent / 100);

  const totalVariableCosts = taxAmount + cogs + shippingCost + gatewayFee + otherVariableCost;
  const contributionMargin = sellingPrice - totalVariableCosts;
  const contributionMarginPercent = sellingPrice > 0 ? (contributionMargin / sellingPrice) * 100 : 0;
  const contributionMarginOnNetPercent = netRevenue > 0 ? (contributionMargin / netRevenue) * 100 : 0;

  const isUnitViable = contributionMargin > 0 && sellingPrice > 0;
  const maxCpa = contributionMargin;
  const breakEvenRoas = isUnitViable ? sellingPrice / contributionMargin : Infinity;

  const desiredProfitPerOrder =
    raw.targetProfitMode === 'percent' ? sellingPrice * (targetProfitValue / 100) : targetProfitValue;

  const targetCpa = contributionMargin - desiredProfitPerOrder;
  const isTargetAchievable = isUnitViable && targetCpa > 0;
  const targetRoas = isTargetAchievable ? sellingPrice / targetCpa : Infinity;

  return {
    sellingPrice,
    netRevenue,
    taxAmount,
    cogs,
    shippingCost,
    gatewayFee,
    otherVariableCost,
    totalVariableCosts,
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
  };
}

export function resolveTrafficLight(
  expectedRoas: number,
  economics: EconomicsResult,
  netProfit: number
): TrafficLightState {
  if (!economics.isUnitViable || expectedRoas <= 0 || expectedRoas < economics.breakEvenRoas - 0.01) {
    return 'stop';
  }
  if (economics.isTargetAchievable && expectedRoas >= economics.targetRoas - 0.01) {
    return 'scale';
  }
  if (!economics.isTargetAchievable && netProfit > 0) {
    return 'optimize';
  }
  return 'optimize';
}

export function simulateCampaign(
  inputs: CalculatorInputs,
  economics: EconomicsResult,
  overrideRoas?: number
): SimulationResult {
  const monthlyAdSpend = safeNum(inputs.monthlyAdSpend);
  const expectedRoas = safeNum(overrideRoas ?? inputs.expectedRoas);

  const projectedRevenue = monthlyAdSpend * expectedRoas;
  const estimatedOrders = economics.sellingPrice > 0 ? projectedRevenue / economics.sellingPrice : 0;
  const impliedCpa = estimatedOrders > 0 ? monthlyAdSpend / estimatedOrders : Infinity;

  const totalTaxCost = estimatedOrders * economics.taxAmount;
  const totalCogsCost = estimatedOrders * economics.cogs;
  const totalFulfillmentAndFees =
    estimatedOrders * (economics.shippingCost + economics.gatewayFee + economics.otherVariableCost);
  const totalProductAndOpsCost = estimatedOrders * economics.totalVariableCosts;

  const netProfit = projectedRevenue - totalProductAndOpsCost - monthlyAdSpend;
  const netProfitMarginPercent = projectedRevenue > 0 ? (netProfit / projectedRevenue) * 100 : 0;

  let status: ProfitabilityStatus = 'loss';
  if (!economics.isUnitViable) {
    status = 'unviable';
  } else if (monthlyAdSpend === 0 || expectedRoas === 0) {
    status = 'loss';
  } else if (Math.abs(expectedRoas - economics.breakEvenRoas) <= 0.03) {
    status = 'breakeven';
  } else if (netProfit > 0) {
    status = 'profitable';
  } else {
    status = 'loss';
  }

  const trafficLight = resolveTrafficLight(expectedRoas, economics, netProfit);

  return {
    monthlyAdSpend,
    expectedRoas,
    projectedRevenue,
    estimatedOrders,
    impliedCpa,
    totalTaxCost,
    totalCogsCost,
    totalFulfillmentAndFees,
    totalProductAndOpsCost,
    netProfit,
    netProfitMarginPercent,
    status,
    trafficLight,
  };
}

export function buildSensitivityTable(
  inputs: CalculatorInputs,
  economics: EconomicsResult
): SensitivityRow[] {
  if (!economics.isUnitViable) {
    return [];
  }

  const be = economics.breakEvenRoas;
  const candidates: { roas: number; label: string; isBreakEven?: boolean; isTarget?: boolean; isCurrent?: boolean }[] = [
    { roas: Math.max(0.8, Number((be * 0.65).toFixed(2))), label: 'Crítico' },
    { roas: Math.max(1.0, Number((be * 0.85).toFixed(2))), label: 'Bajo equilibrio' },
    { roas: Number(be.toFixed(2)), label: 'ROAS de equilibrio', isBreakEven: true },
  ];

  if (economics.isTargetAchievable && Number.isFinite(economics.targetRoas)) {
    candidates.push({
      roas: Number(economics.targetRoas.toFixed(2)),
      label: 'ROAS objetivo',
      isTarget: true,
    });
  } else {
    candidates.push({
      roas: Number((be * 1.25).toFixed(2)),
      label: 'Escala moderada',
    });
  }

  candidates.push({ roas: Number((be * 1.5).toFixed(2)), label: 'Escala saludable' });
  candidates.push({ roas: Number((be * 1.9).toFixed(2)), label: 'Alta rentabilidad' });

  const currentRoas = safeNum(inputs.expectedRoas);
  if (currentRoas > 0) {
    const existingClose = candidates.find((c) => Math.abs(c.roas - currentRoas) < 0.04);
    if (existingClose) {
      existingClose.isCurrent = true;
    } else {
      candidates.push({ roas: Number(currentRoas.toFixed(2)), label: 'Tu ROAS actual', isCurrent: true });
    }
  }

  candidates.sort((a, b) => a.roas - b.roas);

  return candidates.map((item) => {
    const sim = simulateCampaign(inputs, economics, item.roas);
    return {
      roas: item.roas,
      label: item.label,
      isBreakEven: item.isBreakEven,
      isTarget: item.isTarget,
      isCurrent: item.isCurrent,
      impliedCpa: sim.impliedCpa,
      orders: sim.estimatedOrders,
      revenue: sim.projectedRevenue,
      netProfit: sim.netProfit,
      netMarginPercent: sim.netProfitMarginPercent,
      status: sim.status,
      trafficLight: sim.trafficLight,
    };
  });
}

export function formatMoney(amount: number, currency: CurrencyCode, compact = false): string {
  if (!Number.isFinite(amount)) return '—';
  const cfg = CURRENCIES[currency];
  const decimals = compact && Math.abs(amount) >= 1000 ? 1 : cfg.decimals;
  try {
    return new Intl.NumberFormat(cfg.locale, {
      style: 'currency',
      currency: cfg.code,
      notation: compact && Math.abs(amount) >= 100000 ? 'compact' : 'standard',
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }).format(amount);
  } catch {
    return `${cfg.symbol}${amount.toFixed(decimals)}`;
  }
}

export function formatRoas(roas: number): string {
  if (!Number.isFinite(roas)) return 'Inviable';
  return `${roas.toFixed(2)}x`;
}

export function formatPercent(val: number): string {
  if (!Number.isFinite(val)) return '—';
  return `${val.toFixed(1)}%`;
}

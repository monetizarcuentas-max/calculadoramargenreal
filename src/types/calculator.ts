export type CurrencyCode = 'USD' | 'EUR' | 'MXN' | 'COP' | 'ARS' | 'CLP' | 'PEN';

export type TargetProfitMode = 'percent' | 'fixed';

export type TrafficLightState = 'scale' | 'optimize' | 'stop';

export interface CurrencyConfig {
  code: CurrencyCode;
  symbol: string;
  label: string;
  locale: string;
  decimals: number;
}

export interface CalculatorInputs {
  scenarioName: string;
  currency: CurrencyCode;
  sellingPrice: number;
  taxRate: number;
  cogs: number;
  shippingCost: number;
  gatewayPercent: number;
  gatewayFixed: number;
  otherVariablePercent: number;
  targetProfitMode: TargetProfitMode;
  targetProfitValue: number;
  monthlyAdSpend: number;
  expectedRoas: number;
}

export type ProfitabilityStatus = 'profitable' | 'breakeven' | 'loss' | 'unviable';

export interface EconomicsResult {
  sellingPrice: number;
  netRevenue: number;
  taxAmount: number;
  cogs: number;
  shippingCost: number;
  gatewayFee: number;
  otherVariableCost: number;
  totalVariableCosts: number;
  contributionMargin: number;
  contributionMarginPercent: number;
  contributionMarginOnNetPercent: number;
  maxCpa: number;
  breakEvenRoas: number;
  desiredProfitPerOrder: number;
  targetCpa: number;
  targetRoas: number;
  isUnitViable: boolean;
  isTargetAchievable: boolean;
}

export interface SimulationResult {
  monthlyAdSpend: number;
  expectedRoas: number;
  projectedRevenue: number;
  estimatedOrders: number;
  impliedCpa: number;
  totalTaxCost: number;
  totalCogsCost: number;
  totalFulfillmentAndFees: number;
  totalProductAndOpsCost: number;
  netProfit: number;
  netProfitMarginPercent: number;
  status: ProfitabilityStatus;
  trafficLight: TrafficLightState;
}

export interface SensitivityRow {
  roas: number;
  label: string;
  isBreakEven?: boolean;
  isTarget?: boolean;
  isCurrent?: boolean;
  impliedCpa: number;
  orders: number;
  revenue: number;
  netProfit: number;
  netMarginPercent: number;
  status: ProfitabilityStatus;
  trafficLight: TrafficLightState;
}

export interface SavedScenario {
  id: string;
  updatedAt: string;
  inputs: CalculatorInputs;
}

export type Assumptions = {
  discountRate: number;
  refundRate: number;
  taxRate: number;
  steamCutRate: number;
  withholdingRate: number;
};

export const DEFAULT_ASSUMPTIONS: Assumptions = {
  discountRate: 20,
  refundRate: 5,
  taxRate: 10,
  steamCutRate: 30,
  withholdingRate: 0,
};

export type CalculatorInput = {
  reviews?: number;
  followers?: number;
  wishlists?: number;
  price: number;
  assumptions: Assumptions;
};

type UnitRange = { low: number; mid: number; high: number; weight: number };
type RevenueScenario = {
  units: number;
  gross: number;
  discount: number;
  refunds: number;
  taxes: number;
  steamCut: number;
  withholding: number;
  net: number;
};

export type RevenueResult = {
  signalCount: number;
  low: RevenueScenario;
  mid: RevenueScenario;
  high: RevenueScenario;
};

const rate = (percentage: number) => Math.min(100, Math.max(0, percentage)) / 100;

const blend = (ranges: UnitRange[], key: keyof Pick<UnitRange, "low" | "mid" | "high">) => {
  const weight = ranges.reduce((total, item) => total + item.weight, 0);
  return ranges.reduce((total, item) => total + item[key] * item.weight, 0) / weight;
};

const scenario = (units: number, price: number, assumptions: Assumptions): RevenueScenario => {
  const gross = units * price;
  const discount = gross * rate(assumptions.discountRate);
  const realizedGross = gross - discount;
  const refunds = realizedGross * rate(assumptions.refundRate);
  const afterRefunds = realizedGross - refunds;
  const taxes = afterRefunds * rate(assumptions.taxRate);
  const revenueBase = Math.max(0, afterRefunds - taxes);
  const steamCut = revenueBase * rate(assumptions.steamCutRate);
  const developerShare = revenueBase - steamCut;
  const withholding = developerShare * rate(assumptions.withholdingRate);

  return { units, gross, discount, refunds, taxes, steamCut, withholding, net: Math.max(0, developerShare - withholding) };
};

export function calculateRevenue(input: CalculatorInput): RevenueResult {
  const ranges: UnitRange[] = [];

  if (input.reviews && input.reviews > 0) {
    ranges.push({ low: input.reviews * 30, mid: input.reviews * 50, high: input.reviews * 80, weight: 3 });
  }

  if (input.wishlists && input.wishlists > 0) {
    ranges.push({ low: input.wishlists * 0.08, mid: input.wishlists * 0.18, high: input.wishlists * 0.3, weight: 2 });
  }

  if (input.followers && input.followers > 0) {
    ranges.push({ low: input.followers * 7 * 0.08, mid: input.followers * 12 * 0.18, high: input.followers * 20 * 0.3, weight: 1 });
  }

  if (!ranges.length) throw new Error("At least one positive sales signal is required.");

  return {
    signalCount: ranges.length,
    low: scenario(blend(ranges, "low"), input.price, input.assumptions),
    mid: scenario(blend(ranges, "mid"), input.price, input.assumptions),
    high: scenario(blend(ranges, "high"), input.price, input.assumptions),
  };
}
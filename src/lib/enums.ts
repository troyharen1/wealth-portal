export const PORTFOLIO_KINDS = ["PERSONAL", "TRUST"] as const;
export type PortfolioKind = (typeof PORTFOLIO_KINDS)[number];

export const ACCOUNT_KINDS = [
  "TAXABLE",
  "RETIREMENT_401K",
  "ROTH_IRA",
  "CRYPTO",
  "CASH",
  "TRUST_BROKERAGE",
  "TRUST_CASH",
] as const;
export type AccountKind = (typeof ACCOUNT_KINDS)[number];

export const HOLDING_KINDS = ["EQUITY", "CRYPTO", "CASH"] as const;
export type HoldingKind = (typeof HOLDING_KINDS)[number];

export const PROPERTY_TYPES = [
  "SINGLE_FAMILY",
  "MULTI_FAMILY",
  "CONDO",
  "TOWNHOUSE",
  "COMMERCIAL",
  "LAND",
] as const;
export type PropertyType = (typeof PROPERTY_TYPES)[number];

export const OCCUPANCY_STATUS = [
  "OCCUPIED",
  "VACANT",
  "PARTIAL",
  "RENOVATION",
] as const;
export type OccupancyStatus = (typeof OCCUPANCY_STATUS)[number];

export const LINE_CATEGORIES = ["INCOME", "EXPENSE"] as const;
export type LineCategory = (typeof LINE_CATEGORIES)[number];

export const ACCOUNT_KIND_LABELS: Record<AccountKind, string> = {
  TAXABLE: "Taxable Brokerage",
  RETIREMENT_401K: "401(k)",
  ROTH_IRA: "Roth IRA",
  CRYPTO: "Crypto Wallet",
  CASH: "Cash",
  TRUST_BROKERAGE: "Trust Brokerage",
  TRUST_CASH: "Trust Cash",
};

export const PROPERTY_TYPE_LABELS: Record<PropertyType, string> = {
  SINGLE_FAMILY: "Single Family",
  MULTI_FAMILY: "Multi-Family",
  CONDO: "Condo",
  TOWNHOUSE: "Townhouse",
  COMMERCIAL: "Commercial",
  LAND: "Land",
};

export const OCCUPANCY_LABELS: Record<OccupancyStatus, string> = {
  OCCUPIED: "Occupied",
  VACANT: "Vacant",
  PARTIAL: "Partially Leased",
  RENOVATION: "In Renovation",
};

// This file is used to aggregate re-usable items for the help area. It will
// include tables, scope sets (deals, accounts), teams, etc.

// ***** TABLES *****

// These range tables have a couple extra keys so that they are usable by the
// MarginalPayout tutorial, but should be re-usable for all help tutorials

export const tables = {
  // prettier-ignore
  AcceleratorsTable: [
    { name: "Tier 4", lowerBound: 30000, upperBound: 100000, payoutFormula: "allocation * 16%", rate: 0.16, index: 3 },
    { name: "Tier 3", lowerBound: 20000, upperBound: 30000,  payoutFormula: "allocation * 14%", rate: 0.14, index: 2 },
    { name: "Tier 2", lowerBound: 10000, upperBound: 20000,  payoutFormula: "allocation * 12%", rate: 0.12, index: 1 },
    { name: "Tier 1", lowerBound: 0,     upperBound: 10000,  payoutFormula: "allocation * 10%", rate: 0.10, index: 0 },
  ],
  // prettier-ignore
  RatesTable: [
    { name: "Tier 3", lowerBound: 60000, upperBound: 90000, payoutFormula: "allocation * 8%",   rate: 0.08,  index: 2 },
    { name: "Tier 2", lowerBound: 30000, upperBound: 60000, payoutFormula: "allocation * 6.5%", rate: 0.065, index: 1 },
    { name: "Tier 1", lowerBound: 0,     upperBound: 30000, payoutFormula: "allocation * 5%",   rate: 0.05,  index: 0 },
  ],
}

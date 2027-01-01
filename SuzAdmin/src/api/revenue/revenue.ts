export type RevenueData = {
  rows: { name: string; count: number; amount: number }[];
  sold: number;
  total: number;
  avg: number;
};
export const reportPath = "/reports/revenue";

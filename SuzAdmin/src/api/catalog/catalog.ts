export type Airport = {
  code: string;
  city: string;
  name: string;
  timeZoneId: string;
  active: boolean;
  version: string;
};
export type Fare = {
  code: string;
  version: number;
  description: string;
  addOn: number;
  normalFee: number;
  extraFee: number;
  businessFee: number;
  refundable: boolean;
};
export type CatalogProps = { token: string; expire: () => void };

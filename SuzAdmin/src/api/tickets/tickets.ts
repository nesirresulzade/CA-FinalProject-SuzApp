import type { Flight } from "../flights/flights";
type SoldTicket = {
  name: string;
  ref: string;
  price: number;
  supplement: number;
  tax: number;
  seatFee: number;
  fare: string;
};
export type CabinSeat =
  | { code: string; status: "available" | "held"; ticket: null }
  | { code: string; status: "sold"; ticket: SoldTicket };
export type CabinSnapshot = {
  flightId: number;
  asOf: string;
  seats: CabinSeat[];
};
export type Booking = Flight & SoldTicket & { seat: string };
export const seatsPath = (id: string) =>
  "/flights/" + encodeURIComponent(id) + "/seats";

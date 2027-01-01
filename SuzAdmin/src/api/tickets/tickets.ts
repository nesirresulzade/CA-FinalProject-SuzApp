import type { Flight } from "../flights/flights";
export type Reservation = {
  seat: string;
  held: boolean;
  name: string;
  ref: string;
  price: number;
  supplement: number;
  tax: number;
  seatFee: number;
  fare: string;
};
export type Booking = Flight & Reservation;
export const seatsPath = (id: string) =>
  "/flights/" + encodeURIComponent(id) + "/seats";

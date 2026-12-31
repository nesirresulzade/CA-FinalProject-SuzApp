export type Person = {
  name: string;
  surname: string;
  dob: string;
  gender: string;
  doc: string;
  email: string;
  phone: string;
};
export function acceptsDemoCard(card: string, expiry: string, cvv: string) {
  return (
    card.replace(/\s/g, "") === "4242424242424242" &&
    expiry === "12/30" &&
    cvv === "123"
  );
}

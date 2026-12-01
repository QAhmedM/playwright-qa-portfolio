// Public admin credentials documented by Restful Booker.
export const adminCredentials = { username: 'admin', password: 'password123' };

export type Booking = {
  firstname: string;
  lastname: string;
  totalprice: number;
  depositpaid: boolean;
  bookingdates: { checkin: string; checkout: string };
  additionalneeds?: string;
};

/** Returns a fresh, valid booking. Pass overrides to change single fields. */
export function newBooking(overrides: Partial<Booking> = {}): Booking {
  return {
    firstname: 'Jane',
    lastname: 'Tester',
    totalprice: 150,
    depositpaid: true,
    bookingdates: { checkin: '2027-01-10', checkout: '2027-01-15' },
    additionalneeds: 'Breakfast',
    ...overrides,
  };
}

/** An ID that does not exist on the server. */
export const NON_EXISTENT_BOOKING_ID = 999_999_999;

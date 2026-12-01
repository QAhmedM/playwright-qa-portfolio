import { test as base, expect, type APIRequestContext } from '@playwright/test';
import { adminCredentials, newBooking, type Booking } from '../../fixtures/booking';

/** Logs in as admin and returns the token that Restful Booker expects in the "token" cookie. */
async function getAuthToken(request: APIRequestContext): Promise<string> {
  const response = await request.post('/auth', { data: adminCredentials });
  expect(response.ok()).toBeTruthy();
  const { token } = await response.json();
  expect(token).toBeTruthy();
  return token;
}

export function authHeader(token: string) {
  return { Cookie: `token=${token}` };
}

type Bookings = {
  /** Creates a booking via the API and registers it for cleanup. */
  create(booking?: Booking): Promise<{ id: number; booking: Booking }>;
  /** Registers a booking created directly in a test, so it is cleaned up too. */
  track(id: number): void;
  /** Admin token, fetched once per test. */
  authToken(): Promise<string>;
};

/**
 * `bookings` fixture: every booking a test creates is deleted after the test,
 * whether it passed or failed, so no test data is left on the server.
 */
export const test = base.extend<{ bookings: Bookings }>({
  bookings: async ({ request }, use) => {
    const created: number[] = [];
    let token: string | undefined;
    const authToken = async () => (token ??= await getAuthToken(request));

    await use({
      async create(booking = newBooking()) {
        const response = await request.post('/booking', { data: booking });
        expect(response.ok()).toBeTruthy();
        const { bookingid } = await response.json();
        created.push(bookingid);
        return { id: bookingid, booking };
      },
      track: (id) => created.push(id),
      authToken,
    });

    // Cleanup. A booking the test already deleted answers 405; that is fine here.
    for (const id of created) {
      await request.delete(`/booking/${id}`, { headers: authHeader(await authToken()) });
    }
  },
});

export { expect };

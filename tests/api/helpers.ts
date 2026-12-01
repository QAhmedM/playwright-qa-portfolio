import { expect, type APIRequestContext } from '@playwright/test';
import { adminCredentials, newBooking, type Booking } from '../../fixtures/booking';

/** Logs in as admin and returns the token that Restful Booker expects in the "token" cookie. */
export async function getAuthToken(request: APIRequestContext): Promise<string> {
  const response = await request.post('/auth', { data: adminCredentials });
  expect(response.ok()).toBeTruthy();
  const { token } = await response.json();
  expect(token).toBeTruthy();
  return token;
}

/** Creates a booking and returns its ID together with the data that was sent. */
export async function createBooking(
  request: APIRequestContext,
  booking: Booking = newBooking(),
): Promise<{ id: number; booking: Booking }> {
  const response = await request.post('/booking', { data: booking });
  expect(response.ok()).toBeTruthy();
  const body = await response.json();
  return { id: body.bookingid, booking };
}

export function authHeader(token: string) {
  return { Cookie: `token=${token}` };
}

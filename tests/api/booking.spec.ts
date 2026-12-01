import { test, expect } from '@playwright/test';
import { newBooking } from '../../fixtures/booking';
import { authHeader, createBooking, getAuthToken } from './helpers';

// TODO(step 4): move these settings into the API project in playwright.config.ts.
test.use({
  baseURL: 'https://restful-booker.herokuapp.com',
  extraHTTPHeaders: { Accept: 'application/json' },
});

test.describe('Booking API', () => {
  test('POST /booking creates a booking and returns its ID', async ({ request }) => {
    const booking = newBooking();

    const response = await request.post('/booking', { data: booking });

    expect(response.status()).toBe(200);
    const body = await response.json();
    expect(body.bookingid).toEqual(expect.any(Number));
    expect(body.booking).toEqual(booking);
  });

  test('GET /booking/:id returns the stored booking', async ({ request }) => {
    const { id, booking } = await createBooking(request);

    const response = await request.get(`/booking/${id}`);

    expect(response.status()).toBe(200);
    expect(await response.json()).toEqual(booking);
  });

  test('PUT /booking/:id with a valid token updates the booking', async ({ request }) => {
    const { id } = await createBooking(request);
    const token = await getAuthToken(request);
    const updated = newBooking({ firstname: 'John', totalprice: 300, depositpaid: false });

    const response = await request.put(`/booking/${id}`, {
      headers: authHeader(token),
      data: updated,
    });

    expect(response.status()).toBe(200);
    expect(await response.json()).toEqual(updated);
    const stored = await request.get(`/booking/${id}`);
    expect(await stored.json()).toEqual(updated);
  });

  test('DELETE /booking/:id with a valid token removes the booking', async ({ request }) => {
    const { id } = await createBooking(request);
    const token = await getAuthToken(request);

    const response = await request.delete(`/booking/${id}`, { headers: authHeader(token) });

    // Restful Booker answers a successful delete with 201 Created (documented API behaviour).
    expect(response.status()).toBe(201);
    const afterDelete = await request.get(`/booking/${id}`);
    expect(afterDelete.status()).toBe(404);
  });
});

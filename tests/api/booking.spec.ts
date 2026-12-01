import { newBooking } from '../../fixtures/booking';
import { authHeader, expect, test } from './helpers';

test.describe('Booking API', () => {
  test('POST /booking creates a booking and returns its ID', async ({ request, bookings }) => {
    const booking = newBooking();

    const response = await request.post('/booking', { data: booking });

    expect(response.status()).toBe(200);
    const body = await response.json();
    bookings.track(body.bookingid);
    expect(body.bookingid).toEqual(expect.any(Number));
    expect(body.booking).toEqual(booking);
  });

  test('GET /booking/:id returns the stored booking', async ({ request, bookings }) => {
    const { id, booking } = await bookings.create();

    const response = await request.get(`/booking/${id}`);

    expect(response.status()).toBe(200);
    expect(await response.json()).toEqual(booking);
  });

  test('PUT /booking/:id with a valid token updates the booking', async ({ request, bookings }) => {
    const { id } = await bookings.create();
    const token = await bookings.authToken();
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

  test('DELETE /booking/:id with a valid token removes the booking', async ({ request, bookings }) => {
    const { id } = await bookings.create();
    const token = await bookings.authToken();

    const response = await request.delete(`/booking/${id}`, { headers: authHeader(token) });

    // Restful Booker answers a successful delete with 201 Created (documented API behaviour).
    expect(response.status()).toBe(201);
    const afterDelete = await request.get(`/booking/${id}`);
    expect(afterDelete.status()).toBe(404);
  });
});

import { NON_EXISTENT_BOOKING_ID, newBooking } from '../../fixtures/booking';
import { expect, test } from './helpers';

test.describe('Booking API - negative cases', () => {
  // Known defect: Restful Booker answers invalid input with 500 Internal Server Error
  // instead of 400 Bad Request. test.fail() keeps CI green while the defect exists and
  // turns red as soon as the API is fixed, so the marker can then be removed.
  test.fail('POST /booking with missing required fields returns 400', async ({ request, bookings }) => {
    const { firstname, lastname, ...incomplete } = newBooking();

    const response = await request.post('/booking', { data: incomplete });

    // Should the API ever accept this booking, make sure it is cleaned up.
    if (response.ok()) bookings.track((await response.json()).bookingid);
    expect(response.status()).toBe(400);
  });

  test('PUT /booking/:id without a token is forbidden and changes nothing', async ({ request, bookings }) => {
    const { id, booking } = await bookings.create();

    const response = await request.put(`/booking/${id}`, {
      data: newBooking({ firstname: 'Intruder' }),
    });

    expect(response.status()).toBe(403);
    const stored = await request.get(`/booking/${id}`);
    expect(await stored.json()).toEqual(booking);
  });

  test('GET /booking/:id for a non-existent booking returns 404', async ({ request }) => {
    const response = await request.get(`/booking/${NON_EXISTENT_BOOKING_ID}`);

    expect(response.status()).toBe(404);
  });
});

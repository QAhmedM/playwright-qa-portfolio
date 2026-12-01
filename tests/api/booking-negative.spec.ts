import { test, expect } from '@playwright/test';
import { NON_EXISTENT_BOOKING_ID, newBooking } from '../../fixtures/booking';
import { createBooking } from './helpers';

// TODO(step 4): move these settings into the API project in playwright.config.ts.
test.use({
  baseURL: 'https://restful-booker.herokuapp.com',
  extraHTTPHeaders: { Accept: 'application/json' },
});

test.describe('Booking API - negative cases', () => {
  test('POST /booking with missing required fields is rejected', async ({ request }) => {
    const { firstname, lastname, ...incomplete } = newBooking();

    const response = await request.post('/booking', { data: incomplete });

    expect(response.ok()).toBeFalsy();
    // Restful Booker returns 500 here. A well-behaved API would return 400 Bad Request;
    // the test pins the current behaviour so a change is noticed.
    expect(response.status()).toBe(500);
  });

  test('PUT /booking/:id without a token is forbidden and changes nothing', async ({ request }) => {
    const { id, booking } = await createBooking(request);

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

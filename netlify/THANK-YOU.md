# Appointment thank-you page (/thank-you/)

## Files
| File | Change |
|---|---|
| `netlify/edge-functions/thank-you.js` | new: access check and page HTML |
| `assets/css/thank-you.css` | new: page styles (loaded after `styles.css`) |
| `netlify/tests/thank-you.test.mjs` | new: automated access tests |
| `netlify/THANK-YOU.md` | new: this file |
| `netlify.toml` | added `X-Robots-Tag` header and a rule hiding `/netlify/*` |

No existing HTML, JS or CSS was changed.

## How access is checked
1. Vagaro sends the customer to `/thank-you/?k=<secret key>`.
2. If the key matches `THANKYOU_KEY`, a signed cookie (30 minutes, HttpOnly, Secure) is set and the customer is sent on to `/thank-you/`.
3. The page is shown only with a valid cookie. Anything else goes to the homepage.
4. With no key configured, or one under 24 characters, nobody can open the page.

## Netlify environment variables
| Name | Required | Value |
|---|---|---|
| `THANKYOU_KEY` | yes | random, letters and digits only. Make one with `openssl rand -hex 24` |
| `THANKYOU_ALLOW_VAGARO_REFERRER` | no | `true` also admits visitors whose browser says they came from vagaro.com. Leave unset unless Vagaro drops the `?k=` part. |

Set them under Site configuration > Environment variables (scope must include Functions), then redeploy.
Never put the key in this repository.

## Setup order
1. Commit and push; wait for the Netlify deploy.
2. Add `THANKYOU_KEY` in Netlify and redeploy.
3. In Vagaro: Settings > Booking Widget. In **Redirect After Booking** enter
   `https://saibasalon.com/thank-you/?k=YOUR_KEY` (all lowercase path).
4. Choose widget type **Link** (not "In Website": this site blocks being shown inside a frame). Save.
5. Copy the new widget link. Vagaro widget links do not update themselves, so always copy it after saving.
6. In saibasalon.com/admin/ > Contact & Hours, paste it into **Vagaro booking URL** and publish.
   It is currently the placeholder `https://www.vagaro.com`, so bookings do not yet go to the salon.

## Testing
Automated: `node --test netlify/tests/thank-you.test.mjs`

On the live site after setup:
| Scenario | Expected |
|---|---|
| Book a real test appointment through the site's Book button | thank-you page, no `?k=` left in the address bar |
| Refresh within 30 minutes | page stays |
| Refresh after 30 minutes | homepage |
| Open `/thank-you/` in a private window | homepage |
| Open `/thank-you/?k=wrong` | homepage |
| Tap Directions, Call, Instagram, Facebook | correct destinations |
| Check the homepage menu and Book buttons | unchanged |
Then cancel the test appointment.

To test the missing-referrer case, type the keyed URL directly: the page should still open, because the key is what counts.

## Limitations
- **A visit is not proof of a booking.** Vagaro documents no signed token or booking data on this redirect. Anyone who learns the keyed URL (for example from their own browser history after booking) can open the page again. To revoke it, change `THANKYOU_KEY` here and in Vagaro (then copy the new widget link).
- To check on a real booking first (not yet confirmed): that Vagaro keeps the `?k=` part, and that the redirect happens for bookings with no payment. Vagaro describes it as following "a purchase" through the widget.
- Bookings made by phone, walk-in, or through the Vagaro app or marketplace will not reach this page.
- No Google Analytics, Google Ads, Meta Pixel or cookie banner exists on the site, so no conversion tracking was added. If added later, count these as thank-you page views, not verified bookings. Verified counts would need Vagaro's webhooks.
- No Add to Calendar button: no appointment date or time is available.
- Proving each booking would need Vagaro's webhooks or API plus server storage.

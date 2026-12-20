// Run from the project root:  node --test netlify/tests/thank-you.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import handler from "../edge-functions/thank-you.js";

const KEY = "test-key-0123456789abcdef0123456789";
const BASE = "https://saibasalon.com";
let vars = {};
globalThis.Netlify = { env: { get: (name) => vars[name] } };
const contact = await readFile(new URL("../../_data/contact.json", import.meta.url), "utf8");
globalThis.fetch = async () => new Response(contact);

const get = (path, headers = {}, method = "GET") => handler(new Request(BASE + path, { headers, method }));
const reset = (extra = {}) => { vars = { THANKYOU_KEY: KEY, ...extra }; };
const sessionCookie = async () => (await get(`/thank-you/?k=${KEY}`)).headers.get("set-cookie").split(";")[0];
const goesHome = (res) => { assert.equal(res.status, 302); assert.equal(res.headers.get("location"), "/"); assert.equal(res.headers.get("set-cookie"), null); };

test("Vagaro redirect with the key: cookie, clean URL, then the page", async () => {
  reset();
  const first = await get(`/thank-you/?k=${KEY}`);
  assert.equal(first.headers.get("location"), "/thank-you/");
  assert.match(first.headers.get("set-cookie"), /Max-Age=1800; HttpOnly; Secure; SameSite=Lax/);
  const page = await get("/thank-you/", { cookie: first.headers.get("set-cookie").split(";")[0] });
  assert.equal(page.status, 200);
  assert.equal(page.headers.get("x-robots-tag"), "noindex, nofollow, noarchive");
  assert.equal(page.headers.get("cache-control"), "private, no-store");
});

test("direct access, new or incognito browser, missing referrer: home", async () => {
  reset();
  goesHome(await get("/thank-you/"));
});

test("wrong or manipulated parameters: home", async () => {
  reset();
  const cookie = await sessionCookie();
  for (const q of ["?k=", "?k=wrong", `?k=${KEY}x`, `?k=${KEY.slice(0, -1)}`, `?K=${KEY}`, "?booked=true"]) goesHome(await get("/thank-you/" + q));
  goesHome(await get("/thank-you/?k=wrong", { cookie }));
});

test("refresh within the session shows the page again", async () => {
  reset();
  const cookie = await sessionCookie();
  for (let i = 0; i < 3; i++) assert.equal((await get("/thank-you/", { cookie })).status, 200);
});

test("expired, edited or forged cookie: home", async (t) => {
  reset();
  const cookie = await sessionCookie();
  goesHome(await get("/thank-you/", { cookie: cookie.slice(0, -1) + (cookie.endsWith("0") ? "1" : "0") }));
  goesHome(await get("/thank-you/", { cookie: cookie.replace(/=\d+/, "=9999999999") }));
  goesHome(await get("/thank-you/", { cookie: "saiba_ty=yes" }));
  t.mock.timers.enable({ apis: ["Date"], now: Date.now() + 31 * 60 * 1000 });
  goesHome(await get("/thank-you/", { cookie }));
});

test("no key or a short key configured: nobody gets in", async () => {
  for (const key of [undefined, "", "short"]) {
    vars = { THANKYOU_KEY: key };
    goesHome(await get(`/thank-you/?k=${key ?? ""}`));
  }
});

test("Vagaro referrer counts only when the fallback is switched on", async () => {
  reset();
  goesHome(await get("/thank-you/", { referer: "https://www.vagaro.com/" }));
  reset({ THANKYOU_ALLOW_VAGARO_REFERRER: "true" });
  assert.equal((await get("/thank-you/", { referer: "https://www.vagaro.com/" })).status, 200);
  goesHome(await get("/thank-you/"));
  goesHome(await get("/thank-you/", { referer: "https://vagaro.com.evil.example/" }));
  goesHome(await get("/thank-you/", { referer: "https://notvagaro.com/" }));
});

test("other spellings of the URL lead to the one canonical path", async () => {
  reset();
  for (const path of ["/thank-you", "/thank-you/index.html"]) assert.equal((await get(path)).headers.get("location"), "/thank-you/");
  assert.equal((await get(`/thank-you?k=${KEY}`)).headers.get("location"), `/thank-you/?k=${KEY}`);
});

test("page content and links", async () => {
  reset();
  const html = await (await get("/thank-you/", { cookie: await sessionCookie() })).text();
  const data = JSON.parse(contact);
  for (const href of [data.maps_url, "tel:" + data.phone_tel, data.instagram_url, data.facebook_url]) assert.ok(html.includes(`href="${href}"`), href);
  assert.ok(html.includes('content="noindex, nofollow, noarchive"'));
  assert.ok(!/vagaro\.com|Book an Appointment|<script|style="/i.test(html));
});

test("the public site does not link to the page", async () => {
  for (const file of ["index.html", "assets/js/nav.js", "assets/js/services.js", "assets/js/cms-loader.js"]) {
    assert.ok(!(await readFile(new URL("../../" + file, import.meta.url), "utf8")).includes("thank-you"), file);
  }
});

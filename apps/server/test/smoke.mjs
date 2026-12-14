// End-to-end smoke test for the API. Needs a running server on a migrated, empty-or-not database.
// Usage: API_URL=http://localhost:3000 ADMIN_EMAIL=… ADMIN_PASSWORD=… node test/smoke.mjs
import assert from "node:assert/strict";

const base = (process.env.API_URL ?? "http://localhost:3000").replace(/\/$/, "");
const email = process.env.ADMIN_EMAIL;
const password = process.env.ADMIN_PASSWORD;
assert.ok(email && password, "Set ADMIN_EMAIL and ADMIN_PASSWORD");

let cookie = "";
async function call(method, path, body, expected) {
  const res = await fetch(base + path, {
    method,
    headers: { "content-type": "application/json", ...(cookie ? { cookie } : {}) },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const setCookie = res.headers.get("set-cookie");
  if (setCookie) cookie = setCookie.split(";")[0];
  const json = await res.json();
  assert.equal(res.status, expected, `${method} ${path}: expected ${expected}, got ${res.status} ${JSON.stringify(json)}`);
  console.log(`ok  ${method} ${path} → ${res.status}`);
  return json;
}

await call("GET", "/health", undefined, 200);

// Public site endpoints
const bad = await call("POST", "/claim", { name: "A" }, 400);
assert.ok(bad.errors.name && bad.errors.phone, "claim validation names the bad fields");
const claim = await call("POST", "/claim", { name: "Smoke Test", phone: "0771234567", business: "Smoke Ltd", idea: "An app" }, 201);
await call("POST", "/contact", { interest: "Website", name: "Smoke Test", phone: "0771234567" }, 201);
await call("GET", "/pay/NOPE0000", undefined, 404);

// Admin auth
await call("GET", "/admin/stats", undefined, 401);
await call("POST", "/admin/auth/login", { email, password: `${password}-wrong` }, 401);
await call("POST", "/admin/auth/login", { email: email.toUpperCase(), password }, 200);
await call("GET", "/admin/auth/me", undefined, 200);

// Application → customer → invoice → payment link → paid
const { customerId } = await call("POST", `/admin/claims/${claim.id}/customer`, undefined, 201);
const again = await call("POST", `/admin/claims/${claim.id}/customer`, undefined, 200);
assert.equal(again.customerId, customerId, "converting twice returns the same customer");

const badInvoice = await call("POST", "/admin/invoices", { customerId, items: [{ description: "", quantity: 0, unitPrice: 100 }] }, 400);
assert.ok(badInvoice.errors["items.0.description"], "nested item errors are dotted");
const { invoice } = await call("POST", "/admin/invoices", { customerId, items: [{ description: "Build", quantity: 1, unitPrice: 10000 }, { description: "Hosting", quantity: 3, unitPrice: 1550 }] }, 201);
assert.match(invoice.number, /^CVT-\d{5}$/);
const loaded = await call("GET", `/admin/invoices/${invoice.id}`, undefined, 200);
assert.equal(loaded.invoice.total, 14650, "invoice total is computed in cents");
await call("POST", `/admin/invoices/${invoice.id}/status`, { status: "SENT" }, 200);

const { draft } = await call("GET", `/admin/payment-links/draft/${invoice.id}`, undefined, 200);
assert.equal(draft.amount, 14650);
const { link } = await call("POST", "/admin/payment-links", { ...draft, instructions: "EcoCash" }, 201);
const pub = await call("GET", `/pay/${link.code.toLowerCase()}`, undefined, 200);
assert.equal(pub.link.status, "ACTIVE");

// EcoCash through Paynow. CI sets no Paynow keys, so the pay page offers written instructions only.
const paynowOn = Boolean(process.env.PAYNOW_INTEGRATION_KEY);
assert.equal(pub.link.ecocash, paynowOn, "EcoCash is offered only when Paynow is set up");
assert.equal(pub.link.latestPayment, null);
const badPhone = await call("POST", `/pay/${link.code}/ecocash`, { phone: "12345678901" }, 400);
assert.ok(badPhone.errors.phone, "a number that isn't a Zimbabwean mobile is refused");
if (!paynowOn) await call("POST", `/pay/${link.code}/ecocash`, { phone: "077 123 4567" }, 503);
await call("GET", `/pay/${link.code}/payments/NOPE-0000`, undefined, 404);
const forged = await fetch(`${base}/paynow/result`, { method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" }, body: `reference=${link.code}-AAAA&status=Paid&hash=ABC` });
assert.equal(forged.status, 400, "a Paynow result post with a bad hash is refused");
console.log("ok  POST /paynow/result (bad hash) → 400");
const withPayments = await call("GET", `/admin/payment-links/${link.id}`, undefined, 200);
assert.deepEqual(withPayments.link.payments, []);

// The invoice's one-tap pay link reuses the open link for the whole amount.
const reused = await call("POST", `/admin/invoices/${invoice.id}/payment-link`, undefined, 200);
assert.equal(reused.created, false);
assert.equal(reused.link.id, link.id);
const withLink = await call("GET", `/admin/invoices/${invoice.id}`, undefined, 200);
assert.equal(withLink.invoice.payLink.code, link.code, "the invoice shows its pay link");
const { invoice: second } = await call("POST", "/admin/invoices", { customerId, items: [{ description: "Support", quantity: 2, unitPrice: 2500 }] }, 201);
const made = await call("POST", `/admin/invoices/${second.id}/payment-link`, undefined, 201);
assert.equal(made.created, true);
const madePublic = await call("GET", `/pay/${made.link.code}`, undefined, 200);
assert.equal(madePublic.link.amount, 5000, "the invoice's pay link is for its whole total");
assert.equal(madePublic.link.invoice.number, second.number);

await call("POST", `/admin/payment-links/${link.id}/status`, { status: "PAID" }, 200);
const paid = await call("GET", `/admin/invoices/${invoice.id}`, undefined, 200);
assert.equal(paid.invoice.status, "PAID", "paying the link pays its invoice");
await call("DELETE", `/admin/invoices/${invoice.id}`, undefined, 409);
await call("DELETE", `/admin/customers/${customerId}`, undefined, 409);

await call("POST", "/admin/auth/logout", undefined, 200);
cookie = "";
await call("GET", "/admin/stats", undefined, 401);
console.log("\nAPI smoke test passed");

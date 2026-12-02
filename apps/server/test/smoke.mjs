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

await call("POST", `/admin/payment-links/${link.id}/status`, { status: "PAID" }, 200);
const paid = await call("GET", `/admin/invoices/${invoice.id}`, undefined, 200);
assert.equal(paid.invoice.status, "PAID", "paying the link pays its invoice");
await call("DELETE", `/admin/invoices/${invoice.id}`, undefined, 409);
await call("DELETE", `/admin/customers/${customerId}`, undefined, 409);

await call("POST", "/admin/auth/logout", undefined, 200);
cookie = "";
await call("GET", "/admin/stats", undefined, 401);
console.log("\nAPI smoke test passed");

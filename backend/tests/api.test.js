const test = require("node:test");
const assert = require("node:assert/strict");

const BASE = process.env.TEST_BASE_URL || "http://localhost:5000";
const email = `autotest_${Date.now()}@example.com`;
const password = "Test@12345";
const newPassword = "NewPass@12345";
const fakeId = "000000000000000000000000";

let cookie = "";
let signupOtp = "";

const call = async (method, path, body, withCookie = false) => {
  const headers = {};
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (withCookie && cookie) headers["Cookie"] = cookie;
  const res = await fetch(BASE + path, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  return { res, data };
};

const saveCookie = (res) => {
  const token = res.headers.getSetCookie().find((c) => c.startsWith("token="));
  if (token) cookie = token.split(";")[0];
};

const expectError = ({ res, data }, status, code) => {
  assert.equal(res.status, status);
  assert.equal(data.success, false);
  assert.equal(data.code, code);
};

test("1. health check works", async () => {
  const { res, data } = await call("GET", "/api/health");
  assert.equal(res.status, 200);
  assert.equal(data.success, true);
});

test("2. /me without login is rejected", async () => {
  expectError(await call("GET", "/api/auth/me"), 401, "NOT_LOGGED_IN");
});

test("3. register with missing fields is rejected", async () => {
  expectError(await call("POST", "/api/auth/register", { email }), 400, "MISSING_FIELDS");
});

test("4. register with a weak password is rejected", async () => {
  expectError(
    await call("POST", "/api/auth/register", { name: "Auto", email, password: "short" }),
    400,
    "WEAK_PASSWORD"
  );
});

test("5. login with an injection object as email is rejected", async () => {
  expectError(
    await call("POST", "/api/auth/login", { email: { $ne: null }, password: "anything" }),
    400,
    "INVALID_INPUT"
  );
});

test("6. login with unknown account is rejected", async () => {
  expectError(
    await call("POST", "/api/auth/login", { email: "nobody@example.com", password }),
    401,
    "INVALID_CREDENTIALS"
  );
});

test("7. register works and returns a dev OTP", async () => {
  const { res, data } = await call("POST", "/api/auth/register", { name: "Auto Test", email, password });
  assert.equal(res.status, 201);
  assert.equal(data.success, true);
  assert.ok(data.devOtp, "No devOtp in the response. Set DEV_SHOW_OTP=true in .env and restart the backend.");
  signupOtp = data.devOtp;
});

test("8. login before verifying is rejected", async () => {
  expectError(await call("POST", "/api/auth/login", { email, password }), 403, "NOT_VERIFIED");
});

test("9. wrong OTP is rejected", async () => {
  const wrong = signupOtp === "000000" ? "111111" : "000000";
  expectError(await call("POST", "/api/auth/verify-otp", { email, otp: wrong }), 400, "INVALID_OTP");
});

test("10. correct OTP verifies the account and sets the cookie", async () => {
  const { res, data } = await call("POST", "/api/auth/verify-otp", { email, otp: signupOtp });
  assert.equal(res.status, 200);
  assert.equal(data.success, true);
  saveCookie(res);
  assert.ok(cookie.startsWith("token="), "No token cookie was set");
});

test("11. /me works when logged in", async () => {
  const { res, data } = await call("GET", "/api/auth/me", undefined, true);
  assert.equal(res.status, 200);
  assert.equal(data.user.email, email);
});

test("12. history is empty for a new user", async () => {
  const { res, data } = await call("GET", "/api/history", undefined, true);
  assert.equal(res.status, 200);
  assert.equal(data.total, 0);
  assert.ok(Array.isArray(data.items));
});

test("13. a bad result id gives RESULT_NOT_FOUND", async () => {
  expectError(await call("GET", "/api/results/123", undefined, true), 404, "RESULT_NOT_FOUND");
});

test("14. analyze without a file is rejected", async () => {
  expectError(await call("POST", "/api/signals/analyze", undefined, true), 400, "MISSING_FILE");
});

test("15. research summary is served (or clearly not found)", async () => {
  const { res, data } = await call("GET", "/api/research-summary");
  if (res.status === 200) {
    assert.ok(Array.isArray(data.tabs));
  } else {
    expectError({ res, data }, 404, "RESEARCH_NOT_FOUND");
  }
});

test("16. asking about someone else's or unknown result is rejected", async () => {
  expectError(
    await call("POST", `/api/results/${fakeId}/ask`, { question: "Hello?" }, true),
    404,
    "RESULT_NOT_FOUND"
  );
});

test("17. feedback without 'helpful' is rejected", async () => {
  expectError(
    await call("POST", `/api/results/${fakeId}/feedback`, { comment: "x" }, true),
    400,
    "MISSING_FIELDS"
  );
});

test("18. logout works and /me is rejected afterwards", async () => {
  const out = await call("POST", "/api/auth/logout", undefined, true);
  assert.equal(out.res.status, 200);
  saveCookie(out.res);
  expectError(await call("GET", "/api/auth/me", undefined, true), 401, "NOT_LOGGED_IN");
});

let resetOtp = "";

test("19. forgot-password returns a dev reset code", async () => {
  const { res, data } = await call("POST", "/api/auth/forgot-password", { email });
  assert.equal(res.status, 200);
  assert.ok(data.devOtp, "No devOtp for the reset code");
  resetOtp = data.devOtp;
});

test("20. reset with a weak password is rejected", async () => {
  expectError(
    await call("POST", "/api/auth/reset-password", { email, otp: resetOtp, newPassword: "short" }),
    400,
    "WEAK_PASSWORD"
  );
});

test("21. reset with the right code works", async () => {
  const { res, data } = await call("POST", "/api/auth/reset-password", { email, otp: resetOtp, newPassword });
  assert.equal(res.status, 200);
  assert.equal(data.success, true);
});

test("22. login with the new password works", async () => {
  const { res, data } = await call("POST", "/api/auth/login", { email, password: newPassword });
  assert.equal(res.status, 200);
  assert.equal(data.success, true);
  saveCookie(res);
});

test("23. the old password no longer works", async () => {
  expectError(await call("POST", "/api/auth/login", { email, password }), 401, "INVALID_CREDENTIALS");
});

test("24. delete account with a wrong password is rejected", async () => {
  expectError(
    await call("DELETE", "/api/account", { password: "WrongPass@123" }, true),
    401,
    "INVALID_CREDENTIALS"
  );
});

test("25. delete account works with the right password", async () => {
  const { res, data } = await call("DELETE", "/api/account", { password: newPassword }, true);
  assert.equal(res.status, 200);
  assert.equal(data.success, true);
});

test("26. a deleted account cannot log in", async () => {
  expectError(
    await call("POST", "/api/auth/login", { email, password: newPassword }),
    401,
    "INVALID_CREDENTIALS"
  );
});
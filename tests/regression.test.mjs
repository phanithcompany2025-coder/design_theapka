import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const BASE_URL = process.env.TEST_BASE_URL || "http://localhost:3000";
const ADMIN_USERNAME = process.env.ADMIN_USERNAME || "admin";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "Admin@2026!";

// Minimal valid 1x1 PNG buffer (68 bytes)
const VALID_PNG_BYTES = Buffer.from(
  "89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c4890000000d49444154789c6360000000020001e221bc330000000049454e44ae426082",
  "hex"
);

async function loginAsAdmin() {
  const res = await fetch(`${BASE_URL}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username: ADMIN_USERNAME, password: ADMIN_PASSWORD }),
  });
  assert.equal(res.status, 200, "Admin login should return 200");
  const setCookie = res.headers.get("set-cookie") || "";
  assert.match(setCookie, /royal_studio_session=/, "Should issue session cookie");
  assert.match(setCookie, /HttpOnly/i, "Session cookie must be HttpOnly");
  const cookiePair = setCookie.split(";")[0];
  return cookiePair;
}

test("1. Security headers & unauthenticated access control", async () => {
  // Protected HTML routes must redirect to /login
  for (const route of ["/", "/admin", "/guests"]) {
    const res = await fetch(`${BASE_URL}${route}`, { redirect: "manual" });
    assert.equal(res.status, 307, `GET ${route} unauthenticated should redirect (307)`);
    assert.match(res.headers.get("location") || "", /\/login/, `GET ${route} should redirect to /login`);
    assert.equal(res.headers.get("x-content-type-options"), "nosniff");
    assert.equal(res.headers.get("x-frame-options"), "SAMEORIGIN");
    assert.ok(res.headers.get("content-security-policy"), "CSP header must be present");
  }

  // Private admin GET APIs must return 401 when unauthenticated
  for (const api of ["/api/weddings", "/api/config", "/api/guests", "/api/rsvp", "/api/auth/me"]) {
    const res = await fetch(`${BASE_URL}${api}`);
    assert.equal(res.status, 401, `Unauthenticated GET ${api} must return 401`);
  }

  // Private admin POST APIs must return 401 when unauthenticated
  const wedPost = await fetch(`${BASE_URL}/api/weddings`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action: "delete", slug: "vibol-thida" }),
  });
  assert.equal(wedPost.status, 401);

  const guestPost = await fetch(`${BASE_URL}/api/guests`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify([]),
  });
  assert.equal(guestPost.status, 401);

  const rsvpDel = await fetch(`${BASE_URL}/api/rsvp`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action: "delete", id: "rsvp-1" }),
  });
  assert.equal(rsvpDel.status, 401);

  const uploadPost = await fetch(`${BASE_URL}/api/upload`, { method: "POST" });
  assert.equal(uploadPost.status, 401);
});

test("2. Invalid invitation slug returns 404 and does NOT leak another wedding", async () => {
  const res = await fetch(`${BASE_URL}/invite/nonexistent-wedding-slug-99999`);
  assert.equal(res.status, 404, "Invalid invitation slug must return HTTP 404");
  const html = await res.text();
  assert.ok(html.includes("រកមិនឃើញធៀបការនេះទេ") || html.includes("Invitation Not Found"));
  assert.ok(!html.includes("Sok Vibol"), "Invalid slug must not render another wedding's couple");

  const apiRes = await fetch(`${BASE_URL}/api/weddings?slug=nonexistent-wedding-slug-99999`);
  assert.equal(apiRes.status, 404);
});

test("3. Public invitation routes load without auth and include OG share metadata", async () => {
  const res = await fetch(`${BASE_URL}/invite/vibol-thida`);
  assert.equal(res.status, 200);
  const html = await res.text();
  assert.match(html, /property="og:title"/);
  assert.match(html, /property="og:image"/);

  const idxRes = await fetch(`${BASE_URL}/invite`);
  assert.equal(idxRes.status, 200);
});

test("4. Upload validation rejects wrong MIME, spoofed signatures, and oversized files", async () => {
  const cookie = await loginAsAdmin();
  let uploadedRelPath = null;

  try {
    // 4a. Reject text/plain
    const fdText = new FormData();
    fdText.append("file", new Blob(["hello world"], { type: "text/plain" }), "note.txt");
    const r1 = await fetch(`${BASE_URL}/api/upload`, {
      method: "POST",
      headers: { Cookie: cookie },
      body: fdText,
    });
    assert.equal(r1.status, 400, "Wrong MIME type must be rejected with 400");

    // 4b. Reject spoofed image/png with non-PNG bytes
    const fdSpoof = new FormData();
    fdSpoof.append("file", new Blob(["<script>alert(1)</script>"], { type: "image/png" }), "fake.png");
    const r2 = await fetch(`${BASE_URL}/api/upload`, {
      method: "POST",
      headers: { Cookie: cookie },
      body: fdSpoof,
    });
    assert.equal(r2.status, 400, "Spoofed image signature must be rejected with 400");

    // 4c. Reject oversized (> 5MB) file
    const bigBuf = Buffer.concat([VALID_PNG_BYTES, Buffer.alloc(5 * 1024 * 1024 + 100)]);
    const fdBig = new FormData();
    fdBig.append("file", new Blob([bigBuf], { type: "image/png" }), "huge.png");
    const r3 = await fetch(`${BASE_URL}/api/upload`, {
      method: "POST",
      headers: { Cookie: cookie },
      body: fdBig,
    });
    assert.equal(r3.status, 400, "Oversized upload (>5MB) must be rejected with 400");

    // 4d. Accept genuine PNG
    const fdValid = new FormData();
    fdValid.append("file", new Blob([VALID_PNG_BYTES], { type: "image/png" }), "test.png");
    const r4 = await fetch(`${BASE_URL}/api/upload`, {
      method: "POST",
      headers: { Cookie: cookie },
      body: fdValid,
    });
    assert.equal(r4.status, 201, "Valid PNG should succeed with 201");
    const data = await r4.json();
    assert.equal(data.success, true);
    assert.match(data.url, /^\/uploads\/custom-.*\.png$/);
    uploadedRelPath = data.url;
  } finally {
    if (uploadedRelPath) {
      const fullPath = path.join(process.cwd(), "public", uploadedRelPath.replace(/^\//, ""));
      if (fs.existsSync(fullPath)) fs.unlinkSync(fullPath);
    }
  }
});

test("5. Full synthetic wedding + RSVP isolation + declining=0 attendees + cleanup", async () => {
  const cookie = await loginAsAdmin();
  const synthSlug = `qa-synth-${Date.now().toString().slice(-6)}`;
  const createdRsvpIds = [];

  try {
    // 5a. Missing required couple names rejected
    const badCreate = await fetch(`${BASE_URL}/api/weddings`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: cookie },
      body: JSON.stringify({
        action: "create",
        slug: synthSlug,
        wedding: { title: "Bad", data: { couple: { groom: { km: "" }, bride: { km: "" } } } },
      }),
    });
    assert.equal(badCreate.status, 400, "Missing couple names must return 400");

    // 5b. Create valid synthetic wedding (not active so active site stays untouched)
    const sampleData = JSON.parse(
      fs.readFileSync(path.join(process.cwd(), "src", "config", "wedding-data.json"), "utf8")
    );
    sampleData.couple.groom.km = "សាកល្បង កំលោះ";
    sampleData.couple.groom.en = "QA Test Groom";
    sampleData.couple.bride.km = "សាកល្បង ក្រមុំ";
    sampleData.couple.bride.en = "QA Test Bride";

    const createRes = await fetch(`${BASE_URL}/api/weddings`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: cookie },
      body: JSON.stringify({
        action: "create",
        slug: synthSlug,
        setActive: false,
        wedding: { title: "QA Synthetic Wedding", data: sampleData },
      }),
    });
    assert.equal(createRes.status, 201, "Synthetic wedding creation should return 201");

    // 5c. Duplicate slug rejected with 409
    const dupRes = await fetch(`${BASE_URL}/api/weddings`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: cookie },
      body: JSON.stringify({
        action: "create",
        slug: synthSlug,
        setActive: false,
        wedding: { title: "Duplicate", data: sampleData },
      }),
    });
    assert.equal(dupRes.status, 409, "Duplicate slug must return 409 Conflict");

    // 5d. Verify synthetic invite page renders 200
    const pageRes = await fetch(`${BASE_URL}/invite/${synthSlug}`);
    assert.equal(pageRes.status, 200);

    // 5e. RSVP validation: missing guest name -> 400; invalid slug -> 404
    const rsvpMissing = await fetch(`${BASE_URL}/api/rsvp`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ weddingSlug: synthSlug, guestName: "   ", attending: "yes" }),
    });
    assert.equal(rsvpMissing.status, 400);

    const rsvpBadSlug = await fetch(`${BASE_URL}/api/rsvp`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ weddingSlug: "ghost-wedding-999", guestName: "QA Guest", attending: "yes" }),
    });
    assert.equal(rsvpBadSlug.status, 404);

    // 5f. Submit Attending synthetic RSVP (3 guests)
    const rsvpYesRes = await fetch(`${BASE_URL}/api/rsvp`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        weddingSlug: synthSlug,
        guestName: "QA Synthetic Attendee",
        attending: "yes",
        guestsCount: 3,
        wish: "Synthetic test blessing",
      }),
    });
    assert.equal(rsvpYesRes.status, 201);
    const rsvpYes = await rsvpYesRes.json();
    assert.equal(rsvpYes.rsvp.guestsCount, 3);
    assert.equal(rsvpYes.rsvp.weddingSlug, synthSlug);
    createdRsvpIds.push(rsvpYes.rsvp.id);

    // 5g. Submit Declining synthetic RSVP — MUST record guestsCount === 0 even if client sends 4!
    const rsvpNoRes = await fetch(`${BASE_URL}/api/rsvp`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        weddingSlug: synthSlug,
        guestName: "QA Synthetic Decliner",
        attending: "no",
        guestsCount: 4,
        wish: "Sending warm regrets",
      }),
    });
    assert.equal(rsvpNoRes.status, 201);
    const rsvpNo = await rsvpNoRes.json();
    assert.equal(rsvpNo.rsvp.attending, "no");
    assert.equal(rsvpNo.rsvp.guestsCount, 0, "Declining RSVP MUST record 0 attendees");
    createdRsvpIds.push(rsvpNo.rsvp.id);

    // 5h. Verify strict cross-wedding RSVP isolation
    const synthListRes = await fetch(`${BASE_URL}/api/rsvp?slug=${synthSlug}`);
    const synthList = await synthListRes.json();
    assert.equal(synthList.length, 2, "Synthetic wedding should have exactly its 2 RSVPs");

    const otherListRes = await fetch(`${BASE_URL}/api/rsvp?slug=vibol-thida`);
    const otherList = await otherListRes.json();
    assert.ok(
      otherList.every((r) => r.weddingSlug === "vibol-thida"),
      "Other wedding must not contain synthetic wedding's RSVPs"
    );
  } finally {
    // Clean up all synthetic RSVPs & wedding
    for (const id of createdRsvpIds) {
      await fetch(`${BASE_URL}/api/rsvp`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Cookie: cookie },
        body: JSON.stringify({ action: "delete", id }),
      });
    }
    await fetch(`${BASE_URL}/api/weddings`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: cookie },
      body: JSON.stringify({ action: "delete", slug: synthSlug }),
    });
  }

  // Verify deleted synthetic wedding returns 404 again
  const afterDelRes = await fetch(`${BASE_URL}/invite/${synthSlug}`);
  assert.equal(afterDelRes.status, 404, "Deleted synthetic wedding must return 404");
});

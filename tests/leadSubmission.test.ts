import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { test } from "node:test";
import type { LeadPayload } from "../lib/leads";

const require = createRequire(import.meta.url);

function mockServerOnlyModule() {
  const serverOnlyPath = require.resolve("server-only");
  require.cache[serverOnlyPath] = {
    exports: {},
    filename: serverOnlyPath,
    id: serverOnlyPath,
    loaded: true,
  } as never;
}

async function loadLeadModules() {
  mockServerOnlyModule();

  const [{ handleLeadPost }, { CRM_PUBLIC_FORM_SUBMISSION_PATH }, { CRM_SYNC_STATUS }, { submitLeadWithDeps }] =
    await Promise.all([
      import("../app/api/leads/route"),
      import("../lib/crmPaths"),
      import("../lib/leadConstants"),
      import("../lib/leads"),
    ]);

  return { CRM_PUBLIC_FORM_SUBMISSION_PATH, CRM_SYNC_STATUS, handleLeadPost, submitLeadWithDeps };
}

function makeLeadPayload(): LeadPayload {
  return {
    fullName: "Jane Doe",
    email: "jane@example.com",
    phone: "509-555-0100",
    zip: "99206",
    message: "Please call me.",
    source: "contact",
    sourcePath: "/contact",
    referrer: "https://example.com/",
    utm: { source: "google", medium: "cpc" },
    clientSubmittedAt: "2026-05-01T03:18:00.000Z",
  };
}

function makeLeadRequest(body: LeadPayload | Record<string, unknown>): Request {
  return new Request("http://localhost/api/leads", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
}

function createFakeFirestore(options: { addError?: Error; matches?: Record<string, unknown>[] } = {}) {
  const updates: Array<Record<string, unknown>> = [];
  const addedDocs: Array<Record<string, unknown>> = [];
  const ref = {
    id: "lead_123",
    async update(data: Record<string, unknown>) {
      updates.push(data);
    },
  };

  const emptyQuery = {
    where() {
      return emptyQuery;
    },
    async get() {
      return { docs: (options.matches ?? []).map(saved => ({ id: ref.id, ref, data: () => saved })) };
    },
  };

  const collection = {
    where() {
      return emptyQuery;
    },
    doc() { return ref; },
  };
  const transaction = {
    get: emptyQuery.get,
    update(_ref: typeof ref, data: Record<string, unknown>) { updates.push(data); },
    create(_ref: typeof ref, doc: Record<string, unknown>) {
      if (options.addError) throw options.addError;
      addedDocs.push(doc);
      return ref;
    },
  };

  return {
    db: {
      runTransaction: (run: (tx: typeof transaction) => unknown) => run(transaction),
      collection() {
        return collection;
      },
    },
    addedDocs,
    ref,
    updates,
  };
}

test("submitLeadWithDeps returns ok true and records failed CRM sync after Firestore save", async () => {
  const { CRM_PUBLIC_FORM_SUBMISSION_PATH, CRM_SYNC_STATUS, submitLeadWithDeps } = await loadLeadModules();
  const fakeFirestore = createFakeFirestore();

  const result = await submitLeadWithDeps(makeLeadPayload(), {
    submitCrmLeadForm: async () => ({
      ok: false,
      error: "Upstream CRM unavailable.",
      path: CRM_PUBLIC_FORM_SUBMISSION_PATH,
      status: 503,
    }),
    getFirestoreAdmin: () => fakeFirestore.db as never,
    now: () => Date.parse("2026-05-01T20:00:00.000Z"),
    useDevFallback: () => false,
  });

  assert.deepEqual(result, {
    ok: true,
    id: "lead_123",
    crmSyncStatus: CRM_SYNC_STATUS.failed,
  });
  assert.equal(fakeFirestore.addedDocs.length, 1);
  assert.equal(fakeFirestore.updates.length, 1);
  assert.equal(fakeFirestore.updates[0]?.crmSyncStatus, CRM_SYNC_STATUS.failed);
  assert.equal(fakeFirestore.updates[0]?.crmSyncErrorSafe, "Upstream CRM unavailable.");
  assert.equal(fakeFirestore.updates[0]?.crmResponseStatus, 503);
  assert.equal(fakeFirestore.updates[0]?.crmEndpointPath, CRM_PUBLIC_FORM_SUBMISSION_PATH);
  assert.equal(fakeFirestore.updates[0]?.crmContactId, null);
  assert.equal(fakeFirestore.updates[0]?.crmSyncedAt, null);
  assert.ok("crmSyncFailedAt" in (fakeFirestore.updates[0] ?? {}));
});

test("submitLeadWithDeps returns ok true and records synced CRM state after Firestore save", async () => {
  const { CRM_PUBLIC_FORM_SUBMISSION_PATH, CRM_SYNC_STATUS, submitLeadWithDeps } = await loadLeadModules();
  const fakeFirestore = createFakeFirestore();

  const result = await submitLeadWithDeps(makeLeadPayload(), {
    submitCrmLeadForm: async () => ({
      ok: true,
      contactId: "crm_456",
      path: CRM_PUBLIC_FORM_SUBMISSION_PATH,
      status: 201,
    }),
    getFirestoreAdmin: () => fakeFirestore.db as never,
    now: () => Date.parse("2026-05-01T20:00:00.000Z"),
    useDevFallback: () => false,
  });

  assert.deepEqual(result, {
    ok: true,
    id: "lead_123",
    crmSyncStatus: CRM_SYNC_STATUS.synced,
  });
  assert.equal(fakeFirestore.addedDocs.length, 1);
  assert.equal(fakeFirestore.updates.length, 1);
  assert.equal(fakeFirestore.updates[0]?.crmSyncStatus, CRM_SYNC_STATUS.synced);
  assert.equal(fakeFirestore.updates[0]?.crmContactId, "crm_456");
  assert.equal(fakeFirestore.updates[0]?.crmSyncErrorSafe, null);
  assert.equal(fakeFirestore.updates[0]?.crmResponseStatus, 201);
  assert.equal(fakeFirestore.updates[0]?.crmEndpointPath, CRM_PUBLIC_FORM_SUBMISSION_PATH);
  assert.ok("crmSyncedAt" in (fakeFirestore.updates[0] ?? {}));
  assert.equal(fakeFirestore.updates[0]?.crmSyncFailedAt, null);
});

test("submitLeadWithDeps returns ok true when CRM submission throws after Firestore save", async () => {
  const { CRM_PUBLIC_FORM_SUBMISSION_PATH, CRM_SYNC_STATUS, submitLeadWithDeps } = await loadLeadModules();
  const fakeFirestore = createFakeFirestore();

  const result = await submitLeadWithDeps(makeLeadPayload(), {
    submitCrmLeadForm: async () => {
      throw new Error("CRM timeout");
    },
    getFirestoreAdmin: () => fakeFirestore.db as never,
    now: () => Date.parse("2026-05-01T20:00:00.000Z"),
    useDevFallback: () => false,
  });

  assert.deepEqual(result, {
    ok: true,
    id: "lead_123",
    crmSyncStatus: CRM_SYNC_STATUS.failed,
  });
  assert.equal(fakeFirestore.addedDocs.length, 1);
  assert.equal(fakeFirestore.updates.length, 1);
  assert.equal(fakeFirestore.updates[0]?.crmSyncStatus, CRM_SYNC_STATUS.failed);
  assert.equal(fakeFirestore.updates[0]?.crmEndpointPath, CRM_PUBLIC_FORM_SUBMISSION_PATH);
  assert.equal(fakeFirestore.updates[0]?.crmSyncErrorSafe, "CRM request failed after the lead was saved.");
});

test("POST returns 200 with ok true when CRM sync fails after Firestore save", async () => {
  const { CRM_SYNC_STATUS, handleLeadPost } = await loadLeadModules();
  const response = await handleLeadPost(makeLeadRequest(makeLeadPayload()), {
    submitLead: async () => ({
      ok: true,
      id: "lead_123",
      crmSyncStatus: CRM_SYNC_STATUS.failed,
    }),
  });

  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), {
    ok: true,
    id: "lead_123",
    crmSyncStatus: CRM_SYNC_STATUS.failed,
  });
});

test("POST returns 400 when request validation fails", async () => {
  const { handleLeadPost } = await loadLeadModules();
  const response = await handleLeadPost(
    makeLeadRequest({
      fullName: "Jane Doe",
      email: "jane@example.com",
      phone: "509-555-0100",
      source: "contact",
    }),
  );

  assert.equal(response.status, 400);
  assert.equal((await response.json()).ok, false);
});

test("POST preserves only recognized articles on the saved lead and its CRM submission", async () => {
  const { handleLeadPost, submitLeadWithDeps } = await loadLeadModules();
  const { buildCrmFormSubmissionPayload } = await import("../lib/crmPayload");
  for (const path of [
    "/medicare-supplements",
    "/providence-medicare-advantage-plans-spokane",
    "/contact?email=private@example.com",
  ]) {
    const expected = path.includes("?") ? undefined : path;
    const store = createFakeFirestore();
    let crmPayload: Record<string, unknown> | undefined;
    const response = await handleLeadPost(makeLeadRequest({ ...makeLeadPayload(), articlePath: path }), {
      submitLead: (lead) => submitLeadWithDeps(lead, {
        getFirestoreAdmin: () => store.db as never,
        submitCrmLeadForm: async (input) => {
          crmPayload = buildCrmFormSubmissionPayload(input);
          return { ok: true, contactId: "crm_456" };
        },
      }),
    });
    assert.equal(response.status, 200);
    assert.equal(store.addedDocs.length, 1);
    assert.equal(store.addedDocs[0].articlePath, expected);
    assert.deepEqual(crmPayload?.metadata, { ...(expected && { articlePath: expected }), inquiryType: "unspecified" });
    assert.equal(crmPayload?.sourcePath, "/contact");
  }
});

test("POST preserves the paid AEP source and categorical CRM note", async () => {
  const { handleLeadPost } = await loadLeadModules();
  let receivedPayload: LeadPayload | undefined;
  const lead = {
    ...makeLeadPayload(),
    source: "spokane-aep-review" as const,
    sourcePath: "/spokane-aep-review",
    message: [
      "Annual Medicare review requested: Yes",
      "Help requested: My current plan and upcoming changes",
      "Preferred contact: Phone call",
      "Best time: Morning",
      "Contact consent confirmed: Yes",
    ].join("\n"),
  };

  const response = await handleLeadPost(makeLeadRequest(lead), {
    submitLead: async (payload) => {
      receivedPayload = payload;
      return { ok: true, id: "lead_aep_123", crmSyncStatus: "synced" };
    },
  });

  assert.equal(response.status, 200);
  assert.equal(receivedPayload?.source, "spokane-aep-review");
  assert.equal(receivedPayload?.sourcePath, "/spokane-aep-review");
  assert.equal(receivedPayload?.message, lead.message);
  assert.deepEqual(receivedPayload?.utm, { source: "google", medium: "cpc" });
});

test("POST returns 200 with ok true when email notification fails after Firestore save", async () => {
  const { handleLeadPost } = await loadLeadModules();
  const response = await handleLeadPost(makeLeadRequest(makeLeadPayload()), {
    submitLead: async () => ({
      ok: true,
      id: "lead_123",
      emailStatus: "failed",
    }),
  });

  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), {
    ok: true,
    id: "lead_123",
    emailStatus: "failed",
  });
});

test("POST returns 500 when Firestore save fails", async () => {
  const { handleLeadPost } = await loadLeadModules();
  const response = await handleLeadPost(makeLeadRequest(makeLeadPayload()), {
    submitLead: async () => ({
      ok: false,
      error: "We couldn't submit your request. Please call us at 509-353-0476.",
      errorType: "server",
    }),
  });

  assert.equal(response.status, 500);
  assert.equal((await response.json()).ok, false);
});

test("distinct household requests, changed messages and corrections are never swallowed as retries", async () => {
  const { submitLeadWithDeps } = await loadLeadModules();
  const { buildLeadFirestoreDocument } = await import("../lib/leadFirestore");
  const original = makeLeadPayload();
  for (const update of [
    { fullName: "John Doe" }, { message: "Another request" }, { zip: "99203" },
    { email: "other@example.com" }, { phone: "5095550123" }, { sourcePath: "/medicare-faq" },
  ]) {
    const store = createFakeFirestore({ matches: [buildLeadFirestoreDocument(original, Date.now())] });
    const result = await submitLeadWithDeps({ ...original, ...update }, {
      getFirestoreAdmin: () => store.db as never,
      submitCrmLeadForm: async () => ({ ok: true }),
    });
    assert.equal(result.duplicate, undefined);
    assert.equal(store.addedDocs.length, 1);
  }
});

test("a matching retry uses original attribution, even after another family member's request", async () => {
  const { submitLeadWithDeps } = await loadLeadModules();
  const { buildLeadFirestoreDocument } = await import("../lib/leadFirestore");
  const original = { ...makeLeadPayload(), landingPath: "/medicare-part-d" };
  for (const crmSyncStatus of ["failed", "synced", "pending"]) {
    const store = createFakeFirestore({ matches: [
      buildLeadFirestoreDocument({ ...original, fullName: "Other Person" }, Date.now()),
      { ...buildLeadFirestoreDocument(original, Date.now()), crmSyncStatus },
    ] });
    let called = 0;
    const result = await submitLeadWithDeps({ ...original, landingPath: "/contact" }, {
      getFirestoreAdmin: () => store.db as never,
      submitCrmLeadForm: async input => {
        called++;
        assert.equal(input.landingPath, original.landingPath);
        assert.equal(input.idempotencyKey, "spokane-lead_123");
        return { ok: true };
      },
    });
    assert.equal(result.duplicate, true);
    assert.equal(result.crmSyncStatus, crmSyncStatus === "failed" ? "synced" : undefined);
    assert.equal(called, crmSyncStatus === "failed" ? 1 : 0);
    assert.equal(store.addedDocs.length, 0);
  }
});

test("route passes safe first touch, article and intent to CRM without untrusted campaign data", async () => {
  const { handleLeadPost } = await loadLeadModules();
  const { buildCrmFormSubmissionPayload } = await import("../lib/crmPayload");
  let sent: Record<string, unknown> | undefined;
  const response = await handleLeadPost(makeLeadRequest({
    ...makeLeadPayload(), landingPath: "/resources", articlePath: "/medicare-supplements",
    referrer: "https://google.com/private?q=private", inquiryType: "service", searchAdClick: true,
    utm: { source: "google", medium: "cpc", campaign: "spokane-aep-2027", content: "private", term: "private" },
  }), { submitLead: async lead => {
    sent = buildCrmFormSubmissionPayload(lead);
    return { ok: true };
  } });
  assert.equal(response.status, 200);
  assert.equal(sent?.sourcePath, "/contact");
  assert.equal(sent?.landingPage, "https://www.medicareinspokane.com/resources");
  assert.equal(sent?.referrer, "https://google.com/");
  assert.equal(sent?.searchAdClick, true);
  assert.equal(sent?.utmSource, "google");
  assert.equal(sent?.utmMedium, "cpc");
  assert.equal(sent?.utmCampaign, "spokane-aep-2027");
  assert.deepEqual(sent?.metadata, { articlePath: "/medicare-supplements", inquiryType: "service" });
  assert.equal(JSON.stringify(sent).includes("private"), false);
});

test("legacy and new CMS forms remain submittable without exposing unrecognized paths", async () => {
  const { handleLeadPost } = await loadLeadModules();
  let sent: LeadPayload | undefined;
  const response = await handleLeadPost(makeLeadRequest({
    ...makeLeadPayload(), sourcePath: "/unexpected?email=private", landingPath: "/private",
    referrer: "https://example.com/private", utm: { term: "private", campaign: "gbp_hio" },
  }), { submitLead: async lead => {
    sent = lead;
    return { ok: true };
  } });
  assert.equal(response.status, 200);
  assert.equal(sent?.sourcePath, "/unknown");
  assert.equal(sent?.landingPath, undefined);
  assert.equal(sent?.inquiryType, "unspecified");
  assert.deepEqual(sent?.utm, { campaign: "gbp_hio" });
  assert.equal(JSON.stringify(sent).includes("private"), false);
});

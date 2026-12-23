import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join, relative } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import type { EditorialReviewerVerification } from "../lib/editorial";
import type { KnowledgeCmsActor } from "../lib/knowledgeCms";
import {
  buildKnowledgeCmsArticleMaterializationDryRun,
  materializeKnowledgeCmsArticleMigrationRecord,
} from "../lib/knowledgeCmsArticleMigrationDryRun";
import {
  buildKnowledgeCmsMigrationPreview,
  type KnowledgeCmsMigrationArticleTarget,
} from "../lib/knowledgeCmsMigration";
import { resolveKnowledgeCmsPublicRendererMode } from "../lib/knowledgeCmsRendererContract";
import {
  fingerprintKnowledgeCmsSupportingMigrationRecord,
  materializeKnowledgeCmsSupportingMigrationRecord,
} from "../lib/knowledgeCmsSupportingMigrationControl";

const require = createRequire(import.meta.url);
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const NOW = new Date("2026-07-31T18:00:00.000Z");
const ACTOR: KnowledgeCmsActor = {
  id: "readiness-publisher",
  roles: ["publisher"],
};
const reviewerVerifications: EditorialReviewerVerification[] = [
  {
    id: "readiness-lynn-wold",
    agentSlug: "lynn-wold",
    status: "verified",
    credentialName: "Washington insurance producer license",
    jurisdiction: "Washington",
    verifiedAt: "2026-07-30",
    validThrough: "2027-07-30",
    verificationSourceUrl: "https://example.gov/license/lynn-wold",
  },
  {
    id: "readiness-devon-west",
    agentSlug: "devon-west",
    status: "verified",
    credentialName: "Washington insurance producer license",
    jurisdiction: "Washington",
    verifiedAt: "2026-07-31",
    validThrough: "2027-07-31",
    verificationSourceUrl:
      "https://www.insurance.wa.gov/agent-and-company-lookup-tool",
  },
];

function mockServerOnlyModule() {
  const serverOnlyPath = require.resolve("server-only");
  require.cache[serverOnlyPath] = {
    exports: {},
    filename: serverOnlyPath,
    id: serverOnlyPath,
    loaded: true,
  } as never;
}

async function loadReadinessModules() {
  mockServerOnlyModule();
  return Promise.all([
    import("../lib/knowledgeCmsOperationalReadiness"),
    import("../lib/knowledgeCmsOperationalReadinessDal"),
    import("../lib/knowledgeCmsArticleMigrationVerification"),
    import("../lib/knowledgeCmsSupportingMigrationVerification"),
  ]);
}

function roleUsers() {
  return [
    {
      uid: "readiness-author",
      emailVerified: true,
      disabled: false,
      customClaims: { knowledgeCmsRoles: ["author"] },
    },
    {
      uid: "readiness-reviewer",
      emailVerified: true,
      disabled: false,
      customClaims: {
        knowledgeCmsRoles: ["reviewer"],
        knowledgeCmsAgentSlug: "lynn-wold",
      },
    },
    {
      uid: ACTOR.id,
      emailVerified: true,
      disabled: false,
      customClaims: { knowledgeCmsRoles: ["publisher"] },
    },
  ];
}

async function completeRoleDirectory() {
  const [readiness] = await loadReadinessModules();
  return readiness.scanKnowledgeCmsRoleDirectory(
    {
      listUsers: async (_maxResults, pageToken) =>
        pageToken
          ? { users: roleUsers().slice(1) }
          : { users: roleUsers().slice(0, 1), pageToken: "second-page" },
    },
    NOW,
    reviewerVerifications,
  );
}

function configuration(execution = true) {
  return {
    cmsGate: "enabled" as const,
    articleMigrationExecutionGate: execution
      ? "enabled" as const
      : "disabled" as const,
    supportingMigrationExecutionGate: execution
      ? "enabled" as const
      : "disabled" as const,
    nativeRepresentationExecutionGate: "disabled" as const,
    renderer: resolveKnowledgeCmsPublicRendererMode("static"),
    firebase: {
      adminConfigured: true,
      browserAuthConfigured: true,
      projectAlignment: "matched" as const,
    },
  };
}

async function emptyWorkspace() {
  const [, , verification, supportingVerification] =
    await loadReadinessModules();
  const preview = buildKnowledgeCmsMigrationPreview({
    asOf: NOW,
    rendererMode: "static",
    existingRecords: [],
  });
  return {
    preview,
    articleMaterializationDryRun:
      buildKnowledgeCmsArticleMaterializationDryRun({
        preview,
        existingRecords: [],
        actor: ACTOR,
        now: NOW,
    }),
    executionHistory:
      verification.buildKnowledgeCmsArticleMigrationExecutionHistory([]),
    supportingExecutionHistory:
      supportingVerification.buildKnowledgeCmsSupportingMigrationExecutionHistory([]),
  };
}

function firstArticleTarget(): KnowledgeCmsMigrationArticleTarget {
  const candidate = buildKnowledgeCmsMigrationPreview({
    asOf: NOW,
    rendererMode: "static",
  }).candidates.find(
    (item) =>
      item.target.kind === "article" && item.target.controlRecord,
  );
  assert.ok(candidate?.target.kind === "article");
  return candidate.target;
}

function currentAudit(
  target: KnowledgeCmsMigrationArticleTarget,
  recordFingerprint: string,
) {
  assert.ok(target.controlRecord);
  assert.ok(target.canonicalPath);
  return {
    event: "migration_create_private_draft",
    actorId: ACTOR.id,
    kind: "article",
    recordId: target.id,
    revision: 1,
    status: "draft",
    slug: target.slug,
    occurredAt: NOW.toISOString(),
    migrationControlId: target.controlRecord.controlId,
    migrationControlFingerprint: target.controlRecord.fingerprint.value,
    migrationExecutionVersion: 1,
    migrationWriteCount: 4,
    migrationRecordFingerprint: recordFingerprint,
    canonicalPath: target.canonicalPath,
    publicSource: "verified_static_route",
  };
}

async function workspaceWithCreatedTarget(searchData?: unknown) {
  const [, , verificationModule, supportingVerification] =
    await loadReadinessModules();
  const target = firstArticleTarget();
  assert.ok(target.canonicalPath);
  const record = materializeKnowledgeCmsArticleMigrationRecord(
    target,
    ACTOR.id,
    NOW.toISOString(),
  );
  const audit = currentAudit(
    target,
    verificationModule.fingerprintKnowledgeCmsArticleMigrationRecord(record),
  );
  const auditDocumentId =
    verificationModule.getKnowledgeCmsArticleMigrationAuditDocumentId(target.id);
  const preview = buildKnowledgeCmsMigrationPreview({
    asOf: NOW,
    rendererMode: "static",
    existingRecords: [record],
  });
  const verification =
    verificationModule.buildKnowledgeCmsArticleMigrationPostCreateVerification({
      auditDocumentId,
      auditData: audit,
      recordData: record,
      slugLockData: {
        kind: "article",
        recordId: record.id,
        slug: record.slug,
        updatedAt: record.audit.updatedAt,
      },
      canonicalLockData: {
        canonicalPath: target.canonicalPath,
        kind: "article",
        recordId: record.id,
        updatedAt: record.audit.updatedAt,
      },
      searchData,
      observedAt: new Date("2026-07-31T18:05:00.000Z"),
    });
  return {
    target,
    workspace: {
      preview,
      articleMaterializationDryRun:
        buildKnowledgeCmsArticleMaterializationDryRun({
          preview,
          existingRecords: [record],
          actor: ACTOR,
          now: NOW,
        }),
      executionHistory:
        verificationModule.buildKnowledgeCmsArticleMigrationExecutionHistory([
          { id: auditDocumentId, data: audit },
        ]),
      supportingExecutionHistory:
        supportingVerification.buildKnowledgeCmsSupportingMigrationExecutionHistory([]),
    },
    verification,
  };
}

async function completeWorkspace() {
  const [, , articleVerification, supportingVerification] =
    await loadReadinessModules();
  const registry = buildKnowledgeCmsMigrationPreview({
    asOf: NOW,
    rendererMode: "static",
  });
  const records = [];
  const articleAuditDocuments: Array<{ id: string; data: unknown }> = [];
  const supportingAuditDocuments: Array<{ id: string; data: unknown }> = [];
  const articleVerifications = [];
  const supportingVerifications = [];

  for (const candidate of registry.candidates) {
    const target = candidate.target;
    const control = target.controlRecord;
    assert.ok(control);
    if (target.kind === "article") {
      assert.ok(target.canonicalPath);
      const record = materializeKnowledgeCmsArticleMigrationRecord(
        target,
        ACTOR.id,
        NOW.toISOString(),
      );
      records.push(record);
      const audit = currentAudit(
        target,
        articleVerification.fingerprintKnowledgeCmsArticleMigrationRecord(
          record,
        ),
      );
      const documentId =
        articleVerification.getKnowledgeCmsArticleMigrationAuditDocumentId(
          record.id,
        );
      articleAuditDocuments.push({ id: documentId, data: audit });
      articleVerifications.push({
        recordId: record.id,
        status: "available" as const,
        result:
          articleVerification.buildKnowledgeCmsArticleMigrationPostCreateVerification({
            auditDocumentId: documentId,
            auditData: audit,
            recordData: record,
            slugLockData: {
              kind: record.kind,
              recordId: record.id,
              slug: record.slug,
              updatedAt: record.audit.updatedAt,
            },
            canonicalLockData: {
              canonicalPath: target.canonicalPath,
              kind: record.kind,
              recordId: record.id,
              updatedAt: record.audit.updatedAt,
            },
            searchData: undefined,
            observedAt: NOW,
          }),
      });
      continue;
    }

    const supportingControl = target.controlRecord;
    assert.ok(supportingControl);
    const record = materializeKnowledgeCmsSupportingMigrationRecord(
      supportingControl,
      ACTOR.id,
      NOW.toISOString(),
    );
    records.push(record);
    const writeCount = record.discoverability.canonicalPath ? 4 : 3;
    const audit = {
      event: "migration_create_private_supporting_draft",
      actorId: ACTOR.id,
      kind: record.kind,
      recordId: record.id,
      revision: 1,
      status: "draft",
      slug: record.slug,
      occurredAt: NOW.toISOString(),
      migrationControlId: supportingControl.controlId,
      migrationControlFingerprint: supportingControl.fingerprint.value,
      migrationExecutionVersion: 1,
      migrationWriteCount: writeCount,
      migrationRecordFingerprint:
        fingerprintKnowledgeCmsSupportingMigrationRecord(record),
      ...(record.discoverability.canonicalPath
        ? { canonicalPath: record.discoverability.canonicalPath }
        : {}),
      publicSource: "existing_static_experience",
    };
    const documentId =
      supportingVerification.getKnowledgeCmsSupportingMigrationAuditDocumentId(
        record.kind,
        record.id,
      );
    supportingAuditDocuments.push({ id: documentId, data: audit });
    supportingVerifications.push({
      kind: record.kind,
      recordId: record.id,
      status: "available" as const,
      result:
        supportingVerification.buildKnowledgeCmsSupportingMigrationPostCreateVerification({
          kind: record.kind,
          auditDocumentId: documentId,
          auditData: audit,
          recordData: record,
          slugLockData: {
            kind: record.kind,
            recordId: record.id,
            slug: record.slug,
            updatedAt: record.audit.updatedAt,
          },
          ...(record.discoverability.canonicalPath
            ? {
                canonicalLockData: {
                  canonicalPath: record.discoverability.canonicalPath,
                  kind: record.kind,
                  recordId: record.id,
                  updatedAt: record.audit.updatedAt,
                },
              }
            : {}),
          searchData: undefined,
          observedAt: NOW,
        }),
    });
  }

  const preview = buildKnowledgeCmsMigrationPreview({
    asOf: NOW,
    rendererMode: "static",
    existingRecords: records,
  });
  return {
    records,
    workspace: {
      preview,
      articleMaterializationDryRun:
        buildKnowledgeCmsArticleMaterializationDryRun({
          preview,
          existingRecords: records,
          actor: ACTOR,
          now: NOW,
        }),
      executionHistory:
        articleVerification.buildKnowledgeCmsArticleMigrationExecutionHistory(
          articleAuditDocuments,
        ),
      supportingExecutionHistory:
        supportingVerification.buildKnowledgeCmsSupportingMigrationExecutionHistory(
          supportingAuditDocuments,
        ),
    },
    articleVerifications,
    supportingVerifications,
  };
}

function listTypeScriptFiles(directory: string): string[] {
  return readdirSync(directory).flatMap((entry) => {
    const path = join(directory, entry);
    return statSync(path).isDirectory()
      ? listTypeScriptFiles(path)
      : /\.(ts|tsx)$/.test(path)
        ? [path]
        : [];
  });
}

test("role readiness paginates Auth users and proves review and publishing coverage without identities", async () => {
  const snapshot = await completeRoleDirectory();

  assert.equal(snapshot.status, "complete");
  assert.equal(snapshot.pagesRead, 2);
  assert.equal(snapshot.accountsScanned, 3);
  assert.equal(snapshot.activeRoleAccounts, 3);
  assert.equal(snapshot.roleCounts.author, 1);
  assert.equal(snapshot.roleCounts.reviewer, 1);
  assert.equal(snapshot.roleCounts.publisher, 1);
  assert.equal(snapshot.capabilities.verifiedReviewerAccounts, 1);
  assert.equal(snapshot.capabilities.reviewerPublisherCoverageReady, true);
  assert.equal(snapshot.writeCount, 0);
  assert.equal("users" in snapshot, false);
  assert.equal(Object.isFrozen(snapshot), true);
});

test("one verified account can satisfy authoring, review, and publishing coverage", async () => {
  const [readiness] = await loadReadinessModules();
  const snapshot = await readiness.scanKnowledgeCmsRoleDirectory(
    {
      listUsers: async () => ({
        users: [
          {
            uid: "devon-google-account",
            emailVerified: true,
            disabled: false,
            customClaims: {
              knowledgeCmsRoles: ["admin"],
              knowledgeCmsAgentSlug: "devon-west",
            },
          },
        ],
      }),
    },
    NOW,
    reviewerVerifications,
  );

  assert.equal(snapshot.status, "complete");
  assert.equal(snapshot.capabilities.authoringAccounts, 1);
  assert.equal(snapshot.capabilities.reviewerClaimAccounts, 1);
  assert.equal(snapshot.capabilities.verifiedReviewerAccounts, 1);
  assert.equal(snapshot.capabilities.publisherAccounts, 1);
  assert.equal(snapshot.capabilities.reviewerPublisherCoverageReady, true);
});

test("role readiness fails closed on invalid, inactive, duplicate, or unavailable directory evidence", async () => {
  const [readiness] = await loadReadinessModules();
  const mixed = await readiness.scanKnowledgeCmsRoleDirectory(
    {
      listUsers: async () => ({
        users: [
          {
            uid: "invalid-role",
            emailVerified: true,
            disabled: false,
            customClaims: { knowledgeCmsRoles: ["super-admin"] },
          },
          {
            uid: "disabled-role",
            emailVerified: true,
            disabled: true,
            customClaims: { knowledgeCmsRoles: ["publisher"] },
          },
          {
            uid: "unverified-role",
            emailVerified: false,
            disabled: false,
            customClaims: { knowledgeCmsRoles: ["reviewer"] },
          },
        ],
      }),
    },
    NOW,
    reviewerVerifications,
  );
  assert.equal(mixed.status, "complete");
  assert.equal(mixed.invalidClaimAccounts, 1);
  assert.equal(mixed.disabledClaimAccounts, 1);
  assert.equal(mixed.unverifiedClaimAccounts, 1);
  assert.equal(mixed.activeRoleAccounts, 0);

  const unavailable = await readiness.scanKnowledgeCmsRoleDirectory({
    listUsers: async () => {
      throw new Error("permission denied");
    },
  }, NOW);
  assert.equal(unavailable.status, "unavailable");
  assert.equal(unavailable.failureReason, "directory_read_failed");
  assert.equal(unavailable.writeCount, 0);

  const duplicate = await readiness.scanKnowledgeCmsRoleDirectory({
    listUsers: async () => ({
      users: [roleUsers()[0]!, roleUsers()[0]!],
    }),
  }, NOW);
  assert.equal(duplicate.status, "unavailable");
  assert.equal(duplicate.failureReason, "duplicate_user");
});

test("all absent article targets produce a fingerprinted ready report when private prerequisites are proven", async () => {
  const [readiness] = await loadReadinessModules();
  const roleDirectory = await completeRoleDirectory();
  const report = readiness.buildKnowledgeCmsOperationalReadinessReport({
    actor: ACTOR,
    observedAt: NOW,
    configuration: configuration(true),
    roleDirectory,
    workspaceEvidence: {
      status: "available",
      workspace: await emptyWorkspace(),
      articleVerifications: [],
      supportingVerifications: [],
    },
  });

  assert.equal(report.overall, "ready_for_guarded_private_operations");
  assert.equal(report.capabilities.privateWorkspace, "ready");
  assert.equal(report.capabilities.editorialWorkflow, "ready");
  assert.equal(report.capabilities.singleRecordArticleMigration, "ready");
  assert.equal(report.capabilities.singleRecordSupportingMigration, "ready");
  assert.equal(report.capabilities.allRecordsMigration, "ready");
  assert.equal(report.capabilities.privateShadow, "disabled");
  assert.equal(report.capabilities.publicCutover, "prohibited");
  assert.equal(report.migration.targets.total, 45);
  assert.equal(report.migration.targets.preparedAbsent, 45);
  assert.equal(report.migration.targets.blocked, 0);
  assert.equal(report.migration.completion.status, "ready_for_one_record_execution");
  assert.equal(report.migration.completion.steps.length, 45);
  assert.equal(report.migration.completion.nextStep, 1);
  assert.deepEqual(
    [...new Set(report.migration.completion.steps.map((step) => step.kind))],
    ["topic", "faq", "article"],
  );
  assert.equal(report.migration.controls.verified, 45);
  assert.equal(report.migration.evidence.publicRepresentationBlockers, 22);
  assert.equal(report.readBoundary.firestoreInventoryCollectionReads, 3);
  assert.equal(report.readBoundary.firestoreHistoryCollectionReads, 2);
  assert.equal(report.readBoundary.writeCount, 0);
  assert.equal(report.publicSafety.publicCutoverEligible, false);
  assert.match(report.fingerprint.value, /^[a-f0-9]{64}$/);
  assert.deepEqual(
    readiness.validateKnowledgeCmsOperationalReadinessReport(report),
    [],
  );
  const tampered = structuredClone(report);
  (tampered.migration.completion as { executionAuthorized: boolean })
    .executionAuthorized = true;
  assert.match(
    readiness.validateKnowledgeCmsOperationalReadinessReport(tampered).join(" "),
    /one-record sequence/i,
  );
  assert.equal(Object.isFrozen(report), true);
});

test("all 45 verified records complete migration with both execution gates disabled", async () => {
  const [readiness] = await loadReadinessModules();
  const complete = await completeWorkspace();
  const report = readiness.buildKnowledgeCmsOperationalReadinessReport({
    actor: ACTOR,
    observedAt: NOW,
    configuration: configuration(false),
    roleDirectory: await completeRoleDirectory(),
    workspaceEvidence: {
      status: "available",
      ...complete,
    },
  });

  assert.equal(report.overall, "ready_for_guarded_private_operations");
  assert.equal(report.capabilities.singleRecordArticleMigration, "complete");
  assert.equal(report.capabilities.singleRecordSupportingMigration, "complete");
  assert.equal(report.capabilities.allRecordsMigration, "complete");
  assert.equal(report.migration.targets.total, 45);
  assert.equal(report.migration.targets.preparedAbsent, 0);
  assert.equal(report.migration.targets.verifiedPrivateDrafts, 45);
  assert.equal(report.migration.targets.blocked, 0);
  assert.equal(report.migration.history.validEvents, 45);
  assert.equal(report.migration.verifications.passed, 45);
  assert.equal(report.migration.completion.status, "complete");
  assert.equal(report.migration.completion.nextStep, null);
  assert.equal(report.migration.completion.verified, 45);
  assert.equal(
    report.migration.completion.steps.every(
      (step) => step.action === "verify_only" && step.expectedAtomicWrites === 0,
    ),
    true,
  );
  assert.equal(report.readBoundary.verificationTransactions, 45);
  assert.equal(report.readBoundary.writeCount, 0);
});

test("advanced legacy records remain valid when current evidence replaces obsolete creation controls", async () => {
  const [readiness] = await loadReadinessModules();
  const complete = structuredClone(await completeWorkspace());
  const articleId = complete.articleVerifications[0].recordId;
  const supportingIds = new Set(
    complete.supportingVerifications.slice(0, 6).map((item) => item.recordId),
  );

  const articleHistory = complete.workspace.executionHistory.entries.find(
    (entry) => entry.recordId === articleId,
  )!;
  articleHistory.control.validation = "mismatch";
  const articleReceipt = complete.workspace.articleMaterializationDryRun.receipts.find(
    (receipt) => receipt.target.id === articleId,
  )!;
  articleReceipt.control.validation = "blocked";
  const supportingHistory = complete.workspace.supportingExecutionHistory!.entries
    .filter((entry) => supportingIds.has(entry.recordId));
  for (const entry of supportingHistory) entry.controlValidation = "mismatch";
  const articleVerification = complete.articleVerifications[0].result!;
  articleVerification.status = "failed";
  articleVerification.currentRevision = 5;
  for (const check of articleVerification.checks) {
    if (["deterministic_control", "record_fingerprint"].includes(check.code)) {
      check.status = "failed";
    }
  }
  for (const verification of complete.supportingVerifications.slice(0, 6)) {
    verification.result!.status = "record_advanced";
    verification.result!.currentRevision = 3;
  }
  for (const candidate of complete.workspace.preview.candidates) {
    const candidateKey = `${candidate.target.kind}:${candidate.target.id}`;
    if (candidateKey === `article:${articleId}` || supportingIds.has(candidate.target.id)) {
      candidate.issues.push({
        code: "existing_content_conflict",
        severity: "blocker",
        message: "Legacy content predates the current deterministic control.",
      });
      if (supportingIds.has(candidate.target.id)) candidate.state = "blocked";
    }
  }

  const report = readiness.buildKnowledgeCmsOperationalReadinessReport({
    actor: ACTOR,
    observedAt: NOW,
    configuration: configuration(false),
    roleDirectory: await completeRoleDirectory(),
    workspaceEvidence: { status: "available", ...complete },
  });

  assert.equal(report.migration.targets.blocked, 0);
  assert.equal(report.migration.targets.verifiedAdvancedRecords, 7);
  assert.equal(report.migration.targets.verifiedPrivateDrafts, 38);
  assert.equal(report.migration.completion.status, "complete");
  assert.equal(report.migration.history.validEvents, 45);
  assert.equal(report.migration.verifications.passed, 45);
  assert.equal(report.migration.verifications.failed, 0);
  assert.match(
    report.migration.targetEvidence
      .filter((target) => target.status === "verified_advanced_record")
      .map((target) => target.detail)
      .join(" "),
    /predates the current deterministic creation control/i,
  );
});

test("legacy compatibility rejects any additional current-record verification failure", async () => {
  const [readiness] = await loadReadinessModules();
  const complete = structuredClone(await completeWorkspace());
  const articleId = complete.articleVerifications[0].recordId;
  const articleHistory = complete.workspace.executionHistory.entries.find(
    (entry) => entry.recordId === articleId,
  )!;
  articleHistory.control.validation = "mismatch";
  const articleReceipt = complete.workspace.articleMaterializationDryRun.receipts.find(
    (receipt) => receipt.target.id === articleId,
  )!;
  articleReceipt.control.validation = "blocked";
  const verification = complete.articleVerifications[0].result!;
  verification.status = "failed";
  verification.currentRevision = 5;
  for (const check of verification.checks) {
    if (
      ["deterministic_control", "record_fingerprint", "canonical_lock"].includes(
        check.code,
      )
    ) {
      check.status = "failed";
    }
  }

  const report = readiness.buildKnowledgeCmsOperationalReadinessReport({
    actor: ACTOR,
    observedAt: NOW,
    configuration: configuration(false),
    roleDirectory: await completeRoleDirectory(),
    workspaceEvidence: { status: "available", ...complete },
  });

  assert.equal(report.migration.targets.blocked, 1);
  assert.equal(report.migration.verifications.failed, 1);
  assert.equal(report.migration.completion.status, "blocked");
});

test("advanced editorial revisions remain valid with matching creation controls", async () => {
  const [readiness] = await loadReadinessModules();
  const complete = structuredClone(await completeWorkspace());
  const articleId = complete.articleVerifications[0].recordId;
  const supportingIds = new Set(
    complete.supportingVerifications.slice(0, 6).map((item) => item.recordId),
  );

  complete.articleVerifications[0].result!.status = "record_advanced";
  for (const verification of complete.supportingVerifications.slice(0, 6)) {
    verification.result!.status = "record_advanced";
  }
  for (const candidate of complete.workspace.preview.candidates) {
    const candidateKey = `${candidate.target.kind}:${candidate.target.id}`;
    if (candidateKey === `article:${articleId}` || supportingIds.has(candidate.target.id)) {
      candidate.issues.push({
        code: "existing_content_conflict",
        severity: "blocker",
        message: "The current editorial revision differs from the original migration source.",
      });
    }
  }

  const report = readiness.buildKnowledgeCmsOperationalReadinessReport({
    actor: ACTOR,
    observedAt: NOW,
    configuration: configuration(false),
    roleDirectory: await completeRoleDirectory(),
    workspaceEvidence: { status: "available", ...complete },
  });

  assert.equal(report.migration.targets.blocked, 0);
  assert.equal(report.migration.targets.verifiedAdvancedRecords, 7);
  assert.equal(report.migration.completion.status, "complete");
  assert.equal(report.migration.evidence.sourceOrRouteBlockers, 0);
  assert.match(
    report.migration.targetEvidence
      .filter((target) => target.status === "verified_advanced_record")
      .map((target) => target.detail)
      .join(" "),
    /retains valid creation evidence/i,
  );
});

test("complete 45-record readiness and all-22 shadow parity produce only a guarded approval preview", async () => {
  mockServerOnlyModule();
  const [readiness] = await loadReadinessModules();
  const native = await import("../lib/knowledgeCmsNativeRepresentation");
  const shadow = await import("../lib/knowledgeCmsShadowRenderer");
  const cutover = await import("../lib/knowledgeCmsPublicCutover");
  const complete = await completeWorkspace();
  const report = readiness.buildKnowledgeCmsOperationalReadinessReport({
    actor: ACTOR,
    observedAt: NOW,
    configuration: {
      ...configuration(false),
      renderer: resolveKnowledgeCmsPublicRendererMode("shadow"),
    },
    roleDirectory: await completeRoleDirectory(),
    workspaceEvidence: {
      status: "available",
      workspace: complete.workspace,
      articleVerifications: complete.articleVerifications,
      supportingVerifications: complete.supportingVerifications,
    },
  });
  const articles = complete.records.flatMap((record) =>
    record.kind === "article"
      ? [
          {
            ...record,
            // The revision under review contains editorial copy, not the migration draft.
            body: `## ${record.title}\n\n${record.summary}\n\nBefore your appointment, list your questions and gather any letters you received about changes to your coverage.`,
            status: "published" as const,
            review: {
              reviewerAgentSlug: "lynn-wold",
              reviewerVerificationId: "readiness-lynn-wold",
              reviewedBy: "readiness-reviewer",
              reviewedAt: "2026-07-30T20:00:00.000Z",
              reviewDueAt: "2027-01-26",
            },
            publication: {
              publishedAt: "2026-07-30T21:00:00.000Z",
              publishedBy: ACTOR.id,
            },
            audit: {
              ...record.audit,
              revision: 4,
              createdAt: "2026-07-30T19:00:00.000Z",
              updatedAt: "2026-07-30T21:00:00.000Z",
              updatedBy: ACTOR.id,
            },
          },
        ]
      : [],
  );
  const artifacts = articles.map((article) => {
    const entryId = article.id.replace(/^resource-entry--/, "");
    const control =
      native.getKnowledgeCmsNativeRepresentationControl(entryId);
    assert.ok(control);
    return native.buildKnowledgeCmsNativeRepresentationArtifact({
      control,
      article,
      actorId: ACTOR.id,
      createdAt: NOW.toISOString(),
    });
  });
  const shadowPreview = shadow.buildKnowledgeCmsShadowPreview(
    articles,
    artifacts.map((artifact) => ({ id: artifact.id, data: artifact })),
    { asOf: NOW, rendererMode: "shadow" },
  );
  assert.equal(
    shadowPreview.betaParityApproval.status,
    "verified",
    JSON.stringify(
      shadowPreview.results
        .filter((result) => result.status !== "parity_passed")
        .map((result) => ({
          entryId: result.entryId,
          status: result.status,
          errors: result.errors,
        })),
    ),
  );
  const preview = cutover.buildKnowledgeCmsPublicCutoverPreview({
    actor: { id: "readiness-admin", roles: ["admin"] },
    readiness: report,
    shadow: shadowPreview,
    observedAt: NOW,
  });

  assert.equal(
    preview.eligibility,
    "ready_for_admin_approval",
    JSON.stringify(preview.checks),
  );
  assert.equal(preview.approvalControl.evidence.recordsVerified, 45);
  assert.equal(preview.approvalControl.evidence.routesVerified, 22);
  assert.equal(preview.mutationBoundary.writeCount, 0);
  assert.equal(preview.activation.deploymentStarted, false);
  assert.equal(preview.activation.trafficMoved, false);
  assert.deepEqual(
    cutover.validateKnowledgeCmsPublicCutoverPreview(preview),
    [],
  );
});

test("supporting gate, history availability, and duplicate events fail closed", async () => {
  const [readiness] = await loadReadinessModules();
  const workspace = await emptyWorkspace();
  const roleDirectory = await completeRoleDirectory();
  const disabledSupporting = readiness.buildKnowledgeCmsOperationalReadinessReport({
    actor: ACTOR,
    observedAt: NOW,
    configuration: {
      ...configuration(true),
      supportingMigrationExecutionGate: "disabled",
    },
    roleDirectory,
    workspaceEvidence: {
      status: "available",
      workspace,
      articleVerifications: [],
      supportingVerifications: [],
    },
  });
  assert.equal(
    disabledSupporting.capabilities.singleRecordArticleMigration,
    "ready",
  );
  assert.equal(
    disabledSupporting.capabilities.singleRecordSupportingMigration,
    "blocked",
  );
  assert.equal(disabledSupporting.overall, "blocked");

  const missingHistory = readiness.buildKnowledgeCmsOperationalReadinessReport({
    actor: ACTOR,
    observedAt: NOW,
    configuration: configuration(true),
    roleDirectory,
    workspaceEvidence: {
      status: "available",
      workspace: { ...workspace, supportingExecutionHistory: undefined },
      articleVerifications: [],
      supportingVerifications: [],
    },
  });
  assert.equal(missingHistory.migration.evidence.ready, false);
  assert.equal(missingHistory.migration.completion.status, "blocked");

  const complete = await completeWorkspace();
  const supportingHistory = complete.workspace.supportingExecutionHistory;
  assert.ok(supportingHistory && supportingHistory.entries[0]);
  const duplicate = readiness.buildKnowledgeCmsOperationalReadinessReport({
    actor: ACTOR,
    observedAt: NOW,
    configuration: configuration(false),
    roleDirectory,
    workspaceEvidence: {
      status: "available",
      workspace: {
        ...complete.workspace,
        supportingExecutionHistory: {
          ...supportingHistory,
          summary: {
            ...supportingHistory.summary,
            eventsObserved: supportingHistory.summary.eventsObserved + 1,
            validEvents: supportingHistory.summary.validEvents + 1,
          },
          entries: [
            ...supportingHistory.entries,
            supportingHistory.entries[0],
          ],
        },
      },
      articleVerifications: complete.articleVerifications,
      supportingVerifications: [
        ...complete.supportingVerifications,
        complete.supportingVerifications[0],
      ],
    },
  });
  assert.equal(duplicate.migration.history.duplicateRecordEvents, 1);
  assert.equal(duplicate.migration.verifications.duplicateRecordReads, 1);
  assert.equal(duplicate.migration.targets.blocked, 1);
  assert.equal(duplicate.migration.completion.status, "blocked");
  assert.equal(duplicate.overall, "blocked");
});

test("a disabled execution gate blocks only incomplete article migration capability", async () => {
  const [readiness] = await loadReadinessModules();
  const report = readiness.buildKnowledgeCmsOperationalReadinessReport({
    actor: ACTOR,
    observedAt: NOW,
    configuration: configuration(false),
    roleDirectory: await completeRoleDirectory(),
    workspaceEvidence: {
      status: "available",
      workspace: await emptyWorkspace(),
      articleVerifications: [],
      supportingVerifications: [],
    },
  });

  assert.equal(report.capabilities.privateWorkspace, "ready");
  assert.equal(report.capabilities.editorialWorkflow, "ready");
  assert.equal(report.capabilities.singleRecordArticleMigration, "blocked");
  assert.equal(report.overall, "blocked");
  assert.equal(
    report.checks.find((item) => item.code === "article_execution_gate")?.status,
    "blocked",
  );
  assert.equal(report.publicSafety.publicCutoverEligible, false);
});

test("a present migration target is ready only with one current passing five-artifact receipt", async () => {
  const [readiness] = await loadReadinessModules();
  const created = await workspaceWithCreatedTarget();
  const good = readiness.buildKnowledgeCmsOperationalReadinessReport({
    actor: ACTOR,
    observedAt: NOW,
    configuration: configuration(true),
    roleDirectory: await completeRoleDirectory(),
    workspaceEvidence: {
      status: "available",
      workspace: created.workspace,
      articleVerifications: [
        {
          recordId: created.target.id,
          status: "available",
          result: created.verification,
        },
      ],
      supportingVerifications: [],
    },
  });
  assert.equal(good.migration.targets.verifiedPrivateDrafts, 1);
  assert.equal(good.migration.targets.preparedAbsent, 44);
  assert.equal(good.migration.targets.blocked, 0);
  assert.equal(good.readBoundary.verificationTransactions, 1);
  assert.equal(good.readBoundary.verifiedArtifactReads, 5);

  const badCreated = await workspaceWithCreatedTarget({ unexpected: true });
  assert.equal(badCreated.verification.status, "failed");
  const bad = readiness.buildKnowledgeCmsOperationalReadinessReport({
    actor: ACTOR,
    observedAt: NOW,
    configuration: configuration(true),
    roleDirectory: await completeRoleDirectory(),
    workspaceEvidence: {
      status: "available",
      workspace: badCreated.workspace,
      articleVerifications: [
        {
          recordId: badCreated.target.id,
          status: "available",
          result: badCreated.verification,
        },
      ],
      supportingVerifications: [],
    },
  });
  assert.equal(bad.migration.targets.blocked, 1);
  assert.equal(bad.migration.verifications.failed, 1);
  assert.equal(bad.migration.evidence.ready, false);
  assert.equal(bad.overall, "blocked");
});

test("readiness authorization is enforced before Auth or Firestore reads", async () => {
  const [, readinessDal, verification, supportingVerification] =
    await loadReadinessModules();
  let reads = 0;
  await assert.rejects(
    readinessDal.readKnowledgeCmsOperationalReadiness({
      actor: { id: "readiness-editor", roles: ["editor"] },
      repository: {
        list: async () => {
          reads += 1;
          return [];
        },
        listArticleMigrationExecutions: async () => {
          reads += 1;
          return verification.buildKnowledgeCmsArticleMigrationExecutionHistory([]);
        },
        verifyArticleMigrationExecution: async () => {
          reads += 1;
          return undefined;
        },
        listSupportingMigrationExecutions: async () => {
          reads += 1;
          return supportingVerification.buildKnowledgeCmsSupportingMigrationExecutionHistory([]);
        },
        verifySupportingMigrationExecution: async () => {
          reads += 1;
          return undefined;
        },
      },
      roleDirectoryProvider: {
        listUsers: async () => {
          reads += 1;
          return { users: [] };
        },
      },
      configuration: configuration(true),
      now: NOW,
    }),
    /preview_migration.*role_required/i,
  );
  assert.equal(reads, 0);
});

test("readiness data access reads both history streams and performs no verification when both are empty", async () => {
  const [, readinessDal, articleVerification, supportingVerification] =
    await loadReadinessModules();
  const inventoryKinds: string[] = [];
  let articleHistoryReads = 0;
  let supportingHistoryReads = 0;
  let verificationReads = 0;
  const report = await readinessDal.readKnowledgeCmsOperationalReadiness({
    actor: ACTOR,
    repository: {
      list: async (query) => {
        inventoryKinds.push(query.kind);
        return [];
      },
      listArticleMigrationExecutions: async () => {
        articleHistoryReads += 1;
        return articleVerification.buildKnowledgeCmsArticleMigrationExecutionHistory([]);
      },
      listSupportingMigrationExecutions: async () => {
        supportingHistoryReads += 1;
        return supportingVerification.buildKnowledgeCmsSupportingMigrationExecutionHistory([]);
      },
      verifyArticleMigrationExecution: async () => {
        verificationReads += 1;
        return undefined;
      },
      verifySupportingMigrationExecution: async () => {
        verificationReads += 1;
        return undefined;
      },
    },
    roleDirectoryProvider: {
      listUsers: async () => ({ users: roleUsers() }),
    },
    configuration: configuration(true),
    now: NOW,
  });

  assert.deepEqual(inventoryKinds.sort(), ["article", "faq", "topic"]);
  assert.equal(articleHistoryReads, 1);
  assert.equal(supportingHistoryReads, 1);
  assert.equal(verificationReads, 0);
  assert.equal(report.readBoundary.firestoreInventoryCollectionReads, 3);
  assert.equal(report.readBoundary.firestoreHistoryCollectionReads, 2);
  assert.equal(report.readBoundary.verificationTransactions, 0);
  assert.equal(report.readBoundary.writeCount, 0);
});

test("readiness remains an authenticated private zero-write boundary", () => {
  const moduleSource = readFileSync(
    join(root, "lib/knowledgeCmsOperationalReadiness.ts"),
    "utf8",
  );
  const dataAccess = readFileSync(
    join(root, "lib/knowledgeCmsOperationalReadinessDal.ts"),
    "utf8",
  );
  const page = readFileSync(
    join(root, "app/admin/knowledge/readiness/page.tsx"),
    "utf8",
  );

  assert.match(moduleSource, /^import "server-only";/);
  assert.match(dataAccess, /^import "server-only";/);
  assert.match(dataAccess, /requireKnowledgeCmsActor/);
  assert.match(dataAccess, /assertKnowledgeCmsActionAllowed/);
  assert.match(dataAccess, /process\.env\.NEXT_PUBLIC_FIREBASE_API_KEY/);
  assert.match(dataAccess, /process\.env\.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN/);
  assert.match(dataAccess, /process\.env\.NEXT_PUBLIC_FIREBASE_PROJECT_ID/);
  assert.doesNotMatch(dataAccess, /env\("NEXT_PUBLIC_FIREBASE_/);
  assert.match(moduleSource, /listUsers/);
  assert.match(dataAccess, /verifyArticleMigrationExecution/);
  assert.match(dataAccess, /verifySupportingMigrationExecution/);
  assert.match(dataAccess, /KNOWLEDGE_CMS_SUPPORTING_MIGRATION_EXECUTION_ENABLED_ENV/);
  assert.doesNotMatch(dataAccess, /createArticleMigrationDraft/);
  assert.doesNotMatch(dataAccess, /createSupportingMigrationDraft/);
  assert.doesNotMatch(dataAccess, /\.save\s*\(|\.set\s*\(|\.delete\s*\(|runTransaction/);
  assert.match(page, /getCurrentKnowledgeCmsActor/);
  assert.match(page, /isKnowledgeCmsEnabled/);
  assert.match(page, /notFound/);
  assert.doesNotMatch(page, /["']use client["']/);

  const publicSources = [
    ...listTypeScriptFiles(join(root, "app")),
    ...listTypeScriptFiles(join(root, "components")),
  ].filter(
    (sourceFile) =>
      !relative(root, sourceFile).startsWith(`${join("app", "admin")}/`),
  );
  for (const sourceFile of publicSources) {
    assert.doesNotMatch(
      readFileSync(sourceFile, "utf8"),
      /knowledgeCmsOperationalReadiness/,
      `${relative(root, sourceFile)} must not import operational readiness`,
    );
  }
});

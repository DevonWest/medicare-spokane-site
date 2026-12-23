# Knowledge CMS AI Content & SEO Copilot

## Purpose

The copilot preserves the speed of managing content with an AI collaborator
while the CMS preserves ownership, sources, revisions, review evidence, and
publishing authority. It is an admin-only private workspace at
`/admin/knowledge/copilot`.

This first release provides one end-to-end system:

- deterministic checks of public HTML, canonicals, robots, sitemap, health,
  CMS completeness, source freshness, and editorial-review currency; the crawl
  also includes registered public pages that intentionally live outside the
  CMS, such as time-sensitive Spokane market updates;
- two stable 28-day Search Console page/query periods, ending three days ago,
  for CTR, position, and striking-distance opportunities; impression-only
  declines additionally require click history, top-30 visibility in either
  period, or at least 500 prior impressions so low-volume ranking noise is not
  promoted into AI work;
- OpenAI web research and strict JSON-schema responses for site strategy,
  complete new article drafts, and improvements to an existing article;
- a stored proposal with sources and a before-apply preview;
- private history for recent scans and actor-owned AI proposals;
- complete working-revision proposals for published articles without
  unpublishing or mutating the published CMS record;
- one separately confirmed promotion that preserves the exact published CMS
  revision as an immutable snapshot and opens the proposal as a private draft;
- follow-up refinement that carries the prior proposal into a new, separately
  stored AI run;
- per-run token and web-search usage evidence plus enforced output and request
  timeout ceilings;
- one explicit confirmation that can only create or update a private draft;
  and
- a secret-protected endpoint for recurring scans.

No AI action can submit for review, approve, publish, enable indexing, alter a
public route, access leads, or process CRM data. Do not enter client names,
health details, prescriptions, contact details, or other sensitive personal
information in the copilot prompt.

## Provider decision

OpenAI is the primary provider because this workflow depends on structured
Responses API output, web search, and the same conversational drafting model
used during site development. `KnowledgeCmsAiProvider` is an internal adapter,
so a Vertex implementation can be added later without changing CMS records,
the review UI, or the draft-application boundary.

The API call uses `store: false` and a one-way hashed safety identifier. OpenAI
states that API data is not used to train models by default; review the current
[OpenAI API data controls](https://developers.openai.com/api/docs/guides/your-data)
before activation. The implementation uses the
[Responses API](https://developers.openai.com/api/docs/guides/migrate-to-responses),
[structured outputs](https://developers.openai.com/api/docs/guides/structured-outputs),
and [web search](https://developers.openai.com/api/docs/guides/tools-web-search).

Routine work defaults to `gpt-5.6-terra`; an administrator can select deeper
research, which defaults to `gpt-5.6-sol`. Both model IDs are runtime variables
so a model change does not require a code change.

## Evidence and safety boundaries

Strategy research may inspect competitor search results to identify intent and
content gaps. It cannot produce an applyable draft. Medicare article drafts
restrict web search and stored factual sources to:

- Medicare.gov and CMS.gov;
- SSA.gov, Healthcare.gov, and HHS.gov;
- Washington HCA and Office of the Insurance Commissioner; and
- MedicareInSpokane.com first-party pages.

Every AI result is untrusted editorial input. The server reparses it, enforces
field limits, HTTPS sources, source review dates, slugs, canonical paths, and
the task-specific draft rule. Applying a proposal uses the normal CMS workflow
and expected revision. A changed or non-draft target fails closed.

Published articles are intentionally different. Generating and refining a
proposal performs no CMS mutation. A separate confirmation may then start one
private working revision only while the effective public renderer is static.
That transaction verifies the exact published revision, preserves its full CMS
record in `knowledge_cms_article_revision_snapshots`, removes the private search
projection, blocks indexing, keeps the slug and canonical path unchanged, and
opens the proposal as a normal draft. The verified static website page remains
unchanged. The draft must still be submitted, reviewed, approved, and published
through the existing governed workflow. Stale proposals, route changes, an
existing working revision, or active CMS public routing fail closed.

OpenAI responses have explicit output ceilings (16,000 routine and 24,000 deep
tokens by default), one SDK retry, and a three-minute request timeout. Each saved
run records input, cached-input, output, reasoning, and total tokens plus the
number of web-search calls. It stores no API key, provider response ID, actor
identity in the transmitted editorial context, or raw provider envelope.
Follow-up refinements preserve the earlier proposal as evidence and create a new
run rather than rewriting history.

Continuous execution runs only the deterministic/Search Console scan. It does
not spend AI tokens or silently generate content. An administrator chooses when
to ask the AI to turn current evidence into a strategy or draft.

## Activation order

Search Console evidence defaults to enabled for this repository now that the
production runtime account has Restricted property access; an explicit repository
value of `false` remains the kill switch for that read-only integration. AI still
defaults to `false`. Continuous scanning defaults to `true`; the weekly workflow
uses GitHub OIDC to call the protected endpoint with
a short-lived, audience-bound ID token. `KNOWLEDGE_CMS_CONTINUOUS_SEO_KILL_SWITCH=true` remains the
emergency stop for recurring execution. The manual deterministic scanner follows
the private CMS gate when its own repository variable is unset. Recurring execution
still fails closed until an administrator records current live activation evidence.

1. For an initial environment, keep AI disabled and set the continuous-SEO
   kill switch while confirming public `/api/deployment-health` plus the existing
   CMS still work. Cloud Run keeps using `/healthz` internally for container probes.
2. The manual deterministic scanner follows the private CMS gate when
   `KNOWLEDGE_CMS_SEO_ENABLED` is unset. Deploy beta, run one manual scan, and
   inspect the technical/CMS findings. Set the variable explicitly to `false`
   at any time to retain the kill switch.
3. Enable `searchconsole.googleapis.com` once in the Cloud Run project with
   a project owner or Service Usage administrator, then grant the runtime service
   account Restricted property access. Ordinary deployments deliberately do not
   require API-administration permission. This repository then deploys
   `KNOWLEDGE_CMS_SEARCH_CONSOLE_ENABLED=true` by default. In the copilot, run
   **Verify live connections**; it performs one read-only, one-row analytics query
   and must report Search Console as verified.
4. Put the OpenAI key in Secret Manager, configure the repository secret-name
   variable, and set `KNOWLEDGE_CMS_AI_ENABLED=true`. Run **Verify live
   connections** again; it retrieves metadata for both configured models
   without sending a prompt or making a generation request. Then test site
   strategy on beta and one new private draft before applying anything.
5. Deploy with continuous SEO enabled. The checked-in weekly workflow requests
   a short-lived GitHub OIDC token for the production repository and `main`, then
   calls the protected production endpoint.
   Immediately rerun **Verify live connections** so current evidence binds the
   scheduler identity and exact deployment configuration before the first
   scheduled call.
6. Repeat the checks on production. The public renderer and cutover gates are
   independent and remain unchanged.

The copilot page separates configuration readiness from live verification. The
live result records only sanitized states, environment, origin, and timestamps;
it omits secret values, service-account IDs, actor IDs, tokens, and the internal
configuration fingerprint. Search Console is checked with read-only analytics,
and OpenAI access is checked with model metadata only. Evidence is bound to the
exact environment/configuration and expires after 35 days.

Every Cloud Run revision uses `/healthz` for startup and liveness probes. The
deploy workflow installs the latest SDK available through the maintained Google
action and verifies both supported probe flags before building an image, so an
incompatible runner cannot fail only after the image has been pushed.
For a traffic-serving deployment, the workflow first verifies the target
custom-domain CNAME, smoke-tests the exact container image, creates a uniquely named no-traffic revision, and waits for
that exact revision to report ready. It then assigns 100% of traffic to the
revision by name, explicitly reconciles public-site ingress, the default URL,
and the disabled Invoker IAM check, and validates the authoritative service state reports that
single revision at exactly 100%. If the service configuration exposes its
default `run.app` origin publicly, the workflow also verifies the exact commit
there through `/api/deployment-health`. Restricted-ingress or disabled default
endpoints remain protected and are recorded as an intentional skip rather than
weakened for CI. The public
beta or production domain is always required to report the exact commit,
deployment environment, and a valid renderer configuration. This keeps a green
build, image push, stale `LATEST` alias, healthy but unpromoted revision,
protected direct endpoint, or missing custom domain from being mistaken for a
successful public rollout.

## GitHub and Cloud Run configuration

Repository variables:

| Name | Example |
|---|---|
| `KNOWLEDGE_CMS_SEO_ENABLED` | `true` |
| `KNOWLEDGE_CMS_SEARCH_CONSOLE_ENABLED` | `true` |
| `SEARCH_CONSOLE_SITE_URL` | `sc-domain:medicareinspokane.com` |
| `KNOWLEDGE_CMS_AI_ENABLED` | `true` |
| `KNOWLEDGE_CMS_AI_MODEL` | `gpt-5.6-terra` |
| `KNOWLEDGE_CMS_AI_DEEP_MODEL` | `gpt-5.6-sol` |
| `KNOWLEDGE_CMS_AI_MAX_OUTPUT_TOKENS` | `16000` |
| `KNOWLEDGE_CMS_AI_DEEP_MAX_OUTPUT_TOKENS` | `24000` |
| `KNOWLEDGE_CMS_AI_TIMEOUT_MS` | `180000` |
| `OPENAI_API_KEY_SECRET` | `knowledge-cms-openai-api-key` |
| `KNOWLEDGE_CMS_CONTINUOUS_SEO_ENABLED` | `true` (derived runtime gate) |
| `KNOWLEDGE_CMS_CONTINUOUS_SEO_KILL_SWITCH` | `false` |

`OPENAI_API_KEY_SECRET` is a Secret Manager secret name, not a secret value.
The deploy workflow attaches its latest version to Cloud Run as
`OPENAI_API_KEY`; the runtime service account needs `Secret Manager Secret
Accessor` on that secret. The workflow derives
`KNOWLEDGE_CMS_SEO_SCHEDULER_REPOSITORY` from `github.repository`. Recurring SEO
does not require a repository variable and does not create, read, or bind a
scheduler secret.

Example secret creation (enter the values without committing them):

```bash
gcloud services enable secretmanager.googleapis.com

printf '%s' "$OPENAI_KEY_VALUE" | \
  gcloud secrets create knowledge-cms-openai-api-key --data-file=-

```

The weekly workflow uses GitHub's native OIDC provider to mint a short-lived
token. The endpoint accepts only the production repository, `main`, the exact
weekly workflow path, and the exact production scan URL as the token audience.

## Search Console access

Enable the API once in the same GCP project used by the Cloud Run service:

```bash
gcloud services enable searchconsole.googleapis.com \
  --project medicare-spokane-site
```

Run this as a project owner or Service Usage administrator. The ordinary
GitHub deployer intentionally does not receive `serviceusage.services.enable`;
deployments should not gain or depend on broad API-administration authority.
The CMS live-connection check remains the authoritative verification that the
API and Search Console property access are both ready.

In Search Console, open the `medicareinspokane.com` domain property, then add
the Cloud Run runtime service-account email as a user with read access. The
client uses Application Default Credentials and the read-only
`webmasters.readonly` scope; no downloaded JSON key is needed. Google documents
the [Search Analytics query](https://developers.google.com/webmaster-tools/v1/searchanalytics/query)
and [service-account authorization](https://developers.google.com/webmaster-tools/v1/how-tos/authorizing).

The first verified scan should show:

- Search Console status `available`;
- a current and previous 28-day period;
- nonnegative clicks/impressions; and
- prioritized query/page findings when thresholds are met.

Zero rows are valid for a new/low-volume property. `access_denied`,
`site_not_found`, and `quota_exceeded` remain visible as sanitized status codes
without leaking credentials.

## Recurring scan

The checked-in weekly workflow sends `POST` to:

`https://www.medicareinspokane.com/api/knowledge-cms/seo-scan`

It sends a GitHub-signed OIDC token as
`Authorization: Bearer <id-token>`. The token is short-lived, bound to that exact
URL as its audience, and must identify the configured repository, `main`, and
the checked-in weekly workflow.

The repository's `Weekly SEO evidence scan` workflow runs every Monday at 14:00
UTC (6:00 AM Pacific Standard Time / 7:00 AM Pacific Daylight Time) and can also
be dispatched manually. A weekly cadence fits Search Console's reporting delay
and avoids reacting to daily noise. Deployment refuses
continuous SEO unless Search Console is enabled. The endpoint returns 404
unless the CMS, SEO, and continuous-scan gates are all exact `true`; an invalid
identity token returns 401; missing, expired, or configuration-mismatched live evidence
returns 503 `activation_unverified`. If the configured Search Console request
fails, the evidence scan is retained but the endpoint returns 503
`search_console_unavailable` so Scheduler can alert instead of silently
degrading. Success returns only the scan ID, time, and issue counts.

### Local source checks

Manual, weekly and post-deployment scans add review prompts in the private
**Local source checks requiring review** panel. They use Spokane calendar days.
A market update comes up for review after 30 days by default, after 14 days
for the pending Washington filing and after 90 days for the wildfire archive.
Milestones in `lib/spokaneSourceReviews.ts` appear 14 days ahead and remain
visible until reviewed on or after the date. These are editorial checkpoints.
Check original notices before interpreting any enrollment right. Record a
review with no public change using `reviewedOn` in the corresponding plan.
Only change public modification dates for substantive edits.

For networks, the scan groups referenced sources by provider after 30 days
and prioritizes them after 60. Open the listed source IDs in `lib/providerNetworks.ts`.
Confirm exact products and update only verified `checkedAt` values.

Four fixed official pages are also checked for specific public text concerning
SCAN at Inland Imaging, Washington wildfires in the CMS archive, Medicare Part D
costs and Providence Supplement deadlines. The check uses HTML without
executing scripts, following redirects or sending account data. Each response
has a five-second and one-million-byte limit. Missing text and inaccessible
pages prompt manual review. A match cannot validate an entire page. Update
the relevant text checks and tests during annual or policy changes. No
external content is saved, no alert edits a page, and external availability
does not determine site health or indexing.

## Operational verification

After each environment is activated:

1. Confirm public `/api/deployment-health`, `/robots.txt`, and `/sitemap.xml`
   return 200. `/healthz` remains the internal Cloud Run probe.
2. Sign in with the admin CMS account and open **AI & SEO Copilot**.
3. Run **Verify live connections** and confirm the result is current for the
   exact environment/origin. Verify Search Console and both OpenAI models when
   their gates are enabled.
4. Run a fresh scan and verify the configured origin matches that environment.
5. Confirm beta `noindex` does not appear as a production defect.
6. Generate site strategy and confirm it has no **Apply** control.
7. Generate one article proposal; inspect its Markdown, metadata, and every
   source URL.
8. Apply it and confirm the destination record is `draft`, indexing is
   blocked, and no public route changed.
9. Select one published article and confirm generation leaves the published
   record unchanged. Review the result, explicitly start its private working
   revision, and confirm the prior published CMS record exists as an immutable
   snapshot while the current record is an indexing-blocked draft on the same
   route. Confirm the static public page is unchanged.
10. Refine another proposal once and confirm both runs remain separately available
   in AI proposal history.
11. Confirm recent manual and scheduled evidence scans appear in scan history.
12. Submit/review/publish only through the existing governed CMS workflow.

## Disable and rollback

The controls are independent and fail closed:

1. Set `KNOWLEDGE_CMS_CONTINUOUS_SEO_KILL_SWITCH=true` to deploy the recurring endpoint disabled and stop scheduled writes.
2. Set `KNOWLEDGE_CMS_AI_ENABLED=false` to remove generation/application
   authority while preserving prior proposals and drafts.
3. Set `KNOWLEDGE_CMS_SEARCH_CONSOLE_ENABLED=false` to keep deterministic
   scans without search data.
4. Set `KNOWLEDGE_CMS_SEO_ENABLED=false` to disable the workbench scanners.
5. Set the continuous-SEO kill switch and review GitHub Actions permissions if
   scheduler authorization may have been compromised.

Disabling these features does not delete scans, proposals, CMS records, audit
events, public pages, or Search Console data. It does not alter the public
renderer mode or cutover decision.

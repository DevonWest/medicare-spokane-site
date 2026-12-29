# Washington provider check

Staff pilot for the Spokane network guide and Medicare Saving Solutions quote tool. The service does not accept member details or return plan-level coverage. The web apps display it in a separate same-site tab without rendering the Next layout, analytics, quote state or lead form. No LLM or paid directory is used.

## Run on a development machine

Use Node 22 or 24. From this directory run the following commands.

```sh
npm ci --ignore-scripts
node node_modules/playwright-core/cli.js install --with-deps --only-shell chromium
npm test
npm start
```

Visit http://127.0.0.1:8080/provider-check. Local mode binds only to loopback. Do not expose this development port. The optional CHROMIUM_EXECUTABLE override is for a trusted installed Chromium. The standalone worker relies on Cloud Run IAM in the cloud. Staff authentication is enforced by each website on the server before contacting it.

## What the evidence means

- Humana uses Find Care's guest UI. Each browser is isolated. Year, network, exact query, single result, clinician, office ZIP and valid NPI are checked. If supplied, the NPI must match. A listing includes availability when shown. A stale refresh, ambiguous name, changed UI or failed session gives no verified match. Never infer a plan ID or out-of-network result.
- Kaiser uses the public FHIR directory. Require one active, visible professional with an NPI, an active individual Washington Medicare HMO role and an active office linked to that role in the entered ZIP. Collapse identical addresses. Report conflicting suites or duplicate names separately. A current listing does not establish 2027 coverage.
- Neither source changes eligibility, benefits, ranking or quote evidence. Use only names and addresses from public practice listings in the pilot. No contact identifiers or care history. The carrier and its site vendors can see the search. Check permission for repeated automated queries, consumer display and privacy before any public rollout.

## Private staging

Deploy the worker Dockerfile from this directory as its own authenticated Cloud Run service. Use a dedicated service account with no application or data roles. Keep the invoker IAM check enabled. Never allow unauthenticated invocation. Start at one request per instance, 1 vCPU, 2 GiB, 0 minimum and 2 maximum instances, with a 100 second timeout. Use request-based billing. The service caps each browser run at 75 seconds. The pilot has a concurrency bound, not a monthly spend cap.

Grant the two staging web runtime service accounts roles/run.invoker on that service only. Set PROVIDER_WORKER_ORIGIN in each staging web revision to the exact HTTPS run.app origin without a trailing slash. Supply PROVIDER_PILOT_KEY from Secret Manager, a unique random 32–128 character printable ASCII value without spaces per site. Pass NEXT_PUBLIC_PROVIDER_PILOT=true at web image build time only for pilot builds. Do not embed the key in the image. Remove the key to disable the route immediately. Default web builds leave the entry points off.

The relay requests a Google identity token for the fixed worker origin, never forwards cookies or the pilot key, and rejects changed HTML. When updating check.html update uiHash in both app/provider-check/route.ts files from sha256sum check.html. Test the worker and both relays before releasing together. Roll back all three revisions if the page digest changes.

## Verification

Offline tests exercise synthetic pages. On same-repository pull requests, `node live-check.mjs --check-search` runs both 2027 Humana searches for the public Gig Harbor example. Each must return the expected office and patient restriction or a current, explicitly empty response for the requested query, ZIP, year and network. The log identifies which outcome the carrier returned. Browser failures and mismatched results fail the check.

Before enabling the pilot, run the Provider directory pilot workflow manually on the intended revision. Manual runs use `node live-check.mjs`, which requires both networks to return the expected office and patient restriction. A completed empty search still leaves provider participation unresolved.

On December 10, 2026, the live Kaiser test panel used 20 physicians from the Spokane section of the Washington individual 2027 directory (PDF page 44). Eighteen current office addresses agreed with the printed locations. Two cases required verification due to a name collision and different suites. This deliberately selected positive sample cannot establish accuracy or full coverage. Humana guest initialization returned HTTP 502 in the development runtime after address selection. Require a live staging pass before depending on it.

## Humana production API diagnostic

Humana's [Developer Exchange](https://developers.humana.com/public-catalog) issued a key for the Provider Directory FHIR product on December 10, 2026. An authenticated InsurancePlan search in Humana's own console returned a 2027 HumanaChoice record, H7617-016-000, with Spokane in its service area and references to several networks. A lookup using Dr. Galvon's NPI as the internal Practitioner resource ID returned zero rows. This leaves his participation unresolved.

To repeat the identifier checks in a private worker environment, supply HUMANA_DIRECTORY_API_KEY through a server-side secret and run `node humana-api-check.mjs`. The command checks the first page of plans, tries an exact plan identifier query if needed, and looks for the doctor's NPI and name together. The identifier filters still need live validation. The command prints only match indicators and leaves participation unverified even if both records are found. A nonzero exit means the check could not establish both identities. Never infer an out-of-network decision from it. The command is separate from the web route and is never run in public CI with a production key.

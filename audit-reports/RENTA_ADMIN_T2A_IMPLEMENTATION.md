# RENTA Admin — T2A logout and refresh lifecycle handoff

Date: 2026-10-25, Africa/Lagos. Scope: T2A only. T1 is accepted and closed per the owner's task attachment, including its reported 11/11 fixture-browser checks. Those browser results are owner-provided baseline evidence, not new browser execution during T2A.

**Repository and preserved baseline**

Repository: `/Users/macbook/devs/renta-admin`. Inspected branch: `main`. Initial and final verified HEAD: `cf881ba5f05f507941b293d48c0024168ff135ac`. The only initial working-tree change was `audit-reports/RENTA_ADMIN_T1_IMPLEMENTATION.md`; it is preserved without edits in this task. The endpoint audit, collection, existing T1 tests, and unrelated screens are preserved.

Reviewed F1/T2 and the R028/R031–R033 inventory in the endpoint audit, the T1 handoff, the current session/provider/client/service/proxies/QueryProvider, and installed Next.js authentication and route-handler guidance before editing. Examined actual collection examples structurally without printing credential values. No dependency installations, production builds, production requests/credentials, deployment, Git mutations, or Postman edits were used. The continuation ran local Next dev compilation in a temporary app copy for browser checks.

**Documented contracts used**

| Request | Contract used |
| --- | --- |
| R031 `POST /auth/login` | Existing email/password request. Saved success includes `access_token`, `refresh_token`, `token_type`, numeric `expires_at`, and `user.id`/`user.role`. New login credentials become persistent only after profile validation. A missing refresh field retains access-only T1 behavior; an empty or malformed supplied field is rejected. |
| R033 `POST /auth/refresh` | JSON body `{ "refresh_token": "…" }`. Saved success includes the replacement access/refresh tokens, expiry and user. Both tokens, administrator role, user ID and usable future expiry are checked. The returned refresh value replaces the previous one, whether different or unchanged. The saved 401 example describes an invalid/expired refresh token. |
| R028 `GET /user/profile` | Explicit bearer request. Independently verifies the exact `active_role: "admin"`, identity fields, flags and matching user ID after every renewal. Storage or refreshed token claims never authorize protected content. |
| R032 `POST /auth/logout` | JSON body `{ "refresh_token": "…" }`; saved success is a JSON `success: true` envelope. Empty, unsuccessful, malformed or failed HTTP responses are not reported as confirmed logout. |

The collection inherits bearer authorization; refresh/logout carry the captured access token explicitly and the refresh credential only in the JSON body. No tokens are placed in URLs or log/error messages. Request/response payloads remain visible in browser networking tools, as expected for this existing bearer-token architecture; they are not included in UI diagnostics.

Saved `expires_at` values are `1788416672` for login and `1788950535` for refresh. The latter matches the saved access JWT's `exp`; the login example has no readable access `exp` to compare. Both are treated as Unix seconds, consistently with T1. No refresh-token lifetime or refresh-expiry field is documented, so none is invented. JWT expiry can only shorten the client deadline; it never proves identity.

**Storage and renewal strategy**

The implementation retains the existing localStorage architecture; it adds no cookies, middleware, server sessions, libraries, or dependencies. New logins store a versioned credential record under `admin_session_credentials`, containing the token pair, expiry, user-ID binding, session epoch, revision and refresh-attempt state. `admin_access_token` remains a compatibility mirror and must agree with that record. No full identity object or role is persisted as authorization evidence. `admin_user` remains ignored and removed.

This explicitly extends JavaScript-readable storage to the refresh credential. It supports reloads and coordination between existing same-origin tabs, but retains the architecture's XSS exposure and the longer-lived secret risk. An HttpOnly/server-session migration would require separately approved design and implementation. Clearing local credentials leaves only a non-secret `admin_session_epoch` marker, which invalidates stale writers; quota failure while writing that marker still attempts removal of every credential key.

Access-only T1 sessions can still validate through the profile endpoint. They cannot invent or borrow a refresh token; when rejected/expired they require sign-in. After logout, a late access-only write cannot bypass the retained epoch marker.

Renewal starts on a known access expiry, profile-validation 401, or protected-request 401. It immediately removes protected access, aborts old administrative requests and clears query/mutation caches. A failed administrative operation is **not replayed**; especially, writes are not silently retried. Protected 403 retains T1's conservative access-denied behavior instead of attempting refresh.

One promise coalesces simultaneous work in each tab. An origin-wide Web Lock (`renta-admin-session`) serializes renewal and credential commits across tabs. A waiting tab rereads the current pair and validates a successor issued by another tab instead of rotating the old token again. Credential writes require matching storage snapshots and session epochs. Login/account changes, logout, and history suspension also invalidate old generations. Focus, storage events, and history restoration retain T1's validation and rendering boundaries.

Before a refresh request, a durable attempt marker disables automatic replay of an uncertain operation. Network/timeout/5xx/429 failures expose only a retryable session state, including after reload or in another tab. Explicit Retry allows one new attempt; an already-consumed token can then be rejected by the backend. A successful, structurally valid replacement pair is saved as an **unvalidated candidate** before its profile request, so temporary profile failure does not lose an already-rotated refresh token. Retrying that profile check does not rotate again. A rejected new token cannot recursively refresh within the same operation.

Requests have 15-second deadlines; lock acquisition has a 40-second bound. Without Web Locks, profile validation and login remain available, but renewal fails closed with a sign-in message. No unsafe lock-free rotation fallback is used. Cross-tab locking was also exercised in the local Chrome checks below. Browser history-cache behavior and the remaining manual scenarios still require acceptance.

**Logout and revocation limits**

Logout captures the current pair, immediately removes UI authority, aborts administrative work, clears both QueryClient caches, advances the epoch, and removes local credentials. It then attempts the documented backend POST with the captured refresh/access values and an independent timeout. A newer login cannot change which credential that request targets.

The controller distinguishes `confirmed`, `unconfirmed`, and `not_attempted`. Only a successful HTTP result with `success: true` confirms the submitted logout request. Failure or malformed response leaves the user locally signed out and reports that server logout could not be confirmed. Older completions cannot overwrite a newer session or its status. Storage events and snapshot checks propagate local logout to other tabs without duplicating the revocation request.

Confirmation is limited to the credential actually submitted. The collection does not establish logout-all-devices semantics, access-token invalidation, token-family revocation, or behavior if rotation completes while logout is in flight. An aborted/lost refresh response may have issued an unknown replacement on the backend; this client cannot claim that it revoked that unknown credential. It will not persist or authorize a stale response. Closing the browser can prevent delivery even with `keepalive`; local logout does not depend on delivery. No real backend revocation was exercised or claimed in this task.

**Exact T2A file inventory**

| File | Change |
| --- | --- |
| `src/lib/admin-session.ts` | Renewal/logout lifecycle, coalescing, profile validation, retries, deadlines, generations and cache isolation. |
| `src/lib/session-credentials.ts` | New versioned credential storage, epoch/snapshot guards and Web Locks adapter. |
| `src/lib/auth-contract.ts` | Refresh credential extraction, refresh identity validation and strict logout confirmation. |
| `src/lib/api-client.ts` | Redact refresh/logout and protected authorization-failure diagnostics while preserving status. |
| `src/services/authService.ts` | Documented refresh/logout POST services with explicit captured bearer and abort signals. |
| `src/providers/AuthProvider.tsx` | Wire lifecycle services and lock support; observe all session storage keys; immediate logout navigation. |
| `src/app/api/v1/auth/[...path]/route.ts` | Lifecycle method/body-only routing, non-cached bounded forwarding, redirect refusal and safe failure messages. |
| `tests/auth-lifecycle.test.cjs` | New renewal, logout, concurrency, storage and cross-tab regression tests. |
| `tests/auth-transport.test.cjs` | Extend existing tests for exact lifecycle requests, error redaction and proxy failures. |
| `tests/session-fixture-server.cjs` | Local renewal/logout scenarios, single-use mock rotation and credential-free request counters. |
| `tests/session-fixture.test.cjs` | Exercise the fixture backend in memory without opening sockets or making network calls. |
| `tests/session-browser.cjs` | New optional dependency-free Chrome runner: isolated app/profile, loopback fixtures, real cross-tab storage/locks and private-row assertions. |
| `audit-reports/RENTA_ADMIN_T2A_IMPLEMENTATION.md` | This handoff and acceptance checklist. |

The pre-existing modified T1 report is **not** a T2A edit. No OTP, registration, recovery, Users/KYC, billing, moderation, or unrelated visual changes were implemented. The accepted registration restriction and all existing query gates remain in place.

**Validation**

- Full session suite (`npm run test:session`; final run used `node --require ./tests/register-typescript.cjs --test --test-reporter=spec tests/*.test.cjs`): **52 passed, 0 failed**, including all 25 accepted T1 tests and the added lifecycle/transport/fixture cases.
- TypeScript: `./node_modules/.bin/tsc --noEmit --incremental false` passed.
- Targeted ESLint over all T2A application and test files passed.
- Fixture-server syntax validation and `git diff --check` passed. New files were also checked for trailing whitespace and conflict markers.
- Continuation: `node tests/session-browser.cjs` passed **7 local Chrome acceptance checks**. Its syntax check and targeted ESLint passed, as did the final diff check. Application source was unchanged during this continuation; the 52-test, TypeScript and application-lint results above remain the prior run on that same source.
- No production build, production/staging integration or backend authorization/revocation proof is claimed. The original 11/11 browser acceptance is the owner's accepted T1 baseline. Seven T2A scenarios now have local browser evidence; the remaining manual cases below are pending.

Coverage includes successful refresh plus independent profile validation, non-admin/mismatched responses, expired/revoked/rejected credentials, temporary failures and explicit retry, same-tab and multi-tab refresh races, immediate logout/cache clearing, exact logout request, unconfirmed logout, logout during refresh, account switching, storage events arriving late, malformed responses, missing lock support, known expiry and no administrative requests during validation. Existing T1 test files were not weakened to accommodate the lifecycle changes.

**Backend questions still requiring confirmation**

1. What is the refresh-token lifetime, and does rotation invalidate the previous token immediately? Is reuse detected, and does it revoke a token family? The client adopts the returned replacement and does not assume these policies.
2. Are refresh/logout accepted with an expired access bearer, or is bearer authentication optional for these endpoints? The current request follows collection inheritance; a backend middleware requirement for an unexpired bearer would block expiry recovery and needs contract correction.
3. What does successful logout revoke: the submitted refresh token, its family, current access token, or all devices? What happens when refresh and logout overlap? No global-revocation capability is inferred.
4. Is there any safe idempotency/recovery contract after an uncertain refresh response? None is documented; the client stops automatic retries and requires explicit retry/sign-in.
5. Are the refresh response's token pair, expiry, role and identity consistently supplied for administrators? T1's exact admin-profile requirement remains unchanged; alternative role semantics are denied.

There is no guessed implementation of refresh TTL, token-family recovery or global revocation. These unsupported portions remain contract questions rather than fabricated behavior.

**Automated local Chrome evidence — 7 checks passed**

Run from the repository root with an installed Chrome:

```sh
node tests/session-browser.cjs
```

On other installations, set `RENTA_TEST_CHROME` to the browser executable. The runner uses Node's built-in WebSocket support and Chrome's DevTools Protocol; it installs no browser library. It checks that ports 4310, 4400 and 9223 are free, copies app sources into a temporary directory, links the existing installed dependencies, and starts its own dev server and fixture backend. It creates an isolated browser profile, blocks external page requests, disables browser background networking, and supplies local font CSS through Next's test hook. The runner stops only its own processes. It removes successful-run temporary files and retains fixture-only logs/profile after a failure for diagnosis.

The original attempt detected the owner's running Next server on port 3000. That server was preserved; the final runner uses a separate temporary app copy and does not load the workspace `.env`. The startup font fixture was corrected before the completed run. An initial cross-tab assertion assumed a particular tab would win renewal; the final assertion checks either tab's denial and verifies both lose private content. These were test setup/assertion corrections, not application-source changes.

Passed checks, through the real rendered app and local proxies:

1. Login waits for backend profile validation before protected UI or admin requests; the private directory row subsequently loads.
2. Logout removes local credentials/private content before delayed backend confirmation.
3. Real Web Locks coordinate two tabs into one rotation; both revalidate and load their private directory row.
4. Temporary renewal failure exposes no private rows and survives reload without automatic replay; explicit retry recovers.
5. Backend logout failure remains unconfirmed and removes access in both tabs.
6. A delayed logout for administrator A cannot overwrite B; both tabs load B's private directory row.
7. A non-admin renewal response removes credentials and private content from both tabs.

This is local fixture evidence using headless Chrome and fallback fonts. It does not establish live backend permissions, production revocation semantics, visual fidelity, or browser-history-cache behavior. The seven checks do not replace the complete manual matrix below.

**Reproducible manual browser acceptance — remaining checks pending**

Use a private window and dummy credentials only. Start these commands in separate terminals from the repository root; explicitly setting both environment values prevents the normal backend fallback:

```sh
node tests/session-fixture-server.cjs
```

```sh
BACKEND_API_URL=http://127.0.0.1:4400/api/v1 NEXT_PUBLIC_API_URL=/api/v1 npm run dev
```

Visit `http://localhost:3000/login`. Accounts: `admin-a@example.invalid`, `admin-b@example.invalid`, `tenant@example.invalid`, and `expiring@example.invalid`; password: `fixture-only`. The expiring account receives ten-second access tokens; its renewal returns another ten-second token. The fixture enforces single-use refresh credentials as a **test scenario**, not a claim about production. It never contacts external services or accepts admin mutations.

Reset fixture behavior:

```sh
curl -sS http://127.0.0.1:4400/__control -H 'Content-Type: application/json' --data '{"mode":"valid","delayMs":0,"refreshMode":"valid","refreshDelayMs":0,"logoutMode":"valid","logoutDelayMs":0}'
```

Controls: `mode`/`delayMs` affect profile requests; `refreshMode`/`refreshDelayMs` affect renewal; `logoutMode`/`logoutDelayMs` affect logout. Modes include `valid`, `expired`, `forbidden`, `malformed`, `unavailable`; `tenant` on refresh produces a non-admin response. Delay values are milliseconds. `GET http://127.0.0.1:4400/__metrics` returns only profile/refresh/logout counters, with no credential values. Compare counter deltas between cases. Reset modes and sign in again after denied/expired scenarios.

| Check | Action | Required result |
| --- | --- | --- |
| Successful expiry recovery | Sign in as expiring; wait ten seconds. | Protected content disappears while refreshing; exactly one refresh POST and a fresh profile GET precede remount. No failed mutation is replayed. |
| Profile authority | Use `refreshMode: "tenant"`; separately use profile `mode: "tenant"` or `"malformed"`. | Renewal never grants protected access; local credentials are cleared on rejection. |
| Invalid refresh | Use refresh `expired` and `forbidden`, then wait for expiry. | Expired/denied state, cleared credentials/cache and no retry loop. |
| Transient renewal | Use refresh `unavailable`; wait for expiry, then reload. Restore `valid` and click Retry. | No protected content while failed; reload does not automatically reuse the uncertain token; explicit retry revalidates identity. |
| Rotated-pair/profile failure | Use profile `unavailable` during a renewal, then restore it to `valid` and retry. | The returned replacement is retained as a candidate; retry validates it without another rotation. |
| Concurrent tabs | Open two same-origin private tabs, sign in as expiring, set `refreshDelayMs: 3000`, and let both reach expiry. | Counter delta is one rotation for that expiry; each tab validates the resulting profile; neither uses the old token. |
| Immediate logout | Set `logoutDelayMs: 3000`, load A's directory, then sign out. | UI/cache/credentials disappear immediately, before the POST finishes. Other tabs lose access. Only the non-secret epoch remains. |
| Failed/unknown logout | Repeat with logout `unavailable`, then `malformed`. | Remains locally signed out and reports unconfirmed server logout; no automatic sign-in on Back/reload. |
| Logout during renewal | Delay refresh; sign out from another tab while it is pending. | A late refresh response cannot restore credentials/content. Revocation of a concurrently issued backend token is not assumed. |
| Account switch | Delay logout for A, sign in as B before it completes; repeat while A is refreshing in another tab. | B's session and private records remain isolated; A's completion cannot overwrite B or reuse A's refresh credential. |
| Background/history | Navigate out/back and switch tabs during normal access and renewal. | Protected content remains hidden until current identity validation; stale results cannot remount A's data. |
| Missing lock API | In an isolated test browser without Web Locks, allow access to expire. | Renewal fails closed with a sign-in message; no lock-free refresh request is sent. |
| Legacy session | Use a fresh private storage context containing only a valid fixture access token, without any credential record. | T1 profile validation works; no refresh credential is invented or inherited. |

Existing unrelated T3/T4 display defects remain out of scope. Use account identity and directory markers for isolation checks, not those defects as evidence about renewal.

**Full final Git status**

The T1 report modification below was present before T2A and remains preserved. Git's remote-tracking description uses local metadata; no fetch was performed.

```text
On branch main
Your branch is up to date with 'origin/main'.

Changes not staged for commit:
  (use "git add <file>..." to update what will be committed)
  (use "git restore <file>..." to discard changes in working directory)
	modified:   audit-reports/RENTA_ADMIN_T1_IMPLEMENTATION.md
	modified:   src/app/api/v1/auth/[...path]/route.ts
	modified:   src/lib/admin-session.ts
	modified:   src/lib/api-client.ts
	modified:   src/lib/auth-contract.ts
	modified:   src/providers/AuthProvider.tsx
	modified:   src/services/authService.ts
	modified:   tests/auth-transport.test.cjs
	modified:   tests/session-fixture-server.cjs

Untracked files:
  (use "git add <file>..." to include in what will be committed)
	audit-reports/RENTA_ADMIN_T2A_IMPLEMENTATION.md
	src/lib/session-credentials.ts
	tests/auth-lifecycle.test.cjs
	tests/session-browser.cjs
	tests/session-fixture.test.cjs

no changes added to commit (use "git add" and/or "git commit -a")
```

T2A stops here for owner review. T2B/T2C/T3 and other modules are not authorized by this handoff.

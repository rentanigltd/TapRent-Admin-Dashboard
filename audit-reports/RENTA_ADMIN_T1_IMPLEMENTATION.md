# RENTA Admin — T1 implementation handoff

Date: 2026-10-25, Africa/Lagos. Scope: T1 session validation only. Implementation is ready for owner review after the checks recorded below; no backend authorization or production execution is claimed.

**Repository and preserved work**

Root: `/Users/macbook/devs/renta-admin`. Branch inspected: `main`. Initial HEAD: `b129533cac1a01b07983e2e405ef01204a97a9fb`. HEAD observed at final verification: `cf881ba5f05f507941b293d48c0024168ff135ac`. During implementation, HEAD advanced externally through `07e336b` and `cf881ba`, incorporating the implementation and reports. I did not run either commit or any other Git mutation. Initially, only `audit-reports/` was untracked. The original `RENTA_ADMIN_POSTMAN_ENDPOINT_AUDIT.md` remains unchanged in content and is now tracked by those external commits. Its historical coverage figures have not been rewritten as implementation results.

Read F1/T1, the existing provider/client/login/dashboard/query provider/proxies, the actual R031/R028 request and response examples, and the installed Next.js route-handler and authentication guides. The collection is unchanged: SHA-256 `2902ad03532c585d66a95233db4e97ba6ba16d5954a8272cafb9416d9fd278ad`. I installed no dependencies and ran no commit, push, pull, fetch, deployment, destructive Git operation, or production API test. The externally observed commits are distinguished above.

**Administrator identity and session states**

Startup treats the stored access token as a candidate and calls `GET /user/profile`. Cached `admin_user` is never read or trusted and is removed. Login uses `POST /auth/login`, checks its documented `role`, and then independently validates the new token through the profile endpoint. It does not persist a newly issued login token until validation succeeds. The undocumented `/auth/me` call was removed.

Acceptance requires a successful profile envelope, nonempty identity/contact strings, documented boolean verification flags, and the exact `active_role: "admin"`. Login's user ID must match the profile ID. Missing roles, non-admin roles, conflicting role fields, unsuccessful envelopes, and malformed identities fail closed. Only a small normalized identity is kept in memory. Contact flags are not treated as proof of role or as a new contact-verification policy; OTP behavior is outside T1.

The provider distinguishes checking, authenticated, signed out, access denied, expired/rejected, and temporary-unavailability states. Network/5xx/429 failures retain a candidate for retry without exposing protected content. Profile 401/403 responses deny access. Known expiration from login's Unix-seconds `expires_at` or an access token's `exp` can revoke a session; decoded token claims never grant access. There is no refresh request or refresh-token persistence.

The new GET-only profile proxy forwards the candidate bearer token to the configured backend, uses `no-store`, preserves upstream status/Retry-After, and disables redirects. Its gateway errors do not include private transport details. Existing admin endpoints still depend on upstream authorization for every operation; client UI checks do not replace that enforcement.

**Rendering, requests, cache isolation, and races**

The provider does not mount protected children until validation succeeds; the dashboard has a second explicit gate. All 14 existing administrative query hooks require a validated session key, preserve their existing entity-enabled conditions, and include that session key in their cache keys. Explicit `refetch()` calls and stale observers also check the current session. The shared protected HTTP client refuses requests before validation and uses the validated in-memory token, rather than rereading a cached identity.

Every validation/account transition and logout first aborts the previous session's HTTP work, cancels QueryClient queries, and clears both query and mutation caches. Protected children remount per validated session generation. Late responses and authorization failures from an old generation cannot expose its result or revoke a newer account. Storage events synchronize other tabs; checks before accepting results also catch token changes that precede the storage event. Focus/visibility return revalidates the session and temporarily removes protected content. Page-hide clears protected DOM/state before browser history caching; restoration requires another profile check. Revalidation remounts the dashboard, so transient tab/form state is reset.

Protected-request 401/403 responses currently fail closed for the entire session and clear its caches. Temporary protected-request network/5xx failures do not impersonate session rejection. Logout remains a local sign-out in T1; documented refresh-token logout/revocation belongs to T2. The old public-registration authentication shortcut now refuses to establish a session; the existing signup route/form remains, and reports that public administrator registration is unavailable. No provisioning endpoint was added.

**Exact files changed or added by T1**

| File | Change |
| --- | --- |
| `package.json` | Dependency-free `test:session` command. |
| `src/app/login/page.tsx` | Session status/retry feedback, reliable busy reset, remove authentication logging. |
| `src/app/page.tsx` | Explicit dashboard rendering gate. |
| `src/hooks/useAdminApi.ts` | Gate all 14 administrative query hooks. |
| `src/lib/api-client.ts` | Separate explicit-token authentication transport from validated-session requests; cancellation and status-aware failures. |
| `src/providers/AuthProvider.tsx` | Session lifecycle, protected boundary, cache cleanup, account/routing/browser events. |
| `src/services/authService.ts` | Abortable login and documented profile validation. |
| `src/types/auth.ts` | Documented login expiration field. |
| `src/app/api/v1/user/profile/route.ts` | New read-only, non-cached profile proxy. |
| `src/components/admin/AdminSessionBoundary.tsx` | Existing RENTA styling for checking/denied/expired/retry states. |
| `src/lib/admin-query.ts` | Session-scoped query options and explicit-refetch protection. |
| `src/lib/admin-session.ts` | Testable session controller, generations, cancellation, retry and expiration. |
| `src/lib/api-error.ts` | HTTP status-bearing errors. |
| `src/lib/auth-contract.ts` | Runtime identity validation and conservative expiration extraction. |
| `tests/admin-session.test.cjs` | Session, cache, query observer, race and rendering fixtures. |
| `tests/auth-transport.test.cjs` | Authentication HTTP and profile proxy fixtures. |
| `tests/register-typescript.cjs` | Load actual TypeScript sources using installed TypeScript in Node's test runner. |
| `tests/session-fixture-server.cjs` | Local-only backend for the manual browser checklist. |
| `audit-reports/RENTA_ADMIN_T1_IMPLEMENTATION.md` | This handoff, validation evidence, questions and checklist. |

The persistent `QueryProvider` was inspected and reused without changing its defaults. Dashboard modules, the Postman collection, OTP/recovery flows, and T2–T10 implementations were not expanded.

**Automated checks and remaining gaps**

- `test:session` suite: 25 tests passed, 0 failed. The final run used `node --require ./tests/register-typescript.cjs --test --test-reporter=spec tests/*.test.cjs` (the same suite with concise output). These exercise the actual controller, runtime contracts, HTTP client, auth service, profile handler, TanStack QueryClient/QueryObserver, and server rendering of the protected boundary. All 11 requested scenarios are represented, with additional race, expiry, transport and browser-restoration controller cases.
- `./node_modules/.bin/tsc --noEmit --incremental false`: passed.
- Targeted ESLint over every changed/new application TS/TSX file and every test CJS file: passed, zero warnings/errors. CommonJS test entry points have a narrowly documented exception to the TypeScript-only import-style rule.
- `node --check tests/session-fixture-server.cjs`: passed.
- `git diff --check`: passed. New source/test/report files were also checked for trailing whitespace and conflict markers.

No real-browser automation, manual browser execution, Next production build, staging integration, or backend authorization verification was performed. The repository has no installed browser/component interaction test harness; none was installed. Node tests validate behavior under mocked contracts, not production permissions, real hydration, or browser-specific history-cache timing. The local fixture server below is provided for that remaining acceptance work.

**Backend contract questions**

1. Confirm that `GET /user/profile` returns the literal `active_role: "admin"` for authorized administrators and that this value represents administrator authority. Both saved successful login/profile examples are tenant identities; there is no administrator profile example. Alternative or missing role semantics are denied, not inferred.
2. Confirm that profile ID matches login user ID, the documented contact/verification fields are present for admins, and `expires_at` uses Unix seconds. Provide a real sanitized admin profile fixture.
3. Confirm access-token expiry information available after reload. For an opaque token without `exp`, the profile example supplies no expiration deadline; validation, subsequent upstream rejection, and revalidation on focus/history restore provide enforcement, without inventing refresh or token-introspection endpoints.
4. Confirm whether a protected-operation 403 always means session-wide loss of administrator authority or sometimes only insufficient permission/contact verification for that action. T1 conservatively blocks the session on either; narrower permission UX requires an explicit contract.

**Reproducible manual browser acceptance — pending**

Use a private browser window and fixture credentials only. Start the local fixture backend and Next dev server in separate terminals with both overrides explicitly set, so the frontend and both proxies point to local fixtures:

```sh
node tests/session-fixture-server.cjs
```

```sh
BACKEND_API_URL=http://127.0.0.1:4400/api/v1 NEXT_PUBLIC_API_URL=/api/v1 npm run dev
```

Visit `http://localhost:3000/login`. Fixtures accept `admin-a@example.invalid`, `admin-b@example.invalid`, `tenant@example.invalid`, or `expiring@example.invalid`, with password `fixture-only`. Expiring sessions last ten seconds. The fixture backend binds only to loopback, never forwards external requests, and rejects administrative mutations. Existing T3/T4 display defects remain visible; use user records and the total-user card as session-isolation markers, not as verification of those modules.

Control profile responses from another terminal; modes are `valid`, `tenant`, `expired`, `forbidden`, `malformed`, and `unavailable`:

```sh
curl -sS http://127.0.0.1:4400/__control -H 'Content-Type: application/json' --data '{"mode":"valid","delayMs":3000}'
```

Reset with `{"mode":"valid","delayMs":0}`. Open DevTools Network with preserve-log enabled and filter `/api/v1/`. After a denied/expired case, reset the fixture and sign in again; denial deliberately removes the stored token.

| Case | Browser action | Expected acceptance result |
| --- | --- | --- |
| 1. Valid admin login | Sign in as admin A with the profile delay enabled. | Login succeeds only after profile validation; then total users is 101 and directory has `Private record for admin-a`. |
| 2. Reload | Reload `/` with A's stored token and delayed profile. | Checking screen; a fresh profile GET must precede all admin requests and private content. |
| 3. Missing token | Sign out and directly visit `/`, including browser Back. | Sign-in-required state; no dashboard/sidebar/private rows or admin requests. |
| 4. Non-admin | Sign in as tenant; separately set profile mode to `tenant` for an admin token and reload. | Access denied in both cases. |
| 5. Expired/rejected | Set profile mode `expired`, then `forbidden`, and reload for each; also sign in using the expiring fixture. | Expired or denied state; private content/cache removed; no refresh request. |
| 6. Forged cached user | In the private window set `admin_access_token` to `fixture-tenant` and `admin_user` to `{"id":"admin-a","role":"admin"}`, then reload `/`. | Backend tenant identity denies access regardless of cached admin claims. |
| 7. Malformed profile | Set mode `malformed` and reload a signed-in session. | Missing `active_role` fails closed; no protected requests/content. |
| 8. Network failure/retry | Set mode `unavailable`, reload, reset mode to `valid`, click Retry. Repeat with DevTools Offline and restore Online. | Retry state exposes no private content; retry performs fresh validation before access. |
| 9. Logout/cache | Load A's directory, sign out, use Back and direct `/`; also navigate out of the document and return. | No previous private rows. History restoration validates again. No stale requests repopulate UI. |
| 10. Account switch/races | Load A, sign out, sign in as B; repeat with two tabs sharing fixture storage and delayed profile responses. | B shows total 202 and `Private record for admin-b`; no A record/identity, including during transitions. |
| 11. Pending queries | Keep profile delayed or unavailable and inspect Network throughout startup/login/retry. | No `/admin/*` requests until the current profile response validates administrator authority. |

Also verify retry buttons remain usable, unavailable/expired states do not auto-redirect repeatedly, signup cannot establish a session, and returning from background/history does not flash old protected content. Browser checks are explicitly pending owner execution; T1 work stops here for review.

**Full final Git status**

Status captured after the external commits and this handoff correction. The full implementation file inventory above is relative to the initial checkout; the remaining working-tree diff below is only this report correction. Remote tracking status is Git's local metadata only; no fetch was run.

```text
On branch main
Your branch is up to date with 'origin/main'.

Changes not staged for commit:
  (use "git add <file>..." to update what will be committed)
  (use "git restore <file>..." to discard changes in working directory)
	modified:   audit-reports/RENTA_ADMIN_T1_IMPLEMENTATION.md

no changes added to commit (use "git add" and/or "git commit -a")
```

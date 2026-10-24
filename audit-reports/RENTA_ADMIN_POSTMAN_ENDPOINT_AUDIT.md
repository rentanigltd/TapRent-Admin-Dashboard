# RENTA Admin — Postman endpoint implementation audit

Audit date: **2026-10-25, Africa/Lagos**. Scope: the RENTA **Admin** repository only. This is a static implementation audit and roadmap, not evidence of successful backend execution. **Application implementation has not started.**

## 1. Repository, authority, and method

- Root: `/Users/macbook/devs/renta-admin`; package: `renta-admin@0.1.0`; branch: `main`.
- Initial HEAD: `0579edd55c67288e556fbdb7d54980554c89dc0b`. Initially modified: `Renta.postman_collection.json`, `src/components/admin/AuditLogsView.tsx`, `Sidebar.tsx`, `UserManagementTable.tsx`, `src/types/admin.ts`; untracked: `src/app/error.tsx`.
- During the audit, HEAD advanced externally to `b129533cac1a01b07983e2e405ef01204a97a9fb` (`feat: enhance audit logs view with detailed formatting and error handling`). The working tree was clean before this report was created. This audit did not run any Git mutation. Evidence describes the current working files, including those initially uncommitted changes.
- Authoritative input: root `Renta.postman_collection.json`, collection **Renta**, Postman v2.1, collection ID `c7dbbdd5-c0fb-4195-bcea-3eb3d73df5b5`. SHA-256: `2902ad03532c585d66a95233db4e97ba6ba16d5954a8272cafb9416d9fd278ad`.
- Repository-wide discovery, including hidden files and documentation/API directories, found one collection and no exported environment, prior audit, or implementation plan. `README.md` contains starter instructions; `CLAUDE.md` delegates to `AGENTS.md`. The initially modified collection and its initial HEAD version parse to identical JSON objects: there is no semantic endpoint/version difference to merge. Current HEAD also contains the same collection.
- Recursively traversed every `item`, including nested folders, requests, examples, auth, headers, query/path variables, descriptions, and scripts. Appendix request IDs `R001`–`R187` are traversal positions, not backend identifiers. Every original request is retained there, including excluded consumer operations and duplicate examples.
- Searched every service, hook, provider, route, and component for callers; inspected mutations, modal state, pagination, read/error states, uploads, and exports. A service or hook without a screen is not completed coverage. File references below are exact working-tree paths and line numbers.
- Read installed Next.js route-handler guidance and relevant authentication guidance under `node_modules/next/dist/docs/01-app/`. No assumptions from an older Next.js architecture were used to propose routes.
- No backend requests, production credential use, installs, build, deployment, commit, push, pull, or fetch were performed. Only this report was created. Credential values from collection variables and saved responses are intentionally not reproduced.

### Architecture and actual configuration

`package.json:1` declares Next.js **16.3.5**, React **19.2.8**, TypeScript, Tailwind 4, and TanStack Query **5.103.1** ranges. App Router pages are `/`, `/login`, `/signup`, `/verify-otp`. The dashboard is one client page with local tabs, not separate module routes (`src/app/page.tsx:28`, `src/components/admin/Sidebar.tsx:16`). Existing tabs: overview, users, verifications, audit, slots.

`src/app/layout.tsx:29` nests `AuthProvider` inside a persistent `QueryProvider`. Auth uses React context and localStorage; forms and tabs use component state. `src/providers/QueryProvider.tsx:9` configures a 60-second stale time. There is no Redux/Zustand store or test runner configured in `package.json`.

`src/lib/api-client.ts:1` uses `NEXT_PUBLIC_API_URL` or `/api/v1`, JSON content type, localStorage bearer token, `fetch`, unconditional JSON parsing, and HTTP-error exceptions. `.env` defines `BACKEND_API_URL=https://api.renta.com.ng/api/v1` and does not define `NEXT_PUBLIC_API_URL`; no secret values are included here. Both existing proxies have that upstream fallback. Only `/api/v1/admin/[...path]` and `/api/v1/auth/[...path]` exist (`src/app/api/v1/admin/[...path]/route.ts:3`, `src/app/api/v1/auth/[...path]/route.ts:3`). There are no property/user/notification/job/landlord/health proxies or rewrites in `next.config.ts:3`. Thus the checked-in configuration sends inspection requests to a local path with no handler. A deployment-specific public API override could change that outcome; none was assumed.

## 2. Scope, deduplication, and reconciled coverage

An endpoint is a method plus normalized route, excluding query values. Parameter spellings such as `{{property_id}}`, `:property_id`, and `:id` are normalized for counting only; original paths and examples remain intact. Named literal state-pricing examples are explicitly grouped with their parameterized counterparts. Different methods remain separate. Duplicate request examples do not add coverage. The blank unflag request is retained as one unresolved operation, never assigned an invented URL.

**Admin-specific** means `/admin/*` or an explicitly administrative folder placeholder. **Shared supporting** includes explicitly admin-enabled property/landlord/job actions, their discovery reads, authentication/account operations, verification, notifications/health already suggested by the shell, and explicitly identified ambiguous candidates. Optional self-account management and sponsored-listing reads are included to expose the scope decision; they rank behind operational admin work. Shared does not mean admin-exclusive permission. The prime boost, job-event access, and subscription candidates require backend clarification and are not permission grants.

Consumer-only financial transfers, bank accounts, tenant/landlord tenancy operations, agent/artisan self-profile flows, job applications, chat, billing checkout/entitlements, review submission, and referral earnings are excluded from admin implementation counts unless explicitly selected as a supporting read. An admin recipient in a chat response is not evidence of an admin-wide messaging endpoint. No wallet-adjustment, refund, escrow-release, upload, export, or separate dispute endpoint was found; none is invented here.

| Measure | Count |
| --- | ---: |
| Original collection request entries | 187 |
| Distinct routable method/path pairs in active request definitions | 168 |
| Unresolved/conflicting request definitions retained separately | 1 |
| Deduplicated operations including unresolved request | 169 |
| Admin-specific operations | 29 (28 routable + 1 conflicting unflag definition) |
| Shared supporting operations, including named clarification candidates | 45 |
| Total operations in the coverage matrix | 74 |
| Original entries represented by the matrix | 84 |
| Excluded operations / original entries | 95 / 103 |

| Status | Admin-specific | Shared supporting | Total |
| --- | ---: | ---: | ---: |
| Fully implemented | 0 | 0 | 0 |
| Partially implemented | 1 | 2 | 3 |
| Service only | 20 | 0 | 20 |
| UI only/mock | 0 | 3 | 3 |
| Missing | 0 | 32 | 32 |
| Incorrect integration | 7 | 4 | 11 |
| Needs backend clarification | 1 | 4 | 5 |
| **Total** | **29** | **45** | **74** |

**Strict implementation coverage: 0/74 = 0.00%** (fully implemented workflows only). Admin-specific strict coverage is 0/29 = 0%. Partial or service-only code is not counted as complete. For a separate measure of existing plumbing, **34/74 = 45.95%** have a matching service function, including incorrect integrations and unused services; this is not feature coverage. An undocumented `/auth/me` service is outside the collection denominator.

Duplicate groups (each is one operation; all variants remain in the appendix):

| Normalized method/path | Original request IDs |
| --- | --- |
| `POST /tenant/match-alerts` | R043, R044 |
| `POST /properties/:id/inspection-slots/batch` | R060, R093 |
| `POST /properties` | R079, R080, R081, R082, R083 |
| `GET /properties` | R084, R086 |
| `GET /inspections/:id` | R094, R097 |
| `POST /inspections/:id/cancel` | R098, R102 |
| `GET /service-provider/profile` | R111, R137 |
| `POST /jobs` | R114, R115 |
| `POST /admin/service-providers/:id/review` | R135, R136 |
| `POST /reports` | R143, R144 |
| `POST /conversations` | R146, R147, R148 |
| `PUT /admin/billing/plans/:id/prices/:id` | R160, R163 |
| `DELETE /admin/billing/plans/:id/prices/:id` | R161, R164 |
| `GET /billing/catalog` | R165, R166 |


Statuses are mutually exclusive. A concrete method/path/payload/response defect takes **Incorrect integration**, even if its service is dormant. A missing/contradictory contract takes **Needs backend clarification**. **Service only** means a service and possibly an unused hook exist, without a usable screen. **Partially implemented** means a real screen/action exists but workflow behavior is incomplete. **UI only/mock** means the visible affordance has no corresponding request. **Missing** means no service or usable workflow. **Fully implemented** requires the complete evidenced workflow, including its documented response handling. Cross-cutting auth weaknesses apply to all rows and do not imply that the backend actually grants unauthorized access.

## 3. Contract defects and operational risks

### F1 — Session and administrator access are not established

`src/providers/AuthProvider.tsx:28` trusts stored token/user values without refreshing or validating identity. Login at line 45 accepts any returned role, discards `refresh_token`/`expires_at`, and mounts dashboard queries without authentication readiness checks (`src/hooks/useAdminApi.ts:70`, `:191`, `:199`). The guard at `AuthProvider.tsx:92` only redirects on missing token and always renders children at line 113. LocalStorage user data is not an authorization authority. The proxies forward authorization without independently checking it; upstream permission enforcement must remain authoritative. No backend authorization bypass was tested or asserted.

Logout at `AuthProvider.tsx:83` does not call documented `POST /auth/logout` with `refresh_token`; no refresh service exists. It also leaves the persistent QueryClient cache intact (`src/app/layout.tsx:29`, `src/providers/QueryProvider.tsx:7`), risking cross-session display of cached admin data. The documented `GET /user/profile` returns `active_role`, whereas login returns `role`. `authService.getMe` calls undocumented `/auth/me` at `src/services/authService.ts:56` and is never called. Do not invent that endpoint as a session-validation contract.

### F2 — Registration and contact verification do not match the collection

`src/app/signup/page.tsx:40` and `src/services/authService.ts:19` submit `role: admin`. R008 documents only tenant, landlord, service_provider, agent and has invalid-role examples. Public admin provisioning is not documented. The UI promises an unsupported administrator-registration workflow; backend privilege escalation is not established.

R004 requires `phone_number` and **`otp`**, returns `data.is_phone_verified`, and includes 410 errors. `src/types/auth.ts:22`/`src/app/verify-otp/page.tsx:34` send **`otp_code`** plus optional email to the phone endpoint; `authService.verifyOtp` incorrectly types the result as tokens plus user. Public phone and email verification are separate endpoints; authenticated verification uses `/user/email/*` and `/user/phone/*` (R009–R012). Those services/routes are absent. Success only redirects (`src/app/verify-otp/page.tsx:40`), leaving auth context and cached flags stale. The banner at `src/app/page.tsx:224` checks a phone flag missing from the login example and looks for query errors in response data even though HTTP failures throw. The OTP page is not public under the existing guard, so it cannot serve a pre-login OTP flow as written.

### F3 — User directory, details, and KYC use incompatible shapes

R063 returns `data.total_items`; `src/services/adminService.ts:98` reads `total`, causing a zero total with otherwise real rows. Directory rows expose top-level `verification_status` and no KYC documents. `src/types/admin.ts:34` instead expects optional nested `kyc`; the table and queue read it (`src/components/admin/UserManagementTable.tsx:147`, `src/components/admin/KycVerificationQueue.tsx:134`). The directory UI omits its available verification-filter prop (`src/app/page.tsx:290`) and treats query failure as an empty list.

R064 returns `{ user, kyc, recent_audit_logs }`. `getUserById` unwraps only `user` (`src/services/adminService.ts:119`), discarding sibling KYC/audit data. Its hook `useAdminUser` (`src/hooks/useAdminApi.ts:78`) has no UI caller. The drawer and review modal use the selected directory row (`src/components/admin/UserManagementTable.tsx:61`, `:255`) instead of fetching detail. The KYC queue fetches `verification_status=unverified` but labels it Pending and reads nonexistent list-level document fields (`KycVerificationQueue.tsx:25`, `:59`, `:134`). Unverified is not proof of a submitted application. With the saved list response, the dedicated queue disables review as “No Submission” because it requires nested KYC fields (`src/components/admin/KycVerificationQueue.tsx:181`), even though it has never fetched the user-detail endpoint. R073 returns a KYC object, not `AdminUser`; `verifyUser` is incorrectly typed (`src/services/adminService.ts:164`). Approval/rejection is wired and rejection reasons are collected, but reviewers cannot reliably inspect the documented detail payload before deciding. `expires_at` is documented optional and supported by the service, but not exposed in the modal; its format and intended admin use need confirmation.

### F4 — Account mutations expose invalid inputs and stale form state

R065's only saved response says **reason is required**; `src/components/admin/UserActionModal.tsx:132` labels it optional and the payload permits omission (`src/hooks/useAdminApi.ts:97`). The role request example itself includes a reason and the description incorrectly talks about status: this documentation inconsistency should be clarified, while the UI must not silently omit an evidenced requirement.

R066's 400 response lists only `active`, `suspended`, `deactivated`, `flagged`. UI/types additionally offer `pending` and `banned` (`src/components/admin/UserActionModal.tsx:154`, `src/components/admin/UserFiltersBar.tsx:100`, `src/types/admin.ts:15`). No success schema is saved for either role/status mutation; do not assume the declared `ApiResponse<AdminUser>` is verified.

Modal fields initialize from props only once (`UserActionModal.tsx:28`); the modal remains mounted with initially null selection (`UserManagementTable.tsx:270`). Switching targets/reopening can retain previous values or initial defaults. Referral mutation has correct method/body and toasts, but inherits this stale-target form problem. Mutations invalidate user/detail/stats selectively, not audit logs (`src/hooks/useAdminApi.ts:99`, `:120`, `:139`, `:158`). Approval controls have no role-aware gating. Confirmed backend role restrictions, mandatory reasons, current target identity, and audit refresh should be explicit before broadening these workflows.

### F5 — Statistics and audit logs misrepresent backend data

R074 provides `verifications.pending`, `total_revenue`, and other nested statistics, not `pending_kyc_count` or `escrow_volume_naira`. `src/components/admin/StatsGrid.tsx:37`/`:49` read those absent fields. Do not relabel revenue or portfolio value as escrow. `src/app/page.tsx:80` supplies realistic-looking mock totals on missing/error data; the chart subtitle adds a static growth claim (`StatsGrid.tsx:20`). R185 health is not called despite “API Gateway: Online” (`src/components/admin/Header.tsx:62`). These are not verified live metrics.

R067 uses `created_at`; `AuditLogItem.timestamp` and `AuditLogsView.tsx:80` instead read `timestamp`. `getAuditLogs` discards `page`, `limit`, `total_items`, and `total_pages` at `src/services/adminService.ts:258`. The UI offers no filters/pagination, although service filters exist, and has no query-error state. Object-valued log details are handled in the current working-tree `AuditLogsView.tsx:12`; that existing fix is credited. Query `page`/`limit` are evidenced by the response but not listed as request query fields, so confirm them before adding pagination. Dashboard refresh at `src/app/page.tsx:184` does not refetch audit logs and reports success before requests finish.

### F6 — Inspection routing and response handling are incomplete

R092/R093 use `/properties/...`, outside both existing proxies. With current environment configuration, `adminFetch` sends them to unhandled local `/api/v1/properties/...` routes. Single-slot service/hook exist but have no UI caller. Batch UI sends the documented fields and displays success/error toasts (`src/app/page.tsx:164`); it defaults to `prop-101` and an already-past date (`:47`) and has no future-date, interval-order, or positive-duration validation (`InspectionSlotsForm.tsx:42`). R093 explicitly documents a past-date error. The returned count/date/property/slots are discarded as `void` (`adminService.ts:551`), and cache invalidation targets a slots key without any query that loads it (`src/hooks/useAdminApi.ts:498`). There is no property picker, availability read, single-slot form, or booking detail screen. Confirm overlap/timezone rules rather than inventing them.

### F7 — Dormant operational services and unresolved documentation

Ledger, provider approvals, reports, review moderation, withdrawal fees, platform services, plans, and state pricing have service/hook coverage but no dashboard tab or caller (`src/components/admin/Sidebar.tsx:16`, `src/app/page.tsx:7`). Their generic JSON/HTTP error handling is not a screen-level loading/error/empty/success workflow. The existing render-error boundary (`src/app/error.tsx:6`) provides retry/reload for rendering failures; it does not replace handling the query error state in these list screens. Existing ledger, provider, flagged-review, report detail/note, and billing response shapes largely match saved examples. R138 service adds undocumented `category`; `ReportPriority` uses `critical` while the query example uses `urgent` (`src/types/admin.ts:208`), although the filter type accepts arbitrary strings. Resolve-report status/action enums and financial units/ranges are not exhaustively documented. Several service response types mark fields required based only on examples; these are not runtime schemas.

R069 “Unflag a review” has an empty request URL and a GET method, but its saved response's `originalRequest` documents **POST `{{apiUrl}}/admin/reviews/{{review_id}}/unflag`**. This is a conflicting request definition, not an undocumented guessed URL; confirm the saved POST contract and repair the collection before implementing. R090 prime boosting sits in an admin-inclusive folder but its description allows owner/assigned-agent authority and spends a credit; global admin override is not established. R126 job events are relevant to admin job decisions but admin access is not specified. R173/R174 sit under **Client** billing; “Get All Users Subscription” conflicts with “User subscriptions retrieved successfully” and an empty sample. They do not establish global subscription administration. Preserve these as clarification items.

The HTTP client cannot handle empty/non-JSON successful bodies and checks HTTP status rather than `success:false` (`src/lib/api-client.ts:40`). Existing proxies reserialize responses and do not preserve upstream headers; this matters for retry metadata and any future non-JSON flow. Current counted examples use JSON; 204 handling is a foundational resilience gap, not a fabricated saved-response mismatch. IDs/state path segments are interpolated without encoding (`adminService.ts:505`); future state-selection UI must encode spaces and reserved characters. No multipart upload or export code/endpoint exists; image/attachment URLs are data fields, not upload APIs.

## 4. Complete endpoint coverage matrix

Each row includes module, method, complete documented route(s), purpose, service, hook/caller, screen/result, status, exact evidence, gap, priority, and action. `Rnnn` points to the original request in Appendix A. “No caller” is established by searching all `src/app`, `src/components`, and `src/providers`, not by a URL-only comparison. P0 = access/identity foundation; P1 = operational correctness; P2 = additional workflows/support.

### Admin-specific

| IDs / module | Method | Documented endpoint path(s) | Purpose | API service file/function | Hook / calling component | Admin screen / visible result | Status | Evidence | Missing behavior / mismatch | Priority | Recommended action |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| R013 / Ledger | GET | `{{apiUrl}}/admin/ledger` | GET LEDGER | src/services/adminService.ts:207 — getLedger | src/hooks/useAdminApi.ts:170 — useAdminLedger; no UI caller | None | Service only | Renta.postman_collection.json:1502; src/services/adminService.ts:207; src/hooks/useAdminApi.ts:170; src/app/page.tsx:7; src/components/admin/Sidebar.tsx:16 | Method/path and example envelope represented by service; no reachable screen or loading/error/empty/success workflow. | P1 | T5: wire list/detail with pagination. |
| R014 / Ledger | GET | `{{apiUrl}}/admin/ledger/{{test_ledger_id}}` | Get Ledger History By ID | src/services/adminService.ts:223 — getLedgerById | src/hooks/useAdminApi.ts:178 — useAdminLedgerItem; no UI caller | None | Service only | Renta.postman_collection.json:1625; src/services/adminService.ts:223; src/hooks/useAdminApi.ts:178; src/app/page.tsx:7; src/components/admin/Sidebar.tsx:16 | Method/path and example envelope represented by service; no reachable screen or loading/error/empty/success workflow. | P1 | T5: wire list/detail with pagination. |
| R063 / Users / KYC / referrals | GET | `{{apiUrl}}/admin/users` | Get All Users | src/services/adminService.ts:68 — getUsers | src/hooks/useAdminApi.ts:70 — useAdminUsers; caller src/app/page.tsx:64 | / → users / overview / verifications | Incorrect integration | Renta.postman_collection.json:6506; src/app/page.tsx:64; src/components/admin/UserManagementTable.tsx:243; src/components/admin/KycVerificationQueue.tsx:25 | F3: total_items read as total; top-level verification_status ignored; errors become empty; detail missing. | P1 | T3: align list envelope and verification data; surface errors and all documented filters. |
| R064 / Users / KYC / referrals | GET | `{{apiUrl}}/admin/users/{{user_id}}` | Get User With User ID | src/services/adminService.ts:113 — getUserById | src/hooks/useAdminApi.ts:78 — useAdminUser; no UI caller | Drawer exists, but does not call detail | Incorrect integration | Renta.postman_collection.json:6670; src/components/admin/UserManagementTable.tsx:61; src/components/admin/UserDetailDrawer.tsx:18 | F3: service drops sibling kyc and recent_audit_logs; useAdminUser has no screen caller. | P1 | T3: retain composite response and fetch on selection before KYC review. |
| R065 / Users / KYC / referrals | PATCH | `{{apiUrl}}/admin/users/:id/role` | Update User Role | src/services/adminService.ts:134 — updateUserRole | src/hooks/useAdminApi.ts:87 — useUpdateUserRole; caller src/app/page.tsx:97 | / → users → role modal | Incorrect integration | Renta.postman_collection.json:6727; src/app/page.tsx:97; src/components/admin/UserActionModal.tsx:43; src/components/admin/UserActionModal.tsx:132 | F4: reason optional despite required-reason error; only 400 example, no verified success schema; stale modal target state. | P1 | T3: require reason, reset target state, confirm success envelope, refresh audit. |
| R066 / Users / KYC / referrals | PATCH | `{{apiUrl}}/admin/users/:id/status` | Update user account status | src/services/adminService.ts:147 — updateUserStatus | src/hooks/useAdminApi.ts:108 — useUpdateUserStatus; caller src/app/page.tsx:112 | / → users → status modal | Incorrect integration | Renta.postman_collection.json:6811; src/app/page.tsx:112; src/components/admin/UserActionModal.tsx:154 | F4: pending/banned outside documented accepted statuses; stale form state; no saved success response. | P1 | T3: restrict status transitions to documented values and validate reason/current target. |
| R067 / Audit / statistics | GET | `{{apiUrl}}/admin/audit-logs` | Audit logs | src/services/adminService.ts:241 — getAuditLogs | src/hooks/useAdminApi.ts:199 — useAuditLogs; caller src/app/page.tsx:72 | / → audit / overview | Incorrect integration | Renta.postman_collection.json:6905; src/app/page.tsx:72; src/app/page.tsx:358; src/components/admin/AuditLogsView.tsx:80 | F5: created_at read as timestamp; pagination metadata discarded; filters/errors absent. | P1 | T4: preserve envelope/timestamp and add filters, confirmed pagination, error/retry. |
| R068 / Review moderation | GET | `{{apiUrl}}/admin/reviews/flagged` | Get Flagged reviews | src/services/adminService.ts:387 — getFlaggedReviews | src/hooks/useAdminApi.ts:327 — useFlaggedReviews; no UI caller | None | Service only | Renta.postman_collection.json:7017; src/services/adminService.ts:387; src/hooks/useAdminApi.ts:327; src/app/page.tsx:7; src/components/admin/Sidebar.tsx:16 | Method/path and example envelope represented by service; no reachable screen or loading/error/empty/success workflow. | P1 | T6: add flagged list and confirmed deletion. |
| R069 / Review moderation | GET | `(empty request URL; saved response POST candidate — see R069)` | Unflag a review by review id | None | None | None | Needs backend clarification | Renta.postman_collection.json:7131; src/services/authService.ts:5; src/providers/AuthProvider.tsx:9; src/app/page.tsx:7; src/components/admin/Sidebar.tsx:16 | GET request URL empty; saved response originalRequest is POST /admin/reviews/{{review_id}}/unflag. Conflicting contract; no frontend implementation. | P1 | T6: confirm saved POST contract and correct collection before implementation. |
| R070 / Review moderation | DELETE | `{{apiUrl}}/admin/reviews/{{review_id}}` | DELETE A REVIEW | src/services/adminService.ts:403 — deleteReview | src/hooks/useAdminApi.ts:337 — useDeleteReview; no UI caller | None | Service only | Renta.postman_collection.json:7185; src/services/adminService.ts:403; src/hooks/useAdminApi.ts:337; src/app/page.tsx:7; src/components/admin/Sidebar.tsx:16 | Method/path and example envelope represented by service; no reachable screen or loading/error/empty/success workflow. | P1 | T6: add flagged list and confirmed deletion. |
| R071 / Withdrawal fees | GET | `{{apiUrl}}/admin/billing/fee-settings` | Get Current Withdrawal Fee | src/services/adminService.ts:416 — getWithdrawalFeeSettings | src/hooks/useAdminApi.ts:352 — useWithdrawalFeeSettings; no UI caller | None | Service only | Renta.postman_collection.json:7292; src/services/adminService.ts:416; src/hooks/useAdminApi.ts:352; src/app/page.tsx:7; src/components/admin/Sidebar.tsx:16 | Method/path and example envelope represented by service; no reachable screen or loading/error/empty/success workflow. | P1 | T7: show current config, validate and confirm fee changes. |
| R072 / Withdrawal fees | PUT | `{{apiUrl}}/admin/billing/fee-settings` | Admin Update Withdrawal Fee | src/services/adminService.ts:425 — updateWithdrawalFeeSettings | src/hooks/useAdminApi.ts:360 — useUpdateWithdrawalFeeSettings; no UI caller | None | Service only | Renta.postman_collection.json:7394; src/services/adminService.ts:425; src/hooks/useAdminApi.ts:360; src/app/page.tsx:7; src/components/admin/Sidebar.tsx:16 | Method/path and example envelope represented by service; no reachable screen or loading/error/empty/success workflow. | P1 | T7: show current config, validate and confirm fee changes. |
| R073 / Users / KYC / referrals | POST | `{{apiUrl}}/admin/users/:id/verify` | Verify User Registration Application | src/services/adminService.ts:164 — verifyUser | src/hooks/useAdminApi.ts:129 — useVerifyUserKyc; caller src/app/page.tsx:149 | / → users / verifications → review | Incorrect integration | Renta.postman_collection.json:7516; src/app/page.tsx:149; src/components/admin/KycVerificationQueue.tsx:38; src/components/admin/KycReviewModal.tsx:58 | F3: response is KYC, not AdminUser; review uses list records without detail documents; optional expiry unavailable. | P1 | T3: fetch detail, type KYC result, distinguish unverified/submitted, validate decisions. |
| R074 / Audit / statistics | GET | `{{apiUrl}}/admin/stats` | Admin Stats | src/services/adminService.ts:234 — getStats | src/hooks/useAdminApi.ts:191 — useAdminStats; caller src/app/page.tsx:80 | / → overview metric cards | Incorrect integration | Renta.postman_collection.json:7711; src/app/page.tsx:80; src/components/admin/StatsGrid.tsx:37; src/components/admin/StatsGrid.tsx:49 | F5: expects absent pending_kyc_count/escrow_volume_naira; fabricated fallback figures and growth. | P1 | T4: map documented nested statistics; explicit loading/error; remove unsupported metrics. |
| R134 / Provider approvals | GET | `{{apiUrl}}/admin/service-providers/pending?page=1&limit=20` | List Pending Service Provider Profiles | src/services/adminService.ts:272 — getPendingServiceProviders | src/hooks/useAdminApi.ts:211 — usePendingServiceProviders; no UI caller | None | Service only | Renta.postman_collection.json:15435; src/services/adminService.ts:272; src/hooks/useAdminApi.ts:211; src/app/page.tsx:7; src/components/admin/Sidebar.tsx:16 | Method/path and example envelope represented by service; no reachable screen or loading/error/empty/success workflow. | P1 | T6: add review queue and approve/reject dialog. |
| R135, R136 / Provider approvals | POST | `{{apiUrl}}/admin/service-providers/:id/review` | Review Service Provider Profile (Approve); Review Service Provider Profile (Reject) | src/services/adminService.ts:288 — reviewServiceProvider | src/hooks/useAdminApi.ts:221 — useReviewServiceProvider; no UI caller | None | Service only | Renta.postman_collection.json:15583; Renta.postman_collection.json:15761; src/services/adminService.ts:288; src/hooks/useAdminApi.ts:221; src/app/page.tsx:7; src/components/admin/Sidebar.tsx:16 | No review screen. Documented rejection uses reason; service type also offers undocumented rejection_reason; confirm before use. | P1 | T6: add review queue and approve/reject dialog. |
| R138 / Report moderation | GET | `{{apiUrl}}/admin/reports` | Admin - Moderation Queue (List Reports) | src/services/adminService.ts:308 — getReports | src/hooks/useAdminApi.ts:246 — useAdminReports; no UI caller | None | Service only | Renta.postman_collection.json:15939; src/services/adminService.ts:308; src/hooks/useAdminApi.ts:246; src/app/page.tsx:7; src/components/admin/Sidebar.tsx:16 | No UI caller; status/priority/page/limit match examples; category query is undocumented; priority critical vs urgent discrepancy (F7). | P1 | T6: wire queue/detail/notes/assignment/resolution. |
| R139 / Report moderation | GET | `{{apiUrl}}/admin/reports/{{REPORT_ID}}` | Admin - Get Report 360 Detail | src/services/adminService.ts:327 — getReportById | src/hooks/useAdminApi.ts:254 — useAdminReportDetails; no UI caller | None | Service only | Renta.postman_collection.json:16120; src/services/adminService.ts:327; src/hooks/useAdminApi.ts:254; src/app/page.tsx:7; src/components/admin/Sidebar.tsx:16 | Method/path and example envelope represented by service; no reachable screen or loading/error/empty/success workflow. | P1 | T6: wire queue/detail/notes/assignment/resolution. |
| R140 / Report moderation | POST | `{{apiUrl}}/admin/reports/{{REPORT_ID}}/notes` | Admin - Add Investigation Note | src/services/adminService.ts:338 — addReportNote | src/hooks/useAdminApi.ts:263 — useAddReportNote; no UI caller | None | Service only | Renta.postman_collection.json:16238; src/services/adminService.ts:338; src/hooks/useAdminApi.ts:263; src/app/page.tsx:7; src/components/admin/Sidebar.tsx:16 | Method/path and example envelope represented by service; no reachable screen or loading/error/empty/success workflow. | P1 | T6: wire queue/detail/notes/assignment/resolution. |
| R141 / Report moderation | POST | `{{apiUrl}}/admin/reports/{{REPORT_ID}}/resolve` | Admin - Resolve Report | src/services/adminService.ts:354 — resolveReport | src/hooks/useAdminApi.ts:283 — useResolveReport; no UI caller | None | Service only | Renta.postman_collection.json:16398; src/services/adminService.ts:354; src/hooks/useAdminApi.ts:283; src/app/page.tsx:7; src/components/admin/Sidebar.tsx:16 | No resolution UI; punitive action_taken values and transition validation not exhaustively documented. | P1 | T6: wire queue/detail/notes/assignment/resolution. |
| R142 / Report moderation | POST | `{{apiUrl}}/admin/reports/{{REPORT_ID}}/assign` | Admin - Assign Report | src/services/adminService.ts:370 — assignReport | src/hooks/useAdminApi.ts:303 — useAssignReport; no UI caller | None | Service only | Renta.postman_collection.json:16558; src/services/adminService.ts:370; src/hooks/useAdminApi.ts:303; src/app/page.tsx:7; src/components/admin/Sidebar.tsx:16 | Method/path and example envelope represented by service; no reachable screen or loading/error/empty/success workflow. | P1 | T6: wire queue/detail/notes/assignment/resolution. |
| R156 / Billing / state pricing | GET | `{{apiUrl}}/admin/billing/services` | 1. Admin - List Platform Services | src/services/adminService.ts:444 — getBillingServices | src/hooks/useAdminApi.ts:378 — useBillingServices; no UI caller | None | Service only | Renta.postman_collection.json:18744; src/services/adminService.ts:444; src/hooks/useAdminApi.ts:378; src/app/page.tsx:7; src/components/admin/Sidebar.tsx:16 | Method/path and example envelope represented by service; no reachable screen or loading/error/empty/success workflow. | P1 | T7: add services/plans/state-price configuration. |
| R157 / Billing / state pricing | PATCH | `{{apiUrl}}/admin/billing/services/{{service}}/monetization` | 2. Admin - Toggle Service Monetization (Kill Switch) | src/services/adminService.ts:453 — toggleServiceMonetization | src/hooks/useAdminApi.ts:386 — useToggleServiceMonetization; no UI caller | None | Service only | Renta.postman_collection.json:18851; src/services/adminService.ts:453; src/hooks/useAdminApi.ts:386; src/app/page.tsx:7; src/components/admin/Sidebar.tsx:16 | Method/path and example envelope represented by service; no reachable screen or loading/error/empty/success workflow. | P1 | T7: add services/plans/state-price configuration. |
| R158 / Billing / state pricing | POST | `{{apiUrl}}/admin/billing/plans` | 3.0 Admin Create Plan | src/services/adminService.ts:476 — createBillingPlan | src/hooks/useAdminApi.ts:413 — useCreateBillingPlan; no UI caller | None | Service only | Renta.postman_collection.json:19006; src/services/adminService.ts:476; src/hooks/useAdminApi.ts:413; src/app/page.tsx:7; src/components/admin/Sidebar.tsx:16 | Method/path and example envelope represented by service; no reachable screen or loading/error/empty/success workflow. | P1 | T7: add services/plans/state-price configuration. |
| R159 / Billing / state pricing | GET | `{{apiUrl}}/admin/billing/plans` | 3.1 Admin - List All Plans | src/services/adminService.ts:469 — getBillingPlans | src/hooks/useAdminApi.ts:405 — useBillingPlans; no UI caller | None | Service only | Renta.postman_collection.json:19135; src/services/adminService.ts:469; src/hooks/useAdminApi.ts:405; src/app/page.tsx:7; src/components/admin/Sidebar.tsx:16 | Method/path and example envelope represented by service; no reachable screen or loading/error/empty/success workflow. | P1 | T7: add services/plans/state-price configuration. |
| R160, R163 / Billing / state pricing | PUT | `{{apiUrl}}/admin/billing/plans/pln_jp_weekly_01/prices/Rivers`; `{{apiUrl}}/admin/billing/plans/{{plan_id}}/prices/{{state}}` | 4. Admin - Set State Price Override (Rivers); Set and Update State Plan Pricing | src/services/adminService.ts:499 — setStatePrice | src/hooks/useAdminApi.ts:436 — useSetStatePrice; no UI caller | None | Service only | Renta.postman_collection.json:19252; Renta.postman_collection.json:19639; src/services/adminService.ts:499; src/hooks/useAdminApi.ts:436; src/app/page.tsx:7; src/components/admin/Sidebar.tsx:16 | No configuration UI; generic service covers both literal and parameterized examples; state/plan path segments are unencoded (F7). | P1 | T7: add services/plans/state-price configuration. |
| R161, R164 / Billing / state pricing | DELETE | `{{apiUrl}}/admin/billing/plans/{{plan_id}}/prices/lagos`; `{{apiUrl}}/admin/billing/plans/{{plan_id}}/prices/{{state}}` | 5. Admin - Delete State Price Override; Delete - State pricing plan | src/services/adminService.ts:516 — deleteStatePrice | src/hooks/useAdminApi.ts:460 — useDeleteStatePrice; no UI caller | None | Service only | Renta.postman_collection.json:19405; Renta.postman_collection.json:19822; src/services/adminService.ts:516; src/hooks/useAdminApi.ts:460; src/app/page.tsx:7; src/components/admin/Sidebar.tsx:16 | No configuration UI; generic service covers both literal and parameterized examples; state/plan path segments are unencoded (F7). | P1 | T7: add services/plans/state-price configuration. |
| R162 / Billing / state pricing | GET | `{{apiUrl}}/admin/billing/plans/{{plan_id}}/prices` | List State Billing Plans with prices | src/services/adminService.ts:488 — getStatePrices | src/hooks/useAdminApi.ts:427 — usePlanStatePrices; no UI caller | None | Service only | Renta.postman_collection.json:19531; src/services/adminService.ts:488; src/hooks/useAdminApi.ts:427; src/app/page.tsx:7; src/components/admin/Sidebar.tsx:16 | Method/path and example envelope represented by service; no reachable screen or loading/error/empty/success workflow. | P1 | T7: add services/plans/state-price configuration. |
| R183 / Users / KYC / referrals | PATCH | `{{apiUrl}}/admin/users/{{TARGET_USER_ID}}/referral-code` | Assign Customer Custom Referral Code | src/services/adminService.ts:187 — assignReferralCode | src/hooks/useAdminApi.ts:148 — useAssignReferralCode; caller src/app/page.tsx:131 | / → users → referral modal | Partially implemented | Renta.postman_collection.json:22116; src/app/page.tsx:131; src/components/admin/UserActionModal.tsx:28; src/components/admin/UserActionModal.tsx:52 | Correct PATCH and referral_code/reason; toasts/invalidation exist. F4: mounted modal retains old/default fields; audit remains stale. | P1 | T3: reset per user/action, preserve confirmed target and refresh audit after assignment. |

### Shared supporting

| IDs / module | Method | Documented endpoint path(s) | Purpose | API service file/function | Hook / calling component | Admin screen / visible result | Status | Evidence | Missing behavior / mismatch | Priority | Recommended action |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| R001 / Account / authentication | POST | `{{apiUrl}}/auth/email/send-otp` | Send Email OTP (Public) | None | None | None | Missing | Renta.postman_collection.json:18; src/services/authService.ts:5; src/providers/AuthProvider.tsx:9; src/app/page.tsx:7; src/components/admin/Sidebar.tsx:16 | No service or screen for this documented supporting operation. | P0 | T2: implement correct public/authenticated verification or recovery chain; do not reuse phone path for email. |
| R002 / Account / authentication | POST | `{{apiUrl}}/auth/email/verify-otp` | Verify Email OTP (Public) | None | None | None | Missing | Renta.postman_collection.json:52; src/services/authService.ts:5; src/providers/AuthProvider.tsx:9; src/app/page.tsx:7; src/components/admin/Sidebar.tsx:16 | No service or screen for this documented supporting operation. | P0 | T2: implement correct public/authenticated verification or recovery chain; do not reuse phone path for email. |
| R003 / Account / authentication | POST | `{{apiUrl}}/auth/phone/send-otp` | Send OTP To Phone Number | src/services/authService.ts:36 — sendOtp | src/app/verify-otp/page.tsx:55 | /verify-otp | Partially implemented | Renta.postman_collection.json:102; src/app/verify-otp/page.tsx:55; src/services/authService.ts:36 | F2: correct phone path but UI conflates email, optional phone and authenticated verification; no refreshed user flags. | P0 | T1/T2: align authentication and verified identity before protected workflows. |
| R004 / Account / authentication | POST | `{{apiUrl}}/auth/phone/verify-otp` | Verify OTP to Phone Number | src/services/authService.ts:46 — verifyOtp | src/app/verify-otp/page.tsx:19 | /verify-otp | Incorrect integration | Renta.postman_collection.json:186; src/app/verify-otp/page.tsx:19; src/services/authService.ts:46 | F2: sends otp_code instead of otp; wrong response type, optional phone/email conflation and no identity refresh. | P0 | T1/T2: align authentication and verified identity before protected workflows. |
| R005 / Account / authentication | POST | `{{apiUrl}}/auth/forgot-password` | Initiate Token Request | None | None | None | Missing | Renta.postman_collection.json:370; src/services/authService.ts:5; src/providers/AuthProvider.tsx:9; src/app/page.tsx:7; src/components/admin/Sidebar.tsx:16 | No service or screen for this documented supporting operation. | P0 | T2: implement correct public/authenticated verification or recovery chain; do not reuse phone path for email. |
| R006 / Account / authentication | POST | `{{apiUrl}}/auth/forgot-password/verify-otp` | Verify OTP | None | None | None | Missing | Renta.postman_collection.json:527; src/services/authService.ts:5; src/providers/AuthProvider.tsx:9; src/app/page.tsx:7; src/components/admin/Sidebar.tsx:16 | No service or screen for this documented supporting operation. | P0 | T2: implement correct public/authenticated verification or recovery chain; do not reuse phone path for email. |
| R007 / Account / authentication | POST | `{{apiUrl}}/auth/reset-password` | Reset Password | None | None | None | Missing | Renta.postman_collection.json:721; src/services/authService.ts:5; src/providers/AuthProvider.tsx:9; src/app/page.tsx:7; src/components/admin/Sidebar.tsx:16 | No service or screen for this documented supporting operation. | P0 | T2: implement correct public/authenticated verification or recovery chain; do not reuse phone path for email. |
| R008 / Account / authentication | POST | `{{apiUrl}}/auth/register` | Register An Account | src/services/authService.ts:19 — register | src/app/signup/page.tsx:40 | /signup | Incorrect integration | Renta.postman_collection.json:881; src/app/signup/page.tsx:40; src/services/authService.ts:19 | F2: unsupported role admin is hardcoded into public signup; allowed roles exclude admin. | P0 | T1/T2: align authentication and verified identity before protected workflows. |
| R009 / Account / authentication | POST | `{{apiUrl}}/user/email/send-otp` | Send Email OTP (Authenticated User) | None | None | None | Missing | Renta.postman_collection.json:1072; src/services/authService.ts:5; src/providers/AuthProvider.tsx:9; src/app/page.tsx:7; src/components/admin/Sidebar.tsx:16 | No service or screen for this documented supporting operation. | P0 | T2: implement correct public/authenticated verification or recovery chain; do not reuse phone path for email. |
| R010 / Account / authentication | POST | `{{apiUrl}}/user/email/verify-otp` | Verify Email OTP (Authenticated User) | None | None | None | Missing | Renta.postman_collection.json:1243; src/services/authService.ts:5; src/providers/AuthProvider.tsx:9; src/app/page.tsx:7; src/components/admin/Sidebar.tsx:16 | No service or screen for this documented supporting operation. | P0 | T2: implement correct public/authenticated verification or recovery chain; do not reuse phone path for email. |
| R011 / Account / authentication | POST | `{{apiUrl}}/user/phone/send-otp` | Send Phone OTP (Authenticated User) | None | None | None | Missing | Renta.postman_collection.json:1403; src/services/authService.ts:5; src/providers/AuthProvider.tsx:9; src/app/page.tsx:7; src/components/admin/Sidebar.tsx:16 | No service or screen for this documented supporting operation. | P0 | T2: implement correct public/authenticated verification or recovery chain; do not reuse phone path for email. |
| R012 / Account / authentication | POST | `{{apiUrl}}/user/phone/verify-otp` | Verify Phone OTP (Authenticated User) | None | None | None | Missing | Renta.postman_collection.json:1447; src/services/authService.ts:5; src/providers/AuthProvider.tsx:9; src/app/page.tsx:7; src/components/admin/Sidebar.tsx:16 | No service or screen for this documented supporting operation. | P0 | T2: implement correct public/authenticated verification or recovery chain; do not reuse phone path for email. |
| R028 / Account / authentication | GET | `{{apiUrl}}/user/profile` | Get General Profile | None | None | None | Missing | Renta.postman_collection.json:2987; src/services/authService.ts:5; src/providers/AuthProvider.tsx:9; src/app/page.tsx:7; src/components/admin/Sidebar.tsx:16 | No GET /user/profile service; dormant getMe calls undocumented /auth/me. Profile returns active_role, not login role. | P0 | T1: documented profile bootstrap (GET); T10: optional self-profile editor (PATCH), not administrator editing another account. |
| R029 / Account / authentication | PATCH | `{{apiUrl}}/user/profile` | Update Profile KYC Information | None | None | None | Missing | Renta.postman_collection.json:3056; src/services/authService.ts:5; src/providers/AuthProvider.tsx:9; src/app/page.tsx:7; src/components/admin/Sidebar.tsx:16 | No service or screen for this documented supporting operation. | P2 | T1: documented profile bootstrap (GET); T10: optional self-profile editor (PATCH), not administrator editing another account. |
| R031 / Account / authentication | POST | `{{apiUrl}}/auth/login` | Login account | src/services/authService.ts:9 — login | src/providers/AuthProvider.tsx:45 | /login | Partially implemented | Renta.postman_collection.json:3361; src/providers/AuthProvider.tsx:45; src/services/authService.ts:9 | F1: real credential login and error UI, but no admin-role check, expiry/refresh lifecycle, session verification or cache isolation. | P0 | T1/T2: align authentication and verified identity before protected workflows. |
| R032 / Account / authentication | POST | `{{apiUrl}}/auth/logout` | Logout Account | None | AuthProvider.logout (local state only) | Sidebar → Log out | UI only/mock | Renta.postman_collection.json:3540; src/providers/AuthProvider.tsx:83; src/components/admin/Sidebar.tsx:129 | Visible logout only clears localStorage/state; no documented refresh_token logout request or query-cache clearing. | P0 | T2: invalidate backend refresh session and clear client session/query data. |
| R033 / Account / authentication | POST | `{{apiUrl}}/auth/refresh` | Get New Refresh Token | None | None | None | Missing | Renta.postman_collection.json:3624; src/services/authService.ts:5; src/providers/AuthProvider.tsx:9; src/app/page.tsx:7; src/components/admin/Sidebar.tsx:16 | No refresh service; login discards refresh_token/expires_at and client has no expiry recovery. | P0 | T2/T10: add only the documented self-account workflow and explicit user states. |
| R060, R093 / Inspections | POST | `{{apiUrl}}/properties/:property_id/inspection-slots/batch` | Create Booking Slot - Batch Mode Copy; Create Booking Slot - Batch Mode | src/services/adminService.ts:551 — createBatchSlots | src/hooks/useAdminApi.ts:498 — useCreateBatchSlots; caller src/app/page.tsx:47 | / → slots → batch form | Incorrect integration | Renta.postman_collection.json:6108; Renta.postman_collection.json:9897; src/app/page.tsx:47; src/app/page.tsx:164; src/components/admin/InspectionSlotsForm.tsx:42 | F6: missing /properties proxy; stale defaults; no interval/date validation; result slots/count discarded. | P1 | T8: correct forwarding, validate date/time, display created slots and availability. |
| R061 / Properties / landlord discovery | GET | `{{apiUrl}}/landlords/search` | Search Landlords (Protected: Agent / Admin) | None | None | None | Missing | Renta.postman_collection.json:6303; src/services/adminService.ts:60; src/services/adminService.ts:535; src/app/page.tsx:7; src/components/admin/Sidebar.tsx:16 | No property/landlord service, screen, filters, subtype form or operation; current proxy covers only auth/admin. | P2 | T8/T9: property discovery and documented admin/owner actions; retain public sanitation/permission rules. |
| R062 / Properties / landlord discovery | GET | `{{apiUrl}}/landlords/{{sample_landlord_id}}` | Get Public Landlord Profile by ID (Sanitized) | None | None | None | Missing | Renta.postman_collection.json:6438; src/services/adminService.ts:60; src/services/adminService.ts:535; src/app/page.tsx:7; src/components/admin/Sidebar.tsx:16 | No property/landlord service, screen, filters, subtype form or operation; current proxy covers only auth/admin. | P2 | T8/T9: property discovery and documented admin/owner actions; retain public sanitation/permission rules. |
| R079, R080, R081, R082, R083 / Properties / landlord discovery | POST | `{{apiUrl}}/properties` | CREATE LISTING; CREATE LISTING (LAND); CREATE LISTING (COMMERCIAL LISTING); CREATE LISTING (OFFICE); CREATE LISTING (WAREHOUSE) | None | None | None | Missing | Renta.postman_collection.json:8232; Renta.postman_collection.json:8396; Renta.postman_collection.json:8471; Renta.postman_collection.json:8565; Renta.postman_collection.json:8641; src/services/adminService.ts:60; src/services/adminService.ts:535; src/app/page.tsx:7; src/components/admin/Sidebar.tsx:16 | No property/landlord service, screen, filters, subtype form or operation; current proxy covers only auth/admin. | P2 | T8/T9: property discovery and documented admin/owner actions; retain public sanitation/permission rules. |
| R084, R086 / Properties / landlord discovery | GET | `{{apiUrl}}/properties?owner_id={{sample_landlord_id}}`; `{{apiUrl}}/properties` | Filter Listings by Landlord / Owner ID; GET LISTING (PUBLIC) | None | None | None | Missing | Renta.postman_collection.json:8746; Renta.postman_collection.json:8965; src/services/adminService.ts:60; src/services/adminService.ts:535; src/app/page.tsx:7; src/components/admin/Sidebar.tsx:16 | No property/landlord service, screen, filters, subtype form or operation; current proxy covers only auth/admin. | P2 | T8/T9: property discovery and documented admin/owner actions; retain public sanitation/permission rules. |
| R085 / Properties / landlord discovery | PATCH | `{{apiUrl}}/properties/{{property_id}}` | UPDATE LISTING BY ID | None | None | None | Missing | Renta.postman_collection.json:8838; src/services/adminService.ts:60; src/services/adminService.ts:535; src/app/page.tsx:7; src/components/admin/Sidebar.tsx:16 | No property/landlord service, screen, filters, subtype form or operation; current proxy covers only auth/admin. | P2 | T8/T9: property discovery and documented admin/owner actions; retain public sanitation/permission rules. |
| R087 / Properties / landlord discovery | GET | `{{apiUrl}}/properties/:id` | GET LISTING BY PROPERTY ID (PUBLIC) | None | None | None | Missing | Renta.postman_collection.json:9208; src/services/adminService.ts:60; src/services/adminService.ts:535; src/app/page.tsx:7; src/components/admin/Sidebar.tsx:16 | No property/landlord service, screen, filters, subtype form or operation; current proxy covers only auth/admin. | P2 | T8/T9: property discovery and documented admin/owner actions; retain public sanitation/permission rules. |
| R088 / Properties / landlord discovery | GET | `{{apiUrl}}/properties/me` | Fetch OWN Listing (Protected: Agent / Admin / Landlord) | None | None | None | Missing | Renta.postman_collection.json:9364; src/services/adminService.ts:60; src/services/adminService.ts:535; src/app/page.tsx:7; src/components/admin/Sidebar.tsx:16 | No property/landlord service, screen, filters, subtype form or operation; current proxy covers only auth/admin. | P2 | T8/T9: property discovery and documented admin/owner actions; retain public sanitation/permission rules. |
| R089 / Properties / landlord discovery | GET | `{{apiUrl}}/properties/sponsored` | Get Sponsored post | None | None | None | Missing | Renta.postman_collection.json:9549; src/services/adminService.ts:60; src/services/adminService.ts:535; src/app/page.tsx:7; src/components/admin/Sidebar.tsx:16 | No property/landlord service, screen, filters, subtype form or operation; current proxy covers only auth/admin. | P2 | T8/T9: property discovery and documented admin/owner actions; retain public sanitation/permission rules. |
| R090 / Properties / landlord discovery | POST | `{{apiUrl}}/properties/{{property_id}}/boost/prime` | Prime Listing | None | None | None | Needs backend clarification | Renta.postman_collection.json:9609; src/services/adminService.ts:60; src/services/adminService.ts:535; src/app/page.tsx:7; src/components/admin/Sidebar.tsx:16 | Admin-inclusive folder conflicts with owner/assigned-agent boost description; consumes a credit; no global admin override evidenced. | P2 | T9: confirm admin access and credit ownership before proposing a boost action. |
| R091 / Properties / landlord discovery | DELETE | `{{apiUrl}}/properties/{{property_id}}` | DELETE LISTING BY PROPERTY ID | None | None | None | Missing | Renta.postman_collection.json:9715; src/services/adminService.ts:60; src/services/adminService.ts:535; src/app/page.tsx:7; src/components/admin/Sidebar.tsx:16 | No property/landlord service, screen, filters, subtype form or operation; current proxy covers only auth/admin. | P2 | T8/T9: property discovery and documented admin/owner actions; retain public sanitation/permission rules. |
| R092 / Inspections | POST | `{{apiUrl}}/properties/{{property_id}}/inspection-slots` | Create Single Slot | src/services/adminService.ts:535 — createSingleSlot | src/hooks/useAdminApi.ts:481 — useCreateSingleSlot; no UI caller | No single-slot screen; hook unused | Incorrect integration | Renta.postman_collection.json:9817; src/lib/api-client.ts:1; src/components/admin/Sidebar.tsx:16; src/app/page.tsx:338 | F6: current relative /properties URL has no proxy; response typed void; no single-slot action. | P1 | T8: add permitted routing, single form, slot result and availability refresh. |
| R094, R097 / Inspections | GET | `{{apiUrl}}/inspections/:booking_id`; `{{apiUrl}}/inspections/:inspection_id` | Get Inspections  With Booking ID; GET Inspection Details By Inspection ID (Which is the Booking ID) | None | None | None | Missing | Renta.postman_collection.json:10149; Renta.postman_collection.json:10480; src/services/adminService.ts:535; src/hooks/useAdminApi.ts:480; src/app/page.tsx:338 | No inspection-detail/availability read service or UI; only batch write form exists. | P1 | T8: add documented booking detail / availability read, query state and refresh. |
| R101 / Inspections | GET | `{{apiUrl}}/properties/:property_id/inspection-availability` | Get Inspection Availability For a Property By Property ID | None | None | None | Missing | Renta.postman_collection.json:10956; src/services/adminService.ts:535; src/hooks/useAdminApi.ts:480; src/app/page.tsx:338 | No inspection-detail/availability read service or UI; only batch write form exists. | P1 | T8: add documented booking detail / availability read, query state and refresh. |
| R108 / Notifications | GET | `{{apiUrl}}/notifications` | List All User's Notifications | None | None | Header notification bell | UI only/mock | Renta.postman_collection.json:11802; src/components/admin/Header.tsx:68; src/services/authService.ts:5; src/services/adminService.ts:60 | Bell and red unread dot have no handler or query; no real list/unread state. | P2 | T10: current-user notification list/read/read-all with unread reconciliation. |
| R109 / Notifications | PATCH | `{{apiUrl}}/notifications/{{notification_id}}/read` | Mark Notification as read | None | None | None | Missing | Renta.postman_collection.json:11930; src/components/admin/Header.tsx:68; src/services/authService.ts:5; src/services/adminService.ts:60 | No notification service, panel or read mutation. | P2 | T10: current-user notification list/read/read-all with unread reconciliation. |
| R110 / Notifications | PATCH | `{{apiUrl}}/notifications/read-all` | Mark All as READ | None | None | None | Missing | Renta.postman_collection.json:11949; src/components/admin/Header.tsx:68; src/services/authService.ts:5; src/services/adminService.ts:60 | No notification service, panel or read mutation. | P2 | T10: current-user notification list/read/read-all with unread reconciliation. |
| R116 / Jobs | GET | `{{apiUrl}}/jobs` | List Jobs (Browse Public Feed & Filters) | None | None | None | Missing | Renta.postman_collection.json:12719; src/services/adminService.ts:60; src/app/page.tsx:7; src/components/admin/Sidebar.tsx:16 | No job service or screen. Admin authority is explicit for draft-delete/close-applications/cancel only; shared reads support those actions. | P2 | T9: job browse/detail plus documented state-limited admin actions. |
| R117 / Jobs | GET | `{{apiUrl}}/jobs/:id` | Get Job Details | None | None | None | Missing | Renta.postman_collection.json:12949; src/services/adminService.ts:60; src/app/page.tsx:7; src/components/admin/Sidebar.tsx:16 | No job service or screen. Admin authority is explicit for draft-delete/close-applications/cancel only; shared reads support those actions. | P2 | T9: job browse/detail plus documented state-limited admin actions. |
| R120 / Jobs | DELETE | `{{apiUrl}}/jobs/:id` | Delete Draft Job (Owner or Admin Only) | None | None | None | Missing | Renta.postman_collection.json:13400; src/services/adminService.ts:60; src/app/page.tsx:7; src/components/admin/Sidebar.tsx:16 | No job service or screen. Admin authority is explicit for draft-delete/close-applications/cancel only; shared reads support those actions. | P2 | T9: job browse/detail plus documented state-limited admin actions. |
| R122 / Jobs | POST | `{{apiUrl}}/jobs/:id/close-applications` | Close Applications (Owner or Admin) | None | None | None | Missing | Renta.postman_collection.json:13675; src/services/adminService.ts:60; src/app/page.tsx:7; src/components/admin/Sidebar.tsx:16 | No job service or screen. Admin authority is explicit for draft-delete/close-applications/cancel only; shared reads support those actions. | P2 | T9: job browse/detail plus documented state-limited admin actions. |
| R125 / Jobs | POST | `{{apiUrl}}/jobs/:id/cancel` | Cancel Job (Owner or Admin) | None | None | None | Missing | Renta.postman_collection.json:13953; src/services/adminService.ts:60; src/app/page.tsx:7; src/components/admin/Sidebar.tsx:16 | No job service or screen. Admin authority is explicit for draft-delete/close-applications/cancel only; shared reads support those actions. | P2 | T9: job browse/detail plus documented state-limited admin actions. |
| R126 / Jobs | GET | `{{apiUrl}}/jobs/:id/events` | Get Job Audit Events History | None | None | None | Needs backend clarification | Renta.postman_collection.json:14063; src/services/adminService.ts:60; src/app/page.tsx:7; src/components/admin/Sidebar.tsx:16 | Event-history description does not establish administrator access; no service or screen. | P2 | T9: confirm admin read access before adding job audit history. |
| R173 / Subscription scope candidates | GET | `{{apiUrl}}/billing/subscriptions` | 9. Get All Users Subscription | None | None | None | Needs backend clarification | Renta.postman_collection.json:20766; src/services/authService.ts:5; src/providers/AuthProvider.tsx:9; src/app/page.tsx:7; src/components/admin/Sidebar.tsx:16 | Client folder and user-scoped response do not establish global subscription administration; no UI/service. | P2 | T7 dependency: clarify scope, roles, nonempty response schema, and cancellation contract before implementation. |
| R174 / Subscription scope candidates | POST | `{{apiUrl}}/billing/subscriptions/{{demo_subscription_id}}/cancel` | 10. Cancel User Subscription By Subscription ID | None | None | None | Needs backend clarification | Renta.postman_collection.json:20825; src/services/authService.ts:5; src/providers/AuthProvider.tsx:9; src/app/page.tsx:7; src/components/admin/Sidebar.tsx:16 | Client folder and user-scoped response do not establish global subscription administration; no UI/service. | P2 | T7 dependency: clarify scope, roles, nonempty response schema, and cancellation contract before implementation. |
| R185 / Health | GET | `{{baseUrl}}/health` | HEALTH CHECK | None | None | Header API Gateway: Online | UI only/mock | Renta.postman_collection.json:22312; src/components/admin/Header.tsx:62; src/lib/api-client.ts:1 | Static online badge; no health request. Health uses baseUrl/health rather than versioned apiUrl. | P2 | T4: map documented health host, wire real states or remove unsupported badge. |
| R186 / Account / authentication | DELETE | `{{apiUrl}}/user/account` | DELETE ACCOUNT | None | None | None | Missing | Renta.postman_collection.json:22401; src/services/authService.ts:5; src/providers/AuthProvider.tsx:9; src/app/page.tsx:7; src/components/admin/Sidebar.tsx:16 | No self-deletion/restoration service or screen. Optional admin self-account applicability/policy requires confirmation; not deletion of managed users. | P2 | T2/T10: add only the documented self-account workflow and explicit user states. |
| R187 / Account / authentication | POST | `{{apiUrl}}/auth/restore-account` | RESTORE DELETED ACCOUNT | None | None | None | Missing | Renta.postman_collection.json:22519; src/services/authService.ts:5; src/providers/AuthProvider.tsx:9; src/app/page.tsx:7; src/components/admin/Sidebar.tsx:16 | No self-deletion/restoration service or screen. Optional admin self-account applicability/policy requires confirmation; not deletion of managed users. | P2 | T2/T10: add only the documented self-account workflow and explicit user states. |


## 5. Module completeness

**No module is complete end to end.** A matching service/hook is credited separately from usable UI, and no live backend validation is claimed.

| Module | Available unique operations (IDs) | Fully / partial / service-only / incorrect / mock / missing / clarify | Existing pages/components | Missing screens/actions, blocked workflow and concerns |
| --- | --- | --- | --- | --- |
| Account / authentication | 19 — R001, R002, R003, R004, R005, R006, R007, R008, R009, R010, R011, R012, R028, R029, R031, R032, R033, R186, R187 | 0/2/0/2/1/14/0 | Login, signup, verify-OTP pages and AuthProvider | Session validation/refresh/logout, valid provisioning, recovery, channel-specific verification and optional self-account tools; F1/F2. |
| Users / KYC / referrals | 6 — R063, R064, R065, R066, R073, R183 | 0/1/0/5/0/0/0 | Directory, drawer, role/status/referral modals, KYC queue/review | Correct totals, detail/KYC evidence, accepted statuses, mandatory reason, fresh target state, audit refresh; F3/F4. Sensitive ID decisions currently lack detail data. |
| Audit / statistics | 2 — R067, R074 | 0/0/0/2/0/0/0 | Overview cards and audit list | Correct fields, no fabricated numbers, filtered/paginated logs and error states; F5. |
| Ledger | 2 — R013, R014 | 0/0/2/0/0/0/0 | Services and unused hooks only | Ledger list/detail. Read-only audit cannot be performed in UI; no wallet adjustment endpoint. |
| Provider approvals | 2 — R134, R135 | 0/0/2/0/0/0/0 | Services and unused hooks only | Pending queue and approve/reject; profile reviews gate artisan access. |
| Report moderation | 5 — R138, R139, R140, R141, R142 | 0/0/5/0/0/0/0 | Services and unused hooks only | Assignment, notes, 360 detail and resolution; punitive actions require confirmed enum/permission rules. |
| Review moderation | 3 — R068, R069, R070 | 0/0/2/0/0/0/1 | Services and unused hooks only | Flagged review list/delete; unflag method/URL conflict needs resolution. |
| Withdrawal fees | 2 — R071, R072 | 0/0/2/0/0/0/0 | Services and unused hooks only | Fee read/update screen, financial units/ranges, confirmation and stale-data handling. |
| Billing / state pricing | 7 — R156, R157, R158, R159, R160, R161, R162 | 0/0/7/0/0/0/0 | Services and unused hooks only | Services/monetization, plans, state override CRUD; pricing and kill-switch effects require clear confirmation. |
| Properties / landlord discovery | 10 — R061, R062, R079, R084, R085, R087, R088, R089, R090, R091 | 0/0/0/0/0/9/1 | No property/landlord screen | Search/owner selection, property CRUD/subtype forms, public detail; prime credit/admin authority unclear. |
| Inspections | 4 — R093, R092, R094, R101 | 0/0/0/2/0/2/0 | Batch slots form; single-slot service unused | Routing, real property selection, valid dates, single/batch results, availability and booking detail; F6. |
| Jobs | 6 — R116, R117, R120, R122, R125, R126 | 0/0/0/0/0/5/1 | No job screen/service | Browse/detail and draft-delete, close applications, reasoned cancellation; event access unresolved. |
| Notifications | 3 — R108, R109, R110 | 0/0/0/0/1/2/0 | Static header bell | List/read/read-all, real unread state and failure feedback. |
| Health | 1 — R185 | 0/0/0/0/1/0/0 | Static online badge | Actual health result or remove claim; root versus versioned host mapping. |
| Subscription scope candidates | 2 — R173, R174 | 0/0/0/0/0/0/2 | No service/screen | Clarify whether self subscriptions or all users; do not assume global access. |


## 6. Prioritized implementation roadmap — proposed only

All proposed tasks require authenticated admin context for privileged actions and upstream permission checks. Shared/public endpoints retain their documented permissions; UI visibility alone is not authorization. Tests below are proposed, not executed. Establish fixture tests and mocked requests before any authorized staging verification; no production credentials or destructive live testing are needed to validate these changes.

### T1 — Validate administrator sessions before rendering/querying protected UI (P0, Medium)

**The single first task recommended for owner approval.** Existing files: `src/providers/AuthProvider.tsx`, `src/services/authService.ts`, `src/types/auth.ts`, `src/lib/api-client.ts`, `src/hooks/useAdminApi.ts`, `src/app/page.tsx`, `src/providers/QueryProvider.tsx`. Proposed: `src/app/api/v1/user/profile/route.ts`, `src/providers/__tests__/AuthProvider.test.tsx`, `src/services/__tests__/authService.test.ts`. Endpoints: R031 `POST /auth/login`, R028 `GET /user/profile`; use the documented profile route, not `/auth/me`.

Implement bootstrap identity validation, explicit normalization of login `role` versus profile `active_role`, denial of non-admin identities, no admin data queries until validation completes, and cache clearing/cancellation on identity change or logout. Keep access tokens out of logs. Show checking-session, access-denied, session-expired, and retryable-network-error states. Confirm that profile `active_role` identifies administrator authority; stop on an ambiguous role instead of granting access. This task does not invent admin provisioning or change upstream permissions.

Acceptance: mocked valid-admin login/reload enables the dashboard once; tenant role, missing token, expired token, forged cached user, malformed identity, and 403 deny it; network failures show retry; switching users cannot show the previous user's cached data. Manually verify those fixture scenarios on `/` and login without backend mutations. Read the installed Next.js authentication/route-handler guides before implementation. The absence of a test runner is an implementation dependency to resolve with the owner-approved task, not an install performed during this audit.

### T2 — Complete documented auth lifecycle and contact verification (P0, Large; after T1)

Existing: `src/services/authService.ts`, `src/types/auth.ts`, `src/providers/AuthProvider.tsx`, `src/lib/api-client.ts`, `src/app/login/page.tsx`, `src/app/signup/page.tsx`, `src/app/verify-otp/page.tsx`. Proposed: narrowly scoped `src/app/api/v1/user/email/[...path]/route.ts`, `src/app/api/v1/user/phone/[...path]/route.ts`, `src/app/forgot-password/page.tsx`, `src/app/reset-password/page.tsx`, `src/services/__tests__/authLifecycle.test.ts`. Endpoints R001–R012, R032/R033; R186/R187 account deletion/restoration are optional later sub-work and must not block core authentication.

Implement refresh-token rotation/expiry, one refresh in flight, documented logout body and cache cleanup; distinguish public and authenticated email/phone OTP routes, send `otp`, validate phone format, and refresh verified identity after success. Remove the unsupported promise of public admin signup until backend provisioning is documented; do not substitute a guessed provisioning endpoint. Recovery uses email → OTP → reset_token → new password. Decide credential storage/session design explicitly. States: sending, cooldown if backend-defined, invalid/expired OTP, refresh failure, signed-out success. Fixture tests cover 401/403/410/429, refresh races, rejection, and verification flags. Manually verify sign-out/back navigation, verification persistence, and recovery using approved nonproduction accounts only after the mock suite passes.

### T3 — Repair user directory/detail/KYC and account actions (P1, Large; after T1)

Existing: `src/services/adminService.ts`, `src/types/admin.ts`, `src/hooks/useAdminApi.ts`, `src/app/page.tsx`, `src/components/admin/UserManagementTable.tsx`, `UserDetailDrawer.tsx`, `UserFiltersBar.tsx`, `PaginationBar.tsx`, `UserActionModal.tsx`, `KycVerificationQueue.tsx`, `KycReviewModal.tsx`. Proposed: `src/services/__tests__/adminUsers.test.ts`, `src/components/admin/__tests__/UserManagement.test.tsx`. Endpoints R063–R066, R073, R183.

Normalize `total_items`, preserve top-level verification status and `{user,kyc,recent_audit_logs}`, fetch detail before review, restrict status options, require role-change reason per the saved error, reset form state per target/action, and invalidate affected audit/user/stat queries. Add documented filters and explicit loading, error/retry, empty, detail-not-found, submitting, conflict, and success states. Do not approve on missing documents presented as a loaded record; confirm submission/verification semantics and optional expiry with backend. Test pagination beyond page one, null KYC, verified/unverified users, modal target switching, reason validation, rejection, and stale refetches. Manually inspect a fixture user's document, reject with a reason, and verify refreshed rows/audit feedback without claiming live success.

### T4 — Correct overview, audit trail, and health states (P1, Medium; after T1/T3 contracts)

Existing: `src/services/adminService.ts`, `src/types/admin.ts`, `src/hooks/useAdminApi.ts`, `src/app/page.tsx`, `src/components/admin/StatsGrid.tsx`, `AuditLogsView.tsx`, `Header.tsx`. Proposed: `src/services/healthService.ts`, `src/app/api/health/route.ts`, `src/components/admin/__tests__/AuditAndStats.test.tsx`. Endpoints R067/R074/R185. The health endpoint is `{{baseUrl}}/health`, outside the versioned API: confirm host mapping before configuring a proxy.

Use `verifications.pending`, retain audit `created_at` and pagination metadata, expose documented filters, confirm page/limit request support, and remove fabricated revenue/escrow/growth metrics. Refresh waits for results and includes audit. Health shows unknown/checking/offline/online based on a real result, or remove the unsupported indicator until mapped. Test exact saved fixtures, missing optional fields, query errors versus genuine empty data, audit pagination/filter reset, and unknown health. Manually simulate offline and failed requests; verify no invented totals or “no records” claims appear during failures.

### T5 — Add read-only financial ledger (P1, Medium; after T1)

Existing: `src/services/adminService.ts`, `src/hooks/useAdminApi.ts`, `src/types/admin.ts`, `src/app/page.tsx`, `src/components/admin/Sidebar.tsx`. Proposed: `src/components/admin/LedgerView.tsx`, `LedgerDetailDrawer.tsx`, `src/components/admin/__tests__/LedgerView.test.tsx`. Endpoints R013/R014. Provide list pagination and transaction detail with reference, user, entry type/category, amount, fees, net, currency, status, and source entity. Confirm monetary units/rounding before formatting; no wallet adjustment endpoint is documented.

States: loading, no transactions, failed page/retry, missing transaction, forbidden, successful detail. Test exact envelope, page totals, negative/zero values, currencies, 403/404. Manually browse fixture pages/open details and verify values agree; no financial mutation or invented export endpoint.

### T6 — Add provider approval queue and moderation workbench (P1, Large; after T1/T3/T4)

Existing: `src/services/adminService.ts`, `src/hooks/useAdminApi.ts`, `src/types/admin.ts`, `src/app/page.tsx`, `src/components/admin/Sidebar.tsx`. Proposed: `src/components/admin/ProviderApprovalQueue.tsx`, `ProviderReviewModal.tsx`, `ReportsView.tsx`, `ReportDetailDrawer.tsx`, `FlaggedReviewsView.tsx`, `src/components/admin/__tests__/Moderation.test.tsx`. Endpoints R134–R142, R068/R070; R069 remains blocked until a correct contract is supplied.

Show certification/profile review, approve/reject with documented `reason`, report queue and 360 detail, assignment, notes, resolved/dismissed decisions, and flagged-review deletion confirmation. Confirm permitted priorities, punitive `action_taken` values and assignment eligibility; no free-form escalation or invented unflag request. Refresh related users, queues, details, and audits after decisions. States: loading, empty, stale target/conflict, forbidden, missing entity, submission errors, success. Test 403/404, target switching, reason requirements, duplicate submission, note ordering, and invalidation. Manually perform fixture approval/rejection and report assignment→note→resolution, then inspect audit results.

### T7 — Add withdrawal-fee and billing configuration (P1, Large; after T1/T4)

Existing: `src/services/adminService.ts`, `src/types/admin.ts`, `src/hooks/useAdminApi.ts`, `src/app/page.tsx`, `src/components/admin/Sidebar.tsx`. Proposed: `src/components/admin/BillingSettingsView.tsx`, `BillingPlanForm.tsx`, `StatePricingTable.tsx`, `WithdrawalFeeForm.tsx`, `src/components/admin/__tests__/BillingSettings.test.tsx`. Endpoints R071/R072 and R156–R164; exclude R173/R174 until global-admin versus self-service scope is settled.

Read services/plans/current fees first; implement monetization confirmation, plan creation, state-price list/upsert/delete, and fee updates. Confirm financial units, percentage ranges, service/billing-type enums, and concurrency expectations. Encode state/plan path segments; preserve optional currency/active semantics. States: loading, no plans/overrides, validation errors, forbidden, stale/conflicting config, saving and success. Test literal/generic duplicate pricing examples, spaces in state names, price validation, delete-not-found, and query invalidation. Manually review fixture before/after prices and kill-switch impact before confirming; no live monetary changes during audit.

### T8 — Restore inspection scheduling and property discovery (P1, Large; after T1/T3)

Existing: `src/services/adminService.ts`, `src/hooks/useAdminApi.ts`, `src/types/admin.ts`, `src/app/page.tsx`, `src/components/admin/InspectionSlotsForm.tsx`. Proposed: `src/services/propertyService.ts`, `src/app/api/v1/properties/route.ts`, `src/app/api/v1/properties/[...path]/route.ts`, `src/app/api/v1/inspections/[...path]/route.ts`, `src/components/admin/PropertyPicker.tsx`, `InspectionAvailabilityView.tsx`, `InspectionDetailDrawer.tsx`, `src/components/admin/__tests__/Inspections.test.tsx`. Endpoints R084/R086/R087 for selection, R092/R093 single/batch, R094/R097 detail, R101 availability.

Add restricted forwarding for the required documented methods, property selection, current/future dates, valid ordered times and positive durations, optional breaks, returned slot count/details, and availability refetch. Confirm timezone, overlap, and admin ownership rules. States: searching/no properties, availability loading/empty, forbidden/not found, validation/submission error, created summary. Test default relative routing, exact payloads, past-date rejection, 403, created slots and invalidation. Manually select a fixture property, create single/batch slots, and verify displayed availability/details; no actual bookings required.

### T9 — Add documented property and job administration (P2, Large; after T1/T6/T8)

Existing: `src/app/page.tsx`, `src/components/admin/Sidebar.tsx`; reuse `src/services/propertyService.ts` proposed in T8. Proposed: `src/services/jobService.ts`, `src/services/landlordService.ts`, `src/components/admin/PropertiesView.tsx`, `PropertyForm.tsx`, `JobsView.tsx`, extend `src/app/api/v1/properties/route.ts` from T8, `src/app/api/v1/jobs/route.ts`, `src/app/api/v1/jobs/[...path]/route.ts`, `src/app/api/v1/landlords/[...path]/route.ts`, `src/components/admin/__tests__/PropertyAndJobAdmin.test.tsx`. Endpoints R061/R062, R079–R089/R091, R116/R117/R120/R122/R125; R090/R126 remain conditional on permission clarification.

Use documented property subtype bodies, partial-update rules, positive price/nonblank description, owner/agent assignment, and soft-delete reason. Support landlord search/pagination and sanitized profile. Job admin actions are draft-only delete, close applications, and cancel with mandatory reason in the documented allowed states; other owner/artisan lifecycle actions are not automatically admin functions. No upload API is documented, so accept existing URLs only until an upload contract exists. States: list/detail loading/error/empty, invalid form, conflict/forbidden, confirmation, success. Test subtype fixtures, PATCH preservation, owner/admin access failures, draft-only deletion, cancellation states/reason, and public job redaction. Manually verify each fixture transition and read-after-write result.

### T10 — Complete supporting notifications and optional self-account features (P2, Medium; after T1/T2)

Existing: `src/components/admin/Header.tsx`, `src/services/authService.ts`, `src/types/auth.ts`. Proposed: `src/services/notificationService.ts`, `src/components/admin/NotificationsPanel.tsx`, `src/app/api/v1/notifications/route.ts`, `src/app/api/v1/notifications/[...path]/route.ts`, `src/app/account/page.tsx`, `src/app/api/v1/user/account/route.ts`, `src/app/api/v1/user/profile/route.ts` (extend T1), `src/components/admin/__tests__/AccountSupport.test.tsx`. Endpoints R108–R110; optional R029/R186/R187.

Wire notification unread state/list/read/read-all to the current authenticated user. For optional self-profile/deletion/restoration, preserve the documented payload and distinguish self-account operations from admin deletion of others; confirmation must identify the current account and cannot be used as a bulk management tool. Retention/restoration policy and admin-specific applicability require backend/product confirmation. States: loading, empty, read failure/retry, account-validation/forbidden errors, explicit confirmation, success. Tests cover unread reconciliation, failed mutation rollback, logout cache clearing, password field omission, and no accidental cross-user targeting. Manual checks use fixtures for destructive self-account flows.

## 7. Contract inventory and environment dependencies

Collection bearer authentication is `{{access_token}}`. No folder-level auth override was found. Requests may add explicit `Authorization` headers using `{{admin_access_token}}`, `{{artisan_access_token}}`, `{{TOKEN}}`, `{{token}}`, or `{{tenant_access_token}}`; duplicate inherited/header sources need consolidation in a future collection revision. Public auth/property descriptions can coexist with inherited bearer auth: that does not make these public routes admin-only. Required versus optional fields are authoritative only where explicitly documented; saved JSON values are examples, not exhaustive validation schemas.

The inventory below retains complete raw paths, structured URL path/query variables (including disabled examples), request headers/auth, body examples, source locations, and every saved response status/shape. Responses are structural observations, not inferred TypeScript contracts. Empty arrays and nulls do not establish item schemas. Request bodies preserve comments and Postman templates; commented JSON is not a wire-ready payload. Descriptions containing field requirements are referenced exactly, with relevant validation/access notes extracted. Secrets/credential literals are redacted; variable names remain available for tracing dependencies.

Collection variable keys (values omitted; not used for testing):

`CONVERSATION_ID`, `MESSAGE_ID`, `RECIPIENT_ID`, `REPORT_ID`, `TARGET_USER_ID`, `access_token`, `admin_id`, `artisan_user_id`, `bank_id`, `bearer_token_0m7a`, `booking_id`, `debug_otp`, `fg_email`, `inspection_id`, `job_id`, `owner_id`, `password`, `phone_number`, `plan_id`, `property_id`, `reference`, `referral_code`, `refresh_token`, `reset_token`, `review_id`, `review_target_id`, `review_target_type`, `service`, `slot_id`, `state`, `target_property_id`, `target_type`, `tenancy_id`, `test_account_number`, `test_bank_account`, `test_bank_account_id`, `test_bank_code`, `test_ledger_id`, `test_reference`, `test_transaction_id`, `user_id`, `user_role`.

Executable-request templates not defined as collection variables (require environment/global/local definitions; `$...` are Postman dynamic generators):

`$randomAbstractImage`, `$randomCatchPhraseDescriptor`, `$randomCompanyName`, `$randomEmail`, `$randomFullName`, `$randomImageUrl`, `$randomJobDescriptor`, `$randomLoremLines`, `$randomPhoneNumber`, `$randomStreetAddress`, `$randomUUID`, `$randomWords`, `ADMIN_TOKEN`, `TOKEN`, `USER_TOKEN`, `admin_access_token`, `agent_id`, `apiUrl`, `application_id`, `artisan_access_token`, `baseUrl`, `boost_plan_id`, `demo_subscription_id`, `email`, `notification_id`, `paystack_signature`, `sample_alert_id`, `sample_landlord_id`, `tenant_access_token`, `token`.

Additional templates present only in descriptions/saved responses or other metadata and not defined at collection scope:

`PROPERTY_ID`, `base_url`, `otp`, `target_id`.

`apiUrl` and `baseUrl` are unresolved in the exported collection. Request descriptions sometimes use `baseUrl/api/v1`, `base_url`, and alternative domain examples. Runtime uses the local environment/proxy configuration described above; literal host parity cannot be established from the collection alone.

Scripts that write variables (read only during this audit):

- R003: `pm.collectionVariables.set("debug_otp", pm.response.json().data.debug_otp); pm.collectionVariables.set("phone_number", pm.response.json().data.phone_number);`.
- R005: `pm.collectionVariables.set("fg_email", pm.response.json().data.email); pm.collectionVariables.set("debug_otp", pm.response.json().data.debug_otp);`.
- R006: `pm.collectionVariables.set("reset_token", pm.response.json().data.reset_token)`.
- R009: `pm.collectionVariables.set("debug_otp", pm.response.json().data.debug_otp)`.
- R024: `pm.collectionVariables.set("reference", pm.response.json().data.reference);`.
- R031: `pm.collectionVariables.set("access_token", pm.response.json().data.access_token); pm.environment.set("access_token", pm.collectionVariables.get("access_token")); pm.collectionVariables.set("refresh_token", pm.response.json().data.refresh_token); pm.collectionVariables.set("user_id", pm.response.json().data.user.id);`.
- R033: `pm.collectionVariables.set("access_token", pm.response.json().data.access_token); pm.collectionVariables.set("refresh_token", pm.response.json().data.refresh_token);`.

Login writes access_token into both collection and environment scopes; refresh updates collection scope only. A previously set environment token can shadow a refreshed collection token. This is a Postman execution dependency, separate from frontend refresh-token support. No scripts were executed.


## Appendix A. Every original Postman request, recursively extracted

### R001 — Send Email OTP (Public)

- Folder/module: **ONBOARDING/Email Verification**. Source: `Renta.postman_collection.json:16`; request: `Renta.postman_collection.json:18`.
- Scope: **Shared supporting**; normalized group `POST /auth/email/send-otp`; status **Missing**. All aliases: R001.
- Request: **POST** `{{apiUrl}}/auth/email/send-otp`.
- Path parameters: none explicit. URL variable definitions: `[]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[{"key":"Content-Type","value":"application/json"}]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `apiUrl`.
- Description/validation source: `Renta.postman_collection.json:46`. Example presence alone does not establish requiredness.
- Documented access/validation notes (selected prose/table rows, no inferred schema):

  > Public / unauthenticated endpoint to request a 6-digit email OTP. Enforces a 60-second cooldown throttling.

- Body mode: `raw`; options: `{"raw":{"language":"json"}}`. Fields/examples below include optional commented fields and Postman templates; credentials/contact literals sanitized.

```text
{
    "email": "example@example.com"
}
```

Saved responses: **none**; status codes and response schema unspecified.


### R002 — Verify Email OTP (Public)

- Folder/module: **ONBOARDING/Email Verification**. Source: `Renta.postman_collection.json:50`; request: `Renta.postman_collection.json:52`.
- Scope: **Shared supporting**; normalized group `POST /auth/email/verify-otp`; status **Missing**. All aliases: R002.
- Request: **POST** `{{apiUrl}}/auth/email/verify-otp`.
- Path parameters: none explicit. URL variable definitions: `[]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[{"key":"Content-Type","value":"application/json"}]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `apiUrl`.
- Description/validation source: `Renta.postman_collection.json:80`. Example presence alone does not establish requiredness.
- Documented access/validation notes (selected prose/table rows, no inferred schema):

  > Public endpoint to confirm an email OTP. In Dev Mock mode, replace 123456 with the debug_otp returned by the send-otp call or printed in server logs.

- Body mode: `raw`; options: `{"raw":{"language":"json"}}`. Fields/examples below include optional commented fields and Postman templates; credentials/contact literals sanitized.

```text
{
  "email": "example@example.com",
  "otp": "<redacted credential example>"
}
```

Saved responses: **none**; status codes and response schema unspecified.


### R003 — Send OTP To Phone Number

- Folder/module: **ONBOARDING/Phone Number verification**. Source: `Renta.postman_collection.json:89`; request: `Renta.postman_collection.json:102`.
- Scope: **Shared supporting**; normalized group `POST /auth/phone/send-otp`; status **Partially implemented**. All aliases: R003.
- Request: **POST** `{{apiUrl}}/auth/phone/send-otp`.
- Path parameters: none explicit. URL variable definitions: `[]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `apiUrl`, `phone_number`.
- Description/validation source: `Renta.postman_collection.json:125`. Example presence alone does not establish requiredness.
- Documented access/validation notes (selected prose/table rows, no inferred schema):

  > Sends a One-Time Password (OTP) to the specified phone number as part of the authentication flow. This endpoint is typically used to initiate phone-based verification or login.
  > | Parameter | Type | Required | Description |
  > | `phone_number` | string | ✅ Yes | The recipient's phone number in **international format** (e.g. `+2348123456789`). Must include the country code prefixed with `+`. |
  > - The phone number **must** be provided in international format (e.g. `+2348123456789`). Numbers without the country code or `+` prefix will not be accepted.

- Body mode: `raw`; options: `{"raw":{"language":"json"}}`. Fields/examples below include optional commented fields and Postman templates; credentials/contact literals sanitized.

```text
{
    "phone_number": "{{phone_number}}" // format should be in +2348123456789
}
```

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **200 OK** — SUCCESS; `Renta.postman_collection.json:128`. Saved original request: `POST {{apiUrl}}/auth/phone/send-otp`.
  Outcome: `{"success":true,"message":"Verification code sent successfully"}`.
  Response structure: `{"success":"boolean","message":"string","data":{"phone_number":"string","expires_in_seconds":"integer","debug_otp":"string"}}`.

### R004 — Verify OTP to Phone Number

- Folder/module: **ONBOARDING/Phone Number verification**. Source: `Renta.postman_collection.json:184`; request: `Renta.postman_collection.json:186`.
- Scope: **Shared supporting**; normalized group `POST /auth/phone/verify-otp`; status **Incorrect integration**. All aliases: R004.
- Request: **POST** `{{apiUrl}}/auth/phone/verify-otp`.
- Path parameters: none explicit. URL variable definitions: `[]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `apiUrl`, `debug_otp`, `phone_number`.
- Description/validation source: `Renta.postman_collection.json:209`. Example presence alone does not establish requiredness.
- Documented access/validation notes (selected prose/table rows, no inferred schema):

  > ## Verify OTP to Phone Number
  > Verifies a one-time password (OTP) sent to a user's phone number as part of the phone-based authentication flow.
  > | Field | Type | Required | Description |
  > | Status | Meaning |
  > | `200 OK` | OTP verified successfully. |
  > | `410 Gone` | OTP code was not found or has expired. |

- Body mode: `raw`; options: `{"raw":{"language":"json"}}`. Fields/examples below include optional commented fields and Postman templates; credentials/contact literals sanitized.

```text
{
    "phone_number": "{{phone_number}}",
    "otp": "{{debug_otp}}"
}
```

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **410 Gone** — ERROR - Code not found or expired; `Renta.postman_collection.json:212`. Saved original request: `POST {{apiUrl}}/auth/phone/verify-otp`.
  Outcome: `{"success":false,"error":"verification code not found or expired"}`.
  Response structure: `{"success":"boolean","error":"string"}`.
- **410 Gone** — Verify OTP to Phone Number; `Renta.postman_collection.json:258`. Saved original request: `POST {{apiUrl}}/auth/phone/verify-otp`.
  Outcome: `{"success":false,"error":"verification code not found or expired"}`.
  Response structure: `{"success":"boolean","error":"string"}`.
- **200 OK** — SUCCESS; `Renta.postman_collection.json:304`. Saved original request: `POST {{apiUrl}}/auth/phone/verify-otp`.
  Outcome: `{"success":true,"message":"Phone number verified successfully"}`.
  Response structure: `{"success":"boolean","message":"string","data":{"is_phone_verified":"boolean"}}`.

### R005 — Initiate Token Request

- Folder/module: **ONBOARDING/Forgot Password**. Source: `Renta.postman_collection.json:357`; request: `Renta.postman_collection.json:370`.
- Scope: **Shared supporting**; normalized group `POST /auth/forgot-password`; status **Missing**. All aliases: R005.
- Request: **POST** `{{apiUrl}}/auth/forgot-password`.
- Path parameters: none explicit. URL variable definitions: `[]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `apiUrl`.
- Body mode: `raw`; options: `{"raw":{"language":"json"}}`. Fields/examples below include optional commented fields and Postman templates; credentials/contact literals sanitized.

```text
{
    "email": "example@example.com"
}
```

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **200 OK** — 200 OK; `Renta.postman_collection.json:394`. Saved original request: `POST {{apiUrl}}/auth/forgot-password`.
  Outcome: `{"success":true,"message":"If an account is associated with this email, a verification code has been sent."}`.
  Response structure: `{"success":"boolean","message":"string","data":{"email":"string","expires_in_seconds":"integer"}}`.
- **429 Too Many Requests** — 429 - Too Many Request; `Renta.postman_collection.json:451`. Saved original request: `POST {{apiUrl}}/auth/forgot-password`.
  Outcome: `{"success":false,"error":"Too many password reset requests for this email. Please try again in 58 minutes."}`.
  Response structure: `{"success":"boolean","error":"string"}`.

### R006 — Verify OTP

- Folder/module: **ONBOARDING/Forgot Password**. Source: `Renta.postman_collection.json:514`; request: `Renta.postman_collection.json:527`.
- Scope: **Shared supporting**; normalized group `POST /auth/forgot-password/verify-otp`; status **Missing**. All aliases: R006.
- Request: **POST** `{{apiUrl}}/auth/forgot-password/verify-otp`.
- Path parameters: none explicit. URL variable definitions: `[]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `apiUrl`, `debug_otp`, `fg_email`.
- Body mode: `raw`; options: `{"raw":{"language":"json"}}`. Fields/examples below include optional commented fields and Postman templates; credentials/contact literals sanitized.

```text
{
    "email": "{{fg_email}}",
    "otp": "{{debug_otp}}"
}
```

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **200 OK** — 200 - Success; `Renta.postman_collection.json:552`. Saved original request: `POST {{apiUrl}}/auth/forgot-password/verify-otp`.
  Outcome: `{"success":true,"message":"Verification code confirmed successfully"}`.
  Response structure: `{"success":"boolean","message":"string","data":{"reset_token":"string","expires_in_seconds":"integer"}}`.
- **400 Bad Request** — 400 - Bad request; `Renta.postman_collection.json:610`. Saved original request: `POST {{apiUrl}}/auth/forgot-password/verify-otp`.
  Outcome: `{"success":false,"error":"Invalid request body"}`.
  Response structure: `{"success":"boolean","error":"string"}`.
- **410 Gone** — 410 - Expired; `Renta.postman_collection.json:659`. Saved original request: `POST {{apiUrl}}/auth/forgot-password/verify-otp`.
  Outcome: `{"success":false,"error":"verification code not found or expired"}`.
  Response structure: `{"success":"boolean","error":"string"}`.

### R007 — Reset Password

- Folder/module: **ONBOARDING/Forgot Password**. Source: `Renta.postman_collection.json:719`; request: `Renta.postman_collection.json:721`.
- Scope: **Shared supporting**; normalized group `POST /auth/reset-password`; status **Missing**. All aliases: R007.
- Request: **POST** `{{apiUrl}}/auth/reset-password`.
- Path parameters: none explicit. URL variable definitions: `[]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[{"key":"Authorization","value":"Bearer {{artisan_access_token}}"}]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `apiUrl`, `artisan_access_token`, `password`, `reset_token`.
- Body mode: `raw`; options: `{"raw":{"language":"json"}}`. Fields/examples below include optional commented fields and Postman templates; credentials/contact literals sanitized.

```text
{
    "reset_token": "{{reset_token}}",
    "password": "{{password}}"
}
```

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **400 Bad Request** — 400 - Bad request; `Renta.postman_collection.json:750`. Saved original request: `POST {{apiUrl}}/auth/reset-password`.
  Outcome: `{"success":false,"error":"password reset token is required"}`.
  Response structure: `{"success":"boolean","error":"string"}`.
- **200 OK** — 200 - Success; `Renta.postman_collection.json:812`. Saved original request: `POST {{apiUrl}}/auth/reset-password`.
  Outcome: `{"success":true,"message":"Password reset successfully. Please log in with your new password."}`.
  Response structure: `{"success":"boolean","message":"string"}`.

### R008 — Register An Account

- Folder/module: **ONBOARDING**. Source: `Renta.postman_collection.json:879`; request: `Renta.postman_collection.json:881`.
- Scope: **Shared supporting**; normalized group `POST /auth/register`; status **Incorrect integration**. All aliases: R008.
- Request: **POST** `{{apiUrl}}/auth/register`.
- Path parameters: none explicit. URL variable definitions: `[]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `$randomEmail`, `$randomFullName`, `apiUrl`, `password`, `phone_number`, `referral_code`, `user_role`.
- Description/validation source: `Renta.postman_collection.json:903`. Example presence alone does not establish requiredness.
- Documented access/validation notes (selected prose/table rows, no inferred schema):

  > **Endpoint:** `POST {{apiUrl}}/auth/register`
  > | Field | Type | Required | Description |
  > | `confirm_password` | string | Yes | Must match `password`. |
  > | `referral_code` | string | No | Optional referral code from an existing user. |
  > | `{{referral_code}}` | Collection | Optional referral code. |

- Body mode: `raw`; options: `{"raw":{"language":"json"}}`. Fields/examples below include optional commented fields and Postman templates; credentials/contact literals sanitized.

```text
{
    "password": "{{password}}",
    "confirm_password": "{{password}}",
    "full_name": "{{$randomFullName}}", // john doe
    "phone_number": "{{phone_number}}", // format should be in +2348123456789
    "email": "{{$randomEmail}}",
    "role": "{{user_role}}" // tenant, landlord, service_provider, agent
    // "referral_code": "{{referral_code}}" // optional
}
```

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **400 Bad Request** — Error - Invalid Role; `Renta.postman_collection.json:906`. Saved original request: `POST {{apiUrl}}/auth/register`.
  Outcome: `{"success":false,"error":"invalid or unsupported user role"}`.
  Response structure: `{"success":"boolean","error":"string"}`.
- **400 Bad Request** — 400 - Bad request; `Renta.postman_collection.json:951`. Saved original request: `POST {{apiUrl}}/auth/register`.
  Outcome: `{"success":false,"error":"failed to create user: user with this phone number already exists"}`.
  Response structure: `{"success":"boolean","error":"string"}`.
- **201 Created** — 200 - SUccess; `Renta.postman_collection.json:1000`. Saved original request: `POST {{apiUrl}}/auth/register`.
  Outcome: `{"success":true,"message":"User registered successfully"}`.
  Response structure: `{"success":"boolean","message":"string","data":{"access_token":"string","refresh_token":"string","token_type":"string","expires_at":"integer","user":{"id":"string","full_name":"string","email":"string","phone_number":"string","role":"string","status":"string","referral_code":"string","is_phone_verified":"boolean","is_email_verified":"boolean","created_at":"string","updated_at":"string"}}}`.

### R009 — Send Email OTP (Authenticated User)

- Folder/module: **PROFILE OPERATIONS/EMAIL VERIFICATION**. Source: `Renta.postman_collection.json:1059`; request: `Renta.postman_collection.json:1072`.
- Scope: **Shared supporting**; normalized group `POST /user/email/send-otp`; status **Missing**. All aliases: R009.
- Request: **POST** `{{apiUrl}}/user/email/send-otp`.
- Path parameters: none explicit. URL variable definitions: `[]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); request override. Explicit headers: `[{"key":"Content-Type","value":"application/json"}]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `access_token`, `apiUrl`.
- Description/validation source: `Renta.postman_collection.json:1110`. Example presence alone does not establish requiredness.
- Documented access/validation notes (selected prose/table rows, no inferred schema):

  > Authenticated user endpoint. Email can be omitted from body to automatically use the logged-in user's registered email.

- Body mode: `raw`; options: `{"raw":{"language":"json"}}`. Fields/examples below include optional commented fields and Postman templates; credentials/contact literals sanitized.

```text
{
    "email": "example@example.com"
}
```

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **200 OK** — 200 - SUCCESS; `Renta.postman_collection.json:1113`. Saved original request: `POST {{apiUrl}}/user/email/send-otp`.
  Outcome: `{"success":true,"message":"Verification code sent to email successfully"}`.
  Response structure: `{"success":"boolean","message":"string","data":{"email":"string","expires_in_seconds":"integer","debug_otp":"string"}}`.
- **429 Too Many Requests** — 429 - TOO MANY REQUEST; `Renta.postman_collection.json:1176`. Saved original request: `POST {{apiUrl}}/user/email/send-otp`.
  Outcome: `{"success":false,"error":"please wait 53 seconds before requesting another code"}`.
  Response structure: `{"success":"boolean","error":"string"}`.

### R010 — Verify Email OTP (Authenticated User)

- Folder/module: **PROFILE OPERATIONS/EMAIL VERIFICATION**. Source: `Renta.postman_collection.json:1241`; request: `Renta.postman_collection.json:1243`.
- Scope: **Shared supporting**; normalized group `POST /user/email/verify-otp`; status **Missing**. All aliases: R010.
- Request: **POST** `{{apiUrl}}/user/email/verify-otp`.
- Path parameters: none explicit. URL variable definitions: `[]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); request override. Explicit headers: `[{"key":"Content-Type","value":"application/json"}]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `access_token`, `apiUrl`, `debug_otp`.
- Description/validation source: `Renta.postman_collection.json:1281`. Example presence alone does not establish requiredness.
- Documented access/validation notes (selected prose/table rows, no inferred schema):

  > Confirms OTP for the authenticated user and sets `is_email_verified = true` in both `users` and `user_profiles` tables. Unlocks all platform operational actions.

- Body mode: `raw`; options: `{"raw":{"language":"json"}}`. Fields/examples below include optional commented fields and Postman templates; credentials/contact literals sanitized.

```text
{
    "otp": "{{debug_otp}}"
}
```

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **200 OK** — 200 - SUCCESS; `Renta.postman_collection.json:1284`. Saved original request: `POST {{apiUrl}}/user/email/verify-otp`.
  Outcome: `{"success":true,"message":"Email address verified successfully"}`.
  Response structure: `{"success":"boolean","message":"string","data":{"is_email_verified":"boolean"}}`.
- **410 Gone** — 410 - EXPIRED; `Renta.postman_collection.json:1339`. Saved original request: `POST {{apiUrl}}/user/email/verify-otp`.
  Outcome: `{"success":false,"error":"verification code not found or expired"}`.
  Response structure: `{"success":"boolean","error":"string"}`.

### R011 — Send Phone OTP (Authenticated User)

- Folder/module: **PROFILE OPERATIONS/PHONE NUMBER VERIFICATION**. Source: `Renta.postman_collection.json:1401`; request: `Renta.postman_collection.json:1403`.
- Scope: **Shared supporting**; normalized group `POST /user/phone/send-otp`; status **Missing**. All aliases: R011.
- Request: **POST** `{{apiUrl}}/user/phone/send-otp`.
- Path parameters: none explicit. URL variable definitions: `[]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); request override. Explicit headers: `[{"key":"Content-Type","value":"application/json"}]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `access_token`, `apiUrl`.
- Description/validation source: `Renta.postman_collection.json:1441`. Example presence alone does not establish requiredness.
- Body mode: `raw`; options: `{"raw":{"language":"json"}}`. Fields/examples below include optional commented fields and Postman templates; credentials/contact literals sanitized.

```text
{
    "phone_number": "08023456789"
}
```

Saved responses: **none**; status codes and response schema unspecified.


### R012 — Verify Phone OTP (Authenticated User)

- Folder/module: **PROFILE OPERATIONS/PHONE NUMBER VERIFICATION**. Source: `Renta.postman_collection.json:1445`; request: `Renta.postman_collection.json:1447`.
- Scope: **Shared supporting**; normalized group `POST /user/phone/verify-otp`; status **Missing**. All aliases: R012.
- Request: **POST** `{{apiUrl}}/user/phone/verify-otp`.
- Path parameters: none explicit. URL variable definitions: `[]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); request override. Explicit headers: `[{"key":"Content-Type","value":"application/json"}]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `access_token`, `apiUrl`, `phone_number`.
- Description/validation source: `Renta.postman_collection.json:1485`. Example presence alone does not establish requiredness.
- Documented access/validation notes (selected prose/table rows, no inferred schema):

  > Verifies authenticated user's phone number and marks `is_phone_verified = true`.

- Body mode: `raw`; options: `{"raw":{"language":"json"}}`. Fields/examples below include optional commented fields and Postman templates; credentials/contact literals sanitized.

```text
{
    "phone_number": "{{phone_number}}",
    "otp": "<redacted credential example>"
}
```

Saved responses: **none**; status codes and response schema unspecified.


### R013 — GET LEDGER

- Folder/module: **PROFILE OPERATIONS/NGN OPERATIONS/Ledger/ADMIN**. Source: `Renta.postman_collection.json:1500`; request: `Renta.postman_collection.json:1502`.
- Scope: **Admin-specific**; normalized group `GET /admin/ledger`; status **Service only**. All aliases: R013.
- Request: **GET** `{{apiUrl}}/admin/ledger`.
- Path parameters: none explicit. URL variable definitions: `[]`.
- Query parameters (including disabled documented examples): `[{"key":"page","value":"","disabled":true},{"key":"limit","value":"","disabled":true}]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `apiUrl`.
- Request body: none documented.

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **200 OK** — 200 - Success; `Renta.postman_collection.json:1529`. Saved original request: `GET {{apiUrl}}/admin/ledger`.
  Outcome: `{"success":true,"message":"All transactions retrieved successfully"}`.
  Response structure: `{"success":"boolean","message":"string","data":{"transactions":[{"id":"string","transaction_reference":"string","user_id":"string","entry_type":"string","transaction_category":"string","amount":"integer","fee_amount":"integer","net_amount":"integer","currency":"string","payment_method":"string","source_entity_type":"string","source_entity_id":"string","status":"string","narration":"string","created_at":"string"}],"total":"integer","page":"integer","limit":"integer","total_pages":"integer"}}`.
- **403 Forbidden** — 403 - Forbidden; `Renta.postman_collection.json:1569`. Saved original request: `GET {{apiUrl}}/admin/ledger`.
  Outcome: `{"success":false,"error":"Forbidden: insufficient permissions"}`.
  Response structure: `{"success":"boolean","error":"string"}`.

### R014 — Get Ledger History By ID

- Folder/module: **PROFILE OPERATIONS/NGN OPERATIONS/Ledger/ADMIN**. Source: `Renta.postman_collection.json:1623`; request: `Renta.postman_collection.json:1625`.
- Scope: **Admin-specific**; normalized group `GET /admin/ledger/:id`; status **Service only**. All aliases: R014.
- Request: **GET** `{{apiUrl}}/admin/ledger/{{test_ledger_id}}`.
- Path parameters: `{{test_ledger_id}}`. URL variable definitions: `[]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `apiUrl`, `test_ledger_id`.
- Request body: none documented.

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **200 OK** — 200 - Success; `Renta.postman_collection.json:1641`. Saved original request: `GET {{apiUrl}}/admin/ledger/{{test_ledger_id}}`.
  Outcome: `{"success":true,"message":"Transaction retrieved successfully"}`.
  Response structure: `{"success":"boolean","message":"string","data":{"id":"string","transaction_reference":"string","user_id":"string","entry_type":"string","transaction_category":"string","amount":"integer","fee_amount":"integer","net_amount":"integer","currency":"string","payment_method":"string","source_entity_type":"string","source_entity_id":"string","status":"string","narration":"string","created_at":"string"}}`.
- **404 Not Found** — 404 - Not found; `Renta.postman_collection.json:1682`. Saved original request: `GET {{apiUrl}}/admin/ledger/{{test_ledger_id}}`.
  Outcome: `{"success":false,"error":"Transaction not found"}`.
  Response structure: `{"success":"boolean","error":"string"}`.
- **403 Forbidden** — 403 - forbidden; `Renta.postman_collection.json:1723`. Saved original request: `GET {{apiUrl}}/admin/ledger/{{test_ledger_id}}`.
  Outcome: `{"success":false,"error":"Forbidden: insufficient permissions"}`.
  Response structure: `{"success":"boolean","error":"string"}`.

### R015 — User Ledger History

- Folder/module: **PROFILE OPERATIONS/NGN OPERATIONS/Ledger**. Source: `Renta.postman_collection.json:1768`; request: `Renta.postman_collection.json:1770`.
- Scope: **Excluded** from admin coverage. Consumer/owner/artisan workflow; no explicit admin operation or selected admin-support dependency.
- Request: **GET** `{{apiUrl}}/user/ledger`.
- Path parameters: none explicit. URL variable definitions: `[]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `apiUrl`.
- Request body: none documented.

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **200 OK** — 200 - Success; `Renta.postman_collection.json:1785`. Saved original request: `GET {{apiUrl}}/user/ledger`.
  Outcome: `{"success":true,"message":"Transactions retrieved successfully"}`.
  Response structure: `{"success":"boolean","message":"string","data":{"transactions":[{"id":"string","transaction_reference":"string","user_id":"string","entry_type":"string","transaction_category":"string","amount":"integer","fee_amount":"integer","net_amount":"integer","currency":"string","payment_method":"string","source_entity_type":"string","source_entity_id":"string","status":"string","narration":"string","created_at":"string"}],"total":"integer","page":"integer","limit":"integer","total_pages":"integer"}}`.
- **unspecified ** — User Ledger History; `Renta.postman_collection.json:1825`. Saved original request: `GET {{apiUrl}}/user/ledger`.
  Outcome: `{"success":false,"error":"Account verification required: please verify your email address or phone number to access this feature"}`.
  Response structure: `{"success":"boolean","error":"string"}`.

### R016 — User Ledger Summary

- Folder/module: **PROFILE OPERATIONS/NGN OPERATIONS/Ledger**. Source: `Renta.postman_collection.json:1869`; request: `Renta.postman_collection.json:1871`.
- Scope: **Excluded** from admin coverage. Consumer/owner/artisan workflow; no explicit admin operation or selected admin-support dependency.
- Request: **GET** `{{apiUrl}}/user/ledger/summary`.
- Path parameters: none explicit. URL variable definitions: `[]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `apiUrl`.
- Request body: none documented.

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **200 OK** — 200 - Success; `Renta.postman_collection.json:1887`. Saved original request: `GET {{apiUrl}}/user/ledger/summary`.
  Outcome: `{"success":true,"message":"Balance summary retrieved successfully"}`.
  Response structure: `{"success":"boolean","message":"string","data":{"user_id":"string","currency":"string","total_credits":"integer","total_debits":"integer","net_balance":"integer","pending_debits":"integer"}}`.

### R017 — Get Ledger History by Ledger ID

- Folder/module: **PROFILE OPERATIONS/NGN OPERATIONS/Ledger**. Source: `Renta.postman_collection.json:1930`; request: `Renta.postman_collection.json:1932`.
- Scope: **Excluded** from admin coverage. Consumer/owner/artisan workflow; no explicit admin operation or selected admin-support dependency.
- Request: **GET** `{{apiUrl}}/user/ledger/{{test_ledger_id}}`.
- Path parameters: `{{test_ledger_id}}`. URL variable definitions: `[]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `apiUrl`, `test_ledger_id`.
- Request body: none documented.

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **404 Not Found** — 404 - Not found; `Renta.postman_collection.json:1948`. Saved original request: `GET {{apiUrl}}/user/ledger/{{test_ledger_id}}`.
  Outcome: `{"success":false,"error":"Transaction not found"}`.
  Response structure: `{"success":"boolean","error":"string"}`.

### R018 — List All Banks And Bank Codes

- Folder/module: **PROFILE OPERATIONS/NGN OPERATIONS/Bank Operations**. Source: `Renta.postman_collection.json:1996`; request: `Renta.postman_collection.json:1998`.
- Scope: **Excluded** from admin coverage. Consumer/owner/artisan workflow; no explicit admin operation or selected admin-support dependency.
- Request: **GET** `{{apiUrl}}/banks`.
- Path parameters: none explicit. URL variable definitions: `[]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `apiUrl`.
- Request body: none documented.

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **200 OK** — 200 - Success; `Renta.postman_collection.json:2012`. Saved original request: `GET {{apiUrl}}/banks`.
  Outcome: `{"success":true,"message":"Supported banks retrieved successfully"}`.
  Response structure: `{"success":"boolean","message":"string","data":[{"id":"integer","name":"string","slug":"string","code":"string","currency":"string","active":"boolean","supports_transfer":"boolean"}]}`.

### R019 — Add User's Bank Account

- Folder/module: **PROFILE OPERATIONS/NGN OPERATIONS/Bank Operations**. Source: `Renta.postman_collection.json:2053`; request: `Renta.postman_collection.json:2055`.
- Scope: **Excluded** from admin coverage. Consumer/owner/artisan workflow; no explicit admin operation or selected admin-support dependency.
- Request: **POST** `{{apiUrl}}/user/bank-accounts`.
- Path parameters: none explicit. URL variable definitions: `[]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `apiUrl`, `test_bank_account`, `test_bank_code`.
- Body mode: `raw`; options: `{"raw":{"language":"json"}}`. Fields/examples below include optional commented fields and Postman templates; credentials/contact literals sanitized.

```text
{
    "account_number": "{{test_bank_account}}",
    "bank_code": "{{test_bank_code}}",
    "is_default": false // optional
}
```

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **201 Created** — 200 - Success; `Renta.postman_collection.json:2079`. Saved original request: `POST {{apiUrl}}/user/bank-accounts`.
  Outcome: `{"success":true,"message":"Bank account added and verified successfully"}`.
  Response structure: `{"success":"boolean","message":"string","data":{"id":"string","user_id":"string","bank_name":"string","bank_code":"string","account_number":"string","masked_account_number":"string","account_name":"string","paystack_recipient_code":"string","currency":"string","is_default":"boolean","is_verified":"boolean","created_at":"string","updated_at":"string"}}`.
- **400 Bad Request** — 400 - Bad Request; `Renta.postman_collection.json:2128`. Saved original request: `POST {{apiUrl}}/user/bank-accounts`.
  Outcome: `{"success":false,"error":"Selected bank is unsupported or invalid"}`.
  Response structure: `{"success":"boolean","error":"string"}`.

### R020 — List User's Bank Accounts

- Folder/module: **PROFILE OPERATIONS/NGN OPERATIONS/Bank Operations**. Source: `Renta.postman_collection.json:2179`; request: `Renta.postman_collection.json:2181`.
- Scope: **Excluded** from admin coverage. Consumer/owner/artisan workflow; no explicit admin operation or selected admin-support dependency.
- Request: **GET** `{{apiUrl}}/user/bank-accounts`.
- Path parameters: none explicit. URL variable definitions: `[]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `apiUrl`.
- Request body: none documented.

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **200 OK** — 200 - Success; `Renta.postman_collection.json:2196`. Saved original request: `GET {{apiUrl}}/user/bank-accounts`.
  Outcome: `{"success":true,"message":"Bank accounts retrieved successfully"}`.
  Response structure: `{"success":"boolean","message":"string","data":[{"id":"string","user_id":"string","bank_name":"string","bank_code":"string","account_number":"string","masked_account_number":"string","account_name":"string","paystack_recipient_code":"string","currency":"string","is_default":"boolean","is_verified":"boolean","created_at":"string","updated_at":"string"}]}`.
- **200 OK** — 403 - Forbidden; `Renta.postman_collection.json:2236`. Saved original request: `GET {{apiUrl}}/user/bank-accounts`.
  Outcome: `{"success":false,"error":"Account verification required: please verify your email address or phone number to access this feature"}`.
  Response structure: `{"success":"boolean","error":"string"}`.

### R021 — Set Bank Account as default

- Folder/module: **PROFILE OPERATIONS/NGN OPERATIONS/Bank Operations**. Source: `Renta.postman_collection.json:2282`; request: `Renta.postman_collection.json:2284`.
- Scope: **Excluded** from admin coverage. Consumer/owner/artisan workflow; no explicit admin operation or selected admin-support dependency.
- Request: **PATCH** `{{apiUrl}}/user/bank-accounts/{{test_bank_account_id}}/default`.
- Path parameters: `{{test_bank_account_id}}`. URL variable definitions: `[]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `apiUrl`, `test_bank_account_id`.
- Request body: none documented.

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **404 Not Found** — 404 - Not Found; `Renta.postman_collection.json:2301`. Saved original request: `PATCH {{apiUrl}}/user/bank-accounts/{{test_bank_account_id}}/default`.
  Outcome: `{"success":false,"error":"Bank account not found"}`.
  Response structure: `{"success":"boolean","error":"string"}`.
- **200 OK** — 200 - Success; `Renta.postman_collection.json:2343`. Saved original request: `PATCH {{apiUrl}}/user/bank-accounts/{{test_bank_account_id}}/default`.
  Outcome: `{"success":true,"message":"Default bank account updated successfully"}`.
  Response structure: `{"success":"boolean","message":"string","data":{"id":"string","user_id":"string","bank_name":"string","bank_code":"string","account_number":"string","masked_account_number":"string","account_name":"string","paystack_recipient_code":"string","currency":"string","is_default":"boolean","is_verified":"boolean","created_at":"string","updated_at":"string"}}`.

### R022 — Remove User's Bank Account

- Folder/module: **PROFILE OPERATIONS/NGN OPERATIONS/Bank Operations**. Source: `Renta.postman_collection.json:2387`; request: `Renta.postman_collection.json:2389`.
- Scope: **Excluded** from admin coverage. Consumer/owner/artisan workflow; no explicit admin operation or selected admin-support dependency.
- Request: **DELETE** `{{apiUrl}}/user/bank-accounts/{{test_bank_account_id}}`.
- Path parameters: `{{test_bank_account_id}}`. URL variable definitions: `[]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `apiUrl`, `test_bank_account_id`.
- Request body: none documented.

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **200 OK** — 200 - Success; `Renta.postman_collection.json:2405`. Saved original request: `DELETE {{apiUrl}}/user/bank-accounts/{{test_bank_account_id}}`.
  Outcome: `{"success":true,"message":"Bank account removed successfully"}`.
  Response structure: `{"success":"boolean","message":"string"}`.
- **404 Not Found** — 404 - Not found; `Renta.postman_collection.json:2446`. Saved original request: `DELETE {{apiUrl}}/user/bank-accounts/{{test_bank_account_id}}`.
  Outcome: `{"success":false,"error":"Bank account not found"}`.
  Response structure: `{"success":"boolean","error":"string"}`.

### R023 — GET USER BALANCE

- Folder/module: **PROFILE OPERATIONS/NGN OPERATIONS**. Source: `Renta.postman_collection.json:2491`; request: `Renta.postman_collection.json:2493`.
- Scope: **Excluded** from admin coverage. Consumer/owner/artisan workflow; no explicit admin operation or selected admin-support dependency.
- Request: **GET** `{{apiUrl}}/user/wallet`.
- Path parameters: none explicit. URL variable definitions: `[]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `apiUrl`.
- Request body: none documented.

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **200 OK** — 200 - Success; `Renta.postman_collection.json:2508`. Saved original request: `GET {{apiUrl}}/user/wallet`.
  Outcome: `{"success":true,"message":"Wallet retrieved successfully"}`.
  Response structure: `{"success":"boolean","message":"string","data":{"wallet":{"id":"string","user_id":"string","currency":"string","available_balance":"integer","pending_balance":"integer","escrow_balance":"integer","total_earned":"integer","total_withdrawn":"integer","total_topped_up":"integer","is_frozen":"boolean","created_at":"string","updated_at":"string"},"earnings_by_category":{"inspection_payout":"integer","referral_cashout":"integer","rent_payout":"integer","service_job_payout":"integer"}}}`.

### R024 — TOP-UP USER WALLET

- Folder/module: **PROFILE OPERATIONS/NGN OPERATIONS**. Source: `Renta.postman_collection.json:2550`; request: `Renta.postman_collection.json:2563`.
- Scope: **Excluded** from admin coverage. Consumer/owner/artisan workflow; no explicit admin operation or selected admin-support dependency.
- Request: **POST** `{{apiUrl}}/user/wallet/topup`.
- Path parameters: none explicit. URL variable definitions: `[]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `apiUrl`.
- Body mode: `raw`; options: `{"raw":{"language":"json"}}`. Fields/examples below include optional commented fields and Postman templates; credentials/contact literals sanitized.

```text
{
    "amount": 1000
}
```

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **201 Created** — 200 - SUccess; `Renta.postman_collection.json:2588`. Saved original request: `POST {{apiUrl}}/user/wallet/topup`.
  Outcome: `{"success":true,"message":"Top-up checkout initialized successfully"}`.
  Response structure: `{"success":"boolean","message":"string","data":{"reference":"string","authorization_url":"string","amount":"integer","currency":"string"}}`.

### R025 — VERIFY TOP-UP REQUEST

- Folder/module: **PROFILE OPERATIONS/NGN OPERATIONS**. Source: `Renta.postman_collection.json:2640`; request: `Renta.postman_collection.json:2642`.
- Scope: **Excluded** from admin coverage. Consumer/owner/artisan workflow; no explicit admin operation or selected admin-support dependency.
- Request: **POST** `{{apiUrl}}/user/wallet/topup/verify`.
- Path parameters: none explicit. URL variable definitions: `[]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `apiUrl`, `test_reference`.
- Body mode: `raw`; options: `{"raw":{"language":"json"}}`. Fields/examples below include optional commented fields and Postman templates; credentials/contact literals sanitized.

```text
{
    "reference": "{{test_reference}}"
}
```

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **200 OK** — 200 - SUccess; `Renta.postman_collection.json:2668`. Saved original request: `POST {{apiUrl}}/user/wallet/topup/verify`.
  Outcome: `{"success":true,"message":"Wallet funded successfully"}`.
  Response structure: `{"success":"boolean","message":"string","data":{"id":"string","user_id":"string","currency":"string","available_balance":"integer","pending_balance":"integer","escrow_balance":"integer","total_earned":"integer","total_withdrawn":"integer","total_topped_up":"integer","is_frozen":"boolean","created_at":"string","updated_at":"string"}}`.

### R026 — Withdrawal Preview with fees

- Folder/module: **PROFILE OPERATIONS/NGN OPERATIONS**. Source: `Renta.postman_collection.json:2721`; request: `Renta.postman_collection.json:2723`.
- Scope: **Excluded** from admin coverage. Consumer/owner/artisan workflow; no explicit admin operation or selected admin-support dependency.
- Request: **POST** `{{apiUrl}}/user/wallet/withdraw/preview`.
- Path parameters: none explicit. URL variable definitions: `[]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `apiUrl`.
- Description/validation source: `Renta.postman_collection.json:2747`. Example presence alone does not establish requiredness.
- Body mode: `raw`; options: `{"raw":{"language":"json"}}`. Fields/examples below include optional commented fields and Postman templates; credentials/contact literals sanitized.

```text
{
    "amount": 100000
}
```

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **401 Unauthorized** — 401 - Unauthorized; `Renta.postman_collection.json:2750`. Saved original request: `POST {{apiUrl}}/user/wallet/withdraw/preview`.
  Outcome: `{"success":false,"error":"Invalid or expired access token"}`.
  Response structure: `{"success":"boolean","error":"string"}`.
- **200 OK** — 200 - Success; `Renta.postman_collection.json:2801`. Saved original request: `POST {{apiUrl}}/user/wallet/withdraw/preview`.
  Outcome: `{"success":true,"message":"Withdrawal fee calculated successfully"}`.
  Response structure: `{"success":"boolean","message":"string","data":{"requested_amount":"integer","fee_percentage":"integer","fee_cap":"integer","fee_amount":"integer","net_payout":"integer","currency":"string"}}`.

### R027 — Finalize Withdrawal Request

- Folder/module: **PROFILE OPERATIONS/NGN OPERATIONS**. Source: `Renta.postman_collection.json:2854`; request: `Renta.postman_collection.json:2856`.
- Scope: **Excluded** from admin coverage. Consumer/owner/artisan workflow; no explicit admin operation or selected admin-support dependency.
- Request: **POST** `{{apiUrl}}/user/wallet/withdraw`.
- Path parameters: none explicit. URL variable definitions: `[]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `apiUrl`, `password`, `test_bank_account_id`.
- Body mode: `raw`; options: `{"raw":{"language":"json"}}`. Fields/examples below include optional commented fields and Postman templates; credentials/contact literals sanitized.

```text
{
    "amount": 10000,
    "bank_account_id": "{{test_bank_account_id}}", // gotten from the user banks endpoint and it is optional as it would use the default account number set on the backend
    "password": "{{password}}"
}
```

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **400 Bad Request** — 400 - Bad Request; `Renta.postman_collection.json:2881`. Saved original request: `POST {{apiUrl}}/user/wallet/withdraw`.
  Outcome: `{"success":false,"error":"No verified bank account found for withdrawal"}`.
  Response structure: `{"success":"boolean","error":"string"}`.
- **400 Bad Request** — 400 - Insufficient Balance; `Renta.postman_collection.json:2931`. Saved original request: `POST {{apiUrl}}/user/wallet/withdraw`.
  Outcome: `{"success":false,"error":"Insufficient available wallet balance"}`.
  Response structure: `{"success":"boolean","error":"string"}`.

### R028 — Get General Profile

- Folder/module: **PROFILE OPERATIONS**. Source: `Renta.postman_collection.json:2985`; request: `Renta.postman_collection.json:2987`.
- Scope: **Shared supporting**; normalized group `GET /user/profile`; status **Missing**. All aliases: R028.
- Request: **GET** `{{apiUrl}}/user/profile`.
- Path parameters: none explicit. URL variable definitions: `[]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); request override. Explicit headers: `[]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `access_token`, `apiUrl`.
- Request body: none documented.

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **200 OK** — 200 - Success; `Renta.postman_collection.json:3012`. Saved original request: `GET {{apiUrl}}/user/profile`.
  Outcome: `{"success":true,"message":"User profile retrieved successfully"}`.
  Response structure: `{"success":"boolean","message":"string","data":{"id":"string","full_name":"string","email":"string","phone_number":"string","active_role":"string","referral_code":"string","is_phone_verified":"boolean","is_email_verified":"boolean","kyc":{"id":"string","user_id":"string","country":"string","state":"string","lga":"string","id_type":"string","id_number":"string","id_image_url":"string","avatar_url":"string","verification_status":"string","verified_at":"string","verified_by":"string","created_at":"string","updated_at":"string"},"personas":{"has_tenant_profile":"boolean","has_landlord_profile":"boolean","has_agent_profile":"boolean","has_service_provider_profile":"boolean"},"is_prime_user":"boolean","created_at":"string","updated_at":"string"}}`.

### R029 — Update Profile KYC Information

- Folder/module: **PROFILE OPERATIONS**. Source: `Renta.postman_collection.json:3054`; request: `Renta.postman_collection.json:3056`.
- Scope: **Shared supporting**; normalized group `PATCH /user/profile`; status **Missing**. All aliases: R029.
- Request: **PATCH** `{{apiUrl}}/user/profile`.
- Path parameters: none explicit. URL variable definitions: `[]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `$randomAbstractImage`, `$randomImageUrl`, `apiUrl`.
- Body mode: `raw`; options: `{"raw":{"language":"json"}}`. Fields/examples below include optional commented fields and Postman templates; credentials/contact literals sanitized.

```text
{
    "country": "Nigeria",
    "state": "Edo",
    "lga": "Ikpoba-okha",
    "id_type": "nin", // bvn, nin, international_passport, driver_license
    "id_number": "12345678901",
    "id_image_url": "{{$randomImageUrl}}",
    "avatar_url": "{{$randomAbstractImage}}"
}
```

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **200 OK** — SUCCESS; `Renta.postman_collection.json:3080`. Saved original request: `PATCH {{apiUrl}}/user/profile`.
  Outcome: `{"success":true,"message":"User profile updated successfully"}`.
  Response structure: `{"success":"boolean","message":"string","data":{"id":"string","user_id":"string","country":"string","state":"string","lga":"string","id_type":"string","id_number":"string","id_image_url":"string","avatar_url":"string","verification_status":"string","created_at":"string","updated_at":"string"}}`.

### R030 — SWITCH ACCOUNT ROLE

- Folder/module: **PROFILE OPERATIONS**. Source: `Renta.postman_collection.json:3127`; request: `Renta.postman_collection.json:3129`.
- Scope: **Excluded** from admin coverage. Persona role switching is not administrator privilege provisioning and is not used by this admin UI.
- Request: **POST** `{{apiUrl}}/user/switch-role`.
- Path parameters: none explicit. URL variable definitions: `[]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `apiUrl`, `password`.
- Description/validation source: `Renta.postman_collection.json:3151`. Example presence alone does not establish requiredness.
- Body mode: `raw`; options: `{"raw":{"language":"json"}}`. Fields/examples below include optional commented fields and Postman templates; credentials/contact literals sanitized.

```text
{
    "target_role": "landlord", // tenant, agent, landlord, service_provider
    "password": "{{password}}" // optional, can be ommited
}
```

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **200 OK** — 200 - Role Switching Successful; `Renta.postman_collection.json:3154`. Saved original request: `POST {{apiUrl}}/user/switch-role`.
  Outcome: `{"success":true,"message":"Active role switched successfully"}`.
  Response structure: `{"success":"boolean","message":"string","data":{"access_token":"string","refresh_token":"string","token_type":"string","expires_at":"integer","user":{"id":"string","full_name":"string","email":"string","phone_number":"string","role":"string","status":"string","referral_code":"string","referred_by":"string","is_phone_verified":"boolean","phone_verified_at":"string","is_email_verified":"boolean","created_at":"string","updated_at":"string"}}}`.
- **400 Bad Request** — 400 - Request Body Error; `Renta.postman_collection.json:3203`. Saved original request: `POST {{apiUrl}}/user/switch-role`.
  Outcome: `{"success":false,"error":"Invalid request body"}`.
  Response structure: `{"success":"boolean","error":"string"}`.
- **400 Bad Request** — 400 - Role switching not permitted; `Renta.postman_collection.json:3243`. Saved original request: `POST {{apiUrl}}/user/switch-role`.
  Outcome: `{"success":false,"error":"switching to the admin role is prohibited"}`.
  Response structure: `{"success":"boolean","error":"string"}`.
- **400 Bad Request** — 400 - Persona Not created; `Renta.postman_collection.json:3292`. Saved original request: `POST {{apiUrl}}/user/switch-role`.
  Outcome: `{"success":false,"error":"target persona profile has not been created yet; please complete persona onboarding first"}`.
  Response structure: `{"success":"boolean","error":"string"}`.

### R031 — Login account

- Folder/module: **LOGIN**. Source: `Renta.postman_collection.json:3348`; request: `Renta.postman_collection.json:3361`.
- Scope: **Shared supporting**; normalized group `POST /auth/login`; status **Partially implemented**. All aliases: R031.
- Request: **POST** `{{apiUrl}}/auth/login`.
- Path parameters: none explicit. URL variable definitions: `[]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `apiUrl`, `email`, `password`.
- Body mode: `raw`; options: `{"raw":{"language":"json"}}`. Fields/examples below include optional commented fields and Postman templates; credentials/contact literals sanitized.

```text
{
    // "email": "example@example.com",
    // "email": "example@example.com", // tenant
    // "email": "example@example.com",
    // "email": "example@example.com",
    // "email": "example@example.com",
    // "email": "example@example.com", // landlord
    // "email": "example@example.com", // admin email
    // "email": "example@example.com", // agent
    // "email": "example@example.com", // agent
    // "email": "{{email}}",
    // "password": "{{password}}"
    // "password": "<redacted credential example>"


    // PRODUCTION
    // "email": "example@example.com", // tenant
    // "email": "example@example.com", // landlord
    // "email": "example@example.com", // service provider
    // "email": "example@example.com", // agent
    // "email": "example@example.com"
    "email": "example@example.com",

     "password": "{{password}}"
}
```

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **200 OK** — 200 - SUCCESS; `Renta.postman_collection.json:3385`. Saved original request: `POST {{apiUrl}}/auth/login`.
  Outcome: `{"success":true,"message":"Login successful"}`.
  Response structure: `{"success":"boolean","message":"string","data":{"access_token":"string","refresh_token":"string","token_type":"string","expires_at":"integer","user":{"id":"string","full_name":"string","email":"string","phone_number":"string","role":"string","referral_code":"string","profile":{"id":"string","user_id":"string","country":"string","state":"string","lga":"string","id_type":"string","id_number":"string","verification_status":"string","created_at":"string","updated_at":"string"},"created_at":"string","updated_at":"string"}}}`.
- **401 Unauthorized** — 401 - Unauthorized; `Renta.postman_collection.json:3430`. Saved original request: `POST {{apiUrl}}/auth/login`.
  Outcome: `{"success":false,"error":"invalid email or password"}`.
  Response structure: `{"success":"boolean","error":"string"}`.
- **429 Too Many Requests** — 429 - TOO MANY REQUEST; `Renta.postman_collection.json:3475`. Saved original request: `POST {{apiUrl}}/auth/login`.
  Outcome: `{"success":false,"error":"Too many requests. Please try again in 49 seconds."}`.
  Response structure: `{"success":"boolean","error":"string"}`.

### R032 — Logout Account

- Folder/module: **LOGIN**. Source: `Renta.postman_collection.json:3538`; request: `Renta.postman_collection.json:3540`.
- Scope: **Shared supporting**; normalized group `POST /auth/logout`; status **UI only/mock**. All aliases: R032.
- Request: **POST** `{{apiUrl}}/auth/logout`.
- Path parameters: none explicit. URL variable definitions: `[]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `apiUrl`, `refresh_token`.
- Body mode: `raw`; options: `{"raw":{"language":"json"}}`. Fields/examples below include optional commented fields and Postman templates; credentials/contact literals sanitized.

```text
{
    "refresh_token": "{{refresh_token}}"
}
```

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **200 OK** — SUCCESS; `Renta.postman_collection.json:3564`. Saved original request: `POST {{apiUrl}}/auth/logout`.
  Outcome: `{"success":true,"message":"Logged out successfully"}`.
  Response structure: `{"success":"boolean","message":"string"}`.

### R033 — Get New Refresh Token

- Folder/module: **LOGIN**. Source: `Renta.postman_collection.json:3611`; request: `Renta.postman_collection.json:3624`.
- Scope: **Shared supporting**; normalized group `POST /auth/refresh`; status **Missing**. All aliases: R033.
- Request: **POST** `{{apiUrl}}/auth/refresh`.
- Path parameters: none explicit. URL variable definitions: `[]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `apiUrl`, `refresh_token`.
- Body mode: `raw`; options: `{"raw":{"language":"json"}}`. Fields/examples below include optional commented fields and Postman templates; credentials/contact literals sanitized.

```text
{
    "refresh_token": "{{refresh_token}}"
}
```

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **200 OK** — 200 - SUCCESS; `Renta.postman_collection.json:3648`. Saved original request: `POST {{apiUrl}}/auth/refresh`.
  Outcome: `{"success":true,"message":"Token refreshed successfully"}`.
  Response structure: `{"success":"boolean","message":"string","data":{"access_token":"string","refresh_token":"string","token_type":"string","expires_at":"integer","user":{"id":"string","full_name":"string","email":"string","phone_number":"string","role":"string","referral_code":"string","profile":{"id":"string","user_id":"string","country":"string","state":"string","lga":"string","id_type":"string","id_number":"string","id_image_url":"string","avatar_url":"string","verification_status":"string","verified_at":"string","verified_by":"string","created_at":"string","updated_at":"string"},"created_at":"string","updated_at":"string"}}}`.
- **401 Unauthorized** — Error - Invalid token; `Renta.postman_collection.json:3693`. Saved original request: `POST {{apiUrl}}/auth/refresh`.
  Outcome: `{"success":false,"error":"invalid or expired refresh token"}`.
  Response structure: `{"success":"boolean","error":"string"}`.

### R034 — List User's Favorited Properties

- Folder/module: **TENANT/FAVOURITE LISTING**. Source: `Renta.postman_collection.json:3748`; request: `Renta.postman_collection.json:3750`.
- Scope: **Excluded** from admin coverage. Consumer/owner/artisan workflow; no explicit admin operation or selected admin-support dependency.
- Request: **GET** `{{apiUrl}}/user/favorites`.
- Path parameters: none explicit. URL variable definitions: `[]`.
- Query parameters (including disabled documented examples): `[{"key":"page","value":"1","disabled":true},{"key":"limit","value":"20","disabled":true}]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `apiUrl`.
- Request body: none documented.

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **200 OK** — SUCCESS; `Renta.postman_collection.json:3777`. Saved original request: `GET {{apiUrl}}/user/favorites`.
  Outcome: `{"success":true,"message":"Favorite properties retrieved successfully"}`.
  Response structure: `{"success":"boolean","message":"string","data":{"properties":["<empty; item shape unspecified>"],"pagination":{"current_page":"integer","per_page":"integer","total_records":"integer","total_pages":"integer","has_next":"boolean","has_prev":"boolean"}}}`.

### R035 — Check If a Property Is Favorited

- Folder/module: **TENANT/FAVOURITE LISTING**. Source: `Renta.postman_collection.json:3827`; request: `Renta.postman_collection.json:3829`.
- Scope: **Excluded** from admin coverage. Consumer/owner/artisan workflow; no explicit admin operation or selected admin-support dependency.
- Request: **GET** `{{apiUrl}}/properties/:id/favorite`.
- Path parameters: `:id`. URL variable definitions: `[{"key":"id","value":"81ccbb42-3789-4617-bdb1-d0be28ab6cf1"}]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `apiUrl`.
- Request body: none documented.

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **200 OK** — SUCCESS; `Renta.postman_collection.json:3851`. Saved original request: `GET {{apiUrl}}/properties/:id/favorite`.
  Outcome: `{"success":true,"message":"Favorite status retrieved"}`.
  Response structure: `{"success":"boolean","message":"string","data":{"property_id":"string","is_favorited":"boolean"}}`.

### R036 — Favorite a Property Listing

- Folder/module: **TENANT/FAVOURITE LISTING**. Source: `Renta.postman_collection.json:3896`; request: `Renta.postman_collection.json:3898`.
- Scope: **Excluded** from admin coverage. Consumer/owner/artisan workflow; no explicit admin operation or selected admin-support dependency.
- Request: **POST** `{{apiUrl}}/properties/:id/favorite`.
- Path parameters: `:id`. URL variable definitions: `[{"key":"id","value":"81ccbb42-3789-4617-bdb1-d0be28ab6cf1"}]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `apiUrl`.
- Request body: none documented.

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **200 OK** — SUCCESS; `Renta.postman_collection.json:3920`. Saved original request: `POST {{apiUrl}}/properties/:id/favorite`.
  Outcome: `{"success":true,"message":"Property added to favorites"}`.
  Response structure: `{"success":"boolean","message":"string","data":{"is_favorited":"boolean","property_id":"string"}}`.
- **404 Not Found** — ERROR - LISTING/PROPERTY NOT FOUND; `Renta.postman_collection.json:3963`. Saved original request: `POST {{apiUrl}}/properties/:id/favorite`.
  Outcome: `{"success":false,"error":"Property not found"}`.
  Response structure: `{"success":"boolean","error":"string"}`.

### R037 — Remove a Property from Favorites

- Folder/module: **TENANT/FAVOURITE LISTING**. Source: `Renta.postman_collection.json:4008`; request: `Renta.postman_collection.json:4010`.
- Scope: **Excluded** from admin coverage. Consumer/owner/artisan workflow; no explicit admin operation or selected admin-support dependency.
- Request: **DELETE** `{{apiUrl}}/properties/:ID/favorite`.
- Path parameters: `:ID`. URL variable definitions: `[{"key":"ID","value":"81ccbb42-3789-4617-bdb1-d0be28ab6cf1"}]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `apiUrl`.
- Request body: none documented.

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **200 OK** — SUCCESS; `Renta.postman_collection.json:4032`. Saved original request: `DELETE {{apiUrl}}/properties/:ID/favorite`.
  Outcome: `{"success":true,"message":"Property removed from favorites"}`.
  Response structure: `{"success":"boolean","message":"string","data":{"is_favorited":"boolean","property_id":"string"}}`.

### R038 — Update Tenant Profile

- Folder/module: **TENANT/Profile**. Source: `Renta.postman_collection.json:4082`; request: `Renta.postman_collection.json:4084`.
- Scope: **Excluded** from admin coverage. Consumer/owner/artisan workflow; no explicit admin operation or selected admin-support dependency.
- Request: **PUT** `{{apiUrl}}/tenant/profile`.
- Path parameters: none explicit. URL variable definitions: `[]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `$randomEmail`, `$randomFullName`, `$randomPhoneNumber`, `$randomStreetAddress`, `apiUrl`.
- Body mode: `raw`; options: `{"raw":{"language":"json"}}`. Fields/examples below include optional commented fields and Postman templates; credentials/contact literals sanitized.

```text
{
    "employment_status": "Business mogul",
    "monthly_income_range": "10000",
    "credit_score": 90, // optional
    "emergency_contact": {
        "name": "{{$randomFullName}}",
        "relationship": "sibling",
        "phone_number": "{{$randomPhoneNumber}}",
        "email": "{{$randomEmail}}"
    }, // optional
    "guarantor_info": {
        "name": "{{$randomFullName}}",
        "relationship": "sibling",
        "phone_number": "{{$randomPhoneNumber}}",
        "email": "{{$randomEmail}}",
        "address": "{{$randomStreetAddress}}",
        "employer": "{{$randomFullName}}"
    } //optional
}
```

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **200 OK** — SUCCESS; `Renta.postman_collection.json:4108`. Saved original request: `PUT {{apiUrl}}/tenant/profile`.
  Outcome: `{"success":true,"message":"Tenant profile saved successfully"}`.
  Response structure: `{"success":"boolean","message":"string","data":{"id":"string","user_id":"string","full_name":"string","email":"string","phone_number":"string","employment_status":"string","monthly_income_range":"string","credit_score":"integer","emergency_contact":{"name":"string","relationship":"string","phone_number":"string","email":"string"},"guarantor_info":{"name":"string","relationship":"string","phone_number":"string","email":"string","address":"string","employer":"string"},"created_at":"string","updated_at":"string"}}`.

### R039 — Tenant Dashboard Profile

- Folder/module: **TENANT/Profile**. Source: `Renta.postman_collection.json:4155`; request: `Renta.postman_collection.json:4157`.
- Scope: **Excluded** from admin coverage. Consumer/owner/artisan workflow; no explicit admin operation or selected admin-support dependency.
- Request: **GET** `{{apiUrl}}/tenant/profile`.
- Path parameters: none explicit. URL variable definitions: `[]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `apiUrl`.
- Description/validation source: `Renta.postman_collection.json:4170`. Example presence alone does not establish requiredness.
- Documented access/validation notes (selected prose/table rows, no inferred schema):

  > Retrieves the profile information of the currently authenticated tenant.
  > ## Authentication
  > This endpoint requires authentication. Include a valid Bearer token in the `Authorization` header (inherited from the collection or environment configuration).
  > No additional headers are required beyond the authentication token.
  > | `message` | `string` | A human-readable status message |
  > | `data.verification_status` | `string` | KYC verification status (e.g. `unverified`, `verified`) |

- Request body: none documented.

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **200 OK** — SUCCESS; `Renta.postman_collection.json:4173`. Saved original request: `GET {{apiUrl}}/tenant/profile`.
  Outcome: `{"success":true,"message":"Profile loaded successfully"}`.
  Response structure: `{"success":"boolean","message":"string","data":{"id":"string","user_id":"string","full_name":"string","email":"string","phone_number":"string","role":"string","country":"string","state":"string","lga":"string","id_type":"string","id_number":"string","national_id":"string","avatar_url":"string","profile_image_url":"string","id_image_url":"string","id_scan_url":"string","verification_status":"string","verified_at":"string","created_at":"string","updated_at":"string"}}`.
- **404 Not Found** — Error - Tenant Profile Not Found; `Renta.postman_collection.json:4209`. Saved original request: `GET {{apiUrl}}/tenant/profile`.
  Outcome: `{"success":false,"error":"Tenant profile not found"}`.
  Response structure: `{"success":"boolean","error":"string"}`.
- **200 OK** — SUCCESS; `Renta.postman_collection.json:4245`. Saved original request: `GET {{apiUrl}}/tenant/profile`.
  Outcome: `{"success":true,"message":"Profile loaded successfully"}`.
  Response structure: `{"success":"boolean","message":"string","data":{"id":"string","user_id":"string","full_name":"string","email":"string","phone_number":"string","employment_status":"string","monthly_income_range":"string","credit_score":"integer","emergency_contact":{"name":"string","relationship":"string","phone_number":"string","email":"string"},"guarantor_info":{"name":"string","relationship":"string","phone_number":"string","email":"string","address":"string","employer":"string"},"created_at":"string","updated_at":"string"}}`.

### R040 — APPLY FOR RENT

- Folder/module: **TENANT/TENANCY**. Source: `Renta.postman_collection.json:4288`; request: `Renta.postman_collection.json:4290`.
- Scope: **Excluded** from admin coverage. Consumer/owner/artisan workflow; no explicit admin operation or selected admin-support dependency.
- Request: **POST** `{{apiUrl}}/properties/{{property_id}}/apply`.
- Path parameters: `{{property_id}}`. URL variable definitions: `[]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `apiUrl`, `property_id`.
- Body mode: `raw`; options: `{"raw":{"language":"json"}}`. Fields/examples below include optional commented fields and Postman templates; credentials/contact literals sanitized.

```text
{
    "proposed_move_in_date": "2027-08-21", // YYYY-MM-DD
    "lease_duration_months": 6,
    "offered_rent": 34000.00, // optional but this is used where user tries to negotiate rent they are willing to pay
    "notes": "I am willing to accept the terms as long as i can bring my cat!" // Optional
}
```

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **201 Created** — 200 - success; `Renta.postman_collection.json:4315`. Saved original request: `POST {{apiUrl}}/properties/{{property_id}}/apply`.
  Outcome: `{"success":true,"message":"Tenancy application submitted successfully"}`.
  Response structure: `{"success":"boolean","message":"string","data":{"id":"string","property_id":"string","tenant_id":"string","property_title":"string","property_address":"string","landlord_id":"string","status":"string","proposed_move_in_date":"string","lease_duration_months":"integer","offered_rent":"integer","notes":"string","created_at":"string","updated_at":"string"}}`.
- **400 Bad Request** — 400 - Bad request; `Renta.postman_collection.json:4361`. Saved original request: `POST {{apiUrl}}/properties/{{property_id}}/apply`.
  Outcome: `{"success":false,"error":"cannot apply to your own property"}`.
  Response structure: `{"success":"boolean","error":"string"}`.

### R041 — GET ACTIVE TENANCY

- Folder/module: **TENANT/TENANCY**. Source: `Renta.postman_collection.json:4413`; request: `Renta.postman_collection.json:4415`.
- Scope: **Excluded** from admin coverage. Consumer/owner/artisan workflow; no explicit admin operation or selected admin-support dependency.
- Request: **GET** `{{apiUrl}}/tenant/tenancies/active`.
- Path parameters: none explicit. URL variable definitions: `[]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `apiUrl`.
- Description/validation source: `Renta.postman_collection.json:4429`. Example presence alone does not establish requiredness.
- Request body: none documented.

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **200 OK** — OK; `Renta.postman_collection.json:4432`. Saved original request: `GET {{apiUrl}}/tenant/tenancies/active`.
  Outcome: `{"success":true,"message":"No active tenancy found"}`.
  Response structure: `{"success":"boolean","message":"string"}`.
- **200 OK** — 200 - SUCCESS; `Renta.postman_collection.json:4469`. Saved original request: `GET {{apiUrl}}/tenant/tenancies/active`.
  Outcome: `{"success":true,"message":"Active tenancy loaded successfully"}`.
  Response structure: `{"success":"boolean","message":"string","data":{"tenancy_id":"string","property_id":"string","property_title":"string","property_address":"string","landlord_id":"string","landlord_name":"string","landlord_email":"string","landlord_phone":"string","start_date":"string","end_date":"string","rent_amount":"integer","payment_frequency":"string","caution_fee":"integer","service_charge":"integer","days_remaining":"integer","status":"string","created_at":"string"}}`.

### R042 — TRACK ALL APPLICATION STATUS

- Folder/module: **TENANT/TENANCY**. Source: `Renta.postman_collection.json:4512`; request: `Renta.postman_collection.json:4514`.
- Scope: **Excluded** from admin coverage. Consumer/owner/artisan workflow; no explicit admin operation or selected admin-support dependency.
- Request: **GET** `{{apiUrl}}/tenant/applications`.
- Path parameters: none explicit. URL variable definitions: `[]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `apiUrl`.
- Request body: none documented.

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **200 OK** — SUCCESS; `Renta.postman_collection.json:4529`. Saved original request: `GET {{apiUrl}}/tenant/applications`.
  Outcome: `{"success":true,"message":"Applications retrieved successfully"}`.
  Response structure: `{"success":"boolean","message":"string","data":[{"id":"string","property_id":"string","property_title":"string","property_address":"string","landlord_id":"string","status":"string","proposed_move_in_date":"string","lease_duration_months":"integer","offered_rent":"integer","notes":"string","created_at":"string","updated_at":"string"}]}`.

### R043 — 1. Create Match Alert (Free Tier)

- Folder/module: **TENANT/Match Alert**. Source: `Renta.postman_collection.json:4572`; request: `Renta.postman_collection.json:4574`.
- Scope: **Excluded** from admin coverage. Consumer/owner/artisan workflow; no explicit admin operation or selected admin-support dependency.
- Request: **POST** `{{apiUrl}}/tenant/match-alerts`.
- Path parameters: none explicit. URL variable definitions: `[]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[{"key":"Content-Type","value":"application/json"},{"key":"Authorization","value":"Bearer {{tenant_access_token}}"}]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `apiUrl`, `tenant_access_token`.
- Body mode: `raw`; options: `{"raw":{"language":"json"}}`. Fields/examples below include optional commented fields and Postman templates; credentials/contact literals sanitized.

```text
{
    "title": "Apartments in Ikeja",
    "state": "Lagos",
    "lga": "Ikeja",
    "listing_type": "apartment"
}
```

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **201 Created** — 200 - success; `Renta.postman_collection.json:4607`. Saved original request: `POST {{apiUrl}}/tenant/match-alerts`.
  Outcome: `{"success":true,"message":"Match alert created successfully"}`.
  Response structure: `{"success":"boolean","message":"string","data":{"id":"string","user_id":"string","title":"string","state":"string","lga":"string","listing_type":"string","is_active":"boolean","created_at":"string","updated_at":"string","is_subscribed_tier":"boolean"}}`.
- **403 Forbidden** — 403 - forbidden; `Renta.postman_collection.json:4665`. Saved original request: `POST {{apiUrl}}/tenant/match-alerts`.
  Outcome: `{"success":false,"error":"free accounts are limited to 5 active match alert. Upgrade to Renta Premium for up to 20 alerts"}`.
  Response structure: `{"success":"boolean","error":"string"}`.

### R044 — 2. Create Match Alert (Subscriber Tier - Advanced)

- Folder/module: **TENANT/Match Alert**. Source: `Renta.postman_collection.json:4725`; request: `Renta.postman_collection.json:4727`.
- Scope: **Excluded** from admin coverage. Consumer/owner/artisan workflow; no explicit admin operation or selected admin-support dependency.
- Request: **POST** `{{apiUrl}}/tenant/match-alerts`.
- Path parameters: none explicit. URL variable definitions: `[]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[{"key":"Content-Type","value":"application/json"},{"key":"Authorization","value":"Bearer {{tenant_access_token}}"}]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `apiUrl`, `tenant_access_token`.
- Body mode: `raw`; options: `{"raw":{"language":"json"}}`. Fields/examples below include optional commented fields and Postman templates; credentials/contact literals sanitized.

```text
{
    "title": "3-Bed Duplex in Lekki Phase 1",
    "state": "Lagos",
    "lga": "Eti-Osa",
    "listing_type": "duplex",
    "neighborhood": "Lekki Phase 1",
    "min_price": 2000000,
    "max_price": 4500000,
    "amenities": [
        "24/7 Security",
        "Borehole",
        "Prepaid Meter"
    ],
    "property_features": {
        "min_bedrooms": 3,
        "max_bedrooms": 4,
        "furnishing": "semi_furnished"
    }
}
```

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **403 Forbidden** — 403 - Forbidden for Free users; `Renta.postman_collection.json:4760`. Saved original request: `POST {{apiUrl}}/tenant/match-alerts`.
  Outcome: `{"success":false,"error":"advanced filters (price bounds, amenities, detailed features, neighborhood) require a Renta Premium subscription"}`.
  Response structure: `{"success":"boolean","error":"string"}`.

### R045 — 3. List Tenant Match Alerts

- Folder/module: **TENANT/Match Alert**. Source: `Renta.postman_collection.json:4820`; request: `Renta.postman_collection.json:4822`.
- Scope: **Excluded** from admin coverage. Consumer/owner/artisan workflow; no explicit admin operation or selected admin-support dependency.
- Request: **GET** `{{apiUrl}}/tenant/match-alerts`.
- Path parameters: none explicit. URL variable definitions: `[]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[{"key":"Authorization","value":"Bearer {{tenant_access_token}}"}]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `apiUrl`, `tenant_access_token`.
- Request body: none documented.

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **200 OK** — 200 - success; `Renta.postman_collection.json:4842`. Saved original request: `GET {{apiUrl}}/tenant/match-alerts`.
  Outcome: `{"success":true,"message":"Match alerts retrieved successfully"}`.
  Response structure: `{"success":"boolean","message":"string","data":[{"id":"string","user_id":"string","title":"string","state":"string","lga":"string","listing_type":"string","is_active":"boolean","created_at":"string","updated_at":"string","is_subscribed_tier":"boolean"}]}`.
- **200 OK** — 200 - Success (empty); `Renta.postman_collection.json:4887`. Saved original request: `GET {{apiUrl}}/tenant/match-alerts`.
  Outcome: `{"success":true,"message":"Match alerts retrieved successfully"}`.
  Response structure: `{"success":"boolean","message":"string","data":["<empty; item shape unspecified>"]}`.

### R046 — 4. Toggle (Pause/Resume) Match Alert

- Folder/module: **TENANT/Match Alert**. Source: `Renta.postman_collection.json:4934`; request: `Renta.postman_collection.json:4936`.
- Scope: **Excluded** from admin coverage. Consumer/owner/artisan workflow; no explicit admin operation or selected admin-support dependency.
- Request: **PATCH** `{{apiUrl}}/tenant/match-alerts/:id/toggle`.
- Path parameters: `:id`. URL variable definitions: `[{"key":"id","value":"{{sample_alert_id}}"}]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `apiUrl`, `sample_alert_id`.
- Description/validation source: `Renta.postman_collection.json:4957`. Example presence alone does not establish requiredness.
- Request body: none documented.

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **200 OK** — 200 - SUCCESS; `Renta.postman_collection.json:4960`. Saved original request: `PATCH {{apiUrl}}/tenant/match-alerts/:id/toggle`.
  Outcome: `{"success":true,"message":"Match alert updated successfully"}`.
  Response structure: `{"success":"boolean","message":"string","data":{"id":"string","user_id":"string","title":"string","state":"string","lga":"string","listing_type":"string","is_active":"boolean","created_at":"string","updated_at":"string","is_subscribed_tier":"boolean"}}`.
- **500 Internal Server Error** — 500 - Internal Server Error / alert not found; `Renta.postman_collection.json:5008`. Saved original request: `PATCH {{apiUrl}}/tenant/match-alerts/:id/toggle`.
  Outcome: `{"success":false,"error":"Failed to toggle match alert"}`.
  Response structure: `{"success":"boolean","error":"string"}`.

### R047 — 5. Delete Match Alert

- Folder/module: **TENANT/Match Alert**. Source: `Renta.postman_collection.json:5058`; request: `Renta.postman_collection.json:5060`.
- Scope: **Excluded** from admin coverage. Consumer/owner/artisan workflow; no explicit admin operation or selected admin-support dependency.
- Request: **DELETE** `{{apiUrl}}/tenant/match-alerts/:id`.
- Path parameters: `:id`. URL variable definitions: `[{"key":"id","value":"{{sample_alert_id}}"}]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[{"key":"Authorization","value":"Bearer {{tenant_access_token}}"}]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `apiUrl`, `sample_alert_id`, `tenant_access_token`.
- Request body: none documented.

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **200 OK** — 200 - SUCCESS; `Renta.postman_collection.json:5087`. Saved original request: `DELETE {{apiUrl}}/tenant/match-alerts/:id`.
  Outcome: `{"success":true,"message":"Match alert deleted successfully"}`.
  Response structure: `{"success":"boolean","message":"string"}`.
- **404 Not Found** — 404 - Not found; `Renta.postman_collection.json:5139`. Saved original request: `DELETE {{apiUrl}}/tenant/match-alerts/:id`.
  Outcome: `{"success":false,"error":"Match alert not found"}`.
  Response structure: `{"success":"boolean","error":"string"}`.

### R048 — 6. Get Filter Options

- Folder/module: **TENANT/Match Alert**. Source: `Renta.postman_collection.json:5193`; request: `Renta.postman_collection.json:5195`.
- Scope: **Excluded** from admin coverage. Consumer/owner/artisan workflow; no explicit admin operation or selected admin-support dependency.
- Request: **GET** `{{apiUrl}}/tenant/match-alerts/filter-options`.
- Path parameters: none explicit. URL variable definitions: `[]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `apiUrl`.
- Description/validation source: `Renta.postman_collection.json:5209`. Example presence alone does not establish requiredness.
- Documented access/validation notes (selected prose/table rows, no inferred schema):

  > | Parameter | Type | Required | Description |
  > | `listing_type` | string | Optional | Property category (`apartment`, `house`, `duplex`, `land`, `office`, `commercial`, `shop`, `warehouse`). Defaults to `apartment`. |

- Request body: none documented.

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **200 OK** — 200 - Success; `Renta.postman_collection.json:5212`. Saved original request: `GET {{apiUrl}}/tenant/match-alerts/filter-options`.
  Outcome: `{"success":true,"message":"Filter options retrieved successfully"}`.
  Response structure: `{"success":"boolean","message":"string","data":{"listing_type":"string","supported_listing_types":["string"],"amenities":["string"],"features":[{"key":"string","label":"string","type":"string","description":"string"},{"key":"string","label":"string","type":"string","description":"string","options":[{"value":"string","label":"string"}]},{"key":"string","label":"string","type":"string","options":[{"value":"string","label":"string"}]},{"key":"string","label":"string","type":"string","min":"integer","max":"integer"}]}}`.

### R049 — GET TENANCY APPLICATIONS

- Folder/module: **LANDLORD/TENANCY MANAGEMENT**. Source: `Renta.postman_collection.json:5266`; request: `Renta.postman_collection.json:5268`.
- Scope: **Excluded** from admin coverage. Consumer/owner/artisan workflow; no explicit admin operation or selected admin-support dependency.
- Request: **GET** `{{apiUrl}}/landlord/applications`.
- Path parameters: none explicit. URL variable definitions: `[]`.
- Query parameters (including disabled documented examples): `[{"key":"property_id","value":"","description":"optional, property id","disabled":true},{"key":"status","value":"rejected","description":"optional, pending, accepted, rejected","disabled":true}]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `apiUrl`.
- Description/validation source: `Renta.postman_collection.json:5295`. Example presence alone does not establish requiredness.
- Documented access/validation notes (selected prose/table rows, no inferred schema):

  > Lists incoming rental applications across the landlord's properties (filterable by `property_id` and `status`).

- Request body: none documented.

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **200 OK** — SUCCESS; `Renta.postman_collection.json:5298`. Saved original request: `GET {{apiUrl}}/landlord/applications`.
  Outcome: `{"success":true,"message":"Tenancy applications retrieved successfully"}`.
  Response structure: `{"success":"boolean","message":"string","data":["<empty; item shape unspecified>"]}`.

### R050 — GET TENANCY APPLICATION DETAILS BY ID

- Folder/module: **LANDLORD/TENANCY MANAGEMENT**. Source: `Renta.postman_collection.json:5336`; request: `Renta.postman_collection.json:5338`.
- Scope: **Excluded** from admin coverage. Consumer/owner/artisan workflow; no explicit admin operation or selected admin-support dependency.
- Request: **GET** `{{apiUrl}}/landlord/applications/{{application_id}}`.
- Path parameters: `{{application_id}}`. URL variable definitions: `[]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `apiUrl`, `application_id`.
- Request body: none documented.

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **200 OK** — SUCCESS; `Renta.postman_collection.json:5354`. Saved original request: `GET {{apiUrl}}/landlord/applications/{{application_id}}`.
  Outcome: `{"success":true,"message":"Tenancy application retrieved successfully"}`.
  Response structure: `{"success":"boolean","message":"string","data":{"id":"string","property_id":"string","property_title":"string","tenant_id":"string","landlord_id":"string","status":"string","proposed_move_in_date":"string","lease_duration_months":"integer","offered_rent":"integer","notes":"string","applicant":{"user_id":"string","full_name":"string","email":"string","phone_number":"string","employment_status":"string","monthly_income_range":"string","credit_score":"integer","verification_status":"string","emergency_contact":{"email":"string","name":"string","phone_number":"string","relationship":"string"},"guarantor_info":{"address":"string","email":"string","employer":"string","name":"string","phone_number":"string","relationship":"string"}},"created_at":"string","updated_at":"string"}}`.

### R051 — GET ALL TENANTS

- Folder/module: **LANDLORD/TENANCY MANAGEMENT**. Source: `Renta.postman_collection.json:5393`; request: `Renta.postman_collection.json:5395`.
- Scope: **Excluded** from admin coverage. Consumer/owner/artisan workflow; no explicit admin operation or selected admin-support dependency.
- Request: **GET** `{{apiUrl}}/landlord/tenants`.
- Path parameters: none explicit. URL variable definitions: `[]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `apiUrl`.
- Description/validation source: `Renta.postman_collection.json:5408`. Example presence alone does not establish requiredness.
- Request body: none documented.

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **200 OK** — SUCCESS; `Renta.postman_collection.json:5411`. Saved original request: `GET {{apiUrl}}/landlord/tenants`.
  Outcome: `{"success":true,"message":"Active tenants retrieved successfully"}`.
  Response structure: `{"success":"boolean","message":"string","data":[{"tenancy_id":"string","property_id":"string","property_title":"string","property_address":"string","tenant_id":"string","tenant_name":"string","tenant_email":"string","tenant_phone":"string","start_date":"string","end_date":"string","rent_amount":"integer","days_remaining":"integer","status":"string","created_at":"string"}]}`.

### R052 — TENANCY HISTORY BY PROPERTY ID

- Folder/module: **LANDLORD/TENANCY MANAGEMENT**. Source: `Renta.postman_collection.json:5449`; request: `Renta.postman_collection.json:5451`.
- Scope: **Excluded** from admin coverage. Consumer/owner/artisan workflow; no explicit admin operation or selected admin-support dependency.
- Request: **GET** `{{apiUrl}}/landlord/properties/:id/tenants/history`.
- Path parameters: `:id`. URL variable definitions: `[{"key":"id","value":"{{property_id}}"}]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `apiUrl`, `property_id`.
- Description/validation source: `Renta.postman_collection.json:5473`. Example presence alone does not establish requiredness.
- Request body: none documented.

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **200 OK** — 200 - SUCCESS; `Renta.postman_collection.json:5476`. Saved original request: `GET {{apiUrl}}/landlord/properties/:id/tenants/history`.
  Outcome: `{"success":true,"message":"Property tenancy history retrieved successfully"}`.
  Response structure: `{"success":"boolean","message":"string","data":[{"id":"string","property_id":"string","property_title":"string","property_address":"string","tenant_id":"string","tenant_name":"string","tenant_email":"string","tenant_phone":"string","landlord_id":"string","application_id":"string","status":"string","start_date":"string","end_date":"string","rent_amount":"integer","payment_frequency":"string","caution_fee":"integer","service_charge":"integer","days_remaining":"integer","created_at":"string","updated_at":"string"}]}`.

### R053 — ACCEPT TENANCY REQUEST BY APPLICATION ID

- Folder/module: **LANDLORD/TENANCY MANAGEMENT**. Source: `Renta.postman_collection.json:5523`; request: `Renta.postman_collection.json:5525`.
- Scope: **Excluded** from admin coverage. Consumer/owner/artisan workflow; no explicit admin operation or selected admin-support dependency.
- Request: **POST** `{{apiUrl}}/landlord/applications/{{application_id}}/accept`.
- Path parameters: `{{application_id}}`. URL variable definitions: `[]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `apiUrl`, `application_id`.
- Description/validation source: `Renta.postman_collection.json:5549`. Example presence alone does not establish requiredness.
- Documented access/validation notes (selected prose/table rows, no inferred schema):

  > Atomic transaction that accepts the applicant, creates an active lease record in `tenancies`, toggles the property status to `'rented'`, and auto-rejects other pending applications for that listing.

- Body mode: `raw`; options: `{"raw":{"language":"json"}}`. Fields/examples below include optional commented fields and Postman templates; credentials/contact literals sanitized.

```text
{
    "start_date": "2026-10-01", // YYYY-MM-DD optional as it uses the default date
    "end_date": "2027-09-30", // Optional — YYYY-MM-DD
    "rent_amount": 1500000, // Optional
    "payment_frequency": "annually", // Optional — defaults to 'annually'
    "caution_fee": 100000, // Optional
    "service_charge": 50000 // Optional
}
```

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **201 Created** — SUCCESS; `Renta.postman_collection.json:5552`. Saved original request: `POST {{apiUrl}}/landlord/applications/{{application_id}}/accept`.
  Outcome: `{"success":true,"message":"Tenancy application accepted and property rented successfully"}`.
  Response structure: `{"success":"boolean","message":"string","data":{"id":"string","property_id":"string","tenant_id":"string","landlord_id":"string","application_id":"string","status":"string","start_date":"string","end_date":"string","rent_amount":"integer","payment_frequency":"string","caution_fee":"integer","service_charge":"integer","days_remaining":"integer","created_at":"string","updated_at":"string"}}`.

### R054 — REJECT TENANCY REQUEST BY APPLICATION ID

- Folder/module: **LANDLORD/TENANCY MANAGEMENT**. Source: `Renta.postman_collection.json:5592`; request: `Renta.postman_collection.json:5594`.
- Scope: **Excluded** from admin coverage. Consumer/owner/artisan workflow; no explicit admin operation or selected admin-support dependency.
- Request: **POST** `{{apiUrl}}/landlord/applications/{{application_id}}/reject`.
- Path parameters: `{{application_id}}`. URL variable definitions: `[]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `apiUrl`, `application_id`.
- Description/validation source: `Renta.postman_collection.json:5618`. Example presence alone does not establish requiredness.
- Documented access/validation notes (selected prose/table rows, no inferred schema):

  > Rejects an application with a mandatory written reason.

- Body mode: `raw`; options: `{"raw":{"language":"json"}}`. Fields/examples below include optional commented fields and Postman templates; credentials/contact literals sanitized.

```text
{
    "reason": "amount is too small for tenancy to be considered, thank you for applying."
}
```

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **500 Internal Server Error** — ERROR - TENANCY NOT UNDER REVIEW; `Renta.postman_collection.json:5621`. Saved original request: `POST {{apiUrl}}/landlord/applications/{{application_id}}/reject`.
  Outcome: `{"success":false,"error":"tenancy application is not pending review"}`.
  Response structure: `{"success":"boolean","error":"string"}`.

### R055 — TERMINATE TENANCY BY TENANCY ID

- Folder/module: **LANDLORD/TENANCY MANAGEMENT**. Source: `Renta.postman_collection.json:5670`; request: `Renta.postman_collection.json:5672`.
- Scope: **Excluded** from admin coverage. Consumer/owner/artisan workflow; no explicit admin operation or selected admin-support dependency.
- Request: **POST** `{{apiUrl}}/landlord/tenancies/{{tenancy_id}}/terminate`.
- Path parameters: `{{tenancy_id}}`. URL variable definitions: `[]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `apiUrl`, `tenancy_id`.
- Body mode: `raw`; options: `{"raw":{"language":"json"}}`. Fields/examples below include optional commented fields and Postman templates; credentials/contact literals sanitized.

```text
{
    "reason": "Unacceptable price"
}
```

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **200 OK** — SUCCESS; `Renta.postman_collection.json:5698`. Saved original request: `POST {{apiUrl}}/landlord/tenancies/{{tenancy_id}}/terminate`.
  Outcome: `{"success":true,"message":"Tenancy terminated successfully and property status reset to for_rent"}`.
  Response structure: `{"success":"boolean","message":"string"}`.

### R056 — OFFLINE  ENTRY TO ACCEPT TENANCY

- Folder/module: **LANDLORD/TENANCY MANAGEMENT**. Source: `Renta.postman_collection.json:5747`; request: `Renta.postman_collection.json:5749`.
- Scope: **Excluded** from admin coverage. Consumer/owner/artisan workflow; no explicit admin operation or selected admin-support dependency.
- Request: **POST** `{{apiUrl}}/landlord/properties/{{property_id}}/tenants/assign`.
- Path parameters: `{{property_id}}`. URL variable definitions: `[]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `apiUrl`, `property_id`.
- Description/validation source: `Renta.postman_collection.json:5774`. Example presence alone does not establish requiredness.
- Body mode: `raw`; options: `{"raw":{"language":"json"}}`. Fields/examples below include optional commented fields and Postman templates; credentials/contact literals sanitized.

```text
{
    "tenant_identifier": "01a080bd-0a82-7e5b-8f4f-2391e31cdcfa", // Email, Phone number, or User ID
    "start_date": "2026-10-01", // YYYY-MM-DD
    "end_date": "2027-09-30", // YYYY-MM-DD
    "rent_amount": 1500000,
    "payment_frequency": "annually", // Optional annually, monthly
    "caution_fee": 100000, // Optional
    "service_charge": 50000 // Optional
}
```

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **404 Not Found** — ERROR - Tenant not found; `Renta.postman_collection.json:5777`. Saved original request: `POST {{apiUrl}}/landlord/properties/{{property_id}}/tenants/assign`.
  Outcome: `{"success":false,"error":"Tenant user not found with provided identifier"}`.
  Response structure: `{"success":"boolean","error":"string"}`.
- **201 Created** — SUCCESS; `Renta.postman_collection.json:5825`. Saved original request: `POST {{apiUrl}}/landlord/properties/{{property_id}}/tenants/assign`.
  Outcome: `{"success":true,"message":"Tenant assigned and property rented successfully"}`.
  Response structure: `{"success":"boolean","message":"string","data":{"id":"string","property_id":"string","tenant_id":"string","tenant_name":"string","tenant_email":"string","tenant_phone":"string","landlord_id":"string","status":"string","start_date":"string","end_date":"string","rent_amount":"integer","payment_frequency":"string","caution_fee":"integer","service_charge":"integer","days_remaining":"integer","created_at":"string","updated_at":"string"}}`.

### R057 — FETCH PROFILE DETAILS

- Folder/module: **LANDLORD/PROFILE**. Source: `Renta.postman_collection.json:5881`; request: `Renta.postman_collection.json:5883`.
- Scope: **Excluded** from admin coverage. Consumer/owner/artisan workflow; no explicit admin operation or selected admin-support dependency.
- Request: **GET** `{{apiUrl}}/landlord/profile`.
- Path parameters: none explicit. URL variable definitions: `[]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `apiUrl`.
- Request body: none documented.

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **200 OK** — 200 - success; `Renta.postman_collection.json:5898`. Saved original request: `GET {{apiUrl}}/landlord/profile`.
  Outcome: `{"success":true,"message":"Landlord profile loaded successfully"}`.
  Response structure: `{"success":"boolean","message":"string","data":{"id":"string","user_id":"string","company_name":"string","tax_id":"string","is_corporate":"boolean","total_properties":"integer","created_at":"string","updated_at":"string"}}`.

### R058 — UPDATE PROFILE DETAILS

- Folder/module: **LANDLORD/PROFILE**. Source: `Renta.postman_collection.json:5940`; request: `Renta.postman_collection.json:5942`.
- Scope: **Excluded** from admin coverage. Consumer/owner/artisan workflow; no explicit admin operation or selected admin-support dependency.
- Request: **PUT** `{{apiUrl}}/landlord/profile`.
- Path parameters: none explicit. URL variable definitions: `[]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `$randomCompanyName`, `$randomUUID`, `apiUrl`.
- Body mode: `raw`; options: `{"raw":{"language":"json"}}`. Fields/examples below include optional commented fields and Postman templates; credentials/contact literals sanitized.

```text
{
    "company_name": "{{$randomCompanyName}}", // optional
    "tax_id": "{{$randomUUID}}", // optional
    "is_corporate": false // boolean e.g true, false
}
```

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **200 OK** — 200 - SUCCESS; `Renta.postman_collection.json:5966`. Saved original request: `PUT {{apiUrl}}/landlord/profile`.
  Outcome: `{"success":true,"message":"Landlord profile saved successfully"}`.
  Response structure: `{"success":"boolean","message":"string","data":{"id":"string","user_id":"string","company_name":"string","is_corporate":"boolean","total_properties":"integer","created_at":"string","updated_at":"string"}}`.

### R059 — Dashboard

- Folder/module: **LANDLORD**. Source: `Renta.postman_collection.json:6015`; request: `Renta.postman_collection.json:6017`.
- Scope: **Excluded** from admin coverage. Consumer/owner/artisan workflow; no explicit admin operation or selected admin-support dependency.
- Request: **GET** `{{apiUrl}}/landlord/dashboard`.
- Path parameters: none explicit. URL variable definitions: `[]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `apiUrl`.
- Request body: none documented.

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **200 OK** — SUCCESS; `Renta.postman_collection.json:6032`. Saved original request: `GET {{apiUrl}}/landlord/dashboard`.
  Outcome: `{"success":true,"message":"Dashboard loaded successfully"}`.
  Response structure: `{"success":"boolean","message":"string","data":{"profile":{"id":"string","user_id":"string","company_name":"string","is_verified":"boolean","total_properties":"integer","created_at":"string"},"properties":[{"id":"string","title":"string","address":"string","rent_amount":"integer","is_occupied":"boolean"}]}}`.
- **401 Unauthorized** — ERROR - Unauthorized; `Renta.postman_collection.json:6068`. Saved original request: `GET {{apiUrl}}/landlord/dashboard`.
  Outcome: `{"success":false,"error":"Missing or invalid authorization token"}`.
  Response structure: `{"success":"boolean","error":"string"}`.

### R060 — Create Booking Slot - Batch Mode Copy

- Folder/module: **LANDLORD**. Source: `Renta.postman_collection.json:6106`; request: `Renta.postman_collection.json:6108`.
- Scope: **Shared supporting**; normalized group `POST /properties/:id/inspection-slots/batch`; status **Incorrect integration**. All aliases: R060, R093.
- Request: **POST** `{{apiUrl}}/properties/:property_id/inspection-slots/batch`.
- Path parameters: `:property_id`. URL variable definitions: `[{"key":"property_id","value":"3078ff0c-9976-4e2f-b13e-7d541fd7177f"}]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `apiUrl`.
- Body mode: `raw`; options: `{"raw":{"language":"json"}}`. Fields/examples below include optional commented fields and Postman templates; credentials/contact literals sanitized.

```text
{
  "date": "2026-09-15",
  "start_time": "09:00",
  "end_time": "15:00",
  "slot_duration_minutes": 30,
  "break_duration_minutes": 0
}
```

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **201 Created** — Success; `Renta.postman_collection.json:6140`. Saved original request: `POST {{apiUrl}}/properties/:property_id/inspection-slots/batch`.
  Outcome: `{"success":true,"message":"Inspection slots generated successfully"}`.
  Response structure: `{"success":"boolean","message":"string","data":{"count":"integer","date":"string","property_id":"string","slots":[{"id":"string","property_id":"string","slot_date":"string","start_time":"string","end_time":"string","status":"string","created_at":"string","updated_at":"string"}]}}`.
- **400 Bad Request** — Error - Property not Found; `Renta.postman_collection.json:6193`. Saved original request: `POST {{apiUrl}}/properties/:property_id/inspection-slots/batch`.
  Outcome: `{"success":false,"error":"property not found"}`.
  Response structure: `{"success":"boolean","error":"string"}`.
- **403 Forbidden** — Error - Invalid permission to handle inspection; `Renta.postman_collection.json:6246`. Saved original request: `POST {{apiUrl}}/properties/:property_id/inspection-slots/batch`.
  Outcome: `{"success":false,"error":"you do not have permission to manage inspections for this property"}`.
  Response structure: `{"success":"boolean","error":"string"}`.

### R061 — Search Landlords (Protected: Agent / Admin)

- Folder/module: **LANDLORD**. Source: `Renta.postman_collection.json:6301`; request: `Renta.postman_collection.json:6303`.
- Scope: **Shared supporting**; normalized group `GET /landlords/search`; status **Missing**. All aliases: R061.
- Request: **GET** `{{apiUrl}}/landlords/search`.
- Path parameters: none explicit. URL variable definitions: `[]`.
- Query parameters (including disabled documented examples): `[{"key":"query","value":"kirk","description":"fullname, email, company name","disabled":true},{"key":"page","value":"1","disabled":true},{"key":"limit","value":"1","disabled":true}]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `apiUrl`.
- Description/validation source: `Renta.postman_collection.json:6334`. Example presence alone does not establish requiredness.
- Documented access/validation notes (selected prose/table rows, no inferred schema):

  > ## Search Landlords (Protected: Agent / Admin)
  > - **Access:** **Protected** — Requires `Authorization: Bearer` with role `agent` or `admin` and verified contact.
  > | Parameter | Required | Default | Description |
  > | `limit` | No | `20` | Items per page. Maximum: `50`. |

- Request body: none documented.

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **200 OK** — SUCCESS; `Renta.postman_collection.json:6337`. Saved original request: `GET {{apiUrl}}/landlords/search`.
  Outcome: `{"success":true,"message":"Landlords retrieved successfully"}`.
  Response structure: `{"success":"boolean","message":"string","data":{"landlords":[{"id":"string","user_id":"string","full_name":"string","company_name":"string","is_corporate":"boolean","verification_status":"string","is_email_verified":"boolean","is_phone_verified":"boolean","active_listings_count":"integer","member_since":"string"}],"total_records":"integer","page":"integer","limit":"integer","total_pages":"integer"}}`.
- **403 Forbidden** — ERROR; `Renta.postman_collection.json:6377`. Saved original request: `GET {{apiUrl}}/landlords/search?query=ADELEKE`.
  Outcome: `{"success":false,"error":"Account verification required: please verify your email address or phone number to access this feature"}`.
  Response structure: `{"success":"boolean","error":"string"}`.

### R062 — Get Public Landlord Profile by ID (Sanitized)

- Folder/module: **LANDLORD**. Source: `Renta.postman_collection.json:6425`; request: `Renta.postman_collection.json:6438`.
- Scope: **Shared supporting**; normalized group `GET /landlords/:id`; status **Missing**. All aliases: R062.
- Request: **GET** `{{apiUrl}}/landlords/{{sample_landlord_id}}`.
- Path parameters: `{{sample_landlord_id}}`. URL variable definitions: `[]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `apiUrl`, `sample_landlord_id`.
- Description/validation source: `Renta.postman_collection.json:6451`. Example presence alone does not establish requiredness.
- Documented access/validation notes (selected prose/table rows, no inferred schema):

  > PUBLIC endpoint. Look up a property owner/landlord by Profile ID (e.g. `llr_...`) or User ID (e.g. `usr_...`).
  > Strictly sanitized to omit all financial details (`bank_account` NUBAN and bank name), tax IDs, BVN, and NIN. Exposes only safe public profile data and active listing counts.

- Request body: none documented.

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **200 OK** — SUCCESS; `Renta.postman_collection.json:6454`. Saved original request: `GET {{apiUrl}}/landlords/{{sample_landlord_id}}`.
  Outcome: `{"success":true,"message":"Landlord profile retrieved successfully"}`.
  Response structure: `{"success":"boolean","message":"string","data":{"id":"string","user_id":"string","full_name":"string","company_name":"string","is_corporate":"boolean","verification_status":"string","is_email_verified":"boolean","is_phone_verified":"boolean","active_listings_count":"integer","member_since":"string"}}`.

### R063 — Get All Users

- Folder/module: **ADMIN/User Management**. Source: `Renta.postman_collection.json:6504`; request: `Renta.postman_collection.json:6506`.
- Scope: **Admin-specific**; normalized group `GET /admin/users`; status **Incorrect integration**. All aliases: R063.
- Request: **GET** `{{apiUrl}}/admin/users`.
- Path parameters: none explicit. URL variable definitions: `[]`.
- Query parameters (including disabled documented examples): `[{"key":"role","value":"","description":"admin, tenant, landlord, agent, service_provider","disabled":true},{"key":"status","value":"","description":"active, suspended, deactivated, flagged","disabled":true},{"key":"verification_status","value":"unverified","description":"verified, unverified","disabled":true},{"key":"page","value":"","disabled":true},{"key":"limit","value":"","disabled":true},{"key":"search","value":"","description":"this works like basic search for name of the client you are searching for","disabled":true}]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `apiUrl`.
- Description/validation source: `Renta.postman_collection.json:6555`. Example presence alone does not establish requiredness.
- Request body: none documented.

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **200 OK** — 200 - SUCCESS; `Renta.postman_collection.json:6558`. Saved original request: `GET {{apiUrl}}/admin/users`.
  Outcome: `{"success":true,"message":"Users retrieved successfully"}`.
  Response structure: `{"success":"boolean","message":"string","data":{"users":[{"id":"string","full_name":"string","email":"string","phone_number":"string","role":"string","status":"string","verification_status":"string","is_phone_verified":"boolean","personas":{"has_tenant_profile":"boolean","has_landlord_profile":"boolean","has_agent_profile":"boolean","has_service_provider_profile":"boolean"},"created_at":"string","updated_at":"string"}],"page":"integer","limit":"integer","total_items":"integer","total_pages":"integer"}}`.
- **403 Forbidden** — ERROR - Insufficient Permission; `Renta.postman_collection.json:6594`. Saved original request: `GET {{apiUrl}}/admin/users`.
  Outcome: `{"success":false,"error":"Forbidden: insufficient permissions"}`.
  Response structure: `{"success":"boolean","error":"string"}`.

### R064 — Get User With User ID

- Folder/module: **ADMIN/User Management**. Source: `Renta.postman_collection.json:6668`; request: `Renta.postman_collection.json:6670`.
- Scope: **Admin-specific**; normalized group `GET /admin/users/:id`; status **Incorrect integration**. All aliases: R064.
- Request: **GET** `{{apiUrl}}/admin/users/{{user_id}}`.
- Path parameters: `{{user_id}}`. URL variable definitions: `[]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `apiUrl`, `user_id`.
- Request body: none documented.

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **200 OK** — SUCCESS; `Renta.postman_collection.json:6686`. Saved original request: `GET {{apiUrl}}/admin/users/{{user_id}}`.
  Outcome: `{"success":true,"message":"User details retrieved successfully"}`.
  Response structure: `{"success":"boolean","message":"string","data":{"user":{"id":"string","full_name":"string","email":"string","phone_number":"string","role":"string","status":"string","referral_code":"string","referred_by":"string","is_phone_verified":"boolean","created_at":"string","updated_at":"string"},"kyc":"null (other allowed types unspecified)","recent_audit_logs":["<empty; item shape unspecified>"]}}`.

### R065 — Update User Role

- Folder/module: **ADMIN/User Management**. Source: `Renta.postman_collection.json:6725`; request: `Renta.postman_collection.json:6727`.
- Scope: **Admin-specific**; normalized group `PATCH /admin/users/:id/role`; status **Incorrect integration**. All aliases: R065.
- Request: **PATCH** `{{apiUrl}}/admin/users/:id/role`.
- Path parameters: `:id`. URL variable definitions: `[{"key":"id","value":"01a08d4c-b2b6-77fc-ae19-1841a0f79704"}]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `apiUrl`.
- Description/validation source: `Renta.postman_collection.json:6757`. Example presence alone does not establish requiredness.
- Documented access/validation notes (selected prose/table rows, no inferred schema):

  > Moderate status (`active`, `suspended`, `deactivated`, `flagged`)

- Body mode: `raw`; options: `{"raw":{"language":"json"}}`. Fields/examples below include optional commented fields and Postman templates; credentials/contact literals sanitized.

```text
{
    "role": "admin", // tenant, landlord, agent, service_provider, admin
    "reason": "I don't like this dude"
}
```

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **400 Bad Request** — Error - Reason Required; `Renta.postman_collection.json:6760`. Saved original request: `PATCH {{apiUrl}}/admin/users/{id}/role`.
  Outcome: `{"success":false,"error":"reason is required for this administrative action"}`.
  Response structure: `{"success":"boolean","error":"string"}`.

### R066 — Update user account status

- Folder/module: **ADMIN/User Management**. Source: `Renta.postman_collection.json:6809`; request: `Renta.postman_collection.json:6811`.
- Scope: **Admin-specific**; normalized group `PATCH /admin/users/:id/status`; status **Incorrect integration**. All aliases: R066.
- Request: **PATCH** `{{apiUrl}}/admin/users/:id/status`.
- Path parameters: `:id`. URL variable definitions: `[{"key":"id","value":"01a0ac5e-6e27-7438-97de-e32e7099fd5f"}]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `$randomJobDescriptor`, `apiUrl`.
- Body mode: `raw`; options: `{"raw":{"language":"json"}}`. Fields/examples below include optional commented fields and Postman templates; credentials/contact literals sanitized.

```text
{
    "status": "active", // active, suspended, deactivated, flagged
    // "reason": "{{$randomJobDescriptor}}"
    "reason": "verified landlord"
}
```

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **400 Bad Request** — ERROR - Bad request; `Renta.postman_collection.json:6843`. Saved original request: `PATCH {{apiUrl}}/admin/users/:id/status`.
  Outcome: `{"success":false,"error":"invalid status: must be active, suspended, deactivated, or flagged"}`.
  Response structure: `{"success":"boolean","error":"string"}`.

### R067 — Audit logs

- Folder/module: **ADMIN/Audit Logs**. Source: `Renta.postman_collection.json:6903`; request: `Renta.postman_collection.json:6905`.
- Scope: **Admin-specific**; normalized group `GET /admin/audit-logs`; status **Incorrect integration**. All aliases: R067.
- Request: **GET** `{{apiUrl}}/admin/audit-logs`.
- Path parameters: none explicit. URL variable definitions: `[]`.
- Query parameters (including disabled documented examples): `[{"key":"admin_id","value":"01a061bf-8068-7f39-8281-565e406961e3","disabled":true},{"key":"target_entity","value":"user","disabled":true},{"key":"target_id","value":"","disabled":true},{"key":"action","value":"","disabled":true}]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `apiUrl`.
- Request body: none documented.

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **200 OK** — 200 - Success; `Renta.postman_collection.json:6942`. Saved original request: `GET {{apiUrl}}/admin/audit-logs`.
  Outcome: `{"success":true,"message":"Audit logs retrieved successfully"}`.
  Response structure: `{"success":"boolean","message":"string","data":{"logs":[{"id":"string","admin_id":"string","admin_name":"string","action":"string","target_entity":"string","target_id":"string","details":{"new_status":"string","previous_status":"string","reason":"string"},"ip_address":"string","created_at":"string"}],"page":"integer","limit":"integer","total_items":"integer","total_pages":"integer"}}`.

### R068 — Get Flagged reviews

- Folder/module: **ADMIN/Review Management**. Source: `Renta.postman_collection.json:7015`; request: `Renta.postman_collection.json:7017`.
- Scope: **Admin-specific**; normalized group `GET /admin/reviews/flagged`; status **Service only**. All aliases: R068.
- Request: **GET** `{{apiUrl}}/admin/reviews/flagged`.
- Path parameters: none explicit. URL variable definitions: `[]`.
- Query parameters (including disabled documented examples): `[{"key":"page","value":"","disabled":true},{"key":"limit","value":"2","disabled":true}]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `apiUrl`.
- Request body: none documented.

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **200 OK** — 200 - Success; `Renta.postman_collection.json:7045`. Saved original request: `GET {{apiUrl}}/admin/reviews/flagged`.
  Outcome: `{"success":true,"message":"Flagged reviews retrieved successfully"}`.
  Response structure: `{"success":"boolean","message":"string","data":{"reviews":[{"id":"string","reviewer_id":"string","reviewer_name":"string","target_type":"string","target_id":"string","interaction_type":"string","interaction_id":"string","is_verified_interaction":"boolean","rating":"number","headline":"string","review":"string","response_text":"string","responded_at":"string","is_flagged":"boolean","flag_reason":"string","created_at":"string","updated_at":"string"}],"total_count":"integer","page":"integer","page_size":"integer","total_pages":"integer"}}`.
- **403 Forbidden** — 403 - forbidden; `Renta.postman_collection.json:7086`. Saved original request: `GET {{apiUrl}}/admin/reviews/flagged`.
  Outcome: `{"success":false,"error":"Forbidden: insufficient permissions"}`.
  Response structure: `{"success":"boolean","error":"string"}`.

### R069 — Unflag a review by review id

- Folder/module: **ADMIN/Review Management**. Source: `Renta.postman_collection.json:7129`; request: `Renta.postman_collection.json:7131`.
- Scope: **Admin-specific**; normalized group `GET <unresolved>`; status **Needs backend clarification**. All aliases: R069.
- Request: **GET** `<empty URL>`.
- Path parameters: none explicit. URL variable definitions: `[]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: none.
- Request body: none documented.

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **200 OK** — 200 - Success; `Renta.postman_collection.json:7139`. Saved original request: `POST {{apiUrl}}/admin/reviews/{{review_id}}/unflag`.
  Outcome: `{"success":true,"message":"Review flag cleared successfully"}`.
  Response structure: `{"success":"boolean","message":"string","data":{"id":"string","reviewer_id":"string","reviewer_name":"string","target_type":"string","target_id":"string","interaction_type":"string","interaction_id":"string","is_verified_interaction":"boolean","rating":"number","headline":"string","review":"string","response_text":"string","responded_at":"string","is_flagged":"boolean","created_at":"string","updated_at":"string"}}`.

### R070 — DELETE A REVIEW

- Folder/module: **ADMIN/Review Management**. Source: `Renta.postman_collection.json:7183`; request: `Renta.postman_collection.json:7185`.
- Scope: **Admin-specific**; normalized group `DELETE /admin/reviews/:id`; status **Service only**. All aliases: R070.
- Request: **DELETE** `{{apiUrl}}/admin/reviews/{{review_id}}`.
- Path parameters: `{{review_id}}`. URL variable definitions: `[]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `apiUrl`, `review_id`.
- Request body: none documented.

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **200 OK** — 200 - Success; `Renta.postman_collection.json:7201`. Saved original request: `DELETE {{apiUrl}}/admin/reviews/{{review_id}}`.
  Outcome: `{"success":true,"message":"Review deleted by administrator"}`.
  Response structure: `{"success":"boolean","message":"string"}`.
- **404 Not Found** — 404 - Not found; `Renta.postman_collection.json:7242`. Saved original request: `DELETE {{apiUrl}}/admin/reviews/{{review_id}}`.
  Outcome: `{"success":false,"error":"review not found"}`.
  Response structure: `{"success":"boolean","error":"string"}`.

### R071 — Get Current Withdrawal Fee

- Folder/module: **ADMIN/WITHDRAWAL FEE SETUP**. Source: `Renta.postman_collection.json:7290`; request: `Renta.postman_collection.json:7292`.
- Scope: **Admin-specific**; normalized group `GET /admin/billing/fee-settings`; status **Service only**. All aliases: R071.
- Request: **GET** `{{apiUrl}}/admin/billing/fee-settings`.
- Path parameters: none explicit. URL variable definitions: `[]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `apiUrl`.
- Request body: none documented.

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **200 OK** — 200 - Success; `Renta.postman_collection.json:7308`. Saved original request: `GET {{apiUrl}}/admin/billing/fee-settings`.
  Outcome: `{"success":true,"message":"Fee settings retrieved successfully"}`.
  Response structure: `{"success":"boolean","message":"string","data":{"feature_code":"string","fee_percentage":"integer","cap_amount":"integer","min_withdrawal_amount":"integer","is_active":"boolean","updated_at":"string"}}`.
- **403 Forbidden** — 401 - Forbidden; `Renta.postman_collection.json:7349`. Saved original request: `GET {{apiUrl}}/admin/billing/fee-settings`.
  Outcome: `{"success":false,"error":"Forbidden: insufficient permissions"}`.
  Response structure: `{"success":"boolean","error":"string"}`.

### R072 — Admin Update Withdrawal Fee

- Folder/module: **ADMIN/WITHDRAWAL FEE SETUP**. Source: `Renta.postman_collection.json:7392`; request: `Renta.postman_collection.json:7394`.
- Scope: **Admin-specific**; normalized group `PUT /admin/billing/fee-settings`; status **Service only**. All aliases: R072.
- Request: **PUT** `{{apiUrl}}/admin/billing/fee-settings`.
- Path parameters: none explicit. URL variable definitions: `[]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `apiUrl`.
- Body mode: `raw`; options: `{"raw":{"language":"json"}}`. Fields/examples below include optional commented fields and Postman templates; credentials/contact literals sanitized.

```text
{
    "fee_percentage": 100,
    "cap_amount": 500,
    "min_withdrawal_amount": 100
}
```

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **403 Forbidden** — 401 - Forbidden; `Renta.postman_collection.json:7419`. Saved original request: `PUT {{apiUrl}}/admin/billing/fee-settings`.
  Outcome: `{"success":false,"error":"Forbidden: insufficient permissions"}`.
  Response structure: `{"success":"boolean","error":"string"}`.
- **200 OK** — 200 - Success; `Renta.postman_collection.json:7460`. Saved original request: `PUT {{apiUrl}}/admin/billing/fee-settings`.
  Outcome: `{"success":true,"message":"Fee settings updated successfully"}`.
  Response structure: `{"success":"boolean","message":"string","data":{"feature_code":"string","fee_percentage":"integer","cap_amount":"integer","min_withdrawal_amount":"integer","is_active":"boolean","updated_by":"string","updated_at":"string"}}`.

### R073 — Verify User Registration Application

- Folder/module: **ADMIN**. Source: `Renta.postman_collection.json:7514`; request: `Renta.postman_collection.json:7516`.
- Scope: **Admin-specific**; normalized group `POST /admin/users/:id/verify`; status **Incorrect integration**. All aliases: R073.
- Request: **POST** `{{apiUrl}}/admin/users/:id/verify`.
- Path parameters: `:id`. URL variable definitions: `[{"key":"id","value":"01a0ac5e-6e27-7438-97de-e32e7099fd5f"}]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `$randomCatchPhraseDescriptor`, `apiUrl`.
- Body mode: `raw`; options: `{"raw":{"language":"json"}}`. Fields/examples below include optional commented fields and Postman templates; credentials/contact literals sanitized.

```text
{
    "action": "approve" // "approve" or "reject"
    // "expires_at": "", // optional
    // "rejection_reason": "{{$randomCatchPhraseDescriptor}}" // optional
}
```

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **200 OK** — 200 - SUCCESS; `Renta.postman_collection.json:7548`. Saved original request: `POST {{apiUrl}}/admin/users/:id/verify`.
  Outcome: `{"success":true,"message":"User profile verification updated successfully"}`.
  Response structure: `{"success":"boolean","message":"string","data":{"id":"string","user_id":"string","country":"string","state":"string","lga":"string","id_type":"string","id_number":"string","id_image_url":"string","avatar_url":"string","verification_status":"string","verified_at":"string","verified_by":"string","created_at":"string","updated_at":"string"}}`.
- **400 Bad Request** — 400 - Bad request; `Renta.postman_collection.json:7601`. Saved original request: `POST {{apiUrl}}/admin/users/:id/verify`.
  Outcome: `{"success":false,"error":"action must be either approve or reject"}`.
  Response structure: `{"success":"boolean","error":"string"}`.
- **404 Not Found** — 404 - User Not Found; `Renta.postman_collection.json:7654`. Saved original request: `POST {{apiUrl}}/admin/users/:id/verify`.
  Outcome: `{"success":false,"error":"user not found"}`.
  Response structure: `{"success":"boolean","error":"string"}`.

### R074 — Admin Stats

- Folder/module: **ADMIN**. Source: `Renta.postman_collection.json:7709`; request: `Renta.postman_collection.json:7711`.
- Scope: **Admin-specific**; normalized group `GET /admin/stats`; status **Incorrect integration**. All aliases: R074.
- Request: **GET** `{{apiUrl}}/admin/stats`.
- Path parameters: none explicit. URL variable definitions: `[]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `apiUrl`.
- Request body: none documented.

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **200 OK** — 200 - SUCCESS; `Renta.postman_collection.json:7726`. Saved original request: `GET {{apiUrl}}/admin/stats`.
  Outcome: `{"success":true,"message":"Platform overview retrieved successfully"}`.
  Response structure: `{"success":"boolean","message":"string","data":{"total_users":"integer","total_landlords":"integer","total_tenants":"integer","total_properties":"integer","total_revenue":"integer","users":{"total":"integer","tenants":"integer","landlords":"integer","agents":"integer","service_providers":"integer","admins":"integer","new_last_30_days":"integer","new_last_7_days":"integer"},"verifications":{"pending":"integer","verified":"integer","rejected":"integer"},"properties":{"total":"integer","by_status":{"for_rent":"integer","for_sale":"integer","short_let":"integer","rented":"integer","sold":"integer"},"by_type":{"apartments":"integer","houses":"integer","land":"integer"},"total_portfolio_value":"integer","average_price":"integer","new_last_30_days":"integer"},"inspections":{"total_bookings":"integer","pending_bookings":"integer","confirmed_bookings":"integer","completed_bookings":"integer","cancelled_bookings":"integer","active_available_slots":"integer"},"engagement":{"total_favorites":"integer","pending_jobs":"integer","failed_jobs":"integer"}}}`.

### R075 — Get Profile

- Folder/module: **AGENT**. Source: `Renta.postman_collection.json:7769`; request: `Renta.postman_collection.json:7771`.
- Scope: **Excluded** from admin coverage. Consumer/owner/artisan workflow; no explicit admin operation or selected admin-support dependency.
- Request: **GET** `{{apiUrl}}/agent/profile`.
- Path parameters: none explicit. URL variable definitions: `[]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `apiUrl`.
- Request body: none documented.

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **403 Forbidden** — ERROR - Account Not Verified; `Renta.postman_collection.json:7786`. Saved original request: `GET {{apiUrl}}/agent/profile`.
  Outcome: `{"success":false,"error":"Account verification required: please verify your email address or phone number to access this feature"}`.
  Response structure: `{"success":"boolean","error":"string"}`.

### R076 — GET AGENT BY ID (PUBLIC)

- Folder/module: **AGENT**. Source: `Renta.postman_collection.json:7828`; request: `Renta.postman_collection.json:7830`.
- Scope: **Excluded** from admin coverage. Consumer/owner/artisan workflow; no explicit admin operation or selected admin-support dependency.
- Request: **GET** `{{apiUrl}}/agents/{{agent_id}}`.
- Path parameters: `{{agent_id}}`. URL variable definitions: `[]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `agent_id`, `apiUrl`.
- Request body: none documented.

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **200 OK** — 200 - SUCCESS; `Renta.postman_collection.json:7845`. Saved original request: `GET {{apiUrl}}/agents/{{agent_id}}`.
  Outcome: `{"success":true,"message":"Agent profile retrieved successfully"}`.
  Response structure: `{"success":"boolean","message":"string","data":{"id":"string","user_id":"string","full_name":"string","agency_name":"string","office_address":{"street":"string","city":"string","state":"string"},"experience_years":"integer","rating":"integer","verification_status":"string","is_email_verified":"boolean","is_phone_verified":"boolean","active_listings_count":"integer","member_since":"string"}}`.
- **500 Internal Server Error** — ERROR; `Renta.postman_collection.json:7885`. Saved original request: `GET {{apiUrl}}/agents/{{agent_id}}`.
  Outcome: `{"success":false,"error":"Failed to load agent profile"}`.
  Response structure: `{"success":"boolean","error":"string"}`.
- **404 Not Found** — ERROR - NOT FOUND; `Renta.postman_collection.json:7925`. Saved original request: `GET {{apiUrl}}/agents/{{agent_id}}`.
  Outcome: `{"success":false,"error":"Agent not found"}`.
  Response structure: `{"success":"boolean","error":"string"}`.

### R077 — FIND AGENT

- Folder/module: **AGENT**. Source: `Renta.postman_collection.json:7967`; request: `Renta.postman_collection.json:7969`.
- Scope: **Excluded** from admin coverage. Consumer/owner/artisan workflow; no explicit admin operation or selected admin-support dependency.
- Request: **GET** `{{apiUrl}}/agents`.
- Path parameters: none explicit. URL variable definitions: `[]`.
- Query parameters (including disabled documented examples): `[{"key":"query","value":"Lekki","disabled":true},{"key":"state","value":"Lagos","disabled":true},{"key":"specialty","value":"residential","disabled":true},{"key":"page","value":"1","disabled":true},{"key":"limit","value":"20","disabled":true}]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `apiUrl`.
- Request body: none documented.

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **200 OK** — SUCCESS; `Renta.postman_collection.json:8010`. Saved original request: `GET {{apiUrl}}/agents`.
  Outcome: `{"success":true,"message":"Agents retrieved successfully"}`.
  Response structure: `{"success":"boolean","message":"string","data":{"agents":[{"id":"string","user_id":"string","full_name":"string","agency_name":"string","office_address":{"street":"string","city":"string","state":"string"},"experience_years":"integer","rating":"integer","verification_status":"string","is_email_verified":"boolean","is_phone_verified":"boolean","active_listings_count":"integer","member_since":"string"}],"total_records":"integer","page":"integer","limit":"integer","total_pages":"integer"}}`.
- **500 Internal Server Error** — ERROR; `Renta.postman_collection.json:8076`. Saved original request: `GET {{apiUrl}}/agents`.
  Outcome: `{"success":false,"error":"Failed to search agents"}`.
  Response structure: `{"success":"boolean","error":"string"}`.

### R078 — Create or Upsert Agent Profile

- Folder/module: **AGENT**. Source: `Renta.postman_collection.json:8144`; request: `Renta.postman_collection.json:8146`.
- Scope: **Excluded** from admin coverage. Consumer/owner/artisan workflow; no explicit admin operation or selected admin-support dependency.
- Request: **PUT** `{{apiUrl}}/agent/profile`.
- Path parameters: none explicit. URL variable definitions: `[]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `apiUrl`.
- Description/validation source: `Renta.postman_collection.json:8168`. Example presence alone does not establish requiredness.
- Documented access/validation notes (selected prose/table rows, no inferred schema):

  > - **Access**: **Protected** (Authenticated user with verified email or phone)
  > - **Smart Fallback**: If `agency_name` is omitted on first creation, the backend automatically defaults to `"{User Full Name} Agency"` (or `"Independent Realtor"` if no full name is on file).
  > **Non-Destructive Partial Updates**: Omitted fields are safely preserved. For instance, updating only \`experience_years\` and \`specialties\` preserves previously saved \`agency_name\`, \`license_number\`, \`cac_number\`, and \`office_address\`.

- Body mode: `raw`; options: `{"raw":{"language":"json"}}`. Fields/examples below include optional commented fields and Postman templates; credentials/contact literals sanitized.

```text
{
    "agency_name": "Prime Realty Agency",
    "license_number": "REA-2026-001",
    "cac_number": "RC1234567",
    "office_address": {
        "street": "15 Admiralty Way",
        "city": "Lekki",
        "state": "Lagos",
        "country": "Nigeria",
        "postal_code": "106104"
    },
    "experience_years": 5,
    "specialties": [
        "Residential Properties",
        "Commercial Properties",
        "Property Management"
    ]
}
```

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **200 OK** — 200 - SUCCESS; `Renta.postman_collection.json:8171`. Saved original request: `PATCH {{apiUrl}}/agent/profile`.
  Outcome: `{"success":true,"message":"Agent profile saved successfully"}`.
  Response structure: `{"success":"boolean","message":"string","data":{"id":"string","user_id":"string","full_name":"string","email":"string","phone_number":"string","agency_name":"string","license_number":"string","cac_number":"string","office_address":{"street":"string","city":"string","state":"string","postal_code":"string"},"experience_years":"integer","specialties":["string"],"rating":"integer","total_reviews":"integer","active_listings_count":"integer","verification_status":"string","created_at":"string","updated_at":"string"}}`.

### R079 — CREATE LISTING

- Folder/module: **PROPERTY INSPECTIONS & BOOKINGS/PROPERTIES (ADMIN, AGENTS, LANDLORDS)**. Source: `Renta.postman_collection.json:8230`; request: `Renta.postman_collection.json:8232`.
- Scope: **Shared supporting**; normalized group `POST /properties`; status **Missing**. All aliases: R079, R080, R081, R082, R083.
- Request: **POST** `{{apiUrl}}/properties`.
- Path parameters: none explicit. URL variable definitions: `[]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `apiUrl`.
- Description/validation source: `Renta.postman_collection.json:8253`. Example presence alone does not establish requiredness.
- Documented access/validation notes (selected prose/table rows, no inferred schema):

  > ### Required Fields & Validation Rules
  > - **`price`** _(number, required)_: Must be strictly greater than `0`.
  > - **`property_description`** _(string, required)_: Cannot be blank.
  > - **`apartment_type`** _(string, optional)_: Default is `"2_bedroom"` (options: `"self_contain"`, `"studio"`, `"1_bedroom"`, `"2_bedroom"`, `"3_bedroom"`, `"penthouse"`, `"maisonette"`).
  > - **`currency`** _(string, optional)_: Defaults to `"NGN"` if omitted.
  > - **`status`** _(string, optional)_: Defaults to `"for_sale"` if omitted. Allowed: `"for_sale"`, `"for_rent"`, `"short_let"`, `"lease"`.
  > | Field | Type | Required | Description / Example |
  > | `status` | string | No | `"for_rent"`, `"for_sale"`, `"short_let"`, `"lease"` (default: `"for_sale"`) |
  > | `currency` | string | No | Default: `"NGN"` |
  > | Sub-field | Type | Default | Description |
  > | `water_source` | string | `""` | `"treated_borehole"`, `"public_mains"` |

- Body mode: `raw`; options: `{"raw":{"language":"json"}}`. Fields/examples below include optional commented fields and Postman templates; credentials/contact literals sanitized.

```text
{
    "apartment_listing": {
        "status": "for_sale",
        "price": 45000000,
        "currency": "NGN",
        "address": {
            "street": "123 Admiralty Way",
            "area": "Lekki Phase 1",
            "lga": "Eti-Osa",
            "city": "Lagos",
            "state": "Lagos State",
            "country": "Nigeria"
        },
        "location": {
            "latitude": 6.4474,
            "longitude": 3.4723,
            "neighborhood": "Lekki Phase 1",
            "estate_name": "Richmond Gate Estate"
        },
        "agent_contact": {
            "name": "John Doe",
            "phone": "+234-801-234-5678",
            "email": "example@example.com",
            "company": "Premier Realty Nigeria",
            "license_number": "NG-7890-RE"
        },
        "property_description": "Stunning luxury 2-bedroom serviced apartment located in Lekki Phase 1, Lagos. Features POP ceiling, fitted kitchen, 24/7 power backup, and dedicated parking.",
        "images": {
            "main": "https://example.com/images/apt001_main.jpg",
            "gallery": [
                "https://www.google.com/url?sa=t&source=web&rct=j&url=https%3A%2F%2Fprivateproperty.ng%2Flistings%2F5-bedroom-house-for-rent-lekki-phase-1-lagos-8PBCBS&ved=0CBYQjRxqGAoTCMjt2pfB9ZYDFQAAAAAdAAAAABCGAQ&opi=89978449",
                "https://www.google.com/imgres?q=houses%20for%20rent&imgurl=https%3A%2F%2Fimages.nigeriapropertycentre.com%2Fproperties%2Fimages%2Fthumbs%2F3666784%2F06aa1e24e17f22-1-bedroom-terraced-duplex-terraced-duplexes-for-rent-lekki-phase-1-lekki-lagos.webp&imgrefurl=https%3A%2F%2Fnigeriapropertycentre.com%2Ffor-rent%2Fhouses%2Flagos%2Fshowtype%3Fbedrooms%3D1&docid=uVuALVPdrpzFNM&tbnid=D0YXp3ujuXfbNM&vet=12ahUKEwiO6uuVwfWWAxXRQkEAHUg5L1AQnPAOegUI2gMQAA..i&w=400&h=300&hcb=2&ved=2ahUKEwiO6uuVwfWWAxXRQkEAHUg5L1AQnPAOegUI2gMQAA"
            ]
        },
        "legal_disclosures": {
            "title_type": "c_of_o",
            "c_of_o_number": "LO/2024/78912",
            "title_status": "freehold"
        },
        "apartment_specifications": {
            "apartment_type": "2_bedroom",
            "bedrooms": 2,
            "bathrooms": 2,
            "toilets": 3,
            "ensuite_bedrooms": 2,
            "square_meters": 115.5,
            "floor_number": 3,
            "total_floors": 6,
            "unit_number": "3B",
            "is_serviced": true,
            "service_charge": 1500000,
            "caution_fee": 300000,
            "agency_fee_percent": 10,
            "legal_fee_percent": 10,
            "condition": "brand_new",
            "furnished": "semi_furnished",
            "parking_spaces": 2,
            "has_balcony": true,
            "has_bq": false,
            "power_backup": "generator_24_7",
            "water_source": "treated_borehole",
            "interior_features": [
                "pop_ceiling",
                "fitted_kitchen",
                "heat_extractor",
                "water_heater"
            ]
        }
    }
}
// {
//   "house_listing": {
//     "status": "for_sale",
//     "price": 120000000,
//     "currency": "NGN",
//     "address": {
//       "street": "15 Isaac John Street",
//       "area": "Ikeja GRA",
//       "lga": "Ikeja",
//       "city": "Lagos",
//       "state": "Edo State",
//       "country": "Nigeria"
//     },
//     "location": {
//       "latitude": 6.5882,
//       "longitude": 3.3565,
//       "neighborhood": "Ikeja GRA"
//     },
//     "agent_contact": {
//       "name": "Jane Smith",
//       "phone": "+234-802-987-6543",
//       "email": "example@example.com",
//       "company": "Westside Real Estate"
//     },
//     "property_description": "Executive 5-bedroom fully detached duplex with 1-room Boys' Quarters (BQ) and swimming pool in Ikeja GRA.",
//     "images": {
//       "main": "https://example.com/images/hse002_main.jpg",
//       "gallery": [
//         "https://example.com/images/hse002_1.jpg",
//         "https://example.com/images/hse002_pool.jpg"
//       ]
//     },
//     "legal_disclosures": {
//       "title_type": "governors_consent",
//       "title_status": "clean"
//     },
//     "house_specifications": {
//       "house_type": "fully_detached_duplex",
//       "bedrooms": 5,
//       "bathrooms": 5,
//       "toilets": 6,
//       "ensuite_bedrooms": 5,
//       "plot_size_sqm": 600,
//       "stories": 2,
//       "is_serviced": false,
//       "condition": "brand_new",
//       "furnished": "unfurnished",
//       "parking_spaces": 4,
//       "has_swimming_pool": true,
//       "has_bq": true,
//       "bq_rooms": 1,
//       "compound_type": "stamped_concrete",
//       "fencing": "electric_fence",
//       "power_backup": "24_7_solar",
//       "water_source": "water_treatment_plant",
//       "interior_features": [
//         "pop_ceiling",
//         "fitted_kitchen",
//         "heat_extractor",
//         "jacuzzi",
//         "walk_in_closet"
//       ],
//       "exterior_features": [
//         "car_port",
//         "security_house",
//         "automated_gate"
//       ]
//     }
//   }
// }

// {
//     "land_listing": {
//         "status": "for_sale",
//         "price": 172700,
//         "currency": "NGN",
//         "address": {
//             "street": "Epe Expressway",
//             "area": "Alaro City Axis",
//             "lga": "Ibeju-Lekki",
//             "city": "Lekki",
//             "state": "Ogun State",
//             "country": "Nigeria"
//         },
//         "location": {
//             "latitude": 6.5841,
//             "longitude": 3.9833,
//             "estate_name": "Imperial Garden Estate"
//         },
//         "agent_contact": {
//             "name": "Chinedu Okafor",
//             "phone": "+234-809-876-5432",
//             "email": "[example@example.com](mailto:example@example.com)",
//             "company": "Prime Property Consultants Nigeria"
//         },
//         "property_description": "1 Full Plot (600sqm) dry and table land with Certificate of Occupancy (C of O) in a gated estate near Alaro City, Epe.",
//         "images": {
//             "main": "https://example.com/images/lnd003_main.jpg",
//             "gallery": [
//                 "https://example.com/images/lnd003_layout.jpg"
//             ]
//         },
//         "legal_disclosures": {
//             "title_type": "c_of_o",
//             "title_status": "verified"
//         },
//         "land_specifications": {
//             "land_size_sqm": 900,
//             "plots_count": 1.5,
//             "topography": "dry_land",
//             "land_condition": "cleared_and_ready_to_build",
//             "zoning": "mixed_use",
//             "is_in_estate": true,
//             "estate_name": "Green Valley Estate",
//             "development_fee": 2000,
//             "survey_fee": 7500,
//             "documentation_fee": 3500,
//             "road_access": "tarred_road",
//             "electricity_availability": "available_nearby",
//             "drainage_system": "open_drainage",
//             "is_fenced": false,
//             "is_corner_piece": true,
//             "title_type": "governors_consent",
//             "survey_plan_number": "OG/IBJ/2026/4521",
//             "potential_uses": [
//                 "residential_duplex",
//                 "commercial_building",
//                 "rental_apartments"
//             ]
//         }
//     }
// }
```

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **201 Created** — 200 - SUCCESS; `Renta.postman_collection.json:8256`. Saved original request: `POST {{apiUrl}}/properties`.
  Outcome: `{"success":true,"message":"Property listing created successfully"}`.
  Response structure: `{"success":"boolean","message":"string","data":{"id":"string","owner_id":"string","listing_id":"string","listing_type":"string","status":"string","price":"integer","currency":"string","address":{"street":"string","area":"string","lga":"string","city":"string","state":"string","country":"string"},"location":{"latitude":"number","longitude":"number","neighborhood":"string","estate_name":"string"},"listing_date":"string","agent_contact":{"name":"string","phone":"string","email":"string","company":"string","license_number":"string"},"images":{"main":"string","gallery":["string"]},"amenities":{},"nearby_places":{},"legal_disclosures":{"title_type":"string","c_of_o_number":"string","title_status":"string"},"property_description":"string","created_at":"string","updated_at":"string","details":{"property_id":"string","apartment_type":"string","bedrooms":"integer","bathrooms":"integer","toilets":"integer","ensuite_bedrooms":"integer","square_meters":"number","floor_number":"integer","total_floors":"integer","unit_number":"string","is_serviced":"boolean","service_charge":"integer","caution_fee":"integer","agency_fee_percent":"integer","legal_fee_percent":"integer","condition":"string","furnished":"string","parking_spaces":"integer","has_balcony":"boolean","has_bq":"boolean","power_backup":"string","water_source":"string","interior_features":["string"]}}}`.
- **403 Forbidden** — 403 - Forbidden; `Renta.postman_collection.json:8300`. Saved original request: `POST {{apiUrl}}/properties`.
  Outcome: `{"success":false,"error":"Forbidden: insufficient permissions"}`.
  Response structure: `{"success":"boolean","error":"string"}`.
- **403 Forbidden** — 403 - Forbidden; `Renta.postman_collection.json:8344`. Saved original request: `POST {{apiUrl}}/properties`.
  Outcome: `{"success":false,"error":"Account verification required: please verify your email address or phone number to access this feature"}`.
  Response structure: `{"success":"boolean","error":"string"}`.

### R080 — CREATE LISTING (LAND)

- Folder/module: **PROPERTY INSPECTIONS & BOOKINGS/PROPERTIES (ADMIN, AGENTS, LANDLORDS)**. Source: `Renta.postman_collection.json:8394`; request: `Renta.postman_collection.json:8396`.
- Scope: **Shared supporting**; normalized group `POST /properties`; status **Missing**. All aliases: R079, R080, R081, R082, R083.
- Request: **POST** `{{apiUrl}}/properties`.
- Path parameters: none explicit. URL variable definitions: `[]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `apiUrl`.
- Body mode: `raw`; options: `{"raw":{"language":"json"}}`. Fields/examples below include optional commented fields and Postman templates; credentials/contact literals sanitized.

```text
{
  "listing_type": "land",
  "status": "for_sale",
  "price": 40000000,
  "currency": "NGN",
  "property_description": "1 Full Plot (600sqm) table dry commercial land with Governor's Consent in Alaro City Axis.",
  "address": {
    "street": "Lekki-Epe Expressway",
    "area": "Alaro City Axis",
    "lga": "Epe",
    "city": "Epe",
    "state": "Lagos State",
    "country": "Nigeria"
  },
  "agent_contact": {
    "name": "Bamidele Lawal",
    "phone": "+2348037776655",
    "email": "example@example.com"
  },
  "images": {
    "main": "https://assets.renta.ng/land/main.jpg",
    "gallery": ["https://assets.renta.ng/land/survey.jpg"]
  },
  "legal_disclosures": {
    "title_type": "governors_consent",
    "title_status": "clean",
    "zoning": "commercial"
  },
  "land_specifications": {
    "land_size_sqm": 600,
    "plots_count": 1,
    "acres_count": 0,
    "hectares_count": 0,
    "topography": "table_dry",
    "land_condition": "fenced_and_gated",
    "zoning": "commercial",
    "is_in_estate": true,
    "estate_name": "Alaro Commercial Corridor",
    "development_fee": 2000000,
    "survey_fee": 400000,
    "documentation_fee": 300000,
    "road_access": "interlocked_tarred_road",
    "electricity_availability": "transformer_installed",
    "drainage_system": "covered_concrete",
    "is_fenced": true,
    "is_corner_piece": true,
    "title_type": "governors_consent",
    "survey_plan_number": "LA/EPE/2024/7712",
    "potential_uses": ["shopping_plaza", "office_complex", "fast_food_drive_thru"]
  }
}
```

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **201 Created** — 201 - CREATED; `Renta.postman_collection.json:8419`. Saved original request: `POST {{apiUrl}}/properties`.
  Outcome: `{"success":true,"message":"Property listing created successfully"}`.
  Response structure: `{"success":"boolean","message":"string","data":{"id":"string","owner_id":"string","listing_id":"string","listing_type":"string","status":"string","price":"integer","currency":"string","address":{"street":"string","area":"string","lga":"string","city":"string","state":"string","country":"string"},"location":{},"listing_date":"string","agent_contact":{"name":"string","phone":"string","email":"string"},"images":{"main":"string","gallery":["string"]},"amenities":{},"nearby_places":{},"legal_disclosures":{"title_type":"string","title_status":"string","zoning":"string"},"property_description":"string","caution_fee":"integer","caution_deposit":"integer","service_charge":"integer","legal_fee":"integer","legal_fee_percent":"integer","agency_fee":"integer","agency_fee_percent":"integer","utility_cost":"integer","utility_levy_cost":"integer","created_at":"string","updated_at":"string","details":{"property_id":"string","land_size_sqm":"integer","plots_count":"integer","topography":"string","land_condition":"string","zoning":"string","is_in_estate":"boolean","estate_name":"string","development_fee":"integer","survey_fee":"integer","documentation_fee":"integer","road_access":"string","electricity_availability":"string","drainage_system":"string","is_fenced":"boolean","is_corner_piece":"boolean","title_type":"string","survey_plan_number":"string","potential_uses":["string"]},"total_package_price":"integer","price_breakdown":{"annual_rent":"integer","rent":"integer","caution_deposit":"integer","caution_fee":"integer","legal_fee":"integer","legal_fee_percent":"integer","agency_fee":"integer","agency_fee_percent":"integer","utility_cost":"integer","utility_levy_cost":"integer","levy_cost":"integer","service_charge":"integer","total_package_price":"integer"},"is_sponsored":"boolean"}}`.

### R081 — CREATE LISTING (COMMERCIAL LISTING)

- Folder/module: **PROPERTY INSPECTIONS & BOOKINGS/PROPERTIES (ADMIN, AGENTS, LANDLORDS)**. Source: `Renta.postman_collection.json:8469`; request: `Renta.postman_collection.json:8471`.
- Scope: **Shared supporting**; normalized group `POST /properties`; status **Missing**. All aliases: R079, R080, R081, R082, R083.
- Request: **POST** `{{apiUrl}}/properties`.
- Path parameters: none explicit. URL variable definitions: `[]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[{"key":"Content-Type","value":"application/json"},{"key":"Authorization","value":"Bearer YOUR_AGENT_OR_LANDLORD_TOKEN"}]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `apiUrl`.
- Description/validation source: `Renta.postman_collection.json:8501`. Example presence alone does not establish requiredness.
- Documented access/validation notes (selected prose/table rows, no inferred schema):

  > - **Authorization**: `Bearer`
  > - **Permission Guard**: Requires user active role `landlord`, `agent`, or `admin`, with a **verified email**. (Tokens with `tenant` role return `403 Forbidden`).
  > ## 3\. Member Attributes Reference & Requirements
  > | Member / Field | Type | Requirement | Description & Allowed / Standard Values |
  > | `price` | `number` | **MANDATORY** | Rent or purchase price. Must be strictly greater than `0`. Example: `12000000`. |
  > | `property_description` | `string` | **MANDATORY** | Detailed marketing text highlighting features, traffic, and terms. |
  > | `status` | `string` | Optional | Commercial listing status. Values: `"for_rent"`, `"for_sale"`, `"lease"`, `"short_let"`. (Default: `"for_sale"`). |
  > | `currency` | `string` | Optional | Currency code. Standard: `"NGN"`, `"USD"`. (Default: `"NGN"`). |
  > | `available_from` | `string` | Optional | Handover/move-in date (Format: `YYYY-MM-DD`). Example: `"2026-11-01"`. |
  > | `showing_instructions` | `string` | Optional | Inspection instructions. Example: `"Call agent 2 hours ahead; keys with plaza facility manager."` |
  > | `address` | `object` | Optional | Location breakdown: `street`, `area`, `lga`, `city`, `state`, `country` (Default: `"Nigeria"`), `zip`. |
  > | `location` | `object` | Optional | GPS and landmarks: `latitude`, `longitude`, `neighborhood`, `landmark`, `estate_name`. |
  > | `agent_contact` | `object` | Optional | Contact details: `name`, `phone`, `email`, `company`, `license_number`. |
  > | `images` | `object` | Optional | Image URLs: `{"main": "https://...", "gallery": ["https://...", "https://..."]}`. |
  > | `legal_disclosures` | `object` | Optional | Title and regulatory certifications (see Section 4 for standard values). |
  > | `commercial_type` | `string` | **MANDATORY** | The sub-category of commercial real estate (see Section 5 for standard values). |
  > | `floor_area_sqm` | `number` | **MANDATORY** | Usable internal floor area in square meters ($m^2$). Must be $> 0$. Example: `150.5`. |
  > | `floor_number` | `int` | Optional | Floor level of unit. `0` = Ground floor, `1` = First floor, `-1` = Basement. (Default: `0`). |
  > | `total_floors` | `int` | Optional | Total stories of the plaza/commercial building. (Default: `1`). |
  > | `layout_type` | `string` | Optional | Internal spatial layout: `"open_plan"`, `"partitioned"`, `"semi_partitioned"`, `"shell_and_core"`. |
  > | `number_of_rooms` | `int` | Optional | Number of private partitioned offices, consulting rooms, or stock rooms. |
  > | `toilets` | `int` | Optional | Restroom count. (Default: `1`). |
  > | `toilet_type` | `string` | Optional | Restroom privacy: `"private_ensuite"`, `"shared_communal"`. |
  > | `ceiling_height_meters` | `number` | Optional | Clear vertical clearance in meters. Critical for showrooms & equipment. Example: `3.8`. |
  > | `power_source` | `string` | Optional | Primary supply: `"dedicated_transformer"`, `"public_disco"`, `"central_generator"`, `"solar_hybrid"`. |
  > | `disco_band` | `string` | Optional | DISCO power band: `"band_a"` (20+ hrs/day), `"band_b"` (16–20 hrs), `"band_c"` (12–16 hrs), `"band_d"` (8–12 hrs). |
  > | `power_backup` | `string` | Optional | Secondary supply: `"central_generator_24_7"`, `"business_hours_generator"`, `"solar_inverter"`, `"none"`. |
  > | `generator_provision` | `string` | Optional | Generator rights: `"central_only"`, `"dedicated_generator_space_provided"`, `"tenant_inverter_only"`, `"not_permitted"`. |
  > | `meter_type` | `string` | Optional | Metering: `"dedicated_prepaid"`, `"sub_metered"`, `"shared_estimated"`. |
  > | `has_main_road_frontage` | `bool` | Optional | Directly faces an expressway or commercial arterial road: `true` / `false`. |
  > | `foot_traffic_level` | `string` | Optional | Pedestrian exposure: `"high_density"`, `"medium"`, `"low"`. |
  > | `parking_spaces` | `int` | Optional | Dedicated customer and staff parking stalls. |
  > | `customer_parking_type` | `string` | Optional | Parking setup: `"plaza_compound"`, `"dedicated_lot"`, `"underground_parking"`, `"street_parking"`. |
  > | `has_loading_bay` | `bool` | Optional | Dedicated offloading area for supply vans and trucks: `true` / `false`. |
  > | `has_elevator` | `bool` | Optional | Passenger or goods lift serving the unit: `true` / `false`. |
  > | `water_source` | `string` | Optional | Supply: `"treated_industrial_borehole"`, `"public_mains"`, `"tanker_delivery"`, `"borehole_untreated"`. |
  > | `drainage_system` | `string` | Optional | Rain flood mitigation: `"covered_concrete_drainage"`, `"open_drainage"`, `"underground_culvert"`. |
  > | `pricing_model` | `string` | Optional | Pricing structure: `"per_annum"` (standard in Nigeria), `"per_sqm_per_annum"`, `"monthly"`. |
  > | `price_per_sqm` | `number` | Optional | Price per $m^2$ per year. Example: `80000`. |
  > | `service_charge` | `number` | Optional | Facility management / diesel deposit per annum. Example: `2500000`. |
  > | `caution_fee` | `number` | Optional | Refundable damages deposit. Example: `1000000`. |
  > | `agency_fee_percent` | `number` | Optional | Professional agency fee percentage. Standard: `10` (for 10%). |
  > | `legal_fee_percent` | `number` | Optional | Legal drafting fee percentage. Standard: `10` (for 10%). |
  > | `min_lease_period_years` | `int` | Optional | Minimum tenancy duration in years. Values: `1`, `2`, `3`, `5`. |
  > | `rent_escalation_rate` | `number` | Optional | Percentage increase on renewal/review. Example: `10` (10% review after 2 years). |
  > | `condition` | `string` | Optional | State of handover: `"shell_and_core"`, `"semi_fitted"`, `"fully_fitted"`, `"renovated"`. |
  > | `cooling_system` | `string` | Optional | Air conditioning status: `"central_hvac"`, `"split_units_installed"`, `"piping_ready"`, `"none"`. |
  > | `signage_branding_allowed` | `bool` | Optional | Permission to mount outdoor fascia boards/pylon signs: `true` / `false`. |
  > Specifies activities legally and structurally authorized for the space:
  > ### C. `restricted_uses` (Array of Strings)
  > - **`title_status`**: `"clean"`, `"verified"`, `"under_processing"`.
  > | `min_floor_area_sqm` | `float` | `80` | Minimum floor area in $m^2$. |
  > | `max_floor_area_sqm` | `float` | `250` | Maximum floor area in $m^2$. |
  > | `min_price` | `float` | `5000000` | Minimum price/rent. |
  > | `max_price` | `float` | `25000000` | Maximum price/rent. |
  > | `status` | `string` | `for_rent` | `"for_rent"`, `"for_sale"`, `"lease"`. |
  > | `sort_order` | `string` | `asc` | `"asc"` or `"desc"` (Default: `"desc"`). |
  > | `limit` | `int` | `10` | Records per page (Max: `100`). |
  > ## 7\. HTTP Status Codes & Error Responses
  > | Status Code | Message / Error | Reason & Resolution |
  > | `400 Bad Request` | `"commercial type is required"` | Provide a valid `"commercial_type"` inside `commercial_specifications`. |
  > | `400 Bad Request` | `"commercial floor area in square meters is required and must be greater than zero"` | Set `"floor_area_sqm"` to a positive number. |
  > | `400 Bad Request` | `"price is required and must be greater than zero"` | Set `"price"` to a positive amount. |
  > | `400 Bad Request` | `"property description is required"` | Add marketing text to `"property_description"`. |
  > | `401 Unauthorized` | `"Unauthorized: missing user session"` | Missing or expired JWT Bearer token. |
  > | `403 Forbidden` | `"Access forbidden: insufficient role permissions"` | The authenticated token belongs to a `tenant`. Use a `landlord`, `agent`, or `admin` account. |

- Body mode: `raw`; options: `{"raw":{"language":"json"}}`. Fields/examples below include optional commented fields and Postman templates; credentials/contact literals sanitized.

```text
{
    "commercial_listing": {
        "status": "for_rent",
        "price": 8500000,
        "currency": "NGN",
        "address": {
            "street": "Admiralty Way",
            "area": "Lekki Phase 1",
            "lga": "Eti-Osa",
            "city": "Lagos",
            "state": "Lagos State",
            "country": "Nigeria"
        },
        "location": {
            "latitude": 6.4474,
            "longitude": 3.4723,
            "estate_name": "The Palms Commercial Axis",
            "neighborhood": "Lekki Phase 1"
        },
        "agent_contact": { // THIS IS NULLABLE
            "name": "Adeyemi Johnson",
            "phone": "+234-802-123-4567",
            "email": "example@example.com",
            "company": "Apex Commercial Real Estate Nigeria"
        },
        "property_description": "Prime ground floor retail shop space in a newly constructed commercial plaza along Admiralty Way, Lekki Phase 1. High foot traffic, 24/7 central diesel power, dedicated prepaid meter, and customer parking.",
        "images": {
            "main": "https://example.com/images/com001_main.jpg",
            "gallery": [
                "https://example.com/images/com001_inside.jpg",
                "https://example.com/images/com001_frontage.jpg"
            ]
        },
        "legal_disclosures": {
            "title_type": "governors_consent",
            "title_status": "clean"
        },
        "commercial_specifications": {
            "commercial_type": "retail_shop",
            "floor_area_sqm": 120.5,
            "floor_number": 0,
            "total_floors": 4,
            "layout_type": "open_plan",
            "number_of_rooms": 1,
            "toilets": 2,
            "toilet_type": "private_ensuite",
            "ceiling_height_meters": 3.6,
            "power_source": "dedicated_transformer",
            "disco_band": "band_a",
            "power_backup": "central_generator_24_7",
            "generator_provision": "central_only",
            "meter_type": "dedicated_prepaid",
            "has_main_road_frontage": true,
            "foot_traffic_level": "high_density",
            "parking_spaces": 12,
            "customer_parking_type": "plaza_compound",
            "has_loading_bay": true,
            "has_elevator": true,
            "water_source": "treated_industrial_borehole",
            "drainage_system": "covered_concrete_drainage",
            "pricing_model": "per_annum",
            "price_per_sqm": 70539.42,
            "service_charge": 2500000,
            "caution_fee": 850000,
            "agency_fee_percent": 10,
            "legal_fee_percent": 10,
            "min_lease_period_years": 2,
            "rent_escalation_rate": 10,
            "condition": "semi_fitted",
            "cooling_system": "split_units_installed",
            "signage_branding_allowed": true,
            "permitted_uses": ["retail_boutique", "pharmacy", "supermarket", "financial_services"],
            "restricted_uses": ["auto_repair", "heavy_manufacturing", "club_lounge"],
            "security_features": ["uniformed_guards_24_7", "cctv_surveillance", "roller_shutter_doors"],
            "fire_safety_equipment": ["smoke_detectors", "fire_extinguishers", "emergency_exit_stairs"]
        }
    }
}
```

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **201 Created** — 200 - SUccess; `Renta.postman_collection.json:8504`. Saved original request: `POST {{apiUrl}}/properties`.
  Outcome: `{"success":true,"message":"Property listing created successfully"}`.
  Response structure: `{"success":"boolean","message":"string","data":{"id":"string","owner_id":"string","listing_id":"string","listing_type":"string","status":"string","price":"integer","currency":"string","address":{"street":"string","area":"string","lga":"string","city":"string","state":"string","country":"string"},"location":{"latitude":"number","longitude":"number","estate_name":"string","neighborhood":"string"},"listing_date":"string","agent_contact":{"name":"string","phone":"string","email":"string","company":"string"},"images":{"main":"string","gallery":["string"]},"amenities":{},"nearby_places":{},"legal_disclosures":{"title_type":"string","title_status":"string"},"property_description":"string","created_at":"string","updated_at":"string","details":{"property_id":"string","commercial_type":"string","floor_area_sqm":"number","floor_number":"integer","total_floors":"integer","layout_type":"string","number_of_rooms":"integer","toilets":"integer","toilet_type":"string","ceiling_height_meters":"number","power_source":"string","disco_band":"string","power_backup":"string","generator_provision":"string","meter_type":"string","has_main_road_frontage":"boolean","foot_traffic_level":"string","parking_spaces":"integer","customer_parking_type":"string","has_loading_bay":"boolean","has_elevator":"boolean","water_source":"string","drainage_system":"string","pricing_model":"string","price_per_sqm":"number","service_charge":"integer","caution_fee":"integer","agency_fee_percent":"integer","legal_fee_percent":"integer","min_lease_period_years":"integer","rent_escalation_rate":"integer","condition":"string","cooling_system":"string","signage_branding_allowed":"boolean","permitted_uses":["string"],"restricted_uses":["string"],"security_features":["string"],"fire_safety_equipment":["string"]},"is_sponsored":"boolean"}}`.

### R082 — CREATE LISTING (OFFICE)

- Folder/module: **PROPERTY INSPECTIONS & BOOKINGS/PROPERTIES (ADMIN, AGENTS, LANDLORDS)**. Source: `Renta.postman_collection.json:8563`; request: `Renta.postman_collection.json:8565`.
- Scope: **Shared supporting**; normalized group `POST /properties`; status **Missing**. All aliases: R079, R080, R081, R082, R083.
- Request: **POST** `{{apiUrl}}/properties`.
- Path parameters: none explicit. URL variable definitions: `[]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `apiUrl`.
- Description/validation source: `Renta.postman_collection.json:8586`. Example presence alone does not establish requiredness.
- Documented access/validation notes (selected prose/table rows, no inferred schema):

  > - **Authorization**: `Bearer`
  > - **Permission Guard**: Requires user active role `landlord`, `agent`, or `admin`, with a **verified email**. (Tokens with `tenant` role return `403 Forbidden`).
  > ## 3\. Member Attributes Reference & Requirements
  > | Member / Field | Type | Requirement | Description & Allowed / Standard Values |
  > | `price` | `number` | **MANDATORY** | Annual rent or purchase price. Must be strictly greater than `0`. Example: `35000000`. |
  > | `property_description` | `string` | **MANDATORY** | Detailed description highlighting corporate amenities, building grade, and location. |
  > | `status` | `string` | Optional | Listing status: `"for_rent"`, `"for_sale"`, `"lease"`, `"short_let"`. (Default: `"for_sale"`). |
  > | `currency` | `string` | Optional | Currency code: `"NGN"`, `"USD"`. (Default: `"NGN"`). |
  > | `available_from` | `string` | Optional | Move-in / handover date (`YYYY-MM-DD`). Example: `"2026-11-01"`. |
  > | `showing_instructions` | `string` | Optional | Protocol for corporate inspections. Example: `"Security sign-in at lobby; call facility manager 24 hours ahead."` |
  > | `address` | `object` | Optional | Location breakdown: `street`, `area`, `lga`, `city`, `state`, `country` (Default: `"Nigeria"`), `zip`. |
  > | `location` | `object` | Optional | Coordinates & landmarks: `latitude`, `longitude`, `neighborhood`, `landmark`, `estate_name`. |
  > | `agent_contact` | `object` | Optional | Contact info: `name`, `phone`, `email`, `company`, `license_number`. |
  > | `images` | `object` | Optional | Photos: `{"main": "https://...", "gallery": ["https://...", "https://..."]}`. |
  > | `legal_disclosures` | `object` | Optional | Regulatory & title status (`title_type`, `c_of_o_number`, `commercial_zoning_approval`). |
  > | `office_type` | `string` | **MANDATORY** | Corporate office category (see Section 4 for standard values). |
  > | `floor_area_sqm` | `number` | **MANDATORY** | Usable internal office floor area in $m^2$. Must be $> 0$. Example: `350.0`. |
  > | `workstation_capacity` | `int` | Optional | Estimated staff/desk capacity accommodated. Example: `40`. |
  > | `floor_number` | `int` | Optional | Floor level within the tower. `0` = Ground floor, `5` = 5th floor. (Default: `0`). |
  > | `total_floors` | `int` | Optional | Total stories of the office tower/building. (Default: `1`). |
  > | `layout_type` | `string` | Optional | Internal spatial layout: `"open_plan"`, `"partitioned"`, `"semi_partitioned"`, `"shell_and_core"`. |
  > | `number_of_rooms` | `int` | Optional | Number of private partitioned executive offices/suites. |
  > | `meeting_rooms` | `int` | Optional | Number of conference rooms / boardrooms. |
  > | `toilets` | `int` | Optional | Restroom count. (Default: `1`). |
  > | `toilet_type` | `string` | Optional | `"private_ensuite"` (exclusive to suite) vs `"shared_communal"` (floor restrooms). |
  > | `ceiling_height_meters` | `number` | Optional | Clear vertical clearance in meters. Example: `3.2`. |
  > | `has_reception_area` | `bool` | Optional | Dedicated reception lobby for the office suite: `true` / `false`. |
  > | `has_kitchenette` | `bool` | Optional | Dedicated staff break room / pantry / tea point: `true` / `false`. |
  > | `has_server_room` | `bool` | Optional | Dedicated IT / server room with independent cooling access: `true` / `false`. |
  > | `has_balcony` | `bool` | Optional | Private executive balcony or terrace: `true` / `false`. |
  > | `power_source` | `string` | Optional | Primary supply: `"dedicated_transformer"`, `"public_disco"`, `"central_generator"`, `"independent_power_plant"`. |
  > | `disco_band` | `string` | Optional | DISCO tariff band: `"band_a"` (20+ hrs/day), `"band_b"` (16–20 hrs), `"band_c"` (12–16 hrs). |
  > | `power_backup` | `string` | Optional | Secondary supply: `"central_generator_24_7"`, `"business_hours_generator"`, `"solar_inverter"`, `"none"`. |
  > | `generator_provision` | `string` | Optional | Generator rights: `"central_only"`, `"dedicated_space_provided"`, `"not_permitted"`. |
  > | `meter_type` | `string` | Optional | Billing: `"dedicated_prepaid"`, `"sub_metered"`, `"shared_estimated"`. |
  > | `internet_infrastructure` | `string` | Optional | Telecom readiness: `"fiber_optic_ready"`, `"pre_wired_cat6"`, `"satellite_friendly"`, `"none"`. |
  > | `cooling_system` | `string` | Optional | Air conditioning: `"central_chiller_hvac"`, `"split_units_installed"`, `"piping_ready"`, `"none"`. |
  > | `has_elevator` | `bool` | Optional | Passenger or service elevators available: `true` / `false`. |
  > | `elevators_count` | `int` | Optional | Number of operating elevators serving the floor. |
  > | `parking_spaces` | `int` | Optional | Number of allocated parking slots for executive staff. |
  > | `parking_ratio` | `string` | Optional | Corporate parking ratio. Example: `"1_per_50_sqm"`, `"1_per_100_sqm"`. |
  > | `has_visitor_parking` | `bool` | Optional | Dedicated visitor parking bays available on-site: `true` / `false`. |
  > | `access_control` | `string` | Optional | Entry security: `"biometric_turnstiles"`, `"rfid_card_access"`, `"manned_reception_desk"`. |
  > | `pricing_model` | `string` | Optional | Pricing structure: `"per_annum"`, `"per_sqm_per_annum"`, `"monthly"`, `"quarterly"`. |
  > | `price_per_sqm` | `number` | Optional | Rate per square meter per year. Example: `120000`. |
  > | `service_charge` | `number` | Optional | Annual facility management fee (generator diesel, central HVAC, security, cleaning). |
  > | `caution_fee` | `number` | Optional | Refundable damages deposit. |
  > | `agency_fee_percent` | `number` | Optional | Standard agency fee percentage. (Standard: `10`). |
  > | `legal_fee_percent` | `number` | Optional | Standard legal fee percentage. (Standard: `10`). |
  > | `min_lease_period_years` | `int` | Optional | Minimum tenancy duration in years. Values: `1`, `2`, `3`, `5`. |
  > | `rent_escalation_rate` | `number` | Optional | Rent review rate percentage. Example: `10` (10% increase every 2 years). |
  > | `fit_out_condition` | `string` | Optional | Handover status: `"fully_furnished"`, `"semi_fitted"`, `"shell_and_core"`, `"renovated"`. |
  > | `cleaning_service_included` | `bool` | Optional | Cleaning of private office suites included in service charge: `true` / `false`. |
  > | `signage_branding_allowed` | `bool` | Optional | Permission to mount company name in directory board and suite entrance: `true` / `false`. |
  > ### Sample 2: Serviced Private Office Suite (Central Business District, Abuja)
  > | `min_workstations` | `int` | `20` | Minimum workstation/desk capacity. |
  > | `min_office_floor_area` | `float` | `100` | Minimum office floor area in $m^2$. |
  > | `max_office_floor_area` | `float` | `500` | Maximum office floor area in $m^2$. |
  > | `min_price` | `float` | `10000000` | Minimum rent / price. |
  > | `max_price` | `float` | `50000000` | Maximum rent / price. |
  > | `sort_order` | `string` | `asc` | `"asc"` or `"desc"` (Default: `"desc"`). |
  > | `limit` | `int` | `10` | Records per page (Max: `100`). |
  > ## 7\. HTTP Status Codes & Error Responses
  > | Status Code | Message / Error | Reason & Resolution |
  > | `400 Bad Request` | `"office type is required"` | Provide a valid `"office_type"` in `office_specifications`. |
  > | `400 Bad Request` | `"office floor area in square meters is required and must be greater than zero"` | Set `"floor_area_sqm"` to a positive number. |
  > | `400 Bad Request` | `"price is required and must be greater than zero"` | Set `"price"` to a positive amount. |
  > | `400 Bad Request` | `"property description is required"` | Add marketing text to `"property_description"`. |
  > | `401 Unauthorized` | `"Unauthorized: missing user session"` | Missing or expired JWT Bearer token. |
  > | `403 Forbidden` | `"Access forbidden: insufficient role permissions"` | The authenticated token belongs to a `tenant`. Use a `landlord`, `agent`, or `admin` account. |

- Body mode: `raw`; options: `{"raw":{"language":"json"}}`. Fields/examples below include optional commented fields and Postman templates; credentials/contact literals sanitized.

```text
{
    "office_listing": {
        "status": "for_rent",
        "price": 45000000,
        "currency": "NGN",
        "address": {
            "street": "Ahmadu Bello Way",
            "area": "Victoria Island",
            "lga": "Eti-Osa",
            "city": "Lagos",
            "state": "Lagos State",
            "country": "Nigeria"
        },
        "location": {
            "latitude": 6.4281,
            "longitude": 3.4219,
            "neighborhood": "Victoria Island Financial Core"
        },
        "agent_contact": {
            "name": "Babatunde Alabi",
            "phone": "+234-803-555-0192",
            "email": "example@example.com",
            "company": "Sterling Corporate Realty Nigeria",
            "license_number": "NG-CORP-8812"
        },
        "property_description": "Grade-A corporate office wing on the 5th floor of a premier tower on Ahmadu Bello Way, Victoria Island. Features panoramic Atlantic views, 24/7 central generator power, dual passenger lifts, dedicated server room, and high-speed fiber internet.",
        "images": {
            "main": "https://example.com/images/off_vi_main.jpg",
            "gallery": [
                "https://example.com/images/off_vi_openplan.jpg",
                "https://example.com/images/off_vi_boardroom.jpg"
            ]
        },
        "legal_disclosures": {
            "title_type": "governors_consent",
            "title_status": "clean",
            "zoning": "commercial",
            "commercial_zoning_approval": true
        },
        "office_specifications": {
            "office_type": "open_plan_floor",
            "floor_area_sqm": 350.0,
            "workstation_capacity": 45,
            "floor_number": 5,
            "total_floors": 10,
            "layout_type": "open_plan",
            "number_of_rooms": 4,
            "meeting_rooms": 2,
            "toilets": 4,
            "toilet_type": "private_ensuite",
            "ceiling_height_meters": 3.2,
            "has_reception_area": true,
            "has_kitchenette": true,
            "has_server_room": true,
            "has_balcony": true,
            "power_source": "dedicated_transformer",
            "disco_band": "band_a",
            "power_backup": "central_generator_24_7",
            "generator_provision": "central_only",
            "meter_type": "dedicated_prepaid",
            "internet_infrastructure": "fiber_optic_ready",
            "cooling_system": "central_chiller_hvac",
            "has_elevator": true,
            "elevators_count": 2,
            "parking_spaces": 8,
            "parking_ratio": "1_per_50_sqm",
            "has_visitor_parking": true,
            "access_control": "biometric_turnstiles",
            "pricing_model": "per_sqm_per_annum",
            "price_per_sqm": 128571.43,
            "service_charge": 8500000,
            "caution_fee": 3500000,
            "agency_fee_percent": 10,
            "legal_fee_percent": 10,
            "min_lease_period_years": 2,
            "rent_escalation_rate": 10,
            "fit_out_condition": "semi_fitted",
            "cleaning_service_included": false,
            "signage_branding_allowed": true,
            "security_features": [
                "uniformed_guards_24_7",
                "cctv_surveillance",
                "biometric_access_control",
                "rfid_turnstiles"
            ],
            "fire_safety_equipment": [
                "smoke_detectors",
                "automatic_water_sprinklers",
                "fire_extinguishers",
                "emergency_exit_stairs"
            ]
        }
    }
}
```

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **201 Created** — 200 - Success; `Renta.postman_collection.json:8589`. Saved original request: `POST {{apiUrl}}/properties`.
  Outcome: `{"success":true,"message":"Property listing created successfully"}`.
  Response structure: `{"success":"boolean","message":"string","data":{"id":"string","owner_id":"string","listing_id":"string","listing_type":"string","status":"string","price":"integer","currency":"string","address":{"street":"string","area":"string","lga":"string","city":"string","state":"string","country":"string"},"location":{"latitude":"number","longitude":"number","neighborhood":"string"},"listing_date":"string","agent_contact":{"name":"string","phone":"string","email":"string","company":"string","license_number":"string"},"images":{"main":"string","gallery":["string"]},"amenities":{},"nearby_places":{},"legal_disclosures":{"title_type":"string","title_status":"string","zoning":"string","commercial_zoning_approval":"boolean"},"property_description":"string","created_at":"string","updated_at":"string","details":{"property_id":"string","office_type":"string","floor_area_sqm":"integer","workstation_capacity":"integer","floor_number":"integer","total_floors":"integer","layout_type":"string","number_of_rooms":"integer","meeting_rooms":"integer","toilets":"integer","toilet_type":"string","ceiling_height_meters":"number","has_reception_area":"boolean","has_kitchenette":"boolean","has_server_room":"boolean","has_balcony":"boolean","power_source":"string","disco_band":"string","power_backup":"string","generator_provision":"string","meter_type":"string","internet_infrastructure":"string","cooling_system":"string","has_elevator":"boolean","elevators_count":"integer","parking_spaces":"integer","parking_ratio":"string","has_visitor_parking":"boolean","access_control":"string","pricing_model":"string","price_per_sqm":"number","service_charge":"integer","caution_fee":"integer","agency_fee_percent":"integer","legal_fee_percent":"integer","min_lease_period_years":"integer","rent_escalation_rate":"integer","fit_out_condition":"string","cleaning_service_included":"boolean","signage_branding_allowed":"boolean","security_features":["string"],"fire_safety_equipment":["string"]},"is_sponsored":"boolean"}}`.

### R083 — CREATE LISTING (WAREHOUSE)

- Folder/module: **PROPERTY INSPECTIONS & BOOKINGS/PROPERTIES (ADMIN, AGENTS, LANDLORDS)**. Source: `Renta.postman_collection.json:8639`; request: `Renta.postman_collection.json:8641`.
- Scope: **Shared supporting**; normalized group `POST /properties`; status **Missing**. All aliases: R079, R080, R081, R082, R083.
- Request: **POST** `{{apiUrl}}/properties`.
- Path parameters: none explicit. URL variable definitions: `[]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[{"key":"Content-Type","value":"application/json"},{"key":"Authorization","value":"Bearer {{token}}"}]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `apiUrl`, `baseUrl`, `token`.
- Description/validation source: `Renta.postman_collection.json:8671`. Example presence alone does not establish requiredness.
- Documented access/validation notes (selected prose/table rows, no inferred schema):

  > - `Authorization: Bearer {{token}}` (Requires authenticated `agent`, `landlord`, or `admin`)
  > | Field Name | Type | Requirement | Description & Allowed Values |
  > | `listing_type` | `string` | **Mandatory** | Must be `"warehouse"`. Auto-detected if wrapped under `"warehouse_listing"`. |
  > | `price` | `number` | **Mandatory** | Total asking price / annual base rent in specified currency (`> 0`). |
  > | `currency` | `string` | Optional | Currency code. Default: `"NGN"`. Allowed: `"NGN"`, `"USD"`, `"GBP"`, `"EUR"`. |
  > | `status` | `string` | Optional | Listing status. Allowed: `"for_rent"`, `"lease"`, `"for_sale"`. Default: `"for_sale"`. |
  > | `property_description` | `string` | **Mandatory** | Comprehensive description of the warehouse facility, bay layouts, and accessibility. |
  > | `address` | `object` | Optional | Detailed location. Includes `street`, `area`, `city`, `lga`, `state`, `country`. |
  > | `location` | `object` | Optional | Coordinates and neighborhood metadata (`latitude`, `longitude`, `landmark`). |
  > | `agent_id` | `string` | Optional | User ID of the assigned co-agent/broker (must have `agent` or `landlord` role). |
  > | `agent_contact` | `object` | Optional | Contact details for inspections (`name`, `phone`, `email`, `whatsapp`). |
  > | `images` | `object` | Optional | Photo gallery object (`{"gallery": ["https://..."]}`). |
  > | `legal_disclosures` | `object` | Optional | Legal status, land title, and industrial zoning approvals. _(See details below)_. |
  > | Field Name | Type | Requirement | Description & Allowed Values (Nigerian Context) |
  > | `warehouse_type` | `string` | **Mandatory** | Classification of industrial building. Allowed values:  <br>• `"storage_distribution"`: Logistics & FMCG distribution center  <br>• `"industrial_manufacturing"`: Heavy/light industrial factory floor  <br>• `"cold_storage"`: Temperature-controlled / pharmaceutical / perishable facility  <br>• `"bonded_terminal_container_depot"`: Customs bonded / container freight station  <br>• `"logistics_transit_hub"`: Courier cross-docking / parcel sorting hub  <br>• `"open_storage_yard"`: Secured yard with covered sheds / pipe yards |
  > | `total_covered_area_sqm` | `number` | **Mandatory** | Total enclosed warehouse floor space in square meters (`> 0`). |
  > | `plot_size_sqm` | `number` | Optional | Total compound/land parcel area in square meters. |
  > | `clear_ceiling_height_meters` | `number` | Optional | Stacking clearance height under eaves (e.g. `9.0`, `12.5`). |
  > | `floor_load_capacity_tons` | `number` | Optional | Reinforced concrete slab weight tolerance in tons/sqm (e.g. `5.0`, `15.0`). |
  > | `office_space_sqm` | `number` | Optional | Built-in mezzanine or administrative office space in square meters. |
  > | `number_of_bays` | `integer` | Optional | Number of internal structural bays/compartments. Default: `1`. |
  > | `toilets` | `integer` | Optional | Restrooms for warehouse and admin staff. |
  > | `loading_docks_count` | `integer` | Optional | Elevated raised loading docks for container trucks/articulated trailers. |
  > | `drive_in_doors_count` | `integer` | Optional | Ground-level roll-up shutter access doors for forklifts and trucks. |
  > | `truck_turning_radius_meters` | `number` | Optional | Available compound turning radius for 40ft articulated lorries. |
  > | `trailer_parking_spaces` | `integer` | Optional | Dedicated compound parking bays for trailers and heavy trucks. |
  > | `road_access_type` | `string` | Optional | Access road infrastructure. Allowed:  <br>• `"paved_tarred_industrial_road"`  <br>• `"concrete_heavy_duty"`  <br>• `"interlocked_paving"`  <br>• `"graded_laterite"` |
  > | `access_road_width_meters` | `number` | Optional | Width of access road allowing two-way truck movement (e.g. `15.0`). |
  > | `power_source` | `string` | Optional | Primary electrical supply. Allowed:  <br>• `"dedicated_transformer"`  <br>• `"public_mains_industrial_line"`  <br>• `"gas_power_plant"`  <br>• `"solar_industrial_hybrid"` |
  > | `disco_band` | `string` | Optional | Nigerian DisCo service tariff band. Allowed: `"band_a"` (20+ hrs), `"band_b"`, `"band_c"`. |
  > | `has_three_phase_power` | `boolean` | Optional | Whether heavy machinery 3-phase 415V industrial electricity is connected. |
  > | `dedicated_transformer_capacity_kva` | `integer` | Optional | Capacity of step-down transformer in KVA (e.g. `250`, `500`, `1000`). |
  > | `power_backup` | `string` | Optional | Auxiliary power. Allowed:  <br>• `"dual_diesel_generators"`  <br>• `"standby_generator"`  <br>• `"inverter_backup"`  <br>• `"none"` |
  > | `generator_fuel_storage_liters` | `number` | Optional | Underground or surface diesel storage tank volume in liters. |
  > | `meter_type` | `string` | Optional | Metering arrangement (`"dedicated_md_meter"`, `"prepaid_commercial"`). |
  > | `water_source` | `string` | Optional | Water infrastructure. Allowed:  <br>• `"industrial_borehole_treatment"`  <br>• `"industrial_borehole"`  <br>• `"state_water_corporation"` |
  > | `drainage_system` | `string` | Optional | Industrial flood and runoff drainage (`"covered_concrete_channels"`, `"open_drainage"`, `"central_estate_stormwater"`). |
  > | `pricing_model` | `string` | Optional | Pricing structure. Allowed:  <br>• `"per_annum"`  <br>• `"per_sqm_per_annum"` |
  > | `price_per_sqm` | `number` | Optional | Price per square meter per year. |
  > | `service_charge` | `number` | Optional | Industrial estate security, waste, and common maintenance fee. |
  > | `caution_fee` | `number` | Optional | Refundable security deposit. |
  > | `agency_fee_percent` | `number` | Optional | Agent commission percentage. Default: `10%`. |
  > | `legal_fee_percent` | `number` | Optional | Legal drafting/attestation percentage. Default: `10%`. |
  > | `min_lease_period_years` | `integer` | Optional | Minimum tenure acceptable to landlord (e.g. `2`, `3`, `5`). |
  > | `rent_escalation_rate` | `number` | Optional | Percentage increase per lease renewal period (e.g. `10.0` for 10%). |
  > | `has_perimeter_fencing` | `boolean` | Optional | High perimeter boundary wall for compound containment. |
  > | `has_security_gatehouse` | `boolean` | Optional | Manned barrier gatehouse for access check-in. |
  > | `has_cctv_coverage` | `boolean` | Optional | 24/7 CCTV surveillance across perimeter and loading zones. |
  > | `fire_suppression_system` | `object` | Optional | Automated and manual firefighting systems. _(See details below)_. |
  > | `environmental_compliance_approved` | `boolean` | Optional | NESREA / State Environmental Protection Agency (LASEPA, etc.) compliance. |
  > | `industrial_zoning_approved` | `boolean` | Optional | State urban planning approval for industrial and storage activities. |
  > | `security_features` | `array` | Optional | Security amenities list. _(See details below)_. |
  > | `safety_features` | `array` | Optional | Workplace safety equipment list. _(See details below)_. |
  > | `min_covered_area_sqm` | `1000` | Minimum covered warehouse floor area in sqm. |
  > | `max_covered_area_sqm` | `5000` | Maximum covered warehouse floor area in sqm. |
  > | `status` | `for_rent` or `lease` | Rental/lease vs sale. |

- Body mode: `raw`; options: `{"raw":{"language":"json"}}`. Fields/examples below include optional commented fields and Postman templates; credentials/contact literals sanitized.

```text
{
    "warehouse_listing": {
        "status": "lease",
        "price": 75000000,
        "currency": "NGN",
        "property_description": "Prime 2,500 SQM High-Bay Distribution Facility with 4 Loading Docks & 500KVA Transformer in Ikeja Industrial Estate",
        "address": {
            "street": "14 Commercial Road, Industrial Estate",
            "area": "Ikeja Industrial Estate",
            "city": "Ikeja",
            "lga": "Ikeja",
            "state": "Lagos",
            "country": "Nigeria"
        },
        "location": {
            "latitude": 6.5954,
            "longitude": 3.3441,
            "landmark": "Near Guinness Nigeria Brewery & Oba Akran Avenue"
        },
        "agent_contact": {
            "name": "Adeola Olanrewaju",
            "phone": "+2348039876543",
            "email": "example@example.com",
            "whatsapp": "+2348039876543"
        },
        "images": {
            "cover": "https://images.renta.ng/warehouses/ikeja-hub-01.jpg",
            "gallery": [
                "https://images.renta.ng/warehouses/ikeja-hub-exterior.jpg",
                "https://images.renta.ng/warehouses/ikeja-hub-bays.jpg",
                "https://images.renta.ng/warehouses/ikeja-hub-docks.jpg"
            ]
        },
        "legal_disclosures": {
            "title_type": "certificate_of_occupancy",
            "c_of_o_number": "IKJ/IND/1992/084",
            "zoning": "heavy_industrial",
            "environmental_clearance": "LASEPA_EIA_approved"
        },
        "warehouse_specifications": {
            "warehouse_type": "storage_distribution",
            "total_covered_area_sqm": 2500.0,
            "plot_size_sqm": 4500.0,
            "clear_ceiling_height_meters": 11.5,
            "floor_load_capacity_tons": 15.0,
            "office_space_sqm": 250.0,
            "number_of_bays": 4,
            "toilets": 6,
            "loading_docks_count": 4,
            "drive_in_doors_count": 2,
            "truck_turning_radius_meters": 35.0,
            "trailer_parking_spaces": 10,
            "road_access_type": "paved_tarred_industrial_road",
            "access_road_width_meters": 18.0,
            "power_source": "dedicated_transformer",
            "disco_band": "band_a",
            "has_three_phase_power": true,
            "dedicated_transformer_capacity_kva": 500,
            "power_backup": "dual_diesel_generators",
            "generator_fuel_storage_liters": 10000,
            "meter_type": "dedicated_md_meter",
            "water_source": "industrial_borehole_treatment",
            "drainage_system": "covered_concrete_channels",
            "pricing_model": "per_annum",
            "price_per_sqm": 30000,
            "service_charge": 12000000,
            "caution_fee": 7500000,
            "agency_fee_percent": 10,
            "legal_fee_percent": 10,
            "min_lease_period_years": 3,
            "rent_escalation_rate": 10.0,
            "has_perimeter_fencing": true,
            "has_security_gatehouse": true,
            "has_cctv_coverage": true,
            "environmental_compliance_approved": true,
            "industrial_zoning_approved": true,
            "fire_suppression_system": {
                "system_type": "automated_sprinkler_and_hydrant",
                "has_ceiling_sprinklers": true,
                "has_fire_hydrant_ring": true,
                "dedicated_fire_water_storage_liters": 50000,
                "fire_extinguisher_types": ["co2", "dry_chemical_powder", "foam"]
            },
            "security_features": [
                "24_7_armed_industrial_guards",
                "cctv_perimeter_and_dock_monitoring",
                "automated_boom_barrier",
                "electric_barbed_wire_fencing"
            ],
            "safety_features": [
                "emergency_assembly_point",
                "industrial_first_aid_station",
                "emergency_eyewash_shower",
                "safety_walkway_line_markings"
            ]
        }
    }
}
```

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **201 Created** — 201 - created; `Renta.postman_collection.json:8674`. Saved original request: `POST {{apiUrl}}/properties`.
  Outcome: `{"success":true,"message":"Property listing created successfully"}`.
  Response structure: `{"success":"boolean","message":"string","data":{"id":"string","owner_id":"string","listing_id":"string","listing_type":"string","status":"string","price":"integer","currency":"string","address":{"street":"string","area":"string","city":"string","lga":"string","state":"string","country":"string"},"location":{"latitude":"number","longitude":"number","landmark":"string"},"listing_date":"string","agent_contact":{"name":"string","phone":"string","email":"string","whatsapp":"string"},"images":{"cover":"string","gallery":["string"]},"amenities":{},"nearby_places":{},"legal_disclosures":{"title_type":"string","c_of_o_number":"string","zoning":"string","environmental_clearance":"string"},"property_description":"string","created_at":"string","updated_at":"string","details":{"property_id":"string","warehouse_type":"string","total_covered_area_sqm":"integer","plot_size_sqm":"integer","clear_ceiling_height_meters":"number","floor_load_capacity_tons":"integer","office_space_sqm":"integer","number_of_bays":"integer","toilets":"integer","loading_docks_count":"integer","drive_in_doors_count":"integer","truck_turning_radius_meters":"integer","trailer_parking_spaces":"integer","road_access_type":"string","access_road_width_meters":"integer","power_source":"string","disco_band":"string","has_three_phase_power":"boolean","dedicated_transformer_capacity_kva":"integer","power_backup":"string","generator_fuel_storage_liters":"integer","meter_type":"string","water_source":"string","drainage_system":"string","pricing_model":"string","price_per_sqm":"integer","service_charge":"integer","caution_fee":"integer","agency_fee_percent":"integer","legal_fee_percent":"integer","min_lease_period_years":"integer","rent_escalation_rate":"integer","has_perimeter_fencing":"boolean","has_security_gatehouse":"boolean","has_cctv_coverage":"boolean","fire_suppression_system":{"system_type":"string","has_ceiling_sprinklers":"boolean","has_fire_hydrant_ring":"boolean","dedicated_fire_water_storage_liters":"integer","fire_extinguisher_types":["string"]},"environmental_compliance_approved":"boolean","industrial_zoning_approved":"boolean","security_features":["string"],"safety_features":["string"]},"is_sponsored":"boolean"}}`.

### R084 — Filter Listings by Landlord / Owner ID

- Folder/module: **PROPERTY INSPECTIONS & BOOKINGS/PROPERTIES (ADMIN, AGENTS, LANDLORDS)**. Source: `Renta.postman_collection.json:8733`; request: `Renta.postman_collection.json:8746`.
- Scope: **Shared supporting**; normalized group `GET /properties`; status **Missing**. All aliases: R084, R086.
- Request: **GET** `{{apiUrl}}/properties?owner_id={{sample_landlord_id}}`.
- Path parameters: none explicit. URL variable definitions: `[]`.
- Query parameters (including disabled documented examples): `[{"key":"owner_id","value":"{{sample_landlord_id}}","description":"Filter listings owned by this landlord"},{"key":"page","value":"1","disabled":true},{"key":"limit","value":"20","disabled":true}]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `apiUrl`, `sample_landlord_id`.
- Description/validation source: `Renta.postman_collection.json:8775`. Example presence alone does not establish requiredness.
- Documented access/validation notes (selected prose/table rows, no inferred schema):

  > PUBLIC endpoint. Returns all listings directly owned by the given Landlord ID.

- Request body: none documented.

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **200 OK** — 200 - SUCCESS; `Renta.postman_collection.json:8778`. Saved original request: `GET {{apiUrl}}/properties?owner_id={{sample_landlord_id}}`.
  Outcome: `{"success":true,"message":"Properties retrieved successfully"}`.
  Response structure: `{"success":"boolean","message":"string","data":{"properties":[{"id":"string","owner_id":"string","listing_id":"string","listing_type":"string","status":"string","price":"integer","currency":"string","address":{"lga":"string","area":"string","city":"string","state":"string","street":"string","country":"string"},"location":{"latitude":"number","longitude":"number","estate_name":"string"},"listing_date":"string","agent_contact":{"name":"string","email":"string","phone":"string","company":"string"},"images":{"main":"string","gallery":["string"]},"amenities":{},"nearby_places":{},"legal_disclosures":{"title_type":"string","title_status":"string"},"property_description":"string","created_at":"string","updated_at":"string","details":{"property_id":"string","land_size_sqm":"integer","plots_count":"number","topography":"string","land_condition":"string","zoning":"string","is_in_estate":"boolean","estate_name":"string","development_fee":"integer","survey_fee":"integer","documentation_fee":"integer","road_access":"string","electricity_availability":"string","drainage_system":"string","is_fenced":"boolean","is_corner_piece":"boolean","title_type":"string","survey_plan_number":"string","potential_uses":["string"]}}],"pagination":{"current_page":"integer","per_page":"integer","total_records":"integer","total_pages":"integer","has_next":"boolean","has_prev":"boolean"}}}`.

### R085 — UPDATE LISTING BY ID

- Folder/module: **PROPERTY INSPECTIONS & BOOKINGS/PROPERTIES (ADMIN, AGENTS, LANDLORDS)**. Source: `Renta.postman_collection.json:8836`; request: `Renta.postman_collection.json:8838`.
- Scope: **Shared supporting**; normalized group `PATCH /properties/:id`; status **Missing**. All aliases: R085.
- Request: **PATCH** `{{apiUrl}}/properties/{{property_id}}`.
- Path parameters: `{{property_id}}`. URL variable definitions: `[]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `apiUrl`, `baseUrl`, `property_id`.
- Description/validation source: `Renta.postman_collection.json:8860`. Example presence alone does not establish requiredness.
- Documented access/validation notes (selected prose/table rows, no inferred schema):

  > - **Authentication**: Bearer Token (`landlord`, `agent`, or `admin`)
  > - **Permissions**: Caller must be the listing owner, assigned agent, or a platform administrator.
  > 1. **Strict Partial Updates**: All fields are optional. Omitted fields are **never** wiped or reset.
  > 6. **Listing Type Immutability**: `listing_type` cannot be changed once a property is created.
  > Updates price and verifies title disclosures without touching address, office specs, or description:
  > ### Example B: Update Subtype Specifications Only

- Body mode: `raw`; options: `{"raw":{"language":"json"}}`. Fields/examples below include optional commented fields and Postman templates; credentials/contact literals sanitized.

```text
{
    "office_specifications": {
        "workstation_capacity": 45,
        "has_reception_area": true
    }
}
```

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **200 OK** — 200 - SUCCESS; `Renta.postman_collection.json:8863`. Saved original request: `PATCH {{apiUrl}}/properties/{{property_id}}`.
  Outcome: `{"success":true,"message":"Property listing updated successfully"}`.
  Response structure: `{"success":"boolean","message":"string","data":{"id":"string","owner_id":"string","listing_id":"string","listing_type":"string","status":"string","price":"integer","currency":"string","address":{"lga":"string","area":"string","city":"string","state":"string","street":"string","country":"string"},"location":{},"listing_date":"string","agent_contact":{"name":"string","email":"string","phone":"string"},"images":{"main":"string","gallery":["string"]},"amenities":{},"nearby_places":{},"legal_disclosures":{"zoning":"string","title_type":"string","title_status":"string"},"property_description":"string","caution_fee":"integer","caution_deposit":"integer","service_charge":"integer","legal_fee":"integer","legal_fee_percent":"integer","agency_fee":"integer","agency_fee_percent":"integer","utility_cost":"integer","utility_levy_cost":"integer","created_at":"string","updated_at":"string","details":{"property_id":"string","land_size_sqm":"integer","plots_count":"integer","topography":"string","land_condition":"string","zoning":"string","is_in_estate":"boolean","estate_name":"string","development_fee":"integer","survey_fee":"integer","documentation_fee":"integer","road_access":"string","electricity_availability":"string","drainage_system":"string","is_fenced":"boolean","is_corner_piece":"boolean","title_type":"string","survey_plan_number":"string","potential_uses":["string"]},"total_package_price":"integer","price_breakdown":{"annual_rent":"integer","rent":"integer","caution_deposit":"integer","caution_fee":"integer","legal_fee":"integer","legal_fee_percent":"integer","agency_fee":"integer","agency_fee_percent":"integer","utility_cost":"integer","utility_levy_cost":"integer","levy_cost":"integer","service_charge":"integer","total_package_price":"integer"},"is_sponsored":"boolean"}}`.
- **403 Forbidden** — 403 - FORBIDDEN; `Renta.postman_collection.json:8912`. Saved original request: `PATCH {{apiUrl}}/properties/{{property_id}}`.
  Outcome: `{"success":false,"error":"Forbidden: you do not have permission to update this property"}`.
  Response structure: `{"success":"boolean","error":"string"}`.

### R086 — GET LISTING (PUBLIC)

- Folder/module: **PROPERTY INSPECTIONS & BOOKINGS/PROPERTIES (ADMIN, AGENTS, LANDLORDS)**. Source: `Renta.postman_collection.json:8963`; request: `Renta.postman_collection.json:8965`.
- Scope: **Shared supporting**; normalized group `GET /properties`; status **Missing**. All aliases: R084, R086.
- Request: **GET** `{{apiUrl}}/properties`.
- Path parameters: none explicit. URL variable definitions: `[]`.
- Query parameters (including disabled documented examples): `[{"key":"search","value":"lekki+phase+1","disabled":true},{"key":"listing_type","value":"warehouse","description":"rent, commercial, office, warehouse","disabled":true},{"key":"state","value":"lagos","disabled":true},{"key":"city","value":"lekki","disabled":true},{"key":"lga","value":"eti-osa","disabled":true},{"key":"area","value":"phase+1","disabled":true},{"key":"min_price","value":"5000000","disabled":true},{"key":"max_price","value":"15000000","disabled":true},{"key":"bedrooms","value":"3","disabled":true},{"key":"bathrooms","value":"3","disabled":true},{"key":"is_serviced","value":"true","disabled":true},{"key":"has_bq","value":"true","disabled":true},{"key":"has_swimming_pool","value":"false","disabled":true},{"key":"title_type","value":"c_of_o","disabled":true},{"key":"min_land_size_sqm","value":"300","disabled":true},{"key":"max_land_size_sqm","value":"600","disabled":true},{"key":"zoning","value":"residential","disabled":true},{"key":"sort_by","value":"price","disabled":true},{"key":"sort_order","value":"desc","description":"asc, desc","disabled":true},{"key":"page","value":"1","disabled":true},{"key":"limit","value":"20","disabled":true},{"key":"owner_id","value":"{{owner_id}}","disabled":true},{"key":"commercial_type","value":"retail_shop","disabled":true},{"key":"has_main_road_frontage","value":"true","disabled":true},{"key":"min_floor_area_sqm","value":"50","disabled":true},{"key":"max_floor_area_sqm","value":"200","disabled":true}]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `apiUrl`, `owner_id`.
- Description/validation source: `Renta.postman_collection.json:9111`. Example presence alone does not establish requiredness.
- Documented access/validation notes (selected prose/table rows, no inferred schema):

  > Retrieves a paginated list of public property listings. This endpoint is publicly accessible and does not require authentication.
  > | `min_price` | number | Minimum listing price in Naira |
  > | `max_price` | number | Maximum listing price in Naira |
  > | `min_land_size_sqm` | number | Minimum land size in square metres |
  > | `max_land_size_sqm` | number | Maximum land size in square metres |
  > | `page` | number | Page number for pagination (default: `1`) |
  > | `limit` | number | Number of results per page (default: `20`) |
  > | `owner_id` | string | Filter listings by a specific owner's ID |

- Request body: none documented.

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **200 OK** — SUCCESS; `Renta.postman_collection.json:9114`. Saved original request: `GET {{apiUrl}}/properties`.
  Outcome: `{"success":true,"message":"Properties retrieved successfully"}`.
  Response structure: `{"success":"boolean","message":"string","data":{"properties":[{"id":"string","owner_id":"string","listing_id":"string","listing_type":"string","status":"string","price":"integer","currency":"string","address":{"lga":"string","area":"string","city":"string","state":"string","street":"string","country":"string"},"location":{"latitude":"number","longitude":"number","estate_name":"string"},"listing_date":"string","agent_contact":{"name":"string","email":"string","phone":"string","company":"string"},"images":{"main":"string","gallery":["string"]},"amenities":{},"nearby_places":{},"legal_disclosures":{"title_type":"string","title_status":"string"},"property_description":"string","created_at":"string","updated_at":"string","details":{"property_id":"string","land_size_sqm":"integer","plots_count":"number","topography":"string","land_condition":"string","zoning":"string","is_in_estate":"boolean","estate_name":"string","development_fee":"integer","survey_fee":"integer","documentation_fee":"integer","road_access":"string","electricity_availability":"string","drainage_system":"string","is_fenced":"boolean","is_corner_piece":"boolean","title_type":"string","survey_plan_number":"string","potential_uses":["string"]}},{"id":"string","owner_id":"string","listing_id":"string","listing_type":"string","status":"string","price":"integer","currency":"string","address":{"lga":"string","area":"string","city":"string","state":"string","street":"string","country":"string"},"location":{"latitude":"number","longitude":"number","estate_name":"string"},"listing_date":"string","agent_contact":{"name":"string","email":"string","phone":"string","company":"string"},"images":{"main":"string","gallery":["string"]},"amenities":{},"nearby_places":{},"legal_disclosures":{"title_type":"string","title_status":"string"},"property_description":"string","created_at":"string","updated_at":"string","details":{"property_id":"string","land_size_sqm":"integer","plots_count":"integer","topography":"string","land_condition":"string","zoning":"string","is_in_estate":"boolean","estate_name":"string","development_fee":"integer","survey_fee":"integer","documentation_fee":"integer","road_access":"string","electricity_availability":"string","drainage_system":"string","is_fenced":"boolean","is_corner_piece":"boolean","title_type":"string","survey_plan_number":"string","potential_uses":["string"]}},{"id":"string","owner_id":"string","listing_id":"string","listing_type":"string","status":"string","price":"integer","currency":"string","address":{"lga":"string","area":"string","city":"string","state":"string","street":"string","country":"string"},"location":{"latitude":"number","longitude":"number","neighborhood":"string"},"listing_date":"string","agent_contact":{"name":"string","email":"string","phone":"string","company":"string"},"images":{"main":"string","gallery":["string"]},"amenities":{},"nearby_places":{},"legal_disclosures":{"title_type":"string","title_status":"string"},"property_description":"string","created_at":"string","updated_at":"string","details":{"property_id":"string","house_type":"string","bedrooms":"integer","bathrooms":"integer","toilets":"integer","ensuite_bedrooms":"integer","plot_size_sqm":"integer","stories":"integer","is_serviced":"boolean","condition":"string","furnished":"string","parking_spaces":"integer","has_swimming_pool":"boolean","has_bq":"boolean","bq_rooms":"integer","has_study_room":"boolean","compound_type":"string","fencing":"string","power_backup":"string","water_source":"string","interior_features":["string"],"exterior_features":["string"]}},{"id":"string","owner_id":"string","listing_id":"string","listing_type":"string","status":"string","price":"integer","currency":"string","address":{"lga":"string","area":"string","city":"string","state":"string","street":"string","country":"string"},"location":{"latitude":"number","longitude":"number","estate_name":"string","neighborhood":"string"},"listing_date":"string","agent_contact":{"name":"string","email":"string","phone":"string","company":"string","license_number":"string"},"images":{"main":"string","gallery":["string"]},"amenities":{},"nearby_places":{},"legal_disclosures":{"title_type":"string","title_status":"string","c_of_o_number":"string"},"property_description":"string","created_at":"string","updated_at":"string","details":{"property_id":"string","apartment_type":"string","bedrooms":"integer","bathrooms":"integer","toilets":"integer","ensuite_bedrooms":"integer","square_meters":"number","floor_number":"integer","total_floors":"integer","unit_number":"string","is_serviced":"boolean","service_charge":"integer","caution_fee":"integer","agency_fee_percent":"integer","legal_fee_percent":"integer","condition":"string","furnished":"string","parking_spaces":"integer","has_balcony":"boolean","has_bq":"boolean","power_backup":"string","water_source":"string","interior_features":["string"]}}],"pagination":{"current_page":"integer","per_page":"integer","total_records":"integer","total_pages":"integer","has_next":"boolean","has_prev":"boolean"}}}`.

### R087 — GET LISTING BY PROPERTY ID (PUBLIC)

- Folder/module: **PROPERTY INSPECTIONS & BOOKINGS/PROPERTIES (ADMIN, AGENTS, LANDLORDS)**. Source: `Renta.postman_collection.json:9206`; request: `Renta.postman_collection.json:9208`.
- Scope: **Shared supporting**; normalized group `GET /properties/:id`; status **Missing**. All aliases: R087.
- Request: **GET** `{{apiUrl}}/properties/:id`.
- Path parameters: `:id`. URL variable definitions: `[{"key":"id","value":"25a5682b-1bef-4c7b-b17a-29f3e3679058"}]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `apiUrl`.
- Description/validation source: `Renta.postman_collection.json:9227`. Example presence alone does not establish requiredness.
- Documented access/validation notes (selected prose/table rows, no inferred schema):

  > ## Get Listing by ID (Public)
  > Retrieves a single property listing by its unique identifier. This is a **public endpoint** — no authentication or authorization headers are required.
  > | Variable | Type   | Required | Description                                                  |
  > ### Authentication
  > None. This endpoint is publicly accessible.

- Request body: none documented.

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **200 OK** — 200 - SUCCESS; `Renta.postman_collection.json:9230`. Saved original request: `GET {{apiUrl}}/properties/:id`.
  Outcome: `{"success":true,"message":"Property listing retrieved successfully"}`.
  Response structure: `{"success":"boolean","message":"string","data":{"id":"string","owner_id":"string","listing_id":"string","listing_type":"string","status":"string","price":"integer","currency":"string","address":{"lga":"string","area":"string","city":"string","state":"string","street":"string","country":"string"},"location":{"latitude":"number","longitude":"number","estate_name":"string","neighborhood":"string"},"listing_date":"string","agent_contact":{"name":"string","email":"string","phone":"string","company":"string","license_number":"string"},"images":{"main":"string","gallery":["string"]},"amenities":{},"nearby_places":{},"legal_disclosures":{"title_type":"string","title_status":"string","c_of_o_number":"string"},"property_description":"string","caution_fee":"integer","caution_deposit":"integer","service_charge":"integer","legal_fee":"integer","legal_fee_percent":"integer","agency_fee":"integer","agency_fee_percent":"integer","utility_cost":"integer","utility_levy_cost":"integer","created_at":"string","updated_at":"string","details":{"property_id":"string","apartment_type":"string","bedrooms":"integer","bathrooms":"integer","toilets":"integer","ensuite_bedrooms":"integer","square_meters":"number","floor_number":"integer","total_floors":"integer","unit_number":"string","is_serviced":"boolean","service_charge":"integer","caution_fee":"integer","agency_fee_percent":"integer","legal_fee_percent":"integer","condition":"string","furnished":"string","parking_spaces":"integer","has_balcony":"boolean","has_bq":"boolean","power_backup":"string","water_source":"string","interior_features":["string"]},"total_package_price":"integer","price_breakdown":{"annual_rent":"integer","rent":"integer","caution_deposit":"integer","caution_fee":"integer","legal_fee":"integer","legal_fee_percent":"integer","agency_fee":"integer","agency_fee_percent":"integer","utility_cost":"integer","utility_levy_cost":"integer","levy_cost":"integer","service_charge":"integer","total_package_price":"integer"},"is_sponsored":"boolean"}}`.
- **200 OK** — SUCCESS; `Renta.postman_collection.json:9276`. Saved original request: `GET {{apiUrl}}/properties/:id`.
  Outcome: `{"success":true,"message":"Property listing retrieved successfully"}`.
  Response structure: `{"success":"boolean","message":"string","data":{"id":"string","owner_id":"string","listing_id":"string","listing_type":"string","status":"string","price":"integer","currency":"string","address":{"lga":"string","area":"string","city":"string","state":"string","street":"string","country":"string"},"location":{"latitude":"number","longitude":"number","estate_name":"string","neighborhood":"string"},"listing_date":"string","agent_contact":{"name":"string","email":"string","phone":"string","company":"string","license_number":"string"},"images":{"main":"string","gallery":["string"]},"amenities":{},"nearby_places":{},"legal_disclosures":{"title_type":"string","title_status":"string","c_of_o_number":"string"},"property_description":"string","created_at":"string","updated_at":"string","details":{"property_id":"string","apartment_type":"string","bedrooms":"integer","bathrooms":"integer","toilets":"integer","ensuite_bedrooms":"integer","square_meters":"number","floor_number":"integer","total_floors":"integer","unit_number":"string","is_serviced":"boolean","service_charge":"integer","caution_fee":"integer","agency_fee_percent":"integer","legal_fee_percent":"integer","condition":"string","furnished":"string","parking_spaces":"integer","has_balcony":"boolean","has_bq":"boolean","power_backup":"string","water_source":"string","interior_features":["string"]}}}`.
- **404 Not Found** — ERROR - NOT FOUND; `Renta.postman_collection.json:9318`. Saved original request: `GET {{apiUrl}}/properties/:id`.
  Outcome: `{"success":false,"error":"Property listing not found"}`.
  Response structure: `{"success":"boolean","error":"string"}`.

### R088 — Fetch OWN Listing (Protected: Agent / Admin / Landlord)

- Folder/module: **PROPERTY INSPECTIONS & BOOKINGS/PROPERTIES (ADMIN, AGENTS, LANDLORDS)**. Source: `Renta.postman_collection.json:9362`; request: `Renta.postman_collection.json:9364`.
- Scope: **Shared supporting**; normalized group `GET /properties/me`; status **Missing**. All aliases: R088.
- Request: **GET** `{{apiUrl}}/properties/me`.
- Path parameters: none explicit. URL variable definitions: `[]`.
- Query parameters (including disabled documented examples): `[{"key":"status","value":"for_rent","description":"deleted, for_rent, for_sale","disabled":true},{"key":"listing_type","value":"apartment","disabled":true},{"key":"search","value":"Lekki","description":"could be any search parameter","disabled":true},{"key":"page","value":"1","disabled":true},{"key":"limit","value":"10","disabled":true}]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `apiUrl`.
- Description/validation source: `Renta.postman_collection.json:9406`. Example presence alone does not establish requiredness.
- Documented access/validation notes (selected prose/table rows, no inferred schema):

  > The endpoint now accepts query parameters to filter listings owned by or assigned to the authenticated user:
  > | `status` | string | Filter by status (`for_rent`, `for_sale`, `short_let`, `sold`, `rented`, `lease`) |
  > | `min_price` | float64 | Minimum price |
  > | `max_price` | float64 | Maximum price |
  > | `page` | int | Page index (default: `1`) |
  > | `limit` / `per_page` | int | Page size (default: `20`, max: `100`) |

- Request body: none documented.

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **200 OK** — 200 - SUCCESS; `Renta.postman_collection.json:9409`. Saved original request: `GET {{apiUrl}}/properties/me`.
  Outcome: `{"success":true,"message":"Listings retrieved successfully"}`.
  Response structure: `{"success":"boolean","message":"string","data":{"properties":[{"id":"string","owner_id":"string","listing_id":"string","listing_type":"string","status":"string","price":"integer","currency":"string","address":{"lga":"string","area":"string","city":"string","state":"string","street":"string","country":"string"},"location":{"latitude":"number","longitude":"number","estate_name":"string"},"listing_date":"string","agent_contact":{"name":"string","email":"string","phone":"string","company":"string"},"images":{"main":"string","gallery":["string"]},"amenities":{},"nearby_places":{},"legal_disclosures":{"title_type":"string","title_status":"string"},"property_description":"string","created_at":"string","updated_at":"string","details":{"property_id":"string","land_size_sqm":"integer","plots_count":"number","topography":"string","land_condition":"string","zoning":"string","is_in_estate":"boolean","estate_name":"string","development_fee":"integer","survey_fee":"integer","documentation_fee":"integer","road_access":"string","electricity_availability":"string","drainage_system":"string","is_fenced":"boolean","is_corner_piece":"boolean","title_type":"string","survey_plan_number":"string","potential_uses":["string"]}},{"id":"string","owner_id":"string","listing_id":"string","listing_type":"string","status":"string","price":"integer","currency":"string","address":{"lga":"string","area":"string","city":"string","state":"string","street":"string","country":"string"},"location":{"latitude":"number","longitude":"number","estate_name":"string"},"listing_date":"string","agent_contact":{"name":"string","email":"string","phone":"string","company":"string"},"images":{"main":"string","gallery":["string"]},"amenities":{},"nearby_places":{},"legal_disclosures":{"title_type":"string","title_status":"string"},"property_description":"string","created_at":"string","updated_at":"string","details":{"property_id":"string","land_size_sqm":"integer","plots_count":"integer","topography":"string","land_condition":"string","zoning":"string","is_in_estate":"boolean","estate_name":"string","development_fee":"integer","survey_fee":"integer","documentation_fee":"integer","road_access":"string","electricity_availability":"string","drainage_system":"string","is_fenced":"boolean","is_corner_piece":"boolean","title_type":"string","survey_plan_number":"string","potential_uses":["string"]}},{"id":"string","owner_id":"string","listing_id":"string","listing_type":"string","status":"string","price":"integer","currency":"string","address":{"lga":"string","area":"string","city":"string","state":"string","street":"string","country":"string"},"location":{"latitude":"number","longitude":"number","neighborhood":"string"},"listing_date":"string","agent_contact":{"name":"string","email":"string","phone":"string","company":"string"},"images":{"main":"string","gallery":["string"]},"amenities":{},"nearby_places":{},"legal_disclosures":{"title_type":"string","title_status":"string"},"property_description":"string","created_at":"string","updated_at":"string","details":{"property_id":"string","house_type":"string","bedrooms":"integer","bathrooms":"integer","toilets":"integer","ensuite_bedrooms":"integer","plot_size_sqm":"integer","stories":"integer","is_serviced":"boolean","condition":"string","furnished":"string","parking_spaces":"integer","has_swimming_pool":"boolean","has_bq":"boolean","bq_rooms":"integer","has_study_room":"boolean","compound_type":"string","fencing":"string","power_backup":"string","water_source":"string","interior_features":["string"],"exterior_features":["string"]}},{"id":"string","owner_id":"string","listing_id":"string","listing_type":"string","status":"string","price":"integer","currency":"string","address":{"lga":"string","area":"string","city":"string","state":"string","street":"string","country":"string"},"location":{"latitude":"number","longitude":"number","estate_name":"string","neighborhood":"string"},"listing_date":"string","agent_contact":{"name":"string","email":"string","phone":"string","company":"string","license_number":"string"},"images":{"main":"string","gallery":["string"]},"amenities":{},"nearby_places":{},"legal_disclosures":{"title_type":"string","title_status":"string","c_of_o_number":"string"},"property_description":"string","created_at":"string","updated_at":"string","details":{"property_id":"string","apartment_type":"string","bedrooms":"integer","bathrooms":"integer","toilets":"integer","ensuite_bedrooms":"integer","square_meters":"number","floor_number":"integer","total_floors":"integer","unit_number":"string","is_serviced":"boolean","service_charge":"integer","caution_fee":"integer","agency_fee_percent":"integer","legal_fee_percent":"integer","condition":"string","furnished":"string","parking_spaces":"integer","has_balcony":"boolean","has_bq":"boolean","power_backup":"string","water_source":"string","interior_features":["string"]}}],"pagination":{"current_page":"integer","per_page":"integer","total_records":"integer","total_pages":"integer","has_next":"boolean","has_prev":"boolean"}}}`.
- **403 Forbidden** — 401 - Insufficient Permissions; `Renta.postman_collection.json:9477`. Saved original request: `GET {{apiUrl}}/properties/me`.
  Outcome: `{"success":false,"error":"Forbidden: insufficient permissions"}`.
  Response structure: `{"success":"boolean","error":"string"}`.

### R089 — Get Sponsored post

- Folder/module: **PROPERTY INSPECTIONS & BOOKINGS/PROPERTIES (ADMIN, AGENTS, LANDLORDS)**. Source: `Renta.postman_collection.json:9547`; request: `Renta.postman_collection.json:9549`.
- Scope: **Shared supporting**; normalized group `GET /properties/sponsored`; status **Missing**. All aliases: R089.
- Request: **GET** `{{apiUrl}}/properties/sponsored`.
- Path parameters: none explicit. URL variable definitions: `[]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `apiUrl`.
- Description/validation source: `Renta.postman_collection.json:9562`. Example presence alone does not establish requiredness.
- Request body: none documented.

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **200 OK** — 200 - SUCCESS (Empty); `Renta.postman_collection.json:9565`. Saved original request: `GET {{apiUrl}}/properties/sponsored`.
  Outcome: `{"success":true,"message":"Sponsored properties retrieved successfully"}`.
  Response structure: `{"success":"boolean","message":"string","data":["<empty; item shape unspecified>"]}`.

### R090 — Prime Listing

- Folder/module: **PROPERTY INSPECTIONS & BOOKINGS/PROPERTIES (ADMIN, AGENTS, LANDLORDS)**. Source: `Renta.postman_collection.json:9607`; request: `Renta.postman_collection.json:9609`.
- Scope: **Shared supporting**; normalized group `POST /properties/:id/boost/prime`; status **Needs backend clarification**. All aliases: R090.
- Request: **POST** `{{apiUrl}}/properties/{{property_id}}/boost/prime`.
- Path parameters: `{{property_id}}`. URL variable definitions: `[]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `apiUrl`, `property_id`.
- Description/validation source: `Renta.postman_collection.json:9624`. Example presence alone does not establish requiredness.
- Documented access/validation notes (selected prose/table rows, no inferred schema):

  > 1. Validates property ownership or assigned agent authority.

- Request body: none documented.

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **403 Forbidden** — 403 - Forbidden; `Renta.postman_collection.json:9627`. Saved original request: `POST {{apiUrl}}/properties/{{property_id}}/boost/prime`.
  Outcome: `{"success":false,"error":"Only the property owner or assigned agent can boost this listing"}`.
  Response structure: `{"success":"boolean","error":"string"}`.
- **400 Bad Request** — 400 - Bad request; `Renta.postman_collection.json:9669`. Saved original request: `POST {{apiUrl}}/properties/4b0edda3-0989-4ef1-9233-390ce9692a96/boost/prime`.
  Outcome: `{"success":false,"error":"active Prime Access subscription required to use boost credits"}`.
  Response structure: `{"success":"boolean","error":"string"}`.

### R091 — DELETE LISTING BY PROPERTY ID

- Folder/module: **PROPERTY INSPECTIONS & BOOKINGS/PROPERTIES (ADMIN, AGENTS, LANDLORDS)**. Source: `Renta.postman_collection.json:9713`; request: `Renta.postman_collection.json:9715`.
- Scope: **Shared supporting**; normalized group `DELETE /properties/:id`; status **Missing**. All aliases: R091.
- Request: **DELETE** `{{apiUrl}}/properties/{{property_id}}`.
- Path parameters: `{{property_id}}`. URL variable definitions: `[]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[{"key":"Authorization","value":"Bearer {{TOKEN}}"},{"key":"Content-Type","value":"application/json"}]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `TOKEN`, `apiUrl`, `baseUrl`, `bearer_token_0m7a`, `property_id`.
- Description/validation source: `Renta.postman_collection.json:9746`. Example presence alone does not establish requiredness.
- Documented access/validation notes (selected prose/table rows, no inferred schema):

  > - Authorization: {{bearer_token_0m7a}}: application/json
  > - **Permission Matrix**:
  > - `owner_id` (Listing Owner / Landlord): Allowed (HTTP `200 OK`)
  > - `agent_id` (Assigned Realtor / Agent): Allowed (HTTP `200 OK`)
  > - `admin`: Allowed (HTTP `200 OK`)
  > - Unauthorized user / tenant / unassigned agent: Forbidden (HTTP `403 Forbidden`)
  > 1. **Non-Destructive Soft Deletion**: Records are **never** hard-deleted from PostgreSQL. The record is flagged with `is_deleted = TRUE`, `deleted_at = NOW()`, and `deletion_reason`.
  > 2. **Zero Cascade Data Loss**: 13 dependent tables (inspections, escrows, verified reviews, tenancy agreements, bookmarks, invoices, leads) retain 100% of their historical integrity and audit trails.
  > 3. **Instant Public Feed Exclusion**: Soft-deleted listings are immediately and completely excluded from:
  > - Public listing search (`GET /api/v1/properties`)
  > - Direct public retrieval (`GET /api/v1/properties/{id}` returns `404 Not Found`)
  > 4. **Owner History Access**: Landlords and agents can still review their deleted property inventory by querying `GET /api/v1/properties/me?status=deleted`.
  > ### Request Body (Optional)
  > You can optionally provide a deletion reason for internal audit and history tracking:
  > _Note: The request body is completely optional. If omitted or sent with_ `_{}_` _or empty body, the property is still cleanly soft-deleted with_ `_deletion_reason = NULL_`_._
  > #### 2\. Unauthorized Caller (`403 Forbidden`)
  > Occurs when the authenticated user is neither the owner (`owner_id`), assigned agent (`agent_id`), nor platform administrator:

- Body mode: `raw`; options: `{"raw":{"language":"json"}}`. Fields/examples below include optional commented fields and Postman templates; credentials/contact literals sanitized.

```text
{
    "reason": "Leased to corporate tenant directly"
}
```

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **410 Gone** — 410 - Already Deleted; `Renta.postman_collection.json:9749`. Saved original request: `DELETE {{apiUrl}}/properties/5811270f-4309-4fe0-9744-579f326082e8`.
  Outcome: `{"success":false,"error":"Property listing has already been deleted"}`.
  Response structure: `{"success":"boolean","error":"string"}`.

### R092 — Create Single Slot

- Folder/module: **PROPERTY INSPECTIONS & BOOKINGS/BOOKING (Admin | LandLord | Agent)**. Source: `Renta.postman_collection.json:9815`; request: `Renta.postman_collection.json:9817`.
- Scope: **Shared supporting**; normalized group `POST /properties/:id/inspection-slots`; status **Incorrect integration**. All aliases: R092.
- Request: **POST** `{{apiUrl}}/properties/{{property_id}}/inspection-slots`.
- Path parameters: `{{property_id}}`. URL variable definitions: `[]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `apiUrl`, `property_id`.
- Description/validation source: `Renta.postman_collection.json:9840`. Example presence alone does not establish requiredness.
- Body mode: `raw`; options: `{"raw":{"language":"json"}}`. Fields/examples below include optional commented fields and Postman templates; credentials/contact literals sanitized.

```text
{
    "date": "2026-09-13", // YYYY-MM-DD
    "start_time": "09:00",
    "end_time": "15:00"
}
```

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **401 Unauthorized** — 401 - UNAUTHORIZED; `Renta.postman_collection.json:9843`. Saved original request: `POST {{apiUrl}}/properties/{{property_id}}/inspection-slots`.
  Outcome: `{"success":false,"error":"Invalid or expired access token"}`.
  Response structure: `{"success":"boolean","error":"string"}`.

### R093 — Create Booking Slot - Batch Mode

- Folder/module: **PROPERTY INSPECTIONS & BOOKINGS/BOOKING (Admin | LandLord | Agent)**. Source: `Renta.postman_collection.json:9895`; request: `Renta.postman_collection.json:9897`.
- Scope: **Shared supporting**; normalized group `POST /properties/:id/inspection-slots/batch`; status **Incorrect integration**. All aliases: R060, R093.
- Request: **POST** `{{apiUrl}}/properties/:property_id/inspection-slots/batch`.
- Path parameters: `:property_id`. URL variable definitions: `[{"key":"property_id","value":"{{property_id}}"}]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `apiUrl`, `property_id`.
- Body mode: `raw`; options: `{"raw":{"language":"json"}}`. Fields/examples below include optional commented fields and Postman templates; credentials/contact literals sanitized.

```text
{
    "date": "2026-10-05", // YYYY-MM-DD
    "start_time": "09:00",
    "end_time": "23:00",
    "slot_duration_minutes": 30,
    "break_duration_minutes": 0
}
```

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **201 Created** — 200 - Success; `Renta.postman_collection.json:9929`. Saved original request: `POST {{apiUrl}}/properties/:property_id/inspection-slots/batch`.
  Outcome: `{"success":true,"message":"Inspection slots generated successfully"}`.
  Response structure: `{"success":"boolean","message":"string","data":{"count":"integer","date":"string","property_id":"string","slots":[{"id":"string","property_id":"string","slot_date":"string","start_time":"string","end_time":"string","status":"string","created_at":"string","updated_at":"string"}]}}`.
- **400 Bad Request** — Error - Property not Found; `Renta.postman_collection.json:9982`. Saved original request: `POST {{apiUrl}}/properties/:property_id/inspection-slots/batch`.
  Outcome: `{"success":false,"error":"property not found"}`.
  Response structure: `{"success":"boolean","error":"string"}`.
- **403 Forbidden** — Error - Invalid permission to handle inspection; `Renta.postman_collection.json:10035`. Saved original request: `POST {{apiUrl}}/properties/:property_id/inspection-slots/batch`.
  Outcome: `{"success":false,"error":"you do not have permission to manage inspections for this property"}`.
  Response structure: `{"success":"boolean","error":"string"}`.
- **400 Bad Request** — 400 - Bad request; `Renta.postman_collection.json:10088`. Saved original request: `POST {{apiUrl}}/properties/:property_id/inspection-slots/batch`.
  Outcome: `{"success":false,"error":"cannot create or book inspection slots for a past date"}`.
  Response structure: `{"success":"boolean","error":"string"}`.

### R094 — Get Inspections  With Booking ID

- Folder/module: **PROPERTY INSPECTIONS & BOOKINGS/BOOKING (Admin | LandLord | Agent)**. Source: `Renta.postman_collection.json:10147`; request: `Renta.postman_collection.json:10149`.
- Scope: **Shared supporting**; normalized group `GET /inspections/:id`; status **Missing**. All aliases: R094, R097.
- Request: **GET** `{{apiUrl}}/inspections/:booking_id`.
- Path parameters: `:booking_id`. URL variable definitions: `[{"key":"booking_id","value":"{{booking_id}}"}]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `apiUrl`, `booking_id`.
- Request body: none documented.

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **404 Not Found** — Error - Not Found; `Renta.postman_collection.json:10170`. Saved original request: `GET {{apiUrl}}/inspections/:inspection_id`.
  Outcome: `{"success":false,"error":"inspection booking not found"}`.
  Response structure: `{"success":"boolean","error":"string"}`.
- **200 OK** — 200 - SUCCESS; `Renta.postman_collection.json:10212`. Saved original request: `GET {{apiUrl}}/inspections/:inspection_id`.
  Outcome: `{"success":true,"message":"Inspection details retrieved successfully"}`.
  Response structure: `{"success":"boolean","message":"string","data":{"booking":{"id":"string","slot_id":"string","property_id":"string","tenant_id":"string","host_id":"string","status":"string","notes":"string","created_at":"string","updated_at":"string"},"slot":{"id":"string","property_id":"string","slot_date":"string","start_time":"string","end_time":"string","status":"string","created_at":"string","updated_at":"string"},"property":{"id":"string","listing_id":"string","listing_type":"string","property_description":"string","address":{"lga":"string","area":"string","city":"string","state":"string","street":"string","country":"string"},"images":{"main":"string","gallery":["string"]}},"tenant":{"id":"string","full_name":"string","email":"string","phone_number":"string"},"host":{"id":"string","full_name":"string","email":"string","phone_number":"string"}}}`.

### R095 — GET ALL INSPECTIONS

- Folder/module: **PROPERTY INSPECTIONS & BOOKINGS/Inspections (Landlord | Agent)**. Source: `Renta.postman_collection.json:10265`; request: `Renta.postman_collection.json:10267`.
- Scope: **Excluded** from admin coverage. Tenant/host/agent inspection operation; administrator permission is not documented by this folder/request. Do not infer it from shared inspection IDs.
- Request: **GET** `{{apiUrl}}/inspections`.
- Path parameters: none explicit. URL variable definitions: `[]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `apiUrl`.
- Request body: none documented.

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **200 OK** — SUCCESS; `Renta.postman_collection.json:10281`. Saved original request: `GET {{apiUrl}}/inspections`.
  Outcome: `{"success":true,"message":"Inspections retrieved successfully"}`.
  Response structure: `{"success":"boolean","message":"string","data":{"inspections":[{"booking":{"id":"string","slot_id":"string","property_id":"string","tenant_id":"string","host_id":"string","status":"string","notes":"string","created_at":"string","updated_at":"string"},"slot":{"id":"string","property_id":"string","slot_date":"string","start_time":"string","end_time":"string","status":"string","created_at":"string","updated_at":"string"},"property":{"id":"string","listing_id":"string","listing_type":"string","property_description":"string","address":{"lga":"string","area":"string","city":"string","state":"string","street":"string","country":"string"},"images":{"main":"string","gallery":["string"]}},"tenant":{"id":"string","full_name":"string","email":"string","phone_number":"string"},"host":{"id":"string","full_name":"string","email":"string","phone_number":"string"}}],"pagination":{"current_page":"integer","has_next":"boolean","has_prev":"boolean","per_page":"integer","total_pages":"integer","total_records":"integer"}}}`.
- **200 OK** — 200 - Success; `Renta.postman_collection.json:10316`. Saved original request: `GET {{apiUrl}}/inspections`.
  Outcome: `{"success":true,"message":"Inspections retrieved successfully"}`.
  Response structure: `{"success":"boolean","message":"string","data":{"inspections":[{"booking":{"id":"string","slot_id":"string","property_id":"string","tenant_id":"string","host_id":"string","status":"string","notes":"string","created_at":"string","updated_at":"string"},"slot":{"id":"string","property_id":"string","slot_date":"string","start_time":"string","end_time":"string","status":"string","created_at":"string","updated_at":"string"},"property":{"id":"string","listing_id":"string","listing_type":"string","property_description":"string","address":{"lga":"string","area":"string","city":"string","state":"string","street":"string","country":"string"},"images":{"main":"string","gallery":["string"]}},"tenant":{"id":"string","full_name":"string","email":"string","phone_number":"string"},"host":{"id":"string","full_name":"string","email":"string","phone_number":"string"}}],"pagination":{"current_page":"integer","has_next":"boolean","has_prev":"boolean","per_page":"integer","total_pages":"integer","total_records":"integer"}}}`.

### R096 — Update Inspection Status

- Folder/module: **PROPERTY INSPECTIONS & BOOKINGS/Inspections (Landlord | Agent)**. Source: `Renta.postman_collection.json:10357`; request: `Renta.postman_collection.json:10359`.
- Scope: **Excluded** from admin coverage. Tenant/host/agent inspection operation; administrator permission is not documented by this folder/request. Do not infer it from shared inspection IDs.
- Request: **PATCH** `{{apiUrl}}/inspections/{{inspection_id}}/status`.
- Path parameters: `{{inspection_id}}`. URL variable definitions: `[]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `apiUrl`, `inspection_id`.
- Body mode: `raw`; options: `{"raw":{"language":"json"}}`. Fields/examples below include optional commented fields and Postman templates; credentials/contact literals sanitized.

```text
{
    "status": "completed", // "confirmed", "cancelled", "completed", "no_show"
    "reason": "The tenant didnt show up due to an emergency" // optional
}
```

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **403 Forbidden** — Error - Invalid Permissions; `Renta.postman_collection.json:10384`. Saved original request: `PATCH {{apiUrl}}/inspections/{{inspection_id}}/status`.
  Outcome: `{"success":false,"error":"you do not have permission to manage inspections for this property"}`.
  Response structure: `{"success":"boolean","error":"string"}`.
- **200 OK** — SUCCESS; `Renta.postman_collection.json:10430`. Saved original request: `PATCH {{apiUrl}}/inspections/{{inspection_id}}/status`.
  Outcome: `{"success":true,"message":"Inspection status updated successfully"}`.
  Response structure: `{"success":"boolean","message":"string","data":{"booking_id":"string","status":"string"}}`.

### R097 — GET Inspection Details By Inspection ID (Which is the Booking ID)

- Folder/module: **PROPERTY INSPECTIONS & BOOKINGS/Inspections (Landlord | Agent)**. Source: `Renta.postman_collection.json:10478`; request: `Renta.postman_collection.json:10480`.
- Scope: **Shared supporting**; normalized group `GET /inspections/:id`; status **Missing**. All aliases: R094, R097.
- Request: **GET** `{{apiUrl}}/inspections/:inspection_id`.
- Path parameters: `:inspection_id`. URL variable definitions: `[{"key":"inspection_id","value":"{{inspection_id}}"}]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `apiUrl`, `inspection_id`.
- Description/validation source: `Renta.postman_collection.json:10499`. Example presence alone does not establish requiredness.
- Documented access/validation notes (selected prose/table rows, no inferred schema):

  > - `status` — Booking status (e.g. `confirmed`)
  > - `status` — Slot status (e.g. `booked`)
  > | Status | Description |

- Request body: none documented.

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **404 Not Found** — ERROR - Not Found; `Renta.postman_collection.json:10502`. Saved original request: `GET {{apiUrl}}/inspections/:inspection_id`.
  Outcome: `{"success":false,"error":"inspection booking not found"}`.
  Response structure: `{"success":"boolean","error":"string"}`.
- **200 OK** — SUCCESS; `Renta.postman_collection.json:10544`. Saved original request: `GET {{apiUrl}}/inspections/:inspection_id`.
  Outcome: `{"success":true,"message":"Inspection details retrieved successfully"}`.
  Response structure: `{"success":"boolean","message":"string","data":{"booking":{"id":"string","slot_id":"string","property_id":"string","tenant_id":"string","host_id":"string","status":"string","notes":"string","created_at":"string","updated_at":"string"},"slot":{"id":"string","property_id":"string","slot_date":"string","start_time":"string","end_time":"string","status":"string","created_at":"string","updated_at":"string"},"property":{"id":"string","listing_id":"string","listing_type":"string","property_description":"string","address":{"lga":"string","area":"string","city":"string","state":"string","street":"string","country":"string"},"images":{"main":"string","gallery":["string"]}},"tenant":{"id":"string","full_name":"string","email":"string","phone_number":"string"},"host":{"id":"string","full_name":"string","email":"string","phone_number":"string"}}}`.

### R098 — Cancel Inspection By ID

- Folder/module: **PROPERTY INSPECTIONS & BOOKINGS/Inspections (Landlord | Agent)**. Source: `Renta.postman_collection.json:10588`; request: `Renta.postman_collection.json:10590`.
- Scope: **Excluded** from admin coverage. Tenant/host/agent inspection operation; administrator permission is not documented by this folder/request. Do not infer it from shared inspection IDs.
- Request: **POST** `{{apiUrl}}/inspections/{{inspection_id}}/cancel`.
- Path parameters: `{{inspection_id}}`. URL variable definitions: `[]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `apiUrl`, `inspection_id`.
- Request body: none documented.

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **200 OK** — SUCCESS; `Renta.postman_collection.json:10606`. Saved original request: `POST {{apiUrl}}/inspections/{{inspection_id}}/cancel`.
  Outcome: `{"success":true,"message":"Inspection cancelled successfully"}`.
  Response structure: `{"success":"boolean","message":"string","data":{"booking_id":"string","status":"string"}}`.
- **400 Bad Request** — Error - Booking Already Canceled; `Renta.postman_collection.json:10643`. Saved original request: `POST {{apiUrl}}/inspections/{{inspection_id}}/cancel`.
  Outcome: `{"success":false,"error":"booking is already cancelled"}`.
  Response structure: `{"success":"boolean","error":"string"}`.

### R099 — Delete Inspection Slot By Inspection ID

- Folder/module: **PROPERTY INSPECTIONS & BOOKINGS/Inspections (Landlord | Agent)**. Source: `Renta.postman_collection.json:10682`; request: `Renta.postman_collection.json:10684`.
- Scope: **Excluded** from admin coverage. Tenant/host/agent inspection operation; administrator permission is not documented by this folder/request. Do not infer it from shared inspection IDs.
- Request: **DELETE** `{{apiUrl}}/inspection-slots/{{inspection_id}}`.
- Path parameters: `{{inspection_id}}`. URL variable definitions: `[]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `apiUrl`, `inspection_id`.
- Request body: none documented.

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **404 Not Found** — Error - Not Found; `Renta.postman_collection.json:10699`. Saved original request: `DELETE {{apiUrl}}/inspection-slots/{{inspection_id}}`.
  Outcome: `{"success":false,"error":"inspection slot not found"}`.
  Response structure: `{"success":"boolean","error":"string"}`.

### R100 — Book Property Inspection By Property ID and Available Slot ID

- Folder/module: **PROPERTY INSPECTIONS & BOOKINGS/Bookings / Inspection Booking (Tenants)**. Source: `Renta.postman_collection.json:10742`; request: `Renta.postman_collection.json:10744`.
- Scope: **Excluded** from admin coverage. Tenant/host/agent inspection operation; administrator permission is not documented by this folder/request. Do not infer it from shared inspection IDs.
- Request: **POST** `{{apiUrl}}/properties/:property_id/inspections`.
- Path parameters: `:property_id`. URL variable definitions: `[{"key":"property_id","value":"ad7f7a69-09fc-44e4-a5e5-15ceccd31701"},{"key":"proid","value":"81ccbb42-3789-4617-bdb1-d0be28ab6cf1"}]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `apiUrl`, `slot_id`.
- Description/validation source: `Renta.postman_collection.json:10777`. Example presence alone does not establish requiredness.
- Documented access/validation notes (selected prose/table rows, no inferred schema):

  > | Field | Type | Required | Description |
  > | `notes` | string | No | Optional notes from the tenant for the host (e.g. access instructions or preferences). |
  > ### Authentication
  > This endpoint requires a valid bearer token. Ensure the `access_token` collection variable is set (populated automatically after login).

- Body mode: `raw`; options: `{"raw":{"language":"json"}}`. Fields/examples below include optional commented fields and Postman templates; credentials/contact literals sanitized.

```text
{
    "slot_id": "{{slot_id}}",
    "notes": "I want it to be as seeamless as possible" // this is optional
}
```

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **201 Created** — 200 - SUCCESS; `Renta.postman_collection.json:10780`. Saved original request: `POST {{apiUrl}}/properties/:property_id/inspections`.
  Outcome: `{"success":true,"message":"Inspection scheduled successfully"}`.
  Response structure: `{"success":"boolean","message":"string","data":{"booking":{"id":"string","slot_id":"string","property_id":"string","tenant_id":"string","host_id":"string","status":"string","notes":"string","created_at":"string","updated_at":"string"},"slot":{"id":"string","property_id":"string","slot_date":"string","start_time":"string","end_time":"string","status":"string","created_at":"string","updated_at":"string"},"property":{"id":"string","listing_id":"string","listing_type":"string","property_description":"string","address":{"lga":"string","area":"string","city":"string","state":"string","street":"string","country":"string"},"images":{"main":"string","gallery":["string"]}},"tenant":{"id":"string","full_name":"string","email":"string","phone_number":"string"},"host":{"id":"string","full_name":"string","email":"string","phone_number":"string"}}}`.
- **400 Bad Request** — 400 - bad request; `Renta.postman_collection.json:10836`. Saved original request: `POST {{apiUrl}}/properties/:property_id/inspections`.
  Outcome: `{"success":false,"error":"slot_id is required"}`.
  Response structure: `{"success":"boolean","error":"string"}`.
- **400 Bad Request** — 400 - bad request; `Renta.postman_collection.json:10892`. Saved original request: `POST {{apiUrl}}/properties/:property_id/inspections`.
  Outcome: `{"success":false,"error":"slot does not belong to the specified property"}`.
  Response structure: `{"success":"boolean","error":"string"}`.

### R101 — Get Inspection Availability For a Property By Property ID

- Folder/module: **PROPERTY INSPECTIONS & BOOKINGS/Bookings / Inspection Booking (Tenants)**. Source: `Renta.postman_collection.json:10954`; request: `Renta.postman_collection.json:10956`.
- Scope: **Shared supporting**; normalized group `GET /properties/:id/inspection-availability`; status **Missing**. All aliases: R101.
- Request: **GET** `{{apiUrl}}/properties/:property_id/inspection-availability`.
- Path parameters: `:property_id`. URL variable definitions: `[{"key":"property_id","value":"{{property_id}}"}]`.
- Query parameters (including disabled documented examples): `[{"key":"date","value":"2026-09-24","description":"Optional filter, format YYYY-MM-DD","disabled":true}]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `apiUrl`, `property_id`.
- Description/validation source: `Renta.postman_collection.json:10984`. Example presence alone does not establish requiredness.
- Documented access/validation notes (selected prose/table rows, no inferred schema):

  > It defaults to the current date if no date is specified for scheduling an inspection for a property.
  > | Parameter | Type | Required | Description |
  > | `message` | `string` | A human-readable status message. |
  > | `status` | `string` | Availability status — e.g. `available` or `booked`. |

- Request body: none documented.

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **200 OK** — 200 - SUCCESS; `Renta.postman_collection.json:10987`. Saved original request: `GET {{apiUrl}}/properties/:property_id/inspection-availability`.
  Outcome: `{"success":true,"message":"Inspection availability retrieved successfully"}`.
  Response structure: `{"success":"boolean","message":"string","data":{"property_id":"string","date":"string","total_slots":"integer","available_slots":"integer","slots":[{"id":"string","property_id":"string","slot_date":"string","start_time":"string","end_time":"string","status":"string","created_at":"string","updated_at":"string"}]}}`.

### R102 — Cancel Inspection By ID

- Folder/module: **PROPERTY INSPECTIONS & BOOKINGS/Bookings / Inspection Booking (Tenants)**. Source: `Renta.postman_collection.json:11040`; request: `Renta.postman_collection.json:11042`.
- Scope: **Excluded** from admin coverage. Tenant/host/agent inspection operation; administrator permission is not documented by this folder/request. Do not infer it from shared inspection IDs.
- Request: **POST** `{{apiUrl}}/inspections/{{inspection_id}}/cancel`.
- Path parameters: `{{inspection_id}}`. URL variable definitions: `[]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `apiUrl`, `inspection_id`.
- Description/validation source: `Renta.postman_collection.json:11056`. Example presence alone does not establish requiredness.
- Documented access/validation notes (selected prose/table rows, no inferred schema):

  > Cancels booking with optional `reason`, records `cancelled_by`, and frees slot.

- Request body: none documented.

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **200 OK** — 200 - SUCCESS; `Renta.postman_collection.json:11059`. Saved original request: `POST {{apiUrl}}/inspections/{{inspection_id}}/cancel`.
  Outcome: `{"success":true,"message":"Inspection cancelled successfully"}`.
  Response structure: `{"success":"boolean","message":"string","data":{"booking_id":"string","status":"string"}}`.
- **400 Bad Request** — 400 - Booking Already Canceled; `Renta.postman_collection.json:11096`. Saved original request: `POST {{apiUrl}}/inspections/{{inspection_id}}/cancel`.
  Outcome: `{"success":false,"error":"booking is already cancelled"}`.
  Response structure: `{"success":"boolean","error":"string"}`.

### R103 — Reshedule Booking

- Folder/module: **PROPERTY INSPECTIONS & BOOKINGS/Bookings / Inspection Booking (Tenants)**. Source: `Renta.postman_collection.json:11135`; request: `Renta.postman_collection.json:11137`.
- Scope: **Excluded** from admin coverage. Tenant/host/agent inspection operation; administrator permission is not documented by this folder/request. Do not infer it from shared inspection IDs.
- Request: **POST** `{{apiUrl}}/inspections/{{inspection_id}}/reschedule`.
- Path parameters: `{{inspection_id}}`. URL variable definitions: `[]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `$randomWords`, `apiUrl`, `inspection_id`, `slot_id`.
- Description/validation source: `Renta.postman_collection.json:11160`. Example presence alone does not establish requiredness.
- Body mode: `raw`; options: `{"raw":{"language":"json"}}`. Fields/examples below include optional commented fields and Postman templates; credentials/contact literals sanitized.

```text
{
    "new_slot_id": "{{slot_id}}",
    "reason": "{{$randomWords}}" // optional
}
```

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **404 Not Found** — 404 - Not found; `Renta.postman_collection.json:11163`. Saved original request: `POST {{apiUrl}}/inspections/{{inspection_id}}/reschedule`.
  Outcome: `{"success":false,"error":"inspection booking not found"}`.
  Response structure: `{"success":"boolean","error":"string"}`.
- **400 Bad Request** — 400 - Bad request; `Renta.postman_collection.json:11213`. Saved original request: `POST {{apiUrl}}/inspections/{{inspection_id}}/reschedule`.
  Outcome: `{"success":false,"error":"inspection is already scheduled for this slot"}`.
  Response structure: `{"success":"boolean","error":"string"}`.
- **200 OK** — 200 - Success; `Renta.postman_collection.json:11263`. Saved original request: `POST {{apiUrl}}/inspections/{{inspection_id}}/reschedule`.
  Outcome: `{"success":true,"message":"Inspection rescheduled successfully"}`.
  Response structure: `{"success":"boolean","message":"string","data":{"booking":{"id":"string","slot_id":"string","property_id":"string","tenant_id":"string","host_id":"string","status":"string","notes":"string","tenant_confirmed":"boolean","host_confirmed":"boolean","rescheduled_count":"integer","reschedule_reason":"string","created_at":"string","updated_at":"string"},"slot":{"id":"string","property_id":"string","slot_date":"string","start_time":"string","end_time":"string","status":"string","created_at":"string","updated_at":"string"},"property":{"id":"string","listing_id":"string","listing_type":"string","property_description":"string","address":{"lga":"string","area":"string","city":"string","state":"string","street":"string","country":"string"},"images":{"main":"string","gallery":["string"]}},"tenant":{"id":"string","full_name":"string","email":"string","phone_number":"string"},"host":{"id":"string","full_name":"string","email":"string","phone_number":"string"}}}`.

### R104 — Confirm Inspection (Tenant)

- Folder/module: **PROPERTY INSPECTIONS & BOOKINGS/Bookings / Inspection Booking (Tenants)**. Source: `Renta.postman_collection.json:11315`; request: `Renta.postman_collection.json:11317`.
- Scope: **Excluded** from admin coverage. Tenant/host/agent inspection operation; administrator permission is not documented by this folder/request. Do not infer it from shared inspection IDs.
- Request: **POST** `{{apiUrl}}/inspections/{{inspection_id}}/confirm-tenant`.
- Path parameters: `{{inspection_id}}`. URL variable definitions: `[]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `apiUrl`, `inspection_id`.
- Request body: none documented.

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **404 Not Found** — 404 - Not found; `Renta.postman_collection.json:11333`. Saved original request: `POST {{apiUrl}}/inspections/{{inspection_id}}/confirm-tenant`.
  Outcome: `{"success":false,"error":"inspection booking not found"}`.
  Response structure: `{"success":"boolean","error":"string"}`.
- **200 OK** — 200 - Success; `Renta.postman_collection.json:11374`. Saved original request: `POST {{apiUrl}}/inspections/{{inspection_id}}/confirm-tenant`.
  Outcome: `{"success":true,"message":"Inspection attendance confirmed by tenant"}`.
  Response structure: `{"success":"boolean","message":"string","data":{"booking":{"id":"string","slot_id":"string","property_id":"string","tenant_id":"string","host_id":"string","status":"string","notes":"string","tenant_confirmed":"boolean","host_confirmed":"boolean","tenant_confirmed_at":"string","rescheduled_count":"integer","reschedule_reason":"string","created_at":"string","updated_at":"string"},"slot":{"id":"string","property_id":"string","slot_date":"string","start_time":"string","end_time":"string","status":"string","created_at":"string","updated_at":"string"},"property":{"id":"string","listing_id":"string","listing_type":"string","property_description":"string","address":{"lga":"string","area":"string","city":"string","state":"string","street":"string","country":"string"},"images":{"main":"string","gallery":["string"]}},"tenant":{"id":"string","full_name":"string","email":"string","phone_number":"string"},"host":{"id":"string","full_name":"string","email":"string","phone_number":"string"}}}`.

### R105 — Confirm Inspection (Landlord or Agents)

- Folder/module: **PROPERTY INSPECTIONS & BOOKINGS/Bookings / Inspection Booking (Tenants)**. Source: `Renta.postman_collection.json:11417`; request: `Renta.postman_collection.json:11419`.
- Scope: **Excluded** from admin coverage. Tenant/host/agent inspection operation; administrator permission is not documented by this folder/request. Do not infer it from shared inspection IDs.
- Request: **POST** `{{apiUrl}}/inspections/{{inspection_id}}/confirm-host`.
- Path parameters: `{{inspection_id}}`. URL variable definitions: `[]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `apiUrl`, `inspection_id`.
- Request body: none documented.

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **404 Not Found** — 404 - Not found; `Renta.postman_collection.json:11435`. Saved original request: `POST {{apiUrl}}/inspections/{{inspection_id}}/confirm-host`.
  Outcome: `{"success":false,"error":"inspection booking not found"}`.
  Response structure: `{"success":"boolean","error":"string"}`.
- **400 Bad Request** — 400 - owner or assigned agent can confirm host attendance; `Renta.postman_collection.json:11476`. Saved original request: `POST {{apiUrl}}/inspections/{{inspection_id}}/confirm-host`.
  Outcome: `{"success":false,"error":"only the property owner or assigned agent can confirm host attendance"}`.
  Response structure: `{"success":"boolean","error":"string"}`.

### R106 — Inspection Inventory Log (Tenant / Host / Agent)

- Folder/module: **PROPERTY INSPECTIONS & BOOKINGS/Bookings / Inspection Booking (Tenants)**. Source: `Renta.postman_collection.json:11519`; request: `Renta.postman_collection.json:11521`.
- Scope: **Excluded** from admin coverage. Tenant/host/agent inspection operation; administrator permission is not documented by this folder/request. Do not infer it from shared inspection IDs.
- Request: **GET** `{{apiUrl}}/inspections/{{inspection_id}}/inventory-log`.
- Path parameters: `{{inspection_id}}`. URL variable definitions: `[]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `apiUrl`, `inspection_id`.
- Description/validation source: `Renta.postman_collection.json:11535`. Example presence alone does not establish requiredness.
- Request body: none documented.

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **200 OK** — 200 - Success; `Renta.postman_collection.json:11538`. Saved original request: `GET {{apiUrl}}/inspections/{{inspection_id}}/inventory-log`.
  Outcome: `{"success":true,"message":"Inspection inventory log retrieved successfully"}`.
  Response structure: `{"success":"boolean","message":"string","data":{"id":"string","booking_id":"string","property_id":"string","tenant_id":"string","tenant_name":"string","accuracy_score":"integer","checklist":{"dedicated_parking":"boolean","dedicated_prepaid_meter":"boolean","running_water":"boolean","security_guard":"boolean","tiled_floors":"boolean"},"review":"string","created_at":"string","updated_at":"string"}}`.
- **404 Not Found** — 404 - Not found; `Renta.postman_collection.json:11579`. Saved original request: `GET {{apiUrl}}/inspections/{{inspection_id}}/inventory-log`.
  Outcome: `{"success":false,"error":"inspection booking not found"}`.
  Response structure: `{"success":"boolean","error":"string"}`.
- **404 Not Found** — 404 - Not found; `Renta.postman_collection.json:11620`. Saved original request: `GET {{apiUrl}}/inspections/{{inspection_id}}/inventory-log`.
  Outcome: `{"success":false,"error":"inventory log not found for this inspection"}`.
  Response structure: `{"success":"boolean","error":"string"}`.

### R107 — Create Inspection Inventory log (Tenant)

- Folder/module: **PROPERTY INSPECTIONS & BOOKINGS/Bookings / Inspection Booking (Tenants)**. Source: `Renta.postman_collection.json:11663`; request: `Renta.postman_collection.json:11665`.
- Scope: **Excluded** from admin coverage. Tenant/host/agent inspection operation; administrator permission is not documented by this folder/request. Do not infer it from shared inspection IDs.
- Request: **POST** `{{apiUrl}}/inspections/{{inspection_id}}/inventory-log`.
- Path parameters: `{{inspection_id}}`. URL variable definitions: `[]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `apiUrl`, `inspection_id`.
- Description/validation source: `Renta.postman_collection.json:11688`. Example presence alone does not establish requiredness.
- Body mode: `raw`; options: `{"raw":{"language":"json"}}`. Fields/examples below include optional commented fields and Postman templates; credentials/contact literals sanitized.

```text
{
    "accuracy_score": 8,
    "checklist": {
        "running_water": true,
        "dedicated_prepaid_meter": true,
        "tiled_floors": true,
        "security_guard": true,
        "dedicated_parking": false
    },
    "review": "The apartment is clean and matches the pictures, but parking is on the street rather than dedicated within the gate."
}
```

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **201 Created** — 201 - Created; `Renta.postman_collection.json:11691`. Saved original request: `POST {{apiUrl}}/inspections/{{inspection_id}}/inventory-log`.
  Outcome: `{"success":true,"message":"Inspection inventory log recorded successfully"}`.
  Response structure: `{"success":"boolean","message":"string","data":{"id":"string","booking_id":"string","property_id":"string","tenant_id":"string","accuracy_score":"integer","checklist":{"dedicated_parking":"boolean","dedicated_prepaid_meter":"boolean","running_water":"boolean","security_guard":"boolean","tiled_floors":"boolean"},"review":"string","created_at":"string","updated_at":"string"}}`.
- **404 Not Found** — 404 - Not Found; `Renta.postman_collection.json:11741`. Saved original request: `POST {{apiUrl}}/inspections/{{inspection_id}}/inventory-log`.
  Outcome: `{"success":false,"error":"inspection booking not found"}`.
  Response structure: `{"success":"boolean","error":"string"}`.

### R108 — List All User's Notifications

- Folder/module: **Notifications**. Source: `Renta.postman_collection.json:11800`; request: `Renta.postman_collection.json:11802`.
- Scope: **Shared supporting**; normalized group `GET /notifications`; status **UI only/mock**. All aliases: R108.
- Request: **GET** `{{apiUrl}}/notifications`.
- Path parameters: none explicit. URL variable definitions: `[]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `apiUrl`.
- Request body: none documented.

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **200 OK** — 200 - success (empty); `Renta.postman_collection.json:11816`. Saved original request: `GET {{apiUrl}}/notifications`.
  Outcome: `{"success":true,"message":"Notifications retrieved successfully"}`.
  Response structure: `{"success":"boolean","message":"string","data":{"notifications":["<empty; item shape unspecified>"],"pagination":{"current_page":"integer","has_next":"boolean","has_prev":"boolean","per_page":"integer","total_pages":"integer","total_records":"integer"}}}`.
- **200 OK** — 200 - success; `Renta.postman_collection.json:11887`. Saved original request: `GET {{apiUrl}}/notifications`.
  Outcome: `{"success":true,"message":"Notifications retrieved successfully"}`.
  Response structure: `{"success":"boolean","message":"string","data":{"notifications":[{"id":"string","user_id":"string","title":"string","message":"string","entity_type":"string","entity_id":"string","is_read":"boolean","created_at":"string"}],"pagination":{"current_page":"integer","has_next":"boolean","has_prev":"boolean","per_page":"integer","total_pages":"integer","total_records":"integer"}}}`.

### R109 — Mark Notification as read

- Folder/module: **Notifications**. Source: `Renta.postman_collection.json:11928`; request: `Renta.postman_collection.json:11930`.
- Scope: **Shared supporting**; normalized group `PATCH /notifications/:id/read`; status **Missing**. All aliases: R109.
- Request: **PATCH** `{{apiUrl}}/notifications/{{notification_id}}/read`.
- Path parameters: `{{notification_id}}`. URL variable definitions: `[]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `apiUrl`, `notification_id`.
- Request body: none documented.

Saved responses: **none**; status codes and response schema unspecified.


### R110 — Mark All as READ

- Folder/module: **Notifications**. Source: `Renta.postman_collection.json:11947`; request: `Renta.postman_collection.json:11949`.
- Scope: **Shared supporting**; normalized group `PATCH /notifications/read-all`; status **Missing**. All aliases: R110.
- Request: **PATCH** `{{apiUrl}}/notifications/read-all`.
- Path parameters: none explicit. URL variable definitions: `[]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `apiUrl`.
- Request body: none documented.

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **200 OK** — SUCCESS; `Renta.postman_collection.json:11964`. Saved original request: `PATCH {{apiUrl}}/notifications/read-all`.
  Outcome: `{"success":true,"message":"All notifications marked as read"}`.
  Response structure: `{"success":"boolean","message":"string","data":{"success":"boolean"}}`.

### R111 — Get Service Provider Profile

- Folder/module: **JOB/SERVICE PROVIDERS/1. Service Provider Profile (Artisan)**. Source: `Renta.postman_collection.json:12046`; request: `Renta.postman_collection.json:12048`.
- Scope: **Excluded** from admin coverage. Consumer/owner/artisan workflow; no explicit admin operation or selected admin-support dependency.
- Request: **GET** `{{apiUrl}}/service-provider/profile`.
- Path parameters: none explicit. URL variable definitions: `[]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[{"key":"Authorization","value":"Bearer {{artisan_access_token}}"}]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `apiUrl`, `artisan_access_token`.
- Description/validation source: `Renta.postman_collection.json:12066`. Example presence alone does not establish requiredness.
- Documented access/validation notes (selected prose/table rows, no inferred schema):

  > Fetches the authenticated artisan's trade profile, category lock, 30-day trial status, rating, and completed jobs count.

- Request body: none documented.

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **200 OK** — 200 - Success; `Renta.postman_collection.json:12069`. Saved original request: `GET {{apiUrl}}/service-provider/profile`.
  Outcome: `{"success":true,"message":"Service provider profile loaded successfully"}`.
  Response structure: `{"success":"boolean","message":"string","data":{"id":"string","user_id":"string","business_name":"string","category":"string","sub_categories":["string"],"years_of_experience":"integer","certifications":["string"],"service_radius_km":"integer","trial_start_date":"string","trial_end_date":"string","trial_days_remaining":"integer","is_subscribed":"boolean","rating":"integer","completed_jobs_count":"integer","created_at":"string","updated_at":"string"}}`.
- **401 Unauthorized** — 401 - Unauthorized; `Renta.postman_collection.json:12114`. Saved original request: `GET {{apiUrl}}/service-provider/profile`.
  Outcome: `{"success":false,"error":"Invalid or expired access token"}`.
  Response structure: `{"success":"boolean","error":"string"}`.
- **404 Not Found** — 404 - Not found; `Renta.postman_collection.json:12159`. Saved original request: `GET {{apiUrl}}/service-provider/profile`.
  Outcome: `{"success":false,"error":"Service provider profile not found"}`.
  Response structure: `{"success":"boolean","error":"string"}`.

### R112 — Upsert Service Provider Profile (Set Category Lock)

- Folder/module: **JOB/SERVICE PROVIDERS/1. Service Provider Profile (Artisan)**. Source: `Renta.postman_collection.json:12206`; request: `Renta.postman_collection.json:12208`.
- Scope: **Excluded** from admin coverage. Consumer/owner/artisan workflow; no explicit admin operation or selected admin-support dependency.
- Request: **PUT** `{{apiUrl}}/service-provider/profile`.
- Path parameters: none explicit. URL variable definitions: `[]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[{"key":"Content-Type","value":"application/json"},{"key":"Authorization","value":"Bearer {{artisan_access_token}}"}]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `apiUrl`, `artisan_access_token`.
- Description/validation source: `Renta.postman_collection.json:12239`. Example presence alone does not establish requiredness.
- Documented access/validation notes (selected prose/table rows, no inferred schema):

  > Creates or updates an artisan trade profile. Note: Trade category cannot be changed once established (Category Lock rule).

- Body mode: `raw`; options: `{"raw":{"language":"json"}}`. Fields/examples below include optional commented fields and Postman templates; credentials/contact literals sanitized.

```text
{
    "business_name": "Apex Plumbing & Drainage Works",
    "category": "plumbing",
    "sub_categories": [
        "pipe fitting",
        "hsan"
    ],
    "years_of_experience": 6,
    "certifications": [
        "NABTEB Plumbing Craft Certificate"
    ],
    "service_radius_km": 25
}
```

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **200 OK** — 200 - Success; `Renta.postman_collection.json:12242`. Saved original request: `PUT {{apiUrl}}/service-provider/profile`.
  Outcome: `{"success":true,"message":"Service provider profile saved successfully"}`.
  Response structure: `{"success":"boolean","message":"string","data":{"id":"string","user_id":"string","business_name":"string","category":"string","sub_categories":["string"],"years_of_experience":"integer","certifications":["string"],"service_radius_km":"integer","trial_start_date":"string","trial_end_date":"string","trial_days_remaining":"integer","is_subscribed":"boolean","rating":"integer","completed_jobs_count":"integer","created_at":"string","updated_at":"string"}}`.
- **400 Bad Request** — 400 - Bad request; `Renta.postman_collection.json:12300`. Saved original request: `PUT {{apiUrl}}/service-provider/profile`.
  Outcome: `{"success":false,"error":"invalid or unsupported trade category"}`.
  Response structure: `{"success":"boolean","error":"string"}`.

### R113 — Claim 30-Day Free Trial (Artisan Opt-In)

- Folder/module: **JOB/SERVICE PROVIDERS/1. Service Provider Profile (Artisan)**. Source: `Renta.postman_collection.json:12360`; request: `Renta.postman_collection.json:12362`.
- Scope: **Excluded** from admin coverage. Consumer/owner/artisan workflow; no explicit admin operation or selected admin-support dependency.
- Request: **POST** `{{apiUrl}}/service-provider/trial/claim`.
- Path parameters: none explicit. URL variable definitions: `[]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[{"key":"Authorization","value":"Bearer {{artisan_access_token}}"}]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `apiUrl`, `artisan_access_token`.
- Description/validation source: `Renta.postman_collection.json:12381`. Example presence alone does not establish requiredness.
- Documented access/validation notes (selected prose/table rows, no inferred schema):

  > Claims the 30-day free trial on the artisan's service provider profile. Precondition: Artisan must be approved by an administrator first (approval_status == 'approved'). Sets trial_start_date to NOW() and trial_end_date to NOW() + 30 days.

- Request body: none documented.

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **200 OK** — 200 - Success; `Renta.postman_collection.json:12384`. Saved original request: `POST {{apiUrl}}/service-provider/trial/claim`.
  Outcome: `{"success":true,"message":"30-day free trial activated successfully"}`.
  Response structure: `{"success":"boolean","message":"string","data":{"trial_start_date":"string","trial_end_date":"string","trial_days_remaining":"integer","status":"string"}}`.
- **404 Not Found** — 404 - Not found; `Renta.postman_collection.json:12430`. Saved original request: `POST {{apiUrl}}/service-provider/trial/claim`.
  Outcome: `{"success":false,"error":"service provider profile not found"}`.
  Response structure: `{"success":"boolean","error":"string"}`.
- **409 Conflict** — 409 - conflict; `Renta.postman_collection.json:12476`. Saved original request: `POST {{apiUrl}}/service-provider/trial/claim`.
  Outcome: `{"success":false,"error":"you have already claimed your 30-day free trial"}`.
  Response structure: `{"success":"boolean","error":"string"}`.

### R114 — Create Job (Draft)

- Folder/module: **JOB/SERVICE PROVIDERS/2. Job Listings (Client / Poster)**. Source: `Renta.postman_collection.json:12529`; request: `Renta.postman_collection.json:12531`.
- Scope: **Excluded** from admin coverage. Consumer/owner/artisan workflow; no explicit admin operation or selected admin-support dependency.
- Request: **POST** `{{apiUrl}}/jobs`.
- Path parameters: none explicit. URL variable definitions: `[]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[{"key":"Content-Type","value":"application/json"},{"key":"Authorization","value":"Bearer {{access_token}}"}]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `access_token`, `apiUrl`.
- Description/validation source: `Renta.postman_collection.json:12561`. Example presence alone does not establish requiredness.
- Documented access/validation notes (selected prose/table rows, no inferred schema):

  > Creates a new repair/service job listing in DRAFT status. Set `publish_immediately: true` to publish directly to the marketplace.

- Body mode: `raw`; options: `{"raw":{"language":"json"}}`. Fields/examples below include optional commented fields and Postman templates; credentials/contact literals sanitized.

```text
{
    "title": "Repair leaking pipe behind kitchen sink",
    "description": "The main water supply pipe connected to the kitchen mixer tap has cracked and is causing water leakage onto the floor. Need a certified plumber with replacement PVC/copper joints.",
    "category": "plumbing",
    "service_type": "pipe_leak_repair",
    "budget_amount": 35000,
    "currency": "NGN",
    "budget_type": "fixed",
    "address": "Block 4, Flat 2, Admiralty Way, Lekki Phase 1",
    "state": "Lagos",
    "city": "Lagos",
    "lga": "Eti-Osa",
    "latitude": 6.4474,
    "longitude": 3.4723,
    "attachments": [
        "https://res.cloudinary.com/renta/image/upload/v1/jobs/leaking_pipe_1.jpg",
        "https://res.cloudinary.com/renta/image/upload/v1/jobs/kitchen_sink_damage.jpg"
    ],
    "preferred_start_date": "2026-09-26T09:00:00Z",
    "preferred_completion_date": "2026-09-26T14:00:00Z",
    "application_deadline": "2026-09-25T20:00:00Z",
    "publish_immediately": false // this flag is used to publish or create a draft.
}
```

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **201 Created** — 200 - Success; `Renta.postman_collection.json:12564`. Saved original request: `POST {{apiUrl}}/jobs`.
  Outcome: `{"success":true,"message":"Job listing created successfully"}`.
  Response structure: `{"success":"boolean","message":"string","data":{"id":"string","owner_id":"string","title":"string","description":"string","category":"string","service_type":"string","budget_amount":"integer","currency":"string","budget_type":"string","status":"string","address":"string","state":"string","city":"string","lga":"string","latitude":"number","longitude":"number","attachments":["string"],"preferred_start_date":"string","preferred_completion_date":"string","application_deadline":"string","created_at":"string","updated_at":"string","application_count":"integer"}}`.

### R115 — Create Job (Publish Immediately)

- Folder/module: **JOB/SERVICE PROVIDERS/2. Job Listings (Client / Poster)**. Source: `Renta.postman_collection.json:12623`; request: `Renta.postman_collection.json:12625`.
- Scope: **Excluded** from admin coverage. Consumer/owner/artisan workflow; no explicit admin operation or selected admin-support dependency.
- Request: **POST** `{{apiUrl}}/jobs`.
- Path parameters: none explicit. URL variable definitions: `[]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[{"key":"Content-Type","value":"application/json"},{"key":"Authorization","value":"Bearer {{access_token}}"}]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `access_token`, `apiUrl`.
- Description/validation source: `Renta.postman_collection.json:12655`. Example presence alone does not establish requiredness.
- Body mode: `raw`; options: `{"raw":{"language":"json"}}`. Fields/examples below include optional commented fields and Postman templates; credentials/contact literals sanitized.

```text
{
    "title": "Urgent AC Installation & Gas Refill",
    "description": "Need an HVAC technician to install a 1.5HP Panasonic split AC and recharge R410A refrigerant gas.",
    "category": "hvac",
    "service_type": "ac_installation",
    "budget_amount": 45000,
    "currency": "NGN",
    "budget_type": "negotiable",
    "address": "Plot 12, Wuse 2, Cadastral Zone",
    "state": "Abuja",
    "city": "Abuja",
    "lga": "Municipal",
    "latitude": 9.0765,
    "longitude": 7.4818,
    "attachments": [
        "https://res.cloudinary.com/renta/image/upload/v1/jobs/ac_wall_bracket.jpg"
    ],
    "publish_immediately": true
}
```

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **201 Created** — 200 - SUCCESS; `Renta.postman_collection.json:12658`. Saved original request: `POST {{apiUrl}}/jobs`.
  Outcome: `{"success":true,"message":"Job listing created successfully"}`.
  Response structure: `{"success":"boolean","message":"string","data":{"id":"string","owner_id":"string","title":"string","description":"string","category":"string","service_type":"string","budget_amount":"integer","currency":"string","budget_type":"string","status":"string","address":"string","state":"string","city":"string","lga":"string","latitude":"number","longitude":"number","attachments":["string"],"published_at":"string","created_at":"string","updated_at":"string","application_count":"integer"}}`.

### R116 — List Jobs (Browse Public Feed & Filters)

- Folder/module: **JOB/SERVICE PROVIDERS/2. Job Listings (Client / Poster)**. Source: `Renta.postman_collection.json:12717`; request: `Renta.postman_collection.json:12719`.
- Scope: **Shared supporting**; normalized group `GET /jobs`; status **Missing**. All aliases: R116.
- Request: **GET** `{{apiUrl}}/jobs`.
- Path parameters: none explicit. URL variable definitions: `[]`.
- Query parameters (including disabled documented examples): `[{"key":"category","value":"plumbing","description":"Trade category (plumbing, electrical, carpentry, painting, etc.)","disabled":true},{"key":"service_type","value":"pipe","description":"Sub-specialty keyword match","disabled":true},{"key":"status","value":"published","description":"Filter by status: published, in_progress, completed, etc. Defaults to published for public feed.","disabled":true},{"key":"state","value":"Lagos","description":"Nigerian State","disabled":true},{"key":"city","value":"Lagos","description":"City","disabled":true},{"key":"lga","value":"Eti-Osa","description":"Local Government Area","disabled":true},{"key":"min_budget","value":"10000","description":"Minimum budget amount in Naira","disabled":true},{"key":"max_budget","value":"80000","description":"Maximum budget amount in Naira","disabled":true},{"key":"search","value":"sink","description":"Full-text search keyword in title, description, or address","disabled":true},{"key":"lat","value":"6.4474","description":"Client latitude for geospatial proximity query","disabled":true},{"key":"lng","value":"3.4723","description":"Client longitude for geospatial proximity query","disabled":true},{"key":"radius_km","value":"15","description":"Radius in kilometers (Haversine formula bounding box)","disabled":true},{"key":"page","value":"1","description":"Pagination page number","disabled":true},{"key":"limit","value":"10","description":"Pagination page size (max 100)","disabled":true}]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `apiUrl`.
- Description/validation source: `Renta.postman_collection.json:12817`. Example presence alone does not establish requiredness.
- Documented access/validation notes (selected prose/table rows, no inferred schema):

  > Public marketplace feed with multi-criteria filtering, keyword search, pagination, and geospatial Haversine radius calculation.

- Request body: none documented.

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **200 OK** — 200 - Success; `Renta.postman_collection.json:12820`. Saved original request: `GET {{apiUrl}}/jobs`.
  Outcome: `{"success":true,"message":"Jobs retrieved successfully"}`.
  Response structure: `{"success":"boolean","message":"string","data":{"jobs":[{"id":"string","owner_id":"string","title":"string","description":"string","category":"string","service_type":"string","budget_amount":"integer","currency":"string","budget_type":"string","status":"string","address":"string","state":"string","city":"string","lga":"string","latitude":"number","longitude":"number","attachments":["string"],"published_at":"string","created_at":"string","updated_at":"string","owner_name":"string","application_count":"integer"}],"total_count":"integer","page":"integer","limit":"integer","total_pages":"integer"}}`.

### R117 — Get Job Details

- Folder/module: **JOB/SERVICE PROVIDERS/2. Job Listings (Client / Poster)**. Source: `Renta.postman_collection.json:12947`; request: `Renta.postman_collection.json:12949`.
- Scope: **Shared supporting**; normalized group `GET /jobs/:id`; status **Missing**. All aliases: R117.
- Request: **GET** `{{apiUrl}}/jobs/:id`.
- Path parameters: `:id`. URL variable definitions: `[{"key":"id","value":"{{job_id}}"}]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `apiUrl`, `job_id`.
- Description/validation source: `Renta.postman_collection.json:12968`. Example presence alone does not establish requiredness.
- Documented access/validation notes (selected prose/table rows, no inferred schema):

  > Retrieves comprehensive details of a job, including applicant count, owner name, assigned artisan, and current status.
  > Public / Unsubscribed Teaser View: Returns title, description, category, budget amount, currency, attachments, state, and city. Masks exact street address ('🔒 Subscribe to view exact street address'), sets coordinates to null, hides owner identity, and sets 'is_redacted: true' with 'redaction_reason: active_subscription_or_trial_required'.

- Request body: none documented.

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **200 OK** — 200 - success; `Renta.postman_collection.json:12971`. Saved original request: `GET {{apiUrl}}/jobs/:id`.
  Outcome: `{"success":true,"message":"Job retrieved successfully"}`.
  Response structure: `{"success":"boolean","message":"string","data":{"id":"string","owner_id":"string","title":"string","description":"string","category":"string","service_type":"string","budget_amount":"integer","currency":"string","budget_type":"string","status":"string","address":"string","state":"string","city":"string","lga":"string","latitude":"number","longitude":"number","attachments":["string"],"published_at":"string","created_at":"string","updated_at":"string","owner_name":"string","application_count":"integer"}}`.
- **200 OK** — 200 - Success (REDACTED DETAIL); `Renta.postman_collection.json:13017`. Saved original request: `GET {{apiUrl}}/jobs/:id`.
  Outcome: `{"success":true,"message":"Job retrieved successfully"}`.
  Response structure: `{"success":"boolean","message":"string","data":{"id":"string","owner_id":"string","title":"string","description":"string","category":"string","service_type":"string","budget_amount":"integer","currency":"string","budget_type":"string","status":"string","address":"string","state":"string","city":"string","lga":"string","attachments":["string"],"published_at":"string","created_at":"string","updated_at":"string","owner_name":"string","application_count":"integer","is_redacted":"boolean","redaction_reason":"string"}}`.
- **401 Unauthorized** — 401 - unauthorized; `Renta.postman_collection.json:13063`. Saved original request: `GET {{apiUrl}}/jobs/:id`.
  Outcome: `{"success":false,"error":"Missing or invalid authorization token"}`.
  Response structure: `{"success":"boolean","error":"string"}`.

### R118 — Update Job (Owner Only)

- Folder/module: **JOB/SERVICE PROVIDERS/2. Job Listings (Client / Poster)**. Source: `Renta.postman_collection.json:13111`; request: `Renta.postman_collection.json:13113`.
- Scope: **Excluded** from admin coverage. Consumer/owner/artisan workflow; no explicit admin operation or selected admin-support dependency.
- Request: **PATCH** `{{apiUrl}}/jobs/:id`.
- Path parameters: `:id`. URL variable definitions: `[{"key":"id","value":"{{job_id}}"}]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[{"key":"Content-Type","value":"application/json"},{"key":"Authorization","value":"Bearer {{access_token}}"}]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `access_token`, `apiUrl`, `job_id`.
- Description/validation source: `Renta.postman_collection.json:13150`. Example presence alone does not establish requiredness.
- Documented access/validation notes (selected prose/table rows, no inferred schema):

  > Updates job listing details. Only permitted while job is in DRAFT or PUBLISHED status.

- Body mode: `raw`; options: `{"raw":{"language":"json"}}`. Fields/examples below include optional commented fields and Postman templates; credentials/contact literals sanitized.

```text
{
    "title": "Repair burst kitchen sink pipe & inspect bathroom drain",
    "budget_amount": 40000,
    "budget_type": "fixed",
    "description": "Updated scope: water supply pipe burst under sink, plus slow drain in main bathroom."
}
```

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **200 OK** — 200 - success; `Renta.postman_collection.json:13153`. Saved original request: `PATCH {{apiUrl}}/jobs/:id`.
  Outcome: `{"success":true,"message":"Job listing updated successfully"}`.
  Response structure: `{"success":"boolean","message":"string","data":{"id":"string","owner_id":"string","title":"string","description":"string","category":"string","service_type":"string","budget_amount":"integer","currency":"string","budget_type":"string","status":"string","address":"string","state":"string","city":"string","lga":"string","latitude":"number","longitude":"number","attachments":["string"],"published_at":"string","created_at":"string","updated_at":"string","owner_name":"string","application_count":"integer"}}`.
- **403 Forbidden** — 403 - forbidden; `Renta.postman_collection.json:13217`. Saved original request: `PATCH {{apiUrl}}/jobs/:id`.
  Outcome: `{"success":false,"error":"unauthorized: you do not have permission to perform this action"}`.
  Response structure: `{"success":"boolean","error":"string"}`.

### R119 — List My Posted Jobs

- Folder/module: **JOB/SERVICE PROVIDERS/2. Job Listings (Client / Poster)**. Source: `Renta.postman_collection.json:13283`; request: `Renta.postman_collection.json:13285`.
- Scope: **Excluded** from admin coverage. Consumer/owner/artisan workflow; no explicit admin operation or selected admin-support dependency.
- Request: **GET** `{{apiUrl}}/user/jobs`.
- Path parameters: none explicit. URL variable definitions: `[]`.
- Query parameters (including disabled documented examples): `[{"key":"status","value":"published","description":"draft, published","disabled":true},{"key":"category","value":"plumbing","disabled":true},{"key":"page","value":"1","disabled":true},{"key":"limit","value":"10","disabled":true}]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[{"key":"Authorization","value":"Bearer {{access_token}}"}]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `access_token`, `apiUrl`.
- Description/validation source: `Renta.postman_collection.json:13326`. Example presence alone does not establish requiredness.
- Documented access/validation notes (selected prose/table rows, no inferred schema):

  > Lists all jobs created by the authenticated user across all statuses (draft, published, in_progress, completed, cancelled).

- Request body: none documented.

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **200 OK** — 200 - OK; `Renta.postman_collection.json:13329`. Saved original request: `GET {{apiUrl}}/user/jobs`.
  Outcome: `{"success":true,"message":"Your posted jobs retrieved successfully"}`.
  Response structure: `{"success":"boolean","message":"string","data":{"jobs":[{"id":"string","owner_id":"string","title":"string","description":"string","category":"string","service_type":"string","budget_amount":"integer","currency":"string","budget_type":"string","status":"string","address":"string","state":"string","city":"string","lga":"string","latitude":"number","longitude":"number","attachments":["string"],"published_at":"string","created_at":"string","updated_at":"string","owner_name":"string","application_count":"integer"},{"id":"string","owner_id":"string","title":"string","description":"string","category":"string","service_type":"string","budget_amount":"integer","currency":"string","budget_type":"string","status":"string","address":"string","state":"string","city":"string","lga":"string","latitude":"number","longitude":"number","attachments":["string"],"preferred_start_date":"string","preferred_completion_date":"string","application_deadline":"string","created_at":"string","updated_at":"string","owner_name":"string","application_count":"integer"}],"total_count":"integer","page":"integer","limit":"integer","total_pages":"integer"}}`.

### R120 — Delete Draft Job (Owner or Admin Only)

- Folder/module: **JOB/SERVICE PROVIDERS/2. Job Listings (Client / Poster)**. Source: `Renta.postman_collection.json:13398`; request: `Renta.postman_collection.json:13400`.
- Scope: **Shared supporting**; normalized group `DELETE /jobs/:id`; status **Missing**. All aliases: R120.
- Request: **DELETE** `{{apiUrl}}/jobs/:id`.
- Path parameters: `:id`. URL variable definitions: `[{"key":"id","value":"{{job_id}}"}]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[{"key":"Authorization","value":"Bearer {{access_token}}"}]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `access_token`, `apiUrl`, `job_id`.
- Description/validation source: `Renta.postman_collection.json:13424`. Example presence alone does not establish requiredness.
- Documented access/validation notes (selected prose/table rows, no inferred schema):

  > Permanently deletes a job listing. Only draft jobs can be deleted; published or active jobs must be cancelled instead.

- Request body: none documented.

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **403 Forbidden** — 403 - Unauthorized; `Renta.postman_collection.json:13427`. Saved original request: `DELETE {{apiUrl}}/jobs/:id`.
  Outcome: `{"success":false,"error":"unauthorized: you do not have permission to perform this action"}`.
  Response structure: `{"success":"boolean","error":"string"}`.

### R121 — Publish Job

- Folder/module: **JOB/SERVICE PROVIDERS/3. Job Lifecycle Actions**. Source: `Renta.postman_collection.json:13485`; request: `Renta.postman_collection.json:13487`.
- Scope: **Excluded** from admin coverage. Consumer/owner/artisan workflow; no explicit admin operation or selected admin-support dependency.
- Request: **POST** `{{apiUrl}}/jobs/:id/publish`.
- Path parameters: `:id`. URL variable definitions: `[{"key":"id","value":"{{job_id}}"}]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[{"key":"Authorization","value":"Bearer {{access_token}}"}]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `access_token`, `apiUrl`, `job_id`.
- Description/validation source: `Renta.postman_collection.json:13512`. Example presence alone does not establish requiredness.
- Documented access/validation notes (selected prose/table rows, no inferred schema):

  > Transitions a job from DRAFT to PUBLISHED. Triggers background worker notifications to matching service providers.

- Request body: none documented.

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **404 Not Found** — 404 - Not found; `Renta.postman_collection.json:13515`. Saved original request: `POST {{apiUrl}}/jobs/:id/publish`.
  Outcome: `{"success":false,"error":"job not found"}`.
  Response structure: `{"success":"boolean","error":"string"}`.
- **403 Forbidden** — 403 - forbidden; `Renta.postman_collection.json:13567`. Saved original request: `POST {{apiUrl}}/jobs/:id/publish`.
  Outcome: `{"success":false,"error":"unauthorized: you do not have permission to perform this action"}`.
  Response structure: `{"success":"boolean","error":"string"}`.
- **409 Conflict** — 409 - conflict; `Renta.postman_collection.json:13619`. Saved original request: `POST {{apiUrl}}/jobs/:id/publish`.
  Outcome: `{"success":false,"error":"invalid job status transition: cannot publish job from status 'published'"}`.
  Response structure: `{"success":"boolean","error":"string"}`.

### R122 — Close Applications (Owner or Admin)

- Folder/module: **JOB/SERVICE PROVIDERS/3. Job Lifecycle Actions**. Source: `Renta.postman_collection.json:13673`; request: `Renta.postman_collection.json:13675`.
- Scope: **Shared supporting**; normalized group `POST /jobs/:id/close-applications`; status **Missing**. All aliases: R122.
- Request: **POST** `{{apiUrl}}/jobs/:id/close-applications`.
- Path parameters: `:id`. URL variable definitions: `[{"key":"id","value":"{{job_id}}"}]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[{"key":"Authorization","value":"Bearer {{access_token}}"}]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `access_token`, `apiUrl`, `job_id`.
- Description/validation source: `Renta.postman_collection.json:13700`. Example presence alone does not establish requiredness.
- Documented access/validation notes (selected prose/table rows, no inferred schema):

  > Owner stops accepting new proposals while reviewing existing applications. Status transitions to `applications_closed`.

- Request body: none documented.

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **403 Forbidden** — 403 - unauthorized; `Renta.postman_collection.json:13703`. Saved original request: `POST {{apiUrl}}/jobs/:id/close-applications`.
  Outcome: `{"success":false,"error":"unauthorized: you do not have permission to perform this action"}`.
  Response structure: `{"success":"boolean","error":"string"}`.

### R123 — Start Job (Commence Work)

- Folder/module: **JOB/SERVICE PROVIDERS/3. Job Lifecycle Actions**. Source: `Renta.postman_collection.json:13757`; request: `Renta.postman_collection.json:13759`.
- Scope: **Excluded** from admin coverage. Consumer/owner/artisan workflow; no explicit admin operation or selected admin-support dependency.
- Request: **POST** `{{apiUrl}}/jobs/:id/start`.
- Path parameters: `:id`. URL variable definitions: `[{"key":"id","value":"{{job_id}}"}]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[{"key":"Authorization","value":"Bearer {{access_token}}"}]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `access_token`, `apiUrl`, `job_id`.
- Description/validation source: `Renta.postman_collection.json:13784`. Example presence alone does not establish requiredness.
- Documented access/validation notes (selected prose/table rows, no inferred schema):

  > Owner or assigned provider marks work as officially started. Transitions job status to `in_progress`.

- Request body: none documented.

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **403 Forbidden** — 403 - unauthorized; `Renta.postman_collection.json:13787`. Saved original request: `POST {{apiUrl}}/jobs/:id/start`.
  Outcome: `{"success":false,"error":"unauthorized: you do not have permission to perform this action"}`.
  Response structure: `{"success":"boolean","error":"string"}`.

### R124 — Complete Job

- Folder/module: **JOB/SERVICE PROVIDERS/3. Job Lifecycle Actions**. Source: `Renta.postman_collection.json:13841`; request: `Renta.postman_collection.json:13843`.
- Scope: **Excluded** from admin coverage. Consumer/owner/artisan workflow; no explicit admin operation or selected admin-support dependency.
- Request: **POST** `{{apiUrl}}/jobs/:id/complete`.
- Path parameters: `:id`. URL variable definitions: `[{"key":"id","value":"{{job_id}}"}]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[{"key":"Content-Type","value":"application/json"},{"key":"Authorization","value":"Bearer {{access_token}}"}]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `access_token`, `apiUrl`, `job_id`.
- Description/validation source: `Renta.postman_collection.json:13881`. Example presence alone does not establish requiredness.
- Body mode: `raw`; options: `{"raw":{"language":"text"}}`. Fields/examples below include optional commented fields and Postman templates; credentials/contact literals sanitized.

```text
{
  "notes": "Replaced burst 3/4 inch PPR pipe, installed brass shutoff valve, and tested water pressure for 30 minutes with zero leaks."
}
```

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **403 Forbidden** — 403 - forbidden; `Renta.postman_collection.json:13884`. Saved original request: `POST {{apiUrl}}/jobs/:id/complete`.
  Outcome: `{"success":false,"error":"unauthorized: you do not have permission to perform this action"}`.
  Response structure: `{"success":"boolean","error":"string"}`.

### R125 — Cancel Job (Owner or Admin)

- Folder/module: **JOB/SERVICE PROVIDERS/3. Job Lifecycle Actions**. Source: `Renta.postman_collection.json:13951`; request: `Renta.postman_collection.json:13953`.
- Scope: **Shared supporting**; normalized group `POST /jobs/:id/cancel`; status **Missing**. All aliases: R125.
- Request: **POST** `{{apiUrl}}/jobs/:id/cancel`.
- Path parameters: `:id`. URL variable definitions: `[{"key":"id","value":"{{job_id}}"}]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[{"key":"Content-Type","value":"application/json"},{"key":"Authorization","value":"Bearer {{access_token}}"}]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `access_token`, `apiUrl`, `job_id`.
- Description/validation source: `Renta.postman_collection.json:13991`. Example presence alone does not establish requiredness.
- Documented access/validation notes (selected prose/table rows, no inferred schema):

  > Cancels a job with a mandatory cancellation reason. Permitted from draft, published, applications_closed, or in_progress states.

- Body mode: `raw`; options: `{"raw":{"language":"text"}}`. Fields/examples below include optional commented fields and Postman templates; credentials/contact literals sanitized.

```text
{
  "reason": "Plumber resolved the issue independently through estate facility management before artisan arrival."
}
```

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **403 Forbidden** — 403 - unauthorized; `Renta.postman_collection.json:13994`. Saved original request: `POST {{apiUrl}}/jobs/:id/cancel`.
  Outcome: `{"success":false,"error":"unauthorized: you do not have permission to perform this action"}`.
  Response structure: `{"success":"boolean","error":"string"}`.

### R126 — Get Job Audit Events History

- Folder/module: **JOB/SERVICE PROVIDERS/3. Job Lifecycle Actions**. Source: `Renta.postman_collection.json:14061`; request: `Renta.postman_collection.json:14063`.
- Scope: **Shared supporting**; normalized group `GET /jobs/:id/events`; status **Needs backend clarification**. All aliases: R126.
- Request: **GET** `{{apiUrl}}/jobs/:id/events`.
- Path parameters: `:id`. URL variable definitions: `[{"key":"id","value":"{{job_id}}"}]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[{"key":"Authorization","value":"Bearer {{access_token}}"}]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `access_token`, `apiUrl`, `job_id`.
- Description/validation source: `Renta.postman_collection.json:14088`. Example presence alone does not establish requiredness.
- Documented access/validation notes (selected prose/table rows, no inferred schema):

  > Retrieves the immutable audit event history for a job (creation, edits, publication, proposals received, acceptance, completion, cancellation).

- Request body: none documented.

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **200 OK** — 200 - success; `Renta.postman_collection.json:14091`. Saved original request: `GET {{apiUrl}}/jobs/:id/events`.
  Outcome: `{"success":true,"message":"Job events retrieved successfully"}`.
  Response structure: `{"success":"boolean","message":"string","data":[{"id":"string","job_id":"string","actor_id":"string","actor_name":"string","event_type":"string","from_status":"string","to_status":"string","metadata":{},"created_at":"string"},{"id":"string","job_id":"string","actor_id":"string","actor_name":"string","event_type":"string","to_status":"string","metadata":{"title":"string","budget":"integer","category":"string"},"created_at":"string"},{"id":"string","job_id":"string","actor_id":"string","actor_name":"string","event_type":"string","metadata":{},"created_at":"string"}]}`.
- **403 Forbidden** — 403 - unauthorized; `Renta.postman_collection.json:14143`. Saved original request: `GET {{apiUrl}}/jobs/:id/events`.
  Outcome: `{"success":false,"error":"unauthorized: you do not have permission to perform this action"}`.
  Response structure: `{"success":"boolean","error":"string"}`.

### R127 — Apply To Job (Artisan Proposal)

- Folder/module: **JOB/SERVICE PROVIDERS/4. Job Applications & Proposals**. Source: `Renta.postman_collection.json:14202`; request: `Renta.postman_collection.json:14204`.
- Scope: **Excluded** from admin coverage. Consumer/owner/artisan workflow; no explicit admin operation or selected admin-support dependency.
- Request: **POST** `{{apiUrl}}/jobs/:id/applications`.
- Path parameters: `:id`. URL variable definitions: `[{"key":"id","value":"{{job_id}}"}]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[{"key":"Content-Type","value":"application/json"},{"key":"Authorization","value":"Bearer {{artisan_access_token}}"}]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `apiUrl`, `artisan_access_token`, `job_id`.
- Description/validation source: `Renta.postman_collection.json:14242`. Example presence alone does not establish requiredness.
- Documented access/validation notes (selected prose/table rows, no inferred schema):

  > Artisan submits proposal. Enforces: (1) cannot apply to own job, (2) database UNIQUE constraint preventing duplicate bids, (3) trade category matching.

- Body mode: `raw`; options: `{"raw":{"language":"json"}}`. Fields/examples below include optional commented fields and Postman templates; credentials/contact literals sanitized.

```text
{
    "proposed_amount": 30000,
    "currency": "NGN",
    "estimated_duration_days": 1,
    "message": "Hello! I am a certified plumber based in Lekki Phase 1 with 6 years experience. I have genuine PPR fittings and heat fusion machines in my van and can arrive in 20 minutes."
}
```

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **201 Created** — 200 - Success; `Renta.postman_collection.json:14245`. Saved original request: `POST {{apiUrl}}/jobs/:id/applications`.
  Outcome: `{"success":true,"message":"Job application submitted successfully"}`.
  Response structure: `{"success":"boolean","message":"string","data":{"id":"string","job_id":"string","applicant_id":"string","proposed_amount":"integer","currency":"string","estimated_duration_days":"integer","message":"string","status":"string","applied_at":"string","created_at":"string","updated_at":"string","applicant_name":"string","applicant_phone":"string","applicant_avatar":"string","applicant_rating":"integer"}}`.
- **409 Conflict** — 409 - duplicate; `Renta.postman_collection.json:14310`. Saved original request: `POST {{apiUrl}}/jobs/:id/applications`.
  Outcome: `{"success":false,"error":"duplicate application: user has already applied for this job"}`.
  Response structure: `{"success":"boolean","error":"string"}`.
- **409 Conflict** — 409 - cant apply to own job; `Renta.postman_collection.json:14375`. Saved original request: `POST {{apiUrl}}/jobs/:id/applications`.
  Outcome: `{"success":false,"error":"you cannot apply to your own job listing"}`.
  Response structure: `{"success":"boolean","error":"string"}`.
- **403 Forbidden** — 403 - verification required; `Renta.postman_collection.json:14440`. Saved original request: `POST {{apiUrl}}/jobs/:id/applications`.
  Outcome: `{"success":false,"error":"Account verification required: please verify your email address or phone number to access this feature"}`.
  Response structure: `{"success":"boolean","error":"string"}`.

### R128 — List Applications For Job (Owner Only)

- Folder/module: **JOB/SERVICE PROVIDERS/4. Job Applications & Proposals**. Source: `Renta.postman_collection.json:14507`; request: `Renta.postman_collection.json:14509`.
- Scope: **Excluded** from admin coverage. Consumer/owner/artisan workflow; no explicit admin operation or selected admin-support dependency.
- Request: **GET** `{{apiUrl}}/jobs/:id/applications`.
- Path parameters: `:id`. URL variable definitions: `[{"key":"id","value":"{{job_id}}"}]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[{"key":"Authorization","value":"Bearer {{access_token}}"}]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `access_token`, `apiUrl`, `job_id`.
- Description/validation source: `Renta.postman_collection.json:14534`. Example presence alone does not establish requiredness.
- Documented access/validation notes (selected prose/table rows, no inferred schema):

  > Owner views all submitted proposals for their job, enriched with artisan ratings, business name, and proposed fee.

- Request body: none documented.

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **403 Forbidden** — 403 - unauthorized; `Renta.postman_collection.json:14537`. Saved original request: `GET {{apiUrl}}/jobs/:id/applications`.
  Outcome: `{"success":false,"error":"unauthorized: you do not have permission to perform this action"}`.
  Response structure: `{"success":"boolean","error":"string"}`.

### R129 — Get Specific Application Details

- Folder/module: **JOB/SERVICE PROVIDERS/4. Job Applications & Proposals**. Source: `Renta.postman_collection.json:14591`; request: `Renta.postman_collection.json:14593`.
- Scope: **Excluded** from admin coverage. Consumer/owner/artisan workflow; no explicit admin operation or selected admin-support dependency.
- Request: **GET** `{{apiUrl}}/jobs/:id/applications/:appId`.
- Path parameters: `:id`, `:appId`. URL variable definitions: `[{"key":"id","value":"{{job_id}}"},{"key":"appId","value":"{{application_id}}"}]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[{"key":"Authorization","value":"Bearer {{access_token}}"}]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `access_token`, `apiUrl`, `application_id`, `job_id`.
- Description/validation source: `Renta.postman_collection.json:14623`. Example presence alone does not establish requiredness.
- Documented access/validation notes (selected prose/table rows, no inferred schema):

  > Retrieves single application proposal details. Accessible only by the job owner or the applicant.

- Request body: none documented.

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **200 OK** — 200 - Success; `Renta.postman_collection.json:14626`. Saved original request: `GET {{apiUrl}}/jobs/:id/applications/:appId`.
  Outcome: `{"success":true,"message":"Application retrieved successfully"}`.
  Response structure: `{"success":"boolean","message":"string","data":{"id":"string","job_id":"string","applicant_id":"string","proposed_amount":"integer","currency":"string","estimated_duration_days":"integer","message":"string","status":"string","applied_at":"string","created_at":"string","updated_at":"string","applicant_name":"string","applicant_phone":"string","applicant_avatar":"string","applicant_rating":"integer"}}`.
- **404 Not Found** — 404 - not found; `Renta.postman_collection.json:14683`. Saved original request: `GET {{apiUrl}}/jobs/:id/applications/:appId`.
  Outcome: `{"success":false,"error":"job application not found"}`.
  Response structure: `{"success":"boolean","error":"string"}`.
- **200 OK** — 200 - Success (application withdraw status); `Renta.postman_collection.json:14740`. Saved original request: `GET {{apiUrl}}/jobs/:id/applications/:appId`.
  Outcome: `{"success":true,"message":"Application retrieved successfully"}`.
  Response structure: `{"success":"boolean","message":"string","data":{"id":"string","job_id":"string","applicant_id":"string","proposed_amount":"integer","currency":"string","estimated_duration_days":"integer","message":"string","status":"string","applied_at":"string","withdrawn_at":"string","created_at":"string","updated_at":"string","applicant_name":"string","applicant_phone":"string","applicant_avatar":"string","applicant_rating":"integer"}}`.

### R130 — List My Submitted Applications (Artisan)

- Folder/module: **JOB/SERVICE PROVIDERS/4. Job Applications & Proposals**. Source: `Renta.postman_collection.json:14799`; request: `Renta.postman_collection.json:14801`.
- Scope: **Excluded** from admin coverage. Consumer/owner/artisan workflow; no explicit admin operation or selected admin-support dependency.
- Request: **GET** `{{apiUrl}}/user/job-applications`.
- Path parameters: none explicit. URL variable definitions: `[]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[{"key":"Authorization","value":"Bearer {{artisan_access_token}}"}]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `apiUrl`, `artisan_access_token`.
- Description/validation source: `Renta.postman_collection.json:14819`. Example presence alone does not establish requiredness.
- Documented access/validation notes (selected prose/table rows, no inferred schema):

  > Lists all job applications submitted by the authenticated artisan across all jobs, with statuses (pending, accepted, rejected, withdrawn).

- Request body: none documented.

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **200 OK** — 200 - success; `Renta.postman_collection.json:14822`. Saved original request: `GET {{apiUrl}}/user/job-applications`.
  Outcome: `{"success":true,"message":"Your job applications retrieved successfully"}`.
  Response structure: `{"success":"boolean","message":"string","data":[{"id":"string","job_id":"string","applicant_id":"string","proposed_amount":"integer","currency":"string","estimated_duration_days":"integer","message":"string","status":"string","applied_at":"string","created_at":"string","updated_at":"string","applicant_name":"string","applicant_phone":"string","applicant_avatar":"string","applicant_rating":"integer"}]}`.

### R131 — Accept Application (Owner Selects Winning Artisan)

- Folder/module: **JOB/SERVICE PROVIDERS/4. Job Applications & Proposals**. Source: `Renta.postman_collection.json:14869`; request: `Renta.postman_collection.json:14871`.
- Scope: **Excluded** from admin coverage. Consumer/owner/artisan workflow; no explicit admin operation or selected admin-support dependency.
- Request: **POST** `{{apiUrl}}/jobs/:id/applications/:appId/accept`.
- Path parameters: `:id`, `:appId`. URL variable definitions: `[{"key":"id","value":"{{job_id}}"},{"key":"appId","value":"{{application_id}}"}]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[{"key":"Authorization","value":"Bearer {{access_token}}"}]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `access_token`, `apiUrl`, `application_id`, `job_id`.
- Description/validation source: `Renta.postman_collection.json:14902`. Example presence alone does not establish requiredness.
- Documented access/validation notes (selected prose/table rows, no inferred schema):

  > Critical atomic operation: Locks job via `SELECT FOR UPDATE`, assigns winning artisan, transitions job to `in_progress`, and automatically rejects all competing proposals.

- Request body: none documented.

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **403 Forbidden** — 403 - forbidden; `Renta.postman_collection.json:14905`. Saved original request: `POST {{apiUrl}}/jobs/:id/applications/:appId/accept`.
  Outcome: `{"success":false,"error":"unauthorized: you do not have permission to perform this action"}`.
  Response structure: `{"success":"boolean","error":"string"}`.
- **409 Conflict** — 409 - conflict; `Renta.postman_collection.json:14963`. Saved original request: `POST {{apiUrl}}/jobs/:id/applications/:appId/accept`.
  Outcome: `{"success":false,"error":"application has already been processed or withdrawn"}`.
  Response structure: `{"success":"boolean","error":"string"}`.

### R132 — Reject Application (Owner Rejects Proposal)

- Folder/module: **JOB/SERVICE PROVIDERS/4. Job Applications & Proposals**. Source: `Renta.postman_collection.json:15023`; request: `Renta.postman_collection.json:15025`.
- Scope: **Excluded** from admin coverage. Consumer/owner/artisan workflow; no explicit admin operation or selected admin-support dependency.
- Request: **POST** `{{apiUrl}}/jobs/:id/applications/:appId/reject`.
- Path parameters: `:id`, `:appId`. URL variable definitions: `[{"key":"id","value":"{{job_id}}"},{"key":"appId","value":"{{application_id}}"}]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[{"key":"Content-Type","value":"application/json"},{"key":"Authorization","value":"Bearer {{access_token}}"}]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `access_token`, `apiUrl`, `application_id`, `job_id`.
- Description/validation source: `Renta.postman_collection.json:15069`. Example presence alone does not establish requiredness.
- Documented access/validation notes (selected prose/table rows, no inferred schema):

  > Owner explicitly rejects a specific application.

- Body mode: `raw`; options: `{"raw":{"language":"json"}}`. Fields/examples below include optional commented fields and Postman templates; credentials/contact literals sanitized.

```text
{
    "reason": "Proposed quote is above our allocated budget."
}
```

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **403 Forbidden** — 403 - forbidden; `Renta.postman_collection.json:15072`. Saved original request: `POST {{apiUrl}}/jobs/:id/applications/:appId/reject`.
  Outcome: `{"success":false,"error":"unauthorized: you do not have permission to perform this action"}`.
  Response structure: `{"success":"boolean","error":"string"}`.
- **409 Conflict** — 409 - conflict; `Renta.postman_collection.json:15143`. Saved original request: `POST {{apiUrl}}/jobs/:id/applications/:appId/reject`.
  Outcome: `{"success":false,"error":"application has already been processed or withdrawn"}`.
  Response structure: `{"success":"boolean","error":"string"}`.

### R133 — Withdraw Application (Artisan Withdraws Proposal)

- Folder/module: **JOB/SERVICE PROVIDERS/4. Job Applications & Proposals**. Source: `Renta.postman_collection.json:15216`; request: `Renta.postman_collection.json:15218`.
- Scope: **Excluded** from admin coverage. Consumer/owner/artisan workflow; no explicit admin operation or selected admin-support dependency.
- Request: **POST** `{{apiUrl}}/jobs/:id/applications/:appId/withdraw`.
- Path parameters: `:id`, `:appId`. URL variable definitions: `[{"key":"id","value":"{{job_id}}"},{"key":"appId","value":"{{application_id}}"}]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[{"key":"Authorization","value":"Bearer {{artisan_access_token}}"}]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `apiUrl`, `application_id`, `artisan_access_token`, `job_id`.
- Description/validation source: `Renta.postman_collection.json:15249`. Example presence alone does not establish requiredness.
- Request body: none documented.

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **200 OK** — 200 - success; `Renta.postman_collection.json:15252`. Saved original request: `POST {{apiUrl}}/jobs/:id/applications/:appId/withdraw`.
  Outcome: `{"success":true,"message":"Application withdrawn successfully"}`.
  Response structure: `{"success":"boolean","message":"string","data":{"id":"string","job_id":"string","applicant_id":"string","proposed_amount":"integer","currency":"string","estimated_duration_days":"integer","message":"string","status":"string","applied_at":"string","withdrawn_at":"string","created_at":"string","updated_at":"string","applicant_name":"string","applicant_phone":"string","applicant_avatar":"string","applicant_rating":"integer"}}`.
- **500 Internal Server Error** — 500 - already withdrawn; `Renta.postman_collection.json:15310`. Saved original request: `POST {{apiUrl}}/jobs/:id/applications/:appId/withdraw`.
  Outcome: `{"success":false,"error":"application has already been withdrawn"}`.
  Response structure: `{"success":"boolean","error":"string"}`.
- **403 Forbidden** — 403 - forbidden; `Renta.postman_collection.json:15368`. Saved original request: `POST {{apiUrl}}/jobs/:id/applications/:appId/withdraw`.
  Outcome: `{"success":false,"error":"unauthorized: you do not have permission to perform this action"}`.
  Response structure: `{"success":"boolean","error":"string"}`.

### R134 — List Pending Service Provider Profiles

- Folder/module: **JOB/SERVICE PROVIDERS/5. Admin Review & Approvals (Job Plug)**. Source: `Renta.postman_collection.json:15433`; request: `Renta.postman_collection.json:15435`.
- Scope: **Admin-specific**; normalized group `GET /admin/service-providers/pending`; status **Service only**. All aliases: R134.
- Request: **GET** `{{apiUrl}}/admin/service-providers/pending?page=1&limit=20`.
- Path parameters: none explicit. URL variable definitions: `[]`.
- Query parameters (including disabled documented examples): `[{"key":"page","value":"1"},{"key":"limit","value":"20"}]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[{"key":"Authorization","value":"Bearer {{admin_access_token}}"}]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `admin_access_token`, `apiUrl`.
- Description/validation source: `Renta.postman_collection.json:15464`. Example presence alone does not establish requiredness.
- Documented access/validation notes (selected prose/table rows, no inferred schema):

  > Admin queues and audits all artisan / service provider profiles awaiting administrative approval.

- Request body: none documented.

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **403 Forbidden** — 403 - forbidden; `Renta.postman_collection.json:15467`. Saved original request: `GET {{apiUrl}}/admin/service-providers/pending?page=1&limit=20`.
  Outcome: `{"success":false,"error":"Forbidden: insufficient permissions"}`.
  Response structure: `{"success":"boolean","error":"string"}`.
- **200 OK** — 200 - Success; `Renta.postman_collection.json:15523`. Saved original request: `GET {{apiUrl}}/admin/service-providers/pending?page=1&limit=20`.
  Outcome: `{"success":true,"message":"Pending service provider profiles retrieved successfully"}`.
  Response structure: `{"success":"boolean","message":"string","data":{"limit":"integer","page":"integer","profiles":[{"id":"string","user_id":"string","business_name":"string","category":"string","sub_categories":["string"],"years_of_experience":"integer","certifications":["string"],"service_radius_km":"integer","approval_status":"string","has_claimed_trial":"boolean","trial_days_remaining":"integer","is_subscribed":"boolean","rating":"integer","completed_jobs_count":"integer","created_at":"string","updated_at":"string"}],"total_count":"integer"}}`.

### R135 — Review Service Provider Profile (Approve)

- Folder/module: **JOB/SERVICE PROVIDERS/5. Admin Review & Approvals (Job Plug)**. Source: `Renta.postman_collection.json:15581`; request: `Renta.postman_collection.json:15583`.
- Scope: **Admin-specific**; normalized group `POST /admin/service-providers/:id/review`; status **Service only**. All aliases: R135, R136.
- Request: **POST** `{{apiUrl}}/admin/service-providers/:id/review`.
- Path parameters: `:id`. URL variable definitions: `[{"key":"id","value":"{{artisan_user_id}}"}]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[{"key":"Content-Type","value":"application/json"},{"key":"Authorization","value":"Bearer {{admin_access_token}}"}]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `admin_access_token`, `apiUrl`, `artisan_user_id`.
- Description/validation source: `Renta.postman_collection.json:15622`. Example presence alone does not establish requiredness.
- Documented access/validation notes (selected prose/table rows, no inferred schema):

  > Admin approves an artisan profile, enabling them to claim their 30-day free trial and apply for marketplace jobs.

- Body mode: `raw`; options: `{"raw":{"language":"json"}}`. Fields/examples below include optional commented fields and Postman templates; credentials/contact literals sanitized.

```text
{
    "action": "approve"
}
```

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **200 OK** — 200 - SUCCESS; `Renta.postman_collection.json:15625`. Saved original request: `POST {{apiUrl}}/admin/service-providers/:id/review`.
  Outcome: `{"success":true,"message":"Service provider profile reviewed successfully"}`.
  Response structure: `{"success":"boolean","message":"string","data":{"id":"string","user_id":"string","business_name":"string","category":"string","sub_categories":["string"],"years_of_experience":"integer","certifications":["string"],"service_radius_km":"integer","approval_status":"string","approved_by":"string","approved_at":"string","has_claimed_trial":"boolean","trial_days_remaining":"integer","is_subscribed":"boolean","rating":"integer","completed_jobs_count":"integer","created_at":"string","updated_at":"string"}}`.
- **400 Bad Request** — 400 - Bad request; `Renta.postman_collection.json:15691`. Saved original request: `POST {{apiUrl}}/admin/service-providers/:id/review`.
  Outcome: `{"success":false,"error":"invalid review action: must be 'approve' or 'reject'"}`.
  Response structure: `{"success":"boolean","error":"string"}`.

### R136 — Review Service Provider Profile (Reject)

- Folder/module: **JOB/SERVICE PROVIDERS/5. Admin Review & Approvals (Job Plug)**. Source: `Renta.postman_collection.json:15759`; request: `Renta.postman_collection.json:15761`.
- Scope: **Admin-specific**; normalized group `POST /admin/service-providers/:id/review`; status **Service only**. All aliases: R135, R136.
- Request: **POST** `{{apiUrl}}/admin/service-providers/:id/review`.
- Path parameters: `:id`. URL variable definitions: `[{"key":"id","value":"{{artisan_user_id}}"}]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[{"key":"Content-Type","value":"application/json"},{"key":"Authorization","value":"Bearer {{admin_access_token}}"}]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `admin_access_token`, `apiUrl`, `artisan_user_id`.
- Description/validation source: `Renta.postman_collection.json:15800`. Example presence alone does not establish requiredness.
- Documented access/validation notes (selected prose/table rows, no inferred schema):

  > Admin rejects an artisan profile with a specified reason. The artisan is prevented from claiming the trial or bidding.

- Body mode: `raw`; options: `{"raw":{"language":"json"}}`. Fields/examples below include optional commented fields and Postman templates; credentials/contact literals sanitized.

```text
{
    "action": "reject",
    "reason": "Invalid vocational qualification certificate or unverified contact details."
}
```

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **200 OK** — 200 - success; `Renta.postman_collection.json:15803`. Saved original request: `POST {{apiUrl}}/admin/service-providers/:id/review`.
  Outcome: `{"success":true,"message":"Service provider profile reviewed successfully"}`.
  Response structure: `{"success":"boolean","message":"string","data":{"id":"string","user_id":"string","business_name":"string","category":"string","sub_categories":["string"],"years_of_experience":"integer","certifications":["string"],"service_radius_km":"integer","approval_status":"string","approved_by":"string","approved_at":"string","rejection_reason":"string","has_claimed_trial":"boolean","trial_days_remaining":"integer","is_subscribed":"boolean","rating":"integer","completed_jobs_count":"integer","created_at":"string","updated_at":"string"}}`.

### R137 — Get Profile

- Folder/module: **JOB/SERVICE PROVIDERS**. Source: `Renta.postman_collection.json:15873`; request: `Renta.postman_collection.json:15875`.
- Scope: **Excluded** from admin coverage. Consumer/owner/artisan workflow; no explicit admin operation or selected admin-support dependency.
- Request: **GET** `{{apiUrl}}/service-provider/profile`.
- Path parameters: none explicit. URL variable definitions: `[]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `apiUrl`.
- Request body: none documented.

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **404 Not Found** — 404 - Profile Not Found; `Renta.postman_collection.json:15890`. Saved original request: `GET {{apiUrl}}/service-provider/profile`.
  Outcome: `{"success":false,"error":"Service provider profile not found"}`.
  Response structure: `{"success":"boolean","error":"string"}`.

### R138 — Admin - Moderation Queue (List Reports)

- Folder/module: **REPORTING AND MODERATION/ADMIN**. Source: `Renta.postman_collection.json:15937`; request: `Renta.postman_collection.json:15939`.
- Scope: **Admin-specific**; normalized group `GET /admin/reports`; status **Service only**. All aliases: R138.
- Request: **GET** `{{apiUrl}}/admin/reports`.
- Path parameters: none explicit. URL variable definitions: `[]`.
- Query parameters (including disabled documented examples): `[{"key":"status","value":"pending","disabled":true},{"key":"priority","value":"urgent","disabled":true},{"key":"page","value":"1","disabled":true},{"key":"limit","value":"20","disabled":true}]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[{"key":"Authorization","value":"Bearer {{ADMIN_TOKEN}}"}]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `ADMIN_TOKEN`, `apiUrl`.
- Description/validation source: `Renta.postman_collection.json:15979`. Example presence alone does not establish requiredness.
- Request body: none documented.

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **403 Forbidden** — 403 - Forbidden; `Renta.postman_collection.json:15982`. Saved original request: `GET {{apiUrl}}/admin/reports`.
  Outcome: `{"success":false,"error":"Forbidden: insufficient permissions"}`.
  Response structure: `{"success":"boolean","error":"string"}`.
- **200 OK** — 200 - Success; `Renta.postman_collection.json:16049`. Saved original request: `GET {{apiUrl}}/admin/reports`.
  Outcome: `{"success":true,"message":"Moderation reports retrieved successfully"}`.
  Response structure: `{"success":"boolean","message":"string","data":{"reports":[{"id":"string","reporter_id":"string","reporter_snapshot":{"id":"string","role":"string","email":"string","full_name":"string","phone_number":"string","verification_status":"string"},"target_type":"string","target_id":"string","target_snapshot":{"id":"string","price":"integer","images":{"main":"string","gallery":["string"]},"status":"string","address":{"lga":"string","area":"string","city":"string","state":"string","street":"string","country":"string"},"currency":"string","owner_id":"string","listing_id":"string","listing_type":"string","property_description":"string"},"has_verified_interaction":"boolean","reason_category":"string","title":"string","description":"string","attachments":["string"],"status":"string","priority":"string","created_at":"string","updated_at":"string"},{"id":"string","reporter_id":"string","reporter_snapshot":{"id":"string","role":"string","email":"string","full_name":"string","phone_number":"string","verification_status":"string"},"target_type":"string","target_id":"string","target_snapshot":{"id":"string","role":"string","email":"string","status":"string","full_name":"string","created_at":"string","phone_number":"string","verification_status":"string"},"has_verified_interaction":"boolean","reason_category":"string","title":"string","description":"string","attachments":["<empty; item shape unspecified>"],"status":"string","priority":"string","created_at":"string","updated_at":"string"}],"page":"integer","limit":"integer","total_items":"integer","total_pages":"integer"}}`.

### R139 — Admin - Get Report 360 Detail

- Folder/module: **REPORTING AND MODERATION/ADMIN**. Source: `Renta.postman_collection.json:16118`; request: `Renta.postman_collection.json:16120`.
- Scope: **Admin-specific**; normalized group `GET /admin/reports/:id`; status **Service only**. All aliases: R139.
- Request: **GET** `{{apiUrl}}/admin/reports/{{REPORT_ID}}`.
- Path parameters: `{{REPORT_ID}}`. URL variable definitions: `[]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[{"key":"Authorization","value":"Bearer {{ADMIN_TOKEN}}"}]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `ADMIN_TOKEN`, `REPORT_ID`, `apiUrl`.
- Description/validation source: `Renta.postman_collection.json:16139`. Example presence alone does not establish requiredness.
- Request body: none documented.

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **200 OK** — 200 - success; `Renta.postman_collection.json:16142`. Saved original request: `GET {{apiUrl}}/admin/reports/{{REPORT_ID}}`.
  Outcome: `{"success":true,"message":"Report details retrieved successfully"}`.
  Response structure: `{"success":"boolean","message":"string","data":{"report":{"id":"string","reporter_id":"string","reporter_snapshot":{"id":"string","role":"string","email":"string","full_name":"string","phone_number":"string","verification_status":"string"},"target_type":"string","target_id":"string","target_snapshot":{"id":"string","price":"integer","images":{"main":"string","gallery":["string"]},"status":"string","address":{"lga":"string","area":"string","city":"string","state":"string","street":"string","country":"string"},"currency":"string","owner_id":"string","listing_id":"string","listing_type":"string","property_description":"string"},"has_verified_interaction":"boolean","reason_category":"string","title":"string","description":"string","attachments":["string"],"status":"string","priority":"string","created_at":"string","updated_at":"string"},"notes":["<empty; item shape unspecified>"]}}`.
- **403 Forbidden** — 403 - forbidden; `Renta.postman_collection.json:16188`. Saved original request: `GET {{apiUrl}}/admin/reports/{{REPORT_ID}}`.
  Outcome: `{"success":false,"error":"Forbidden: insufficient permissions"}`.
  Response structure: `{"success":"boolean","error":"string"}`.

### R140 — Admin - Add Investigation Note

- Folder/module: **REPORTING AND MODERATION/ADMIN**. Source: `Renta.postman_collection.json:16236`; request: `Renta.postman_collection.json:16238`.
- Scope: **Admin-specific**; normalized group `POST /admin/reports/:id/notes`; status **Service only**. All aliases: R140.
- Request: **POST** `{{apiUrl}}/admin/reports/{{REPORT_ID}}/notes`.
- Path parameters: `{{REPORT_ID}}`. URL variable definitions: `[]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[{"key":"Authorization","value":"Bearer {{ADMIN_TOKEN}}"},{"key":"Content-Type","value":"application/json"}]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `ADMIN_TOKEN`, `REPORT_ID`, `apiUrl`.
- Description/validation source: `Renta.postman_collection.json:16271`. Example presence alone does not establish requiredness.
- Body mode: `raw`; options: `{"raw":{"language":"json"}}`. Fields/examples below include optional commented fields and Postman templates; credentials/contact literals sanitized.

```text
{
    "note": "Reached out to agent via phone. Waiting for formal receipt submission."
}
```

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **201 Created** — 200 - success; `Renta.postman_collection.json:16274`. Saved original request: `POST {{apiUrl}}/admin/reports/{{REPORT_ID}}/notes`.
  Outcome: `{"success":true,"message":"Admin note added successfully"}`.
  Response structure: `{"success":"boolean","message":"string","data":{"id":"string","report_id":"string","admin_id":"string","admin_name":"string","note":"string","created_at":"string"}}`.
- **404 Not Found** — 404 - Not Found; `Renta.postman_collection.json:16334`. Saved original request: `POST {{apiUrl}}/admin/reports/{{REPORT_ID}}/notes`.
  Outcome: `{"success":false,"error":"Report not found"}`.
  Response structure: `{"success":"boolean","error":"string"}`.

### R141 — Admin - Resolve Report

- Folder/module: **REPORTING AND MODERATION/ADMIN**. Source: `Renta.postman_collection.json:16396`; request: `Renta.postman_collection.json:16398`.
- Scope: **Admin-specific**; normalized group `POST /admin/reports/:id/resolve`; status **Service only**. All aliases: R141.
- Request: **POST** `{{apiUrl}}/admin/reports/{{REPORT_ID}}/resolve`.
- Path parameters: `{{REPORT_ID}}`. URL variable definitions: `[]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[{"key":"Authorization","value":"Bearer {{ADMIN_TOKEN}}"},{"key":"Content-Type","value":"application/json"}]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `ADMIN_TOKEN`, `REPORT_ID`, `apiUrl`.
- Description/validation source: `Renta.postman_collection.json:16431`. Example presence alone does not establish requiredness.
- Documented access/validation notes (selected prose/table rows, no inferred schema):

  > Resolve/dismiss report, execute punitive action if confirmed, and write to `admin_audit_logs`.

- Body mode: `raw`; options: `{"raw":{"language":"json"}}`. Fields/examples below include optional commented fields and Postman templates; credentials/contact literals sanitized.

```text
{
    "status": "resolved",
    "action_taken": "user_suspended",
    "resolution_notes": "Verified extortion attempt. Agent suspended indefinitely."
}
```

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **200 OK** — 200 - success; `Renta.postman_collection.json:16434`. Saved original request: `POST {{apiUrl}}/admin/reports/{{REPORT_ID}}/resolve`.
  Outcome: `{"success":true,"message":"Report resolved successfully"}`.
  Response structure: `{"success":"boolean","message":"string"}`.
- **404 Not Found** — 404 - Not Found; `Renta.postman_collection.json:16494`. Saved original request: `POST {{apiUrl}}/admin/reports/{{REPORT_ID}}/resolve`.
  Outcome: `{"success":false,"error":"Report not found"}`.
  Response structure: `{"success":"boolean","error":"string"}`.

### R142 — Admin - Assign Report

- Folder/module: **REPORTING AND MODERATION/ADMIN**. Source: `Renta.postman_collection.json:16556`; request: `Renta.postman_collection.json:16558`.
- Scope: **Admin-specific**; normalized group `POST /admin/reports/:id/assign`; status **Service only**. All aliases: R142.
- Request: **POST** `{{apiUrl}}/admin/reports/{{REPORT_ID}}/assign`.
- Path parameters: `{{REPORT_ID}}`. URL variable definitions: `[]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[{"key":"Authorization","value":"Bearer {{ADMIN_TOKEN}}"},{"key":"Content-Type","value":"application/json"}]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `ADMIN_TOKEN`, `REPORT_ID`, `admin_id`, `apiUrl`.
- Body mode: `raw`; options: `{"raw":{"language":"json"}}`. Fields/examples below include optional commented fields and Postman templates; credentials/contact literals sanitized.

```text
{
    "admin_id": "{{admin_id}}"
}
```

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **200 OK** — 200 - SUCCESS; `Renta.postman_collection.json:16593`. Saved original request: `POST {{apiUrl}}/admin/reports/{{REPORT_ID}}/assign`.
  Outcome: `{"success":true,"message":"Report assigned successfully"}`.
  Response structure: `{"success":"boolean","message":"string"}`.
- **400 Bad Request** — 400 - USER CANNOT BE ASSIGNED; `Renta.postman_collection.json:16653`. Saved original request: `POST {{apiUrl}}/admin/reports/{{REPORT_ID}}/assign`.
  Outcome: `{"success":false,"error":"report can only be assigned to staff members (admin, moderator, or customer support)"}`.
  Response structure: `{"success":"boolean","error":"string"}`.

### R143 — User - Submit Property Report

- Folder/module: **REPORTING AND MODERATION**. Source: `Renta.postman_collection.json:16717`; request: `Renta.postman_collection.json:16719`.
- Scope: **Excluded** from admin coverage. Consumer/owner/artisan workflow; no explicit admin operation or selected admin-support dependency.
- Request: **POST** `{{apiUrl}}/reports`.
- Path parameters: none explicit. URL variable definitions: `[]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[{"key":"Authorization","value":"Bearer {{USER_TOKEN}}"},{"key":"Content-Type","value":"application/json"}]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `USER_TOKEN`, `apiUrl`, `target_property_id`.
- Body mode: `raw`; options: `{"raw":{"language":"json"}}`. Fields/examples below include optional commented fields and Postman templates; credentials/contact literals sanitized.

```text
{
    "target_type": "property", // `property`, `user`, `inspection`, `service_request`
    "target_id": "{{target_property_id}}",
    "reason_category": "fraudulent_pricing",
    "title": "Discrepancy in advertised rent",
    "description": "Agent asked for ₦4.5M instead of the ₦2.5M advertised on Renta.",
    "attachments": [
        "https://example.com/uploads/chat_proof.png"
    ] // optional but for review
}
```

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **401 Unauthorized** — 401 - unauthorized; `Renta.postman_collection.json:16751`. Saved original request: `POST {{apiUrl}}/reports`.
  Outcome: `{"success":false,"error":"Missing or invalid authorization token"}`.
  Response structure: `{"success":"boolean","error":"string"}`.
- **404 Not Found** — 404 - not found; `Renta.postman_collection.json:16808`. Saved original request: `POST {{apiUrl}}/reports`.
  Outcome: `{"success":false,"error":"The reported item was not found"}`.
  Response structure: `{"success":"boolean","error":"string"}`.
- **201 Created** — 200 - SUCCESS; `Renta.postman_collection.json:16865`. Saved original request: `POST {{apiUrl}}/reports`.
  Outcome: `{"success":true,"message":"Report submitted successfully"}`.
  Response structure: `{"success":"boolean","message":"string","data":{"id":"string","reporter_id":"string","reporter_snapshot":{"id":"string","full_name":"string","email":"string","phone_number":"string","role":"string","verification_status":"string"},"target_type":"string","target_id":"string","target_snapshot":{"id":"string","listing_id":"string","owner_id":"string","listing_type":"string","status":"string","price":"integer","currency":"string","address":{"area":"string","city":"string","country":"string","lga":"string","state":"string","street":"string"},"property_description":"string","images":{"gallery":["string"],"main":"string"}},"has_verified_interaction":"boolean","reason_category":"string","title":"string","description":"string","attachments":["string"],"status":"string","priority":"string","created_at":"string","updated_at":"string"}}`.

### R144 — User - Submit Agent / User Report

- Folder/module: **REPORTING AND MODERATION**. Source: `Renta.postman_collection.json:16924`; request: `Renta.postman_collection.json:16926`.
- Scope: **Excluded** from admin coverage. Consumer/owner/artisan workflow; no explicit admin operation or selected admin-support dependency.
- Request: **POST** `{{apiUrl}}/reports`.
- Path parameters: none explicit. URL variable definitions: `[]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[{"key":"Authorization","value":"Bearer {{USER_TOKEN}}"},{"key":"Content-Type","value":"application/json"}]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `TARGET_USER_ID`, `USER_TOKEN`, `apiUrl`.
- Body mode: `raw`; options: `{"raw":{"language":"json"}}`. Fields/examples below include optional commented fields and Postman templates; credentials/contact literals sanitized.

```text
{
    "target_type": "user", // property`, `user`, `inspection`, `service_request`
    "target_id": "{{TARGET_USER_ID}}",
    "reason_category": "fee_extortion_scam",
    "title": "Demanded payment outside escrow",
    "description": "Agent told me not to book on Renta and asked for direct transfer to personal account.",
    "attachments": [] // optional but these are images link like screenshot and others.
}
```

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **201 Created** — 200 - SUCCESS; `Renta.postman_collection.json:16958`. Saved original request: `POST {{apiUrl}}/reports`.
  Outcome: `{"success":true,"message":"Report submitted successfully"}`.
  Response structure: `{"success":"boolean","message":"string","data":{"id":"string","reporter_id":"string","reporter_snapshot":{"id":"string","full_name":"string","email":"string","phone_number":"string","role":"string","verification_status":"string"},"target_type":"string","target_id":"string","target_snapshot":{"id":"string","full_name":"string","email":"string","phone_number":"string","role":"string","status":"string","verification_status":"string","created_at":"string"},"has_verified_interaction":"boolean","reason_category":"string","title":"string","description":"string","attachments":["<empty; item shape unspecified>"],"status":"string","priority":"string","created_at":"string","updated_at":"string"}}`.
- **404 Not Found** — 404 - not user / item found; `Renta.postman_collection.json:17015`. Saved original request: `POST {{apiUrl}}/reports`.
  Outcome: `{"success":false,"error":"The reported item was not found"}`.
  Response structure: `{"success":"boolean","error":"string"}`.
- **400 Bad Request** — 400 - ID required; `Renta.postman_collection.json:17072`. Saved original request: `POST {{apiUrl}}/reports`.
  Outcome: `{"success":false,"error":"target_id is required"}`.
  Response structure: `{"success":"boolean","error":"string"}`.
- **409 Conflict** — 409 - User Already Uploaded pending report; `Renta.postman_collection.json:17129`. Saved original request: `POST {{apiUrl}}/reports`.
  Outcome: `{"success":false,"error":"you already have an active report pending for this item"}`.
  Response structure: `{"success":"boolean","error":"string"}`.

### R145 — User - List My Reports

- Folder/module: **REPORTING AND MODERATION**. Source: `Renta.postman_collection.json:17188`; request: `Renta.postman_collection.json:17190`.
- Scope: **Excluded** from admin coverage. Consumer/owner/artisan workflow; no explicit admin operation or selected admin-support dependency.
- Request: **GET** `{{apiUrl}}/user/reports`.
- Path parameters: none explicit. URL variable definitions: `[]`.
- Query parameters (including disabled documented examples): `[{"key":"page","value":"1","disabled":true},{"key":"limit","value":"10","disabled":true}]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[{"key":"Authorization","value":"Bearer {{USER_TOKEN}}"}]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `USER_TOKEN`, `apiUrl`.
- Request body: none documented.

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **200 OK** — 200 - success; `Renta.postman_collection.json:17222`. Saved original request: `GET {{apiUrl}}/user/reports?page=1&limit=10`.
  Outcome: `{"success":true,"message":"User reports retrieved successfully"}`.
  Response structure: `{"success":"boolean","message":"string","data":{"reports":[{"id":"string","reporter_id":"string","reporter_snapshot":{"id":"string","role":"string","email":"string","full_name":"string","phone_number":"string","verification_status":"string"},"target_type":"string","target_id":"string","target_snapshot":{"id":"string","role":"string","email":"string","status":"string","full_name":"string","created_at":"string","phone_number":"string","verification_status":"string"},"has_verified_interaction":"boolean","reason_category":"string","title":"string","description":"string","attachments":["<empty; item shape unspecified>"],"status":"string","priority":"string","created_at":"string","updated_at":"string"}],"page":"integer","limit":"integer","total_items":"integer","total_pages":"integer"}}`.

### R146 — 1. Initialize Conversation (Property Inquiry)

- Folder/module: **IN-APP MESSAGING (CHAT)**. Source: `Renta.postman_collection.json:17284`; request: `Renta.postman_collection.json:17286`.
- Scope: **Excluded** from admin coverage. Participant-scoped chat; example admin participant does not establish administrator-wide access.
- Request: **POST** `{{apiUrl}}/conversations`.
- Path parameters: none explicit. URL variable definitions: `[]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[{"key":"Authorization","value":"Bearer {{USER_TOKEN}}"},{"key":"Content-Type","value":"application/json"}]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `RECIPIENT_ID`, `USER_TOKEN`, `apiUrl`, `property_id`.
- Body mode: `raw`; options: `{"raw":{"language":"json"}}`. Fields/examples below include optional commented fields and Postman templates; credentials/contact literals sanitized.

```text
{
    "recipient_id": "{{RECIPIENT_ID}}",
    "context_type": "property", // property', 'hire_agent', 'service_request', 'tenancy', 'direct'
    "context_id": "{{property_id}}", // optional
    "initial_message": "Hello, this is not supposed to work?", // optional
    "media_urls": [] // optional
}
```

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **200 OK** — 200 - SUCCESS; `Renta.postman_collection.json:17318`. Saved original request: `POST {{apiUrl}}/conversations`.
  Outcome: `{"success":true,"message":"Conversation initialized successfully"}`.
  Response structure: `{"success":"boolean","message":"string","data":{"id":"string","context_type":"string","context_id":"string","last_message_preview":"string","last_message_at":"string","created_at":"string","updated_at":"string","recipient":{"user_id":"string","full_name":"string","email":"string","phone_number":"string","role":"string"},"my_unread":"integer","participants":[{"conversation_id":"string","user_id":"string","last_read_at":"string","unread_count":"integer","is_muted":"boolean","is_blocked":"boolean","joined_at":"string","profile":{"user_id":"string","full_name":"string","email":"string","phone_number":"string","role":"string"}},{"conversation_id":"string","user_id":"string","last_read_at":"string","unread_count":"integer","is_muted":"boolean","is_blocked":"boolean","joined_at":"string","profile":{"user_id":"string","full_name":"string","email":"string","phone_number":"string","role":"string","avatar_url":"string"}}]}}`.
- **500 Internal Server Error** — 500 - Internal Server Errror; `Renta.postman_collection.json:17375`. Saved original request: `POST {{apiUrl}}/conversations`.
  Outcome: `{"success":false,"error":"Failed to initialize conversation"}`.
  Response structure: `{"success":"boolean","error":"string"}`.

### R147 — 2. Initialize Conversation (Hire Agent / Scouting)

- Folder/module: **IN-APP MESSAGING (CHAT)**. Source: `Renta.postman_collection.json:17434`; request: `Renta.postman_collection.json:17436`.
- Scope: **Excluded** from admin coverage. Participant-scoped chat; example admin participant does not establish administrator-wide access.
- Request: **POST** `{{apiUrl}}/conversations`.
- Path parameters: none explicit. URL variable definitions: `[]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[{"key":"Authorization","value":"Bearer {{USER_TOKEN}}"},{"key":"Content-Type","value":"application/json"}]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `RECIPIENT_ID`, `USER_TOKEN`, `apiUrl`.
- Body mode: `raw`; options: `{"raw":{"language":"json"}}`. Fields/examples below include optional commented fields and Postman templates; credentials/contact literals sanitized.

```text
{
  "recipient_id": "{{RECIPIENT_ID}}",
  "context_type": "hire_agent", // property', 'hire_agent', 'service_request', 'tenancy', 'direct'
  "context_id": "prop_request_01", // optional
  "initial_message": "Hello, I want to engage your agency to scout 3-bedroom duplexes in Lekki Phase 1 within ₦6M budget.", // optional
  "media_urls": [] // optional
}
```

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **200 OK** — 200 - Success; `Renta.postman_collection.json:17468`. Saved original request: `POST {{apiUrl}}/conversations`.
  Outcome: `{"success":true,"message":"Conversation initialized successfully"}`.
  Response structure: `{"success":"boolean","message":"string","data":{"id":"string","context_type":"string","context_id":"string","last_message_preview":"string","last_message_at":"string","created_at":"string","updated_at":"string","recipient":{"user_id":"string","full_name":"string","email":"string","phone_number":"string","role":"string"},"my_unread":"integer","participants":[{"conversation_id":"string","user_id":"string","last_read_at":"string","unread_count":"integer","is_muted":"boolean","is_blocked":"boolean","joined_at":"string","profile":{"user_id":"string","full_name":"string","email":"string","phone_number":"string","role":"string"}},{"conversation_id":"string","user_id":"string","last_read_at":"string","unread_count":"integer","is_muted":"boolean","is_blocked":"boolean","joined_at":"string","profile":{"user_id":"string","full_name":"string","email":"string","phone_number":"string","role":"string","avatar_url":"string"}}]}}`.
- **400 Bad Request** — 400 - Cant chat yourself; `Renta.postman_collection.json:17525`. Saved original request: `POST {{apiUrl}}/conversations`.
  Outcome: `{"success":false,"error":"cannot initiate a conversation with yourself"}`.
  Response structure: `{"success":"boolean","error":"string"}`.
- **500 Internal Server Error** — 500 - Internal server error; `Renta.postman_collection.json:17582`. Saved original request: `POST {{apiUrl}}/conversations`.
  Outcome: `{"success":false,"error":"Failed to initialize conversation"}`.
  Response structure: `{"success":"boolean","error":"string"}`.

### R148 — 3. Initialize Conversation (Service Request / Artisan)

- Folder/module: **IN-APP MESSAGING (CHAT)**. Source: `Renta.postman_collection.json:17641`; request: `Renta.postman_collection.json:17643`.
- Scope: **Excluded** from admin coverage. Participant-scoped chat; example admin participant does not establish administrator-wide access.
- Request: **POST** `{{apiUrl}}/conversations`.
- Path parameters: none explicit. URL variable definitions: `[]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[{"key":"Authorization","value":"Bearer {{USER_TOKEN}}"},{"key":"Content-Type","value":"application/json"}]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `RECIPIENT_ID`, `USER_TOKEN`, `apiUrl`.
- Body mode: `raw`; options: `{"raw":{"language":"json"}}`. Fields/examples below include optional commented fields and Postman templates; credentials/contact literals sanitized.

```text
{
    "recipient_id": "{{RECIPIENT_ID}}",
    "context_type": "service_request", // property', 'hire_agent', 'service_request', 'tenancy', 'direct'
    "context_id": "srv_req_plumbing_101",
    "initial_message": "Hi, I saw your plumbing profile on Job Plug. Can you replace a burst kitchen pipe?",
    "media_urls": []
}
```

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **200 OK** — 200 - Success; `Renta.postman_collection.json:17675`. Saved original request: `POST {{apiUrl}}/conversations`.
  Outcome: `{"success":true,"message":"Conversation initialized successfully"}`.
  Response structure: `{"success":"boolean","message":"string","data":{"id":"string","context_type":"string","context_id":"string","last_message_preview":"string","last_message_at":"string","created_at":"string","updated_at":"string","recipient":{"user_id":"string","full_name":"string","email":"string","phone_number":"string","role":"string"},"my_unread":"integer","participants":[{"conversation_id":"string","user_id":"string","last_read_at":"string","unread_count":"integer","is_muted":"boolean","is_blocked":"boolean","joined_at":"string","profile":{"user_id":"string","full_name":"string","email":"string","phone_number":"string","role":"string"}},{"conversation_id":"string","user_id":"string","last_read_at":"string","unread_count":"integer","is_muted":"boolean","is_blocked":"boolean","joined_at":"string","profile":{"user_id":"string","full_name":"string","email":"string","phone_number":"string","role":"string","avatar_url":"string"}}]}}`.
- **500 Internal Server Error** — 500 - failed to initialize conversation; `Renta.postman_collection.json:17732`. Saved original request: `POST {{apiUrl}}/conversations`.
  Outcome: `{"success":false,"error":"Failed to initialize conversation"}`.
  Response structure: `{"success":"boolean","error":"string"}`.

### R149 — 4. List User Conversations

- Folder/module: **IN-APP MESSAGING (CHAT)**. Source: `Renta.postman_collection.json:17791`; request: `Renta.postman_collection.json:17793`.
- Scope: **Excluded** from admin coverage. Participant-scoped chat; example admin participant does not establish administrator-wide access.
- Request: **GET** `{{apiUrl}}/conversations?page=1&limit=20`.
- Path parameters: none explicit. URL variable definitions: `[]`.
- Query parameters (including disabled documented examples): `[{"key":"page","value":"1"},{"key":"limit","value":"20"}]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[{"key":"Authorization","value":"Bearer {{USER_TOKEN}}"}]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `USER_TOKEN`, `apiUrl`.
- Description/validation source: `Renta.postman_collection.json:17820`. Example presence alone does not establish requiredness.
- Request body: none documented.

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **200 OK** — 200 - success; `Renta.postman_collection.json:17823`. Saved original request: `GET {{apiUrl}}/conversations?page=1&limit=20`.
  Outcome: `{"success":true,"message":"Conversations retrieved successfully"}`.
  Response structure: `{"success":"boolean","message":"string","data":{"conversations":[{"id":"string","context_type":"string","context_id":"string","last_message_preview":"string","last_message_at":"string","created_at":"string","updated_at":"string","recipient":{"user_id":"string","full_name":"string","email":"string","phone_number":"string","role":"string"},"my_unread":"integer","participants":[{"conversation_id":"string","user_id":"string","last_read_at":"string","unread_count":"integer","is_muted":"boolean","is_blocked":"boolean","joined_at":"string","profile":{"user_id":"string","full_name":"string","email":"string","phone_number":"string","role":"string"}},{"conversation_id":"string","user_id":"string","last_read_at":"string","unread_count":"integer","is_muted":"boolean","is_blocked":"boolean","joined_at":"string","profile":{"user_id":"string","full_name":"string","email":"string","phone_number":"string","role":"string","avatar_url":"string"}}]}],"page":"integer","limit":"integer","total_items":"integer","total_pages":"integer"}}`.

### R150 — 5. Get Conversation Details

- Folder/module: **IN-APP MESSAGING (CHAT)**. Source: `Renta.postman_collection.json:17879`; request: `Renta.postman_collection.json:17881`.
- Scope: **Excluded** from admin coverage. Participant-scoped chat; example admin participant does not establish administrator-wide access.
- Request: **GET** `{{apiUrl}}/conversations/{{CONVERSATION_ID}}`.
- Path parameters: `{{CONVERSATION_ID}}`. URL variable definitions: `[]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[{"key":"Authorization","value":"Bearer {{USER_TOKEN}}"}]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `CONVERSATION_ID`, `USER_TOKEN`, `apiUrl`.
- Request body: none documented.

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **200 OK** — 200 - SUCCESS; `Renta.postman_collection.json:17901`. Saved original request: `GET {{apiUrl}}/conversations/{{CONVERSATION_ID}}`.
  Outcome: `{"success":true,"message":"Conversation retrieved successfully"}`.
  Response structure: `{"success":"boolean","message":"string","data":{"id":"string","context_type":"string","context_id":"string","last_message_preview":"string","last_message_at":"string","created_at":"string","updated_at":"string","recipient":{"user_id":"string","full_name":"string","email":"string","phone_number":"string","role":"string"},"my_unread":"integer","participants":[{"conversation_id":"string","user_id":"string","last_read_at":"string","unread_count":"integer","is_muted":"boolean","is_blocked":"boolean","joined_at":"string","profile":{"user_id":"string","full_name":"string","email":"string","phone_number":"string","role":"string"}},{"conversation_id":"string","user_id":"string","last_read_at":"string","unread_count":"integer","is_muted":"boolean","is_blocked":"boolean","joined_at":"string","profile":{"user_id":"string","full_name":"string","email":"string","phone_number":"string","role":"string","avatar_url":"string"}}]}}`.
- **403 Forbidden** — 403 - Not Allowed to view conversation; `Renta.postman_collection.json:17946`. Saved original request: `GET {{apiUrl}}/conversations/{{CONVERSATION_ID}}`.
  Outcome: `{"success":false,"error":"Forbidden: you are not a participant in this conversation"}`.
  Response structure: `{"success":"boolean","error":"string"}`.

### R151 — 6. List Messages

- Folder/module: **IN-APP MESSAGING (CHAT)**. Source: `Renta.postman_collection.json:17993`; request: `Renta.postman_collection.json:17995`.
- Scope: **Excluded** from admin coverage. Participant-scoped chat; example admin participant does not establish administrator-wide access.
- Request: **GET** `{{apiUrl}}/conversations/{{CONVERSATION_ID}}/messages?page=1&limit=50`.
- Path parameters: `{{CONVERSATION_ID}}`. URL variable definitions: `[]`.
- Query parameters (including disabled documented examples): `[{"key":"page","value":"1"},{"key":"limit","value":"50"}]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[{"key":"Authorization","value":"Bearer {{USER_TOKEN}}"}]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `CONVERSATION_ID`, `USER_TOKEN`, `apiUrl`.
- Description/validation source: `Renta.postman_collection.json:18024`. Example presence alone does not establish requiredness.
- Documented access/validation notes (selected prose/table rows, no inferred schema):

  > Gets a Paginated message history (page/limit or cursor) based on what has been discussed and between parties.

- Request body: none documented.

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **200 OK** — 200 - SUCCESS; `Renta.postman_collection.json:18027`. Saved original request: `GET {{apiUrl}}/conversations/{{CONVERSATION_ID}}/messages?page=1&limit=50`.
  Outcome: `{"success":true,"message":"Messages retrieved successfully"}`.
  Response structure: `{"success":"boolean","message":"string","data":{"messages":[{"id":"string","conversation_id":"string","sender_id":"string","message_type":"string","content":"string","media_urls":["<empty; item shape unspecified>"],"is_edited":"boolean","is_deleted":"boolean","created_at":"string","sender":{"user_id":"string","full_name":"string","email":"string","phone_number":"string","role":"string","avatar_url":"string"}}],"page":"integer","limit":"integer","total_items":"integer","total_pages":"integer","has_next":"boolean","has_prev":"boolean"}}`.
- **403 Forbidden** — 403 - Not permitted; `Renta.postman_collection.json:18083`. Saved original request: `GET {{apiUrl}}/conversations/{{CONVERSATION_ID}}/messages?page=1&limit=50`.
  Outcome: `{"success":false,"error":"Forbidden: you are not a participant in this conversation"}`.
  Response structure: `{"success":"boolean","error":"string"}`.

### R152 — 7. Send Message

- Folder/module: **IN-APP MESSAGING (CHAT)**. Source: `Renta.postman_collection.json:18141`; request: `Renta.postman_collection.json:18143`.
- Scope: **Excluded** from admin coverage. Participant-scoped chat; example admin participant does not establish administrator-wide access.
- Request: **POST** `{{apiUrl}}/conversations/{{CONVERSATION_ID}}/messages`.
- Path parameters: `{{CONVERSATION_ID}}`. URL variable definitions: `[]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[{"key":"Authorization","value":"Bearer {{USER_TOKEN}}"},{"key":"Content-Type","value":"application/json"}]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `CONVERSATION_ID`, `USER_TOKEN`, `apiUrl`.
- Body mode: `raw`; options: `{"raw":{"language":"json"}}`. Fields/examples below include optional commented fields and Postman templates; credentials/contact literals sanitized.

```text
{
    "message_type": "text",
    "content": "Alright, here is where i would be tho",
    "media_urls": []
}
```

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **201 Created** — 201 - created; `Renta.postman_collection.json:18177`. Saved original request: `POST {{apiUrl}}/conversations/{{CONVERSATION_ID}}/messages`.
  Outcome: `{"success":true,"message":"Message sent successfully"}`.
  Response structure: `{"success":"boolean","message":"string","data":{"id":"string","conversation_id":"string","sender_id":"string","message_type":"string","content":"string","media_urls":["<empty; item shape unspecified>"],"is_edited":"boolean","is_deleted":"boolean","created_at":"string","sender":{"user_id":"string","full_name":"string","email":"string","phone_number":"string","role":"string","avatar_url":"string"}}}`.
- **403 Forbidden** — 403 - not permitted into conversation; `Renta.postman_collection.json:18236`. Saved original request: `POST {{apiUrl}}/conversations/{{CONVERSATION_ID}}/messages`.
  Outcome: `{"success":false,"error":"Forbidden: you are not a participant in this conversation"}`.
  Response structure: `{"success":"boolean","error":"string"}`.

### R153 — 8. Edit Message (Within 15 Mins)

- Folder/module: **IN-APP MESSAGING (CHAT)**. Source: `Renta.postman_collection.json:18297`; request: `Renta.postman_collection.json:18299`.
- Scope: **Excluded** from admin coverage. Participant-scoped chat; example admin participant does not establish administrator-wide access.
- Request: **PATCH** `{{apiUrl}}/conversations/{{CONVERSATION_ID}}/messages/{{MESSAGE_ID}}`.
- Path parameters: `{{CONVERSATION_ID}}`, `{{MESSAGE_ID}}`. URL variable definitions: `[]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[{"key":"Authorization","value":"Bearer {{USER_TOKEN}}"},{"key":"Content-Type","value":"application/json"}]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `CONVERSATION_ID`, `MESSAGE_ID`, `USER_TOKEN`, `apiUrl`.
- Description/validation source: `Renta.postman_collection.json:18332`. Example presence alone does not establish requiredness.
- Body mode: `raw`; options: `{"raw":{"language":"json"}}`. Fields/examples below include optional commented fields and Postman templates; credentials/contact literals sanitized.

```text
{
    "content": "I will be available at 11:30 AM instead."
}
```

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **200 OK** — 200 - success; `Renta.postman_collection.json:18335`. Saved original request: `PATCH {{apiUrl}}/conversations/{{CONVERSATION_ID}}/messages/{{MESSAGE_ID}}`.
  Outcome: `{"success":true,"message":"Message edited successfully"}`.
  Response structure: `{"success":"boolean","message":"string","data":{"id":"string","conversation_id":"string","sender_id":"string","message_type":"string","content":"string","media_urls":["<empty; item shape unspecified>"],"is_edited":"boolean","edited_at":"string","is_deleted":"boolean","created_at":"string","sender":{"user_id":"string","full_name":"string","email":"string","phone_number":"string","role":"string","avatar_url":"string"}}}`.
- **400 Bad Request** — 400 - Cant Edit deleted message; `Renta.postman_collection.json:18395`. Saved original request: `PATCH {{apiUrl}}/conversations/{{CONVERSATION_ID}}/messages/{{MESSAGE_ID}}`.
  Outcome: `{"success":false,"error":"cannot edit a deleted message"}`.
  Response structure: `{"success":"boolean","error":"string"}`.

### R154 — 9. Soft Delete Message

- Folder/module: **IN-APP MESSAGING (CHAT)**. Source: `Renta.postman_collection.json:18457`; request: `Renta.postman_collection.json:18459`.
- Scope: **Excluded** from admin coverage. Participant-scoped chat; example admin participant does not establish administrator-wide access.
- Request: **DELETE** `{{apiUrl}}/conversations/{{CONVERSATION_ID}}/messages/{{MESSAGE_ID}}`.
- Path parameters: `{{CONVERSATION_ID}}`, `{{MESSAGE_ID}}`. URL variable definitions: `[]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[{"key":"Authorization","value":"Bearer {{USER_TOKEN}}"}]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `CONVERSATION_ID`, `MESSAGE_ID`, `USER_TOKEN`, `apiUrl`.
- Request body: none documented.

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **200 OK** — 200 - Success; `Renta.postman_collection.json:18481`. Saved original request: `DELETE {{apiUrl}}/conversations/{{CONVERSATION_ID}}/messages/{{MESSAGE_ID}}`.
  Outcome: `{"success":true,"message":"Message deleted successfully"}`.
  Response structure: `{"success":"boolean","message":"string"}`.
- **403 Forbidden** — 403 - Forbidden; `Renta.postman_collection.json:18528`. Saved original request: `DELETE {{apiUrl}}/conversations/{{CONVERSATION_ID}}/messages/{{MESSAGE_ID}}`.
  Outcome: `{"success":false,"error":"Forbidden: cannot delete this message"}`.
  Response structure: `{"success":"boolean","error":"string"}`.

### R155 — 10. Mark Conversation As Read

- Folder/module: **IN-APP MESSAGING (CHAT)**. Source: `Renta.postman_collection.json:18577`; request: `Renta.postman_collection.json:18579`.
- Scope: **Excluded** from admin coverage. Participant-scoped chat; example admin participant does not establish administrator-wide access.
- Request: **POST** `{{apiUrl}}/conversations/{{CONVERSATION_ID}}/read`.
- Path parameters: `{{CONVERSATION_ID}}`. URL variable definitions: `[]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[{"key":"Authorization","value":"Bearer {{USER_TOKEN}}"},{"key":"Content-Type","value":"application/json"}]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `CONVERSATION_ID`, `MESSAGE_ID`, `USER_TOKEN`, `apiUrl`.
- Body mode: `raw`; options: `{"raw":{"language":"json"}}`. Fields/examples below include optional commented fields and Postman templates; credentials/contact literals sanitized.

```text
{
    "last_message_id": "{{MESSAGE_ID}}"
}
```

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **200 OK** — 200 - Success; `Renta.postman_collection.json:18613`. Saved original request: `POST {{apiUrl}}/conversations/{{CONVERSATION_ID}}/read`.
  Outcome: `{"success":true,"message":"Conversation marked as read"}`.
  Response structure: `{"success":"boolean","message":"string"}`.
- **403 Forbidden** — 403 - Forbidden; `Renta.postman_collection.json:18672`. Saved original request: `POST {{apiUrl}}/conversations/{{CONVERSATION_ID}}/read`.
  Outcome: `{"success":false,"error":"Forbidden: you are not a participant in this conversation"}`.
  Response structure: `{"success":"boolean","error":"string"}`.

### R156 — 1. Admin - List Platform Services

- Folder/module: **Subscription & Management/Admin - Dynamic Services & Pricing**. Source: `Renta.postman_collection.json:18742`; request: `Renta.postman_collection.json:18744`.
- Scope: **Admin-specific**; normalized group `GET /admin/billing/services`; status **Service only**. All aliases: R156.
- Request: **GET** `{{apiUrl}}/admin/billing/services`.
- Path parameters: none explicit. URL variable definitions: `[]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `apiUrl`.
- Request body: none documented.

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **200 OK** — 200 - Success; `Renta.postman_collection.json:18760`. Saved original request: `GET {{apiUrl}}/admin/billing/services`.
  Outcome: `{"success":true,"message":"Platform services retrieved successfully"}`.
  Response structure: `{"success":"boolean","message":"string","data":[{"code":"string","name":"string","description":"string","is_monetized":"boolean","freemium_rules":{"free_alerts_limit":"integer","advanced_filters_allowed":"boolean"},"created_at":"string","updated_at":"string"},{"code":"string","name":"string","description":"string","is_monetized":"boolean","freemium_rules":{"trial_days":"integer"},"created_at":"string","updated_at":"string"},{"code":"string","name":"string","description":"string","is_monetized":"boolean","freemium_rules":{"free_templates":["string"]},"created_at":"string","updated_at":"string"},{"code":"string","name":"string","description":"string","is_monetized":"boolean","freemium_rules":{},"created_at":"string","updated_at":"string"},{"code":"string","name":"string","description":"string","is_monetized":"boolean","freemium_rules":{"min_fee_ngn":"integer","platform_percentage":"integer"},"created_at":"string","updated_at":"string"}]}`.
- **401 Unauthorized** — 401 - Unauthorized; `Renta.postman_collection.json:18801`. Saved original request: `GET {{apiUrl}}/admin/billing/services`.
  Outcome: `{"success":false,"error":"Invalid or expired access token"}`.
  Response structure: `{"success":"boolean","error":"string"}`.

### R157 — 2. Admin - Toggle Service Monetization (Kill Switch)

- Folder/module: **Subscription & Management/Admin - Dynamic Services & Pricing**. Source: `Renta.postman_collection.json:18849`; request: `Renta.postman_collection.json:18851`.
- Scope: **Admin-specific**; normalized group `PATCH /admin/billing/services/:id/monetization`; status **Service only**. All aliases: R157.
- Request: **PATCH** `{{apiUrl}}/admin/billing/services/{{service}}/monetization`.
- Path parameters: `{{service}}`. URL variable definitions: `[]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[{"key":"Content-Type","value":"application/json"}]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `apiUrl`, `service`.
- Description/validation source: `Renta.postman_collection.json:18881`. Example presence alone does not establish requiredness.
- Body mode: `raw`; options: `{"raw":{"language":"json"}}`. Fields/examples below include optional commented fields and Postman templates; credentials/contact literals sanitized.

```text
{
    "is_monetized": false
}
```

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **200 OK** — 200 - Success; `Renta.postman_collection.json:18884`. Saved original request: `PATCH {{apiUrl}}/admin/billing/services/{{service}}/monetization`.
  Outcome: `{"success":true,"message":"Service monetization updated successfully"}`.
  Response structure: `{"success":"boolean","message":"string","data":{"is_monetized":"boolean","service_code":"string"}}`.
- **401 Unauthorized** — 401 - unauthorized; `Renta.postman_collection.json:18941`. Saved original request: `PATCH {{apiUrl}}/admin/billing/services/job_plug/monetization`.
  Outcome: `{"success":false,"error":"Invalid or expired access token"}`.
  Response structure: `{"success":"boolean","error":"string"}`.

### R158 — 3.0 Admin Create Plan

- Folder/module: **Subscription & Management/Admin - Dynamic Services & Pricing**. Source: `Renta.postman_collection.json:19004`; request: `Renta.postman_collection.json:19006`.
- Scope: **Admin-specific**; normalized group `POST /admin/billing/plans`; status **Service only**. All aliases: R158.
- Request: **POST** `{{apiUrl}}/admin/billing/plans`.
- Path parameters: none explicit. URL variable definitions: `[]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `apiUrl`.
- Body mode: `raw`; options: `{"raw":{"language":"json"}}`. Fields/examples below include optional commented fields and Postman templates; credentials/contact literals sanitized.

```text
{
    "service_code": "listing_boost",
    "code": "listing_boost_100days",
    "name": "100-Day Listing Boost",
    "billing_type": "duration_pass",
    "duration_days": 100,
    "units_credited": 0,
    "features": {
        "highlight_badge": true,
        "priority_search": true
    },
    "is_active": true
}
```

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **201 Created** — 200 - success; `Renta.postman_collection.json:19031`. Saved original request: `POST {{apiUrl}}/admin/billing/plans`.
  Outcome: `{"success":true,"message":"Service plan created successfully"}`.
  Response structure: `{"success":"boolean","message":"string","data":{"id":"string","service_code":"string","code":"string","name":"string","billing_type":"string","duration_days":"integer","units_credited":"integer","features":{"highlight_badge":"boolean","priority_search":"boolean"},"is_active":"boolean","created_at":"string","updated_at":"string"}}`.
- **400 Bad Request** — 400 - Bad request; `Renta.postman_collection.json:19081`. Saved original request: `POST {{apiUrl}}/admin/billing/plans`.
  Outcome: `{"success":false,"error":"service_code, code, name, and billing_type are required"}`.
  Response structure: `{"success":"boolean","error":"string"}`.

### R159 — 3.1 Admin - List All Plans

- Folder/module: **Subscription & Management/Admin - Dynamic Services & Pricing**. Source: `Renta.postman_collection.json:19133`; request: `Renta.postman_collection.json:19135`.
- Scope: **Admin-specific**; normalized group `GET /admin/billing/plans`; status **Service only**. All aliases: R159.
- Request: **GET** `{{apiUrl}}/admin/billing/plans`.
- Path parameters: none explicit. URL variable definitions: `[]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[{"key":"Authorization","value":"Bearer {{admin_access_token}}"}]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `admin_access_token`, `apiUrl`.
- Request body: none documented.

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **200 OK** — 200 - SUCCESS; `Renta.postman_collection.json:19156`. Saved original request: `GET {{apiUrl}}/admin/billing/plans`.
  Outcome: `{"success":true,"message":"Plans retrieved successfully"}`.
  Response structure: `{"success":"boolean","message":"string","data":[{"id":"string","service_code":"string","code":"string","name":"string","billing_type":"string","duration_days":"integer","units_credited":"integer","features":{"pro_badge":"boolean","instant_alerts":"boolean","unlocked_leads":"boolean"},"is_active":"boolean","created_at":"string","updated_at":"string"},{"id":"string","service_code":"string","code":"string","name":"string","billing_type":"string","duration_days":"integer","units_credited":"integer","features":{"instant_alerts":"boolean","unlocked_leads":"boolean"},"is_active":"boolean","created_at":"string","updated_at":"string"},{"id":"string","service_code":"string","code":"string","name":"string","billing_type":"string","duration_days":"integer","units_credited":"integer","features":{"templates_allowed":["string"]},"is_active":"boolean","created_at":"string","updated_at":"string"},{"id":"string","service_code":"string","code":"string","name":"string","billing_type":"string","duration_days":"integer","units_credited":"integer","features":{"unlimited_docs":"boolean","custom_agency_branding":"boolean"},"is_active":"boolean","created_at":"string","updated_at":"string"},{"id":"string","service_code":"string","code":"string","name":"string","billing_type":"string","duration_days":"integer","units_credited":"integer","features":{"highlight_badge":"boolean","priority_search":"boolean"},"is_active":"boolean","created_at":"string","updated_at":"string"},{"id":"string","service_code":"string","code":"string","name":"string","billing_type":"string","duration_days":"integer","units_credited":"integer","features":{"max_alerts":"integer","email_alerts":"boolean","advanced_filters":"boolean"},"is_active":"boolean","created_at":"string","updated_at":"string"}]}`.
- **401 Unauthorized** — 401 - unauthorized; `Renta.postman_collection.json:19202`. Saved original request: `GET {{apiUrl}}/admin/billing/plans`.
  Outcome: `{"success":false,"error":"Invalid or expired access token"}`.
  Response structure: `{"success":"boolean","error":"string"}`.

### R160 — 4. Admin - Set State Price Override (Rivers)

- Folder/module: **Subscription & Management/Admin - Dynamic Services & Pricing**. Source: `Renta.postman_collection.json:19250`; request: `Renta.postman_collection.json:19252`.
- Scope: **Admin-specific**; normalized group `PUT /admin/billing/plans/:id/prices/:id`; status **Service only**. All aliases: R160, R163.
- Request: **PUT** `{{apiUrl}}/admin/billing/plans/pln_jp_weekly_01/prices/Rivers`.
- Path parameters: none explicit. URL variable definitions: `[]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[{"key":"Content-Type","value":"application/json"}]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `apiUrl`.
- Body mode: `raw`; options: `{"raw":{"language":"json"}}`. Fields/examples below include optional commented fields and Postman templates; credentials/contact literals sanitized.

```text
{
    "price": 1800.0,
    "currency": "NGN",
    "is_active": true
}
```

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **401 Unauthorized** — 401 - unauthorized; `Renta.postman_collection.json:19285`. Saved original request: `PUT {{apiUrl}}/admin/billing/plans/pln_jp_weekly_01/prices/Rivers`.
  Outcome: `{"success":false,"error":"Invalid or expired access token"}`.
  Response structure: `{"success":"boolean","error":"string"}`.
- **200 OK** — 200 - Success; `Renta.postman_collection.json:19343`. Saved original request: `PUT {{apiUrl}}/admin/billing/plans/pln_jp_weekly_01/prices/Rivers`.
  Outcome: `{"success":true,"message":"State price configured successfully"}`.
  Response structure: `{"success":"boolean","message":"string","data":{"id":"string","plan_id":"string","state":"string","price":"integer","currency":"string","is_active":"boolean","created_at":"string","updated_at":"string"}}`.

### R161 — 5. Admin - Delete State Price Override

- Folder/module: **Subscription & Management/Admin - Dynamic Services & Pricing**. Source: `Renta.postman_collection.json:19403`; request: `Renta.postman_collection.json:19405`.
- Scope: **Admin-specific**; normalized group `DELETE /admin/billing/plans/:id/prices/:id`; status **Service only**. All aliases: R161, R164.
- Request: **DELETE** `{{apiUrl}}/admin/billing/plans/{{plan_id}}/prices/lagos`.
- Path parameters: `{{plan_id}}`. URL variable definitions: `[]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[{"key":"Authorization","value":"Bearer {{admin_access_token}}"}]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `admin_access_token`, `apiUrl`, `plan_id`.
- Request body: none documented.

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **200 OK** — 200 - Success; `Renta.postman_collection.json:19429`. Saved original request: `DELETE {{apiUrl}}/admin/billing/plans/{{plan_id}}/prices/lagos`.
  Outcome: `{"success":true,"message":"State price override removed successfully; reverted to default"}`.
  Response structure: `{"success":"boolean","message":"string"}`.
- **404 Not Found** — 404 - Not found; `Renta.postman_collection.json:19478`. Saved original request: `DELETE {{apiUrl}}/admin/billing/plans/{{plan_id}}/prices/Rivers`.
  Outcome: `{"success":false,"error":"State price override not found"}`.
  Response structure: `{"success":"boolean","error":"string"}`.

### R162 — List State Billing Plans with prices

- Folder/module: **Subscription & Management/Admin - Dynamic Services & Pricing**. Source: `Renta.postman_collection.json:19529`; request: `Renta.postman_collection.json:19531`.
- Scope: **Admin-specific**; normalized group `GET /admin/billing/plans/:id/prices`; status **Service only**. All aliases: R162.
- Request: **GET** `{{apiUrl}}/admin/billing/plans/{{plan_id}}/prices`.
- Path parameters: `{{plan_id}}`. URL variable definitions: `[]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `apiUrl`, `plan_id`.
- Request body: none documented.

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **200 OK** — 200 - Success; `Renta.postman_collection.json:19549`. Saved original request: `GET {{apiUrl}}/admin/billing/plans/{{plan_id}}/prices`.
  Outcome: `{"success":true,"message":"State prices retrieved successfully"}`.
  Response structure: `{"success":"boolean","message":"string","data":[{"id":"string","plan_id":"string","state":"string","price":"integer","currency":"string","is_active":"boolean","created_at":"string","updated_at":"string"}]}`.
- **403 Forbidden** — 403 - Forbidden; `Renta.postman_collection.json:19592`. Saved original request: `GET {{apiUrl}}/admin/billing/plans/{{plan_id}}/prices`.
  Outcome: `{"success":false,"error":"Forbidden: insufficient permissions"}`.
  Response structure: `{"success":"boolean","error":"string"}`.

### R163 — Set and Update State Plan Pricing

- Folder/module: **Subscription & Management/Admin - Dynamic Services & Pricing**. Source: `Renta.postman_collection.json:19637`; request: `Renta.postman_collection.json:19639`.
- Scope: **Admin-specific**; normalized group `PUT /admin/billing/plans/:id/prices/:id`; status **Service only**. All aliases: R160, R163.
- Request: **PUT** `{{apiUrl}}/admin/billing/plans/{{plan_id}}/prices/{{state}}`.
- Path parameters: `{{plan_id}}`, `{{state}}`. URL variable definitions: `[]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `apiUrl`, `plan_id`, `state`.
- Description/validation source: `Renta.postman_collection.json:19665`. Example presence alone does not establish requiredness.
- Documented access/validation notes (selected prose/table rows, no inferred schema):

  > This endpoint allows the creation (if not existing) and the updating of state prices by an admin.
  > | **name** | **type** | **mandatory / optional** |
  > | price | float | mandatory |
  > | currency | string | optional, default is NGN |
  > | is_active | boolean | optional |

- Body mode: `raw`; options: `{"raw":{"language":"json"}}`. Fields/examples below include optional commented fields and Postman templates; credentials/contact literals sanitized.

```text
{
    "price": 2000,
    "currency": "NGN", // Optional, Default is NGN
    "is_active": true
}
```

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **200 OK** — 200 - Success; `Renta.postman_collection.json:19668`. Saved original request: `PUT {{apiUrl}}/admin/billing/plans/{{plan_id}}/prices/{{state}}`.
  Outcome: `{"success":true,"message":"State price configured successfully"}`.
  Response structure: `{"success":"boolean","message":"string","data":{"id":"string","plan_id":"string","state":"string","price":"integer","currency":"string","is_active":"boolean","created_at":"string","updated_at":"string"}}`.
- **400 Bad Request** — 400 - Bad request; `Renta.postman_collection.json:19721`. Saved original request: `PUT {{apiUrl}}/admin/billing/plans/{{plan_id}}/prices/{{state}}`.
  Outcome: `{"success":false,"error":"Invalid request payload"}`.
  Response structure: `{"success":"boolean","error":"string"}`.
- **403 Forbidden** — 403 - Forbidden; `Renta.postman_collection.json:19765`. Saved original request: `PUT {{apiUrl}}/admin/billing/plans/{{plan_id}}/prices/{{state}}`.
  Outcome: `{"success":false,"error":"Forbidden: insufficient permissions"}`.
  Response structure: `{"success":"boolean","error":"string"}`.

### R164 — Delete - State pricing plan

- Folder/module: **Subscription & Management/Admin - Dynamic Services & Pricing**. Source: `Renta.postman_collection.json:19820`; request: `Renta.postman_collection.json:19822`.
- Scope: **Admin-specific**; normalized group `DELETE /admin/billing/plans/:id/prices/:id`; status **Service only**. All aliases: R161, R164.
- Request: **DELETE** `{{apiUrl}}/admin/billing/plans/{{plan_id}}/prices/{{state}}`.
- Path parameters: `{{plan_id}}`, `{{state}}`. URL variable definitions: `[]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `apiUrl`, `plan_id`, `state`.
- Request body: none documented.

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **200 OK** — 200 - Success; `Renta.postman_collection.json:19841`. Saved original request: `DELETE {{apiUrl}}/admin/billing/plans/{{plan_id}}/prices/{{state}}`.
  Outcome: `{"success":true,"message":"State price override removed successfully; reverted to default"}`.
  Response structure: `{"success":"boolean","message":"string"}`.
- **404 Not Found** — 404 - Not found; `Renta.postman_collection.json:19885`. Saved original request: `DELETE {{apiUrl}}/admin/billing/plans/{{plan_id}}/prices/{{state}}`.
  Outcome: `{"success":false,"error":"State price override not found"}`.
  Response structure: `{"success":"boolean","error":"string"}`.

### R165 — 1. Get Localized Pricing Catalog (Lagos)

- Folder/module: **Subscription & Management/Client - Billing & Entitlements**. Source: `Renta.postman_collection.json:19936`; request: `Renta.postman_collection.json:19938`.
- Scope: **Excluded** from admin coverage. Consumer/owner/artisan workflow; no explicit admin operation or selected admin-support dependency.
- Request: **GET** `{{apiUrl}}/billing/catalog`.
- Path parameters: none explicit. URL variable definitions: `[]`.
- Query parameters (including disabled documented examples): `[{"key":"state","value":"Lagos","disabled":true}]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `apiUrl`.
- Description/validation source: `Renta.postman_collection.json:19958`. Example presence alone does not establish requiredness.
- Documented access/validation notes (selected prose/table rows, no inferred schema):

  > _Public / Authenticated_
  > Resolves the price for the requested state, falling back to the `default` price for states without specific overrides.

- Request body: none documented.

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **200 OK** — 200 - SUCCESS; `Renta.postman_collection.json:19961`. Saved original request: `GET {{apiUrl}}/billing/catalog?state=Lagos`.
  Outcome: `{"success":true,"message":"Pricing catalog retrieved successfully"}`.
  Response structure: `{"success":"boolean","message":"string","data":[{"service":{"code":"string","name":"string","description":"string","is_monetized":"boolean","freemium_rules":{"free_alerts_limit":"integer","advanced_filters_allowed":"boolean"},"created_at":"string","updated_at":"string"},"plans":[{"id":"string","service_code":"string","code":"string","name":"string","billing_type":"string","duration_days":"integer","units_credited":"integer","features":{"max_alerts":"integer","email_alerts":"boolean","advanced_filters":"boolean"},"is_active":"boolean","created_at":"string","updated_at":"string","price":"integer","currency":"string","state_applied":"string"}]},{"service":{"code":"string","name":"string","description":"string","is_monetized":"boolean","freemium_rules":{"trial_days":"integer"},"created_at":"string","updated_at":"string"},"plans":[{"id":"string","service_code":"string","code":"string","name":"string","billing_type":"string","duration_days":"integer","units_credited":"integer","features":{"instant_alerts":"boolean","unlocked_leads":"boolean"},"is_active":"boolean","created_at":"string","updated_at":"string","price":"integer","currency":"string","state_applied":"string"},{"id":"string","service_code":"string","code":"string","name":"string","billing_type":"string","duration_days":"integer","units_credited":"integer","features":{"pro_badge":"boolean","instant_alerts":"boolean","unlocked_leads":"boolean"},"is_active":"boolean","created_at":"string","updated_at":"string","price":"integer","currency":"string","state_applied":"string"}]},{"service":{"code":"string","name":"string","description":"string","is_monetized":"boolean","freemium_rules":{"free_templates":["string"]},"created_at":"string","updated_at":"string"},"plans":[{"id":"string","service_code":"string","code":"string","name":"string","billing_type":"string","duration_days":"integer","units_credited":"integer","features":{"templates_allowed":["string"]},"is_active":"boolean","created_at":"string","updated_at":"string","price":"integer","currency":"string","state_applied":"string"},{"id":"string","service_code":"string","code":"string","name":"string","billing_type":"string","duration_days":"integer","units_credited":"integer","features":{"unlimited_docs":"boolean","custom_agency_branding":"boolean"},"is_active":"boolean","created_at":"string","updated_at":"string","price":"integer","currency":"string","state_applied":"string"}]},{"service":{"code":"string","name":"string","description":"string","is_monetized":"boolean","freemium_rules":{},"created_at":"string","updated_at":"string"},"plans":[{"id":"string","service_code":"string","code":"string","name":"string","billing_type":"string","duration_days":"integer","units_credited":"integer","features":{"highlight_badge":"boolean","priority_search":"boolean"},"is_active":"boolean","created_at":"string","updated_at":"string","price":"integer","currency":"string","state_applied":"string"}]},{"service":{"code":"string","name":"string","description":"string","is_monetized":"boolean","freemium_rules":{"min_fee_ngn":"integer","platform_percentage":"integer"},"created_at":"string","updated_at":"string"},"plans":"null (other allowed types unspecified)"}]}`.

### R166 — 2. Get Localized Pricing Catalog (Default Fallback)

- Folder/module: **Subscription & Management/Client - Billing & Entitlements**. Source: `Renta.postman_collection.json:20009`; request: `Renta.postman_collection.json:20011`.
- Scope: **Excluded** from admin coverage. Consumer/owner/artisan workflow; no explicit admin operation or selected admin-support dependency.
- Request: **GET** `{{apiUrl}}/billing/catalog`.
- Path parameters: none explicit. URL variable definitions: `[]`.
- Query parameters (including disabled documented examples): `[{"key":"state","value":"Kano","disabled":true}]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `apiUrl`.
- Request body: none documented.

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **200 OK** — 200 - SUCCESS; `Renta.postman_collection.json:20033`. Saved original request: `GET {{apiUrl}}/billing/catalog?state=Kano`.
  Outcome: `{"success":true,"message":"Pricing catalog retrieved successfully"}`.
  Response structure: `{"success":"boolean","message":"string","data":[{"service":{"code":"string","name":"string","description":"string","is_monetized":"boolean","freemium_rules":{"free_alerts_limit":"integer","advanced_filters_allowed":"boolean"},"created_at":"string","updated_at":"string"},"plans":[{"id":"string","service_code":"string","code":"string","name":"string","billing_type":"string","duration_days":"integer","units_credited":"integer","features":{"max_alerts":"integer","email_alerts":"boolean","advanced_filters":"boolean"},"is_active":"boolean","created_at":"string","updated_at":"string","price":"integer","currency":"string","state_applied":"string"}]},{"service":{"code":"string","name":"string","description":"string","is_monetized":"boolean","freemium_rules":{"trial_days":"integer"},"created_at":"string","updated_at":"string"},"plans":[{"id":"string","service_code":"string","code":"string","name":"string","billing_type":"string","duration_days":"integer","units_credited":"integer","features":{"instant_alerts":"boolean","unlocked_leads":"boolean"},"is_active":"boolean","created_at":"string","updated_at":"string","price":"integer","currency":"string","state_applied":"string"},{"id":"string","service_code":"string","code":"string","name":"string","billing_type":"string","duration_days":"integer","units_credited":"integer","features":{"pro_badge":"boolean","instant_alerts":"boolean","unlocked_leads":"boolean"},"is_active":"boolean","created_at":"string","updated_at":"string","price":"integer","currency":"string","state_applied":"string"}]},{"service":{"code":"string","name":"string","description":"string","is_monetized":"boolean","freemium_rules":{"free_templates":["string"]},"created_at":"string","updated_at":"string"},"plans":[{"id":"string","service_code":"string","code":"string","name":"string","billing_type":"string","duration_days":"integer","units_credited":"integer","features":{"templates_allowed":["string"]},"is_active":"boolean","created_at":"string","updated_at":"string","price":"integer","currency":"string","state_applied":"string"},{"id":"string","service_code":"string","code":"string","name":"string","billing_type":"string","duration_days":"integer","units_credited":"integer","features":{"unlimited_docs":"boolean","custom_agency_branding":"boolean"},"is_active":"boolean","created_at":"string","updated_at":"string","price":"integer","currency":"string","state_applied":"string"}]},{"service":{"code":"string","name":"string","description":"string","is_monetized":"boolean","freemium_rules":{},"created_at":"string","updated_at":"string"},"plans":[{"id":"string","service_code":"string","code":"string","name":"string","billing_type":"string","duration_days":"integer","units_credited":"integer","features":{"highlight_badge":"boolean","priority_search":"boolean"},"is_active":"boolean","created_at":"string","updated_at":"string","price":"integer","currency":"string","state_applied":"string"}]},{"service":{"code":"string","name":"string","description":"string","is_monetized":"boolean","freemium_rules":{"min_fee_ngn":"integer","platform_percentage":"integer"},"created_at":"string","updated_at":"string"},"plans":"null (other allowed types unspecified)"}]}`.

### R167 — 3. Get User Entitlements (All Services)

- Folder/module: **Subscription & Management/Client - Billing & Entitlements**. Source: `Renta.postman_collection.json:20081`; request: `Renta.postman_collection.json:20083`.
- Scope: **Excluded** from admin coverage. Consumer/owner/artisan workflow; no explicit admin operation or selected admin-support dependency.
- Request: **GET** `{{apiUrl}}/billing/entitlements`.
- Path parameters: none explicit. URL variable definitions: `[]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[{"key":"Authorization","value":"Bearer {{access_token}}"}]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `access_token`, `apiUrl`.
- Request body: none documented.

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **200 OK** — 200 - SUccess; `Renta.postman_collection.json:20103`. Saved original request: `GET {{apiUrl}}/billing/entitlements`.
  Outcome: `{"success":true,"message":"User entitlements retrieved successfully"}`.
  Response structure: `{"success":"boolean","message":"string","data":[{"service_code":"string","service_name":"string","is_monetized":"boolean","has_access":"boolean","status":"string","days_remaining":"integer","units_balance":"integer","freemium_rules":{"advanced_filters_allowed":"boolean","free_alerts_limit":"integer"}},{"service_code":"string","service_name":"string","is_monetized":"boolean","has_access":"boolean","status":"string","days_remaining":"integer","units_balance":"integer","freemium_rules":{"trial_days":"integer"}},{"service_code":"string","service_name":"string","is_monetized":"boolean","has_access":"boolean","status":"string","days_remaining":"integer","units_balance":"integer","freemium_rules":{"free_templates":["string"]}},{"service_code":"string","service_name":"string","is_monetized":"boolean","has_access":"boolean","status":"string","days_remaining":"integer","units_balance":"integer","freemium_rules":{}},{"service_code":"string","service_name":"string","is_monetized":"boolean","has_access":"boolean","status":"string","days_remaining":"integer","units_balance":"integer","freemium_rules":{"min_fee_ngn":"integer","platform_percentage":"integer"}}]}`.
- **401 Unauthorized** — 401 - unauthorized; `Renta.postman_collection.json:20148`. Saved original request: `GET {{apiUrl}}/billing/entitlements`.
  Outcome: `{"success":false,"error":"Invalid or expired access token"}`.
  Response structure: `{"success":"boolean","error":"string"}`.

### R168 — 4. Check Service Access (Job Plug)

- Folder/module: **Subscription & Management/Client - Billing & Entitlements**. Source: `Renta.postman_collection.json:20195`; request: `Renta.postman_collection.json:20197`.
- Scope: **Excluded** from admin coverage. Consumer/owner/artisan workflow; no explicit admin operation or selected admin-support dependency.
- Request: **GET** `{{apiUrl}}/billing/services/job_plug/access`.
- Path parameters: none explicit. URL variable definitions: `[]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[{"key":"Authorization","value":"Bearer {{access_token}}"}]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `access_token`, `apiUrl`.
- Request body: none documented.

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **401 Unauthorized** — 401 - unauthorized; `Renta.postman_collection.json:20219`. Saved original request: `GET {{apiUrl}}/billing/services/job_plug/access`.
  Outcome: `{"success":false,"error":"Invalid or expired access token"}`.
  Response structure: `{"success":"boolean","error":"string"}`.
- **200 OK** — 200 - SUCCESS; `Renta.postman_collection.json:20266`. Saved original request: `GET {{apiUrl}}/billing/services/job_plug/access`.
  Outcome: `{"success":true,"message":"Service access status retrieved successfully"}`.
  Response structure: `{"success":"boolean","message":"string","data":{"service_code":"string","service_name":"string","is_monetized":"boolean","has_access":"boolean","status":"string","days_remaining":"integer","units_balance":"integer","freemium_rules":{"trial_days":"integer"}}}`.

### R169 — 5. Initiate Checkout (1-Week Job Plug Pass)

- Folder/module: **Subscription & Management/Client - Billing & Entitlements**. Source: `Renta.postman_collection.json:20315`; request: `Renta.postman_collection.json:20317`.
- Scope: **Excluded** from admin coverage. Consumer/owner/artisan workflow; no explicit admin operation or selected admin-support dependency.
- Request: **POST** `{{apiUrl}}/billing/checkout`.
- Path parameters: none explicit. URL variable definitions: `[]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[{"key":"Content-Type","value":"application/json"},{"key":"Authorization","value":"Bearer {{access_token}}"}]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `access_token`, `apiUrl`.
- Body mode: `raw`; options: `{"raw":{"language":"json"}}`. Fields/examples below include optional commented fields and Postman templates; credentials/contact literals sanitized.

```text
{
  "plan_id": "pln_ma_monthly_01",
  "state": "Lagos", // optional
  "redirect_url": "https://app.renta.ng/billing/callback" // optional
}
```

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **201 Created** — 200 - SUCCESS; `Renta.postman_collection.json:20350`. Saved original request: `POST {{apiUrl}}/billing/checkout`.
  Outcome: `{"success":true,"message":"Checkout transaction initialized successfully"}`.
  Response structure: `{"success":"boolean","message":"string","data":{"reference":"string","authorization_url":"string","access_code":"string","amount":"integer","currency":"string","plan_name":"string","service_code":"string"}}`.
- **401 Unauthorized** — 401 - unauthorized; `Renta.postman_collection.json:20408`. Saved original request: `POST {{apiUrl}}/billing/checkout`.
  Outcome: `{"success":false,"error":"Invalid or expired access token"}`.
  Response structure: `{"success":"boolean","error":"string"}`.
- **500 Internal Server Error** — 500 - Error; `Renta.postman_collection.json:20466`. Saved original request: `POST {{apiUrl}}/billing/checkout`.
  Outcome: `{"success":false,"error":"Failed to initiate payment: failed to initialize payment gateway: paystack secret key is not configured"}`.
  Response structure: `{"success":"boolean","error":"string"}`.

### R170 — 6. Paystack Webhook Receiver (charge.success)

- Folder/module: **Subscription & Management/Client - Billing & Entitlements**. Source: `Renta.postman_collection.json:20526`; request: `Renta.postman_collection.json:20528`.
- Scope: **Excluded** from admin coverage. Consumer/owner/artisan workflow; no explicit admin operation or selected admin-support dependency.
- Request: **POST** `{{apiUrl}}/webhooks/paystack`.
- Path parameters: none explicit. URL variable definitions: `[]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[{"key":"Content-Type","value":"application/json"},{"key":"x-paystack-signature","value":"{{paystack_signature}}"}]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `apiUrl`, `paystack_signature`.
- Body mode: `raw`; options: `{"raw":{"language":"json"}}`. Fields/examples below include optional commented fields and Postman templates; credentials/contact literals sanitized.

```text
{
  "event": "charge.success",
  "data": {
    "id": 12345678,
    "reference": "ref_renta_sample_ref",
    "amount": 200000,
    "channel": "card",
    "currency": "NGN",
    "status": "success",
    "paid_at": "2026-09-22T22:30:00Z"
  }
}
```

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **401 Unauthorized** — 401 - Invalid signature; `Renta.postman_collection.json:20561`. Saved original request: `POST {{apiUrl}}/webhooks/paystack`.
  Outcome: `{"success":false,"error":"Invalid webhook signature"}`.
  Response structure: `{"success":"boolean","error":"string"}`.

### R171 — 7. Get Property boost status

- Folder/module: **Subscription & Management/Client - Billing & Entitlements**. Source: `Renta.postman_collection.json:20621`; request: `Renta.postman_collection.json:20623`.
- Scope: **Excluded** from admin coverage. Consumer/owner/artisan workflow; no explicit admin operation or selected admin-support dependency.
- Request: **GET** `{{apiUrl}}/properties/{{property_id}}/boost`.
- Path parameters: `{{property_id}}`. URL variable definitions: `[]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `apiUrl`, `property_id`.
- Description/validation source: `Renta.postman_collection.json:20637`. Example presence alone does not establish requiredness.
- Documented access/validation notes (selected prose/table rows, no inferred schema):

  > Returns active boost status, duration remaining (days & hours), and badge details.

- Request body: none documented.

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **200 OK** — 200 - Success; `Renta.postman_collection.json:20640`. Saved original request: `GET {{apiUrl}}/properties/{{property_id}}/boost`.
  Outcome: `{"success":true,"message":"Property boost status retrieved successfully"}`.
  Response structure: `{"success":"boolean","message":"string","data":{"property_id":"string","is_boosted":"boolean"}}`.

### R172 — 8. Initiate Boost listing

- Folder/module: **Subscription & Management/Client - Billing & Entitlements**. Source: `Renta.postman_collection.json:20683`; request: `Renta.postman_collection.json:20685`.
- Scope: **Excluded** from admin coverage. Consumer/owner/artisan workflow; no explicit admin operation or selected admin-support dependency.
- Request: **POST** `{{apiUrl}}/properties/{{property_id}}/boost/checkout`.
- Path parameters: `{{property_id}}`. URL variable definitions: `[]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `apiUrl`, `boost_plan_id`, `property_id`, `state`.
- Body mode: `raw`; options: `{"raw":{"language":"json"}}`. Fields/examples below include optional commented fields and Postman templates; credentials/contact literals sanitized.

```text
{
    "plan_id": "{{boost_plan_id}}",
    "state": "{{state}}" // optional, but this handles the state of preference to boost the listing to
}
```

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **403 Forbidden** — 403 - Forbidden; `Renta.postman_collection.json:20711`. Saved original request: `POST {{apiUrl}}/properties/{{property_id}}/boost/checkout`.
  Outcome: `{"success":false,"error":"Only the property owner or assigned agent can boost this listing"}`.
  Response structure: `{"success":"boolean","error":"string"}`.

### R173 — 9. Get All Users Subscription

- Folder/module: **Subscription & Management/Client - Billing & Entitlements**. Source: `Renta.postman_collection.json:20764`; request: `Renta.postman_collection.json:20766`.
- Scope: **Shared supporting**; normalized group `GET /billing/subscriptions`; status **Needs backend clarification**. All aliases: R173.
- Request: **GET** `{{apiUrl}}/billing/subscriptions`.
- Path parameters: none explicit. URL variable definitions: `[]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `apiUrl`.
- Request body: none documented.

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **200 OK** — 200 - Success; `Renta.postman_collection.json:20781`. Saved original request: `GET {{apiUrl}}/billing/subscriptions`.
  Outcome: `{"success":true,"message":"User subscriptions retrieved successfully"}`.
  Response structure: `{"success":"boolean","message":"string","data":["<empty; item shape unspecified>"]}`.

### R174 — 10. Cancel User Subscription By Subscription ID

- Folder/module: **Subscription & Management/Client - Billing & Entitlements**. Source: `Renta.postman_collection.json:20823`; request: `Renta.postman_collection.json:20825`.
- Scope: **Shared supporting**; normalized group `POST /billing/subscriptions/:id/cancel`; status **Needs backend clarification**. All aliases: R174.
- Request: **POST** `{{apiUrl}}/billing/subscriptions/{{demo_subscription_id}}/cancel`.
- Path parameters: `{{demo_subscription_id}}`. URL variable definitions: `[]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `$randomLoremLines`, `apiUrl`, `demo_subscription_id`.
- Body mode: `raw`; options: `{"raw":{"language":"json"}}`. Fields/examples below include optional commented fields and Postman templates; credentials/contact literals sanitized.

```text
{
    "reason": "{{$randomLoremLines}}" // optional but we could still take it
}
```

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **404 Not Found** — 404 - Not found; `Renta.postman_collection.json:20851`. Saved original request: `POST {{apiUrl}}/billing/subscriptions/{{demo_subscription_id}}/cancel`.
  Outcome: `{"success":false,"error":"Subscription not found"}`.
  Response structure: `{"success":"boolean","error":"string"}`.

### R175 — GET REVIEWS

- Folder/module: **Rating And Review**. Source: `Renta.postman_collection.json:20903`; request: `Renta.postman_collection.json:20905`.
- Scope: **Excluded** from admin coverage. Consumer/owner/artisan workflow; no explicit admin operation or selected admin-support dependency.
- Request: **GET** `{{apiUrl}}/reviews/{{review_target_type}}/{{review_target_id}}`.
- Path parameters: `{{review_target_type}}`, `{{review_target_id}}`. URL variable definitions: `[]`.
- Query parameters (including disabled documented examples): `[{"key":"page","value":"","disabled":true},{"key":"limit","value":"","disabled":true}]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `apiUrl`, `review_target_id`, `review_target_type`.
- Description/validation source: `Renta.postman_collection.json:20931`. Example presence alone does not establish requiredness.
- Request body: none documented.

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **200 OK** — 200 - Success (EMPTY); `Renta.postman_collection.json:20934`. Saved original request: `GET {{apiUrl}}/reviews/{{target_type}}/{{target_id}}`.
  Outcome: `{"success":true,"message":"Reviews retrieved successfully"}`.
  Response structure: `{"success":"boolean","message":"string","data":{"target_type":"string","target_id":"string","average_rating":"integer","total_reviews":"integer","star_distribution":{"1":"integer","2":"integer","3":"integer","4":"integer","5":"integer"},"sub_rating_averages":{},"reviews":"null (other allowed types unspecified)","page":"integer","page_size":"integer","total_pages":"integer"}}`.
- **200 OK** — 200 - SUCCESS; `Renta.postman_collection.json:20987`. Saved original request: `GET {{apiUrl}}/reviews/{{review_target_type}}/{{review_target_id}}`.
  Outcome: `{"success":true,"message":"Reviews retrieved successfully"}`.
  Response structure: `{"success":"boolean","message":"string","data":{"target_type":"string","target_id":"string","average_rating":"number","total_reviews":"integer","star_distribution":{"1":"integer","2":"integer","3":"integer","4":"integer","5":"integer"},"sub_rating_averages":{},"reviews":[{"id":"string","reviewer_id":"string","reviewer_name":"string","target_type":"string","target_id":"string","interaction_type":"string","interaction_id":"string","is_verified_interaction":"boolean","rating":"number","headline":"string","review":"string","is_flagged":"boolean","created_at":"string","updated_at":"string"}],"page":"integer","page_size":"integer","total_pages":"integer"}}`.

### R176 — Get Review by review id

- Folder/module: **Rating And Review**. Source: `Renta.postman_collection.json:21042`; request: `Renta.postman_collection.json:21044`.
- Scope: **Excluded** from admin coverage. Consumer/owner/artisan workflow; no explicit admin operation or selected admin-support dependency.
- Request: **GET** `{{apiUrl}}/reviews/{{review_id}}`.
- Path parameters: `{{review_id}}`. URL variable definitions: `[]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `apiUrl`, `review_id`.
- Request body: none documented.

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **200 OK** — 200 - SUCCESS; `Renta.postman_collection.json:21059`. Saved original request: `GET {{apiUrl}}/reviews/{{review_id}}`.
  Outcome: `{"success":true,"message":"Review retrieved successfully"}`.
  Response structure: `{"success":"boolean","message":"string","data":{"id":"string","reviewer_id":"string","reviewer_name":"string","target_type":"string","target_id":"string","interaction_type":"string","interaction_id":"string","is_verified_interaction":"boolean","rating":"number","headline":"string","review":"string","is_flagged":"boolean","created_at":"string","updated_at":"string"}}`.
- **404 Not Found** — 404 - Not found; `Renta.postman_collection.json:21099`. Saved original request: `GET {{apiUrl}}/reviews/{{review_id}}`.
  Outcome: `{"success":false,"error":"review not found"}`.
  Response structure: `{"success":"boolean","error":"string"}`.

### R177 — Validate Review Eligibility

- Folder/module: **Rating And Review**. Source: `Renta.postman_collection.json:21141`; request: `Renta.postman_collection.json:21143`.
- Scope: **Excluded** from admin coverage. Consumer/owner/artisan workflow; no explicit admin operation or selected admin-support dependency.
- Request: **GET** `{{apiUrl}}/reviews/eligibility?target_type={{review_target_type}}&target_id={{review_target_id}}`.
- Path parameters: none explicit. URL variable definitions: `[]`.
- Query parameters (including disabled documented examples): `[{"key":"target_type","value":"{{review_target_type}}","description":"'listing', 'agent', 'service_provider', 'landlord'"},{"key":"target_id","value":"{{review_target_id}}","description":"id of either the agent, service provider, landlord, listing"}]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `apiUrl`, `review_target_id`, `review_target_type`.
- Description/validation source: `Renta.postman_collection.json:21168`. Example presence alone does not establish requiredness.
- Documented access/validation notes (selected prose/table rows, no inferred schema):

  > reports whether a user can review a target and the verifying interaction.

- Request body: none documented.

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **200 OK** — 200 - sUCCESS; `Renta.postman_collection.json:21171`. Saved original request: `GET {{apiUrl}}/reviews/eligibility?target_type={{review_target_type}}&target_id={{review_target_id}}`.
  Outcome: `{"success":true,"message":"Eligibility checked successfully"}`.
  Response structure: `{"success":"boolean","message":"string","data":{"can_review":"boolean","interaction_type":"string","interaction_id":"string","has_reviewed":"boolean","existing_review_id":"string","message":"string"}}`.
- **200 OK** — 200 - Cannot review yourself; `Renta.postman_collection.json:21223`. Saved original request: `GET {{apiUrl}}/reviews/eligibility?target_type={{review_target_type}}&target_id={{review_target_id}}`.
  Outcome: `{"success":true,"message":"Eligibility checked successfully"}`.
  Response structure: `{"success":"boolean","message":"string","data":{"can_review":"boolean","has_reviewed":"boolean","message":"string"}}`.
- **400 Bad Request** — 400 - Bad request; `Renta.postman_collection.json:21275`. Saved original request: `GET {{apiUrl}}/reviews/eligibility`.
  Outcome: `{"success":false,"error":"target_type and target_id are required"}`.
  Response structure: `{"success":"boolean","error":"string"}`.

### R178 — Update review

- Folder/module: **Rating And Review**. Source: `Renta.postman_collection.json:21330`; request: `Renta.postman_collection.json:21332`.
- Scope: **Excluded** from admin coverage. Consumer/owner/artisan workflow; no explicit admin operation or selected admin-support dependency.
- Request: **PATCH** `{{apiUrl}}/reviews/{{review_id}}`.
- Path parameters: `{{review_id}}`. URL variable definitions: `[]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `apiUrl`, `review_id`.
- Body mode: `raw`; options: `{"raw":{"language":"json"}}`. Fields/examples below include optional commented fields and Postman templates; credentials/contact literals sanitized.

```text
{
    "rating": "", // optional
    "headline": "", // optional
    "review": "", // optional
    "sub_ratings": [] // optional
}
```

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **400 Bad Request** — 400 - Bad request; `Renta.postman_collection.json:21356`. Saved original request: `PATCH {{apiUrl}}/reviews/{{review_id}}`.
  Outcome: `{"success":false,"error":"Invalid request payload"}`.
  Response structure: `{"success":"boolean","error":"string"}`.

### R179 — Create Review

- Folder/module: **Rating And Review**. Source: `Renta.postman_collection.json:21398`; request: `Renta.postman_collection.json:21400`.
- Scope: **Excluded** from admin coverage. Consumer/owner/artisan workflow; no explicit admin operation or selected admin-support dependency.
- Request: **POST** `{{apiUrl}}/reviews`.
- Path parameters: none explicit. URL variable definitions: `[]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `apiUrl`, `review_target_id`, `review_target_type`.
- Description/validation source: `Renta.postman_collection.json:21421`. Example presence alone does not establish requiredness.
- Documented access/validation notes (selected prose/table rows, no inferred schema):

  > ### Authentication
  > Requires a valid bearer token (via the `access_token` variable).
  > | Field | Type | Required | Description |
  > | `sub_ratings` | object | No | Optional breakdown of ratings by category. |
  > - A review can only be submitted after a verified interaction (e.g. a completed inspection).
  > - The `sub_ratings` field is optional but recommended for a more detailed review.

- Body mode: `raw`; options: `{"raw":{"language":"json"}}`. Fields/examples below include optional commented fields and Postman templates; credentials/contact literals sanitized.

```text
{
  "target_type": "{{review_target_type}}",
  "target_id": "{{review_target_id}}",
  "rating": 4.5,
  "headline": "Great property and location",
  "review": "The property was clean, comfortable, and exactly as described. The location was also convenient.",
  "sub_ratings": {
    "cleanliness": 5,
    "location": 4,
    "communication": 5,
    "value": 4
  } // optional
}
```

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **201 Created** — 200 - success; `Renta.postman_collection.json:21424`. Saved original request: `POST {{apiUrl}}/reviews`.
  Outcome: `{"success":true,"message":"Review submitted successfully"}`.
  Response structure: `{"success":"boolean","message":"string","data":{"id":"string","reviewer_id":"string","reviewer_name":"string","target_type":"string","target_id":"string","interaction_type":"string","interaction_id":"string","is_verified_interaction":"boolean","rating":"number","headline":"string","review":"string","is_flagged":"boolean","created_at":"string","updated_at":"string"}}`.
- **400 Bad Request** — 400 - Bad request; `Renta.postman_collection.json:21472`. Saved original request: `POST {{apiUrl}}/reviews`.
  Outcome: `{"success":false,"error":"Invalid request body"}`.
  Response structure: `{"success":"boolean","error":"string"}`.
- **400 Bad Request** — 400 - Invalid types; `Renta.postman_collection.json:21511`. Saved original request: `POST {{apiUrl}}/reviews`.
  Outcome: `{"success":false,"error":"invalid target type; must be listing, agent, service_provider, or landlord"}`.
  Response structure: `{"success":"boolean","error":"string"}`.
- **403 Forbidden** — 403 - forbidden; `Renta.postman_collection.json:21559`. Saved original request: `POST {{apiUrl}}/reviews`.
  Outcome: `{"success":false,"error":"you do not have a verified interaction allowing you to review this entity"}`.
  Response structure: `{"success":"boolean","error":"string"}`.
- **500 Internal Server Error** — 500 - listing not found; `Renta.postman_collection.json:21607`. Saved original request: `POST {{apiUrl}}/reviews`.
  Outcome: `{"success":false,"error":"property listing not found"}`.
  Response structure: `{"success":"boolean","error":"string"}`.

### R180 — DELETE Review

- Folder/module: **Rating And Review**. Source: `Renta.postman_collection.json:21657`; request: `Renta.postman_collection.json:21659`.
- Scope: **Excluded** from admin coverage. Consumer/owner/artisan workflow; no explicit admin operation or selected admin-support dependency.
- Request: **DELETE** `{{apiUrl}}/reviews/{{review_id}}`.
- Path parameters: `{{review_id}}`. URL variable definitions: `[]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `apiUrl`, `review_id`.
- Request body: none documented.

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **404 Not Found** — 404 - Not found; `Renta.postman_collection.json:21674`. Saved original request: `DELETE {{apiUrl}}/reviews/{{review_id}}`.
  Outcome: `{"success":false,"error":"review not found"}`.
  Response structure: `{"success":"boolean","error":"string"}`.

### R181 — Flag review

- Folder/module: **Rating And Review**. Source: `Renta.postman_collection.json:21716`; request: `Renta.postman_collection.json:21718`.
- Scope: **Excluded** from admin coverage. Consumer/owner/artisan workflow; no explicit admin operation or selected admin-support dependency.
- Request: **POST** `{{apiUrl}}/reviews/{{review_id}}/flag`.
- Path parameters: `{{review_id}}`. URL variable definitions: `[]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `$randomCatchPhraseDescriptor`, `apiUrl`, `review_id`.
- Body mode: `raw`; options: `{"raw":{"language":"json"}}`. Fields/examples below include optional commented fields and Postman templates; credentials/contact literals sanitized.

```text
{
    "reason": "{{$randomCatchPhraseDescriptor}}"
}
```

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **400 Bad Request** — 400 - Bad request; `Renta.postman_collection.json:21743`. Saved original request: `POST {{apiUrl}}/reviews/{{review_id}}/flag`.
  Outcome: `{"success":false,"error":"Invalid request payload"}`.
  Response structure: `{"success":"boolean","error":"string"}`.
- **400 Bad Request** — 400 - Empty review; `Renta.postman_collection.json:21784`. Saved original request: `POST {{apiUrl}}/reviews/{{review_id}}/flag`.
  Outcome: `{"success":false,"error":"reason for reporting this review is required"}`.
  Response structure: `{"success":"boolean","error":"string"}`.
- **200 OK** — 200 - Success; `Renta.postman_collection.json:21834`. Saved original request: `POST {{apiUrl}}/reviews/{{review_id}}/flag`.
  Outcome: `{"success":true,"message":"Review reported for moderation"}`.
  Response structure: `{"success":"boolean","message":"string"}`.

### R182 — Respond to review

- Folder/module: **Rating And Review**. Source: `Renta.postman_collection.json:21886`; request: `Renta.postman_collection.json:21888`.
- Scope: **Excluded** from admin coverage. Consumer/owner/artisan workflow; no explicit admin operation or selected admin-support dependency.
- Request: **POST** `{{apiUrl}}/reviews/{{review_id}}/response`.
- Path parameters: `{{review_id}}`. URL variable definitions: `[]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `apiUrl`, `review_id`.
- Body mode: `raw`; options: `{"raw":{"language":"json"}}`. Fields/examples below include optional commented fields and Postman templates; credentials/contact literals sanitized.

```text
{
    "response_text": "fire tho! ready to cop this bad boy up!"
}
```

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **200 OK** — 200 - Success; `Renta.postman_collection.json:21913`. Saved original request: `POST {{apiUrl}}/reviews/{{review_id}}/response`.
  Outcome: `{"success":true,"message":"Response posted successfully"}`.
  Response structure: `{"success":"boolean","message":"string","data":{"id":"string","reviewer_id":"string","reviewer_name":"string","target_type":"string","target_id":"string","interaction_type":"string","interaction_id":"string","is_verified_interaction":"boolean","rating":"number","headline":"string","review":"string","response_text":"string","responded_at":"string","is_flagged":"boolean","created_at":"string","updated_at":"string"}}`.
- **400 Bad Request** — 400 - Bad request; `Renta.postman_collection.json:21963`. Saved original request: `GET {{apiUrl}}/reviews/{{review_id}}/response`.
  Outcome: `{"success":false,"error":"invalid target type; must be listing, agent, service_provider, or landlord"}`.
  Response structure: `{"success":"boolean","error":"string"}`.
- **404 Not Found** — 404 - Not found; `Renta.postman_collection.json:22004`. Saved original request: `POST {{apiUrl}}/reviews/{{review_target_id}}/response`.
  Outcome: `{"success":false,"error":"review not found"}`.
  Response structure: `{"success":"boolean","error":"string"}`.
- **403 Forbidden** — 403 - Unauthorized; `Renta.postman_collection.json:22054`. Saved original request: `POST {{apiUrl}}/reviews/{{review_id}}/response`.
  Outcome: `{"success":false,"error":"only the reviewed person or property owner can respond to this review"}`.
  Response structure: `{"success":"boolean","error":"string"}`.

### R183 — Assign Customer Custom Referral Code

- Folder/module: **REFERRAL AND MANAGEMENT/ADMIN**. Source: `Renta.postman_collection.json:22114`; request: `Renta.postman_collection.json:22116`.
- Scope: **Admin-specific**; normalized group `PATCH /admin/users/:id/referral-code`; status **Partially implemented**. All aliases: R183.
- Request: **PATCH** `{{apiUrl}}/admin/users/{{TARGET_USER_ID}}/referral-code`.
- Path parameters: `{{TARGET_USER_ID}}`. URL variable definitions: `[]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `TARGET_USER_ID`, `apiUrl`.
- Description/validation source: `Renta.postman_collection.json:22140`. Example presence alone does not establish requiredness.
- Documented access/validation notes (selected prose/table rows, no inferred schema):

  > Enables administrators to assign personalized vanity or promoter referral codes to users/influencers.
  > - **Route**: `PATCH /api/v1/admin/users/{id}/referral-code`
  > - **Authentication**: Admin only

- Body mode: `raw`; options: `{"raw":{"language":"json"}}`. Fields/examples below include optional commented fields and Postman templates; credentials/contact literals sanitized.

```text
{
    "referral_code": "PROMOTER-VIP-2026",
    "reason": "Promoter influencer partnership contract agreement" // optional
}
```

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **403 Forbidden** — 403 - forbidden; `Renta.postman_collection.json:22143`. Saved original request: `PATCH {{apiUrl}}/admin/users/{{TARGET_USER_ID}}/referral-code`.
  Outcome: `{"success":false,"error":"Forbidden: insufficient permissions"}`.
  Response structure: `{"success":"boolean","error":"string"}`.
- **200 OK** — 200 - Success; `Renta.postman_collection.json:22194`. Saved original request: `PATCH {{apiUrl}}/admin/users/{{TARGET_USER_ID}}/referral-code`.
  Outcome: `{"success":true,"message":"User referral code updated successfully"}`.
  Response structure: `{"success":"boolean","message":"string","data":{"referral_code":"string"}}`.

### R184 — Get All User referrals

- Folder/module: **REFERRAL AND MANAGEMENT**. Source: `Renta.postman_collection.json:22249`; request: `Renta.postman_collection.json:22251`.
- Scope: **Excluded** from admin coverage. Consumer/owner/artisan workflow; no explicit admin operation or selected admin-support dependency.
- Request: **GET** `{{apiUrl}}/user/referrals`.
- Path parameters: none explicit. URL variable definitions: `[]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `apiUrl`.
- Request body: none documented.

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **200 OK** — 200 - Success; `Renta.postman_collection.json:22266`. Saved original request: `GET {{apiUrl}}/user/referrals`.
  Outcome: `{"success":true,"message":"Referrals retrieved successfully"}`.
  Response structure: `{"success":"boolean","message":"string","data":{"referral_code":"string","summary":{"total_referrals":"integer","pending_count":"integer","qualified_count":"integer","total_reward_disbursed":"integer","currency":"string"},"referrals":["<empty; item shape unspecified>"],"pagination":{"page":"integer","limit":"integer","total_items":"integer","total_pages":"integer"}}}`.

### R185 — HEALTH CHECK

- Folder/module: **(root)**. Source: `Renta.postman_collection.json:22310`; request: `Renta.postman_collection.json:22312`.
- Scope: **Shared supporting**; normalized group `GET /health`; status **UI only/mock**. All aliases: R185.
- Request: **GET** `{{baseUrl}}/health`.
- Path parameters: none explicit. URL variable definitions: `[]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `baseUrl`.
- Request body: none documented.

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **200 OK** — SUCCESS; `Renta.postman_collection.json:22326`. Saved original request: `GET {{baseUrl}}/health`.
  Outcome: `{"success":true,"message":"Server is healthy"}`.
  Response structure: `{"success":"boolean","message":"string","data":{"status":"string"}}`.

### R186 — DELETE ACCOUNT

- Folder/module: **(root)**. Source: `Renta.postman_collection.json:22399`; request: `Renta.postman_collection.json:22401`.
- Scope: **Shared supporting**; normalized group `DELETE /user/account`; status **Missing**. All aliases: R186.
- Request: **DELETE** `{{apiUrl}}/user/account`.
- Path parameters: none explicit. URL variable definitions: `[]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `apiUrl`, `password`.
- Body mode: `raw`; options: `{"raw":{"language":"json"}}`. Fields/examples below include optional commented fields and Postman templates; credentials/contact literals sanitized.

```text
{
    "password": "{{password}}",
    "reason": "I have fufilled my purpose!" // optional
}
```

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **200 OK** — 200 - ACCOUNT REVOKED SUCCESS; `Renta.postman_collection.json:22425`. Saved original request: `DELETE {{apiUrl}}/user/account`.
  Outcome: `{"success":true,"message":"Account successfully deleted and all sessions revoked"}`.
  Response structure: `{"success":"boolean","message":"string"}`.
- **404 Not Found** — 404 - User Not Found; `Renta.postman_collection.json:22470`. Saved original request: `DELETE {{apiUrl}}/user/account`.
  Outcome: `{"success":false,"error":"user not found"}`.
  Response structure: `{"success":"boolean","error":"string"}`.

### R187 — RESTORE DELETED ACCOUNT

- Folder/module: **(root)**. Source: `Renta.postman_collection.json:22517`; request: `Renta.postman_collection.json:22519`.
- Scope: **Shared supporting**; normalized group `POST /auth/restore-account`; status **Missing**. All aliases: R187.
- Request: **POST** `{{apiUrl}}/auth/restore-account`.
- Path parameters: none explicit. URL variable definitions: `[]`.
- Query parameters (including disabled documented examples): `[]`.
- Authentication: bearer (token={{access_token}}); inherited collection/folder configuration. Explicit headers: `[]`. Public/role exceptions must follow the description, not inherited bearer metadata alone.
- Request template/environment dependencies: `apiUrl`, `password`.
- Body mode: `raw`; options: `{"raw":{"language":"json"}}`. Fields/examples below include optional commented fields and Postman templates; credentials/contact literals sanitized.

```text
{
    "email": "example@example.com", // landlord
    "password": "{{password}}"
}
```

Saved responses (every example retained; shape is observational, not a guarantee of required fields):

- **200 OK** — 200 - Success; `Renta.postman_collection.json:22543`. Saved original request: `POST {{apiUrl}}/auth/restore-account`.
  Outcome: `{"success":true,"message":"Account successfully restored and logged in"}`.
  Response structure: `{"success":"boolean","message":"string","data":{"access_token":"string","refresh_token":"string","token_type":"string","expires_at":"integer","user":{"id":"string","full_name":"string","email":"string","phone_number":"string","role":"string","status":"string","referral_code":"string","referred_by":"string","is_phone_verified":"boolean","is_email_verified":"boolean","email_verified_at":"string","profile":{"id":"string","user_id":"string","country":"string","state":"string","lga":"string","id_type":"string","id_number":"string","verification_status":"string","created_at":"string","updated_at":"string"},"created_at":"string","updated_at":"string"}}}`.
- **401 Unauthorized** — 401 - Unauthorized; `Renta.postman_collection.json:22600`. Saved original request: `POST {{apiUrl}}/auth/restore-account`.
  Outcome: `{"success":false,"error":"Invalid email or password"}`.
  Response structure: `{"success":"boolean","error":"string"}`.
- **400 Bad Request** — 400 - Bad request; `Renta.postman_collection.json:22657`. Saved original request: `POST {{apiUrl}}/auth/restore-account`.
  Outcome: `{"success":false,"error":"Account is currently active and not deleted"}`.
  Response structure: `{"success":"boolean","error":"string"}`.


## Appendix B. Audit verification

- Recursively parsed **187** requests; Appendix A contains each ID exactly once.
- Deduplicated to **168** routable method/path pairs plus **1** conflicting placeholder; **74** matrix rows cover **84** original entries, with all **32** original admin-specific entries represented.
- Verified the seven exclusive status counts sum to **74** and module/status subtotals reconcile. Duplicate and excluded requests retain original source/contract metadata.
- Validated **337** matrix code references against existing files and line bounds, and generated collection references from parsed JSON node offsets.
- Inspected saved response originalRequest methods/URLs as well as active requests; the unflag conflict is explicitly reported.
- Rechecked source callers and both route handlers; no test/spec suite or test script exists. No lint/build/live API tests were run because the requested deliverable is a report only.
- Current collection SHA-256 remains `2902ad03532c585d66a95233db4e97ba6ba16d5954a8272cafb9416d9fd278ad`.
- Verified all tracked application-source and collection bytes against current HEAD: no differences. Final Git status contains only the new `audit-reports/` directory, holding this report, relative to the externally updated HEAD. All 187 inventory IDs, 74 matrix row widths, fenced examples, and source-reference bounds were also checked.


**Stop point:** audit delivered; application code and collection are unchanged by this work. Only **T1** is recommended for first implementation approval. No implementation task has been started.

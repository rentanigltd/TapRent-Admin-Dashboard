
**Message to Backend Dev:**

Hi, we just audited the Admin endpoints in `TapRent.postman_collection.json` and spotted a few quick fixes to look at on the backend / Postman collection:

**Backend fixes:**
1. **`PUT /api/v1/admin/billing/inspection-fee-settings`** — On `200`, the success message currently says `"Inspection fee settings retrieved successfully"` instead of `"updated successfully"`.
2. **`POST /api/v1/admin/reports/:id/notes`** — Returns Go zero-value timestamp `"created_at": "0001-01-01T00:00:00Z"` on the created note object.
3. **`POST /api/v1/legal/documents/:documentId/approve`** — Returns HTTP `400` (`"document not found"`) instead of `404` (unlike `GET /legal/documents/:documentId/review` which returns `404`).
4. **`PATCH /api/v1/admin/support/tickets/:id/status`** — There is a saved `500` error (`"Failed to update support ticket status"`) in the collection; please check if an invalid status value or missing ticket is hitting a `500` instead of a `400`/`404`.

**Postman collection cleanup (optional, helps keep docs accurate):**
- **`ADMIN → Review Management → Unflag a review by review id`** currently has method `GET` and an empty URL in the collection (the saved response shows it should be `POST {{apiUrl}}/admin/reviews/{{review_id}}/unflag`).
- A few endpoints are missing `200`/`201` success examples (`PATCH /admin/users/:id/role`, `POST /admin/inspections/:id/refund-review`, `POST /admin/support/tickets/:id/claim`, `POST /finance/transactions/:id/retry-transfer`, and the 3 Legal document review/approve/disapprove endpoints).

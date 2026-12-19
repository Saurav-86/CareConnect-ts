# Backend API contract used by the frontend

Base URL: `VITE_API_URL` (default example: `http://localhost:4000/api/v1`). All authenticated JSON requests use `Authorization: Bearer <JWT>`. User-facing role `Caregiver` is sent as `VENDOR`; caregiver endpoints remain under `/vendor`.

Error responses have shape `{ "error": { "code": string, "message": string } }`. Request validation errors use `VALIDATION_ERROR`; Prisma unique violations use `CONFLICT`. No backend response includes field-level error paths.

## Auth (`/auth`)

| Method and path | Auth / role | Request | Response | Error codes |
|---|---|---|---|---|
| `POST /auth/register` | Public | `{ name, email, password, role: CUSTOMER\|VENDOR, phone?, address? }` | `201 { id, name, email, role, status }` | `VALIDATION_ERROR`, `CONFLICT`, `INTERNAL_ERROR` |
| `POST /auth/login` | Public | `{ email, password }` | `{ token, user: { id, name, email, role, status } }` | `VALIDATION_ERROR`, `INVALID_CREDENTIALS`, `ACCOUNT_INACTIVE` |
| `POST /auth/google` | Public | `{ idToken, role?: CUSTOMER\|VENDOR }` | `{ roleRequired: true }` or `{ token, user }` | `VALIDATION_ERROR`, `INVALID_GOOGLE_TOKEN`, `GOOGLE_AUTH_NOT_CONFIGURED`, `ACCOUNT_INACTIVE`, `INTERNAL_ERROR` |
| `POST /auth/logout` | Authenticated | No body | `204` | `UNAUTHORIZED`, `ACCOUNT_INACTIVE` |
| `GET /auth/me` | Authenticated | No body | `{ id, name, email, role, status }` | `UNAUTHORIZED`, `ACCOUNT_INACTIVE` |

`phone` and `address` are optional in the current Zod schema, although the frontend collects them as requested by the design specification. Register does not issue a token.

## Caregiver verification (`/vendor`)

| Method and path | Auth / role | Request | Response | Error codes |
|---|---|---|---|---|
| `POST /vendor/profile` | `VENDOR` | `{ panNumber: 9 digits, dateOfBirth: YYYY-MM-DD }` | Profile: `{ id, panNumber, dateOfBirth, suspended, ratingAvg, createdAt, updatedAt }` | `UNAUTHORIZED`, `FORBIDDEN`, `VALIDATION_ERROR`, `UNDERAGE`, `CONFLICT` |
| `GET /vendor/profile` | `VENDOR` | No body | Same profile shape | `UNAUTHORIZED`, `FORBIDDEN`, `VENDOR_PROFILE_NOT_FOUND` |
| `POST /vendor/documents` | `VENDOR`, multipart | `docType`, `file`; optional `section` only for `QUALIFICATION` | `{ id, docType, section, fileSize, uploadedAt, fileUrl }` | `UNAUTHORIZED`, `FORBIDDEN`, `INVALID_FILE`, `INVALID_FILE_TYPE`, `VALIDATION_ERROR`, `VENDOR_PROFILE_NOT_FOUND`, `INTERNAL_ERROR` |
| `GET /vendor/documents` | `VENDOR` | No body | `[{ id, docType, section, mimeType, size, uploadedAt, fileUrl }]` | `UNAUTHORIZED`, `FORBIDDEN`, `VENDOR_PROFILE_NOT_FOUND` |
| `GET /vendor/documents/:id/file` | `VENDOR` or `ADMIN` | UUID in path | Private inline file response | `UNAUTHORIZED`, `FORBIDDEN`, `DOCUMENT_NOT_FOUND`, `INVALID_FILE_PATH`, `INTERNAL_ERROR` |
| `POST /vendor/sections/:section/apply` | `VENDOR` | Section path: `ELDERLY` or `BABYSITTING`; no body | Created section with Prisma section fields including `id`, `vendorId`, `section`, `status`, `attemptCount`, `submittedAt` | `UNAUTHORIZED`, `FORBIDDEN`, `VENDOR_PROFILE_NOT_FOUND`, `INCOMPLETE_DOCUMENTS`, `SECTION_ALREADY_APPLIED`, `USE_RESUBMIT`, `SECTION_REVOKED`, `INTERNAL_ERROR` |
| `POST /vendor/sections/:section/resubmit` | `VENDOR` | Section path; no body | Updated section with Prisma section fields including `status`, incremented `attemptCount`, `submittedAt` | `UNAUTHORIZED`, `FORBIDDEN`, `VENDOR_PROFILE_NOT_FOUND`, `SECTION_NOT_FOUND`, `SECTION_REVOKED`, `INVALID_SECTION_STATE`, `RESUBMIT_LIMIT_REACHED`, `INTERNAL_ERROR` |
| `GET /vendor/sections` | `VENDOR` | No body | `[{ id, section, status, attemptCount, rejectionReason, revokeReason, qualified }]` | `UNAUTHORIZED`, `FORBIDDEN`, `VENDOR_PROFILE_NOT_FOUND` |

Document uploads accept JPG, PNG or PDF up to 5 MiB. `QUALIFICATION` requires `section`; identity documents must omit it. The frontend attaches qualification evidence to `ELDERLY`, as specified for the Qualified badge.

## Admin verification (`/admin`)

| Method and path | Auth / role | Request | Response | Error codes |
|---|---|---|---|---|
| `GET /admin/verifications` | `ADMIN` | Optional query `status`, `section`, `page` (default 1), `limit` (default 20, max 100) | `{ data: [{ id, vendorName, section, submittedAt, attempt, status }], meta: { page, limit, total, totalPages } }` | `UNAUTHORIZED`, `ACCOUNT_INACTIVE`, `FORBIDDEN`, `VALIDATION_ERROR` |
| `GET /admin/verifications/:id` | `ADMIN` | Section application UUID | `{ id, vendorName, email, panNumber, dateOfBirth, section, status, attempt, rejectionReason, revokeReason, qualified, documents: [{ id, docType, section, fileUrl }] }` | `UNAUTHORIZED`, `ACCOUNT_INACTIVE`, `FORBIDDEN`, `VERIFICATION_NOT_FOUND`, `VALIDATION_ERROR` |
| `POST /admin/verifications/:id/approve` | `ADMIN` | `{ qualified?: boolean }` | Updated Prisma section record | `UNAUTHORIZED`, `ACCOUNT_INACTIVE`, `FORBIDDEN`, `VERIFICATION_NOT_FOUND`, `VALIDATION_ERROR`, `INVALID_STATE_TRANSITION` |
| `POST /admin/verifications/:id/reject` | `ADMIN` | `{ reason: non-empty string, max 500 }` | Updated Prisma section record | `UNAUTHORIZED`, `ACCOUNT_INACTIVE`, `FORBIDDEN`, `VERIFICATION_NOT_FOUND`, `VALIDATION_ERROR`, `INVALID_STATE_TRANSITION` |
| `POST /admin/verifications/:id/revoke` | `ADMIN` | `{ reason: non-empty string, max 500 }` | Updated Prisma section record | `UNAUTHORIZED`, `ACCOUNT_INACTIVE`, `FORBIDDEN`, `VERIFICATION_NOT_FOUND`, `VALIDATION_ERROR`, `INVALID_STATE_TRANSITION` |

The queue has no search or qualification fields; search is client-side over the fetched page and qualification is shown as `—`. IDs remain UUIDs for API requests and are shortened only for display. Detail responses include full PAN; the UI masks it by default and offers an explicit reveal control.

## Public pages and contact

| Method and path | Auth / role | Request | Response | Error codes |
|---|---|---|---|---|
| `GET /pages/about` | Public | No body | `{ title, content }` | None defined |
| `GET /pages/privacy` | Public | No body | `{ title, content }` | None defined |
| `POST /contact` | Public | `{ name, email, message }` (name max 100, message max 2000) | `202 { accepted: true }` | `VALIDATION_ERROR`, `INTERNAL_ERROR` |

The contact API has no `subject`; the UI prepends the subject to the message. The backend currently logs the contact name, email and message; frontend code does not log submitted values.

## Shared errors

The backend auth middleware and error handler also emit `UNAUTHORIZED`, `ACCOUNT_INACTIVE`, `FORBIDDEN`, `CONFLICT`, `VALIDATION_ERROR`, and `INTERNAL_ERROR` as appropriate. Validation errors contain only the first message, not a field path.

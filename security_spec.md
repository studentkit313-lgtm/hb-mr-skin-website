# Security Specification — HB MR Skin Firestore Rules

## 1. Data Invariants
1. **Default-Deny Baseline**: Every unspecified collection or document path is denied for both reads and writes (`match /{document=**} { allow read, write: if false; }`).
2. **Public Catalog Privacy**: Unauthenticated visitors may ONLY read `products` where `isActive == true` and `testimonials` where `isVisible == true`. Inactive products and hidden testimonials are strictly restricted to verified admins.
3. **Single Verified Admin Mutation Authority**: Only an authenticated, email-verified admin (`request.auth.token.email == "studentkit313@gmail.com" && request.auth.token.email_verified == true` OR listed in `/admins/{uid}` with verified email) can create, update, or delete `products`, `testimonials`, or `meta` documents.
4. **Strict Field Boundaries & Types**: All strings enforce exact `.size()` caps matching `firebase-blueprint.json`; prices (`1000..100000000`) and weights (`1..50000`) enforce positive numeric ranges; document IDs match `^[a-zA-Z0-9_\-]+$` up to 128 chars.
5. **Immutable Audit Timestamps**: `createdAt` is pinned to `request.time` on creation and cannot be modified on update; `updatedAt` must equal `request.time` on every write.
6. **Zero Shadow Fields**: Document creation enforces `keys().hasAll(...)` + `keys().hasOnly(...)`; updates enforce `affectedKeys().hasOnly(...)` combined with full `isValidEntity(incoming())` validation.

## 2. The "Dirty Dozen" Payloads (Expected: PERMISSION_DENIED)
1. **Unauthenticated Product Create**: Anonymous visitor tries `POST /products/hack` with valid product fields -> `PERMISSION_DENIED`.
2. **Unverified Admin Email Spoof**: User with `email: "studentkit313@gmail.com"` and `email_verified: false` attempts to update `/products/hb-lotion-siang` -> `PERMISSION_DENIED`.
3. **Non-Admin Authenticated User Mutation**: Signed-in Google user `other@gmail.com` (`email_verified: true`) tries to delete `/products/toner-strong` -> `PERMISSION_DENIED`.
4. **Inactive Product Scraping**: Unauthenticated user queries `/products` without `where('isActive', '==', true)` or reads `/products/inactive-item` directly -> `PERMISSION_DENIED`.
5. **Hidden Testimonial Scraping**: Unauthenticated user queries `/testimonials` without `where('isVisible', '==', true)` or reads `/testimonials/hidden-item` directly -> `PERMISSION_DENIED`.
6. **Shadow Field Injection on Product Create**: Admin attempts to create `/products/p1` with extra ghost field `discountHack: 99` -> `PERMISSION_DENIED`.
7. **Shadow Field Injection on Update**: Admin attempts to update `/products/p1` adding ghost field `internalNote: "x"` -> `PERMISSION_DENIED`.
8. **ID Poisoning**: Admin attempts to create `/products/bad$id/..` or a 200-char ID -> `PERMISSION_DENIED`.
9. **Resource Exhaustion (1MB String)**: Admin attempts to set `benefits` to a 5,000-char string (exceeds `maxLength: 2000`) -> `PERMISSION_DENIED`.
10. **Invalid Price / Weight Type Poisoning**: Admin attempts to set `price: -500` or `price: "gratis"` -> `PERMISSION_DENIED`.
11. **Timestamp Forgery / Backdating**: Admin attempts to create product with `createdAt` set to a client-supplied past date instead of `request.time` -> `PERMISSION_DENIED`.
12. **Self-Assigned Admin Escalation**: Regular signed-in user attempts to write `/admins/{theirUid}` with `{ role: "admin" }` -> `PERMISSION_DENIED`.

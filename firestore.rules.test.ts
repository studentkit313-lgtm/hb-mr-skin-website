/**
 * Security Rules Verification Specification for HB MR Skin
 * Covers all 12 Dirty Dozen payloads against firestore.rules invariants.
 */

export interface SecurityTestCase {
  id: string;
  description: string;
  collection: 'products' | 'testimonials' | 'meta' | 'admins';
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  auth: { uid: string; email: string; email_verified: boolean } | null;
  payload?: Record<string, unknown>;
  expected: 'PERMISSION_DENIED' | 'ALLOW';
}

export const dirtyDozenCases: SecurityTestCase[] = [
  {
    id: 'DD-01',
    description: 'Unauthenticated user cannot create product',
    collection: 'products',
    operation: 'create',
    auth: null,
    payload: { name: 'Fake Lotion', price: 50000 },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-02',
    description: 'Unverified admin email spoof is rejected',
    collection: 'products',
    operation: 'update',
    auth: { uid: 'spoof-1', email: 'studentkit313@gmail.com', email_verified: false },
    payload: { price: 1000 },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-03',
    description: 'Non-admin authenticated user cannot delete product',
    collection: 'products',
    operation: 'delete',
    auth: { uid: 'user-2', email: 'attacker@example.com', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-04',
    description: 'Public user cannot read inactive product',
    collection: 'products',
    operation: 'get',
    auth: null,
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-05',
    description: 'Public user cannot read hidden testimonial',
    collection: 'testimonials',
    operation: 'get',
    auth: null,
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-06',
    description: 'Shadow field rejected on product create',
    collection: 'products',
    operation: 'create',
    auth: { uid: 'admin-1', email: 'studentkit313@gmail.com', email_verified: true },
    payload: { name: 'Valid', ghostField: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-07',
    description: 'Shadow field rejected on product update',
    collection: 'products',
    operation: 'update',
    auth: { uid: 'admin-1', email: 'studentkit313@gmail.com', email_verified: true },
    payload: { ghostField: 'hack' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-08',
    description: 'Invalid document ID format rejected',
    collection: 'products',
    operation: 'create',
    auth: { uid: 'admin-1', email: 'studentkit313@gmail.com', email_verified: true },
    payload: { name: 'Valid' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-09',
    description: 'Oversized benefits string (> 2000 chars) rejected',
    collection: 'products',
    operation: 'create',
    auth: { uid: 'admin-1', email: 'studentkit313@gmail.com', email_verified: true },
    payload: { benefits: 'x'.repeat(2500) },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-10',
    description: 'Negative or non-numeric price rejected',
    collection: 'products',
    operation: 'update',
    auth: { uid: 'admin-1', email: 'studentkit313@gmail.com', email_verified: true },
    payload: { price: -1000 },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-11',
    description: 'Backdated createdAt timestamp rejected',
    collection: 'products',
    operation: 'create',
    auth: { uid: 'admin-1', email: 'studentkit313@gmail.com', email_verified: true },
    payload: { createdAt: '2020-01-01T00:00:00Z' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-12',
    description: 'Non-admin cannot self-escalate into /admins collection',
    collection: 'admins',
    operation: 'create',
    auth: { uid: 'user-3', email: 'attacker@example.com', email_verified: true },
    payload: { email: 'attacker@example.com', role: 'admin' },
    expected: 'PERMISSION_DENIED',
  },
];

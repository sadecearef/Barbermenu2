# Security Specification — Barber Shop Firestore Rules

## 1. Data Invariants
1. **Strict Admin Gate**: Only a user signed in with email `arefvozz@gmail.com` AND `email_verified == true` has administrative privileges (`isAdmin()`).
2. **Self-Role Escalation Prevention**: Users creating their own `/users/{uid}` document MUST set `role: 'customer'` and CANNOT modify `role` on update.
3. **PII Isolation**: `/users/{uid}` and `/bookings/{bookingId}` contain customer PII (`email`, `phone`, `customerName`). Read/list access is strictly restricted to the owning `userId == request.auth.uid` or `isAdmin()`.
4. **Atomic Double-Booking Lock (Zero-PII Availability)**: `/booking_slots/{slotId}` stores only `{ slotId, barberId, date, time, bookingId, status: 'reserved', createdAt }` with zero PII. Its document ID MUST match `${barberId}__${date}__${HHMM}` and it can ONLY be created atomically alongside `/bookings/{bookingId}` via `existsAfter`/`getAfter`.
5. **Catalog Protection**: `/barbers` and `/services` can only be created, modified, or deleted by `isAdmin()`.
6. **Terminal State Lock**: Once a booking transitions to `'cancelled'` or `'completed'`, non-admin customers cannot alter it again.
7. **Temporal Integrity**: All `createdAt` and `updatedAt` fields must equal `request.time`.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Self-Admin Registration**: `POST /users/{uid}` with `{ role: 'admin', ... }` -> DENIED.
2. **Role Escalation Update**: `PATCH /users/{uid}` changing `role` from `'customer'` to `'admin'` -> DENIED.
3. **Other User Profile Read**: User A reads `/users/{userB_uid}` -> DENIED.
4. **Unverified Admin Spoof**: User with `email: 'arefvozz@gmail.com'` and `email_verified: false` reads `/bookings` or writes `/barbers` -> DENIED.
5. **Booking PII Scrape**: User A lists `/bookings` without `where('userId', '==', uid)` -> DENIED.
6. **Impersonated Booking**: User A creates `/bookings/{id}` with `userId: userB_uid` -> DENIED.
7. **Orphan Booking Without Slot Lock**: User A creates `/bookings/{id}` without atomically creating `/booking_slots/{slotId}` -> DENIED.
8. **Slot ID Bypass**: User A creates `/bookings/{id}` with `slotId: 'fake_bypass_id'` instead of `${barberId}__${date}__${HHMM}` -> DENIED.
9. **Shadow Ghost Field**: User A creates `/bookings/{id}` with an extra field `isFree: true` -> DENIED.
10. **Cancelled Booking Resurrection**: Customer updates `/bookings/{id}` from `status: 'cancelled'` back to `'confirmed'` -> DENIED.
11. **Customer Deleting Slot Lock**: User B deletes `/booking_slots/{slotId}` owned by User A -> DENIED.
12. **Oversized ID / String Poisoning**: Client writes a 1500-char string to `notes` or document ID -> DENIED.

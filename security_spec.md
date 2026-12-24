# QR Studio Firestore Security Specification

## 1. Data Invariants
1. **Strict Ownership**: Every document in `/users/{userId}` can only be read or written by the authenticated, email-verified user whose `request.auth.uid == userId`.
2. **QR Code Ownership & Immutability**: Every document in `/qrCodes/{qrId}` belongs to `ownerId == request.auth.uid`. `ownerId` and `createdAt` are immutable after creation.
3. **Temporal Integrity**: `createdAt` on create and `updatedAt` on create/update must strictly equal `request.time`.
4. **No Shadow Fields**: Both `create` and `update` reject any unexpected keys via `keys().hasOnly(...)` and action-scoped `affectedKeys().hasOnly(...)`.
5. **Bounded Types & Sizes**: All document IDs match `^[a-zA-Z0-9_\-]+$` (<= 128 chars), slugs match `^[a-z0-9_\-]+$` (1..64 chars), names are 1..120 chars, `type` and `mode` are strictly allowlisted, `scans` is an integer `>= 0` (and `0` on create, `+1` on scan increment).
6. **Secure List Queries**: `allow list` on `/qrCodes/{qrId}` strictly requires `existing().ownerId == request.auth.uid`; `/users/{userId}` forbids `list` completely to isolate PII.

## 2. The "Dirty Dozen" Attack Payloads (All Must Return PERMISSION_DENIED)
1. **Identity Spoofing on Create**: User A creates `/qrCodes/qr-1` with `ownerId: "user-B"`.
2. **Owner Hijack on Update**: User A updates `/qrCodes/qr-1` changing `ownerId` to `"user-B"`.
3. **Cross-User PII Read**: User A attempts `get` on `/users/user-B`.
4. **Users Collection Scraping**: User A attempts `list` on `/users`.
5. **Unscoped QR List Scraping**: User A attempts `list` on `/qrCodes` without filtering to `ownerId == userA`.
6. **Shadow Field Injection**: User A creates or updates `/qrCodes/qr-1` with extra ghost field `isAdmin: true`.
7. **Unverified Email Write**: Authenticated user with `email_verified: false` attempts to create `/qrCodes/qr-2`.
8. **ID Poisoning**: User A attempts to create `/qrCodes/` with a 200-char or invalid-char document ID (`bad$id!`).
9. **Timestamp Backdating**: User A creates `/qrCodes/qr-3` with client-supplied `createdAt` != `request.time`.
10. **Immutable CreatedAt Tampering**: User A updates `/qrCodes/qr-1` modifying `createdAt`.
11. **Arbitrary Scan Inflation**: User A updates `/qrCodes/qr-1` setting `scans: 999999` instead of `existing().scans + 1`.
12. **Invalid Enum / Value Poisoning**: User A updates `/qrCodes/qr-1` setting `type: "malware"` or `name: <500 char string>`.

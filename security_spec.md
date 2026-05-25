# Security Specification - FIFA 2026 World Cup Predictor

## 1. Data Invariants
- **User Document Invariant**: Every User document must contain a unique `username`, a display `name`, a `createdAt` timestamp, and a `points` score. Once a user's `username` or `name` is set, it cannot be modified to avoid identity impersonation or ranking spoofing.
- **Predictions Document Invariant**: A prediction document must match a registered `userId` (username) and store mapping data for groups and knockout stages. Predictions can only be modified by the matching profile owner.

## 2. The "Dirty Dozen" Payloads (Red Team Attack Benchmarks)

1. **Identity Spoofing - Impersonation**: Attempt to update another user's display name.
2. **Username Hijacking**: Attempt to create a user document with an existing username.
3. **Points Tampering**: Attempt to set or increment one's own leaderboard points directly via client code.
4. **Name Swapping**: Attempt to modify the immutable `name` after creation.
5. **Username Alteration**: Attempt to change the unique immutable `username` in the profile document.
6. **Orphaned Predictions**: Attempt to write predictions for a user ID that does not exist in the `/users/` collection.
7. **Resource Poisoning - Huge String Payload**: Attempt to save a predicted score containing large metadata blocks (e.g. >1KB strings instead of numbers).
8. **Resource Poisoning - Malicious Document ID**: Attempt to create a user document with a malformed ID string containing spaces or malicious sequences (e.g. `../admin`).
9. **Timeline Spoofing**: Attempt to set a custom historical `createdAt` date instead of the automatic `request.time`.
10. **Knockout Stage Overwrite**: Attempt to insert fake teams (non-existent in the actual tournament pool) into the prediction results.
11. **Prediction Hijacking**: Attempt to modify predictions belonging to another user.
12. **Status Shortcut**: Attempt to modify the schema fields of other entities without proper validation.

## 3. Security Rules Blueprint (`firestore.rules`)
Due to the frictionless user model requested by the user (no forced email/Google sign-in, just name/username registration), validation utilizes:
- Unique `username` matching the document path ID.
- Client-side token authentication / matching headers if available, or strict validation of schema structure.
- Preventing updates to immutable fields like `username`, `name`, and `createdAt`.
- Multi-tier write guards.

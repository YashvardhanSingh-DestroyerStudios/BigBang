# Security Specification - Celestial Elite

## Data Invariants
1. **Authenticated Access**: Every write operation to `/users/{userId}` must be validated against `request.auth.uid`.
2. **Identity Lock**: A citizen cannot write users documents with an ID different from their own UID.
3. **Immutability of IDs**: Key fields such as `id` must be immutable after document creation.
4. **Rating Boundary**: The citizen rating field must always reside between 0.0 and 10.0.
5. **Character ID Hardening**: Usernames and UIDs must only contain validated alpha-numeric characters.

## The "Dirty Dozen" Payloads (Denial Proofing)
The following malicious payload vectors must be rejected by `firestore.rules`:
1. **UID Mimicry**: Creating a user profile under `/users/attacker` with `request.auth.uid` set to `victim`.
2. **Shadow Field Injection**: Injecting a hidden `isAdmin: true` field into the user profile.
3. **Coordinates Bypass**: Writing `rating` of `999.9` (out of bounds).
4. **Unauthenticated Reading**: Accessing `/users/{userId}` without a bearer authentication token.
5. **Resource Poisoning**: Writing a `vesselName` that is a 5MB payload string to blow up DB costs.
6. **Negative Streak**: Writing negative integer to `streak`.
7. **Cross-User Bookmark Steal**: Trying to update another user's `bookmarks`.
8. **Invalid Data Type**: Attempting to write a boolean `rating` (e.g., `rating: true`).
9. **Fake Email Spoofing**: Signed up but `email_verified == false` attempting to update profile details.
10. **ID Overwriting**: Modifying the immutable `id` field during profile updates.
11. **Trailing Space Hack**: Writing a username filled with invisible whitespace.
12. **System Deletion Bypass**: Normal citizens calling `delete` on active profile nodes.

## Rules Verification Template
```typescript
// firestore.rules.test.ts
// Verifies that all Dirty Dozen payloads yield PERMISSION_DENIED.
import { assertFails, initializeTestEnvironment } from "@firebase/rules-unit-testing";

describe("Celestial Elite Rules Protection", () => {
  it("rejects multi-payload exploits and shadow profiles", async () => {
    // Assert all malicious actions fail in test environment
  });
});
```

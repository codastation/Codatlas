# Security Specification — Coda Human Atlas

## 1. Data Invariants
1. **Strict Ownership Isolation**: Every document in `/users/{userId}/profiles/{profileId}`, `/users/{userId}/snapshots/{snapshotId}`, and `/users/{userId}/customScenarios/{scenarioId}` MUST belong to `userId == request.auth.uid` and require `request.auth.token.email_verified == true`.
2. **Path Variable Hardening**: Single-document `get`, `create`, `update`, and `delete` operations MUST validate `isValidId(userId)` and `isValidId(profileId|snapshotId|scenarioId)`.
3. **Volumetric & Schema Integrity**: `mbtiA` and `mbtiB` must match the exact 16 MBTI types; `relationshipType` (when present) must be one of `casal`, `pais_filhos`, `irmaos`, `amigos`, `trabalho`, `lider_liderado`, `familia_extensa`, `convivencia`; `socialClassA` and `socialClassB` must be one of `baixa`, `media_baixa`, `media`, `media_alta`, `alta`; `cidsA` and `cidsB` must be lists of length `<= 8`; `notes` <= 1000 chars; `nameA`/`nameB` 1..60 chars. `CustomScenario` strings strictly bounded (`title` 1..90, `context` 1..240, `optionA1..optionB2` 1..180, `humanNote` 1..360, `bridge` 1..240).
4. **Immutable Ownership & Timestamps**: `ownerId` and `createdAt` cannot be modified after creation. `createdAt == request.time` on create; `updatedAt == request.time` on update.
5. **No Shadow Fields**: Strict `hasAll()` + `hasOnly()` on create and action-based `affectedKeys().hasOnly()` on update.
6. **Zero Blanket Reads**: `allow list` explicitly checks `resource.data.ownerId == request.auth.uid` and `userId == request.auth.uid`.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Unauthenticated Read/Write**: Reading `/users/uid1/profiles/current` with `auth == null` -> `PERMISSION_DENIED`.
2. **Cross-Tenant Read**: User `uid2` reading `/users/uid1/profiles/current` -> `PERMISSION_DENIED`.
3. **Unverified Email Write**: Authenticated user with `email_verified: false` creating a profile -> `PERMISSION_DENIED`.
4. **Owner Spoofing**: User `uid1` creating `/users/uid1/profiles/current` with `ownerId: "uid2"` -> `PERMISSION_DENIED`.
5. **Shadow / Ghost Field Injection**: Including `isAdmin: true` or `role: "superadmin"` on create or update -> `PERMISSION_DENIED`.
6. **ID Poisoning**: Using a 200-char or regex-violating `profileId` like `../../other` -> `PERMISSION_DENIED`.
7. **Array Exhaustion (Denial of Wallet)**: Passing 9+ items in `cidsA` -> `PERMISSION_DENIED`.
8. **Invalid Array Element Type**: Passing `cidsA: [123]` (non-string) -> `PERMISSION_DENIED`.
9. **MBTI Regex Bypass**: Setting `mbtiA: "XXXX"` -> `PERMISSION_DENIED`.
10. **Notes Volumetric Overflow**: Setting `notes` to 1500 characters -> `PERMISSION_DENIED`.
11. **Timestamp Spoofing**: Sending client timestamp instead of `request.time` for `createdAt` / `updatedAt` -> `PERMISSION_DENIED`.
12. **Immutable Field Mutation**: Updating `ownerId` or `createdAt` on an existing profile -> `PERMISSION_DENIED`.
13. **Invalid Relationship Type Injection**: Setting `relationshipType: "unknown_bond"` -> `PERMISSION_DENIED`.

# Security Specification for Atlas Go SaaS Database

This document details the security contracts, invariants, and threat models for the Firebase Cloud integration in Atlas Go.

## 1. Data Invariants
1. **Plan Ownership & Integrity**: A workout/nutrition plan under `plans/{planId}` can be fetched and read by any client possessing the correct `planId`. Creating or updating a plan requires structural consistency matching the UserPlan schema.
2. **Diary & Tracker Protection**: Tracking diaries located under `tracking/{trackingId}` require fields containing only positive numeric bounds (e.g. weight, volume of hydration).
3. **Temporal Invariants**: All write operations must respect transaction constraints. Timestamps like `createdAt` and `updatedAt` must sync to the verified server timestamp `request.time`.

## 2. The "Dirty Dozen" Malicious Payloads
Here are 12 payload patterns designed to penetrate or corrupt our database that our rules will target and block:

1. **The Poison ID**: Injects 1MB of garbage text into the `planId` to trigger memory leaks.
2. **The Time Machine**: Sets a fake `createdAt` value in the past or future to desynchronize data.
3. **The Shadow Field Insertion**: Appends unauthorized fields like `isAdmin: true` or `proLicense: true` to a plan profile.
4. **The Negative Hydration**: Sends a value of `-5000` to `waterIntakeToday` to drain stats.
5. **The Unbounded Array Bomb**: Sends a `habitsChecked` array containing 5,000 strings to raise processing overheads.
6. **The Weight Spoofing**: Submits a body weight of `-10` kg or `9000` kg to disrupt metrics calculation.
7. **The Missing Required Fields**: Attempts to create a plan without `aiResponse` or `inputs`.
8. **The Immutable Field Mutation**: Overwrites `createdAt` after the initial plan was written.
9. **The Zero-Size Recipe**: Writes an empty meal name to the meal recipe objects.
10. **The PII Blanket Leak**: Tries to scrape user email details using general unconstrained listings.
11. **The Orphaned Tracker**: Creates a daily progress log pointing to a nonexistent user reference.
12. **The Type Injection**: Injecting a boolean where a string item is expected in `supplements`.

## 3. Test Cases (Security Rules Verification Targets)
- Ensure `/databases/{database}/documents/{document=**}` is closed by default.
- Ensure only valid format/sized document IDs are accessed.
- Ensure structure is validated before matching write approval.

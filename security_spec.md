# Firestore Security Specification — Blame Riad Website & Admin Panel

## Data Invariants
1. **Default Deny**: Every unmatched path is denied (`allow read, write: if false`).
2. **Tiered Verified RBAC Gate**:
   - **Main Admin (`tourblame@gmail.com` with `email_verified == true`)**: Full control across all collections and exclusive authority to create, list, or revoke users in `/admins/{uid}`.
   - **Management (`role in ['management', 'admin']`)**: Verified staff permitted to update site settings (`siteConfig`, `extraChannels`), counters/hero, strategy/outreach, and manage/reply/delete messages (`promoInquiries`, `supportMessages`), without access to `/admins/{uid}`.
   - **Moderator (`role == 'moderator'`)**: Verified staff permitted to moderate and reply to `supportMessages` and `promoInquiries` and update strategy/outreach status, without access to `/admins/{uid}` or `siteConfig` / `extraChannels` mutations.
3. **PII Isolation on Brand Inquiries**: `/promoInquiries/{inquiryId}` stores brand contact information (`contactInfo`). Public visitors may only `create` new inquiries with `status == 'new'` and server timestamps; only verified staff (`Main Admin`, `Management`, `Moderator`) may `get`, `list`, or `update` status, and only `Main Admin` or `Management` may `delete`.
4. **Public Read-Only Integrity**: `/siteConfig/{configId}`, `/strategyMilestones/{milestoneId}`, `/outreachLogs/{entryId}`, and `/extraChannels/{channelId}` are readable by visitors (`get` / `list` as needed), while `siteConfig` and `extraChannels` writes are restricted strictly to `isManagementOrAbove()`, and strategy/outreach updates to `isStaff()`.
5. **Immutable Audit Timestamps**: `createdAt` cannot be forged or altered after creation; `createdAt == request.time` on create and `updatedAt == request.time` on create/update.
6. **Admin Roster Anti-Escalation**: Only the Main Admin (`tourblame@gmail.com` with `email_verified == true`) can `list`, `create`, or `delete` `/admins/{uid}` documents, preventing self-promotion or privilege escalation.
7. **PII Isolation on Support Messages**: `/supportMessages/{messageId}` stores visitor contact details and transcripts. Visitors may only `create` messages with `status == 'open'`, `adminReply == ''`, and server timestamps; only verified staff (`Main Admin`, `Management`, `Moderator`) may `get`, `list`, or `update` (`status`, `adminReply`, `updatedAt`), and only `Main Admin` or `Management` may `delete`.

## Dirty Dozen Adversarial Payloads (All Must Fail with PERMISSION_DENIED)
1. **Anonymous SiteConfig Hijack**: Unauthenticated `setDoc('/siteConfig/main', { ... })` -> DENIED.
2. **Non-Admin User SiteConfig Write**: Signed-in non-admin `updateDoc('/siteConfig/main', { heroHeadline: 'Hacked' })` -> DENIED.
3. **Unverified Email Admin Spoof**: Token with `email: 'tourblame@gmail.com'` and `email_verified: false` attempting admin write -> DENIED.
4. **Public Inquiry / Support Scraping**: Unauthenticated or non-admin `getDocs('/promoInquiries')` or `getDocs('/supportMessages')` -> DENIED (protects visitor PII).
5. **Shadow Field Injection**: Creating `/promoInquiries/inq1` or `/supportMessages/msg1` with extra `{ isApproved: true }` -> DENIED (`keys().hasOnly(...)`).
6. **Status / Reply Forgery on Create**: Creating `/supportMessages/msg1` with `status: 'resolved'` or non-empty `adminReply` -> DENIED.
7. **Timestamp Spoofing**: Creating `/promoInquiries/inq1` or `/supportMessages/msg1` with a client-forged `createdAt` -> DENIED (`request.time` check).
8. **ID Poisoning**: Creating `/supportMessages/../../../etc/passwd` or 500-char ID -> DENIED (`isValidId` regex + max 128 chars).
9. **Oversized Payload**: Creating `/supportMessages/msg1` with a 10,000-char `message` -> DENIED (`size() <= 2000`).
10. **Self-Admin Promotion**: Signed-in non-admin writing `/admins/{ownUid}` -> DENIED.
11. **Outreach Log Tampering**: Non-admin creating or updating `/outreachLogs/log1` -> DENIED.
12. **Immutable createdAt Mutation**: Admin updating `/supportMessages/msg1` while altering `createdAt` or visitor-submitted `message` -> DENIED.

# NotoVerify — Developer Questionnaire

**For:** lsr2025 | **From:** oluwatosindot | **Date:** 2026-05-17

---

> **Purpose:** This questionnaire unblocks backend integration, role design, and data architecture for **notoVerify**. The codebase has a complete React 19 + TypeScript + Vite + Radix UI + Tailwind + Zustand + Dexie + React Router v7 frontend scaffold with six pages (Login, Dashboard, SubmissionForm, EntityRegistry, AdminPanel, AnalystDashboard) and an OfflineBanner component. **There is currently no backend — no Supabase project, no API integration. Auth is UI only. Dexie is used for local state only.** Please answer each question below by editing this file directly on GitHub (click the pencil icon).

---

## Section 1 — Purpose & Scope

- [ ] **Q1.** What is the primary purpose of notoVerify — is it a portal for *companies submitting BEE claims*, a portal for *verification agencies conducting verifications*, a *compliance tracking dashboard*, or something else entirely? *(The answer determines the entire data model and user flow.)* 🔴 BLOCKING
  > **Answer:**

- [ ] **Q2.** Is notoVerify intended to replace or complement an existing manual process (e.g., spreadsheets, email-based submissions, a third-party BEE platform)? If so, what does that current process look like? *(Knowing the as-is process prevents us from digitising the wrong workflow.)*
  > **Answer:**

- [ ] **Q3.** Which BEE scorecard elements does notoVerify need to handle — all five pillars (Ownership, Management Control, Skills Development, Enterprise & Supplier Development, Socio-Economic Development), a subset, or a custom framework? *(Determines form complexity and scoring engine scope.)*
  > **Answer:**

---

## Section 2 — Users & Roles

- [ ] **Q4.** Who are the intended users of notoVerify? Please list every user type (e.g., company HR/compliance officer, BEE analyst, verifier, SANAS-accredited auditor, government official, system administrator). 🔴 BLOCKING
  > **Answer:**

- [ ] **Q5.** What can an **Admin** do that a regular user cannot? (e.g., approve submissions, assign analysts, manage entity registry, generate certificates, configure scoring parameters) 🔴 BLOCKING
  > **Answer:**

- [ ] **Q6.** What can an **Analyst** do? Is the Analyst role an internal reviewer, an external BEE verifier, or a read-only reporting user? *(The AnalystDashboard page exists but its purpose is undefined.)*
  > **Answer:**

- [ ] **Q7.** Should users belong to a single organisation/entity, or can one user act on behalf of multiple entities? *(Affects the data model and navigation.)*
  > **Answer:**

---

## Section 3 — Backend & Authentication

- [ ] **Q8.** Has a Supabase project been created for notoVerify? If yes, please share the Project URL and anon key (or confirm where they are stored). If no, should one be created now? 🔴 BLOCKING
  > **Answer:**

- [ ] **Q9.** What authentication method should be used — Supabase email/password, magic link, Google OAuth, or a combination? *(Currently auth is UI only with no real session management.)*
  > **Answer:**

- [ ] **Q10.** Should Row-Level Security (RLS) be enforced at the database level, or will access control be handled entirely in application logic? *(Affects Supabase schema design.)*
  > **Answer:**

- [ ] **Q11.** Are there any existing user accounts or an existing auth provider (e.g., Microsoft Entra ID, Auth0) that must be integrated rather than starting fresh?
  > **Answer:**

---

## Section 4 — EntityRegistry

- [ ] **Q12.** What exactly does the **EntityRegistry** store? Options include: registered company profiles (name, registration number, BEE level, industry), individual submission records, auditor/agency profiles, or all of the above. 🔴 BLOCKING
  > **Answer:**

- [ ] **Q13.** Should entities in the registry be created by the entities themselves (self-registration) or by an admin on their behalf?
  > **Answer:**

- [ ] **Q14.** Does an entity need to be approved/verified before it can submit BEE documentation? If yes, who approves it and what is the approval workflow?
  > **Answer:**

- [ ] **Q15.** What unique identifiers are used for entities — CIPC registration number, VAT number, something else? *(Required for deduplication logic.)*
  > **Answer:**

---

## Section 5 — SubmissionForm

- [ ] **Q16.** What does the **SubmissionForm** submit? Is it a BEE verification application (requesting a verification), a BEE certificate claim (uploading an existing certificate), a scored self-assessment, or supporting documentation for an audit? 🔴 BLOCKING
  > **Answer:**

- [ ] **Q17.** What file types and documents must be uploaded as part of a submission? (e.g., B-BBEE certificates, payroll reports, ownership structure, share certificates, audited financials) *(Determines storage bucket configuration.)*
  > **Answer:**

- [ ] **Q18.** Is there a defined submission lifecycle with statuses? (e.g., Draft → Submitted → Under Review → Approved / Rejected / Returned for Correction) If so, please list all statuses.
  > **Answer:**

- [ ] **Q19.** Can a submission be saved as a draft and resumed later, or must it be completed in a single session?
  > **Answer:**

- [ ] **Q20.** Is there a scoring or calculation component — does the system compute a BEE score from the submitted data, or does it only store what is submitted?
  > **Answer:**

---

## Section 6 — Offline Mode

- [ ] **Q21.** Is the offline capability (Dexie/IndexedDB) a genuine product requirement — i.e., do users operate in environments without reliable internet? Or was it scaffolded speculatively and can be removed? *(Keeping offline sync adds significant complexity to the backend integration.)* 🔴 BLOCKING
  > **Answer:**

- [ ] **Q22.** If offline is required, what is the sync conflict resolution strategy — last-write-wins, server-wins, or manual merge?
  > **Answer:**

---

## Section 7 — Reports & Exports

- [ ] **Q23.** What reports or exports does notoVerify need to produce? (e.g., BEE compliance summary PDF, entity submission history CSV, analyst review report, certificate PDF) *(Determines whether a PDF generation library or Supabase Edge Function is needed.)*
  > **Answer:**

- [ ] **Q24.** Should certificates or reports carry a digital signature, watermark, or QR code for authenticity verification?
  > **Answer:**

- [ ] **Q25.** Who can generate reports — any user, analysts only, admins only, or the entity that submitted?
  > **Answer:**

---

## Section 8 — Standards & Compliance

- [ ] **Q26.** Is notoVerify expected to comply with a specific BEE verification standard — such as the SANAS (South African National Accreditation System) accreditation framework, the DTI Codes of Good Practice, or a sector-specific charter (e.g., Mining Charter, Financial Sector Charter)? *(This determines scoring rules and required fields.)*
  > **Answer:**

- [ ] **Q27.** Is there an existing BEE scorecard template (Excel, PDF, or Word) that the SubmissionForm must replicate digitally? If so, please attach or link it.
  > **Answer:**

- [ ] **Q28.** Does the system need to retain audit trail records of every change made to a submission or entity record for compliance purposes?
  > **Answer:**

---

## Section 9 — Deployment & Timeline

- [ ] **Q29.** What is the intended deployment target — Vercel, Netlify, a VPS, or on-premises? Is a custom domain already registered? 🔴 BLOCKING
  > **Answer:**

- [ ] **Q30.** What is the hard deadline for a working MVP? What does MVP mean in this context — which pages and features must be live for the first release?
  > **Answer:**

- [ ] **Q31.** Is there any existing data (entities, submissions, user accounts) that must be migrated into the new system on launch?
  > **Answer:**

- [ ] **Q32.** Should the notoVerify system eventually integrate with NotoCharter (the same client's mining rights compliance platform), or are they permanently independent systems?
  > **Answer:**

---

## Quick Priority Guide

| Priority | Questions | Reason |
|----------|-----------|--------|
| 🔴 Answer first | Q1, Q4, Q5, Q8, Q12, Q16, Q21, Q29 | Cannot write a single line of backend code without these |
| 🟡 Answer before sprint 2 | Q3, Q6, Q9, Q10, Q13, Q14, Q17, Q18, Q26, Q30 | Needed to complete data model and form logic |
| 🟢 Can answer later | Q2, Q7, Q11, Q15, Q19, Q20, Q22–Q25, Q27, Q28, Q31, Q32 | Refinements — defaults can be applied if unanswered |

---

*Please edit this file directly on GitHub and check each box `[x]` when answered. Ping **oluwatosindot** when blocking questions are complete.*

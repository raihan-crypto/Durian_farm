---
name: spec-drift-audit
description: >-
  Audits alignment between durian-farm-specification documents and actual codebase
  implementations (such as durian-farm-api) in read-only mode to detect documentation drift.
---

# Specification Drift Audit

Use this skill when verifying whether specification documents match actual code, migrations, routes, and tests.

## Rules

1. Run strictly in **READ-ONLY** mode unless the user explicitly asks to update documentation.
2. Never assume documentation is accurate; treat actual code, migrations, and passing tests as runtime truth while flagging discrepancies.
3. Inspect:
   - Migrations and Eloquent models vs `docs/database/`.
   - `routes/api.php`, Form Requests, and Resources vs `docs/api/`.
   - Policies, middleware, RBAC seeders, and `RoleHierarchyService` vs `docs/security/`.
4. Output a structured drift report categorizing items as `MATCHED`, `DRIFTED`, `UNDOCUMENTED`, or `PENDING_AUDIT` with exact file and line citations.

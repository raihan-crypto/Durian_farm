---
name: cross-repo-change-management
description: >-
  Guides the AI agent through end-to-end cross-repository change management for the
  Durian Farm ecosystem (specification, api, web, mobile) from a natural-language user
  request to impact analysis, approval gating, implementation, documentation sync, and verification.
---

# Cross-Repository Change Management

Use this skill whenever the user requests a feature change, schema change, API modification, or business rule update in natural language (e.g., "Ubah fitur pencatatan panen agar mendukung kualitas buah, berat bersih, dan harga jual").

## Steps

1. **Understand Intent & Scope**
   - Extract business goals, domain entities, and constraints.
   - Ask clarifying questions only when ambiguity would cause wrong architecture or data modeling.

2. **Classify Change Size**
   - Read `standards/CHANGE_MANAGEMENT.md` and classify as `Small`, `Medium`, `Large`, or `Breaking`.
   - For `Small` changes: skip heavy templates and proceed with targeted implementation + test.
   - For `Medium`, `Large`, or `Breaking`: follow Steps 3–9.

3. **Check Repo Availability, `SPEC_VERSION`, Specifications & Actual Code**
   - Check `SPEC_VERSION` and determine which repositories are accessible (`standards/REPOSITORY_MANAGEMENT.md`).
   - Inspect relevant specification files in `docs/` using the routing table in `AGENTS.md`. Treat any `PENDING_AUDIT` file as unverified.
   - If the target implementation repository (e.g. `../durian-farm-api`) is accessible, inspect its actual code to detect drift and check its spec version (mark `UNKNOWN` if missing).
   - **Fallback (Target Repo Unavailable / Sandbox Blocked)**: Switch to `Spec-Draft Mode` — produce only Draft CR, Draft Spec, and Preliminary Impact Analysis labeled `UNVERIFIED_AGAINST_CODE`, state limitations explicitly, and stop before implementation.

4. **Perform Impact Analysis**
   - Use the `impact-analysis` skill and `templates/IMPACT_ANALYSIS_TEMPLATE.md` to map impacts across:
     - Database (MariaDB schema, additive migrations, composite keys, SQLite mobile schema)
     - API (`/api/v1` request/response contracts, backward compatibility, sync engine)
     - Web / Admin Panel (Filament resources, Blade public pages)
     - Mobile (Flutter UI, local SQLite, push/pull sync)
     - Security (RBAC, multi-tenancy, territorial scoping, audit log)

5. **Select Affected Repositories Only**
   - List only repositories that truly require changes. Never touch unaffected repositories.

6. **Draft Implementation Plan & Request Approval (High-Risk Gate)**
   - Use `templates/IMPLEMENTATION_PLAN_TEMPLATE.md`.
   - **Mandatory Approval Gate**: Stop and ask for explicit user approval before executing changes involving database schema modifications, breaking API changes, auth/RBAC/tenant rules, or offline sync protocol changes.

7. **Implement Incrementally**
   - Execute changes per repository in dependency order: Specification -> Database/Backend API -> Web/Mobile.

8. **Synchronize Documentation**
   - Update affected specification files in `durian-farm-specification/docs/` and record an ADR if an architectural decision was made.

9. **Verify & Report**
   - Run automated tests (`php artisan test`, `vendor/bin/pint --test`, `flutter analyze`, `flutter test` as applicable).
   - Report modified files per repository, test evidence, and residual risks using `templates/CROSS_REPO_CHANGE_REPORT_TEMPLATE.md`.

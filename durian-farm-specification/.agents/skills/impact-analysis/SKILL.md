---
name: impact-analysis
description: >-
  Structured cross-layer impact analysis procedure for Durian Farm changes.
  Use before implementing Medium, Large, or Breaking changes to evaluate effects on
  MariaDB, Laravel API, Filament/Web, Flutter offline SQLite, security, and backward compatibility.
---

# Cross-Layer Impact Analysis

## Checklist

1. **Domain & Business Rules**
   - Which domain hierarchy or lifecycle is affected (`Village -> Block -> Garden -> Tree`, activities, harvest, QR, weather/IoT)?
   - Are historical records preserved (append-only vs mutable)?

2. **Database (MariaDB & Mobile SQLite)**
   - Are new columns nullable or given safe defaults (additive migration)?
   - Are existing composite keys or foreign keys affected (e.g. `trees(id, garden_id)`, `harvest_records`)?
   - Does mobile SQLite require a non-destructive schema migration (`onUpgrade`)?

3. **API Contract (`/api/v1`)**
   - Are existing fields preserved for backward compatibility with older installed mobile apps?
   - Are Form Requests, Eloquent API Resources, pagination, and error formats consistent?
   - Are offline sync endpoints (`bootstrap`, `pull`, `changes`, `push`) affected?

4. **Security & Isolation**
   - Does this affect `organization_id` multi-tenant isolation or `TerritoryScopeService`?
   - Are RBAC permissions or `RoleHierarchyService` rules impacted?
   - Could sensitive owner/farmer data leak through public QR endpoints or cache keys?

5. **Output**
   - Summarize findings using `templates/IMPACT_ANALYSIS_TEMPLATE.md`, including explicit risk level (`Low`, `Medium`, `High`, `Critical`) and rollback strategy.

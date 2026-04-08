# Backend Fixes Applied This Session

## SecurityConfig.java — CORS Missing PATCH

**File:** `src/main/java/com/deloitte/riskmanagement/config/SecurityConfig.java`

**Problem:** `PATCH` was missing from `allowedMethods`. The notifications module uses `PATCH /api/notifications/{id}/read` and `PATCH /api/notifications/read-all`. Browser preflight OPTIONS request failed with no `Access-Control-Allow-Origin` header.

**Fix:**
```java
// Before
configuration.setAllowedMethods(List.of("GET", "POST", "PUT", "DELETE", "OPTIONS"));

// After
configuration.setAllowedMethods(List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"));
```

Also removed a duplicate `/api/notifications/**` rule that appeared twice in the filter chain (once `.authenticated()`, once `.permitAll()`). Spring Security evaluates top-to-bottom and stops at first match, so the second was dead code.

**Restart required** after this change — CORS config is loaded at startup.

---

## Known Unfixed Backend Issue — Audit Logs

**File:** `AuditLogRepository.java`

**Problem:** PostgreSQL cannot determine the type of a `LocalDateTime` parameter in `findAllWithFilters` JPQL query.

**Symptom:** Audit Logs tab throws 500 error.

**Workaround:** Audit Logs tab is disabled in the frontend (`audit.module.ts`).

**Fix needed (backend):** Cast the parameter explicitly in JPQL:
```java
// Change from:
WHERE (:startDate IS NULL OR a.createdAt >= :startDate)

// To (explicit cast):
WHERE (CAST(:startDate AS java.time.LocalDateTime) IS NULL OR a.createdAt >= :startDate)
// OR use a native query with explicit ::timestamp cast for PostgreSQL
```

---

## Enum Values Reference

```java
// ControlEffectiveness.java
INEFFECTIVE, PARTIAL, LARGELY_EFFECTIVE, FULLY_EFFECTIVE

// FrameworkType.java
INTERNATIONAL_STANDARD, INDUSTRY_STANDARD, REGULATION, INTERNAL_POLICY

// ReportType.java
ASSESSMENT_SUMMARY, RISK_MATRIX, TREATMENT_STATUS,
CONTROL_EFFECTIVENESS, VULNERABILITY_SUMMARY, EXECUTIVE_SUMMARY

// ReportStatus.java
GENERATING, READY, FAILED

// TreatmentPlanStatus.java (inferred from ReportBuilderService)
DRAFT, APPROVED, IN_PROGRESS, COMPLETED, CANCELLED

// ActionStatus.java (inferred)
DONE (and others)

// ControlStatus.java (inferred)
PLANNED, IMPLEMENTED, UNDER_REVIEW, INEFFECTIVE, RETIRED

// VulnCriticality.java (inferred)
CRITICAL, HIGH, MEDIUM, LOW

// VulnStatus.java (inferred)
OPEN, IN_PROGRESS, RESOLVED, ACCEPTED, FALSE_POSITIVE
```

---

## Asset POST Body (snake_case)

```json
{ "category_id": "...", "type_id": "..." }
```

Note: Asset endpoint uses `snake_case` for these two fields. All other endpoints use `camelCase`.
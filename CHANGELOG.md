# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added
- **CHANGE-0016**: Phase 16 - Inventory and Pharmacy Module. Implemented Warehouses, Items, Batches and FEFO-based stock movement logic.
- **CHANGE-0015**: Phase 15 - Insurances ABM UI. Created Frontend Dashboard tab for managing Obras Sociales (Insurances).
- **CHANGE-0014**: Phase 14 - Health Insurances. Created database schema for Insurances, Plans, and Patient linkages. Added API endpoints for Insurance catalog management.
- **CHANGE-0013**: Phase 13 - Organization ABM UI. Created Frontend Dashboard tabs for managing Branches and Specialties.
- **CHANGE-0012**: Phase 12 - Advanced Specialties and Branches. Created DB schema for Branches, Rooms, Specialties, and Professional Profiles.
- **CHANGE-0011**: Phase 11 - Main Dashboard and Metrics. Created centralized metrics endpoint with RBAC filtering and dynamic frontend dashboard.
- **CHANGE-0010**: Phase 10 - Enterprise Refactoring & QA. Added AuditLog interceptor/subscriber and Jest testing suites.
- **CHANGE-0009**: Phase 9 - Billing and Payments Module. Created Invoices, Payments, and billing dashboard.
- **CHANGE-0008**: Phase 8 - Agenda and Appointments Module. Created Appointment entity, CQRS endpoints, calendar view, and overlap validations.
- **CHANGE-0007**: Phase 7 - Electronic Health Records (EHR) Module. Created MedicalRecord and Consultation entities with structured fields.
- **CHANGE-0006**: Phase 6 - Patient Management (Module 2). Created Patient entity, CQRS CRUD, and Frontend Dashboard Layout/Views.
- **CHANGE-0005**: Frontend Foundation (Vanilla CSS, layout) and Login Page implementation.
- **CHANGE-0004**: TypeORM Migrations, initial Database Seeding, and ProfessionalProfile entity setup.
- **CHANGE-0003**: Implement Authentication & Authorization module with JWT, Refresh Tokens, bcrypt, and CQRS.
- **CHANGE-0002**: Initial Database Modeling (Tenant, User, AuditLog) and TypeORM infrastructure setup.
- **CHANGE-0001**: Project initialization and basic traceability structure (CHANGELOG, ROADMAP, TODO, ARCHITECTURE, DECISIONS).

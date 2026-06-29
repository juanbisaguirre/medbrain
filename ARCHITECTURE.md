# Healthcare SaaS Architecture

## 1. Overview
The Healthcare SaaS platform is a Cloud-Native, Multi-Tenant Enterprise Application designed for scale, maintainability, and security. It serves as a unified ERP, HIS (Hospital Information System), and EHR (Electronic Health Record) platform.

## 2. Architectural Patterns

### 2.1. Modular Monolith
The system is built as a Modular Monolith, preparing the path for future extraction into Microservices. The codebase is structured around bounded contexts (e.g., Auth, Patients, EHR, Appointments, Billing).

### 2.2. Domain-Driven Design (DDD)
We enforce strict separation of concerns into four layers:
- **Domain:** Pure business logic and domain entities. Framework-agnostic.
- **Application:** Use cases, commands, queries (CQRS), and application services.
- **Infrastructure:** Database adapters, TypeORM entities, external API integrations.
- **Presentation:** HTTP controllers, REST APIs.

### 2.3. Command Query Responsibility Segregation (CQRS)
To optimize performance and maintainability, read operations (Queries) are strictly separated from write operations (Commands).
- **Commands:** Handled by `ICommandHandler`. Mutate state and emit events if necessary.
- **Queries:** Handled by `IQueryHandler`. Directly fetch optimized data payloads.

### 2.4. Multi-Tenancy
Data isolation is guaranteed through a logical multi-tenancy architecture. Every data table includes a `tenant_id` column. All queries and commands strictly filter by `tenantId` extracted from the JWT session.

## 3. Technology Stack
- **Backend:** Node.js, NestJS, TypeScript, TypeORM, PostgreSQL.
- **Frontend:** React, Next.js, TypeScript.
- **Monorepo:** Managed via npm workspaces.

## 4. Security & Auditing
- **Authentication:** JWT with short-lived Access Tokens (15m).
- **Authorization:** Role-Based Access Control (RBAC) enforced via `@Roles()` guards.
- **Global Auditing:** A strict TypeORM subscriber pattern intercepts all DB mutations, logging the user, IP, entity, and the before/after JSON payloads to the `audit_logs` table.

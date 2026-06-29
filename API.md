# API Documentation

All endpoints are prefixed with the base URL (e.g., `http://localhost:3001`).
All protected endpoints require an `Authorization: Bearer <token>` header.
The token must be obtained via the `/auth/login` endpoint.

## Authentication
- `POST /auth/login` - Authenticates a user and returns a JWT access token.

## Patients
- `POST /patients` - Creates a new patient. (Roles: ADMIN, RECEPTIONIST, PROFESSIONAL)
- `GET /patients` - Returns a list of patients.
- `GET /patients/:id` - Returns details of a specific patient.
- `PUT /patients/:id` - Updates a specific patient.

## Electronic Health Records (EHR)
- `GET /ehr/patients/:id` - Returns the patient's core medical record and chronological consultations.
- `PUT /ehr/patients/:id/record` - Updates the core medical record (Blood type, allergies, etc).
- `POST /ehr/patients/:id/consultations` - Registers a new medical consultation (Evolution).

## Appointments (Agenda)
- `GET /appointments` - Returns a list of appointments. Accepts `startDate` and `endDate` query params.
- `POST /appointments` - Schedules a new appointment. Calculates overlaps automatically.
- `PUT /appointments/:id/status` - Updates the status of an appointment (e.g., CANCELLED, COMPLETED).

## Billing & Payments
- `GET /billing/invoices` - Returns all invoices and their payment status.
- `POST /billing/invoices` - Issues a new invoice for a patient.
- `POST /billing/invoices/:id/payments` - Registers a payment against a specific invoice.

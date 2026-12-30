# Architecture & System Design Document
## Fleet, Goods Transportation, Shipment & Tour Management System

### 1. High-Level Architecture Overview
The system is built as a multi-client, API-first platform backed by Node.js/Express, TypeScript, Prisma ORM, and PostgreSQL. It enforces modular domain layers, strict server-side authorization (RBAC + Driver Permissions + Customer Tenant Isolation), statutory transport compliance engines, and an immutable financial ledger.

```
+-------------------------------------------------------------------------------+
|                                  Clients                                      |
|  [ Admin Web (React) ]    [ Customer Portal (React) ]    [ Driver Mobile (RN) ]|
+---------------------------------------+---------------------------------------+
                                        | HTTPS / JSON / Multi-part
                                        v
+-------------------------------------------------------------------------------+
|                       API Gateway & Security Layer                            |
|     - Helmet (Security headers)              - CORS (Configurable origins)    |
|     - Rate Limiting (Tiered)                 - Centralized Request Logger     |
+---------------------------------------+---------------------------------------+
                                        |
                                        v
+-------------------------------------------------------------------------------+
|                       Authentication & RBAC Middleware                         |
|     - JWT Access Tokens (Short-lived)        - Refresh Tokens (Rotated in DB) |
|     - RBAC Policy Guard                      - Driver Action Permissions      |
|     - Customer Tenant Data Isolation         - File Type & Size Validation    |
+---------------------------------------+---------------------------------------+
                                        |
                                        v
+-------------------------------------------------------------------------------+
|                          Application Modules (24)                             |
|  Auth, Users, Roles, Permissions, Vehicles, Vehicle Docs, Drivers, Parties,   |
|  Addresses, Shipments, Shipment Items, Shipment Allocations, Challans, EWB,   |
|  Trips, Pre-Dispatch Gate, GPS Telemetry, POD, Invoices, Payments, Expenses,  |
|  Notifications, Reports, Audit Logs                                          |
+---------------------------------------+---------------------------------------+
                                        |
                 +----------------------+----------------------+
                 |                                             |
                 v                                             v
+----------------------------------+          +----------------------------------+
|      Business & Rule Engines     |          |       Supporting Services        |
| - Vehicle Capacity/Availability  |          | - PDFKit Document Engine         |
| - E-Way Bill Rule & Evaluator    |          | - QRCode Generator               |
| - Pre-Dispatch Compliance Gate   |          | - Local / S3-ready Object Storage|
| - Fare & Tax Calculator          |          | - Firebase FCM Notification Hub  |
| - Double-Entry Customer Ledger   |          | - System Audit Trail Logger      |
+----------------------------------+          +----------------------------------+
                 |                                             |
                 +----------------------+----------------------+
                                        |
                                        v
+-------------------------------------------------------------------------------+
|                         Prisma ORM & PostgreSQL Database                      |
|     - Relational Integrity (Foreign Keys, Cascade Rules)                      |
|     - Atomic ACID Transactions ($transaction)                                 |
|     - High-Performance B-Tree & Compound Indexes                              |
+-------------------------------------------------------------------------------+
```

### 2. Security & Compliance Architecture
1. **Authentication & Session Lifecycle**:
   - Access tokens (15-minute expiry) signed with RS256/HS256.
   - Refresh tokens (7-day expiry) stored as hashed records in the database with automatic revocation upon reuse detection.
2. **Authorization Guards**:
   - `requireAuth`: Validates JWT token and injects `req.user`.
   - `requirePermission(perm)`: Verifies role or driver custom capability.
   - `requireCustomerIsolation`: Ensures customer tokens only ever access their own party records.
3. **Statutory Integrity**:
   - Pre-Dispatch Document Verification prevents dispatch if fitness, insurance, permit, licence, or mandatory E-Way Bill are expired/missing.
   - Delivery Challans and Invoices maintain versioned snapshots and cannot be mutated without tracked audit logs and credit/debit notes.

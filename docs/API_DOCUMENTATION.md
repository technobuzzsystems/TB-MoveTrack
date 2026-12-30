# API Documentation Specification

Base URL: `/api/v1`

### 1. Authentication & Users
- `POST /auth/login`: Authenticate with email/password; returns user, access & refresh token.
- `POST /auth/refresh`: Refresh access token via valid refresh token.
- `POST /auth/logout`: Invalidate refresh token session.
- `GET /auth/me`: Get current authenticated user profile, permissions, and tenant details.
- `GET /users`, `POST /users`, `GET /users/:id`, `PUT /users/:id`, `PATCH /users/:id/status`.
- `GET /roles`, `POST /roles`, `PUT /roles/:id`, `GET /permissions`.

### 2. Fleet Management (Vehicles, Documents, Maintenance)
- `GET /vehicles`: List vehicles with filtering (status, type, availability, capacity).
- `POST /vehicles`: Add vehicle (registration, capacity weight/cbm, specs).
- `GET /vehicles/:id`: Vehicle detail with active trips, assigned driver, compliance docs.
- `PUT /vehicles/:id`, `PATCH /vehicles/:id/status`.
- `POST /vehicles/:id/documents`: Upload permit/PUC/insurance/fitness document with expiry.
- `GET /vehicles/:id/maintenance`, `POST /vehicles/:id/maintenance`: Record servicing/repairs.

### 3. Driver Management
- `GET /drivers`: List drivers with availability and performance metrics.
- `POST /drivers`: Register driver with driving licence and assign default vehicle.
- `GET /drivers/:id`, `PUT /drivers/:id`, `PATCH /drivers/:id/status`.
- `PUT /drivers/:id/permissions`: Configure granular action permissions (fare add/edit, invoice gen, payment record).
- `POST /drivers/:id/documents`: Upload licence, medical, KYC docs.

### 4. Party / Customer Management & Addresses
- `GET /parties`, `POST /parties`, `GET /parties/:id`, `PUT /parties/:id`.
- `POST /parties/:id/addresses`, `GET /parties/:id/addresses`.
- `GET /parties/:id/ledger`: Customer financial ledger (invoices, payments, credit/debit adjustments, balance).

### 5. Goods & Shipment Management
- `GET /shipments`: Paginated search & filter by status, party, date, consignor/consignee.
- `POST /shipments`: Create shipment with items (HSN, pkg, weight, volume, value), multi-stop route.
- `GET /shipments/:id`: Full details, items, linked vehicle allocations, documents, tracking trail.
- `PUT /shipments/:id`: Update shipment metadata (allowed only before dispatch).
- `POST /shipments/:id/allocations`: Allocate or split shipment across one or multiple vehicles.
- `GET /shipments/:id/pdf`: Download shipment summary sheet.

### 6. E-Way Bill Management
- `POST /eway-bills/check-applicability`: Run compliance rules on consignment (value, state, supply type).
- `GET /eway-bills`: List E-Way Bills with filter on validity, expiry alerts, status.
- `POST /eway-bills`: Record E-Way Bill (EBN, Part A, Part B vehicle, validity, upload PDF/QR).
- `GET /eway-bills/:id`, `PUT /eway-bills/:id`.
- `POST /eway-bills/:id/update-vehicle`: Update Part-B vehicle with reason code and audit history.
- `POST /eway-bills/:id/verify`: Mark E-Way Bill as verified by authorized compliance officer.

### 7. Delivery Challan Management
- `POST /delivery-challans`: Generate delivery challan linked to shipment and trip.
- `GET /delivery-challans`: Search and filter challans.
- `GET /delivery-challans/:id`: Challan detail with version history.
- `PUT /delivery-challans/:id`: Update challan (creates a new version snapshot automatically).
- `GET /delivery-challans/:id/pdf`: Stream/download generated Delivery Challan PDF with QR code.

### 8. Trip Management & Operations
- `GET /trips`: List trips (Goods / Tour) with filters (status, driver, vehicle, party, date).
- `POST /trips`: Create trip (type, party, multi-stop route, assign driver & vehicle, link shipments).
- `GET /trips/:id`: Full trip details, stops, allocations, checklist, expenses, tracking.
- `GET /trips/:id/pre-dispatch-check`: Check document & vehicle compliance checklist before start.
- `POST /trips/:id/override-dispatch`: Admin override for non-statutory checklist items with mandatory reason.
- `POST /trips/:id/start`: Driver starts trip (captures start time, GPS location, starting KM, odometer photo).
- `POST /trips/:id/locations`: Post real-time GPS telemetry point (lat, lng, speed, timestamp).
- `POST /trips/:id/pod`: Record Proof of Delivery per stop/shipment (delivered/rejected qty, receiver name, signature, photos).
- `POST /trips/:id/complete`: Driver submits trip for verification (captures end KM, ending location).
- `POST /trips/:id/verify`: Admin reviews, verifies ending KM/expenses, finalizes fare.
- `POST /trips/:id/cancel`: Cancel trip with audit reason.

### 9. Trip Expenses
- `GET /trips/:id/expenses`, `POST /trips/:id/expenses`: Add expense (fuel, toll, parking, loading, other).
- `PATCH /expenses/:id/approve`: Admin approves or rejects driver expense claim.

### 10. Billing, Invoices & Payments
- `POST /invoices/generate-from-trip`: Automatically calculate fare, waiting, toll, loading, tax.
- `GET /invoices`, `POST /invoices`, `GET /invoices/:id`.
- `GET /invoices/:id/pdf`: Stream/download official tax invoice PDF.
- `POST /invoices/:id/credit-debit-notes`: Issue credit/debit note with immutable ledger entry.
- `POST /payments`: Record customer payment (full or partial, multiple receipts per invoice, reconciliation).
- `GET /payments`, `GET /payments/:id`.

### 11. Reports & Analytics
- `GET /reports/dashboard-metrics`: Live counts for vehicles, trips, shipments, pending bills, expiring EWBs.
- `GET /reports/vehicle-utilization`: KM run, hours operated, trip counts, downtime.
- `GET /reports/driver-performance`: Completed trips, on-time delivery rate, ratings.
- `GET /reports/revenue-expense`: Revenue, incurred expenses, net margin per vehicle/trip/period.
- `GET /reports/outstanding-invoices`: Aging summary of unpaid/partial invoices.
- `GET /reports/eway-bill-expiry`: E-Way bills expiring in next 24/48 hours.

### 12. Notifications & Audit Logs
- `GET /notifications`, `PATCH /notifications/:id/read`.
- `GET /audit-logs`: Searchable system audit trail with user, action, target entity, IP, and diff.

# Frontend Page Structures & Module Dependencies

### 1. Frontend Applications Screen Mapping

#### A. Admin Web Application
1. **Authentication**: `/login`, `/forgot-password`, `/reset-password`
2. **Dashboard**: `/dashboard` (Fleet metrics, active trips, EWB expiry alerts, pending approvals)
3. **Fleet Management**:
   - `/vehicles` (Grid/table, capacity filters, status toggles)
   - `/vehicles/new`, `/vehicles/:id/edit`, `/vehicles/:id` (Specs, documents, maintenance history)
4. **Driver Management**:
   - `/drivers` (List, performance status, availability)
   - `/drivers/:id` (Profile, licence expiry, custom permissions modal, trip history)
5. **Party / Customer Management**:
   - `/parties` (Customers, GSTIN, credit limits, consignor/consignee address book)
   - `/parties/:id` (Customer 360, shipment history, invoice ledger, aging balance)
6. **Goods & Shipment Management**:
   - `/shipments` (Status tabs, search, weight/volume summary)
   - `/shipments/new` (Item breakdown, HSN, packages, multi-stop route)
   - `/shipments/:id` (Allocations, linked vehicle splits, POD status, documents)
7. **Compliance Hub**:
   - `/eway-bills` (EBN, Part-A/B vehicle tracker, expiry countdown, compliance checklist)
   - `/delivery-challans` (Challan generator, version diffs, PDF viewer)
8. **Trip Management**:
   - `/trips` (Goods & Tour trips, route map view, status tracker)
   - `/trips/new` (Wizard: Party -> Shipment/Tour -> Vehicle/Driver -> Pre-Dispatch Compliance Check)
   - `/trips/:id` (Real-time GPS trail, stops, POD receiver signatures, expenses, fare audit)
9. **Billing & Ledger**:
   - `/invoices` (Generation wizard, tax breakup, PDF preview)
   - `/payments` (Payment reconciliation, multi-receipt allocation)
   - `/reports` (Utilization, Driver Performance, Revenue vs Expense, Aging Ledgers)

#### B. Driver Mobile Application
1. **Auth**: Login (Driver Mobile/OTP/Password)
2. **Dashboard**: Today's Active Trip, Next Scheduled Trip, Shift Status
3. **Trip Execution**:
   - Assigned Trip Detail (Addresses, Cargo Details, Customer Contact)
   - Pre-Dispatch Document Review (Offline cached Challans & EWBs)
   - Start Trip Modal (Starting KM input, odometer photo capture, GPS start)
   - In-Transit Screen (Route map, turn-by-turn waypoint checklist, emergency alert)
   - Proof of Delivery (Stop selection, delivered vs rejected qty, receiver signature, photos)
   - End Trip Modal (Ending KM, odometer photo, parking/toll expense upload)
4. **Expenses & History**: Submit Expense Claim, Trip History, Performance Rating

#### C. Party / Customer Web Portal
1. **Auth**: Customer Login (GSTIN/Email & Password)
2. **Dashboard**: In-Transit Shipments, Pending Deliveries, Balance Outstanding
3. **Shipment Tracking**: Real-time status, live milestone progress, driver/vehicle details
4. **Documents**: Download Challans, E-Way Bill copies, Invoices, Signed POD receipts
5. **Billing & Statements**: Invoices list, Payment history, Download Account Statement

---

### 2. Module Dependency Graph
```
Core Foundations:
  [Audit Log] -> [Permissions] -> [Roles] -> [Users] -> [Auth (JWT/Refresh)]

Master Fleet & CRM:
  [Users] -> [Vehicles] -> [Vehicle Documents & Maintenance]
  [Users] -> [Drivers] -> [Driver Documents & Permissions]
  [Users] -> [Parties] -> [Addresses]

Cargo & Compliance:
  [Parties, Addresses] -> [Shipments] -> [Shipment Items]
  [Shipments, Vehicles] -> [Shipment Allocations]
  [Shipments] -> [Delivery Challans] -> [Challan Versions]
  [Shipments, Vehicles] -> [E-Way Bills] -> [EWB Vehicle Change History]

Operations:
  [Vehicles, Drivers, Shipments, Allocations, Challans, EWBs] -> [Pre-Dispatch Gate]
  [Pre-Dispatch Gate Passed] -> [Trips] -> [Trip Stops & GPS Locations]
  [Trips, Shipments] -> [Proof of Delivery (Delivered/Rejected/Signatures)]
  [Trips] -> [Trip Expenses]

Finance & Analytics:
  [Trips, PODs, Expenses] -> [Invoices] -> [Credit/Debit Notes]
  [Invoices, Parties] -> [Payments] -> [Payment Allocations] -> [Customer Ledger]
  [All Operational Data] -> [Reports & Real-time Metrics]
```

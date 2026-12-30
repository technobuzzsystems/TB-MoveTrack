# Database ER Diagram & Relational Schema Reference

```mermaid
erDiagram
    %% Access Control & Identity
    Role ||--o{ User : "assigned to"
    Role ||--o{ RolePermission : "contains"
    Permission ||--o{ RolePermission : "mapped"
    User ||--o{ RefreshToken : "sessions"
    User ||--o| Driver : "driver profile"
    User ||--o| Party : "party profile"
    User ||--o{ AuditLog : "performed by"
    User ||--o{ Notification : "received by"

    %% Fleet Management
    Vehicle ||--o{ VehicleDocument : "has compliance docs"
    Vehicle ||--o{ VehicleMaintenance : "service history"
    Vehicle ||--o| Driver : "assigned default driver"
    Vehicle ||--o{ Trip : "operates in"
    Vehicle ||--o{ ShipmentAllocation : "allocated capacity"

    Driver ||--o{ DriverDocument : "licence and docs"
    Driver ||--o{ DriverPermission : "granular permission overrides"
    Permission ||--o{ DriverPermission : "permitted action"
    Driver ||--o{ Trip : "executes trip"

    %% Parties & Addresses
    Party ||--o{ Address : "multiple locations"
    Party ||--o{ Shipment : "consignor/consignee"
    Party ||--o{ Invoice : "billed party"
    Party ||--o{ Payment : "payer"
    Party ||--o{ CustomerLedger : "ledger history"

    %% Goods & Shipment
    Shipment ||--o{ ShipmentItem : "goods lines"
    Shipment ||--o{ ShipmentStop : "pickup/delivery stops"
    Shipment ||--o{ ShipmentAllocation : "vehicle split allocations"
    Shipment ||--o{ ShipmentDocument : "attached files"
    Shipment ||--o{ DeliveryChallan : "challans"
    Shipment ||--o{ EWayBill : "eway bills"
    Shipment ||--o{ ProofOfDelivery : "delivery confirmations"

    %% Delivery Challans & E-Way Bills
    DeliveryChallan ||--o{ DeliveryChallanVersion : "version snapshot"
    EWayBill ||--o{ EWayBillHistory : "part-b and status change history"

    %% Trips & Operations
    Trip ||--o{ ShipmentAllocation : "carries goods"
    Trip ||--o{ TripStop : "ordered waypoints"
    Trip ||--o{ TripLocation : "realtime GPS trail"
    Trip ||--o{ TripExpense : "incurred tolls, fuel, parking"
    Trip ||--o{ PreDispatchVerification : "mandatory safety check"
    Trip ||--o{ ProofOfDelivery : "trip deliveries"

    %% Billing & Ledger
    Invoice ||--o{ InvoiceItem : "billing details"
    Invoice ||--o{ CreditDebitNote : "controlled corrections"
    Invoice ||--o{ PaymentAllocation : "reconciliation link"
    Payment ||--o{ PaymentAllocation : "settles"
```

### Key Data Constraints & Indexes
1. `Shipment.shipmentNumber`: UNIQUE, indexed.
2. `EWayBill.ewbNumber`: UNIQUE, indexed.
3. `DeliveryChallan.challanNumber`: UNIQUE, indexed.
4. `Invoice.invoiceNumber`: UNIQUE, indexed.
5. `Vehicle.registrationNumber`: UNIQUE, indexed.
6. `Trip.tripNumber`: UNIQUE, indexed.
7. Compound Indexes:
   - `[tenant/partyId, createdAt]` on Shipments, Invoices, Trips.
   - `[vehicleId, status]` on Trips.
   - `[driverId, status]` on Trips.
   - `[tripId, recordedAt]` on TripLocation telemetry.

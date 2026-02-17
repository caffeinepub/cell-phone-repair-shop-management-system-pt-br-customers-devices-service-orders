# Specification

## Summary
**Goal:** Expand FP Cell Assistência into a full repair shop management system with a persistent backend, role-based access, and complete modules for operations (customers/devices/service orders), finance, inventory, reports, and settings.

**Planned changes:**
- Implement a persistent Motoko backend domain model for Customers, Devices, Service Orders, Payments/Finance Entries, Inventory Parts, Company Settings, and User Roles; expose Candid CRUD + reporting methods with validation, structured errors, and bounded list/query responses.
- Add a sidebar-based, authenticated app layout with routes: Dashboard, Customers, Devices, Service Orders, Finance, Inventory, Reports, Settings (blocked when logged out).
- Build a data-driven Dashboard with service order status counts, current-month revenue, devices waiting for parts, completed orders, a monthly revenue chart, and a low-stock parts list.
- Extend Device management to include linked Customer, accessories left, physical condition, and notes; update create/edit/detail screens and safely default missing fields.
- Enhance Service Orders with: sequential OS number, issue/diagnosis/service performed, parts used linked to inventory (with qty/unit price), part cost, labor cost, automatic totals, entry/delivery dates, and cancelation; enforce the exact OS status set and update filters/validations accordingly.
- Add OS detail actions: generate a PDF service order and open a prefilled WhatsApp (wa.me) message with OS summary.
- Implement Finance module: CRUD income/expense entries, pending payments tracking, payment methods (Pix, Card, Cash, Transfer), and revenue reports (daily/monthly/custom period).
- Implement Inventory module: parts CRUD (name, compatible brand, quantity, purchase/sale price, supplier, minimum stock), low-stock alerts, and automatic stock deduction/adjustment tied to OS parts usage with non-negative stock enforcement.
- Implement Users & Permissions: Admin/Technician/Attendant roles mapped to Internet Identity principals; enforce access control on frontend navigation/routes and backend methods, including an initial admin bootstrap rule.
- Implement Settings module for company configuration: company name, logo upload/storage, CNPJ, phone, default warranty days, and a default WhatsApp message template with variable substitution.
- Expand Reports module: service orders by period, most productive technicians, most used parts, net profit, customers with most returns; date-range filtering and CSV export for each report.

**User-visible outcome:** After signing in, users can navigate a full admin dashboard to manage customers/devices/service orders, track finance and pending payments, manage parts inventory with low-stock alerts and OS-linked stock deduction, configure company settings (including a logo and WhatsApp template), run date-filtered reports with CSV export, and use role-based permissions to control access; service orders support PDF generation and WhatsApp sharing.

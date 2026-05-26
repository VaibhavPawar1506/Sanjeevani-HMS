# 🏥 Sanjeevani Hospital Management System (HMS): Complete Startup & Dashboard Orchestration Manual

Welcome to the **Sanjeevani Hospital Management System (HMS)**—an enterprise-grade, full-stack clinical orchestrator designed to streamline hospital operations, laboratory pathology, pharmacy inventories, nursing triage, ward bed allocations, and patient care. 

This comprehensive manual provides complete technical commands to boot the ecosystem, details database configurations, lists seeded test credentials, explains clinical workflows, and presents an in-depth walkthrough of all **9 specialized dashboards**.

---

## 📐 System Architecture & Data Flow

Sanjeevani is engineered as a decoupled, multi-tier ecosystem. Below is the data flow topology representing how patients, staff, clinical databases, and external mobile services communicate:

```mermaid
graph TD
    %% Clients
    subgraph Clients ["Client Layer"]
        Portal["🖥️ Vite React Portal<br/>(Port 5173 / Web)"]
        Mobile["📱 Expo Patient App<br/>(Port 8085 / Web & Native)"]
    end

    %% API Gateway / Engine
    subgraph Engine ["API Services Layer"]
        Backend["☕ Spring Boot Core Engine<br/>(Port 10000 / Java 17)"]
        Security["🔒 Spring Security + JWT"]
        Controllers["🕹️ REST Controller Gateways<br/>(SOS, Queue, Medicine, Doctor, Patient, User)"]
    end

    %% Database
    subgraph Storage ["Database Storage Layer"]
        Postgres["🐘 PostgreSQL Database<br/>(Port 5432 / healthcare_db)"]
        Hibernate["⚙️ Hibernate 6 JPA ORM"]
    end

    %% Connections
    Portal -->|REST HTTP / Bearer JWT| Backend
    Mobile -->|Auto-Sensing Host IP / REST HTTP| Backend
    Backend --> Security
    Security --> Controllers
    Controllers --> Hibernate
    Hibernate --> Postgres

    %% Stylings
    classDef client fill:#3b82f6,stroke:#1d4ed8,stroke-width:2px,color:#fff;
    classDef engine fill:#10b981,stroke:#047857,stroke-width:2px,color:#fff;
    classDef storage fill:#8b5cf6,stroke:#6d28d9,stroke-width:2px,color:#fff;
    
    class Portal,Mobile client;
    class Backend,Security,Controllers engine;
    class Postgres,Hibernate storage;
```

---

## ⚙️ Environment Configuration

The backend and frontend applications are configured via environment variables. The pre-configured defaults are optimized to work out-of-the-box in local development.

### 🐘 PostgreSQL Database Setup
Ensure PostgreSQL is running locally on port `5432`. Create a new database named `healthcare_db`:
```sql
-- Connect to your PostgreSQL instance and execute:
CREATE DATABASE healthcare_db;
```

### 🔑 Environment Variables Reference

| Variable | Description | Default Local Value | File Location |
| :--- | :--- | :--- | :--- |
| **`PORT`** | The TCP port the Spring Boot server listens on | `10000` (Fallbacks to `8082`) | `backend/src/main/resources/application.properties` |
| **`DB_URL`** | JDBC Connection string for the PostgreSQL database | `jdbc:postgresql://localhost:5432/healthcare_db` | `backend/src/main/resources/application.properties` |
| **`DB_USER`** | Username for database connection | `postgres` | `backend/src/main/resources/application.properties` |
| **`DB_PASS`** | Password for database connection | `2003` (Fallbacks to `tiger`) | `backend/src/main/resources/application.properties` |
| **`JWT_SECRET`** | Secret key signature for signing JWT auth tokens | `MDEyMzQ1Njc4OWFiY2RlZjAxMjM0NTY3ODlhYmNkZWY=` | `backend/src/main/resources/application.properties` |
| **`VITE_API_URL`** | The API endpoint target for the React web portal | `http://localhost:10000` | `frontend/src/api/axios.js` |
| **`EXPO_PUBLIC_API_URL`** | The API endpoint target for the Expo Patient app | `http://localhost:10000` | `mobile-app/src/services/api.js` |

---

## 🚀 Quick Startup Guide

To launch the complete Sanjeevani stack, execute the following commands in three separate terminal instances.

> [!IMPORTANT]
> **Boot Sequence Rule**: Always ensure the **PostgreSQL Database** is running first, and then boot the **Spring Boot Backend Engine** to allow schemas to compile and Hibernate to establish connections. Finally, start the frontends.

### 🏁 Step 1: Start the Spring Boot Backend

Open your terminal, navigate to the `backend` directory, set the runtime variables, and boot the JVM:

::::tabs
:::tab Windows (PowerShell)
```powershell
cd backend
$env:JWT_SECRET="MDEyMzQ1Njc4OWFiY2RlZjAxMjM0NTY3ODlhYmNkZWY="
$env:DB_URL="jdbc:postgresql://localhost:5432/healthcare_db"
$env:DB_USER="postgres"
$env:DB_PASS="2003"
$env:PORT="10000"
.\mvnw.cmd spring-boot:run
```
:::
:::tab Windows (CMD)
```cmd
cd backend
set JWT_SECRET=MDEyMzQ1Njc4OWFiY2RlZjAxMjM0NTY3ODlhYmNkZWY=
set DB_URL=jdbc:postgresql://localhost:5432/healthcare_db
set DB_USER=postgres
set DB_PASS=2003
set PORT=10000
mvnw.cmd spring-boot:run
```
:::
:::tab Linux & macOS
```bash
cd backend
export JWT_SECRET="MDEyMzQ1Njc4OWFiY2RlZjAxMjM0NTY3ODlhYmNkZWY="
export DB_URL="jdbc:postgresql://localhost:5432/healthcare_db"
export DB_USER="postgres"
export DB_PASS="2003"
export PORT="10000"
./mvnw spring-boot:run
```
:::
::::

### 🖥️ Step 2: Start the Web Portal

Open a second terminal, navigate to the `frontend` directory, install node dependencies, and start the Vite development server:
```bash
cd frontend
npm install
npm run dev
```
* Once started, open **[http://localhost:5173](http://localhost:5173)** in your browser.

### 📱 Step 3: Start the Patient Mobile App

Open a third terminal, navigate to the `mobile-app` directory, install node dependencies, and boot the Expo development server:
```bash
cd mobile-app
npm install
npx expo start --port 8085 --web
```
* Once started, open **[http://localhost:8085](http://localhost:8085)** in your browser, or scan the QR code to run on a physical iOS/Android device.

---

## 🔑 Seeded Demo Credentials Matrix

The database comes pre-seeded with specialized accounts for clinical walkthroughs. You can click the **Quick Demo Buttons** on the Login screens to instantly fill in these credentials:

| Role / Dashboard | Email / Username | Password | Scope & Association |
| :--- | :--- | :--- | :--- |
| **Platform Super Admin** | `superadmin@test.com` | `admin123` | Global platform settings and system approvals |
| **Hospital Admin** | `admin@test.com` | `admin123` | General Care Hospital (`HOSP001`) management |
| **Consulting Cardiologist** | `alice@test.com` | `doctor123` | Assigned Doctor - Cardiology Department |
| **Consulting Pediatrician** | `bob@test.com` | `doctor123` | Assigned Doctor - Pediatrics Department |
| **Clinical Nurse** | `staff@test.com` | `staff123` | Emergency Triage, Ward Vitals, Patient Queues |
| **Clinical Receptionist** | `staff@test.com` | `staff123` | Walk-in Registrations, Token Issuance, Bookings |
| **Lab Technician** | `staff@test.com` | `staff123` | Pathology Tests, Diagnostics, Report Entry |
| **Hospital Pharmacist** | `staff@test.com` | `staff123` | Prescriptions Dispensing, Inventory Management |
| **Ward Support (Ward Boy)**| `staff@test.com` | `staff123` | Bed transfers, wheelchair dispatch, cleanliness status |
| **Demo Patient** | `patient@test.com` | `patient123` | Outpatient App, SOS trigger, Cart purchases |

> [!NOTE]
> All auxiliary roles (Nurse, Receptionist, Lab Tech, Pharmacist, Ward Support) utilize the central login identifier **`staff@test.com`** combined with the password **`staff123`**. In the Staff Portal login, click the respective role buttons (e.g. *Clinical Nurse*, *Hospital Pharmacist*) to instantly authenticate under the targeted sub-role context!

---

## 🏥 Deep-Dive: The 9 Specialized Dashboards

---

### 1. Platform Super Admin Dashboard
* **Access URL**: [http://localhost:5173](http://localhost:5173)
* **Demo Credentials**: `superadmin@test.com` | `admin123`
* **Role Identifier**: `SUPER_ADMIN`
* **Core Purpose**: System-wide configuration, registering new healthcare centers, and managing high-level licenses.

#### Key Features:
* **Hospital Directory**: Add new hospitals to the network, generate unique codes (e.g. `HOSP001`), configure billing parameters, and set global clinical department categories.
* **Master System Analytics**: Heatmaps showcasing aggregate medical admissions, active doctors on-call across the city, total processed prescriptions, and cumulative laboratory tests.
* **Global Configuration**: Manage platform-wide secrets, track system diagnostic uptimes, and execute administrative audits.

---

### 2. Hospital Admin Dashboard
* **Access URL**: [http://localhost:5173](http://localhost:5173)
* **Demo Credentials**: `admin@test.com` | `admin123`
* **Role Identifier**: `ADMIN` / `HOSPITAL_ADMIN`
* **Core Purpose**: Onboard staff, manage department rosters, coordinate finances, and audit clinical patient records.

```
┌────────────────────────────────────────────────────────┐
│  SANJEEVANI HMS - Hospital Admin Control Center       │
├────────────────────────────────────────────────────────┤
│  [Total Patients: 48]  [Doctors Active: 12]  [Beds: 82%]│
├────────────────────────────────────────────────────────┤
│  📁 Staff Roster     📁 Patient Records    📁 Bills     │
│  [+ Add New Staff]   [Search Database ]    [$ Invoices]│
└────────────────────────────────────────────────────────┘
```

#### Key Features:
* **HR & Staff Management** (`HospitalAdminStaffPage.jsx`): Create accounts for doctors, nurses, receptionists, pharmacists, and support staff. Update specialties, license numbers, consultation fees, and working hours.
* **Patient Records Directory** (`HospitalAdminPatientsPage.jsx`): Access complete demographic details, emergency contacts, medical history summaries, active admissions, and past invoices.
* **Financial Billing Console** (`HospitalAdminBillingPage.jsx`): Monitor billing logs, generate patient invoices, track prescription sales, and audit laboratory fees.
* **Settings & Audit Logs** (`SettingsPage.jsx`): Update hospital operational times, adjust emergency SOS contact information, and review security settings.

---

### 3. Consulting Doctor Dashboard
* **Access URL**: [http://localhost:5173](http://localhost:5173)
* **Demo Credentials**: `alice@test.com` (Cardiology) / `bob@test.com` (Pediatrics) | `doctor123`
* **Role Identifier**: `DOCTOR` / `SURGEON`
* **Core Purpose**: Clinical evaluations, Electronic Medical Records (EMR), laboratory ordering, and prescription writing.

#### Key Features:
* **Live Patient Consult Queue** (`DoctorDashboard.jsx`): Checklist of patients currently checked in for consultation. Click **"Start Consultation"** to launch the diagnosis sheet.
* **Prescription Pad Generator** (`PrescriptionsPage.jsx`): Write custom prescriptions with details for drug name, dosage, frequency, days duration, and special instructions. Submitted prescriptions instantly route to the **Hospital Pharmacist** interface.
* **Diagnostics Order Console** (`LabReportsPage.jsx`): Order pathology and radiology tests (e.g. CBC, Liver Panel, MRI) directly. Results are pushed to the doctor's feed as soon as they are completed.
* **Admissions Console** (`AdmissionsPage.jsx`): Order immediate ward admissions for patients requiring critical monitoring or surgical recovery.

---

### 4. Clinical Nurse Dashboard
* **Access URL**: [http://localhost:5173](http://localhost:5173)
* **Demo Credentials**: Click "Clinical Nurse" under Staff Portal (`staff@test.com` | `staff123`)
* **Role Identifier**: `NURSE`
* **Core Purpose**: Patient triaging, recording vital signs, monitoring active queues, and tracking bed occupancies.

#### Key Features:
* **Triage Desk** (`NurseDashboard.jsx`): Receive patients prior to doctor consultations. Record baseline vitals: Blood Pressure (mmHg), Temperature (°F), Heart Rate (bpm), Respiratory Rate, and Blood Oxygen (SpO2).
* **Queue Management System** (`QueueManagementPage.jsx`): Perform physical room check-ins, advance the doctor's queue, and route patients to specific diagnostic departments.
* **Wards Bed Matrix** (`WardsManagementPage.jsx`): Interactive layout showing ward beds (General, ICU, Semi-Private). Allocate beds, record bed transfers, and update cleanup requests.
* **Admissions & Emergency Logs**: Track emergency walk-ins, register vitals immediately, and flag critical status updates.

---

### 5. Clinical Receptionist Dashboard
* **Access URL**: [http://localhost:5173](http://localhost:5173)
* **Demo Credentials**: Click "Clinical Receptionist" under Staff Portal (`staff@test.com` | `staff123`)
* **Role Identifier**: `RECEPTIONIST`
* **Core Purpose**: Patient onboarding, appointment scheduling, and generating token cards.

```
┌────────────────────────────────────────────────────────┐
│  TOKEN GENERATION DESK                                 │
├────────────────────────────────────────────────────────┤
│  Patient: [ Ramesh Shinde          ] [Search ID 🔍]    │
│  Doctor:  [ Dr. Alice (Cardio)     ] [Select 🔽]       │
│  Token:   [ #CARDIO-12 ]             [Generate 🎫]     │
└────────────────────────────────────────────────────────┘
```

#### Key Features:
* **Quick Patient Registration** (`ReceptionistDashboard.jsx`): Instantly onboard walk-in patients by entering names, phone numbers, genders, dates of birth, and blood groups. This generates a unique, permanent Patient ID.
* **Token Desk**: Issue token numbers for specific doctor departments. Receptionists can track estimated wait times and the active queue volume.
* **Appointment Coordination** (`HospitalAdminAppointmentsPage.jsx`): Manage calendars for all consultants, book recurring appointments, and handle cancellations or reschedules.
* **Outpatient Billing & Discharge** (`HospitalAdminBillingPage.jsx`): Generate consultation tokens, process upfront payments, and clear outstanding patient balances during checkout.

---

### 6. Lab Technician Dashboard
* **Access URL**: [http://localhost:5173](http://localhost:5173)
* **Demo Credentials**: Click "Lab Technician" under Staff Portal (`staff@test.com` | `staff123`)
* **Role Identifier**: `LAB_TECHNICIAN`
* **Core Purpose**: Pathology collection tracking, test diagnostic processing, and result logging.

#### Key Features:
* **Active Pathology Queues** (`LabTechnicianDashboard.jsx`): View a live feed of diagnostic tests ordered by consulting doctors.
* **Pathology Result Console** (`LabReportsPage.jsx`): Input diagnostic findings (e.g. Hemoglobin levels, cholesterol metrics, urine properties) and attach report files.
* **Digital Report Release**: Instantly publish completed reports. Released reports appear on the **Doctor's Dashboard** and are downloadable in the **Patient Mobile App**.

---

### 7. Hospital Pharmacist Dashboard
* **Access URL**: [http://localhost:5173](http://localhost:5173)
* **Demo Credentials**: Click "Hospital Pharmacist" under Staff Portal (`staff@test.com` | `staff123`)
* **Role Identifier**: `PHARMACIST`
* **Core Purpose**: Dispense prescribed medications, manage drug inventories, and track sales receipts.

#### Key Features:
* **Prescription Dispatch Desk** (`PharmacistDashboard.jsx`): Search prescriptions using patient names or IDs. Review digital dosage instructions written by consulting doctors, and mark them as **DISPENSED**.
* **Drug Stock Management**: Add, edit, or delete items in the medicine database. Update pricing, adjust quantities, set minimum safety stock warning levels, and flag prescription requirements (Rx status).
* **Pharmacy Billing Ledger** (`HospitalAdminBillingPage.jsx`): Track transaction details for cash, card, and insurance drug sales.

---

### 8. Ward Support (Ward Boy) Dashboard
* **Access URL**: [http://localhost:5173](http://localhost:5173)
* **Demo Credentials**: Click "Ward Support Staff" under Staff Portal (`staff@test.com` | `staff123`)
* **Role Identifier**: `WARD_BOY`
* **Core Purpose**: Bed housekeeping, ward cleaning requests, patient transportation, and support dispatch.

#### Key Features:
* **Ward Grid Matrix** (`WardBoyDashboard.jsx`): View bed status (Occupied, Empty, Needs Cleaning, Maintained) across ICU, General Wards, and Emergency Rooms.
* **Transport Order Queue** (`AdmissionsPage.jsx`): Manage tasks for moving patients (e.g. Stretcher dispatch to transport a patient from Ward B to the Cardiology Lab).
* **Maintenance Logs**: Receive bed cleaning requests sent by clinical nurses, and mark beds as **CLEANED & READY FOR ADMISSION**.

---

### 9. Patient Companion App (Expo Mobile)
* **Access URL**: [http://localhost:8085](http://localhost:8085)
* **Demo Credentials**: `patient@test.com` | `patient123`
* **Role Identifier**: `PATIENT`
* **Core Purpose**: SOS Emergency Panic support, doctor appointment booking, pharmacy shopping, EMR downloads, and live queue telemetry.

```
┌────────────────────────────────────────────────────────┐
│  📢 SANJEEVANI PATIENT HUB                              │
├────────────────────────────────────────────────────────┤
│  [🆘 TRIGGER SOS PANIC]      [⌛ Queue Token: #CARDIO-12]│
│                              [Est. Wait Time: 18 min]  │
├────────────────────────────────────────────────────────┤
│  💊 Medicine Cart            🗓️ Book Appointment       │
│  [Browse Pharmacy]           [Select Doctor    ]       │
└────────────────────────────────────────────────────────┘
```

#### Key Features:
* **SOS Panic System** (`PatientHomeScreen.js`): Instantly triggers an emergency alert. The app polls location coordinates, contacts dispatchers, and provides live telemetry showing the assigned ambulance (`MH-12-SG-5501`) and driver details (`Ramesh Shinde`).
* **Live Queue Tracker**: View active token metrics, estimated wait times, and the number of patients ahead of you.
* **Appointment Scheduling** (`AppointmentsScreen.js`): Browse clinical departments, select specialists, view fees, and book consultation slots.
* **Digital Pharmacy Cart** (`PharmacyScreen.js` & `CartScreen.js`): View available medications, filter by prescription status, add items to the cart, and proceed to checkout.
* **Health Records Hub** (`RecordsScreen.js` & `ReportsScreen.js`): Access historical doctor diagnoses, download laboratory reports, and view prescription details.

---

## 🔁 End-to-End Clinical Workflows

Below are two standard workflows to help you test the integration across all apps:

### 📅 Scenario A: Standard Outpatient Visit (Vitals -> Consultation -> Pharmacy)

```
[Receptionist]             [Nurse]                 [Doctor]              [Pharmacist]
  Onboards Patient   ───>   Records Vitals   ───>   Performs Diagnosis   ───> Dispenses Medicine
  Generates Token          Logs Blood Pressure     Writes Prescription        Clears Inventory
```

1. **Token Registration**:
   * Log into the **Vite Portal** as `staff@test.com` (select **Clinical Receptionist**).
   * Click **"New Registration"** and fill in details for a new patient.
   * Go to **"Token Desk"**, search for the patient, select **Dr. Alice (Cardiology)**, and click **"Generate Token"** (e.g. `#CARDIO-05`).
2. **Clinical Triaging**:
   * Log out, then log back in as `staff@test.com` (select **Clinical Nurse**).
   * Go to the **Queue** page. Locate patient `#CARDIO-05`.
   * Click **"Triage Vitals"** and enter baseline readings: `120/80 mmHg`, `98.6°F`, `72 bpm`, `98% SpO2`. Click **"Save Vitals"**.
3. **Medical Diagnosis**:
   * Log out, then log in as `alice@test.com` | `doctor123` (**Consulting Cardiologist**).
   * Your active queue will show `#CARDIO-05` ready for evaluation.
   * Click **"Start Consultation"**. Review the vitals recorded by the nurse.
   * Under **"Prescription Pad"**, add `Dolo 650` (1-0-1, 5 days) and click **"Finalize Consultation"**.
4. **Pharmacy Dispensing**:
   * Log out, then log back in as `staff@test.com` (select **Hospital Pharmacist**).
   * Go to the **Prescriptions** page. Search for the patient.
   * You will see the active prescription details. Click **"Dispense Prescription"** to update inventory stocks and record payment clearance.

---

### 🚨 Scenario B: Emergency SOS Activation

```
[Patient Mobile App]                      [Nurse Portal Hub]
  Clicks SOS Panic Button ──────────────>   Emergency Banner Triggers
  Shares Live Coordinates                  Dispatches Ward Ambulance
```

1. **SOS Trigger**:
   * Log into the **Expo Mobile Portal** ([http://localhost:8085](http://localhost:8085)) using `patient@test.com` | `patient123`.
   * On the main dashboard screen, click the red **"SOS Panic Button"**.
   * The app will poll your location and display a **Live Tracking Telemetry Panel**. It lists your assigned driver (`Ramesh Shinde`) and vehicle (`MH-12-SG-5501`).
2. **Hospital Response**:
   * Log into the **Vite Portal** ([http://localhost:5173](http://localhost:5173)) as `staff@test.com` (select **Clinical Nurse**).
   * An **Emergency Banner Alert** will flash at the top of the interface, showcasing the incoming SOS details and patient coordinates.
   * The nurse coordinates bed allocation in the **ICU / Emergency Ward** by clicking the bed matrix and marking Bed `ICU-101` as **RESERVED FOR INCOMING SOS**.

---

## 🛠️ Expo Native Mobile Network Configuration

When running the **Patient Mobile App** on physical phones or standalone emulators, you might encounter connection issues because `localhost` points to the device itself rather than the machine running the Spring Boot backend.

Sanjeevani addresses this with an **Auto-Sensing Network Gateway**:

> [!TIP]
> **How Auto-Sensing Works**:
> Under the hood, **`mobile-app/src/services/api.js`** reads the active `SourceCode.scriptURL` from the Expo development bundle.
> It parses your computer's local IP address (e.g. `192.168.1.45`) and automatically routes all API requests from `localhost:10000` to `http://192.168.1.45:10000/api`!

### Troubleshooting Connection Issues:
* Ensure both your host machine and physical phone are connected to the **same Wi-Fi network**.
* If you are running on an **Android Emulator**, the app automatically redirects requests to `http://10.0.2.2:10000/api` (the default gateway loopback to your host machine).
* To manually override the API target, edit **`mobile-app/.env`** and specify your machine's exact local IP address:
  ```env
  EXPO_PUBLIC_API_URL=http://192.168.1.45:10000
  ```
* After editing `.env`, restart the Expo development bundle using `npx expo start -c` to clear the cache.

---

### 🌐 Need Support or Want to Review API Specs?
You can access live API documentation when the backend is running:
* **Interactive Swagger UI**: [http://localhost:10000/swagger-ui.html](http://localhost:10000/swagger-ui.html)
* **Raw JSON OpenAPI Docs**: [http://localhost:10000/api-docs](http://localhost:10000/api-docs)

*Thank you for pair-programming with Antigravity to build and launch the Sanjeevani Hospital Management System!*

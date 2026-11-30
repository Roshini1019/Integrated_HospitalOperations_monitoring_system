# GovHealth Operations System

A full-stack hospital and clinic management web application built with **React**, **Vite**, **Express.js**, and **MySQL**. It implements a role-based clinical workflow connecting **Patients**, **Receptionists**, **Nurses**, **Doctors**, and **Admins**.

---

## Key Clinical Workflow

1. **Patient Appointment Booking**
   - Patients book appointments online by entering personal details, symptoms, and preferred date/time slot.
   - Appointments are created without a doctor (`doctor_id = NULL`) and routed directly to the Receptionist queue with a digital token receipt.

2. **Receptionist Portal (Patient Review & Doctor Mapping)**
   - Receptionists log in with their Staff ID and password to view all booked patients, symptoms, contact info, and walk-in registrations.
   - Receptionists map each patient to an available specialist doctor and can also register walk-in patients.

3. **Nurse Portal (Clinical Vitals Logging)**
   - Nurses log in and open **Digital EMR** to select patients from the active queue.
   - Nurses record and update clinical vitals: **Temperature (°F)**, **Weight (kg)**, **Height (cm)**, **Blood Pressure (BP)**, and **SpO2 (%)**.

4. **Doctor Portal (Mapped Patients, Vitals & Prescriptions)**
   - Doctors log in and see only the patients mapped to them in **Smart Queue** and **Digital EMR**.
   - Doctors inspect all patient details and nurse-recorded vitals, review visit history, and create digital prescriptions.

---

## Tech Stack

- **Frontend:** React 19, React Router DOM, Lucide React, Vite
- **Backend:** Node.js, Express.js, JSON Web Tokens (JWT), CORS, dotenv
- **Database:** MySQL (`mysql2`)

---

## Project Structure

```text
├── public/
├── server/
│   ├── db.sql               # Initial database schema & seed data
│   ├── migration.sql        # Schema updates (beds, vitals columns, nullable doctor_id)
│   ├── index.js             # Express REST API server
│   ├── package.json
│   └── start-backend.bat    # Windows shortcut to start backend
├── src/
│   ├── components/          # Navbar, Hero, BookingModal, Sidebar, etc.
│   ├── pages/
│   │   ├── HomePage.jsx
│   │   ├── LoginPage.jsx
│   │   ├── DashboardPage.jsx
│   │   └── modules/         # QueueModule, EMRModule, BedModule, etc.
│   ├── App.jsx
│   └── main.jsx
├── run-both.bat             # Windows shortcut to run frontend + backend together
├── start-frontend.bat       # Windows shortcut to start frontend
└── package.json
```

---

## Setup & Installation

### 1. Prerequisites
- **Node.js** (v18+ recommended)
- **MySQL Server** (running locally on port `3306`)

### 2. Database Setup
Run the SQL setup and migration scripts in MySQL:
```bash
mysql -u root -p < server/db.sql
mysql -u root -p < server/migration.sql
```

### 3. Configure Environment Variables
Create `server/.env` with your MySQL credentials:
```env
PORT=5000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=govhealth_db
DB_PORT=3306
```

### 4. Install Dependencies
```bash
# Install frontend dependencies
npm install

# Install backend dependencies
cd server
npm install
cd ..
```

---

## Running the Project

### Option A: Windows Batch Files
- Double-click `run-both.bat` to launch both the backend (`http://localhost:5000`) and frontend (`http://localhost:5173`) and open the app in your browser.
- Or run `server/start-backend.bat` and `start-frontend.bat` individually.

### Option B: Terminal Commands
Start the backend API server:
```bash
cd server
npm run dev
```

In a second terminal, start the frontend development server:
```bash
npm run dev
```

Open `http://localhost:5173` in your browser.

---

## Demo Staff Login Credentials

| Role | Staff ID | Password |
| :--- | :--- | :--- |
| **Receptionist** | `STAFF-03` (or `RECP-01`) | `reception123` (or `password123`) |
| **Nurse** | `STAFF-02` (or `NURSE-01`) | `nurse123` (or `password123`) |
| **Doctor** | `DR-01`, `DR-03`, `DR-04`, `DR-05`, `DR-06`, `DR-15` | `password123` |
| **Admin** | `STAFF-01` | `admin123` |

---

## Main API Endpoints

- `GET /api/doctors` — Fetch all doctors
- `POST /api/appointments` — Book a new appointment (`doctor_id` optional)
- `GET /api/appointments` — Fetch appointments (supports `?search=` and `?doctor_id=`)
- `PUT /api/appointments/:booking_id/map-doctor` — Map a patient appointment to a doctor
- `PUT /api/appointments/:booking_id/vitals` — Record/update patient vitals (`weight`, `height`, `bp`, `spo2`, `temperature`)
- `POST /api/login` — Authenticate staff/doctor login and issue JWT
- `GET /api/beds` / `PUT /api/beds/:id` — View and update bed status

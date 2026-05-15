# Presently — Automated Attendance Tracking System

Presently is a demo-ready React + Vite prototype for a smart attendance platform. It combines Admin, Teacher, and Student workflows in one unified web app so judges, instructors, or stakeholders can test the full end-to-end flow without separate mobile/admin applications.

## Features

- **Role simulation:** Top-bar switcher for Admin, Teacher, and Student testing.
- **QR attendance:** Teachers generate expiring QR tokens; students scan with camera or paste payloads.
- **Security simulation:** Session validation, SHA-256 token hash, expiry enforcement, duplicate blocking, and fake device binding.
- **Realtime mock backend:** Zustand + localStorage simulate Firestore-style realtime updates.
- **Offline mode:** Queue attendance locally, show pending sync, and auto/manual sync when online.
- **Admin tools:** Student/teacher CRUD, classes, subjects, attendance records, alerts, and searchable tables.
- **Teacher tools:** QR session creation, live monitor, manual attendance, duplicate awareness, and session ending.
- **Student tools:** Attendance percentage, subject stats, history, QR scanner, and warnings.
- **Analytics:** Recharts dashboards for daily, class-wise, low attendance, heatmap, and subject analytics.
- **Reports:** CSV, Excel, and PDF exports using client-side libraries.
- **Demo controls:** Seed data, reset database, fake attendance generator, offline sync simulation, and low attendance alerts.

## Demo Data

The app seeds realistic mock data:

- 100 students
- 10 teachers
- 5 classes
- 8 subjects
- 28 days of attendance history

## Demo Credentials

Authentication is mocked for fast testing. Use the role switcher instead of a login screen.

- **Admin:** `admin@presently.demo / demo123`
- **Teacher:** `teacher1 / demo123`
- **Student:** `student1 / demo123`

## Recommended Demo Flow

1. Open **Admin Panel** and add or inspect students and teachers.
2. Switch to **Teacher**, select class/subject/section, and generate a QR session.
3. Switch to **Student**, choose a student from the same class/section, click **Use Active Demo QR**, and validate attendance.
4. Return to **Teacher** to watch the live monitor update.
5. Open **Dashboard** or **Analytics** to see charts update.
6. Toggle **Offline Mode**, scan again in another new session, then toggle back online or click **Simulate Offline Sync**.
7. Open **Reports** and export CSV, Excel, or PDF.


## Live No-Install Demo

If package installation is blocked, Presently also includes a self-contained live build in `dist/index.html`. Start it with either command:

```bash
npm run live
# or
python3 -m http.server 5173 --directory dist --bind 0.0.0.0
```

Then open <http://localhost:5173>. The live build uses localStorage and requires no npm dependencies, so it is suitable for quick judge testing in restricted environments.

## Local Setup

```bash
npm install
npm run dev
```

## Production Build

```bash
npm run build
npm run preview
```

## Deployment

The project is static-host ready.

### Netlify

- Build command: `npm run build`
- Publish directory: `dist`

### Vercel

- Framework preset: Vite
- Build command: `npm run build`
- Output directory: `dist`

## Architecture

```text
src/
├── components/   # reusable UI cards, tables, toasts
├── pages/        # route-level Admin/Teacher/Student/Dashboard/etc.
├── services/     # attendance validation and QR token services
├── store/        # Zustand localStorage-backed mock database
├── hooks/        # reserved for future reusable hooks
├── utils/        # date, id, hash, download helpers
├── mock/         # demo data generator
├── layouts/      # unified app shell/sidebar/top controls
├── charts/       # Recharts analytics components
├── exports/      # CSV, Excel, PDF export utilities
```

## Notes for Production Conversion

This prototype deliberately uses mock auth and localStorage for speed. For production, replace the Zustand persistence layer with Firebase Auth + Firestore, move QR signature validation to a trusted backend/cloud function, and split the UI into dedicated Admin, Teacher, and Student apps.

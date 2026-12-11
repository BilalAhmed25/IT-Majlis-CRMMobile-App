# CRMMobileApp — Module Roadmap & Task Tracker

Mirrors the Web CRM (`Web/Frontend` & `Web/Backend`) with full RBAC parity (`AuthContext` + `<PermissionGate>`), Google Sans typography, `#006837` brand theme, shadow-free Soft UI, and `FloatingInput` / `FloatingSelect` components.

---

## 0. Foundation, Auth & Core Shell
- [x] **Project Setup & Architecture**: Expo SDK 58 + Expo Router, `theme.styles.js` (`#006837` primary, `#F6F7F9` canvas, `#FFFFFF` cards, `1px` borders, zero shadows), Google Sans fonts, `apiClient.js`, `AuthContext.jsx`, `PermissionGate.jsx`, `SoftCard.jsx`, `SkeletonBox.jsx`, `FloatingInput.jsx`, `FloatingSelect.jsx`
- [x] **Animated Splash Screen**: `AnimatedSplash.jsx` (bare logo + `IT Majlis CRM` + emerald progress bar, renders before navigator)
- [x] **Authentication & Forgot Password**: `AuthScreen.jsx` (solid `#006837` hero + curved white sheet, Sign In + slide-down/slide-up 2-step Email OTP Forgot Password via `POST /api/auth/forgot-password` & `POST /api/auth/reset-password`)
- [x] **Dashboard**: `DashboardScreen.jsx` (campus switcher, RBAC-gated KPIs from `/api/reports/daily-attendance` & `/api/students/stats`, today's check-in activity feed)
- [x] **Profile & Security**: `ProfileScreen.jsx` — view/edit own profile (`PUT /api/auth/profile`) and change password (`PUT /api/auth/change-password`)

---

## 1. Academic & Examination (`academic`)
- [x] **Student Admissions & Directory** (`permission: "admissions"`)
  - [x] Searchable & filterable student list + detail view (`LeadsScreen.jsx`, `LeadDetailScreen.jsx`)
  - [x] Full **New Admission Form** (`POST /api/students`), **Edit Student** (`PUT /api/students/:id`), **Delete Student** (`DELETE /api/students/:id`), and **Student Class/Teacher History** modal/screen (`StudentFormModal.jsx`, `LeadDetailScreen.jsx`)
- [x] **Marks Entry** (`permission: "monthly-tests"`)
  - [x] Select campus, exam date, and lookup student by Reg No; record & save monthly question marks, Qawaid/Ijra, Paras & remarks (`/api/tests/monthly/*`)
- [x] **Gazette & Marksheets** (`permission: "monthly-reports"`)
  - [x] View monthly exam gazette summary & individual student progress/result cards (`/api/tests/monthly/teacher-roster-report`)

---

## 2. Administration & Staff (`admin`)
- [x] **User Profiles & Staff Directory** (`permission: "users"`)
  - [x] Staff directory sorted by per-campus `profileOrder`, campus/section/designation filters, search (`/api/users`)
  - [x] Create / Edit / Delete staff profile with per-campus `profileOrder` dropdown (`Skipped` / `Next Available` / `Auto-Shift`), Up/Down reorder, and terminal push (`POST /api/users/:id/push-device`)
- [x] **Access Management** (`permission: "access-management"`)
  - [x] View campus designations and toggle module permissions per designation (`/api/designations`, `/api/organization`)
- [x] **Campuses & Devices** (`permission: "institutes"`)
  - [x] View & manage campus branches, campus sections/wings, and biometric terminal IP/port config (`/api/institutes`, `/api/sections`)

---

## 3. Communication & SMS (`communication`)
- [x] **Announcements** (`permission: "announcements"`)
  - [x] View announcement history and broadcast new campus announcements / SMS notifications (`/api/announcements`)
- [x] **SMS Logs** (`permission: "sms-logs"`)
  - [x] View SMS queue & delivery history (Pending, Sent, Failed, Voided) with status filters (`/api/sms`)
- [x] **SMS Templates** (`permission: "templates"`)
  - [x] View & edit Urdu SMS templates and dynamic placeholders (`/api/sms/templates`)

---

## 4. Attendance & Telemetry (`attendance`)
- [ ] **My Attendance** (`permission: "my-attendance"` — all active users)
  - [ ] Personal monthly attendance calendar, daily check-in/out punches, late & absent summary (`/api/reports/profile-attendance`)
- [ ] **Attendance Reports** (`permission: "monthly"`)
  - [ ] Daily & Monthly attendance reports per campus/section, late & `Kam` minutes breakdown, excursions (`Darmiyan`), and slip detail view (`/api/reports/daily-attendance`, `/api/reports/monthly-attendance`)
- [ ] **Shift Management** (`permission: "shifts"`)
  - [ ] View/manage shifts and employee shift assignment history (`/api/shifts`)
- [ ] **Transaction Logs** (`permission: "live"`)
  - [ ] Biometric punch transaction logs with campus/date/user filters and void/unvoid support (`/api/attendance`)
- [ ] **Terminals Sentinel** (`permission: "sentinel"`)
  - [ ] Multi-campus terminal connection status, manual reconnect, and log sync triggers (`/api/device`, `/api/agent`)

---

## 5. Navigation & Shell Polish
- [x] **RBAC Module Hub / Drawer**: Clean navigation hub ("Modules" tab in `app/(tabs)/modules.jsx` & `ModulesHubScreen.jsx`) grouping all authorized Web CRM modules into the 4 categories above so users can reach every permitted inner screen effortlessly.

# OcuTrack UI Feature Inventory & Contract Verification

This document inventories every verified route, page, component, hook, context, API integration, and test contract found in the local OcuTrack codebase (`frontend/src/` and `backend/app/`) that must remain 100% functional across the visual redesign.

---

## 1. Verified Application Routes (`frontend/src/App.tsx` & `frontend/src/routes/index.tsx`)

| Route Path | Component | Auth Guard | Primary Purpose |
|---|---|---|---|
| `/` | `LandingPage` | Public | Editorial product showcase, interactive ocular demos, methodology, and entry CTAs |
| `/login` | `LoginPage` | Public | Staff authentication (`supervising_clinician`, `community_health_worker`), Supabase Auth + local fallback, 1-click evaluator bypass (`Dr. Elena Vance`, `Aarav Sharma`) |
| `/console`, `/dashboard` | `DashboardPage` | `RequireAuth` | Staff workspace home: KPI counts, recent patients table, Register Participant modal, New Test shortcuts |
| `/clinic-overview`, `/overview` | `ClinicOverviewPage` | `RequireAuth` | Collective clinic analytics: 4 KPIs, Triage Status Distribution (7D/30D/ALL), Capture Quality Diagnostics, Attention Priority Queue, Live vs Sample toggle |
| `/patients` | `PatientsPage` | `RequireAuth` | Pseudonymous cohort registry: search (`?search=`), age-band filter (`18-29`..`70+`), Register Participant modal, patient cards/rows |
| `/patients/:patientId` | `PatientDetailPage` | `RequireAuth` | Individual participant profile, consent status, Longitudinal Trend Chart (`latency` / `velocity` / `gain`), visit history table |
| `/reports` | `ReportsDirectoryPage` | `RequireAuth` | Cross-patient reports & pending sessions archive with search, patient dropdown, status filter (`all`/`complete`/`pending`/`attention`), inline Analyze trigger |
| `/assessments/new` | `NewAssessmentPage` | `RequireAuth` | 3-step assessment initializer: select/create patient, choose battery (`both`/`pupil_reflex`/`smooth_pursuit`) + lighting method/notes, mandatory informed consent checkbox |
| `/assessments/:assessmentId/pupil-test` | `PupilTestPage` | `RequireAuth` | 15s PLR capture: `useCamera`, 3s countdown, automatic 5.0s white screen flash stimulus, `useMediaRecorder`, `useRecordingQuality` gate, `SampleVideoFallback` (synthetic benchmark + file upload), multipart upload |
| `/assessments/:assessmentId/pursuit-test` | `PursuitTestPage` | `RequireAuth` | 10s Smooth Pursuit capture: `SmoothPursuitTarget` (`horizontal-sweep-v1` 0.3 Hz sinusoid), `useCamera` PiP, `useMediaRecorder`, `useRecordingQuality`, `SampleVideoFallback`, multipart upload + `triggerAnalysis` |
| `/assessments/:assessmentId/processing` | `ProcessingPage` | `RequireAuth` | Honest 2s backend polling (`getAssessment`), elapsed seconds timer, 5-stage pipeline indicator, completion metrics or failure retry (`triggerAnalysis`) |
| `/assessments/:assessmentId/report` | `AssessmentReportPage` | `RequireAuth` | Full clinical report: patient/visit switcher, `Simple View` vs `Clinical Detail` toggle, `Print Report`, Plain-Language Summary, Quality warnings, PLR metrics + `PupilCurveChart`, Pursuit metrics + `SmoothPursuitChart`, `BaselineComparisonView`, `SequenceDynamicsSection`, `patient-next-steps` Action Plan, regulatory disclaimer |
| `/about`, `/limitations` | `AboutLimitationsPage` | Public | Methodology, Can vs Cannot scope boundaries, hardware/lighting constraints, experimental TCN status, privacy guarantees |
| `/privacy` | `PrivacyPolicyPage` | Public | Privacy Policy (ephemeral video destruction, pseudonymous data scope, retention, inquiries) |
| `/terms` | `TermsConditionsPage` | Public | Terms & Conditions (investigational scope, clinician responsibility, hardware conditions, liability) |
| `*` | `<Navigate to="/" replace />` | Public | Fallback redirect |

---

## 2. Backend API Dependencies (`backend/app/api/*` & `frontend/src/services/*`)

| Endpoint | Frontend Service Function | Used By |
|---|---|---|
| `GET /api/health` | `checkBackendHealth()` | `Header` (35s health polling) |
| `GET /api/patients` | `getPatients()` | `DashboardPage`, `PatientsPage`, `NewAssessmentPage`, `ReportsDirectoryPage`, `AssessmentReportPage`, `clinicAnalyticsService` |
| `POST /api/patients` | `createPatient(payload)` | `CreatePatientModal` |
| `GET /api/patients/{id}` | `getPatient(patientId)` | `PatientDetailPage` |
| `GET /api/patients/{id}/history` | `getPatientHistory(patientId)` | `PatientDetailPage`, `AssessmentReportPage` |
| `GET /api/assessments` | `listAssessments(params)` | `ReportsDirectoryPage` |
| `POST /api/assessments` | `createAssessment(payload)` | `NewAssessmentPage` |
| `GET /api/assessments/{id}` | `getAssessment(assessmentId)` | `PupilTestPage`, `ProcessingPage`, `AssessmentReportPage` |
| `POST /api/assessments/{id}/pupil-video` | `uploadPupilVideo(id, blob, meta)` | `PupilTestPage` |
| `POST /api/assessments/{id}/pursuit-video` | `uploadPursuitVideo(id, blob, meta)` | `PursuitTestPage` |
| `POST /api/assessments/{id}/analyze` | `triggerAnalysis(assessmentId)` | `PupilTestPage`, `PursuitTestPage`, `ProcessingPage`, `AssessmentReportPage`, `ReportsDirectoryPage` |
| `POST /api/assessments/{id}/compare` | `compareAssessment(id, baselineId)` | `assessmentService` |

---

## 3. Core Hooks, Providers, and Global Shortcuts

1. **`AuthContext` (`frontend/src/context/AuthContext.tsx`):**
   - In-memory staff session (intentionally clears `localStorage` / `sessionStorage` on init & save so reloads require re-login in production; seeds `DEMO_CLINICIAN` in `NODE_ENV=test` / `MODE=test`).
   - Supports Supabase `signInWithPassword` + automatic offline demo fallback + `loginDemo(role)`.
2. **`LanguageProvider` (`frontend/src/i18n/LanguageContext.tsx`):**
   - 4 languages: `en`, `hi`, `es`, `fr` persisted in `ocutrack_language` and synced to `document.documentElement.lang`.
   - Note: Existing tests (`i18n.test.tsx`) click language buttons labelled `HI`, `ES`, `FR` and assert localized strings from `dict.story.badge`, `dict.protocolsSection.items[0].title`, `dict.landingFooter.heading`, `dict.dashboardPage.registerParticipant`, `dict.appFooter.clinicalNavigation`, `dict.patientsPage.badge`, `dict.newAssessmentPage.badge`, `dict.newAssessmentPage.step1Title`, `dict.aboutPage.badge`, `dict.aboutPage.notDiagnosticTitle`.
3. **`HelpDrawerContext` (`frontend/src/context/HelpDrawerContext.tsx`) & `ProtocolHelpDrawer`:**
   - Global keyboard shortcuts: `Shift + ?` or `?` (outside input/textarea/select) toggles drawer; `Escape` closes drawer.
   - Automatically matches active route against `CLINICAL_PROTOCOLS` (`protocolRegistry.ts`), pins active SOP, filters across protocols + troubleshooting items.
4. **`Header` Search Shortcut:**
   - `Cmd/Ctrl + K` or `/` opens participant search modal, navigating to `/patients?search=...`.
5. **Camera & Capture Hooks (`useCamera`, `useMediaRecorder`, `useRecordingQuality`):**
   - `rural_clinic` (480p/750kbps) & `standard` (720p/1.5Mbps) profiles with automatic `OverconstrainedError` fallback.
   - Torch toggle (`toggleTorch`), track disconnect handling, unmount cleanup.
   - Quality gating rules: PLR ≥ 6s (12s nominal), SPEM ≥ 4s (8s nominal), size ≥ 8 KB, resolution ≥ 320×240, FPS ≥ 8 (15+ nominal), plus instant acceptance for labelled synthetic benchmarks.

---

## 4. Existing Test Assertions to Preserve (`frontend/src/test/*`)

All 15 Vitest test files (59 tests) currently pass. Key UI text/test-id contracts checked by tests:
- `App.test.tsx`:
  - Landing page contains `'OcuTrack'`, `'ENTER RESEARCH CONSOLE'`, `'Start Clinical Screening'`, `/AUTONOMIC PUPILLARY LIGHT REFLEX/i`, `/SMOOTH PURSUIT OCULAR MOTOR CONTROL/i`, `/LONGITUDINAL TEMPORAL DRIFT/i`.
  - Console header contains `'CONSOLE'`, `'COHORTS'`, `'PROTOCOL'`, and handles offline backend (`'Backend Service Unavailable'`).
- `auth.test.tsx`:
  - Clicking `'OcuTrack'` returns to `/`, clicking `en.hero.enterConsole` redirects to `/login` showing `en.auth.loginTitle` and `en.auth.loginRequiredNotice`.
  - Clicking `en.auth.signIn` enters `/console` (`en.dashboardPage.registerParticipant`).
  - Clicking `'COHORTS'` while signed out redirects to `/login`; clicking `en.auth.clinicianSub` redirects to `/patients` (`en.patientsPage.badge`).
- `i18n.test.tsx`:
  - Language buttons `'EN'`, `'HI'`, `'ES'`, `'FR'` switch UI across Landing, Console, Patients, New Assessment, About, and Footers.
- `AssessmentReportPage.test.tsx`:
  - Expects `'Ocular Measurement & Biomarker Report'`, `'Plain-Language Patient Summary'`, `'Suggested Next Steps for Patient'`, `'Experimental Model Output'`, `'Notice of Regulatory & Clinical Status'`, `data-testid="patient-next-steps"`, and exact guidance titles/CTAs.
- `AboutLimitationsPage.test.tsx`, `ReportsDirectoryPage.test.tsx`, `ProcessingPage.test.tsx`, `charts.test.tsx`:
  - Expect existing clinical terminology, `data-testid` attributes, and localized labels to remain intact.

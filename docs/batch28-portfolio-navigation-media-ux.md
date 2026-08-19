# Batch 28 — Portfolio Information Architecture, Navigation Redesign, Media-Enabled Experience/Certificates/Achievements & Admin CMS

## Summary

Redesigned the sidebar and mobile navigation with IntersectionObserver-driven active state tracking, added full-stack image upload support to Experience, Certificates, and Achievements (schema + API + admin CMS + public display), renamed "Work" → "Projects" throughout the UI, cleaned up seed data, and added a reusable ImageUploadField component.

## Changes

### Backend (10 files)

#### Schema & Migration
- **`prisma/schema.prisma`** — Added `imageUrl String?` to `Experience` and `Achievement` models
- **`prisma/migrations/20260819160019_add_image_url_to_experience_achievement/migration.sql`** — New migration

#### Repositories
- **`src/repositories/experience.repository.js`** — Added `imageUrl: true` to `publicSelect` and `adminSelect`
- **`src/repositories/achievement.repository.js`** — Added `imageUrl: true` to `publicSelect` and `adminSelect`

#### Validators
- **`src/validators/experience.validator.js`** — Added `imageUrl` to `ALLOWED_FIELDS` and string validation
- **`src/validators/achievement.validator.js`** — Added `imageUrl` to `ALLOWED_FIELDS` and string validation

#### Services
- **`src/services/experience.service.js`** — Added `uploadExperienceImage` and `deleteExperienceImage` with magic bytes validation (JPEG/PNG/WebP), Cloudinary upload to `portfolio/experiences/{id}`, and best-effort old image deletion
- **`src/services/certificate.service.js`** — Added `uploadCertificateImage` and `deleteCertificateImage` (same pattern)
- **`src/services/achievement.service.js`** — Added `uploadAchievementImage` and `deleteAchievementImage` (same pattern)

#### Routes & Controllers
- **`src/middlewares/upload.js`** — Added `uploadEntityImageFile` export (5MB limit, JPEG/PNG/WebP validation)
- **`src/routes/experience.routes.js`** — Added `POST /:id/image` and `DELETE /:id/image` routes
- **`src/routes/certificate.routes.js`** — Added image routes
- **`src/routes/achievement.routes.js`** — Added image routes
- **`src/controllers/experience.controller.js`** — Added `uploadExperienceImage` and `deleteExperienceImage` handlers
- **`src/controllers/certificate.controller.js`** — Added `uploadCertificateImage` and `deleteCertificateImage` handlers
- **`src/controllers/achievement.controller.js`** — Added `uploadAchievementImage` and `deleteAchievementImage` handlers

#### Seed Data
- **`scripts/seed-demo.js`** — Removed "Personal Portfolio Website" redundant project (5→4 projects), added `imageUrl: null` to experience and achievement records

### Frontend (10 files)

#### Navigation Redesign
- **`src/hooks/useActiveSection.js`** — **NEW** — IntersectionObserver-based hook tracking active section with `rootMargin: "-20% 0px -60% 0px"`
- **`src/components/layout/SidebarNavigation.jsx`** — **Rewritten** — 9 nav items (Home, About, Skills, Experience, Education, Projects, Certificates, Achievements, Contact), IntersectionObserver active state with subtle accent bar indicator
- **`src/components/layout/Header.jsx`** — **Rewritten** — Mobile: overlay backdrop, 2-column responsive grid, Escape key support, click-outside-to-close, body scroll lock, focus restoration to hamburger

#### Rename
- **`src/features/profile/Hero.jsx`** — "View work" → "View projects"
- **`src/features/projects/Projects.jsx`** — Section heading "Work" → "Projects"

#### API Services
- **`src/services/api/experience.api.js`** — Added `uploadExperienceImage` and `deleteExperienceImage`
- **`src/services/api/certificates.api.js`** — Added `uploadCertificateImage` and `deleteCertificateImage`
- **`src/services/api/achievements.api.js`** — Added `uploadAchievementImage` and `deleteAchievementImage`

#### Admin CMS
- **`src/components/admin/ImageUploadField.jsx`** — **NEW** — Reusable image upload component with preview, file select, drag/drop, validation (5MB, JPEG/PNG/WebP), upload/remove actions, loading states, and cancel
- **`src/pages/admin/AdminExperiencePage.jsx`** — Integrated ImageUploadField in edit form, added image thumbnail in list view, added upload/remove handlers
- **`src/pages/admin/AdminCertificatesPage.jsx`** — Replaced text URL input with ImageUploadField, added image thumbnail in list view, added upload/remove handlers
- **`src/pages/admin/AdminAchievementsPage.jsx`** — Integrated ImageUploadField in edit form, added image thumbnail in list view, added upload/remove handlers

#### Public Display
- **`src/features/experience/Experience.jsx`** — Added image thumbnail display below description
- **`src/features/achievements/Achievements.jsx`** — Added image thumbnail display alongside link arrow
- **`src/features/certificates/Certificates.jsx`** — Already had image display (unchanged)

## Verification

- Backend lint: **PASS** (0 errors)
- Frontend lint: **PASS** (0 errors)
- Frontend build: **PASS** (960ms, all chunks output correctly)
- `ImageUploadField` properly code-split into separate chunk

## Notes

- `imageUrl` on Certificate already existed before Batch 28 — no schema change needed
- Section DOM id remains `work` (not `projects`) for hash URL consistency
- Playwright tests not found in repo — prior test count from earlier batches may refer to tests that were removed or not committed
- Cloudinary folders: `portfolio/experiences/{id}`, `portfolio/certificates/{id}`, `portfolio/achievements/{id}`
- Image upload API: multipart/form-data via multer, magic bytes validation, 5MB limit

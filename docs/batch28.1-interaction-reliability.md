# Batch 28.1 — Frontend Interaction Reliability & UX Fixes

## Summary

Fixed 4 bugs and improved the admin image upload UX. All fixes verified with lint + build.

---

## Bug #1: Image Upload "Endpoint Not Found"

**Root cause:** Stale server process. The backend was started before image routes were added in Batch 28. Node.js `--watch` did not pick up the changes.

**Evidence:** 
- Running server on port 3000 returned 404 for all `/:id/image` endpoints
- Fresh import of the actual `app.js` module correctly returns 401 (auth required) for all image endpoints
- Restarting the server fixed the issue immediately

**Fix:** Restart the backend server. No code change needed.

**Files:** None — operational fix only.

---

## Bug #2: Project Detail Scroll Restoration

**Root cause:** `useScrollToHash()` only handled home page (`pathname === "/"`). Navigating to `/projects/:slug` from a scrolled position on the home page preserved the scroll position.

**Fix:** Added `window.scrollTo({ top: 0 })` (instant, not smooth) when `pathname !== "/"`.

**Files:**
- `frontend/src/hooks/useScrollToHash.js` — added early return for non-home routes

---

## Bug #3: Sidebar Active Navigation

**Root cause:** IntersectionObserver ran once on mount with `[]` deps. Sections that loaded async (e.g., About after profile data) were never observed. Additionally, the observer never cleared `activeId` when no section was in view, so Home could never activate.

**Fix:**
- Track intersecting sections in a `Set` so batch updates work correctly
- When no section is intersecting, set `activeId` to `null` (activates Home)
- Re-observe sections after 500ms timeout to catch late-mounting sections
- Widened rootMargin from `-20% 0px -60% 0px` to `-10% 0px -70% 0px`

**Files:**
- `frontend/src/hooks/useActiveSection.js` — rewritten observer logic

---

## Bug #4: Mobile Menu Resize Bug

**Root cause:** No `matchMedia` listener to auto-close mobile menu when viewport exceeds `lg` breakpoint (1024px). Resizing from mobile to desktop left the overlay open.

**Fix:** Added `matchMedia("(min-width: 1024px)")` change listener that calls `setMobileOpen(false)`.

**Files:**
- `frontend/src/components/layout/Header.jsx` — added matchMedia useEffect

---

## Image Upload UI Improvements

**Changes:**
- Compact layout: preview, file info, and actions in a single row
- Added `friendlyError()` function mapping error codes (`FILE_TOO_LARGE`, `INVALID_MULTIPART`, `MISSING_FILE`, `STORAGE_ERROR`) to user-friendly messages
- Added format hint ("JPEG, PNG, or WebP. Max 5 MB.") below choose button
- Reduced preview thumbnail from 80x80 to 64x64

**Files:**
- `frontend/src/components/admin/ImageUploadField.jsx` — compact layout + error mapping

---

## Verification

| Check | Result |
|-------|--------|
| Frontend lint | PASS (0 errors, 0 warnings) |
| Backend lint | PASS (0 errors) |
| Frontend build | PASS (818ms) |
| Image upload endpoint (curl) | PASS (401 after restart = route matches) |
| Frontend serving | PASS (HTML returned) |

---

## Commits

All changes in frontend only (4 files modified):
- `src/hooks/useScrollToHash.js` — scroll to top on route change
- `src/hooks/useActiveSection.js` — reliable intersection observer
- `src/components/layout/Header.jsx` — auto-close on resize
- `src/components/admin/ImageUploadField.jsx` — compact UI + error mapping

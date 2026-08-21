import { lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route } from "react-router";
import Layout from "./components/layout/Layout";
import AdminLayout from "./components/layout/AdminLayout";
import AuthProvider from "./features/admin/auth/AuthProvider";
import ProtectedRoute from "./features/admin/auth/ProtectedRoute";
import GuestRoute from "./features/admin/auth/GuestRoute";
import HomePage from "./pages/HomePage";

const ProjectDetailPage = lazy(() => import("./pages/ProjectDetailPage"));
const NotFoundPage = lazy(() => import("./pages/NotFoundPage"));
const AdminLoginPage = lazy(() => import("./pages/admin/AdminLoginPage"));
const AdminDashboardPage = lazy(() => import("./pages/admin/AdminDashboardPage"));
const AdminProfilePage = lazy(() => import("./pages/admin/AdminProfilePage"));
const AdminSkillsPage = lazy(() => import("./pages/admin/AdminSkillsPage"));
const AdminExperiencePage = lazy(() => import("./pages/admin/AdminExperiencePage"));
const AdminEducationPage = lazy(() => import("./pages/admin/AdminEducationPage"));
const AdminProjectsPage = lazy(() => import("./pages/admin/AdminProjectsPage"));
const AdminCertificatesPage = lazy(() => import("./pages/admin/AdminCertificatesPage"));
const AdminAchievementsPage = lazy(() => import("./pages/admin/AdminAchievementsPage"));
const AdminSocialLinksPage = lazy(() => import("./pages/admin/AdminSocialLinksPage"));
const AdminMessagesPage = lazy(() => import("./pages/admin/AdminMessagesPage"));

function AdminSuspense() {
  return (
    <Suspense
      fallback={
        <div className="flex h-dvh items-center justify-center text-sm text-muted">
          Loading...
        </div>
      }
    >
      <AdminLayout />
    </Suspense>
  );
}

export default function App() {
  return (
    <>
      <BrowserRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<HomePage />} />
            <Route
              path="projects/:slug"
              element={
                <Suspense fallback={<div className="flex h-dvh items-center justify-center text-sm text-muted">Loading...</div>}>
                  <ProjectDetailPage />
                </Suspense>
              }
            />
            <Route
              path="*"
              element={
                <Suspense fallback={<div className="flex h-dvh items-center justify-center text-sm text-muted">Loading...</div>}>
                  <NotFoundPage />
                </Suspense>
              }
            />
          </Route>

          <Route element={<AuthProvider />}>
            <Route element={<GuestRoute />}>
              <Route
                path="/admin/login"
                element={
                  <Suspense fallback={<div className="flex h-dvh items-center justify-center text-sm text-muted">Loading...</div>}>
                    <AdminLoginPage />
                  </Suspense>
                }
              />
            </Route>

            <Route element={<ProtectedRoute />}>
              <Route element={<AdminSuspense />}>
                <Route path="/admin" element={<AdminDashboardPage />} />
                <Route path="/admin/profile" element={<AdminProfilePage />} />
                <Route path="/admin/skills" element={<AdminSkillsPage />} />
                <Route path="/admin/experience" element={<AdminExperiencePage />} />
                <Route path="/admin/education" element={<AdminEducationPage />} />
                <Route path="/admin/projects" element={<AdminProjectsPage />} />
                <Route path="/admin/certificates" element={<AdminCertificatesPage />} />
                <Route path="/admin/achievements" element={<AdminAchievementsPage />} />
                <Route path="/admin/social-links" element={<AdminSocialLinksPage />} />
                <Route path="/admin/messages" element={<AdminMessagesPage />} />
              </Route>
            </Route>
          </Route>
        </Routes>
      </BrowserRouter>
    </>
  );
}

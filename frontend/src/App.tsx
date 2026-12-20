import { isApiConfigured } from "./lib/api/client";
import { BrowserRouter, Navigate, Outlet, Route, Routes } from "react-router-dom";
import { PublicShell } from "./components/layout";
import { RequireRole } from "./components/auth/RouteGuards";
import { AuthProvider } from "./lib/auth";
import { SectionProvider } from "./context/SectionContext";
import { Card, Eyebrow } from "./components/ui";
import LandingPage from "./pages/public/LandingPage";
import AboutPage from "./pages/public/AboutPage";
import ContactPage from "./pages/public/ContactPage";
import PrivacyPage from "./pages/public/PrivacyPage";
import LoginPage from "./pages/auth/LoginPage";
import RegisterPage from "./pages/auth/RegisterPage";
import IdentityPage from "./pages/vendor/IdentityPage";
import DocumentsPage from "./pages/vendor/DocumentsPage";
import SectionsPage from "./pages/vendor/SectionsPage";
import StatusPage from "./pages/vendor/StatusPage";
import VerificationQueuePage from "./pages/admin/VerificationQueuePage";
import VerificationDetailPage from "./pages/admin/VerificationDetailPage";

export default function App() {
  if (import.meta.env.DEV && !isApiConfigured()) {
    return (
      <main role="alert" className="flex min-h-dvh items-center justify-center bg-page px-5 py-10 text-ink">
        <section className="w-full max-w-lg rounded-[10px] border border-border bg-white p-6 sm:p-8">
          <h1 className="font-heading text-2xl font-semibold text-primary">Configuration required</h1>
          <p className="mt-3 text-sm leading-6 text-muted">
            Set <code className="rounded bg-page px-1.5 py-0.5 font-mono">VITE_API_URL</code> in
            <code className="ml-1 rounded bg-page px-1.5 py-0.5 font-mono">frontend/.env</code> to the backend API URL, then restart the frontend.
          </p>
          <p className="mt-3 break-all text-sm text-muted">Example: VITE_API_URL=http://localhost:4000/api/v1</p>
        </section>
      </main>
    );
  }
  return (
    <BrowserRouter>
      <AuthProvider>
        <SectionProvider>
          <AppRoutes />
        </SectionProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

function AppRoutes() {
  return (
    <Routes>
      <Route element={<PublicShell><Outlet /></PublicShell>}>
        <Route path="/" element={<LandingPage />} />
        <Route path="/elderly" element={<LandingPage />} />
        <Route path="/babysitting" element={<LandingPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/privacy" element={<PrivacyPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      <Route element={<RequireRole role="CUSTOMER" />}>
        <Route path="/home" element={<PlaceholderPage title="Customer home" message="Your customer dashboard will be available in a later step." />} />
      </Route>

      <Route element={<RequireRole role="VENDOR" />}>
        <Route path="/caregiver" element={<Navigate to="/caregiver/verification/identity" replace />} />
        <Route path="/caregiver/verification" element={<Navigate to="/caregiver/verification/identity" replace />} />
        <Route path="/caregiver/verification/identity" element={<IdentityPage />} />
        <Route path="/caregiver/verification/documents" element={<DocumentsPage />} />
        <Route path="/caregiver/verification/sections" element={<SectionsPage />} />
        <Route path="/caregiver/verification/status" element={<StatusPage />} />
      </Route>

      <Route element={<RequireRole role="ADMIN" />}>
        <Route path="/admin" element={<Navigate to="/admin/verification" replace />} />
        <Route path="/admin/verification" element={<VerificationQueuePage />} />
        <Route path="/admin/verification/:id" element={<VerificationDetailPage />} />
      </Route>
    </Routes>
  );
}

function PlaceholderPage({ title, message }: { title: string; message: string }) {
  return (
    <PublicShell>
      <main className="mx-auto max-w-page px-5 py-12 sm:px-8">
        <Card>
          <Eyebrow>CareConnect</Eyebrow>
          <h1 className="mt-2 font-heading text-2xl font-semibold text-primary">{title}</h1>
          <p className="mt-2 text-sm leading-6 text-muted">{message}</p>
        </Card>
      </main>
    </PublicShell>
  );
}

function NotFoundPage() {
  return (
    <section className="mx-auto max-w-page px-5 py-20 text-center sm:px-8">
      <h1 className="font-heading text-3xl font-semibold text-primary">Page not found</h1>
      <p className="mt-3 text-sm text-muted">The page you’re looking for doesn’t exist.</p>
    </section>
  );
}

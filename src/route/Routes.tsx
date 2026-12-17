import { lazy, Suspense, useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  BrowserRouter,
  Navigate,
  Outlet,
  Route,
  Routes as RouterRoutes,
} from "react-router-dom";
import { ApiError, fetchAdminProfile } from "../lib/api";
import { adminNavigation } from "./adminNavigation";
import { useAdminUser } from "../hooks/useAdminUser";
import { clearAdminSession } from "./auth";
import { AppointmentPage } from "../pages/admin/AppointmentPage";
import { DoctorSchedulePage } from "../pages/admin/DoctorSchedulePage";
import { DoctorListPage } from "../pages/admin/DoctorListPage";
import { BannerListPage } from "../pages/admin/BannerListPage";
import { TipListPage } from "../pages/admin/TipListPage";
import { VideoListPage } from "../pages/admin/VideoListPage";
import ImageListPage from "../pages/admin/ImageListPage";
import { GalleryListPage } from "../pages/admin/GalleryListPage";
import { PaymentListPage } from "../pages/admin/PaymentListPage";
import { SendNotificationPage } from "../pages/admin/SendNotificationPage";
import { CustomNotificationPage } from "../pages/admin/CustomNotificationPage";
import { FaqListPage } from "../pages/admin/FaqListPage";
import { PrivacyPolicyPage } from "../pages/admin/PrivacyPolicyPage";
import { AboutUsPage } from "../pages/admin/AboutUsPage";
import { TermsAndConditionPage } from "../pages/admin/TermsAndConditionPage";
import { RevisitAppointmentPage } from "../pages/admin/RevisitAppointmentPage";
import TodayAppointmentPage from "../pages/admin/TodayAppointmentPage";
import { QueriesPage } from "../pages/admin/QueriesPage";

const LoginPage = lazy(() => import("../components/Login"));
const AdminLayout = lazy(() => import("../components/admin/AdminLayout"));
const DashboardPage = lazy(() => import("../pages/admin/DashboardPage"));
const ProfilePage = lazy(() => import("../pages/admin/ProfilePage"));
const UsersPage = lazy(() => import("../pages/admin/UserlistPage"));
const AdminSectionPage = lazy(() => import("../pages/admin/AdminSectionPage"));
const NotFoundPage = lazy(() => import("../pages/NotFoundPage"));

function RequireAdmin() {
  const hasSession = useAdminUser() !== null;
  const [status, setStatus] = useState<"checking" | "ok" | "denied">(
    hasSession ? "checking" : "denied",
  );

  useEffect(() => {
    if (!hasSession) return;
    let cancelled = false;
    fetchAdminProfile()
      .then(() => !cancelled && setStatus("ok"))
      .catch((error) => {
        if (cancelled) return;
        if (
          error instanceof ApiError &&
          (error.status === 401 || error.status === 403)
        ) {
          clearAdminSession();
          setStatus("denied");
        } else {
          // Server unreachable: keep the stored session instead of logging out.
          setStatus("ok");
        }
      });
    return () => {
      cancelled = true;
    };
  }, [hasSession]);

  if (!hasSession || status === "denied")
    return <Navigate to="/login" replace />;
  if (status === "checking") return <RouteLoading />;
  return <Outlet />;
}

function RouteLoading() {
  return (
    <main className="grid min-h-screen place-items-center bg-[#f6f9fa]">
      <motion.div
        className="flex flex-col items-center gap-5 text-base text-slate-500"
        role="status"
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4 }}>
        <span className="relative grid size-16 place-items-center">
          <motion.span
            className="absolute inset-0 rounded-full border-[3px] border-cyan-700/15 border-t-[#3a9bb2]"
            animate={{ rotate: 360 }}
            transition={{ duration: 0.9, repeat: Infinity, ease: "linear" }}
          />
          <motion.span
            className="absolute inset-2.5 rounded-full border-2 border-cyan-700/10 border-b-[#7fd0de]"
            animate={{ rotate: -360 }}
            transition={{ duration: 1.4, repeat: Infinity, ease: "linear" }}
          />
          <motion.span
            className="size-2.5 rounded-full bg-[#3a9bb2]"
            animate={{ scale: [1, 1.6, 1] }}
            transition={{ duration: 1, repeat: Infinity }}
          />
        </span>
        <motion.span
          animate={{ opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 1.6, repeat: Infinity }}>
          Loading your workspace...
        </motion.span>
      </motion.div>
    </main>
  );
}

export default function AppRoutes() {
  return (
    <BrowserRouter>
      <Suspense fallback={<RouteLoading />}>
        <RouterRoutes>
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="/login" element={<LoginPage />} />
          <Route element={<RequireAdmin />}>
            <Route path="/admin" element={<AdminLayout />}>
              <Route index element={<Navigate to="dashboard" replace />} />
              <Route path="dashboard" element={<DashboardPage />} />
              <Route path="profile" element={<ProfilePage />} />
              <Route path="user-list" element={<UsersPage />} />
              <Route path="appointments" element={<AppointmentPage />} />
              <Route path="doctor-schedule" element={<DoctorSchedulePage />} />
              <Route path="doctor-list" element={<DoctorListPage />} />
              <Route path="banner" element={<BannerListPage />} />
              <Route path="tips" element={<TipListPage />} />
              <Route path="video" element={<VideoListPage />} />
              <Route path="service" element={<ImageListPage />} />
              <Route path="gallery-image" element={<GalleryListPage />} />
              <Route path="payment" element={<PaymentListPage />} />
              <Route path="faqs" element={<FaqListPage />} />
              <Route path="queries" element={<QueriesPage />} />
              <Route path="privacy-policy" element={<PrivacyPolicyPage />} />
              <Route path="about-us" element={<AboutUsPage />} />
              <Route
                path="today-appointment"
                element={<TodayAppointmentPage />}
              />
              <Route
                path="revisit-appointment"
                element={<RevisitAppointmentPage />}
              />
              <Route
                path="terms-and-condition"
                element={<TermsAndConditionPage />}
              />
              <Route
                path="custom-notification"
                element={<CustomNotificationPage />}
              />
              <Route
                path="send-notification"
                element={<SendNotificationPage />}
              />

              {adminNavigation
                .filter(({ segment }) => segment !== "dashboard")
                .map(({ segment }) => (
                  <Route
                    key={segment}
                    path={segment}
                    element={<AdminSectionPage segment={segment} />}
                  />
                ))}
            </Route>
          </Route>
          <Route path="*" element={<NotFoundPage />} />
        </RouterRoutes>
      </Suspense>
    </BrowserRouter>
  );
}

import { Suspense, useEffect, useRef, useState } from "react";
import {
  Link,
  NavLink,
  useLocation,
  useNavigate,
  useOutlet,
} from "react-router-dom";
import { AnimatePresence, LayoutGroup, motion } from "framer-motion";
import { KeyRound, LogOut, Menu, User, X } from "lucide-react";
import { adminNavigation } from "../../route/adminNavigation";
import { adminLogout } from "../../lib/api";
import { useAdminUser } from "../../hooks/useAdminUser";
import AdminAvatar from "./AdminAvatar";
import {
  easeOutExpo,
  pageTransition,
  slideInLeft,
  springSnappy,
  staggerContainer,
} from "../../lib/motion";

function PageLoader() {
  return (
    <div className="grid min-h-80 place-items-center" role="status">
      <div className="flex items-center gap-2">
        {[0, 1, 2].map((dot) => (
          <motion.span
            key={dot}
            className="size-2.5 rounded-full bg-[#3a9bb2]"
            animate={{ y: [0, -8, 0], opacity: [0.4, 1, 0.4] }}
            transition={{
              duration: 0.8,
              repeat: Infinity,
              delay: dot * 0.14,
              ease: "easeInOut",
            }}
          />
        ))}
        <span className="sr-only">Loading page</span>
      </div>
    </div>
  );
}

export default function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== "undefined" ? window.innerWidth >= 1024 : true,
  );
  const [signingOut, setSigningOut] = useState(false);
  const [apiEnabled, setApiEnabled] = useState(false);
  const admin = useAdminUser();
  const adminName = admin?.name || "Admin";
  const location = useLocation();
  const navigate = useNavigate();
  const outlet = useOutlet();
  const profileMenuRef = useRef<HTMLDivElement>(null);

  const isProfilePage =
    location.pathname.endsWith("/admin/profile") ||
    location.pathname.endsWith("/admin/user-profile");

  const currentPage =
    isProfilePage ?
      { label: "User Profile" }
    : (adminNavigation.find(({ segment }) =>
        location.pathname.endsWith(`/admin/${segment}`),
      ) ?? adminNavigation[0]);

  useEffect(() => {
    document.title = `${currentPage.label} | Pearlline Dental Studio`;
  }, [currentPage.label]);

  useEffect(() => {
    function handleResize() {
      const desktop = window.innerWidth >= 1024;
      setIsDesktop(desktop);
      if (desktop) {
        setSidebarOpen(false);
      }
    }
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    setProfileMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (
        profileMenuRef.current &&
        !profileMenuRef.current.contains(event.target as Node)
      ) {
        setProfileMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  function handleToggleMenu() {
    if (isDesktop) {
      setSidebarCollapsed((prev) => !prev);
    } else {
      setSidebarOpen((prev) => !prev);
    }
  }

  async function handleLogout() {
    if (signingOut) return;
    setSigningOut(true);
    setProfileMenuOpen(false);
    await adminLogout();
    navigate("/login", { replace: true });
  }

  return (
    <div className="min-h-screen bg-[#f4f6f9] text-slate-800">
      <AnimatePresence>
        {sidebarOpen && (
          <motion.button
            className="fixed inset-0 z-30 bg-slate-950/45 backdrop-blur-[2px] lg:hidden"
            type="button"
            aria-label="Close navigation menu"
            onClick={() => setSidebarOpen(false)}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
          />
        )}
      </AnimatePresence>

      {/* Top Bar */}
      <header className="sticky top-0 z-30 flex h-14 w-full items-stretch bg-[#3584b9] text-white shadow-xs">
        <div
          className={`shrink-0 overflow-hidden bg-white transition-all duration-300 ${
            sidebarCollapsed ?
              "w-0 px-0 py-0 opacity-0"
            : "w-72 px-3 py-1.5 opacity-100"
          }`}>
          <Link
            to="/admin/dashboard"
            className="flex h-full w-full items-center justify-center">
            <img
              src="/logo.png"
              alt="Pearlline Smile Makeover Dental Studio"
              className="max-h-full max-w-full object-contain select-none"
              draggable={false}
            />
          </Link>
        </div>

        <div className="flex flex-1 items-center justify-between px-4 sm:px-5">
          <button
            type="button"
            aria-label="Toggle navigation menu"
            aria-expanded={isDesktop ? !sidebarCollapsed : sidebarOpen}
            onClick={handleToggleMenu}
            className="grid size-9 place-items-center rounded text-white transition-colors hover:bg-white/15">
            <Menu className="size-5" strokeWidth={2.2} />
          </button>

          <div className="flex items-center gap-5">
            {/* API Toggle Pill */}
            <button
              type="button"
              role="switch"
              aria-checked={apiEnabled}
              onClick={() => setApiEnabled((prev) => !prev)}
              className={`relative flex h-6 w-20 items-center rounded-full px-1 transition-colors ${
                apiEnabled ? "bg-[#2296f3]" : "bg-slate-600/80"
              }`}>
              <span
                className={`size-4 rounded-full bg-white shadow-xs transition-transform ${
                  apiEnabled ? "translate-x-[56px]" : "translate-x-0"
                }`}
              />
              <span
                className={`pointer-events-none select-none text-[10px] font-bold tracking-wide text-white ${
                  apiEnabled ? "ml-[-14px] mr-auto" : "ml-auto mr-1.5"
                }`}>
                {apiEnabled ? "API: ON" : "API: OFF"}
              </span>
            </button>

            {/* Admin Profile Dropdown Trigger */}
            <div ref={profileMenuRef} className="relative">
              <button
                type="button"
                onClick={() => setProfileMenuOpen((prev) => !prev)}
                className="flex items-center gap-2 py-1 text-[13.5px] font-normal text-white hover:opacity-95">
                <AdminAvatar
                  name={adminName}
                  image={admin?.profileImage}
                  className="size-7 bg-white text-[#276477]"
                  textClassName="text-xs text-[#276477]"
                />
                <span>{adminName}</span>
              </button>

              {profileMenuOpen && (
                <div className="absolute right-0 top-full z-40 mt-2 w-48 rounded-xs border border-slate-200 bg-white py-1.5 text-slate-700 shadow-lg">
                  <button
                    type="button"
                    onClick={() => {
                      setProfileMenuOpen(false);
                      navigate("/admin/profile");
                    }}
                    className="flex w-full items-center gap-2.5 px-3.5 py-2 text-left text-[13px] hover:bg-slate-100">
                    <User className="size-4 text-slate-500" />
                    <span>Profile</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setProfileMenuOpen(false);
                      navigate("/admin/profile?tab=password");
                    }}
                    className="flex w-full items-center gap-2.5 px-3.5 py-2 text-left text-[13px] hover:bg-slate-100">
                    <KeyRound className="size-4 text-slate-500" />
                    <span>Change password</span>
                  </button>
                  <div className="my-1 border-t border-slate-100" />
                  <button
                    type="button"
                    onClick={handleLogout}
                    disabled={signingOut}
                    className="flex w-full items-center gap-2.5 px-3.5 py-2 text-left text-[13px] text-rose-600 hover:bg-rose-50 disabled:opacity-60">
                    <LogOut className="size-4" />
                    <span>{signingOut ? "Signing out..." : "Sign out"}</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Left Sidebar */}
      <aside
        className={`fixed bottom-0 left-0 top-14 z-20 flex flex-col overflow-y-auto overflow-x-hidden bg-[#283033] text-[#c5d1d6] transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          sidebarCollapsed ?
            "lg:w-0 lg:px-0 lg:py-0 lg:opacity-0 lg:pointer-events-none"
          : "lg:w-72 lg:px-4 lg:py-4 lg:opacity-100"
        } ${
          sidebarOpen ?
            "w-72 translate-x-0 px-4 py-4 shadow-2xl"
          : "w-72 -translate-x-full px-4 py-4 lg:translate-x-0"
        }`}>
        <motion.div
          className="flex items-center justify-end lg:hidden"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}>
          <motion.button
            className="grid size-9 place-items-center rounded-lg text-[#c5d1d6] transition-colors hover:bg-[#1f2629] hover:text-white"
            type="button"
            aria-label="Close navigation menu"
            onClick={() => setSidebarOpen(false)}
            whileTap={{ scale: 0.85, rotate: 90 }}>
            <X className="size-4" />
          </motion.button>
        </motion.div>

        <LayoutGroup id="admin-nav">
          <motion.nav
            className="flex flex-col gap-0.5"
            aria-label="Admin navigation"
            variants={staggerContainer(0.045, 0.15)}
            initial="hidden"
            animate="show">
            {adminNavigation.map(({ segment, label, icon: Icon }) => (
              <motion.div key={segment} variants={slideInLeft}>
                <NavLink
                  to={`/admin/${segment}`}
                  end={segment === "dashboard"}
                  onClick={() => setSidebarOpen(false)}
                  className={({ isActive }) =>
                    `group relative flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-[14px] font-normal transition-colors ${
                      isActive ?
                        "bg-[#1f2629] text-white"
                      : "text-[#c5d1d6] hover:bg-[#1f2629] hover:text-white"
                    }`
                  }>
                  {({ isActive }) => (
                    <>
                      <motion.span
                        className="relative z-10 shrink-0"
                        whileHover={{ rotate: [0, -12, 10, 0], scale: 1.12 }}
                        transition={{ duration: 0.5 }}>
                        <Icon
                          className={`size-4 shrink-0 ${
                            isActive ? "text-white" : (
                              "text-[#8d9ea5] group-hover:text-white"
                            )
                          }`}
                          strokeWidth={1.8}
                        />
                      </motion.span>
                      <span className="relative z-10 truncate transition-transform duration-300 group-hover:translate-x-0.5">
                        {label}
                      </span>
                    </>
                  )}
                </NavLink>
              </motion.div>
            ))}
          </motion.nav>
        </LayoutGroup>

        <motion.div
          className="mt-auto border-t border-white/10 pt-4"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.55, duration: 0.6, ease: easeOutExpo }}>
          <NavLink
            to="/admin/profile"
            title="View and edit your profile"
            onClick={() => setSidebarOpen(false)}
            className={({ isActive }) =>
              `group mb-3 mt-2 flex items-center gap-3 rounded-lg px-2.5 py-2.5 text-[14px] transition-colors ${
                isActive ?
                  "bg-[#1f2629] text-white"
                : "text-[#c5d1d6] hover:bg-[#1f2629] hover:text-white"
              }`
            }>
            <motion.span
              className="shrink-0 rounded-full"
              initial={{ scale: 0.6, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              whileHover={{ scale: 1.08, ...springSnappy }}>
              <AdminAvatar
                name={adminName}
                image={admin?.profileImage}
                className="size-10 bg-[#d7eff2] ring-2 ring-white/15"
                textClassName="text-base text-[#276477]"
              />
            </motion.span>
            <span className="min-w-0">
              <span className="block truncate text-[14px] font-medium text-white">
                {adminName}
              </span>
              <span className="mt-0.5 block truncate text-[12px] text-[#8d9ea5]">
                {admin?.email || "Pearlline Dental Studio"}
              </span>
            </span>
          </NavLink>
          <motion.button
            className="group flex w-full items-center gap-3 rounded-lg px-3.5 py-2.5 text-left text-[14px] font-normal text-[#c5d1d6] transition-colors hover:bg-rose-500/15 hover:text-rose-100 disabled:opacity-60"
            type="button"
            onClick={handleLogout}
            disabled={signingOut}
            whileTap={{ scale: 0.97 }}>
            <LogOut
              className="size-4 shrink-0 transition-transform duration-300 group-hover:-translate-x-0.5"
              strokeWidth={1.8}
            />
            {signingOut ? "Signing out..." : "Sign out"}
          </motion.button>
        </motion.div>
      </aside>

      {/* Main Content Area */}
      <div
        className={`min-h-screen transition-all duration-300 ${
          sidebarCollapsed ? "lg:pl-0" : "lg:pl-72"
        }`}>
        <div className="border-b border-slate-200/80 bg-[#f4f6f9] px-4 pt-4 pb-2 sm:px-6">
          <h1 className="text-[24px] font-medium tracking-tight text-slate-800">
            {currentPage.label}
          </h1>
        </div>

        <main className="w-full px-4 py-4 sm:px-6 sm:py-5">
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              variants={pageTransition}
              initial="initial"
              animate="enter"
              exit="exit">
              <Suspense fallback={<PageLoader />}>{outlet}</Suspense>
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}

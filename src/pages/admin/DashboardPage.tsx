import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ArrowRightCircle, Gauge, User } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { TiltCard } from "../../components/motion/Animated";
import { fadeUp, staggerContainer } from "../../lib/motion";

interface DashboardStats {
  users: number;
  appointments: number;
  todayAppointments: number;
  pendingAppointments: number;
  revisitAppointments: number;
}

const API_BASE_URL = (import.meta.env.VITE_API_URL || "").replace(/\/$/, "");

export default function DashboardPage() {
  const navigate = useNavigate();
  const [stats, setStats] = useState<DashboardStats>({
    users: 0,
    appointments: 0,
    todayAppointments: 0,
    pendingAppointments: 0,
    revisitAppointments: 0,
  });
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    let active = true;
    const fetchStats = async () => {
      try {
        const url =
          API_BASE_URL ?
            `${API_BASE_URL}/api/admin/dashboard-stats`
          : "/api/admin/dashboard-stats";
        const res = await fetch(url, {
          headers: { "Content-Type": "application/json" },
          credentials: "include",
        });
        if (!res.ok) return;
        const json = await res.json();
        if (active && json?.data) {
          setStats({
            users: Number(json.data.users ?? 0),
            appointments: Number(json.data.appointments ?? 0),
            todayAppointments: Number(json.data.todayAppointments ?? 0),
            pendingAppointments: Number(json.data.pendingAppointments ?? 0),
            revisitAppointments: Number(json.data.revisitAppointments ?? 0),
          });
        }
      } catch {
        // ignore network errors and keep defaults
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchStats();
    return () => {
      active = false;
    };
  }, []);

  const statCards = [
    {
      value: loading ? "..." : String(stats.users),
      label: "Users",
      to: "/admin/user-list",
      cardBg: "bg-[#0073b7]",
      footerBg: "bg-[#00639e] hover:bg-[#005587]",
      watermarkColor: "text-[#00588d]",
    },
    {
      value: loading ? "..." : String(stats.appointments),
      label: "Appointment",
      to: "/admin/appointments",
      cardBg: "bg-[#009551]",
      footerBg: "bg-[#007f45] hover:bg-[#006b3a]",
      watermarkColor: "text-[#00723e]",
    },
    {
      value: loading ? "..." : String(stats.todayAppointments),
      label: "Today Appointment",
      to: "/admin/today-appointment",
      cardBg: "bg-[#e67300]",
      footerBg: "bg-[#cc6600] hover:bg-[#b35900]",
      watermarkColor: "text-[#bd5e00]",
    },
    {
      value: loading ? "..." : String(stats.pendingAppointments),
      label: "Pending Appointment",
      to: "/admin/appointments?status=Pending",
      cardBg: "bg-[#cf4633]",
      footerBg: "bg-[#b83c2b] hover:bg-[#9f3324]",
      watermarkColor: "text-[#a83626]",
    },
    {
      value: loading ? "..." : String(stats.revisitAppointments),
      label: "Revisit Appointment",
      to: "/admin/revisit-appointment",
      cardBg: "bg-[#e09800]",
      footerBg: "bg-[#c78700] hover:bg-[#ad7500]",
      watermarkColor: "text-[#b57b00]",
    },
  ];

  return (
    <motion.div
      className="min-h-screen bg-[#ecf0f5] px-4 py-4 sm:px-6"
      variants={staggerContainer(0.06)}
      initial="hidden"
      animate="show">
      {/* Dashboard heading ke neeche wali row */}
      <motion.div
        className="mb-4 flex items-center justify-end"
        variants={fadeUp}>
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-1.5 text-xs text-[#444]">
          <Link
            to="/admin"
            className="inline-flex items-center gap-1 hover:underline">
            <Gauge className="size-3.5 text-[#333]" />
            <span>Home</span>
          </Link>
          <span className="text-[#888]">&gt;</span>
          <span className="text-[#777]">Dashboard</span>
        </nav>
      </motion.div>

      <motion.section
        aria-label="Dashboard statistics"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-5"
        variants={staggerContainer(0.07)}>
        {statCards.map((card) => (
          <motion.div key={card.label} variants={fadeUp}>
            <TiltCard
              className={`group relative cursor-pointer overflow-hidden rounded-[3px] text-white shadow-xs ${card.cardBg}`}>
              <div
                role="button"
                tabIndex={0}
                onClick={() => navigate(card.to)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    navigate(card.to);
                  }
                }}
                className="relative flex min-h-[96px] items-center justify-between px-3.5 pt-3 pb-2.5">
                <div className="z-10">
                  <div className="text-[36px] font-bold leading-none tracking-tight">
                    {card.value}
                  </div>
                  <p className="mt-2.5 text-[14px] font-normal leading-tight text-white/95">
                    {card.label}
                  </p>
                </div>

                <User
                  className={`pointer-events-none size-[68px] shrink-0 fill-current stroke-none transition-transform duration-300 group-hover:scale-105 ${card.watermarkColor}`}
                  aria-hidden="true"
                />
              </div>

              <Link
                to={card.to}
                className={`relative z-10 flex items-center justify-center gap-1.5 py-1.5 text-[12px] font-normal text-white/95 transition-colors ${card.footerBg}`}>
                <span>More info</span>
                <ArrowRightCircle className="size-3.5" strokeWidth={2.2} />
              </Link>
            </TiltCard>
          </motion.div>
        ))}
      </motion.section>
    </motion.div>
  );
}

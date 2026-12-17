import { motion } from "framer-motion";
import { ArrowLeft, CircleHelp } from "lucide-react";
import { Link } from "react-router-dom";
import { RevealText } from "../../components/motion/Animated";
import {
  fadeUp,
  scaleIn,
  springSnappy,
  staggerContainer,
} from "../../lib/motion";
import { adminNavigation } from "../../route/adminNavigation";

interface AdminSectionPageProps {
  segment: string;
}

export default function AdminSectionPage({ segment }: AdminSectionPageProps) {
  const section = adminNavigation.find((item) => item.segment === segment);

  if (!section) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8 text-base text-slate-500">
        This admin section is not available.
      </div>
    );
  }

  const Icon = section.icon;

  return (
    <motion.section
      className="mx-auto max-w-3xl"
      variants={staggerContainer(0.1)}
      initial="hidden"
      animate="show">
      <motion.p
        className="text-sm font-semibold uppercase tracking-[0.14em] text-[#3d96aa]"
        variants={fadeUp}></motion.p>
      <RevealText
        text={section.label}
        className="mt-2 font-display text-4xl font-medium tracking-tight text-[#203944] sm:text-5xl"
        delay={0.08}
      />
      <motion.p className="mt-2 text-lg text-slate-500" variants={fadeUp}>
        {section.description}
      </motion.p>

      <motion.div
        className="relative mt-8 grid min-h-88 place-items-center overflow-hidden rounded-2xl border border-slate-200/80 bg-white px-6 py-12 text-center shadow-sm"
        variants={scaleIn}>
        <motion.div
          className="pointer-events-none absolute -right-20 -top-20 size-64 rounded-full bg-[radial-gradient(circle,rgba(66,168,192,0.12),transparent_70%)]"
          animate={{ scale: [1, 1.15, 1], opacity: [0.7, 1, 0.7] }}
          transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
          aria-hidden="true"
        />
        <div className="relative max-w-md">
          <motion.span
            className="relative mx-auto grid size-18 place-items-center rounded-2xl bg-[#eaf6f8] text-[#3a9bb2]"
            initial={{ scale: 0, rotate: -30 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{
              type: "spring",
              stiffness: 260,
              damping: 14,
              delay: 0.3,
            }}
            whileHover={{
              rotate: [0, -10, 10, 0],
              transition: { duration: 0.5 },
            }}>
            <motion.span
              className="absolute inset-0 rounded-2xl border-2 border-[#3a9bb2]/30"
              animate={{ scale: [1, 1.35], opacity: [0.8, 0] }}
              transition={{ duration: 2, repeat: Infinity, ease: "easeOut" }}
              aria-hidden="true"
            />
            <Icon className="size-9" strokeWidth={1.7} />
          </motion.span>
          <motion.h2
            className="mt-6 text-xl font-semibold text-slate-800"
            variants={fadeUp}>
            {section.label} workspace is ready
          </motion.h2>
          <motion.p
            className="mt-2 text-base leading-7 text-slate-500"
            variants={fadeUp}>
            Connect your clinic API to manage {section.label.toLowerCase()}{" "}
            here.
          </motion.p>
          <motion.div
            className="mt-7 inline-block"
            variants={fadeUp}
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.96 }}
            transition={springSnappy}>
            <Link
              className="group inline-flex items-center gap-2 rounded-lg bg-[#278ba6] px-5 py-3 text-[15px] font-semibold text-white shadow-[0_10px_22px_-10px_rgba(39,139,166,0.8)] transition-colors hover:bg-[#20758d]"
              to="/admin/dashboard">
              <ArrowLeft className="size-4.5 transition-transform duration-300 group-hover:-translate-x-1" />
              Back to dashboard
            </Link>
          </motion.div>
        </div>
      </motion.div>

      <motion.div
        className="mt-4 flex items-center gap-2 text-[13px] text-slate-400"
        variants={fadeUp}>
        <CircleHelp className="size-4" />
        No live records are displayed until the backend is connected.
      </motion.div>
    </motion.section>
  );
}

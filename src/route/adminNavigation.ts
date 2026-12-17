import {
  Bell,
  BriefcaseMedical,
  CalendarClock,
  CalendarDays,
  CalendarPlus,
  FileText,
  Gavel,
  Gauge,
  HelpCircle,
  Image,
  Info,
  Lock,
  Mail,
  MessageSquare,
  Stethoscope,
  User,
  UserRound,
  Users,
  Video,
  type LucideIcon,
} from "lucide-react";

export interface AdminNavigationItem {
  segment: string;
  label: string;
  description: string;
  icon: LucideIcon;
}

export const adminNavigation: AdminNavigationItem[] = [
  {
    segment: "dashboard",
    label: "Dashboard",
    description: "A quick overview of your clinic workspace.",
    icon: Gauge,
  },
  {
    segment: "user-list",
    label: "User List",
    description: "View and manage registered users.",
    icon: User,
  },
  {
    segment: "appointments",
    label: "Appointment",
    description: "View and manage clinic appointments.",
    icon: Users,
  },
  {
    segment: "revisit-appointment",
    label: "Revisit Appointment",
    description: "View and manage follow-up and revisit appointments.",
    icon: Users,
  },
  {
    segment: "today-appointment",
    label: "Today Appointment",
    description: "View appointments scheduled for today.",
    icon: Users,
  },
  {
    segment: "doctor-schedule",
    label: "Doctor Schedule",
    description: "Manage doctors' availability and shift schedules.",
    icon: CalendarClock,
  },
  {
    segment: "doctor-list",
    label: "Doctor List",
    description: "View and manage doctors.",
    icon: UserRound,
  },
  {
    segment: "chat",
    label: "Chat",
    description: "View and manage user and clinic chats.",
    icon: MessageSquare,
  },
  {
    segment: "queries",
    label: "Queries",
    description: "View and manage user contact queries and messages.",
    icon: Mail,
  },
  {
    segment: "banner",
    label: "Banner",
    description: "Manage app and clinic banners.",
    icon: Image,
  },
  {
    segment: "tips",
    label: "Tips",
    description: "Manage dental and health tips.",
    icon: Image,
  },
  {
    segment: "video",
    label: "Video",
    description: "Manage informational and promotional videos.",
    icon: Video,
  },
  {
    segment: "service",
    label: "Service",
    description: "View and manage clinic services.",
    icon: BriefcaseMedical,
  },
  {
    segment: "gallery-image",
    label: "Gallery Image",
    description: "Manage clinic gallery images.",
    icon: Image,
  },
  {
    segment: "payment",
    label: "Payment",
    description: "Review payments and transaction history.",
    icon: Image,
  },
  {
    segment: "send-notification",
    label: "Send Notification",
    description: "Send push notifications to users.",
    icon: Bell,
  },
  {
    segment: "custom-notification",
    label: "Custom Notification",
    description: "Send targeted or custom notifications.",
    icon: Bell,
  },
  {
    segment: "faqs",
    label: "Faqs",
    description: "Manage frequently asked questions.",
    icon: HelpCircle,
  },
  {
    segment: "privacy-policy",
    label: "Privacy policy",
    description: "View and update the privacy policy.",
    icon: Lock,
  },
  {
    segment: "terms-and-condition",
    label: "Terms & condition",
    description: "View and update terms and conditions.",
    icon: Gavel,
  },
  {
    segment: "about-us",
    label: "About Us",
    description: "Manage clinic information and about us content.",
    icon: Info,
  },
];

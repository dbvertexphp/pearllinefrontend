import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { resolveAssetUrl } from "../../lib/api";
import {
  AddPrescriptionView,
  type MedicineEntry,
  type SlotOption,
} from "../../components/admin/AddPrescriptionView";

export type { MedicineEntry };

export type AppointmentStatus =
  | "Pending"
  | "Reschedule"
  | "Accepted"
  | "Visited"
  | "Revisited"
  | "Confirmed"
  | "Completed"
  | "Cancelled";

export interface AppointmentItem {
  id: string | number;
  mysqlId?: number | null;
  user_id?: number | null;
  appointmentCode?: string;
  patientName: string;
  dateLabel?: string;
  timeSlot?: string;
  dateTime?: string;
  date?: string;
  time_slot_id?: string | number | null;
  problem: string;
  description?: string;
  photos?: string[];
  status: AppointmentStatus | string;
  nextVisit?: string;
  next_visited_date?: string | null;
  next_visited_time?: string | number | null;
  prescriptions?: MedicineEntry[];
  remark?: string;
  prescriptionFiles?: string[];
  image_id?: string | number | null;
  thank_you_sent?: number;
  patientId?: string | number;
  raw?: Record<string, unknown>;
}

interface AppointmentPageProps {
  appointments?: AppointmentItem[];
  apiUrl?: string; // default "/api/admin/appointments"
  authToken?: string;
  onViewDetail?: (item: AppointmentItem) => void;
  onOpenChat?: (item: AppointmentItem) => void;
}

type ViewMode = "list" | "detail" | "prescription";

const FALLBACK_SLOTS: SlotOption[] = [
  { id: "1", label: "10:00 AM - 10:30 AM", session: "Morning" },
  { id: "2", label: "10:30 AM - 11:00 AM", session: "Morning" },
  { id: "3", label: "11:00 AM - 11:30 AM", session: "Morning" },
  { id: "4", label: "11:30 AM - 12:00 PM", session: "Morning" },
  { id: "5", label: "12:00 PM - 12:30 PM", session: "Morning" },
  { id: "6", label: "12:30 PM - 01:00 PM", session: "Morning" },
  { id: "7", label: "01:00 PM - 01:30 PM", session: "Morning" },
  { id: "8", label: "01:30 PM - 02:00 PM", session: "Morning" },
  { id: "9", label: "02:00 PM - 02:30 PM", session: "Afternoon" },
  { id: "10", label: "02:30 PM - 03:00 PM", session: "Afternoon" },
  { id: "11", label: "03:00 PM - 03:30 PM", session: "Afternoon" },
  { id: "12", label: "03:30 PM - 04:00 PM", session: "Afternoon" },
  { id: "13", label: "04:00 PM - 04:30 PM", session: "Afternoon" },
  { id: "14", label: "04:30 PM - 05:00 PM", session: "Afternoon" },
  { id: "15", label: "05:00 PM - 05:30 PM", session: "Evening" },
  { id: "16", label: "05:30 PM - 06:00 PM", session: "Evening" },
  { id: "17", label: "06:00 PM - 06:30 PM", session: "Evening" },
  { id: "18", label: "06:30 PM - 07:00 PM", session: "Evening" },
  { id: "19", label: "07:00 PM - 07:30 PM", session: "Evening" },
  { id: "20", label: "07:30 PM - 08:00 PM", session: "Evening" },
];

function toInputDate(value?: string | null): string {
  if (!value) return "";
  const raw = String(value).trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) return raw;
  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) return "";
  const yyyy = parsed.getFullYear();
  const mm = String(parsed.getMonth() + 1).padStart(2, "0");
  const dd = String(parsed.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

function formatCodeId(item: AppointmentItem): string {
  if (item.appointmentCode) return item.appointmentCode;
  const sourceNum = item.mysqlId ?? item.id;
  const numeric = String(sourceNum ?? "").replace(/\D/g, "");
  return numeric ? `#${numeric.padStart(3, "0")}` : String(item.id);
}

function formatDateTime(item: AppointmentItem): string {
  const datePart = item.dateLabel || item.date || "";
  const timePart =
    item.timeSlot ||
    (item.time_slot_id !== null &&
    item.time_slot_id !== undefined &&
    String(item.time_slot_id).trim() !== "" ?
      `Slot #${item.time_slot_id}`
    : "");

  if (datePart && timePart) {
    return `${datePart} | ${timePart}`;
  }
  return item.dateTime || datePart || timePart || "-";
}

function formatNextVisitCell(item: AppointmentItem): string {
  if (item.nextVisit) return item.nextVisit;
  const d = item.next_visited_date ? String(item.next_visited_date) : "";
  const t =
    (
      item.next_visited_time !== null &&
      item.next_visited_time !== undefined &&
      String(item.next_visited_time).trim() !== ""
    ) ?
      String(item.next_visited_time)
    : "";
  if (d && t) return `${d} | ${t}`;
  return d || t || "";
}

function getStatusBadgeStyle(status: string): React.CSSProperties {
  const normalized = status.trim().toLowerCase();
  if (normalized === "accepted" || normalized === "confirmed") {
    return {
      backgroundColor: "#0a8715",
      color: "#ffffff",
    };
  }
  if (normalized === "visited" || normalized === "completed") {
    return {
      backgroundColor: "#0284c7",
      color: "#ffffff",
    };
  }
  if (normalized === "revisited") {
    return {
      backgroundColor: "#6366f1",
      color: "#ffffff",
    };
  }
  if (normalized === "reschedule") {
    return {
      backgroundColor: "#ea580c",
      color: "#ffffff",
    };
  }
  if (normalized === "cancelled" || normalized === "rejected") {
    return {
      backgroundColor: "#dc3545",
      color: "#ffffff",
    };
  }
  return {
    backgroundColor: "#f59e0b",
    color: "#ffffff",
  };
}

function mapApiItem(
  raw: Record<string, unknown>,
  index: number,
): AppointmentItem {
  const id = (raw.id ?? raw._id ?? index + 1) as string | number;
  const mysqlId =
    typeof raw.mysqlId === "number" ? raw.mysqlId
    : typeof raw.id === "number" ? raw.id
    : null;
  const userIdNum = typeof raw.user_id === "number" ? raw.user_id : null;
  const nestedRaw = (raw.raw as Record<string, unknown> | undefined) || {};

  return {
    id,
    mysqlId,
    user_id: userIdNum,
    appointmentCode:
      typeof raw.appointmentCode === "string" ? raw.appointmentCode
      : typeof raw.code === "string" ? raw.code
      : undefined,
    patientName: String(
      raw.patientName ??
        raw.patient_name ??
        raw.name ??
        (userIdNum !== null ? `User #${userIdNum}` : ""),
    ),
    dateLabel:
      typeof raw.dateLabel === "string" ? raw.dateLabel
      : typeof raw.date === "string" ? raw.date
      : undefined,
    timeSlot:
      typeof raw.timeSlot === "string" ? raw.timeSlot
      : typeof raw.time_slot_id === "number" ? `Slot #${raw.time_slot_id}`
      : undefined,
    date: typeof raw.date === "string" ? raw.date : undefined,
    time_slot_id:
      (raw.time_slot_id as string | number | null | undefined) ?? null,
    problem: String(raw.problem ?? raw.description ?? raw.reason ?? ""),
    description: String(raw.description ?? raw.problem ?? ""),
    photos:
      Array.isArray(raw.photos) ? (raw.photos as string[])
      : Array.isArray(nestedRaw.photos) ? (nestedRaw.photos as string[])
      : [],
    status: String(raw.status ?? "Pending"),
    nextVisit: String(raw.nextVisit ?? ""),
    next_visited_date:
      typeof raw.next_visited_date === "string" ? raw.next_visited_date : null,
    next_visited_time:
      (raw.next_visited_time as string | number | null | undefined) ?? null,
    prescriptions:
      Array.isArray(nestedRaw.prescriptions) ?
        (nestedRaw.prescriptions as MedicineEntry[])
      : Array.isArray(raw.prescriptions) ?
        (raw.prescriptions as MedicineEntry[])
      : [],
    remark:
      typeof nestedRaw.remark === "string" ? nestedRaw.remark
      : typeof raw.remark === "string" ? raw.remark
      : "",
    prescriptionFiles:
      Array.isArray(nestedRaw.prescriptionFiles) ?
        (nestedRaw.prescriptionFiles as string[])
      : Array.isArray(raw.prescriptionFiles) ?
        (raw.prescriptionFiles as string[])
      : [],
    image_id: (raw.image_id as string | number | null | undefined) ?? null,
    thank_you_sent:
      typeof raw.thank_you_sent === "number" ? raw.thank_you_sent : 0,
    patientId: (raw.patientId ?? raw.user_id ?? raw.userId ?? "") as
      | string
      | number,
    raw,
  };
}

export const AppointmentPage: React.FC<AppointmentPageProps> = ({
  appointments,
  apiUrl = "/api/admin/appointments",
  authToken,
  onViewDetail,
  onOpenChat,
}) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const statusFilter = (searchParams.get("status") || "").trim();
  const [rows, setRows] = useState<AppointmentItem[]>(appointments ?? []);
  const [slots, setSlots] = useState<SlotOption[]>(FALLBACK_SLOTS);
  const [loading, setLoading] = useState<boolean>(false);
  const [saving, setSaving] = useState<boolean>(false);
  const [error, setError] = useState<string>("");
  const [pageSize, setPageSize] = useState<number>(10);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [searchTerm, setSearchTerm] = useState<string>("");

  // View Mode: "list" | "detail" | "prescription"
  const [viewMode, setViewMode] = useState<ViewMode>("list");
  const [activeItem, setActiveItem] = useState<AppointmentItem | null>(null);

  // Appointment Details form state
  const [detailDate, setDetailDate] = useState<string>("");
  const [detailTimeSlot, setDetailTimeSlot] = useState<string>("");
  const [detailProblem, setDetailProblem] = useState<string>("");
  const [detailStatus, setDetailStatus] = useState<string>("Pending");

  const fetchSlots = useCallback(async () => {
    try {
      const res = await fetch("/api/slots");
      if (!res.ok) return;
      const json = await res.json();
      if (Array.isArray(json?.data) && json.data.length > 0) {
        setSlots(json.data);
      }
    } catch {
      // keep fallback slots
    }
  }, []);

  const fetchAppointments = useCallback(async () => {
    if (appointments || !apiUrl) return;
    setLoading(true);
    setError("");
    try {
      const headers: HeadersInit = {
        "Content-Type": "application/json",
      };
      if (authToken) {
        headers.Authorization = `Bearer ${authToken}`;
      }

      const requestUrl =
        statusFilter ?
          `${apiUrl}${apiUrl.includes("?") ? "&" : "?"}status=${encodeURIComponent(statusFilter)}`
        : apiUrl;

      const res = await fetch(requestUrl, { headers });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      const rawList =
        Array.isArray(json) ? json : json.data || json.appointments || [];

      if (Array.isArray(rawList)) {
        setRows(
          rawList.map((item: Record<string, unknown>, idx: number) =>
            mapApiItem(item, idx),
          ),
        );
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load appointments",
      );
    } finally {
      setLoading(false);
    }
  }, [appointments, apiUrl, authToken, statusFilter]);

  useEffect(() => {
    if (appointments) {
      setRows(appointments);
    }
  }, [appointments]);

  useEffect(() => {
    fetchAppointments();
    fetchSlots();
  }, [fetchAppointments, fetchSlots]);

  const openDetailView = (item: AppointmentItem) => {
    if (onViewDetail) {
      onViewDetail(item);
      return;
    }
    setActiveItem(item);
    setDetailDate(toInputDate(item.date || item.dateLabel));
    setDetailTimeSlot(item.timeSlot || "");
    setDetailProblem(item.problem || item.description || "");
    const normalized = String(item.status || "Pending");
    setDetailStatus(
      ["Pending", "Reschedule", "Accepted", "Visited", "Revisited"].includes(
        normalized,
      ) ?
        normalized
      : "Pending",
    );
    setError("");
    setViewMode("detail");
  };

  const openPrescriptionView = (item: AppointmentItem) => {
    setActiveItem(item);
    setError("");
    setViewMode("prescription");
  };

  const saveAppointmentDetails = async (overrideStatus?: string) => {
    if (!activeItem) return;
    const statusToSave = overrideStatus ?? detailStatus;
    setSaving(true);
    setError("");
    try {
      const headers: HeadersInit = {
        "Content-Type": "application/json",
      };
      if (authToken) {
        headers.Authorization = `Bearer ${authToken}`;
      }

      const res = await fetch(`/api/admin/today-appointments/${activeItem.id}`, {
        method: "PUT",
        headers,
        body: JSON.stringify({
          date: detailDate,
          timeSlot: detailTimeSlot,
          problem: detailProblem,
          status: statusToSave,
        }),
      });

      const json = await res.json().catch(() => ({}));
      if (!res.ok || json?.success === false) {
        throw new Error(json?.message || `Update failed (HTTP ${res.status})`);
      }

      await fetchAppointments();
      setViewMode("list");
      setActiveItem(null);
    } catch (err) {
      setError(
        err instanceof Error ?
          err.message
        : "Failed to update appointment details",
      );
    } finally {
      setSaving(false);
    }
  };

  const filteredRows = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((item) => {
      const code = formatCodeId(item).toLowerCase();
      const dt = formatDateTime(item).toLowerCase();
      const nv = formatNextVisitCell(item).toLowerCase();
      return (
        code.includes(q) ||
        item.patientName.toLowerCase().includes(q) ||
        dt.includes(q) ||
        item.problem.toLowerCase().includes(q) ||
        String(item.status).toLowerCase().includes(q) ||
        nv.includes(q)
      );
    });
  }, [rows, searchTerm]);

  const totalPages = Math.max(1, Math.ceil(filteredRows.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedRows = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return filteredRows.slice(start, start + pageSize);
  }, [filteredRows, safePage, pageSize]);

  const handleChat = (item: AppointmentItem) => {
    if (onOpenChat) {
      onOpenChat(item);
    } else {
      console.log("Open chat for appointment:", item);
    }
  };

  // =========================================================================
  // VIEW 1: APPOINTMENT DETAILS
  // =========================================================================
  if (viewMode === "detail" && activeItem) {
    const isVisitedOrRevisited = ["visited", "revisited", "completed"].includes(
      String(activeItem.status || "").toLowerCase(),
    );

    return (
      <div
        style={{
          backgroundColor: "#ecf0f5",
          minHeight: "100vh",
          padding: "20px 24px",
          fontFamily: "system-ui, -apple-system, sans-serif",
        }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: "24px",
          }}>
          <h2
            style={{
              margin: 0,
              fontSize: "24px",
              fontWeight: 400,
              color: "#1f2937",
            }}>
            Appointment Details
          </h2>
          <button
            type="button"
            onClick={() => {
              setViewMode("list");
              setActiveItem(null);
            }}
            style={{
              backgroundColor: "#ffffff",
              border: "1px solid #cbd5e1",
              borderRadius: "3px",
              padding: "6px 14px",
              fontSize: "13px",
              color: "#334155",
              cursor: "pointer",
            }}>
            ← Back
          </button>
        </div>

        {error && (
          <div
            style={{
              maxWidth: "560px",
              margin: "0 auto 14px auto",
              padding: "8px 12px",
              backgroundColor: "#fee2e2",
              color: "#b91c1c",
              borderRadius: "3px",
              fontSize: "13px",
            }}>
            {error}
          </div>
        )}

        <div
          style={{
            maxWidth: "560px",
            margin: "0 auto",
            display: "flex",
            flexDirection: "column",
            gap: "18px",
          }}>
          {activeItem.photos && activeItem.photos.length > 0 && (
            <div>
              <span
                style={{
                  display: "block",
                  fontWeight: 700,
                  fontSize: "13.5px",
                  color: "#1f2937",
                  marginBottom: "8px",
                }}>
                Images :
              </span>
              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  gap: "12px",
                }}>
                {activeItem.photos.map((photo, idx) => {
                  const url = resolveAssetUrl(photo) || photo;
                  return (
                    <a
                      key={idx}
                      href={url}
                      target="_blank"
                      rel="noreferrer"
                      style={{
                        display: "block",
                        border: "1px solid #cbd5e1",
                        borderRadius: "4px",
                        overflow: "hidden",
                        backgroundColor: "#ffffff",
                      }}>
                      <img
                        src={url}
                        alt={`Appointment photo ${idx + 1}`}
                        style={{
                          width: "110px",
                          height: "110px",
                          objectFit: "cover",
                          display: "block",
                        }}
                      />
                    </a>
                  );
                })}
              </div>
            </div>
          )}

          <div>
            <label
              htmlFor="appt-detail-date"
              style={{
                display: "block",
                fontWeight: 700,
                fontSize: "13.5px",
                color: "#1f2937",
                marginBottom: "6px",
              }}>
              Appointment Date :
            </label>
            <input
              id="appt-detail-date"
              type="date"
              value={detailDate}
              disabled={isVisitedOrRevisited}
              onChange={(e) => setDetailDate(e.target.value)}
              style={{
                width: "100%",
                padding: "9px 12px",
                border: "1px solid #cbd5e1",
                backgroundColor: "#ffffff",
                fontSize: "13.5px",
                color: "#334155",
                boxSizing: "border-box",
              }}
            />
          </div>

          <div>
            <label
              htmlFor="appt-detail-time"
              style={{
                display: "block",
                fontWeight: 700,
                fontSize: "13.5px",
                color: "#1f2937",
                marginBottom: "6px",
              }}>
              Appointment Time :
            </label>
            <select
              id="appt-detail-time"
              value={detailTimeSlot}
              disabled={isVisitedOrRevisited}
              onChange={(e) => setDetailTimeSlot(e.target.value)}
              style={{
                width: "100%",
                padding: "9px 12px",
                border: "1px solid #cbd5e1",
                backgroundColor: "#ffffff",
                fontSize: "13.5px",
                color: "#334155",
                boxSizing: "border-box",
              }}>
              <option value="">Select Time Slot</option>
              {detailTimeSlot &&
                !slots.some((s) => s.label === detailTimeSlot) && (
                  <option value={detailTimeSlot}>{detailTimeSlot}</option>
                )}
              {slots.map((slot) => (
                <option key={slot.id} value={slot.label}>
                  {slot.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="appt-detail-problem"
              style={{
                display: "block",
                fontWeight: 700,
                fontSize: "13.5px",
                color: "#1f2937",
                marginBottom: "6px",
              }}>
              Problem :
            </label>
            <textarea
              id="appt-detail-problem"
              rows={3}
              value={detailProblem}
              readOnly={isVisitedOrRevisited}
              onChange={(e) => setDetailProblem(e.target.value)}
              style={{
                width: "100%",
                padding: "9px 12px",
                border: "1px solid #cbd5e1",
                backgroundColor: "#e5e7eb",
                fontSize: "13.5px",
                color: "#334155",
                boxSizing: "border-box",
                resize: "vertical",
              }}
            />
          </div>

          {!isVisitedOrRevisited && (
            <>
              <div>
                <label
                  htmlFor="appt-detail-status"
                  style={{
                    display: "block",
                    fontWeight: 700,
                    fontSize: "13.5px",
                    color: "#1f2937",
                    marginBottom: "6px",
                  }}>
                  Appointment Status :
                </label>
                <select
                  id="appt-detail-status"
                  value={detailStatus}
                  disabled={saving}
                  onChange={(e) => {
                    const next = e.target.value;
                    setDetailStatus(next);
                    if (next === "Accepted") {
                      saveAppointmentDetails("Accepted");
                    }
                  }}
                  style={{
                    width: "100%",
                    padding: "9px 12px",
                    border: "1px solid #cbd5e1",
                    backgroundColor: "#ffffff",
                    fontSize: "13.5px",
                    color: "#334155",
                    boxSizing: "border-box",
                  }}>
                  <option value="Pending">Pending</option>
                  <option value="Reschedule">Reschedule</option>
                  <option value="Accepted">Accepted</option>
                </select>
              </div>

              <div style={{ display: "flex", gap: "10px", marginTop: "6px" }}>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => saveAppointmentDetails()}
                  style={{
                    backgroundColor: "#2b8cbe",
                    color: "#ffffff",
                    border: "none",
                    borderRadius: "3px",
                    padding: "9px 20px",
                    fontSize: "13.5px",
                    fontWeight: 500,
                    cursor: saving ? "not-allowed" : "pointer",
                    opacity: saving ? 0.7 : 1,
                  }}>
                  {saving ? "Saving..." : "Update"}
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => {
                    setViewMode("list");
                    setActiveItem(null);
                  }}
                  style={{
                    backgroundColor: "#ffffff",
                    color: "#334155",
                    border: "1px solid #cbd5e1",
                    borderRadius: "3px",
                    padding: "9px 18px",
                    fontSize: "13.5px",
                    cursor: "pointer",
                  }}>
                  Cancel
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    );
  }

  // =========================================================================
  // VIEW 2: ADD PRESCRIPTION (Shared Component)
  // =========================================================================
  if (viewMode === "prescription" && activeItem) {
    return (
      <AddPrescriptionView
        appointmentId={activeItem.id}
        slots={slots}
        authToken={authToken}
        initialMedicines={activeItem.prescriptions}
        initialNextVisit={{
          date: activeItem.next_visited_date || "",
          time:
            activeItem.next_visited_time ?
              String(activeItem.next_visited_time)
            : "",
          remark: activeItem.remark || "",
          files: activeItem.prescriptionFiles || [],
        }}
        onBack={() => {
          setViewMode("list");
          setActiveItem(null);
        }}
        onSaved={fetchAppointments}
      />
    );
  }

  // =========================================================================
  // VIEW 3: APPOINTMENT LIST TABLE
  // =========================================================================
  return (
    <div
      style={{
        backgroundColor: "#f4f6f9",
        minHeight: "100vh",
        padding: "16px 20px",
        fontFamily: "system-ui, -apple-system, sans-serif",
      }}>
      <div
        style={{
          backgroundColor: "#ffffff",
          border: "1px solid #e5e7eb",
          borderRadius: "4px",
          padding: "16px",
        }}>
        {/* Top Controls: Show entries + Search */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "12px",
            marginBottom: "14px",
            fontSize: "13px",
            color: "#374151",
          }}>
          <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
            <span>Show</span>
            <select
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setCurrentPage(1);
              }}
              style={{
                padding: "4px 8px",
                border: "1px solid #9ca3af",
                borderRadius: "3px",
                backgroundColor: "#fff",
                color: "#111827",
              }}>
              <option value={10}>10</option>
              <option value={25}>25</option>
              <option value={50}>50</option>
              <option value={100}>100</option>
            </select>
            <span>entries</span>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            {statusFilter && (
              <span
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "6px",
                  backgroundColor: "#fef3c7",
                  color: "#92400e",
                  border: "1px solid #fcd34d",
                  borderRadius: "3px",
                  padding: "3px 8px",
                  fontSize: "12px",
                  fontWeight: 500,
                }}>
                Filter: {statusFilter}
                <button
                  type="button"
                  onClick={() => {
                    searchParams.delete("status");
                    setSearchParams(searchParams);
                  }}
                  style={{
                    background: "none",
                    border: "none",
                    color: "#92400e",
                    cursor: "pointer",
                    fontWeight: 700,
                    padding: 0,
                  }}>
                  ✕
                </button>
              </span>
            )}
            <label htmlFor="appointment-search">Search:</label>
            <input
              id="appointment-search"
              type="text"
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
              style={{
                padding: "5px 8px",
                border: "1px solid #9ca3af",
                borderRadius: "2px",
                minWidth: "180px",
                color: "#111827",
              }}
            />
          </div>
        </div>

        {loading && (
          <div
            style={{ padding: "12px 0", fontSize: "13px", color: "#4b5563" }}>
            Loading appointments...
          </div>
        )}
        {error && (
          <div
            style={{ padding: "12px 0", fontSize: "13px", color: "#dc2626" }}>
            {error}
          </div>
        )}

        {/* Data Table */}
        <div style={{ overflowX: "auto" }}>
          <table
            style={{
              width: "100%",
              borderCollapse: "collapse",
              fontSize: "13px",
              color: "#1f2937",
            }}>
            <thead>
              <tr
                style={{
                  borderBottom: "2px solid #222222",
                  textAlign: "left",
                }}>
                <th style={{ padding: "12px 14px", fontWeight: 700 }}>ID</th>
                <th style={{ padding: "12px 14px", fontWeight: 700 }}>
                  Patient Name
                </th>
                <th style={{ padding: "12px 14px", fontWeight: 700 }}>
                  Date &amp; Time
                </th>
                <th style={{ padding: "12px 14px", fontWeight: 700 }}>
                  Problem
                </th>
                <th style={{ padding: "12px 14px", fontWeight: 700 }}>View</th>
                <th
                  style={{
                    padding: "12px 14px",
                    fontWeight: 700,
                    minWidth: "170px",
                  }}>
                  Status
                </th>
                <th style={{ padding: "12px 14px", fontWeight: 700 }}>
                  Next Visit
                </th>
                <th style={{ padding: "12px 14px", fontWeight: 700 }}>Chat</th>
              </tr>
            </thead>
            <tbody>
              {paginatedRows.length === 0 ?
                <tr>
                  <td
                    colSpan={8}
                    style={{
                      padding: "20px",
                      textAlign: "center",
                      color: "#6b7280",
                    }}>
                    No matching appointments found.
                  </td>
                </tr>
              : paginatedRows.map((item, idx) => {
                  const s = String(item.status || "").toLowerCase();
                  const canOpenPrescription =
                    s === "accepted" ||
                    s === "visited" ||
                    s === "revisited" ||
                    s === "completed";

                  return (
                    <tr
                      key={item.id}
                      style={{
                        backgroundColor: idx % 2 === 1 ? "#f9fafb" : "#ffffff",
                        borderBottom: "1px solid #f1f5f9",
                      }}>
                      <td style={{ padding: "14px", whiteSpace: "nowrap" }}>
                        {formatCodeId(item)}
                      </td>
                      <td style={{ padding: "14px", whiteSpace: "nowrap" }}>
                        {item.patientName}
                      </td>
                      <td style={{ padding: "14px", whiteSpace: "nowrap" }}>
                        {formatDateTime(item)}
                      </td>
                      <td style={{ padding: "14px" }}>{item.problem}</td>
                      <td style={{ padding: "14px", whiteSpace: "nowrap" }}>
                        <button
                          type="button"
                          onClick={() => openDetailView(item)}
                          style={{
                            background: "none",
                            border: "none",
                            padding: 0,
                            color: "#3b82f6",
                            cursor: "pointer",
                            fontSize: "13px",
                          }}>
                          View Detail
                        </button>
                      </td>
                      <td style={{ padding: "14px", whiteSpace: "nowrap" }}>
                        <button
                          type="button"
                          title={
                            canOpenPrescription ?
                              "Click to Add Prescription"
                            : "Click to view details and update status"
                          }
                          onClick={() =>
                            canOpenPrescription ?
                              openPrescriptionView(item)
                            : openDetailView(item)
                          }
                          style={{
                            ...getStatusBadgeStyle(String(item.status)),
                            border: "none",
                            display: "inline-block",
                            width: "100%",
                            maxWidth: "170px",
                            padding: "6px 14px",
                            borderRadius: "6px",
                            fontSize: "12px",
                            fontWeight: 500,
                            textAlign: "center",
                            cursor: "pointer",
                          }}>
                          {item.status}
                        </button>
                      </td>
                      <td style={{ padding: "14px", whiteSpace: "nowrap" }}>
                        {formatNextVisitCell(item)}
                      </td>
                      <td style={{ padding: "14px", whiteSpace: "nowrap" }}>
                        <button
                          type="button"
                          onClick={() => handleChat(item)}
                          style={{
                            backgroundColor: "#2980b9",
                            color: "#ffffff",
                            border: "none",
                            borderRadius: "4px",
                            padding: "6px 12px",
                            fontSize: "12px",
                            cursor: "pointer",
                          }}>
                          Chat
                        </button>
                      </td>
                    </tr>
                  );
                })
              }
            </tbody>
          </table>
        </div>

        {/* Footer Pagination */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "12px",
            marginTop: "14px",
            fontSize: "13px",
            color: "#4b5563",
          }}>
          <div>
            Showing{" "}
            {filteredRows.length === 0 ? 0 : (safePage - 1) * pageSize + 1} to{" "}
            {Math.min(safePage * pageSize, filteredRows.length)} of{" "}
            {filteredRows.length} entries
          </div>
          <div style={{ display: "flex", gap: "6px" }}>
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              style={{
                padding: "4px 10px",
                border: "1px solid #d1d5db",
                borderRadius: "3px",
                background: "#fff",
                cursor: safePage <= 1 ? "not-allowed" : "pointer",
              }}>
              Previous
            </button>
            <span style={{ padding: "4px 8px" }}>
              Page {safePage} of {totalPages}
            </span>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              style={{
                padding: "4px 10px",
                border: "1px solid #d1d5db",
                borderRadius: "3px",
                background: "#fff",
                cursor: safePage >= totalPages ? "not-allowed" : "pointer",
              }}>
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AppointmentPage;

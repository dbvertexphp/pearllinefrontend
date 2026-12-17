import React, { useCallback, useEffect, useMemo, useState } from "react";
import { resolveAssetUrl } from "../../lib/api";
import {
  AddPrescriptionView,
  type MedicineEntry,
  type SlotOption,
} from "../../components/admin/AddPrescriptionView";

export type { MedicineEntry };

export interface TodayAppointmentRecord {
  id: string;
  code: string;
  patientId?: string;
  patientName: string;
  date?: string;
  timeSlot?: string;
  dateTime: string;
  problem: string;
  photos?: string[];
  status: string;
  nextVisit?: string;
  next_visited_date?: string;
  next_visited_time?: string;
  prescriptions?: MedicineEntry[];
  remark?: string;
  prescriptionFiles?: string[];
}

interface TodayAppointmentPageProps {
  apiUrl?: string; // default "/api/admin/today-appointments"
  authToken?: string;
  onViewDetail?: (item: TodayAppointmentRecord) => void;
  onChatClick?: (item: TodayAppointmentRecord) => void;
}

type SortField = "code" | "patientName" | "dateTime" | "problem" | "status";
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

function toInputDate(value?: string): string {
  if (!value) return "";
  const raw = value.trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) return raw;
  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) return "";
  const yyyy = parsed.getFullYear();
  const mm = String(parsed.getMonth() + 1).padStart(2, "0");
  const dd = String(parsed.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

export const TodayAppointmentPage: React.FC<TodayAppointmentPageProps> = ({
  apiUrl = "/api/admin/today-appointments",
  authToken,
  onViewDetail,
  onChatClick,
}) => {
  const [appointments, setAppointments] = useState<TodayAppointmentRecord[]>(
    [],
  );
  const [slots, setSlots] = useState<SlotOption[]>(FALLBACK_SLOTS);
  const [loading, setLoading] = useState<boolean>(false);
  const [saving, setSaving] = useState<boolean>(false);
  const [error, setError] = useState<string>("");
  const [pageSize, setPageSize] = useState<number>(10);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [sortField, setSortField] = useState<SortField>("code");
  const [sortAsc, setSortAsc] = useState<boolean>(false);

  // View Mode: "list" | "detail" (Image 1) | "prescription" (Image 3)
  const [viewMode, setViewMode] = useState<ViewMode>("list");
  const [activeRecord, setActiveRecord] =
    useState<TodayAppointmentRecord | null>(null);

  // Appointment Details form state (Image 1)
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

  const fetchTodayAppointments = useCallback(async () => {
    if (!apiUrl) return;
    setLoading(true);
    setError("");
    try {
      const headers: HeadersInit = {
        "Content-Type": "application/json",
      };
      if (authToken) {
        headers.Authorization = `Bearer ${authToken}`;
      }

      const res = await fetch(apiUrl, { headers });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      const rawList =
        Array.isArray(json) ? json : json.data || json.appointments || [];

      if (Array.isArray(rawList)) {
        const mapped: TodayAppointmentRecord[] = rawList.map(
          (row: Record<string, unknown>, idx: number) => ({
            id: String(row.id ?? row._id ?? idx + 1),
            code: String(
              row.code ??
                row.appointmentCode ??
                `#${String(idx + 1).padStart(3, "0")}`,
            ),
            patientId: row.patientId ? String(row.patientId) : "",
            patientName: String(
              row.patientName ?? row.patient_name ?? "Unknown User",
            ),
            date: row.date ? String(row.date) : "",
            timeSlot: row.timeSlot ? String(row.timeSlot) : "",
            dateTime: String(
              row.dateTime ??
                ([row.dateLabel, row.timeSlot].filter(Boolean).join(" | ") ||
                  row.date ||
                  ""),
            ),
            problem: String(row.problem ?? ""),
            photos: Array.isArray(row.photos) ? (row.photos as string[]) : [],
            status: String(row.status ?? "Pending"),
            nextVisit: row.nextVisit ? String(row.nextVisit) : "",
            next_visited_date:
              row.next_visited_date ? String(row.next_visited_date) : "",
            next_visited_time:
              row.next_visited_time ? String(row.next_visited_time) : "",
            prescriptions:
              Array.isArray(row.prescriptions) ?
                (row.prescriptions as MedicineEntry[])
              : [],
            remark: row.remark ? String(row.remark) : "",
            prescriptionFiles:
              Array.isArray(row.prescriptionFiles) ?
                (row.prescriptionFiles as string[])
              : [],
          }),
        );
        setAppointments(mapped);
      }
    } catch (err) {
      setError(
        err instanceof Error ?
          err.message
        : "Failed to load today's appointments",
      );
    } finally {
      setLoading(false);
    }
  }, [apiUrl, authToken]);

  useEffect(() => {
    fetchTodayAppointments();
    fetchSlots();
  }, [fetchTodayAppointments, fetchSlots]);

  const openDetailView = (item: TodayAppointmentRecord) => {
    if (onViewDetail) {
      onViewDetail(item);
      return;
    }
    setActiveRecord(item);
    const derivedDate =
      item.date || item.dateTime.split("|")[0]?.trim() || "";
    const derivedTime =
      item.timeSlot || item.dateTime.split("|")[1]?.trim() || "";
    setDetailDate(toInputDate(derivedDate));
    setDetailTimeSlot(derivedTime);
    setDetailProblem(item.problem || "");
    const normalizedStatus = item.status || "Pending";
    setDetailStatus(
      ["Pending", "Reschedule", "Accepted"].includes(normalizedStatus) ?
        normalizedStatus
      : "Pending",
    );
    setError("");
    setViewMode("detail");
  };

  const openPrescriptionView = (item: TodayAppointmentRecord) => {
    setActiveRecord(item);
    setError("");
    setViewMode("prescription");
  };

  const saveAppointmentDetails = async (overrideStatus?: string) => {
    if (!activeRecord) return;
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

      const res = await fetch(`${apiUrl}/${activeRecord.id}`, {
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
        throw new Error(
          json?.message || `Update failed (HTTP ${res.status})`,
        );
      }

      await fetchTodayAppointments();
      setViewMode("list");
      setActiveRecord(null);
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

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortAsc((prev) => !prev);
    } else {
      setSortField(field);
      setSortAsc(true);
    }
  };

  const filteredAndSorted = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    const filtered = appointments.filter((item) => {
      if (!q) return true;
      return (
        item.code.toLowerCase().includes(q) ||
        item.patientName.toLowerCase().includes(q) ||
        item.dateTime.toLowerCase().includes(q) ||
        item.problem.toLowerCase().includes(q) ||
        item.status.toLowerCase().includes(q) ||
        (item.nextVisit || "").toLowerCase().includes(q)
      );
    });

    return [...filtered].sort((a, b) => {
      const cmp = String(a[sortField] ?? "").localeCompare(
        String(b[sortField] ?? ""),
        undefined,
        { numeric: true },
      );
      return sortAsc ? cmp : -cmp;
    });
  }, [appointments, searchTerm, sortField, sortAsc]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredAndSorted.length / pageSize),
  );
  const safePage = Math.min(currentPage, totalPages);
  const visibleRows = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return filteredAndSorted.slice(start, start + pageSize);
  }, [filteredAndSorted, safePage, pageSize]);

  const getStatusButtonStyle = (status: string): React.CSSProperties => {
    const s = status.toLowerCase();
    if (s === "accepted") {
      return {
        backgroundColor: "#0a8715",
        color: "#ffffff",
        width: "100%",
        padding: "7px 14px",
        borderRadius: "6px",
        fontWeight: 500,
      };
    }
    if (s === "reschedule") {
      return {
        backgroundColor: "#f59e0b",
        color: "#ffffff",
        width: "100%",
        padding: "7px 14px",
        borderRadius: "6px",
        fontWeight: 500,
      };
    }
    if (s === "visited" || s === "completed") {
      return {
        backgroundColor: "#2b8cbe",
        color: "#ffffff",
        width: "100%",
        padding: "7px 14px",
        borderRadius: "6px",
        fontWeight: 500,
      };
    }
    if (s === "revisited") {
      return {
        backgroundColor: "#6366f1",
        color: "#ffffff",
        width: "100%",
        padding: "7px 14px",
        borderRadius: "6px",
        fontWeight: 500,
      };
    }
    if (s === "cancelled") {
      return {
        backgroundColor: "#dc2626",
        color: "#ffffff",
        width: "100%",
        padding: "7px 14px",
        borderRadius: "6px",
        fontWeight: 500,
      };
    }
    // Pending
    return {
      backgroundColor: "#fde68a",
      color: "#78350f",
      width: "100%",
      padding: "7px 14px",
      borderRadius: "6px",
      fontWeight: 500,
    };
  };

  // =========================================================================
  // VIEW 1: APPOINTMENT DETAILS (Image 1)
  // =========================================================================
  if (viewMode === "detail" && activeRecord) {
    const isVisitedOrRevisited = ["visited", "revisited", "completed"].includes(
      String(activeRecord.status || "").toLowerCase(),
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
              setActiveRecord(null);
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
          {activeRecord.photos && activeRecord.photos.length > 0 && (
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
                {activeRecord.photos.map((photo, idx) => {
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
              htmlFor="detail-date"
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
              id="detail-date"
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
              htmlFor="detail-time"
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
              id="detail-time"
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
              htmlFor="detail-problem"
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
              id="detail-problem"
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
                  htmlFor="detail-status"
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
                  id="detail-status"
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
                    setActiveRecord(null);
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
  if (viewMode === "prescription" && activeRecord) {
    return (
      <AddPrescriptionView
        appointmentId={activeRecord.id}
        slots={slots}
        authToken={authToken}
        initialMedicines={activeRecord.prescriptions}
        initialNextVisit={{
          date: activeRecord.next_visited_date || "",
          time: activeRecord.next_visited_time || "",
          remark: activeRecord.remark || "",
          files: activeRecord.prescriptionFiles || [],
        }}
        onBack={() => {
          setViewMode("list");
          setActiveRecord(null);
        }}
        onSaved={fetchTodayAppointments}
      />
    );
  }

  // =========================================================================
  // VIEW 3: TODAY APPOINTMENT TABLE (Image 2)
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
          borderRadius: "2px",
          padding: "16px",
        }}>
        {/* Top Controls: Show entries & Search */}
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
            <label htmlFor="today-entries">Show</label>
            <select
              id="today-entries"
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setCurrentPage(1);
              }}
              style={{
                padding: "4px 8px",
                border: "1px solid #cbd5e1",
                borderRadius: "2px",
                backgroundColor: "#ffffff",
                color: "#111827",
              }}>
              <option value={10}>10</option>
              <option value={25}>25</option>
              <option value={50}>50</option>
            </select>
            <span>entries</span>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <label htmlFor="today-search">Search:</label>
            <input
              id="today-search"
              type="text"
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
              style={{
                padding: "5px 8px",
                border: "1px solid #cbd5e1",
                borderRadius: "2px",
                width: "180px",
                color: "#111827",
              }}
            />
          </div>
        </div>

        {loading && (
          <div style={{ padding: "8px 0", fontSize: "13px", color: "#4b5563" }}>
            Loading today&apos;s appointments...
          </div>
        )}
        {error && (
          <div style={{ padding: "8px 0", fontSize: "13px", color: "#dc2626" }}>
            {error}
          </div>
        )}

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
                  borderTop: "1px solid #e2e8f0",
                  borderBottom: "1px solid #94a3b8",
                  textAlign: "left",
                }}>
                <th
                  onClick={() => handleSort("code")}
                  style={{
                    padding: "10px 12px",
                    fontWeight: 700,
                    borderRight: "1px solid #e2e8f0",
                    cursor: "pointer",
                    width: "85px",
                  }}>
                  ID ⇅
                </th>
                <th
                  onClick={() => handleSort("patientName")}
                  style={{
                    padding: "10px 12px",
                    fontWeight: 700,
                    borderRight: "1px solid #e2e8f0",
                    cursor: "pointer",
                    width: "15%",
                  }}>
                  Patient Name ⇅
                </th>
                <th
                  onClick={() => handleSort("dateTime")}
                  style={{
                    padding: "10px 12px",
                    fontWeight: 700,
                    borderRight: "1px solid #e2e8f0",
                    cursor: "pointer",
                    width: "19%",
                  }}>
                  Date &amp; Time ⇅
                </th>
                <th
                  onClick={() => handleSort("problem")}
                  style={{
                    padding: "10px 12px",
                    fontWeight: 700,
                    borderRight: "1px solid #e2e8f0",
                    cursor: "pointer",
                  }}>
                  Problem ⇅
                </th>
                <th
                  style={{
                    padding: "10px 12px",
                    fontWeight: 700,
                    borderRight: "1px solid #e2e8f0",
                    width: "95px",
                  }}>
                  View
                </th>
                <th
                  onClick={() => handleSort("status")}
                  style={{
                    padding: "10px 12px",
                    fontWeight: 700,
                    borderRight: "1px solid #e2e8f0",
                    cursor: "pointer",
                    width: "155px",
                  }}>
                  Status ⇅
                </th>
                <th
                  style={{
                    padding: "10px 12px",
                    fontWeight: 700,
                    borderRight: "1px solid #e2e8f0",
                    width: "16%",
                  }}>
                  Next Visit
                </th>
                <th
                  style={{
                    padding: "10px 12px",
                    fontWeight: 700,
                    width: "80px",
                  }}>
                  Chat
                </th>
              </tr>
            </thead>
            <tbody>
              {visibleRows.length === 0 ?
                <tr>
                  <td
                    colSpan={8}
                    style={{
                      padding: "18px",
                      textAlign: "center",
                      color: "#6b7280",
                      borderBottom: "1px solid #e2e8f0",
                    }}>
                    No appointments scheduled for today.
                  </td>
                </tr>
              : visibleRows.map((row, idx) => {
                  const isAccepted =
                    row.status.toLowerCase() === "accepted" ||
                    row.status.toLowerCase() === "completed" ||
                    row.status.toLowerCase() === "visited" ||
                    row.status.toLowerCase() === "revisited";

                  return (
                    <tr
                      key={row.id}
                      style={{
                        backgroundColor: idx % 2 === 0 ? "#f8fafc" : "#ffffff",
                        borderBottom: "1px solid #e2e8f0",
                      }}>
                      <td
                        style={{
                          padding: "12px",
                          borderRight: "1px solid #e2e8f0",
                        }}>
                        {row.code}
                      </td>
                      <td
                        style={{
                          padding: "12px",
                          borderRight: "1px solid #e2e8f0",
                        }}>
                        {row.patientName}
                      </td>
                      <td
                        style={{
                          padding: "12px",
                          borderRight: "1px solid #e2e8f0",
                        }}>
                        {row.dateTime}
                      </td>
                      <td
                        style={{
                          padding: "12px",
                          borderRight: "1px solid #e2e8f0",
                        }}>
                        {row.problem}
                      </td>
                      <td
                        style={{
                          padding: "12px",
                          borderRight: "1px solid #e2e8f0",
                        }}>
                        <button
                          type="button"
                          onClick={() => openDetailView(row)}
                          style={{
                            background: "none",
                            border: "none",
                            padding: 0,
                            color: "#2b8cbe",
                            cursor: "pointer",
                            fontSize: "13px",
                          }}>
                          View Detail
                        </button>
                      </td>
                      <td
                        style={{
                          padding: "10px 12px",
                          borderRight: "1px solid #e2e8f0",
                        }}>
                        <button
                          type="button"
                          title={
                            isAccepted ?
                              "Click to Add Prescription"
                            : "Click to view details and update status"
                          }
                          onClick={() =>
                            isAccepted ?
                              openPrescriptionView(row)
                            : openDetailView(row)
                          }
                          style={{
                            ...getStatusButtonStyle(row.status),
                            border: "none",
                            fontSize: "12.5px",
                            cursor: "pointer",
                            textAlign: "center",
                          }}>
                          {row.status}
                        </button>
                      </td>
                      <td
                        style={{
                          padding: "12px",
                          borderRight: "1px solid #e2e8f0",
                          color: "#374151",
                        }}>
                        {row.nextVisit || ""}
                      </td>
                      <td style={{ padding: "12px" }}>
                        <button
                          type="button"
                          onClick={() => onChatClick?.(row)}
                          style={{
                            backgroundColor: "#2b8cbe",
                            color: "#ffffff",
                            border: "none",
                            borderRadius: "3px",
                            padding: "5px 12px",
                            fontSize: "12.5px",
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

        {/* Footer Info & Pagination */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "12px",
            marginTop: "14px",
            fontSize: "13px",
            color: "#374151",
          }}>
          <div>
            Showing{" "}
            {filteredAndSorted.length === 0 ? 0 : (safePage - 1) * pageSize + 1}{" "}
            to {Math.min(safePage * pageSize, filteredAndSorted.length)} of{" "}
            {filteredAndSorted.length} entries
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              style={{
                background: "none",
                border: "none",
                color: safePage <= 1 ? "#9ca3af" : "#2563eb",
                cursor: safePage <= 1 ? "not-allowed" : "pointer",
                fontSize: "13px",
              }}>
              Previous
            </button>

            <span
              style={{
                display: "inline-block",
                padding: "4px 9px",
                backgroundColor: "#e5e7eb",
                border: "1px solid #cbd5e1",
                fontWeight: 600,
                color: "#111827",
              }}>
              {safePage}
            </span>

            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              style={{
                background: "none",
                border: "none",
                color: safePage >= totalPages ? "#9ca3af" : "#2563eb",
                cursor: safePage >= totalPages ? "not-allowed" : "pointer",
                fontSize: "13px",
              }}>
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TodayAppointmentPage;

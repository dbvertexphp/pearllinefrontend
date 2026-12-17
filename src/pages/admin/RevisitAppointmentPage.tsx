import React, { useCallback, useEffect, useMemo, useState } from "react";
import { resolveAssetUrl } from "../../lib/api";
import {
  AddPrescriptionView,
  type MedicineEntry,
  type SlotOption,
} from "../../components/admin/AddPrescriptionView";

export interface RevisitAppointmentRecord {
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
  nextVisit: string;
  next_visited_date?: string;
  next_visited_time?: string;
  prescriptions?: MedicineEntry[];
  remark?: string;
  prescriptionFiles?: string[];
}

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

interface RevisitAppointmentPageProps {
  apiUrl?: string; // default "/api/admin/revisit-appointments"
  authToken?: string;
  onViewDetail?: (item: RevisitAppointmentRecord) => void;
  onChatClick?: (item: RevisitAppointmentRecord) => void;
}

type SortField =
  | "code"
  | "patientName"
  | "dateTime"
  | "problem"
  | "status"
  | "nextVisit";

export const RevisitAppointmentPage: React.FC<RevisitAppointmentPageProps> = ({
  apiUrl = "/api/admin/revisit-appointments",
  authToken,
  onViewDetail,
  onChatClick,
}) => {
  const [appointments, setAppointments] = useState<RevisitAppointmentRecord[]>(
    [],
  );
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>("");
  const [pageSize, setPageSize] = useState<number>(10);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [sortField, setSortField] = useState<SortField>("code");
  const [sortAsc, setSortAsc] = useState<boolean>(false);
  const [slots, setSlots] = useState<SlotOption[]>([]);
  const [selectedDetail, setSelectedDetail] =
    useState<RevisitAppointmentRecord | null>(null);
  const [selectedPrescription, setSelectedPrescription] =
    useState<RevisitAppointmentRecord | null>(null);

  const fetchSlots = useCallback(async () => {
    try {
      const res = await fetch("/api/slots");
      if (!res.ok) return;
      const json = await res.json();
      if (Array.isArray(json?.data) && json.data.length > 0) {
        setSlots(json.data);
      }
    } catch {
      // ignore
    }
  }, []);

  const fetchRevisits = useCallback(async () => {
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
        const mapped: RevisitAppointmentRecord[] = rawList.map(
          (row: Record<string, unknown>, idx: number) => ({
            id: String(row.id ?? row._id ?? idx + 1),
            code: String(row.code ?? `#${String(544 - idx).padStart(5, "0")}`),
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
            status: String(row.status ?? "Visited"),
            nextVisit: String(row.nextVisit ?? row.next_visit ?? ""),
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
        : "Failed to load revisit appointments",
      );
    } finally {
      setLoading(false);
    }
  }, [apiUrl, authToken]);

  useEffect(() => {
    fetchRevisits();
    fetchSlots();
  }, [fetchRevisits, fetchSlots]);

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
        item.nextVisit.toLowerCase().includes(q)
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

  const handleDetailOpen = (item: RevisitAppointmentRecord) => {
    if (onViewDetail) {
      onViewDetail(item);
    } else {
      setSelectedDetail(item);
    }
  };

  if (selectedPrescription) {
    return (
      <AddPrescriptionView
        appointmentId={selectedPrescription.id}
        slots={slots}
        authToken={authToken}
        initialMedicines={selectedPrescription.prescriptions}
        initialNextVisit={{
          date: selectedPrescription.next_visited_date || "",
          time: selectedPrescription.next_visited_time || "",
          remark: selectedPrescription.remark || "",
          files: selectedPrescription.prescriptionFiles || [],
        }}
        onBack={() => setSelectedPrescription(null)}
        onSaved={fetchRevisits}
      />
    );
  }

  if (selectedDetail) {
    const derivedDate =
      selectedDetail.date || selectedDetail.dateTime.split("|")[0]?.trim() || "";
    const derivedTime =
      selectedDetail.timeSlot ||
      selectedDetail.dateTime.split("|")[1]?.trim() ||
      "";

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
            onClick={() => setSelectedDetail(null)}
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

        <div
          style={{
            maxWidth: "560px",
            margin: "0 auto",
            display: "flex",
            flexDirection: "column",
            gap: "18px",
          }}>
          {selectedDetail.photos && selectedDetail.photos.length > 0 && (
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
                {selectedDetail.photos.map((photo, idx) => {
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
              htmlFor="revisit-detail-date"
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
              id="revisit-detail-date"
              type="date"
              value={toInputDate(derivedDate)}
              disabled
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
              htmlFor="revisit-detail-time"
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
              id="revisit-detail-time"
              value={derivedTime}
              disabled
              style={{
                width: "100%",
                padding: "9px 12px",
                border: "1px solid #cbd5e1",
                backgroundColor: "#ffffff",
                fontSize: "13.5px",
                color: "#334155",
                boxSizing: "border-box",
              }}>
              <option value={derivedTime}>{derivedTime || "-"}</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="revisit-detail-problem"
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
              id="revisit-detail-problem"
              rows={3}
              value={selectedDetail.problem || ""}
              readOnly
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
        </div>
      </div>
    );
  }

  return (
    <div
      style={{
        backgroundColor: "#f4f6f9",
        minHeight: "100vh",
        padding: "16px 20px",
        fontFamily: "system-ui, -apple-system, sans-serif",
      }}>
      {/* <h2
        style={{
          margin: "0 0 14px 0",
          fontSize: "24px",
          fontWeight: 500,
          color: "#1f2937",
        }}>
        Revisit Appointment
      </h2> */}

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
            <label htmlFor="revisit-entries">Show</label>
            <select
              id="revisit-entries"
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
            <label htmlFor="revisit-search">Search:</label>
            <input
              id="revisit-search"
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
            Loading revisit appointments...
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
                    width: "16%",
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
                    width: "22%",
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
                    width: "100px",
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
                    width: "115px",
                  }}>
                  Status ⇅
                </th>
                <th
                  onClick={() => handleSort("nextVisit")}
                  style={{
                    padding: "10px 12px",
                    fontWeight: 700,
                    borderRight: "1px solid #e2e8f0",
                    cursor: "pointer",
                    width: "120px",
                  }}>
                  Next Visit ⇅
                </th>
                <th
                  style={{
                    padding: "10px 12px",
                    fontWeight: 700,
                    width: "85px",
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
                    No revisit appointments found.
                  </td>
                </tr>
              : visibleRows.map((row, idx) => (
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
                        onClick={() => handleDetailOpen(row)}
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
                        padding: "12px",
                        borderRight: "1px solid #e2e8f0",
                      }}>
                      <button
                        type="button"
                        title="Click to view/update Prescription & Next Visit"
                        onClick={() => setSelectedPrescription(row)}
                        style={{
                          display: "inline-block",
                          padding: "5px 14px",
                          borderRadius: "4px",
                          border: "none",
                          backgroundColor:
                            row.status.toLowerCase() === "revisited" ?
                              "#6366f1"
                            : "#38bdf8",
                          color: "#ffffff",
                          fontSize: "12px",
                          fontWeight: 500,
                          cursor: "pointer",
                        }}>
                        {row.status || "Visited"}
                      </button>
                    </td>
                    <td
                      style={{
                        padding: "12px",
                        borderRight: "1px solid #e2e8f0",
                      }}>
                      {row.nextVisit}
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
                ))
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

export default RevisitAppointmentPage;

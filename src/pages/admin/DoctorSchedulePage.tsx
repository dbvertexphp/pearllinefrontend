import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  AddDoctorSchedulePage,
  type DoctorScheduleRecord,
} from "./AddDoctorSchedulePage";

interface DoctorSchedulePageProps {
  apiUrl?: string; // default "/api/admin/doctor-schedules"
  authToken?: string;
}

const DEFAULT_SCHEDULES: DoctorScheduleRecord[] = [
  {
    id: "default-1",
    sNo: 1,
    date: "2026-01-01",
    dateLabel: "01 Jan 2026",
    time: "ALL DAY",
    status: "Not Available",
  },
];

type SortField = "sNo" | "date" | "time" | "status";

function formatDateLabel(dateStr: string): string {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export const DoctorSchedulePage: React.FC<DoctorSchedulePageProps> = ({
  apiUrl = "/api/admin/doctor-schedules",
  authToken,
}) => {
  const [schedules, setSchedules] =
    useState<DoctorScheduleRecord[]>(DEFAULT_SCHEDULES);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>("");
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [pageSize] = useState<number>(10);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [sortField, setSortField] = useState<SortField>("sNo");
  const [sortAsc, setSortAsc] = useState<boolean>(true);
  const [viewMode, setViewMode] = useState<"list" | "form">("list");
  const [editingRecord, setEditingRecord] =
    useState<DoctorScheduleRecord | null>(null);

  const fetchSchedules = useCallback(async () => {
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
      const rawList = Array.isArray(json) ? json : json.data || [];

      if (Array.isArray(rawList)) {
        const mapped: DoctorScheduleRecord[] = rawList.map(
          (item: Record<string, unknown>, idx: number) => ({
            id: String(item.id ?? item._id ?? idx + 1),
            sNo: typeof item.sNo === "number" ? item.sNo : idx + 1,
            date: String(item.date ?? ""),
            dateLabel:
              typeof item.dateLabel === "string" ?
                item.dateLabel
              : formatDateLabel(String(item.date ?? "")),
            time: String(item.time ?? "ALL DAY"),
            status: String(item.status ?? "Not Available"),
            doctorName:
              typeof item.doctorName === "string" ? item.doctorName : "",
          }),
        );
        setSchedules(mapped);
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load doctor schedules",
      );
    } finally {
      setLoading(false);
    }
  }, [apiUrl, authToken]);

  useEffect(() => {
    fetchSchedules();
  }, [fetchSchedules]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortAsc((prev) => !prev);
    } else {
      setSortField(field);
      setSortAsc(true);
    }
  };

  const handleDelete = async (record: DoctorScheduleRecord) => {
    try {
      const headers: HeadersInit = {
        "Content-Type": "application/json",
      };
      if (authToken) {
        headers.Authorization = `Bearer ${authToken}`;
      }

      const res = await fetch(`${apiUrl}/${record.id}`, {
        method: "DELETE",
        headers,
      });

      if (!res.ok) {
        throw new Error(`Delete failed (HTTP ${res.status})`);
      }

      setSchedules((prev) => prev.filter((item) => item.id !== record.id));
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to delete doctor schedule",
      );
    }
  };

  const processedRows = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    const filtered = schedules.filter((item, idx) => {
      const serial = item.sNo ?? idx + 1;
      const dateText = item.dateLabel || formatDateLabel(item.date);
      if (!q) return true;
      return (
        String(serial).includes(q) ||
        dateText.toLowerCase().includes(q) ||
        item.date.toLowerCase().includes(q) ||
        item.time.toLowerCase().includes(q) ||
        item.status.toLowerCase().includes(q)
      );
    });

    const sorted = [...filtered].sort((a, b) => {
      let cmp = 0;
      if (sortField === "sNo") {
        cmp = (a.sNo || 0) - (b.sNo || 0);
      } else if (sortField === "date") {
        cmp = a.date.localeCompare(b.date);
      } else if (sortField === "time") {
        cmp = a.time.localeCompare(b.time);
      } else {
        cmp = a.status.localeCompare(b.status);
      }
      return sortAsc ? cmp : -cmp;
    });

    return sorted;
  }, [schedules, searchTerm, sortField, sortAsc]);

  const totalPages = Math.max(1, Math.ceil(processedRows.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedRows = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return processedRows.slice(start, start + pageSize);
  }, [processedRows, safePage, pageSize]);

  if (viewMode === "form") {
    return (
      <AddDoctorSchedulePage
        apiUrl={apiUrl}
        authToken={authToken}
        initialData={editingRecord}
        onCancel={() => {
          setEditingRecord(null);
          setViewMode("list");
        }}
        onSuccess={async () => {
          setEditingRecord(null);
          setViewMode("list");
          await fetchSchedules();
        }}
      />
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
          margin: "0 0 12px 0",
          fontSize: "24px",
          fontWeight: 500,
          color: "#1f2937",
        }}>
        Doctor Schedule Management
      </h2> */}

      <div style={{ marginBottom: "14px" }}>
        <button
          type="button"
          onClick={() => {
            setEditingRecord(null);
            setViewMode("form");
          }}
          style={{
            backgroundColor: "#2b8cbe",
            color: "#ffffff",
            border: "none",
            borderRadius: "3px",
            padding: "7px 14px",
            fontSize: "13px",
            cursor: "pointer",
          }}>
          Add Doctor Schedule
        </button>
      </div>

      <div
        style={{
          backgroundColor: "#ffffff",
          border: "1px solid #e5e7eb",
          borderRadius: "2px",
          padding: "16px",
        }}>
        <div
          style={{
            display: "flex",
            justifyContent: "flex-end",
            alignItems: "center",
            gap: "8px",
            marginBottom: "14px",
            fontSize: "13px",
            color: "#374151",
          }}>
          <label htmlFor="doctor-schedule-search">Search:</label>
          <input
            id="doctor-schedule-search"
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

        {loading && (
          <div
            style={{ padding: "10px 0", fontSize: "13px", color: "#4b5563" }}>
            Loading doctor schedules...
          </div>
        )}
        {error && (
          <div
            style={{ padding: "10px 0", fontSize: "13px", color: "#dc2626" }}>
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
                  borderTop: "1px solid #cbd5e1",
                  borderBottom: "1px solid #94a3b8",
                  textAlign: "left",
                }}>
                <th
                  onClick={() => handleSort("sNo")}
                  style={{
                    padding: "10px 12px",
                    fontWeight: 700,
                    borderRight: "1px solid #e2e8f0",
                    cursor: "pointer",
                    width: "90px",
                  }}>
                  S no. ⇅
                </th>
                <th
                  onClick={() => handleSort("date")}
                  style={{
                    padding: "10px 12px",
                    fontWeight: 700,
                    borderRight: "1px solid #e2e8f0",
                    cursor: "pointer",
                    width: "22%",
                  }}>
                  Date ⇅
                </th>
                <th
                  onClick={() => handleSort("time")}
                  style={{
                    padding: "10px 12px",
                    fontWeight: 700,
                    borderRight: "1px solid #e2e8f0",
                    cursor: "pointer",
                    width: "22%",
                  }}>
                  Time ⇅
                </th>
                <th
                  onClick={() => handleSort("status")}
                  style={{
                    padding: "10px 12px",
                    fontWeight: 700,
                    borderRight: "1px solid #e2e8f0",
                    cursor: "pointer",
                    width: "24%",
                  }}>
                  Status ⇅
                </th>
                <th
                  style={{
                    padding: "10px 12px",
                    fontWeight: 700,
                    cursor: "pointer",
                  }}>
                  Action ⇅
                </th>
              </tr>
            </thead>
            <tbody>
              {paginatedRows.length === 0 ?
                <tr>
                  <td
                    colSpan={5}
                    style={{
                      padding: "18px",
                      textAlign: "center",
                      color: "#6b7280",
                      borderBottom: "1px solid #e2e8f0",
                    }}>
                    No doctor schedules found.
                  </td>
                </tr>
              : paginatedRows.map((item, idx) => {
                  const isAvailable =
                    item.status.trim().toLowerCase() === "available";
                  return (
                    <tr
                      key={item.id}
                      style={{
                        backgroundColor: idx % 2 === 0 ? "#f8fafc" : "#ffffff",
                        borderBottom: "1px solid #e2e8f0",
                      }}>
                      <td
                        style={{
                          padding: "12px",
                          borderRight: "1px solid #e2e8f0",
                        }}>
                        {(safePage - 1) * pageSize + idx + 1}
                      </td>
                      <td
                        style={{
                          padding: "12px",
                          borderRight: "1px solid #e2e8f0",
                        }}>
                        {item.dateLabel || formatDateLabel(item.date)}
                      </td>
                      <td
                        style={{
                          padding: "12px",
                          borderRight: "1px solid #e2e8f0",
                        }}>
                        {item.time}
                      </td>
                      <td
                        style={{
                          padding: "12px",
                          borderRight: "1px solid #e2e8f0",
                        }}>
                        <span
                          style={{
                            display: "inline-block",
                            backgroundColor:
                              isAvailable ? "#198754" : "#00b0ff",
                            color: "#ffffff",
                            padding: "5px 12px",
                            borderRadius: "4px",
                            fontSize: "12px",
                            fontWeight: 500,
                          }}>
                          {item.status}
                        </span>
                      </td>
                      <td style={{ padding: "12px" }}>
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "12px",
                          }}>
                          <button
                            type="button"
                            title="Edit Schedule"
                            onClick={() => {
                              setEditingRecord(item);
                              setViewMode("form");
                            }}
                            style={{
                              background: "none",
                              border: "none",
                              padding: 0,
                              color: "#2b8cbe",
                              cursor: "pointer",
                              fontSize: "14px",
                            }}>
                            ✎
                          </button>
                          <button
                            type="button"
                            title="Delete Schedule"
                            onClick={() => handleDelete(item)}
                            style={{
                              background: "none",
                              border: "none",
                              padding: 0,
                              color: "#2b8cbe",
                              cursor: "pointer",
                              fontSize: "14px",
                            }}>
                            🗑
                          </button>
                        </div>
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
            {processedRows.length === 0 ? 0 : (safePage - 1) * pageSize + 1} to{" "}
            {Math.min(safePage * pageSize, processedRows.length)} of{" "}
            {processedRows.length} entries
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              style={{
                background: "none",
                border: "none",
                color: safePage <= 1 ? "#9ca3af" : "#374151",
                cursor: safePage <= 1 ? "not-allowed" : "pointer",
                fontSize: "13px",
              }}>
              Previous
            </button>

            <span
              style={{
                display: "inline-block",
                padding: "5px 10px",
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
                color: safePage >= totalPages ? "#9ca3af" : "#374151",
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

export default DoctorSchedulePage;

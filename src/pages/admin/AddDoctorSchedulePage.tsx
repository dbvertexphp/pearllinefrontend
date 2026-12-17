import React, { useEffect, useState } from "react";

export interface DoctorScheduleRecord {
  id: string;
  sNo?: number;
  date: string; // YYYY-MM-DD for <input type="date" />
  dateLabel?: string; // e.g. "01 Jan 2026"
  time: string;
  status: string;
  doctorName?: string;
}

interface AddDoctorSchedulePageProps {
  apiUrl?: string; // default "/api/admin/doctor-schedules"
  authToken?: string;
  initialData?: DoctorScheduleRecord | null;
  onSuccess?: (record: DoctorScheduleRecord) => void;
  onCancel?: () => void;
}

const TIME_OPTIONS = [
  "ALL DAY",
  "09:00 AM - 12:00 PM",
  "12:00 PM - 03:00 PM",
  "03:00 PM - 06:00 PM",
  "06:00 PM - 09:00 PM",
];

const STATUS_OPTIONS = ["Not Available", "Available"];

export const AddDoctorSchedulePage: React.FC<AddDoctorSchedulePageProps> = ({
  apiUrl = "/api/admin/doctor-schedules",
  authToken,
  initialData = null,
  onSuccess,
  onCancel,
}) => {
  const [date, setDate] = useState<string>("");
  const [time, setTime] = useState<string>("ALL DAY");
  const [status, setStatus] = useState<string>("Not Available");
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string>("");

  useEffect(() => {
    if (initialData) {
      setDate(initialData.date || "");
      setTime(initialData.time || "ALL DAY");
      setStatus(initialData.status || "Not Available");
    } else {
      setDate("");
      setTime("ALL DAY");
      setStatus("Not Available");
    }
  }, [initialData]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!date.trim()) {
      setError("Please select a date.");
      return;
    }

    setSubmitting(true);
    try {
      const headers: HeadersInit = {
        "Content-Type": "application/json",
      };
      if (authToken) {
        headers.Authorization = `Bearer ${authToken}`;
      }

      const isEdit = Boolean(initialData?.id);
      const endpoint = isEdit ? `${apiUrl}/${initialData!.id}` : apiUrl;
      const method = isEdit ? "PUT" : "POST";

      const res = await fetch(endpoint, {
        method,
        headers,
        body: JSON.stringify({
          date: date.trim(),
          time,
          status,
        }),
      });

      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.message || `Request failed (HTTP ${res.status})`);
      }

      const savedRecord: DoctorScheduleRecord = json.data || {
        id: initialData?.id || String(Date.now()),
        date: date.trim(),
        time,
        status,
      };

      if (onSuccess) {
        onSuccess(savedRecord);
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to save doctor schedule",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      style={{
        backgroundColor: "#f4f6f9",
        minHeight: "100vh",
        padding: "20px 24px",
        fontFamily: "system-ui, -apple-system, sans-serif",
      }}>
      <h2
        style={{
          margin: "0 0 28px 0",
          fontSize: "24px",
          fontWeight: 500,
          color: "#1f2937",
        }}>
        {initialData ? "Edit Doctor Schedule" : "Add Doctor Schedule"}
      </h2>

      <form
        onSubmit={handleSubmit}
        style={{
          maxWidth: "340px",
          marginLeft: "28%",
          display: "flex",
          flexDirection: "column",
          gap: "16px",
        }}>
        <div>
          <label
            htmlFor="schedule-date"
            style={{
              display: "block",
              marginBottom: "6px",
              fontSize: "13px",
              fontWeight: 600,
              color: "#1f2937",
            }}>
            Date :
          </label>
          <input
            id="schedule-date"
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            required
            style={{
              width: "100%",
              height: "36px",
              padding: "6px 10px",
              border: "1px solid #cbd5e1",
              borderRadius: "3px",
              backgroundColor: "#ffffff",
              fontSize: "13px",
              color: "#1f2937",
              boxSizing: "border-box",
            }}
          />
        </div>

        <div>
          <label
            htmlFor="schedule-time"
            style={{
              display: "block",
              marginBottom: "6px",
              fontSize: "13px",
              fontWeight: 600,
              color: "#1f2937",
            }}>
            Time :
          </label>
          <select
            id="schedule-time"
            value={time}
            onChange={(e) => setTime(e.target.value)}
            style={{
              width: "100%",
              height: "36px",
              padding: "6px 10px",
              border: "1px solid #cbd5e1",
              borderRadius: "3px",
              backgroundColor: "#ffffff",
              fontSize: "13px",
              color: "#1f2937",
              boxSizing: "border-box",
            }}>
            {TIME_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
            {!TIME_OPTIONS.includes(time) && time && (
              <option value={time}>{time}</option>
            )}
          </select>
        </div>

        <div>
          <label
            htmlFor="schedule-status"
            style={{
              display: "block",
              marginBottom: "6px",
              fontSize: "13px",
              fontWeight: 600,
              color: "#1f2937",
            }}>
            Status :
          </label>
          <select
            id="schedule-status"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            style={{
              width: "100%",
              height: "36px",
              padding: "6px 10px",
              border: "1px solid #cbd5e1",
              borderRadius: "3px",
              backgroundColor: "#ffffff",
              fontSize: "13px",
              color: "#1f2937",
              boxSizing: "border-box",
            }}>
            {STATUS_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
            {!STATUS_OPTIONS.includes(status) && status && (
              <option value={status}>{status}</option>
            )}
          </select>
        </div>

        {error && (
          <div style={{ fontSize: "12px", color: "#dc2626" }}>{error}</div>
        )}

        <div style={{ display: "flex", gap: "10px", marginTop: "4px" }}>
          <button
            type="submit"
            disabled={submitting}
            style={{
              backgroundColor: "#2b8cbe",
              color: "#ffffff",
              border: "none",
              borderRadius: "3px",
              padding: "7px 14px",
              fontSize: "13px",
              cursor: submitting ? "not-allowed" : "pointer",
            }}>
            {submitting ?
              "Saving..."
            : initialData ?
              "Update"
            : "Add"}
          </button>

          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              style={{
                backgroundColor: "#ffffff",
                color: "#374151",
                border: "1px solid #cbd5e1",
                borderRadius: "3px",
                padding: "7px 14px",
                fontSize: "13px",
                cursor: "pointer",
              }}>
              Back
            </button>
          )}
        </div>
      </form>
    </div>
  );
};

export default AddDoctorSchedulePage;

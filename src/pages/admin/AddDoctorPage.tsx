import React, { useEffect, useState } from "react";

export interface DoctorRecord {
  id: string;
  sNo?: number;
  name: string;
  mobile: string;
  email: string;
  mpin: string;
}

interface AddDoctorPageProps {
  apiUrl?: string; // default "/api/admin/doctors"
  authToken?: string;
  initialData?: DoctorRecord | null;
  onSuccess?: (doctor: DoctorRecord) => void;
  onCancel?: () => void;
}

export const AddDoctorPage: React.FC<AddDoctorPageProps> = ({
  apiUrl = "/api/admin/doctors",
  authToken,
  initialData = null,
  onSuccess,
  onCancel,
}) => {
  const [doctorName, setDoctorName] = useState<string>("");
  const [doctorEmail, setDoctorEmail] = useState<string>("");
  const [doctorPhone, setDoctorPhone] = useState<string>("");
  const [mpin, setMpin] = useState<string>("");
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string>("");

  useEffect(() => {
    if (initialData) {
      setDoctorName(initialData.name || "");
      setDoctorEmail(initialData.email || "");
      setDoctorPhone(initialData.mobile || "");
      setMpin(initialData.mpin || "");
    } else {
      setDoctorName("");
      setDoctorEmail("");
      setDoctorPhone("");
      setMpin("");
    }
  }, [initialData]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const cleanName = doctorName.trim();
    const cleanEmail = doctorEmail.trim();
    const cleanPhone = doctorPhone.trim();
    const cleanMpin = mpin.trim();

    if (!cleanName || !cleanEmail || !cleanPhone || !cleanMpin) {
      setError("Please fill in all fields.");
      return;
    }

    if (!/^\d{4}$/.test(cleanMpin)) {
      setError("MPIN must be a 4-digit number.");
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
          name: cleanName,
          email: cleanEmail,
          mobile: cleanPhone,
          mpin: cleanMpin,
        }),
      });

      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.message || `Request failed (HTTP ${res.status})`);
      }

      const savedDoctor: DoctorRecord = json.data || {
        id: initialData?.id || String(Date.now()),
        name: cleanName,
        email: cleanEmail,
        mobile: cleanPhone,
        mpin: cleanMpin,
      };

      if (onSuccess) {
        onSuccess(savedDoctor);
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to save doctor details",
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
        {initialData ? "Edit DOCTOR" : "Add DOCTOR"}
      </h2>

      <form
        onSubmit={handleSubmit}
        style={{
          maxWidth: "360px",
          marginLeft: "32%",
          display: "flex",
          flexDirection: "column",
          gap: "16px",
        }}>
        <div>
          <label
            htmlFor="doctor-name"
            style={{
              display: "block",
              marginBottom: "6px",
              fontSize: "13px",
              fontWeight: 600,
              color: "#1f2937",
            }}>
            Doctor Name:
          </label>
          <input
            id="doctor-name"
            type="text"
            placeholder="Enter doctor's name"
            value={doctorName}
            onChange={(e) => setDoctorName(e.target.value)}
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
            htmlFor="doctor-email"
            style={{
              display: "block",
              marginBottom: "6px",
              fontSize: "13px",
              fontWeight: 600,
              color: "#1f2937",
            }}>
            Doctor Email:
          </label>
          <input
            id="doctor-email"
            type="email"
            placeholder="Enter doctor's email"
            value={doctorEmail}
            onChange={(e) => setDoctorEmail(e.target.value)}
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
            htmlFor="doctor-phone"
            style={{
              display: "block",
              marginBottom: "6px",
              fontSize: "13px",
              fontWeight: 600,
              color: "#1f2937",
            }}>
            Doctor Phone:
          </label>
          <input
            id="doctor-phone"
            type="tel"
            placeholder="Enter doctor's phone"
            value={doctorPhone}
            onChange={(e) => setDoctorPhone(e.target.value)}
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
            htmlFor="doctor-mpin"
            style={{
              display: "block",
              marginBottom: "6px",
              fontSize: "13px",
              fontWeight: 600,
              color: "#1f2937",
            }}>
            MPIN:
          </label>
          <input
            id="doctor-mpin"
            type="text"
            inputMode="numeric"
            maxLength={4}
            placeholder="Enter 4-digit MPIN"
            value={mpin}
            onChange={(e) =>
              setMpin(e.target.value.replace(/\D/g, "").slice(0, 4))
            }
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
              "Update Doctor"
            : "Add Doctor"}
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

export default AddDoctorPage;

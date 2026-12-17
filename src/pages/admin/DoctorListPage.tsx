import React, { useCallback, useEffect, useState } from "react";
import { AddDoctorPage, type DoctorRecord } from "./AddDoctorPage";

interface DoctorListPageProps {
  apiUrl?: string; // default "/api/admin/doctors"
  authToken?: string;
}

const DEFAULT_DOCTORS: DoctorRecord[] = [
  {
    id: "doc-1",
    sNo: 1,
    name: "Dr N B Giri",
    mobile: "9894742511",
    email: "Drgiri777@gmail.com",
    mpin: "1234",
  },
  {
    id: "doc-2",
    sNo: 2,
    name: "Dr Sangamithra",
    mobile: "8925722033",
    email: "Sangamithra2000@gmail.com",
    mpin: "2354",
  },
  {
    id: "doc-3",
    sNo: 3,
    name: "Dr BhagyaLakshmi",
    mobile: "9597074879",
    email: "Dr.bhagyalakshmi14@gmail.com",
    mpin: "1356",
  },
  {
    id: "doc-4",
    sNo: 4,
    name: "Aarshitha",
    mobile: "8010201080",
    email: "Pearllinedentocare@gmail.com",
    mpin: "5525",
  },
];

export const DoctorListPage: React.FC<DoctorListPageProps> = ({
  apiUrl = "/api/admin/doctors",
  authToken,
}) => {
  const [doctors, setDoctors] = useState<DoctorRecord[]>(DEFAULT_DOCTORS);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>("");
  const [viewMode, setViewMode] = useState<"list" | "form">("list");
  const [editingDoctor, setEditingDoctor] = useState<DoctorRecord | null>(null);

  const fetchDoctors = useCallback(async () => {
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
        Array.isArray(json) ? json : json.data || json.doctors || [];

      if (Array.isArray(rawList)) {
        const mapped: DoctorRecord[] = rawList.map(
          (item: Record<string, unknown>, idx: number) => ({
            id: String(item.id ?? item._id ?? idx + 1),
            sNo: typeof item.sNo === "number" ? item.sNo : idx + 1,
            name: String(item.name ?? ""),
            mobile: String(item.mobile ?? ""),
            email: String(item.email ?? ""),
            mpin: String(item.mpin ?? ""),
          }),
        );
        setDoctors(mapped);
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load doctors list",
      );
    } finally {
      setLoading(false);
    }
  }, [apiUrl, authToken]);

  useEffect(() => {
    fetchDoctors();
  }, [fetchDoctors]);

  const handleDelete = async (doctor: DoctorRecord) => {
    try {
      const headers: HeadersInit = {
        "Content-Type": "application/json",
      };
      if (authToken) {
        headers.Authorization = `Bearer ${authToken}`;
      }

      const res = await fetch(`${apiUrl}/${doctor.id}`, {
        method: "DELETE",
        headers,
      });

      if (!res.ok) {
        throw new Error(`Delete failed (HTTP ${res.status})`);
      }

      setDoctors((prev) => prev.filter((item) => item.id !== doctor.id));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete doctor");
    }
  };

  if (viewMode === "form") {
    return (
      <AddDoctorPage
        apiUrl={apiUrl}
        authToken={authToken}
        initialData={editingDoctor}
        onCancel={() => {
          setEditingDoctor(null);
          setViewMode("list");
        }}
        onSuccess={async () => {
          setEditingDoctor(null);
          setViewMode("list");
          await fetchDoctors();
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
      <div style={{ marginBottom: "14px" }}>
        <button
          type="button"
          onClick={() => {
            setEditingDoctor(null);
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
          Add Doctor
        </button>
      </div>

      {loading && (
        <div style={{ padding: "8px 0", fontSize: "13px", color: "#4b5563" }}>
          Loading doctors...
        </div>
      )}
      {error && (
        <div style={{ padding: "8px 0", fontSize: "13px", color: "#dc2626" }}>
          {error}
        </div>
      )}

      <div
        style={{
          backgroundColor: "#ffffff",
          border: "1px solid #e5e7eb",
          borderRadius: "2px",
          overflowX: "auto",
        }}>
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
                borderBottom: "1px solid #e2e8f0",
                textAlign: "left",
                backgroundColor: "#ffffff",
              }}>
              <th
                style={{
                  padding: "12px 14px",
                  fontWeight: 700,
                  width: "90px",
                }}>
                S No.
              </th>
              <th style={{ padding: "12px 14px", fontWeight: 700 }}>Name</th>
              <th style={{ padding: "12px 14px", fontWeight: 700 }}>Mobile</th>
              <th style={{ padding: "12px 14px", fontWeight: 700 }}>Email</th>
              <th style={{ padding: "12px 14px", fontWeight: 700 }}>MPIN</th>
              <th
                style={{
                  padding: "12px 14px",
                  fontWeight: 700,
                  width: "110px",
                }}>
                Action
              </th>
            </tr>
          </thead>
          <tbody>
            {doctors.length === 0 ?
              <tr>
                <td
                  colSpan={6}
                  style={{
                    padding: "18px",
                    textAlign: "center",
                    color: "#6b7280",
                  }}>
                  No doctors found.
                </td>
              </tr>
            : doctors.map((doc, idx) => (
                <tr
                  key={doc.id}
                  style={{
                    backgroundColor: idx % 2 === 0 ? "#f8fafc" : "#ffffff",
                    borderBottom: "1px solid #e2e8f0",
                  }}>
                  <td style={{ padding: "12px 14px" }}>{idx + 1}</td>
                  <td style={{ padding: "12px 14px" }}>{doc.name}</td>
                  <td style={{ padding: "12px 14px" }}>{doc.mobile}</td>
                  <td style={{ padding: "12px 14px" }}>{doc.email}</td>
                  <td style={{ padding: "12px 14px" }}>{doc.mpin}</td>
                  <td style={{ padding: "12px 14px" }}>
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "12px",
                      }}>
                      <button
                        type="button"
                        title="Edit Doctor"
                        onClick={() => {
                          setEditingDoctor(doc);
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
                        title="Delete Doctor"
                        onClick={() => handleDelete(doc)}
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
              ))
            }
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default DoctorListPage;

import React, { useRef, useState } from "react";
import { Trash2 } from "lucide-react";
import { resolveAssetUrl } from "../../lib/api";

export interface MedicineEntry {
  medicineName: string;
  medicineDose: string;
  medicineTime: string;
}

export interface SlotOption {
  id: string;
  label: string;
  session: string;
}

export interface SavedNextVisit {
  date: string;
  time: string;
  remark: string;
  files: string[];
}

interface AddPrescriptionViewProps {
  appointmentId: string | number;
  slots: SlotOption[];
  authToken?: string;
  initialMedicines?: MedicineEntry[];
  initialNextVisit?: SavedNextVisit;
  onBack: () => void;
  onSaved: () => Promise<void> | void;
}

const MEDICINE_TIME_OPTIONS = [
  "Mor",
  "Aft",
  "Eve",
  "Night",
  "Mor - Night",
  "Mor - Aft - Night",
];

function getLocalYmd(offsetDays = 0): string {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

export const AddPrescriptionView: React.FC<AddPrescriptionViewProps> = ({
  appointmentId,
  slots,
  authToken,
  initialMedicines,
  initialNextVisit,
  onBack,
  onSaved,
}) => {
  const todayYmd = getLocalYmd(0);
  const tomorrowYmd = getLocalYmd(1);

  const [medicines, setMedicines] = useState<MedicineEntry[]>(
    initialMedicines && initialMedicines.length > 0 ?
      initialMedicines
    : [{ medicineName: "", medicineDose: "", medicineTime: "Mor" }],
  );

  // Saved next visit row (shown below the input row if already submitted)
  const [savedNextVisit, setSavedNextVisit] = useState<SavedNextVisit | null>(
    initialNextVisit &&
      (initialNextVisit.date ||
        initialNextVisit.time ||
        initialNextVisit.remark ||
        initialNextVisit.files.length > 0) ?
      initialNextVisit
    : null,
  );

  // Form inputs (start empty so user can enter new values after deleting)
  const [nextVisitedDate, setNextVisitedDate] = useState<string>("");
  const [nextVisitedTime, setNextVisitedTime] = useState<string>("");
  const [remark, setRemark] = useState<string>("");
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [saving, setSaving] = useState<boolean>(false);
  const [deleting, setDeleting] = useState<boolean>(false);
  const [alertModal, setAlertModal] = useState<{
    title: string;
    message: string;
  } | null>(null);

  const handleAddMedicineRow = () => {
    setMedicines((prev) => [
      ...prev,
      { medicineName: "", medicineDose: "", medicineTime: "Mor" },
    ]);
  };

  const handleRemoveMedicineRow = (index: number) => {
    setMedicines((prev) => prev.filter((_, i) => i !== index));
  };

  const handleMedicineChange = (
    index: number,
    field: keyof MedicineEntry,
    value: string,
  ) => {
    setMedicines((prev) =>
      prev.map((row, i) => (i === index ? { ...row, [field]: value } : row)),
    );
  };

  const handleDeleteSavedNextVisit = async () => {
    setDeleting(true);
    try {
      const headers: HeadersInit = {
        "Content-Type": "application/json",
      };
      if (authToken) {
        headers.Authorization = `Bearer ${authToken}`;
      }

      const res = await fetch(
        `/api/admin/today-appointments/${appointmentId}/next-visit`,
        {
          method: "DELETE",
          headers,
        },
      );
      const json = await res.json().catch(() => ({}));
      if (!res.ok || json?.success === false) {
        throw new Error(json?.message || `Delete failed (HTTP ${res.status})`);
      }

      // Clear saved row and empty all inputs so user can enter fresh next visit
      setSavedNextVisit(null);
      setNextVisitedDate("");
      setNextVisitedTime("");
      setRemark("");
      setSelectedFiles([]);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
      await onSaved();
    } catch (err) {
      setAlertModal({
        title: "Error!",
        message:
          err instanceof Error ? err.message : "Failed to delete next visit",
      });
    } finally {
      setDeleting(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // If a next visit is already submitted, block submit & show exact error modal
    if (savedNextVisit && savedNextVisit.date) {
      setAlertModal({
        title: "Error!",
        message:
          "Next visit already submitted for this appointment. First Delete than update!",
      });
      return;
    }

    // Disallow today's date or past date for Next Visited Date
    if (nextVisitedDate && nextVisitedDate <= todayYmd) {
      setAlertModal({
        title: "Error!",
        message:
          "Next visited date cannot be today or a past date. Please select a future date!",
      });
      return;
    }

    setSaving(true);
    try {
      const formData = new FormData();
      formData.append("medicines", JSON.stringify(medicines));
      formData.append("nextVisitedDate", nextVisitedDate);
      formData.append("nextVisitedTime", nextVisitedTime);
      formData.append("remark", remark);
      selectedFiles.forEach((file) => formData.append("files", file));

      const headers: HeadersInit = {};
      if (authToken) {
        headers.Authorization = `Bearer ${authToken}`;
      }

      const res = await fetch(
        `/api/admin/today-appointments/${appointmentId}/prescription`,
        {
          method: "POST",
          headers,
          body: formData,
        },
      );

      const json = await res.json().catch(() => ({}));
      if (!res.ok || json?.success === false) {
        throw new Error(
          json?.message || `Prescription save failed (HTTP ${res.status})`,
        );
      }

      await onSaved();
      onBack();
    } catch (err) {
      setAlertModal({
        title: "Error!",
        message:
          err instanceof Error ? err.message : "Failed to save prescription",
      });
    } finally {
      setSaving(false);
    }
  };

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
          Add Prescription
        </h2>
        <button
          type="button"
          onClick={onBack}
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

      <form
        onSubmit={handleSubmit}
        style={{
          maxWidth: "960px",
          margin: "0 auto",
          display: "flex",
          flexDirection: "column",
          gap: "28px",
        }}>
        {/* Medicines Table */}
        <div
          style={{
            backgroundColor: "#ffffff",
            border: "1px solid #e2e8f0",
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
                  backgroundColor: "#f1f5f9",
                  borderBottom: "1px solid #e2e8f0",
                  textAlign: "left",
                }}>
                <th
                  style={{
                    padding: "10px 12px",
                    fontWeight: 700,
                    width: "55px",
                    borderRight: "1px solid #e2e8f0",
                  }}>
                  Sr..
                </th>
                <th
                  style={{
                    padding: "10px 12px",
                    fontWeight: 700,
                    borderRight: "1px solid #e2e8f0",
                  }}>
                  Medicine Name
                </th>
                <th
                  style={{
                    padding: "10px 12px",
                    fontWeight: 700,
                    borderRight: "1px solid #e2e8f0",
                  }}>
                  Medicine Dose
                </th>
                <th
                  style={{
                    padding: "10px 12px",
                    fontWeight: 700,
                    borderRight: "1px solid #e2e8f0",
                  }}>
                  Medicine Time
                </th>
                <th
                  style={{
                    padding: "10px 12px",
                    fontWeight: 700,
                    width: "120px",
                  }}>
                  Action
                </th>
              </tr>
            </thead>
            <tbody>
              {medicines.map((med, idx) => (
                <tr key={idx} style={{ borderBottom: "1px solid #e2e8f0" }}>
                  <td
                    style={{
                      padding: "10px 12px",
                      borderRight: "1px solid #e2e8f0",
                      textAlign: "center",
                    }}>
                    {idx + 1}
                  </td>
                  <td
                    style={{
                      padding: "10px 12px",
                      borderRight: "1px solid #e2e8f0",
                    }}>
                    <input
                      type="text"
                      placeholder="Medicine Name"
                      value={med.medicineName}
                      onChange={(e) =>
                        handleMedicineChange(
                          idx,
                          "medicineName",
                          e.target.value,
                        )
                      }
                      style={{
                        width: "100%",
                        padding: "7px 10px",
                        border: "1px solid #cbd5e1",
                        fontSize: "13px",
                        boxSizing: "border-box",
                      }}
                    />
                  </td>
                  <td
                    style={{
                      padding: "10px 12px",
                      borderRight: "1px solid #e2e8f0",
                    }}>
                    <input
                      type="text"
                      placeholder="Dose"
                      value={med.medicineDose}
                      onChange={(e) =>
                        handleMedicineChange(
                          idx,
                          "medicineDose",
                          e.target.value,
                        )
                      }
                      style={{
                        width: "100%",
                        padding: "7px 10px",
                        border: "1px solid #cbd5e1",
                        fontSize: "13px",
                        boxSizing: "border-box",
                      }}
                    />
                  </td>
                  <td
                    style={{
                      padding: "10px 12px",
                      borderRight: "1px solid #e2e8f0",
                    }}>
                    <select
                      value={med.medicineTime}
                      onChange={(e) =>
                        handleMedicineChange(
                          idx,
                          "medicineTime",
                          e.target.value,
                        )
                      }
                      style={{
                        width: "100%",
                        padding: "7px 10px",
                        border: "1px solid #cbd5e1",
                        backgroundColor: "#ffffff",
                        fontSize: "13px",
                        boxSizing: "border-box",
                      }}>
                      {MEDICINE_TIME_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td style={{ padding: "10px 12px" }}>
                    {idx === 0 ?
                      <button
                        type="button"
                        onClick={handleAddMedicineRow}
                        style={{
                          backgroundColor: "#2b8cbe",
                          color: "#ffffff",
                          border: "none",
                          borderRadius: "3px",
                          padding: "7px 12px",
                          fontSize: "12.5px",
                          cursor: "pointer",
                          whiteSpace: "nowrap",
                        }}>
                        ⊕ Add New
                      </button>
                    : <button
                        type="button"
                        onClick={() => handleRemoveMedicineRow(idx)}
                        style={{
                          backgroundColor: "#dc2626",
                          color: "#ffffff",
                          border: "none",
                          borderRadius: "3px",
                          padding: "7px 12px",
                          fontSize: "12.5px",
                          cursor: "pointer",
                          whiteSpace: "nowrap",
                        }}>
                        Remove
                      </button>
                    }
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Next Visited Date, Time, Remark, Image/Pdf & Submit + Saved Row */}
        <div
          style={{
            backgroundColor: "#ffffff",
            border: "1px solid #e2e8f0",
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
                  backgroundColor: "#f1f5f9",
                  borderBottom: "1px solid #e2e8f0",
                  textAlign: "left",
                }}>
                <th
                  style={{
                    padding: "10px 12px",
                    fontWeight: 700,
                    borderRight: "1px solid #e2e8f0",
                  }}>
                  Next Visited Date
                </th>
                <th
                  style={{
                    padding: "10px 12px",
                    fontWeight: 700,
                    borderRight: "1px solid #e2e8f0",
                  }}>
                  Next Visited Time
                </th>
                <th
                  style={{
                    padding: "10px 12px",
                    fontWeight: 700,
                    borderRight: "1px solid #e2e8f0",
                  }}>
                  Remark
                </th>
                <th
                  style={{
                    padding: "10px 12px",
                    fontWeight: 700,
                    borderRight: "1px solid #e2e8f0",
                  }}>
                  Image/Pdf
                </th>
                <th style={{ padding: "10px 12px", width: "110px" }} />
              </tr>
            </thead>
            <tbody>
              {/* Input Row */}
              <tr style={{ borderBottom: "1px solid #e2e8f0" }}>
                <td
                  style={{
                    padding: "10px 12px",
                    borderRight: "1px solid #e2e8f0",
                  }}>
                  <input
                    type="date"
                    min={tomorrowYmd}
                    value={nextVisitedDate}
                    onChange={(e) => setNextVisitedDate(e.target.value)}
                    style={{
                      width: "100%",
                      padding: "7px 10px",
                      border: "1px solid #cbd5e1",
                      fontSize: "13px",
                      boxSizing: "border-box",
                    }}
                  />
                </td>
                <td
                  style={{
                    padding: "10px 12px",
                    borderRight: "1px solid #e2e8f0",
                  }}>
                  <select
                    value={nextVisitedTime}
                    onChange={(e) => setNextVisitedTime(e.target.value)}
                    style={{
                      width: "100%",
                      padding: "7px 10px",
                      border: "1px solid #cbd5e1",
                      backgroundColor: "#ffffff",
                      fontSize: "13px",
                      boxSizing: "border-box",
                    }}>
                    <option value="">Select Time</option>
                    {slots.map((slot) => (
                      <option key={slot.id} value={slot.label}>
                        {slot.label}
                      </option>
                    ))}
                  </select>
                </td>
                <td
                  style={{
                    padding: "10px 12px",
                    borderRight: "1px solid #e2e8f0",
                  }}>
                  <input
                    type="text"
                    placeholder="Remark"
                    value={remark}
                    onChange={(e) => setRemark(e.target.value)}
                    style={{
                      width: "100%",
                      padding: "7px 10px",
                      border: "1px solid #cbd5e1",
                      fontSize: "13px",
                      boxSizing: "border-box",
                    }}
                  />
                </td>
                <td
                  style={{
                    padding: "10px 12px",
                    borderRight: "1px solid #e2e8f0",
                  }}>
                  <input
                    ref={fileInputRef}
                    type="file"
                    multiple
                    accept="image/*,.pdf"
                    onChange={(e) =>
                      setSelectedFiles(
                        e.target.files ? Array.from(e.target.files) : [],
                      )
                    }
                    style={{ fontSize: "12.5px", maxWidth: "210px" }}
                  />
                </td>
                <td style={{ padding: "10px 12px" }}>
                  <button
                    type="submit"
                    disabled={saving}
                    style={{
                      backgroundColor: "#2b8cbe",
                      color: "#ffffff",
                      border: "none",
                      borderRadius: "3px",
                      padding: "7px 14px",
                      fontSize: "12.5px",
                      cursor: saving ? "not-allowed" : "pointer",
                      opacity: saving ? 0.7 : 1,
                      whiteSpace: "nowrap",
                    }}>
                    {saving ? "Saving..." : "⊕ Submit"}
                  </button>
                </td>
              </tr>

              {/* Existing Submitted Next Visit Row (with Red Delete Button) */}
              {savedNextVisit && (
                <tr style={{ backgroundColor: "#fafafa" }}>
                  <td
                    style={{
                      padding: "12px",
                      borderRight: "1px solid #e2e8f0",
                      verticalAlign: "top",
                    }}>
                    {savedNextVisit.date || "—"}
                  </td>
                  <td
                    style={{
                      padding: "12px",
                      borderRight: "1px solid #e2e8f0",
                      verticalAlign: "top",
                    }}>
                    {savedNextVisit.time || "—"}
                  </td>
                  <td
                    style={{
                      padding: "12px",
                      borderRight: "1px solid #e2e8f0",
                      verticalAlign: "top",
                    }}>
                    {savedNextVisit.remark || "—"}
                  </td>
                  <td
                    style={{
                      padding: "12px",
                      borderRight: "1px solid #e2e8f0",
                      verticalAlign: "top",
                    }}>
                    {savedNextVisit.files.length > 0 ?
                      <div
                        style={{
                          display: "flex",
                          flexWrap: "wrap",
                          gap: "8px",
                        }}>
                        {savedNextVisit.files.map((filePath, idx) => {
                          const url = resolveAssetUrl(filePath) || filePath;
                          const isPdf = /\.pdf$/i.test(filePath);
                          return isPdf ?
                              <a
                                key={idx}
                                href={url}
                                target="_blank"
                                rel="noreferrer"
                                style={{
                                  color: "#2b8cbe",
                                  textDecoration: "underline",
                                  fontSize: "12.5px",
                                }}>
                                View PDF {idx + 1}
                              </a>
                            : <a
                                key={idx}
                                href={url}
                                target="_blank"
                                rel="noreferrer">
                                <img
                                  src={url}
                                  alt={`Prescription ${idx + 1}`}
                                  style={{
                                    width: "56px",
                                    height: "56px",
                                    objectFit: "cover",
                                    borderRadius: "4px",
                                    border: "1px solid #cbd5e1",
                                  }}
                                />
                              </a>;
                        })}
                      </div>
                    : "—"}
                  </td>
                  <td style={{ padding: "12px", verticalAlign: "top" }}>
                    <button
                      type="button"
                      disabled={deleting}
                      title="Delete Next Visit"
                      onClick={handleDeleteSavedNextVisit}
                      style={{
                        backgroundColor: "#dc2626",
                        color: "#ffffff",
                        border: "none",
                        borderRadius: "4px",
                        padding: "7px 10px",
                        cursor: deleting ? "not-allowed" : "pointer",
                        opacity: deleting ? 0.6 : 1,
                        display: "inline-flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}>
                      <Trash2 className="size-4" />
                    </button>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </form>

      {/* Error Alert Modal (matching screenshot) */}
      {alertModal && (
        <div
          onClick={() => setAlertModal(null)}
          style={{
            position: "fixed",
            inset: 0,
            backgroundColor: "rgba(0, 0, 0, 0.45)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 60,
            padding: "16px",
          }}>
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              backgroundColor: "#ffffff",
              borderRadius: "6px",
              width: "100%",
              maxWidth: "420px",
              padding: "28px 24px 22px",
              textAlign: "center",
              boxShadow: "0 12px 32px rgba(0,0,0,0.22)",
            }}>
            <h3
              style={{
                margin: "0 0 12px 0",
                fontSize: "24px",
                fontWeight: 600,
                color: "#334155",
              }}>
              {alertModal.title}
            </h3>
            <p
              style={{
                margin: "0 0 22px 0",
                fontSize: "15px",
                color: "#64748b",
                lineHeight: 1.5,
              }}>
              {alertModal.message}
            </p>
            <button
              type="button"
              onClick={() => setAlertModal(null)}
              style={{
                backgroundColor: "#1d6fa5",
                color: "#ffffff",
                border: "none",
                borderRadius: "4px",
                padding: "8px 22px",
                fontSize: "14px",
                fontWeight: 500,
                cursor: "pointer",
              }}>
              OK
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default AddPrescriptionView;

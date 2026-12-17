import React, { useCallback, useEffect, useState } from "react";
import { AddFaqPage, type FaqRecord } from "./AddFaqPage";

interface FaqListPageProps {
  apiUrl?: string; // default "/api/admin/faqs"
  authToken?: string;
}

export const FaqListPage: React.FC<FaqListPageProps> = ({
  apiUrl = "/api/admin/faqs",
  authToken,
}) => {
  const [faqs, setFaqs] = useState<FaqRecord[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>("");
  const [viewMode, setViewMode] = useState<"list" | "form">("list");
  const [editingFaq, setEditingFaq] = useState<FaqRecord | null>(null);

  const fetchFaqs = useCallback(async () => {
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
      const rawList = Array.isArray(json) ? json : json.data || json.faqs || [];

      if (Array.isArray(rawList)) {
        const mapped: FaqRecord[] = rawList.map(
          (row: Record<string, unknown>, idx: number) => ({
            id: String(row.id ?? row._id ?? idx + 1),
            sNo: typeof row.sNo === "number" ? row.sNo : idx + 1,
            question: String(row.question ?? row.questions ?? ""),
            answer: String(row.answer ?? row.answers ?? ""),
          }),
        );
        setFaqs(mapped);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load FAQs");
    } finally {
      setLoading(false);
    }
  }, [apiUrl, authToken]);

  useEffect(() => {
    fetchFaqs();
  }, [fetchFaqs]);

  const handleDelete = async (faq: FaqRecord) => {
    try {
      const headers: HeadersInit = {
        "Content-Type": "application/json",
      };
      if (authToken) {
        headers.Authorization = `Bearer ${authToken}`;
      }

      const res = await fetch(`${apiUrl}/${faq.id}`, {
        method: "DELETE",
        headers,
      });

      if (!res.ok) {
        throw new Error(`Delete failed (HTTP ${res.status})`);
      }

      setFaqs((prev) => prev.filter((item) => item.id !== faq.id));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete FAQ");
    }
  };

  if (viewMode === "form") {
    return (
      <AddFaqPage
        apiUrl={apiUrl}
        authToken={authToken}
        initialData={editingFaq}
        onCancel={() => {
          setEditingFaq(null);
          setViewMode("list");
        }}
        onSuccess={async () => {
          setEditingFaq(null);
          setViewMode("list");
          await fetchFaqs();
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
        All Faqs
      </h2> */}

      <div style={{ marginBottom: "14px" }}>
        <button
          type="button"
          onClick={() => {
            setEditingFaq(null);
            setViewMode("form");
          }}
          style={{
            backgroundColor: "#2b8cbe",
            color: "#ffffff",
            border: "none",
            borderRadius: "3px",
            padding: "7px 12px",
            fontSize: "13px",
            cursor: "pointer",
          }}>
          Add Faq
        </button>
      </div>

      {loading && (
        <div style={{ padding: "8px 0", fontSize: "13px", color: "#4b5563" }}>
          Loading FAQs...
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
                borderBottom: "1px solid #cbd5e1",
                textAlign: "left",
                backgroundColor: "#ffffff",
              }}>
              <th
                style={{
                  padding: "10px 12px",
                  fontWeight: 700,
                  borderRight: "1px solid #e2e8f0",
                  width: "65px",
                }}>
                S No.
              </th>
              <th
                style={{
                  padding: "10px 12px",
                  fontWeight: 700,
                  borderRight: "1px solid #e2e8f0",
                  width: "30%",
                }}>
                Questions
              </th>
              <th
                style={{
                  padding: "10px 12px",
                  fontWeight: 700,
                  borderRight: "1px solid #e2e8f0",
                }}>
                Answers
              </th>
              <th
                style={{
                  padding: "10px 12px",
                  fontWeight: 700,
                  width: "75px",
                }}>
                Action
              </th>
            </tr>
          </thead>
          <tbody>
            {faqs.length === 0 ?
              <tr>
                <td
                  colSpan={4}
                  style={{
                    padding: "20px",
                    textAlign: "center",
                    color: "#6b7280",
                  }}>
                  No FAQs found.
                </td>
              </tr>
            : faqs.map((faq, idx) => (
                <tr
                  key={faq.id}
                  style={{
                    backgroundColor: idx % 2 === 0 ? "#f8fafc" : "#ffffff",
                    borderBottom: "1px solid #e2e8f0",
                    verticalAlign: "top",
                  }}>
                  <td
                    style={{
                      padding: "11px 12px",
                      borderRight: "1px solid #e2e8f0",
                    }}>
                    {idx + 1}
                  </td>
                  <td
                    style={{
                      padding: "11px 12px",
                      borderRight: "1px solid #e2e8f0",
                    }}>
                    {faq.question}
                  </td>
                  <td
                    style={{
                      padding: "11px 12px",
                      borderRight: "1px solid #e2e8f0",
                    }}>
                    {faq.answer}
                  </td>
                  <td style={{ padding: "11px 12px" }}>
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "10px",
                      }}>
                      <button
                        type="button"
                        title="Edit FAQ"
                        onClick={() => {
                          setEditingFaq(faq);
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
                        title="Delete FAQ"
                        onClick={() => handleDelete(faq)}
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

export default FaqListPage;

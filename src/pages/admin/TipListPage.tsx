import React, { useCallback, useEffect, useMemo, useState } from "react";
import { resolveAssetUrl } from "../../lib/api";
import { AddTipPage, type TipRecord } from "./AddTipPage";

interface TipListPageProps {
  apiUrl?: string; // default "/api/admin/tips"
  authToken?: string;
}

type SortField = "sNo" | "title" | "created";

export const TipListPage: React.FC<TipListPageProps> = ({
  apiUrl = "/api/admin/tips",
  authToken,
}) => {
  const [tips, setTips] = useState<TipRecord[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>("");
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [sortField, setSortField] = useState<SortField>("sNo");
  const [sortAsc, setSortAsc] = useState<boolean>(true);
  const [viewMode, setViewMode] = useState<"list" | "form">("list");
  const [editingTip, setEditingTip] = useState<TipRecord | null>(null);

  const fetchTips = useCallback(async () => {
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
      const rawList = Array.isArray(json) ? json : json.data || json.tips || [];

      if (Array.isArray(rawList)) {
        const mapped: TipRecord[] = rawList.map(
          (item: Record<string, unknown>, idx: number) => ({
            id: String(item.id ?? item._id ?? idx + 1),
            sNo: typeof item.sNo === "number" ? item.sNo : idx + 1,
            title: String(item.title ?? ""),
            imageUrl: String(item.imageUrl ?? item.image ?? ""),
            created: String(item.created ?? item.createdAt ?? ""),
          }),
        );
        setTips(mapped);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load tips");
    } finally {
      setLoading(false);
    }
  }, [apiUrl, authToken]);

  useEffect(() => {
    fetchTips();
  }, [fetchTips]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortAsc((prev) => !prev);
    } else {
      setSortField(field);
      setSortAsc(true);
    }
  };

  const handleDelete = async (tip: TipRecord) => {
    try {
      const headers: HeadersInit = {
        "Content-Type": "application/json",
      };
      if (authToken) {
        headers.Authorization = `Bearer ${authToken}`;
      }

      const res = await fetch(`${apiUrl}/${tip.id}`, {
        method: "DELETE",
        headers,
      });

      if (!res.ok) {
        throw new Error(`Delete failed (HTTP ${res.status})`);
      }

      setTips((prev) => prev.filter((item) => item.id !== tip.id));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete tip");
    }
  };

  const processedTips = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    const filtered = tips.filter((item, idx) => {
      if (!q) return true;
      const serial = String(item.sNo ?? idx + 1);
      return (
        serial.includes(q) ||
        item.title.toLowerCase().includes(q) ||
        (item.created || "").toLowerCase().includes(q)
      );
    });

    return [...filtered].sort((a, b) => {
      let cmp = 0;
      if (sortField === "sNo") {
        cmp = (a.sNo || 0) - (b.sNo || 0);
      } else if (sortField === "title") {
        cmp = a.title.localeCompare(b.title);
      } else {
        cmp = (a.created || "").localeCompare(b.created || "");
      }
      return sortAsc ? cmp : -cmp;
    });
  }, [tips, searchTerm, sortField, sortAsc]);

  if (viewMode === "form") {
    return (
      <AddTipPage
        apiUrl={apiUrl}
        authToken={authToken}
        initialData={editingTip}
        onCancel={() => {
          setEditingTip(null);
          setViewMode("list");
        }}
        onSuccess={async () => {
          setEditingTip(null);
          setViewMode("list");
          await fetchTips();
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
        Tips List
      </h2> */}

      <div style={{ marginBottom: "14px" }}>
        <button
          type="button"
          onClick={() => {
            setEditingTip(null);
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
          Add Tip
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
          <label htmlFor="tip-search">Search:</label>
          <input
            id="tip-search"
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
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
          <div style={{ padding: "8px 0", fontSize: "13px", color: "#4b5563" }}>
            Loading tips...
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
                  onClick={() => handleSort("sNo")}
                  style={{
                    padding: "10px 12px",
                    fontWeight: 700,
                    borderRight: "1px solid #e2e8f0",
                    cursor: "pointer",
                    width: "80px",
                  }}>
                  S no. ⇅
                </th>
                <th
                  style={{
                    padding: "10px 12px",
                    fontWeight: 700,
                    borderRight: "1px solid #e2e8f0",
                    width: "150px",
                  }}>
                  Image ⇅
                </th>
                <th
                  onClick={() => handleSort("title")}
                  style={{
                    padding: "10px 12px",
                    fontWeight: 700,
                    borderRight: "1px solid #e2e8f0",
                    cursor: "pointer",
                  }}>
                  Title ⇅
                </th>
                <th
                  onClick={() => handleSort("created")}
                  style={{
                    padding: "10px 12px",
                    fontWeight: 700,
                    borderRight: "1px solid #e2e8f0",
                    cursor: "pointer",
                    width: "24%",
                  }}>
                  created ⇅
                </th>
                <th
                  style={{
                    padding: "10px 12px",
                    fontWeight: 700,
                    width: "16%",
                  }}>
                  Action ⇅
                </th>
              </tr>
            </thead>
            <tbody>
              {processedTips.length === 0 ?
                <tr>
                  <td
                    colSpan={5}
                    style={{
                      padding: "18px",
                      textAlign: "center",
                      color: "#6b7280",
                      borderBottom: "1px solid #e2e8f0",
                    }}>
                    No tips found.
                  </td>
                </tr>
              : processedTips.map((tip, idx) => (
                  <tr
                    key={tip.id}
                    style={{
                      backgroundColor: idx % 2 === 0 ? "#f8fafc" : "#ffffff",
                      borderBottom: "1px solid #e2e8f0",
                    }}>
                    <td
                      style={{
                        padding: "12px",
                        borderRight: "1px solid #e2e8f0",
                        verticalAlign: "top",
                      }}>
                      {idx + 1}
                    </td>
                    <td
                      style={{
                        padding: "12px",
                        borderRight: "1px solid #e2e8f0",
                      }}>
                      {tip.imageUrl ?
                        <img
                          src={resolveAssetUrl(tip.imageUrl) || tip.imageUrl}
                          alt={tip.title}
                          onError={(e) => {
                            (e.currentTarget as HTMLImageElement).src =
                              "https://placehold.co/92x62/e2e8f0/475569?text=No+Img";
                          }}
                          style={{
                            width: "92px",
                            height: "62px",
                            objectFit: "cover",
                            borderRadius: "2px",
                            display: "block",
                          }}
                        />
                      : ""}
                    </td>
                    <td
                      style={{
                        padding: "12px",
                        borderRight: "1px solid #e2e8f0",
                        verticalAlign: "top",
                      }}>
                      {tip.title}
                    </td>
                    <td
                      style={{
                        padding: "12px",
                        borderRight: "1px solid #e2e8f0",
                        verticalAlign: "top",
                      }}>
                      {tip.created || ""}
                    </td>
                    <td
                      style={{
                        padding: "12px",
                        verticalAlign: "top",
                      }}>
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "12px",
                        }}>
                        <button
                          type="button"
                          title="Edit Tip"
                          onClick={() => {
                            setEditingTip(tip);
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
                          title="Delete Tip"
                          onClick={() => handleDelete(tip)}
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
    </div>
  );
};

export default TipListPage;

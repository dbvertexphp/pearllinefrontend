import React, { useCallback, useEffect, useState } from "react";
import { resolveAssetUrl } from "../../lib/api";
import {
  AddImagesDescriptionPage,
  type ImageGuideRecord,
} from "./AddImagesDescriptionPage";

interface ImageListPageProps {
  apiUrl?: string; // default "/api/admin/image-guides"
  authToken?: string;
}

export const ImageListPage: React.FC<ImageListPageProps> = ({
  apiUrl = "/api/admin/image-guides",
  authToken,
}) => {
  const [items, setItems] = useState<ImageGuideRecord[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>("");
  const [viewMode, setViewMode] = useState<"list" | "form">("list");
  const [editingItem, setEditingItem] = useState<ImageGuideRecord | null>(null);

  const fetchItems = useCallback(async () => {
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
        Array.isArray(json) ? json : json.data || json.items || [];

      if (Array.isArray(rawList)) {
        const mapped: ImageGuideRecord[] = rawList.map(
          (row: Record<string, unknown>, idx: number) => ({
            id: String(row.id ?? row._id ?? idx + 1),
            sNo: typeof row.sNo === "number" ? row.sNo : idx + 1,
            title: String(row.title ?? ""),
            description: String(row.description ?? ""),
            images:
              Array.isArray(row.images) ?
                row.images.map(String).slice(0, 3)
              : [],
          }),
        );
        setItems(mapped);
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load image list",
      );
    } finally {
      setLoading(false);
    }
  }, [apiUrl, authToken]);

  useEffect(() => {
    fetchItems();
  }, [fetchItems]);

  const handleDelete = async (item: ImageGuideRecord) => {
    try {
      const headers: HeadersInit = {
        "Content-Type": "application/json",
      };
      if (authToken) {
        headers.Authorization = `Bearer ${authToken}`;
      }

      const res = await fetch(`${apiUrl}/${item.id}`, {
        method: "DELETE",
        headers,
      });

      if (!res.ok) {
        throw new Error(`Delete failed (HTTP ${res.status})`);
      }

      setItems((prev) => prev.filter((row) => row.id !== item.id));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete item");
    }
  };

  if (viewMode === "form") {
    return (
      <AddImagesDescriptionPage
        apiUrl={apiUrl}
        authToken={authToken}
        initialData={editingItem}
        onCancel={() => {
          setEditingItem(null);
          setViewMode("list");
        }}
        onSuccess={async () => {
          setEditingItem(null);
          setViewMode("list");
          await fetchItems();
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
      <h2
        style={{
          margin: "0 0 12px 0",
          fontSize: "24px",
          fontWeight: 500,
          color: "#1f2937",
        }}>
        Service List
      </h2>

      <div style={{ marginBottom: "14px" }}>
        <button
          type="button"
          onClick={() => {
            setEditingItem(null);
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
          Add Image
        </button>
      </div>

      {loading && (
        <div style={{ padding: "8px 0", fontSize: "13px", color: "#4b5563" }}>
          Loading images...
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
                  padding: "12px",
                  fontWeight: 700,
                  borderRight: "1px solid #e2e8f0",
                  width: "65px",
                }}>
                S No.
              </th>
              <th
                style={{
                  padding: "12px",
                  fontWeight: 700,
                  borderRight: "1px solid #e2e8f0",
                  width: "135px",
                }}>
                Image
              </th>
              <th
                style={{
                  padding: "12px",
                  fontWeight: 700,
                  borderRight: "1px solid #e2e8f0",
                  width: "16%",
                }}>
                Title
              </th>
              <th
                style={{
                  padding: "12px",
                  fontWeight: 700,
                  borderRight: "1px solid #e2e8f0",
                }}>
                Description
              </th>
              <th
                style={{
                  padding: "12px",
                  fontWeight: 700,
                  width: "85px",
                }}>
                Action
              </th>
            </tr>
          </thead>
          <tbody>
            {items.length === 0 ?
              <tr>
                <td
                  colSpan={5}
                  style={{
                    padding: "20px",
                    textAlign: "center",
                    color: "#6b7280",
                  }}>
                  No images found.
                </td>
              </tr>
            : items.map((item, idx) => (
                <tr
                  key={item.id}
                  style={{
                    backgroundColor: idx % 2 === 0 ? "#f8fafc" : "#ffffff",
                    borderBottom: "1px solid #e2e8f0",
                    verticalAlign: "top",
                  }}>
                  <td
                    style={{
                      padding: "12px",
                      borderRight: "1px solid #e2e8f0",
                    }}>
                    {idx + 1}
                  </td>
                  <td
                    style={{
                      padding: "12px",
                      borderRight: "1px solid #e2e8f0",
                    }}>
                    <div
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: "8px",
                      }}>
                      {(item.images || []).slice(0, 3).map((imgSrc, imgIdx) => (
                        <img
                          key={`${item.id}-img-${imgIdx}`}
                          src={resolveAssetUrl(imgSrc) || imgSrc}
                          alt={`${item.title} ${imgIdx + 1}`}
                          onError={(e) => {
                            (e.currentTarget as HTMLImageElement).src =
                              "https://placehold.co/96x64/e2e8f0/475569?text=No+Img";
                          }}
                          style={{
                            width: "96px",
                            height: "64px",
                            objectFit: "cover",
                            borderRadius: "2px",
                            display: "block",
                          }}
                        />
                      ))}
                    </div>
                  </td>
                  <td
                    style={{
                      padding: "12px",
                      borderRight: "1px solid #e2e8f0",
                    }}>
                    {item.title}
                  </td>
                  <td
                    style={{
                      padding: "12px",
                      borderRight: "1px solid #e2e8f0",
                      lineHeight: 1.55,
                    }}>
                    {/<[a-z][\s\S]*>/i.test(item.description) ?
                      <div
                        dangerouslySetInnerHTML={{
                          __html: item.description,
                        }}
                      />
                    : <div style={{ whiteSpace: "pre-line" }}>
                        {item.description}
                      </div>
                    }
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
                        title="Edit"
                        onClick={() => {
                          setEditingItem(item);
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
                        title="Delete"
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
              ))
            }
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ImageListPage;

import React, { useCallback, useEffect, useState } from "react";
import { resolveAssetUrl } from "../../lib/api";
import { AddGalleryImagePage, type GalleryRecord } from "./AddGalleryImagePage";

interface GalleryListPageProps {
  apiUrl?: string; // default "/api/admin/gallery"
  authToken?: string;
}

export const GalleryListPage: React.FC<GalleryListPageProps> = ({
  apiUrl = "/api/admin/gallery",
  authToken,
}) => {
  const [items, setItems] = useState<GalleryRecord[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>("");
  const [viewMode, setViewMode] = useState<"list" | "form">("list");
  const [editingItem, setEditingItem] = useState<GalleryRecord | null>(null);

  const fetchGallery = useCallback(async () => {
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
        Array.isArray(json) ? json : json.data || json.gallery || [];

      if (Array.isArray(rawList)) {
        const mapped: GalleryRecord[] = rawList.map(
          (row: Record<string, unknown>, idx: number) => ({
            id: String(row.id ?? row._id ?? idx + 1),
            sNo: typeof row.sNo === "number" ? row.sNo : idx + 1,
            title: String(row.title ?? row.name ?? ""),
            imageUrl: String(row.imageUrl ?? row.image ?? ""),
          }),
        );
        setItems(mapped);
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load gallery images",
      );
    } finally {
      setLoading(false);
    }
  }, [apiUrl, authToken]);

  useEffect(() => {
    fetchGallery();
  }, [fetchGallery]);

  const handleDelete = async (item: GalleryRecord) => {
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
      setError(
        err instanceof Error ? err.message : "Failed to delete gallery image",
      );
    }
  };

  if (viewMode === "form") {
    return (
      <AddGalleryImagePage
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
          await fetchGallery();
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
        Gallery List
      </h2> */}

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
          Loading gallery...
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
                  width: "80px",
                }}>
                S No.
              </th>
              <th
                style={{
                  padding: "12px 14px",
                  fontWeight: 700,
                  width: "30%",
                }}>
                Title
              </th>
              <th
                style={{
                  padding: "12px 14px",
                  fontWeight: 700,
                  width: "36%",
                }}>
                Image
              </th>
              <th style={{ padding: "12px 14px", fontWeight: 700 }}>Action</th>
            </tr>
          </thead>
          <tbody>
            {items.length === 0 ?
              <tr>
                <td
                  colSpan={4}
                  style={{
                    padding: "20px",
                    textAlign: "center",
                    color: "#6b7280",
                  }}>
                  No gallery images found.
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
                  <td style={{ padding: "12px 14px" }}>{idx + 1}</td>
                  <td style={{ padding: "12px 14px" }}>{item.title}</td>
                  <td style={{ padding: "12px 14px" }}>
                    {item.imageUrl ?
                      <img
                        src={resolveAssetUrl(item.imageUrl) || item.imageUrl}
                        alt={item.title}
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
                    : ""}
                  </td>
                  <td style={{ padding: "12px 14px" }}>
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "12px",
                      }}>
                      <button
                        type="button"
                        title="Edit Gallery Image"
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
                        title="Delete Gallery Image"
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

export default GalleryListPage;

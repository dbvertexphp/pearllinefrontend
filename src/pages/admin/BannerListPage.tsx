import React, { useCallback, useEffect, useMemo, useState } from "react";
import { resolveAssetUrl } from "../../lib/api";
import { AddBannerPage, type BannerRecord } from "./AddBannerPage";

interface BannerListPageProps {
  apiUrl?: string; // default "/api/admin/banners"
  authToken?: string;
}

const DEFAULT_BANNERS: BannerRecord[] = [
  {
    id: "b-1",
    sNo: 1,
    title: "Full Mouth Rehabilitation",
    imageUrl: "https://placehold.co/96x64/0284c7/ffffff?text=Banner+1",
    created: "12 Oct 2023",
  },
  {
    id: "b-2",
    sNo: 2,
    title: "Dark chocolate",
    imageUrl: "https://placehold.co/96x64/78350f/ffffff?text=Banner+2",
    created: "12 May 2025",
  },
  {
    id: "b-3",
    sNo: 3,
    title: "Pre Bridal SmileMakeover",
    imageUrl: "https://placehold.co/96x64/be185d/ffffff?text=Banner+3",
    created: "12 May 2025",
  },
  {
    id: "b-4",
    sNo: 4,
    title: "Bad Breathe",
    imageUrl: "https://placehold.co/96x64/0d9488/ffffff?text=Banner+4",
    created: "12 May 2025",
  },
  {
    id: "b-5",
    sNo: 5,
    title: "Single Sitting RCT",
    imageUrl: "https://placehold.co/96x64/4f46e5/ffffff?text=Banner+5",
    created: "12 May 2025",
  },
];

type SortField = "sNo" | "title" | "created";

export const BannerListPage: React.FC<BannerListPageProps> = ({
  apiUrl = "/api/admin/banners",
  authToken,
}) => {
  const [banners, setBanners] = useState<BannerRecord[]>(DEFAULT_BANNERS);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>("");
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [sortField, setSortField] = useState<SortField>("sNo");
  const [sortAsc, setSortAsc] = useState<boolean>(true);
  const [viewMode, setViewMode] = useState<"list" | "form">("list");
  const [editingBanner, setEditingBanner] = useState<BannerRecord | null>(null);

  const fetchBanners = useCallback(async () => {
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
        Array.isArray(json) ? json : json.data || json.banners || [];

      if (Array.isArray(rawList)) {
        const mapped: BannerRecord[] = rawList.map(
          (item: Record<string, unknown>, idx: number) => ({
            id: String(item.id ?? item._id ?? idx + 1),
            sNo: typeof item.sNo === "number" ? item.sNo : idx + 1,
            title: String(item.title ?? ""),
            imageUrl: String(item.imageUrl ?? item.image ?? ""),
            created: String(item.created ?? item.createdAt ?? ""),
          }),
        );
        setBanners(mapped);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load banners");
    } finally {
      setLoading(false);
    }
  }, [apiUrl, authToken]);

  useEffect(() => {
    fetchBanners();
  }, [fetchBanners]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortAsc((prev) => !prev);
    } else {
      setSortField(field);
      setSortAsc(true);
    }
  };

  const handleDelete = async (banner: BannerRecord) => {
    try {
      const headers: HeadersInit = {
        "Content-Type": "application/json",
      };
      if (authToken) {
        headers.Authorization = `Bearer ${authToken}`;
      }

      const res = await fetch(`${apiUrl}/${banner.id}`, {
        method: "DELETE",
        headers,
      });

      if (!res.ok) {
        throw new Error(`Delete failed (HTTP ${res.status})`);
      }

      setBanners((prev) => prev.filter((item) => item.id !== banner.id));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete banner");
    }
  };

  const processedBanners = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    const filtered = banners.filter((item, idx) => {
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
  }, [banners, searchTerm, sortField, sortAsc]);

  if (viewMode === "form") {
    return (
      <AddBannerPage
        apiUrl={apiUrl}
        authToken={authToken}
        initialData={editingBanner}
        onCancel={() => {
          setEditingBanner(null);
          setViewMode("list");
        }}
        onSuccess={async () => {
          setEditingBanner(null);
          setViewMode("list");
          await fetchBanners();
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
        Banner List
      </h2> */}

      <div style={{ marginBottom: "14px" }}>
        <button
          type="button"
          onClick={() => {
            setEditingBanner(null);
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
          Add Banner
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
          <label htmlFor="banner-search">Search:</label>
          <input
            id="banner-search"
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
            Loading banners...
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
              {processedBanners.length === 0 ?
                <tr>
                  <td
                    colSpan={5}
                    style={{
                      padding: "18px",
                      textAlign: "center",
                      color: "#6b7280",
                      borderBottom: "1px solid #e2e8f0",
                    }}>
                    No banners found.
                  </td>
                </tr>
              : processedBanners.map((banner, idx) => (
                  <tr
                    key={banner.id}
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
                      {banner.imageUrl ?
                        <img
                          src={resolveAssetUrl(banner.imageUrl) || banner.imageUrl}
                          alt={banner.title}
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
                      {banner.title}
                    </td>
                    <td
                      style={{
                        padding: "12px",
                        borderRight: "1px solid #e2e8f0",
                        verticalAlign: "top",
                      }}>
                      {banner.created || ""}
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
                          title="Edit Banner"
                          onClick={() => {
                            setEditingBanner(banner);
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
                          title="Delete Banner"
                          onClick={() => handleDelete(banner)}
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

export default BannerListPage;

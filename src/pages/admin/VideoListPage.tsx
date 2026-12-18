import React, { useCallback, useEffect, useMemo, useState } from "react";
import { resolveAssetUrl } from "../../lib/api";
import { AddVideoPage, type VideoRecord } from "./AddVideoPage";

interface VideoListPageProps {
  apiUrl?: string; // default "/api/admin/videos"
  authToken?: string;
}

type SortField = "sNo" | "title" | "videoLink";

export const VideoListPage: React.FC<VideoListPageProps> = ({
  apiUrl = "/api/admin/videos",
  authToken,
}) => {
  const [videos, setVideos] = useState<VideoRecord[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>("");
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [pageSize] = useState<number>(10);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [sortField, setSortField] = useState<SortField>("sNo");
  const [sortAsc, setSortAsc] = useState<boolean>(true);
  const [viewMode, setViewMode] = useState<"list" | "form">("list");
  const [editingVideo, setEditingVideo] = useState<VideoRecord | null>(null);

  const fetchVideos = useCallback(async () => {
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
        Array.isArray(json) ? json : json.data || json.videos || [];

      if (Array.isArray(rawList)) {
        const mapped: VideoRecord[] = rawList.map(
          (item: Record<string, unknown>, idx: number) => ({
            id: String(item.id ?? item._id ?? idx + 1),
            sNo: typeof item.sNo === "number" ? item.sNo : idx + 1,
            title: String(item.title ?? item.name ?? ""),
            imageUrl: String(item.imageUrl ?? item.image ?? ""),
            videoLink: String(
              item.videoLink ?? item.video_link ?? item.link ?? "",
            ),
          }),
        );
        setVideos(mapped);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load videos");
    } finally {
      setLoading(false);
    }
  }, [apiUrl, authToken]);

  useEffect(() => {
    fetchVideos();
  }, [fetchVideos]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortAsc((prev) => !prev);
    } else {
      setSortField(field);
      setSortAsc(true);
    }
  };

  const handleDelete = async (video: VideoRecord) => {
    try {
      const headers: HeadersInit = {
        "Content-Type": "application/json",
      };
      if (authToken) {
        headers.Authorization = `Bearer ${authToken}`;
      }

      const res = await fetch(`${apiUrl}/${video.id}`, {
        method: "DELETE",
        headers,
      });

      if (!res.ok) {
        throw new Error(`Delete failed (HTTP ${res.status})`);
      }

      setVideos((prev) => prev.filter((item) => item.id !== video.id));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete video");
    }
  };

  const processedVideos = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    const filtered = videos.filter((item, idx) => {
      if (!q) return true;
      const serial = String(item.sNo ?? idx + 1);
      return (
        serial.includes(q) ||
        item.title.toLowerCase().includes(q) ||
        item.videoLink.toLowerCase().includes(q)
      );
    });

    return [...filtered].sort((a, b) => {
      let cmp = 0;
      if (sortField === "sNo") {
        cmp = (a.sNo || 0) - (b.sNo || 0);
      } else if (sortField === "title") {
        cmp = a.title.localeCompare(b.title);
      } else {
        cmp = a.videoLink.localeCompare(b.videoLink);
      }
      return sortAsc ? cmp : -cmp;
    });
  }, [videos, searchTerm, sortField, sortAsc]);

  const totalPages = Math.max(1, Math.ceil(processedVideos.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedRows = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return processedVideos.slice(start, start + pageSize);
  }, [processedVideos, safePage, pageSize]);

  if (viewMode === "form") {
    return (
      <AddVideoPage
        apiUrl={apiUrl}
        authToken={authToken}
        initialData={editingVideo}
        onCancel={() => {
          setEditingVideo(null);
          setViewMode("list");
        }}
        onSuccess={async () => {
          setEditingVideo(null);
          setViewMode("list");
          await fetchVideos();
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
            setEditingVideo(null);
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
          Add Video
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
          <label htmlFor="video-search">Search:</label>
          <input
            id="video-search"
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
          <div style={{ padding: "8px 0", fontSize: "13px", color: "#4b5563" }}>
            Loading videos...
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
                  onClick={() => handleSort("title")}
                  style={{
                    padding: "10px 12px",
                    fontWeight: 700,
                    borderRight: "1px solid #e2e8f0",
                    cursor: "pointer",
                    width: "24%",
                  }}>
                  Title ⇅
                </th>
                <th
                  style={{
                    padding: "10px 12px",
                    fontWeight: 700,
                    borderRight: "1px solid #e2e8f0",
                    width: "16%",
                  }}>
                  Image ⇅
                </th>
                <th
                  onClick={() => handleSort("videoLink")}
                  style={{
                    padding: "10px 12px",
                    fontWeight: 700,
                    borderRight: "1px solid #e2e8f0",
                    cursor: "pointer",
                  }}>
                  Video Link ⇅
                </th>
                <th
                  style={{
                    padding: "10px 12px",
                    fontWeight: 700,
                    width: "12%",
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
                    No videos found.
                  </td>
                </tr>
              : paginatedRows.map((video, idx) => (
                  <tr
                    key={video.id}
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
                      {(safePage - 1) * pageSize + idx + 1}
                    </td>
                    <td
                      style={{
                        padding: "12px",
                        borderRight: "1px solid #e2e8f0",
                        verticalAlign: "top",
                      }}>
                      {video.title}
                    </td>
                    <td
                      style={{
                        padding: "12px",
                        borderRight: "1px solid #e2e8f0",
                      }}>
                      {video.imageUrl ?
                        <img
                          src={resolveAssetUrl(video.imageUrl) || video.imageUrl}
                          alt={video.title}
                          onError={(e) => {
                            (e.currentTarget as HTMLImageElement).src =
                              "https://placehold.co/72x56/e2e8f0/475569?text=No+Img";
                          }}
                          style={{
                            width: "72px",
                            height: "56px",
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
                        wordBreak: "break-all",
                      }}>
                      {video.videoLink}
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
                          title="Edit Video"
                          onClick={() => {
                            setEditingVideo(video);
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
                          title="Delete Video"
                          onClick={() => handleDelete(video)}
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
            {processedVideos.length === 0 ? 0 : (safePage - 1) * pageSize + 1}{" "}
            to {Math.min(safePage * pageSize, processedVideos.length)} of{" "}
            {processedVideos.length} entries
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

export default VideoListPage;

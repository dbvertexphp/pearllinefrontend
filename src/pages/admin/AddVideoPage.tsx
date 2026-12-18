import React, { useEffect, useState } from "react";
import { resolveAssetUrl } from "../../lib/api";

export interface VideoRecord {
  id: string;
  sNo?: number;
  title: string;
  imageUrl: string;
  videoLink: string;
}

interface AddVideoPageProps {
  apiUrl?: string; // default "/api/admin/videos"
  authToken?: string;
  initialData?: VideoRecord | null;
  onSuccess?: (video: VideoRecord) => void;
  onCancel?: () => void;
}

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(new Error("Failed to read image file"));
    reader.readAsDataURL(file);
  });
}

export const AddVideoPage: React.FC<AddVideoPageProps> = ({
  apiUrl = "/api/admin/videos",
  authToken,
  initialData = null,
  onSuccess,
  onCancel,
}) => {
  const [title, setTitle] = useState<string>("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>("");
  const [videoLink, setVideoLink] = useState<string>("");
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string>("");

  useEffect(() => {
    if (initialData) {
      setTitle(initialData.title || "");
      setPreviewUrl(initialData.imageUrl || "");
      setVideoLink(initialData.videoLink || "");
      setImageFile(null);
    } else {
      setTitle("");
      setPreviewUrl("");
      setVideoLink("");
      setImageFile(null);
    }
  }, [initialData]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    setImageFile(file);
    if (file) {
      const objectUrl = URL.createObjectURL(file);
      setPreviewUrl(objectUrl);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const cleanTitle = title.trim();
    const cleanLink = videoLink.trim();

    if (!cleanTitle) {
      setError("Please enter a video title.");
      return;
    }

    if (!imageFile && !initialData?.imageUrl) {
      setError("Please choose a video image.");
      return;
    }

    if (!cleanLink) {
      setError("Please enter a video link.");
      return;
    }

    setSubmitting(true);
    try {
      const headers: HeadersInit = {};
      if (authToken) {
        headers.Authorization = `Bearer ${authToken}`;
      }

      const isEdit = Boolean(initialData?.id);
      const endpoint = isEdit ? `${apiUrl}/${initialData!.id}` : apiUrl;
      const method = isEdit ? "PUT" : "POST";

      let body: BodyInit;
      if (imageFile) {
        const formData = new FormData();
        formData.append("title", cleanTitle);
        formData.append("videoLink", cleanLink);
        formData.append("image", imageFile);
        body = formData;
      } else {
        headers["Content-Type"] = "application/json";
        body = JSON.stringify({
          title: cleanTitle,
          videoLink: cleanLink,
          imageUrl: initialData?.imageUrl || "",
        });
      }

      const res = await fetch(endpoint, {
        method,
        headers,
        body,
      });

      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.message || `Request failed (HTTP ${res.status})`);
      }

      const fallbackImage =
        imageFile ?
          await fileToDataUrl(imageFile)
        : initialData?.imageUrl || "";

      const savedVideo: VideoRecord = json.data || {
        id: initialData?.id || String(Date.now()),
        title: cleanTitle,
        imageUrl: fallbackImage,
        videoLink: cleanLink,
      };

      if (onSuccess) {
        onSuccess(savedVideo);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save video");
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
        {initialData ? "Edit Video" : "Add Video"}
      </h2>

      <form
        onSubmit={handleSubmit}
        style={{
          maxWidth: "440px",
          marginLeft: "36%",
          display: "flex",
          flexDirection: "column",
          gap: "16px",
        }}>
        <div>
          <label
            htmlFor="video-name"
            style={{
              display: "block",
              marginBottom: "6px",
              fontSize: "13px",
              fontWeight: 600,
              color: "#1f2937",
            }}>
            Name :
          </label>
          <input
            id="video-name"
            type="text"
            placeholder="Video Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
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
            htmlFor="video-image"
            style={{
              display: "block",
              marginBottom: "6px",
              fontSize: "13px",
              fontWeight: 600,
              color: "#1f2937",
            }}>
            Video Image (Add image of Width 1125px and Height:500px):
          </label>
          <div
            style={{
              width: "100%",
              padding: "6px 10px",
              border: "1px solid #cbd5e1",
              borderRadius: "3px",
              backgroundColor: "#ffffff",
              boxSizing: "border-box",
            }}>
            <input
              id="video-image"
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              style={{
                fontSize: "13px",
                color: "#374151",
              }}
            />
          </div>
          {previewUrl && (
            <div style={{ marginTop: "10px" }}>
              <img
                src={resolveAssetUrl(previewUrl) || previewUrl}
                alt={title || "Video preview"}
                style={{
                  width: "96px",
                  height: "64px",
                  objectFit: "cover",
                  borderRadius: "2px",
                  border: "1px solid #e2e8f0",
                }}
              />
            </div>
          )}
        </div>

        <div>
          <label
            htmlFor="video-link"
            style={{
              display: "block",
              marginBottom: "6px",
              fontSize: "13px",
              fontWeight: 600,
              color: "#1f2937",
            }}>
            Video link :
          </label>
          <input
            id="video-link"
            type="url"
            placeholder="Video link"
            value={videoLink}
            onChange={(e) => setVideoLink(e.target.value)}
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

export default AddVideoPage;

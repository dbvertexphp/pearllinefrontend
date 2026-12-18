import React, { useEffect, useRef, useState } from "react";
import { resolveAssetUrl } from "../../lib/api";

export interface ImageGuideRecord {
  id: string;
  sNo?: number;
  title: string;
  description: string; // HTML or plain text
  images: string[];
}

interface AddImagesDescriptionPageProps {
  apiUrl?: string; // default "/api/admin/image-guides"
  authToken?: string;
  initialData?: ImageGuideRecord | null;
  onSuccess?: (record: ImageGuideRecord) => void;
  onCancel?: () => void;
}

function filesToDataUrls(files: File[]): Promise<string[]> {
  return Promise.all(
    files.map(
      (file) =>
        new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(String(reader.result || ""));
          reader.onerror = () => reject(new Error("Failed to read image file"));
          reader.readAsDataURL(file);
        }),
    ),
  );
}

const ALLOWED_MIME = ["image/jpeg", "image/jpg", "image/png"];

export const AddImagesDescriptionPage: React.FC<
  AddImagesDescriptionPageProps
> = ({
  apiUrl = "/api/admin/image-guides",
  authToken,
  initialData = null,
  onSuccess,
  onCancel,
}) => {
  const [title, setTitle] = useState<string>("");
  const [descriptionHtml, setDescriptionHtml] = useState<string>("");
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [previewUrls, setPreviewUrls] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string>("");

  const editorRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (initialData) {
      setTitle(initialData.title || "");
      const desc = initialData.description || "";
      setDescriptionHtml(desc);
      if (editorRef.current) {
        editorRef.current.innerHTML = desc;
      }
      setPreviewUrls((initialData.images || []).slice(0, 3));
      setSelectedFiles([]);
    } else {
      setTitle("");
      setDescriptionHtml("");
      if (editorRef.current) {
        editorRef.current.innerHTML = "";
      }
      setPreviewUrls([]);
      setSelectedFiles([]);
    }
  }, [initialData]);

  const applyFormat = (command: string, value?: string) => {
    if (!editorRef.current) return;
    editorRef.current.focus();
    document.execCommand(command, false, value);
    setDescriptionHtml(editorRef.current.innerHTML);
  };

  const handleFilesChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setError("");
    const rawFiles = Array.from(e.target.files || []);
    if (rawFiles.length === 0) return;

    const invalid = rawFiles.find(
      (f) => !ALLOWED_MIME.includes(f.type.toLowerCase()),
    );
    if (invalid) {
      setError("You can select up to 3 images (JPG, JPEG, PNG only)");
      e.target.value = "";
      return;
    }

    if (rawFiles.length > 3) {
      setError("You can select up to 3 images only.");
    }

    const capped = rawFiles.slice(0, 3);
    setSelectedFiles(capped);
    setPreviewUrls(capped.map((f) => URL.createObjectURL(f)));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const cleanTitle = title.trim();
    const currentHtml =
      editorRef.current ? editorRef.current.innerHTML : descriptionHtml;
    const plainText = currentHtml.replace(/<[^>]*>/g, "").trim();

    if (!cleanTitle) {
      setError("Please enter an image title.");
      return;
    }

    if (!plainText) {
      setError("Please enter a description.");
      return;
    }

    const existingImages = initialData?.images || [];
    if (selectedFiles.length === 0 && existingImages.length === 0) {
      setError("Please select at least 1 image (up to 3).");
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
      if (selectedFiles.length > 0) {
        const formData = new FormData();
        formData.append("title", cleanTitle);
        formData.append("description", currentHtml);
        for (const file of selectedFiles.slice(0, 3)) {
          formData.append("images", file);
        }
        body = formData;
      } else {
        headers["Content-Type"] = "application/json";
        body = JSON.stringify({
          title: cleanTitle,
          description: currentHtml,
          images: existingImages.slice(0, 3),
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

      const fallbackImages =
        selectedFiles.length > 0 ?
          await filesToDataUrls(selectedFiles.slice(0, 3))
        : existingImages.slice(0, 3);

      const savedRecord: ImageGuideRecord = json.data || {
        id: initialData?.id || String(Date.now()),
        title: cleanTitle,
        description: currentHtml,
        images: fallbackImages,
      };

      if (onSuccess) {
        onSuccess(savedRecord);
      }
    } catch (err) {
      setError(
        err instanceof Error ?
          err.message
        : "Failed to save images & description",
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
        {initialData ? "Edit Images & Description" : "Add Images & Description"}
      </h2>

      <form
        onSubmit={handleSubmit}
        style={{
          maxWidth: "480px",
          marginLeft: "36%",
          display: "flex",
          flexDirection: "column",
          gap: "16px",
        }}>
        <div>
          <label
            htmlFor="guide-title"
            style={{
              display: "block",
              marginBottom: "6px",
              fontSize: "13px",
              fontWeight: 600,
              color: "#1f2937",
            }}>
            Title:
          </label>
          <input
            id="guide-title"
            type="text"
            placeholder="Image Title"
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
            htmlFor="guide-description"
            style={{
              display: "block",
              marginBottom: "6px",
              fontSize: "13px",
              fontWeight: 600,
              color: "#1f2937",
            }}>
            Description:
          </label>

          {/* Toolbar */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              padding: "6px 10px",
              border: "1px solid #cbd5e1",
              borderBottom: "none",
              borderRadius: "3px 3px 0 0",
              backgroundColor: "#f8fafc",
              fontSize: "13px",
              color: "#374151",
            }}>
            <button
              type="button"
              title="Undo"
              onClick={() => applyFormat("undo")}
              style={{
                background: "none",
                border: "none",
                cursor: "pointer",
                padding: "2px 6px",
              }}>
              ↶
            </button>
            <button
              type="button"
              title="Redo"
              onClick={() => applyFormat("redo")}
              style={{
                background: "none",
                border: "none",
                cursor: "pointer",
                padding: "2px 6px",
              }}>
              ↷
            </button>
            <select
              aria-label="Block format"
              defaultValue="P"
              onChange={(e) => applyFormat("formatBlock", e.target.value)}
              style={{
                border: "none",
                backgroundColor: "transparent",
                fontSize: "13px",
                color: "#374151",
                cursor: "pointer",
              }}>
              <option value="P">Paragraph</option>
              <option value="H3">Heading</option>
            </select>
            <button
              type="button"
              title="Bold"
              onClick={() => applyFormat("bold")}
              style={{
                background: "none",
                border: "none",
                fontWeight: 700,
                cursor: "pointer",
                padding: "2px 6px",
              }}>
              B
            </button>
            <button
              type="button"
              title="Italic"
              onClick={() => applyFormat("italic")}
              style={{
                background: "none",
                border: "none",
                fontStyle: "italic",
                cursor: "pointer",
                padding: "2px 6px",
              }}>
              I
            </button>
            <button
              type="button"
              title="Bullet List"
              onClick={() => applyFormat("insertUnorderedList")}
              style={{
                background: "none",
                border: "none",
                cursor: "pointer",
                padding: "2px 6px",
              }}>
              •≡
            </button>
          </div>

          <div
            id="guide-description"
            ref={editorRef}
            contentEditable
            suppressContentEditableWarning
            data-placeholder="Enter description here"
            onInput={(e) =>
              setDescriptionHtml((e.currentTarget as HTMLDivElement).innerHTML)
            }
            style={{
              minHeight: "96px",
              width: "100%",
              padding: "10px",
              border: "1px solid #cbd5e1",
              borderRadius: "0 0 3px 3px",
              backgroundColor: "#ffffff",
              fontSize: "13px",
              color: "#1f2937",
              boxSizing: "border-box",
              outline: "none",
            }}
          />
        </div>

        <div>
          <label
            htmlFor="guide-images"
            style={{
              display: "block",
              marginBottom: "6px",
              fontSize: "13px",
              fontWeight: 600,
              color: "#1f2937",
            }}>
            Upload Images (Recommended size Width: 1125px, Height: 500px):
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
              id="guide-images"
              type="file"
              accept=".jpg,.jpeg,.png,image/jpeg,image/png"
              multiple
              onChange={handleFilesChange}
              style={{
                fontSize: "13px",
                color: "#374151",
              }}
            />
          </div>
          <div
            style={{
              marginTop: "4px",
              fontSize: "11.5px",
              color: "#4b5563",
            }}>
            You can select up to 3 images (JPG, JPEG, PNG only)
          </div>

          {previewUrls.length > 0 && (
            <div
              style={{
                display: "flex",
                gap: "8px",
                marginTop: "10px",
                flexWrap: "wrap",
              }}>
              {previewUrls.slice(0, 3).map((src, idx) => (
                <img
                  key={`${src}-${idx}`}
                  src={resolveAssetUrl(src) || src}
                  alt={`${title || "Preview"} ${idx + 1}`}
                  style={{
                    width: "84px",
                    height: "56px",
                    objectFit: "cover",
                    borderRadius: "2px",
                    border: "1px solid #e2e8f0",
                  }}
                />
              ))}
            </div>
          )}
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
              "Update Images"
            : "Add Images"}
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

export default AddImagesDescriptionPage;

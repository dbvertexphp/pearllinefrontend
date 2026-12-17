import React, { useCallback, useEffect, useRef, useState } from "react";

interface TermsAndConditionPageProps {
  apiUrl?: string; // default "/api/admin/terms-and-conditions"
  authToken?: string;
  onHomeClick?: () => void;
}

export const TermsAndConditionPage: React.FC<TermsAndConditionPageProps> = ({
  apiUrl = "/api/admin/terms-and-conditions",
  authToken,
  onHomeClick,
}) => {
  const [content, setContent] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string>("");
  const [successMsg, setSuccessMsg] = useState<string>("");

  const editorRef = useRef<HTMLDivElement | null>(null);

  const loadTerms = useCallback(async () => {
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
      const loaded = String(json.data?.content ?? json.content ?? "");
      setContent(loaded);
      if (editorRef.current) {
        editorRef.current.innerHTML = loaded;
      }
    } catch (err) {
      setError(
        err instanceof Error ?
          err.message
        : "Failed to load terms & conditions",
      );
    } finally {
      setLoading(false);
    }
  }, [apiUrl, authToken]);

  useEffect(() => {
    loadTerms();
  }, [loadTerms]);

  const applyFormat = (command: string, value?: string) => {
    if (!editorRef.current) return;
    editorRef.current.focus();
    document.execCommand(command, false, value);
    setContent(editorRef.current.innerHTML);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccessMsg("");

    const currentHtml =
      editorRef.current ? editorRef.current.innerHTML : content;
    const plainText = currentHtml.replace(/<[^>]*>/g, "").trim();

    if (!plainText) {
      setError("Please enter Terms & Condition content.");
      return;
    }

    setSubmitting(true);
    try {
      const headers: HeadersInit = {
        "Content-Type": "application/json",
      };
      if (authToken) {
        headers.Authorization = `Bearer ${authToken}`;
      }

      const res = await fetch(apiUrl, {
        method: "PUT",
        headers,
        body: JSON.stringify({ content: currentHtml }),
      });

      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.message || `Request failed (HTTP ${res.status})`);
      }

      setContent(currentHtml);
      setSuccessMsg(json.message || "Terms & Condition updated successfully");
    } catch (err) {
      setError(
        err instanceof Error ?
          err.message
        : "Failed to save terms & conditions",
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
        padding: "16px 20px",
        fontFamily: "system-ui, -apple-system, sans-serif",
      }}>
      {/* Header & Breadcrumb */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "baseline",
          gap: "12px",
          marginBottom: "16px",
        }}>
        {/* <h2
          style={{
            margin: 0,
            fontSize: "24px",
            fontWeight: 500,
            color: "#1f2937",
          }}>
          Terms &amp; condition
        </h2> */}

        {/* <div style={{ fontSize: "12px", color: "#4b5563" }}>
          <span
            onClick={onHomeClick}
            style={{
              cursor: onHomeClick ? "pointer" : "default",
              color: "#374151",
            }}>
            ⌂ Home
          </span>{" "}
          <span style={{ color: "#9ca3af" }}>&gt; Terms &amp; condition</span>
        </div> */}
      </div>

      <div
        style={{
          backgroundColor: "#ffffff",
          borderTop: "3px solid #2b8cbe",
          borderLeft: "1px solid #e5e7eb",
          borderRight: "1px solid #e5e7eb",
          borderBottom: "1px solid #e5e7eb",
          borderRadius: "2px",
          padding: "20px",
        }}>
        <form onSubmit={handleSubmit}>
          <div
            style={{
              marginBottom: "8px",
              fontSize: "13px",
              fontWeight: 700,
              color: "#1f2937",
            }}>
            Terms &amp; Condition
          </div>

          {/* Rich Editor Toolbar */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              flexWrap: "wrap",
              gap: "6px",
              padding: "6px 8px",
              border: "1px solid #d1d5db",
              borderBottom: "none",
              backgroundColor: "#f3f4f6",
              fontSize: "13px",
              color: "#374151",
            }}>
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
              title="Underline"
              onClick={() => applyFormat("underline")}
              style={{
                background: "none",
                border: "none",
                textDecoration: "underline",
                cursor: "pointer",
                padding: "2px 6px",
              }}>
              U
            </button>
            <button
              type="button"
              title="Align Left"
              onClick={() => applyFormat("justifyLeft")}
              style={{
                background: "none",
                border: "none",
                cursor: "pointer",
                padding: "2px 6px",
              }}>
              ≡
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
            <button
              type="button"
              title="Numbered List"
              onClick={() => applyFormat("insertOrderedList")}
              style={{
                background: "none",
                border: "none",
                cursor: "pointer",
                padding: "2px 6px",
              }}>
              1≡
            </button>
            <select
              aria-label="Font Size"
              defaultValue="3"
              onChange={(e) => applyFormat("fontSize", e.target.value)}
              style={{
                border: "1px solid #cbd5e1",
                backgroundColor: "#ffffff",
                fontSize: "12px",
                padding: "2px 6px",
                color: "#374151",
              }}>
              <option value="2">Font Size...</option>
              <option value="3">Normal</option>
              <option value="4">Medium</option>
              <option value="5">Large</option>
            </select>
            <select
              aria-label="Font Family"
              defaultValue="Arial"
              onChange={(e) => applyFormat("fontName", e.target.value)}
              style={{
                border: "1px solid #cbd5e1",
                backgroundColor: "#ffffff",
                fontSize: "12px",
                padding: "2px 6px",
                color: "#374151",
              }}>
              <option value="Arial">Font Family..</option>
              <option value="Arial">Arial</option>
              <option value="Georgia">Georgia</option>
              <option value="Tahoma">Tahoma</option>
            </select>
            <select
              aria-label="Font Format"
              defaultValue="P"
              onChange={(e) => applyFormat("formatBlock", e.target.value)}
              style={{
                border: "1px solid #cbd5e1",
                backgroundColor: "#ffffff",
                fontSize: "12px",
                padding: "2px 6px",
                color: "#374151",
              }}>
              <option value="P">Font Format</option>
              <option value="P">Paragraph</option>
              <option value="H2">Heading</option>
            </select>
          </div>

          <div
            ref={editorRef}
            contentEditable
            suppressContentEditableWarning
            onInput={(e) =>
              setContent((e.currentTarget as HTMLDivElement).innerHTML)
            }
            style={{
              minHeight: "240px",
              width: "100%",
              padding: "12px",
              border: "2px solid #1f2937",
              backgroundColor: "#ffffff",
              fontSize: "13px",
              lineHeight: 1.55,
              color: "#1f2937",
              boxSizing: "border-box",
              outline: "none",
            }}
          />

          {loading && (
            <div
              style={{
                marginTop: "8px",
                fontSize: "12.5px",
                color: "#4b5563",
              }}>
              Loading terms &amp; conditions...
            </div>
          )}
          {error && (
            <div
              style={{
                marginTop: "8px",
                fontSize: "12.5px",
                color: "#dc2626",
              }}>
              {error}
            </div>
          )}
          {successMsg && (
            <div
              style={{
                marginTop: "8px",
                fontSize: "12.5px",
                color: "#15803d",
              }}>
              {successMsg}
            </div>
          )}

          <div style={{ marginTop: "14px" }}>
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
              {submitting ? "Submitting..." : "Submit"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TermsAndConditionPage;

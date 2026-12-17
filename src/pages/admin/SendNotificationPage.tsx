import React, { useRef, useState } from "react";

export interface NotificationRecord {
  id: string;
  type: "broadcast" | "custom";
  title: string;
  message: string;
  mobileNumbers?: string[];
  imageUrl?: string;
  createdAt?: string;
}

interface SendNotificationPageProps {
  apiUrl?: string; // default "/api/admin/notifications/send"
  authToken?: string;
  onSuccess?: (record: NotificationRecord) => void;
}

export const SendNotificationPage: React.FC<SendNotificationPageProps> = ({
  apiUrl = "/api/admin/notifications/send",
  authToken,
  onSuccess,
}) => {
  const [title, setTitle] = useState<string>("");
  const [message, setMessage] = useState<string>("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string>("");
  const [successMsg, setSuccessMsg] = useState<string>("");

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccessMsg("");

    const cleanTitle = title.trim();
    const cleanMessage = message.trim();

    if (!cleanTitle) {
      setError("Please enter a notification title.");
      return;
    }

    if (!cleanMessage) {
      setError("Please enter a notification message.");
      return;
    }

    setSubmitting(true);
    try {
      const headers: HeadersInit = {};
      if (authToken) {
        headers.Authorization = `Bearer ${authToken}`;
      }

      let body: BodyInit;
      if (imageFile) {
        const formData = new FormData();
        formData.append("title", cleanTitle);
        formData.append("message", cleanMessage);
        formData.append("image", imageFile);
        body = formData;
      } else {
        headers["Content-Type"] = "application/json";
        body = JSON.stringify({
          title: cleanTitle,
          message: cleanMessage,
        });
      }

      const res = await fetch(apiUrl, {
        method: "POST",
        headers,
        body,
      });

      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.message || `Request failed (HTTP ${res.status})`);
      }

      setSuccessMsg(json.message || "Notification sent successfully");
      setTitle("");
      setMessage("");
      setImageFile(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }

      if (onSuccess && json.data) {
        onSuccess(json.data);
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to send notification",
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
      {/* <h2
        style={{
          margin: "0 0 24px 0",
          fontSize: "24px",
          fontWeight: 500,
          color: "#1f2937",
        }}>
        Send Notification
      </h2> */}

      <form
        onSubmit={handleSubmit}
        style={{
          maxWidth: "740px",
          display: "flex",
          flexDirection: "column",
          gap: "16px",
        }}>
        <div>
          <label
            htmlFor="notif-title"
            style={{
              display: "block",
              marginBottom: "6px",
              fontSize: "13px",
              fontWeight: 600,
              color: "#1f2937",
            }}>
            Notification Title
          </label>
          <input
            id="notif-title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            style={{
              width: "100%",
              height: "36px",
              padding: "6px 10px",
              border: "1px solid #cbd5e1",
              borderRadius: "2px",
              backgroundColor: "#ffffff",
              fontSize: "13px",
              color: "#1f2937",
              boxSizing: "border-box",
            }}
          />
        </div>

        <div>
          <label
            htmlFor="notif-message"
            style={{
              display: "block",
              marginBottom: "6px",
              fontSize: "13px",
              fontWeight: 600,
              color: "#1f2937",
            }}>
            Notification Message
          </label>
          <textarea
            id="notif-message"
            rows={5}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            required
            style={{
              width: "100%",
              padding: "8px 10px",
              border: "1px solid #cbd5e1",
              borderRadius: "2px",
              backgroundColor: "#ffffff",
              fontSize: "13px",
              color: "#1f2937",
              boxSizing: "border-box",
              resize: "vertical",
            }}
          />
        </div>

        <div>
          <label
            htmlFor="notif-image"
            style={{
              display: "block",
              marginBottom: "6px",
              fontSize: "13px",
              fontWeight: 600,
              color: "#1f2937",
            }}>
            Notification Image (optional)
          </label>
          <div
            style={{
              width: "100%",
              padding: "6px 10px",
              border: "1px solid #cbd5e1",
              borderRadius: "2px",
              backgroundColor: "#ffffff",
              boxSizing: "border-box",
            }}>
            <input
              ref={fileInputRef}
              id="notif-image"
              type="file"
              accept="image/*"
              onChange={(e) => setImageFile(e.target.files?.[0] || null)}
              style={{
                fontSize: "13px",
                color: "#374151",
              }}
            />
          </div>
        </div>

        {error && (
          <div style={{ fontSize: "12.5px", color: "#dc2626" }}>{error}</div>
        )}
        {successMsg && (
          <div style={{ fontSize: "12.5px", color: "#15803d" }}>
            {successMsg}
          </div>
        )}

        <div>
          <button
            type="submit"
            disabled={submitting}
            style={{
              backgroundColor: "#2b8cbe",
              color: "#ffffff",
              border: "none",
              borderRadius: "3px",
              padding: "8px 14px",
              fontSize: "13px",
              cursor: submitting ? "not-allowed" : "pointer",
            }}>
            {submitting ? "Sending..." : "Send Notification"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default SendNotificationPage;

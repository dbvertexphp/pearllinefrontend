import React, { useEffect, useState } from "react";

export interface FaqRecord {
  id: string;
  sNo?: number;
  question: string;
  answer: string;
}

interface AddFaqPageProps {
  apiUrl?: string; // default "/api/admin/faqs"
  authToken?: string;
  initialData?: FaqRecord | null;
  onSuccess?: (faq: FaqRecord) => void;
  onCancel?: () => void;
}

export const AddFaqPage: React.FC<AddFaqPageProps> = ({
  apiUrl = "/api/admin/faqs",
  authToken,
  initialData = null,
  onSuccess,
  onCancel,
}) => {
  const [question, setQuestion] = useState<string>("");
  const [answer, setAnswer] = useState<string>("");
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string>("");

  useEffect(() => {
    if (initialData) {
      setQuestion(initialData.question || "");
      setAnswer(initialData.answer || "");
    } else {
      setQuestion("");
      setAnswer("");
    }
  }, [initialData]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const cleanQ = question.trim();
    const cleanA = answer.trim();

    if (!cleanQ) {
      setError("Please enter your question.");
      return;
    }

    if (!cleanA) {
      setError("Please enter the answer.");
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

      const isEdit = Boolean(initialData?.id);
      const endpoint = isEdit ? `${apiUrl}/${initialData!.id}` : apiUrl;
      const method = isEdit ? "PUT" : "POST";

      const res = await fetch(endpoint, {
        method,
        headers,
        body: JSON.stringify({
          question: cleanQ,
          answer: cleanA,
        }),
      });

      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.message || `Request failed (HTTP ${res.status})`);
      }

      const savedFaq: FaqRecord = json.data || {
        id: initialData?.id || String(Date.now()),
        question: cleanQ,
        answer: cleanA,
      };

      if (onSuccess) {
        onSuccess(savedFaq);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save FAQ");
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
        {initialData ? "Edit FAQ" : "Add FAQ"}
      </h2>

      <form
        onSubmit={handleSubmit}
        style={{
          maxWidth: "460px",
          marginLeft: "47%",
          display: "flex",
          flexDirection: "column",
          gap: "16px",
        }}>
        <div>
          <label
            htmlFor="faq-question"
            style={{
              display: "block",
              marginBottom: "6px",
              fontSize: "13px",
              fontWeight: 600,
              color: "#1f2937",
            }}>
            Question:
          </label>
          <input
            id="faq-question"
            type="text"
            placeholder="Enter your question"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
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
            htmlFor="faq-answer"
            style={{
              display: "block",
              marginBottom: "6px",
              fontSize: "13px",
              fontWeight: 600,
              color: "#1f2937",
            }}>
            Answer:
          </label>
          <textarea
            id="faq-answer"
            rows={5}
            placeholder="Enter the answer"
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            required
            style={{
              width: "100%",
              padding: "8px 10px",
              border: "1px solid #cbd5e1",
              borderRadius: "3px",
              backgroundColor: "#ffffff",
              fontSize: "13px",
              color: "#1f2937",
              boxSizing: "border-box",
              resize: "vertical",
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
              "Update FAQ"
            : "Add FAQ"}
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

export default AddFaqPage;

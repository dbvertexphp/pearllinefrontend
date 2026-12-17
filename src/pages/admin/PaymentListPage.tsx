import React, { useCallback, useEffect, useMemo, useState } from "react";

export interface PaymentRecord {
  id: string;
  sNo?: number;
  patientName: string;
  amount: number | string;
  paymentId: string;
  created: string;
}

interface PaymentListPageProps {
  apiUrl?: string; // default "/api/admin/payments"
  authToken?: string;
}

type SortField = "sNo" | "patientName" | "amount" | "paymentId" | "created";

export const PaymentListPage: React.FC<PaymentListPageProps> = ({
  apiUrl = "/api/admin/payments",
  authToken,
}) => {
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>("");
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [pageSize] = useState<number>(10);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [totalEntries, setTotalEntries] = useState<number>(0);
  const [sortField, setSortField] = useState<SortField>("sNo");
  const [sortAsc, setSortAsc] = useState<boolean>(true);

  const fetchPayments = useCallback(async () => {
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

      const params = new URLSearchParams({
        page: String(currentPage),
        limit: String(pageSize),
      });
      if (searchTerm.trim()) {
        params.set("search", searchTerm.trim());
      }

      const res = await fetch(`${apiUrl}?${params.toString()}`, { headers });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      const rawList =
        Array.isArray(json) ? json : json.data || json.payments || [];

      if (Array.isArray(rawList)) {
        const mapped: PaymentRecord[] = rawList.map(
          (row: Record<string, unknown>, idx: number) => ({
            id: String(row.id ?? row._id ?? idx + 1),
            sNo:
              typeof row.sNo === "number" ?
                row.sNo
              : (currentPage - 1) * pageSize + idx + 1,
            patientName: String(row.patientName ?? row.patient_name ?? ""),
            amount: (row.amount as number | string) ?? 0,
            paymentId: String(row.paymentId ?? row.payment_id ?? ""),
            created: String(row.created ?? row.createdAt ?? ""),
          }),
        );
        setPayments(mapped);
        const total =
          typeof json.pagination?.total === "number" ?
            json.pagination.total
          : mapped.length;
        setTotalEntries(total);
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load payment list",
      );
    } finally {
      setLoading(false);
    }
  }, [apiUrl, authToken, currentPage, pageSize, searchTerm]);

  useEffect(() => {
    fetchPayments();
  }, [fetchPayments]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortAsc((prev) => !prev);
    } else {
      setSortField(field);
      setSortAsc(true);
    }
  };

  const sortedPayments = useMemo(() => {
    return [...payments].sort((a, b) => {
      let cmp = 0;
      if (sortField === "sNo") {
        cmp = (a.sNo || 0) - (b.sNo || 0);
      } else if (sortField === "patientName") {
        cmp = a.patientName.localeCompare(b.patientName);
      } else if (sortField === "amount") {
        cmp = Number(a.amount || 0) - Number(b.amount || 0);
      } else if (sortField === "paymentId") {
        cmp = a.paymentId.localeCompare(b.paymentId);
      } else {
        cmp = a.created.localeCompare(b.created);
      }
      return sortAsc ? cmp : -cmp;
    });
  }, [payments, sortField, sortAsc]);

  const totalPages = Math.max(1, Math.ceil(totalEntries / pageSize));
  const safePage = Math.min(currentPage, totalPages);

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
        Payment List
      </h2> */}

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
          <label htmlFor="payment-search">Search:</label>
          <input
            id="payment-search"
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
            Loading payments...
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
                    width: "85px",
                  }}>
                  S no. ⇅
                </th>
                <th
                  onClick={() => handleSort("patientName")}
                  style={{
                    padding: "10px 12px",
                    fontWeight: 700,
                    borderRight: "1px solid #e2e8f0",
                    cursor: "pointer",
                    width: "22%",
                  }}>
                  Patient Name ⇅
                </th>
                <th
                  onClick={() => handleSort("amount")}
                  style={{
                    padding: "10px 12px",
                    fontWeight: 700,
                    borderRight: "1px solid #e2e8f0",
                    cursor: "pointer",
                    width: "22%",
                  }}>
                  Amount ⇅
                </th>
                <th
                  onClick={() => handleSort("paymentId")}
                  style={{
                    padding: "10px 12px",
                    fontWeight: 700,
                    borderRight: "1px solid #e2e8f0",
                    cursor: "pointer",
                    width: "26%",
                  }}>
                  Payment ID ⇅
                </th>
                <th
                  onClick={() => handleSort("created")}
                  style={{
                    padding: "10px 12px",
                    fontWeight: 700,
                    cursor: "pointer",
                  }}>
                  created ⇅
                </th>
              </tr>
            </thead>
            <tbody>
              {sortedPayments.length === 0 ?
                <tr>
                  <td
                    colSpan={5}
                    style={{
                      padding: "18px",
                      textAlign: "center",
                      color: "#6b7280",
                      borderBottom: "1px solid #e2e8f0",
                    }}>
                    No payments found.
                  </td>
                </tr>
              : sortedPayments.map((item, idx) => (
                  <tr
                    key={item.id}
                    style={{
                      backgroundColor: idx % 2 === 0 ? "#f8fafc" : "#ffffff",
                      borderBottom: "1px solid #e2e8f0",
                    }}>
                    <td
                      style={{
                        padding: "12px",
                        borderRight: "1px solid #e2e8f0",
                      }}>
                      {item.sNo ?? (safePage - 1) * pageSize + idx + 1}
                    </td>
                    <td
                      style={{
                        padding: "12px",
                        borderRight: "1px solid #e2e8f0",
                      }}>
                      {item.patientName}
                    </td>
                    <td
                      style={{
                        padding: "12px",
                        borderRight: "1px solid #e2e8f0",
                      }}>
                      {item.amount}
                    </td>
                    <td
                      style={{
                        padding: "12px",
                        borderRight: "1px solid #e2e8f0",
                      }}>
                      {item.paymentId}
                    </td>
                    <td style={{ padding: "12px" }}>{item.created}</td>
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
            Showing {totalEntries === 0 ? 0 : (safePage - 1) * pageSize + 1} to{" "}
            {Math.min(safePage * pageSize, totalEntries)} of {totalEntries}{" "}
            entries
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              style={{
                background: "none",
                border: "none",
                color: safePage <= 1 ? "#9ca3af" : "#2563eb",
                cursor: safePage <= 1 ? "not-allowed" : "pointer",
                fontSize: "13px",
              }}>
              Previous
            </button>

            <span
              style={{
                display: "inline-block",
                padding: "4px 9px",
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
                color: safePage >= totalPages ? "#9ca3af" : "#2563eb",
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

export default PaymentListPage;

import { useCallback, useEffect, useMemo, useState } from "react";
import { Eye, RefreshCw, Trash2, X } from "lucide-react";

export interface QueryItem {
  id: string;
  sNo?: number;
  fullName: string;
  email: string;
  phoneNumber: string;
  subject: string;
  message: string;
  createdAt: string | null;
}

const PAGE_SIZE = 10;
const API_BASE_URL = (import.meta.env.VITE_API_URL || "").replace(/\/$/, "");

function buildQueriesUrl(params?: URLSearchParams) {
  const queryString = params ? `?${params.toString()}` : "";
  const path = `/api/admin/queries${queryString}`;
  return API_BASE_URL ? `${API_BASE_URL}${path}` : path;
}

function formatDate(value: string | null): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function QueriesPage() {
  const [queries, setQueries] = useState<QueryItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>("");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [totalEntries, setTotalEntries] = useState<number>(0);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [selectedQuery, setSelectedQuery] = useState<QueryItem | null>(null);

  const fetchQueries = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams({
        page: String(currentPage),
        limit: String(PAGE_SIZE),
        search: searchQuery.trim(),
      });

      const token =
        localStorage.getItem("accessToken") ||
        localStorage.getItem("token") ||
        "";

      const res = await fetch(buildQueriesUrl(params), {
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        credentials: "include",
      });

      const data = await res.json();
      if (!res.ok || data?.success === false) {
        throw new Error(data?.message || "Failed to load queries");
      }

      const list: QueryItem[] =
        Array.isArray(data.queries) ? data.queries
        : Array.isArray(data.data) ? data.data
        : [];

      setQueries(list);
      setTotalEntries(
        typeof data.pagination?.totalEntries === "number" ?
          data.pagination.totalEntries
        : list.length,
      );
      setTotalPages(
        typeof data.pagination?.totalPages === "number" ?
          Math.max(1, data.pagination.totalPages)
        : Math.max(1, Math.ceil(list.length / PAGE_SIZE)),
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
      setQueries([]);
    } finally {
      setLoading(false);
    }
  }, [currentPage, searchQuery]);

  useEffect(() => {
    fetchQueries();
  }, [fetchQueries]);

  async function handleDelete(item: QueryItem) {
    const confirmed = window.confirm(
      `Are you sure you want to delete the query from "${item.fullName}"?`,
    );
    if (!confirmed) return;

    setDeletingId(item.id);
    try {
      const token =
        localStorage.getItem("accessToken") ||
        localStorage.getItem("token") ||
        "";

      const url =
        API_BASE_URL ?
          `${API_BASE_URL}/api/admin/queries/${item.id}`
        : `/api/admin/queries/${item.id}`;

      const res = await fetch(url, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        credentials: "include",
      });

      const data = await res.json();
      if (!res.ok || data?.success === false) {
        throw new Error(data?.message || "Failed to delete query");
      }

      if (selectedQuery?.id === item.id) {
        setSelectedQuery(null);
      }
      await fetchQueries();
    } catch (err) {
      window.alert(
        err instanceof Error ? err.message : "Failed to delete query",
      );
    } finally {
      setDeletingId(null);
    }
  }

  const safePage = Math.min(currentPage, totalPages);
  const startEntry = totalEntries === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1;
  const endEntry = Math.min(safePage * PAGE_SIZE, totalEntries);

  const pageNumbers: (number | "ellipsis")[] = useMemo(() => {
    if (totalPages <= 7) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }
    if (safePage <= 4) {
      return [1, 2, 3, 4, 5, "ellipsis", totalPages];
    }
    if (safePage >= totalPages - 3) {
      return [
        1,
        "ellipsis",
        totalPages - 4,
        totalPages - 3,
        totalPages - 2,
        totalPages - 1,
        totalPages,
      ];
    }
    return [
      1,
      "ellipsis",
      safePage - 1,
      safePage,
      safePage + 1,
      "ellipsis",
      totalPages,
    ];
  }, [safePage, totalPages]);

  return (
    <div className="w-full bg-[#f4f6f9] p-3 sm:p-4">
      <div className="border border-[#d2d6de] bg-white shadow-2xs">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#f4f4f4] px-4 py-3">
          <div className="text-[14px] font-semibold text-[#333333]">
            All Queries ({totalEntries})
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={fetchQueries}
              disabled={loading}
              className="inline-flex items-center gap-1.5 rounded-xs border border-[#cccccc] bg-white px-2.5 py-1 text-[12.5px] text-[#333333] hover:bg-[#f8fafc] disabled:opacity-60">
              <RefreshCw
                className={`size-3.5 ${loading ? "animate-spin" : ""}`}
              />
              <span>Refresh</span>
            </button>
            <label
              htmlFor="queries-search"
              className="flex items-center gap-2 text-[13px] text-[#333333]">
              <span>Search:</span>
              <input
                id="queries-search"
                type="text"
                placeholder="Name, email, phone, subject..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
                className="h-[30px] w-48 rounded-none border border-[#cccccc] bg-white px-2 text-[13px] text-[#333333] focus:border-[#3c8dbc] focus:outline-none sm:w-60"
              />
            </label>
          </div>
        </div>

        <div className="px-4 py-3.5">
          <div className="overflow-x-auto border border-[#e5e5e5]">
            <table className="w-full border-collapse text-left text-[13px] text-[#333333]">
              <thead>
                <tr className="border-b border-[#dddddd] bg-white">
                  <th className="w-16 border-r border-[#eeeeee] px-3 py-2.5 font-bold text-[#333333]">
                    S No.
                  </th>
                  <th className="border-r border-[#eeeeee] px-3 py-2.5 font-bold text-[#333333]">
                    Full Name
                  </th>
                  <th className="border-r border-[#eeeeee] px-3 py-2.5 font-bold text-[#333333]">
                    Email Address
                  </th>
                  <th className="border-r border-[#eeeeee] px-3 py-2.5 font-bold text-[#333333]">
                    Phone Number
                  </th>
                  <th className="border-r border-[#eeeeee] px-3 py-2.5 font-bold text-[#333333]">
                    Subject
                  </th>
                  <th className="border-r border-[#eeeeee] px-3 py-2.5 font-bold text-[#333333]">
                    Message
                  </th>
                  <th className="border-r border-[#eeeeee] px-3 py-2.5 font-bold text-[#333333]">
                    Date
                  </th>
                  <th className="w-24 px-3 py-2.5 font-bold text-[#333333]">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody>
                {loading ?
                  <tr>
                    <td
                      colSpan={8}
                      className="px-3 py-6 text-center text-[13px] text-[#666666]">
                      Loading queries...
                    </td>
                  </tr>
                : error ?
                  <tr>
                    <td
                      colSpan={8}
                      className="px-3 py-6 text-center text-[13px] text-rose-600">
                      {error}
                    </td>
                  </tr>
                : queries.length === 0 ?
                  <tr>
                    <td
                      colSpan={8}
                      className="px-3 py-6 text-center text-[13px] text-[#666666]">
                      No queries found.
                    </td>
                  </tr>
                : queries.map((item, idx) => (
                    <tr
                      key={item.id}
                      className={`border-b border-[#eeeeee] align-top ${
                        idx % 2 === 0 ? "bg-[#f9f9f9]" : "bg-white"
                      } hover:bg-[#f2f7fb]`}>
                      <td className="border-r border-[#eeeeee] px-3 py-2.5">
                        {item.sNo ?? (safePage - 1) * PAGE_SIZE + idx + 1}
                      </td>
                      <td className="border-r border-[#eeeeee] px-3 py-2.5 font-medium text-[#1f2937]">
                        {item.fullName}
                      </td>
                      <td className="border-r border-[#eeeeee] px-3 py-2.5">
                        <a
                          href={`mailto:${item.email}`}
                          className="text-[#2b8cbe] hover:underline">
                          {item.email}
                        </a>
                      </td>
                      <td className="border-r border-[#eeeeee] px-3 py-2.5 whitespace-nowrap">
                        {item.phoneNumber}
                      </td>
                      <td className="border-r border-[#eeeeee] px-3 py-2.5">
                        {item.subject}
                      </td>
                      <td className="max-w-[260px] border-r border-[#eeeeee] px-3 py-2.5">
                        <p className="line-clamp-2 break-words text-[#4b5563]">
                          {item.message}
                        </p>
                      </td>
                      <td className="border-r border-[#eeeeee] px-3 py-2.5 whitespace-nowrap text-[12px] text-[#555555]">
                        {formatDate(item.createdAt)}
                      </td>
                      <td className="px-3 py-2.5">
                        <div className="flex items-center gap-2.5">
                          <button
                            type="button"
                            title="View full query"
                            onClick={() => setSelectedQuery(item)}
                            className="text-[#2b8cbe] hover:text-[#1f6d96]">
                            <Eye className="size-4" />
                          </button>
                          <button
                            type="button"
                            title="Delete query"
                            disabled={deletingId === item.id}
                            onClick={() => handleDelete(item)}
                            className="text-rose-600 hover:text-rose-700 disabled:opacity-50">
                            <Trash2 className="size-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                }
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[13px] text-[#555555]">
            <div>
              Showing {startEntry} to {endEntry} of {totalEntries} entries
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                disabled={safePage <= 1 || loading}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                className="border border-[#dddddd] bg-white px-2.5 py-1 text-[12.5px] text-[#333333] hover:bg-[#f4f4f4] disabled:cursor-not-allowed disabled:opacity-50">
                Previous
              </button>
              {pageNumbers.map((pageNum, index) =>
                pageNum === "ellipsis" ?
                  <span key={`ellipsis-${index}`} className="px-2 py-1">
                    ...
                  </span>
                : <button
                    key={pageNum}
                    type="button"
                    onClick={() => setCurrentPage(pageNum)}
                    className={`border px-2.5 py-1 text-[12.5px] ${
                      pageNum === safePage ?
                        "border-[#3c8dbc] bg-[#3c8dbc] text-white"
                      : "border-[#dddddd] bg-white text-[#333333] hover:bg-[#f4f4f4]"
                    }`}>
                    {pageNum}
                  </button>,
              )}
              <button
                type="button"
                disabled={safePage >= totalPages || loading}
                onClick={() =>
                  setCurrentPage((p) => Math.min(totalPages, p + 1))
                }
                className="border border-[#dddddd] bg-white px-2.5 py-1 text-[12.5px] text-[#333333] hover:bg-[#f4f4f4] disabled:cursor-not-allowed disabled:opacity-50">
                Next
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* View Query Detail Modal */}
      {selectedQuery && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => setSelectedQuery(null)}>
          <div
            className="w-full max-w-lg rounded-sm bg-white shadow-xl"
            onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
              <h3 className="text-[16px] font-semibold text-slate-800">
                Query Details
              </h3>
              <button
                type="button"
                onClick={() => setSelectedQuery(null)}
                className="rounded p-1 text-slate-500 hover:bg-slate-100 hover:text-slate-700">
                <X className="size-4" />
              </button>
            </div>

            <div className="space-y-3 px-5 py-4 text-[13.5px]">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <span className="block text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                    Full Name
                  </span>
                  <span className="text-slate-800">
                    {selectedQuery.fullName}
                  </span>
                </div>
                <div>
                  <span className="block text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                    Email Address
                  </span>
                  <a
                    href={`mailto:${selectedQuery.email}`}
                    className="text-[#2b8cbe] hover:underline">
                    {selectedQuery.email}
                  </a>
                </div>
                <div>
                  <span className="block text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                    Phone Number
                  </span>
                  <span className="text-slate-800">
                    {selectedQuery.phoneNumber}
                  </span>
                </div>
                <div>
                  <span className="block text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                    Submitted On
                  </span>
                  <span className="text-slate-800">
                    {formatDate(selectedQuery.createdAt)}
                  </span>
                </div>
              </div>

              <div>
                <span className="block text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                  Subject
                </span>
                <span className="font-medium text-slate-800">
                  {selectedQuery.subject}
                </span>
              </div>

              <div>
                <span className="block text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                  Message
                </span>
                <div className="mt-1 max-h-60 overflow-y-auto whitespace-pre-wrap rounded border border-slate-200 bg-slate-50 p-3 text-slate-700">
                  {selectedQuery.message}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 border-t border-slate-200 px-5 py-3">
              <button
                type="button"
                onClick={() => setSelectedQuery(null)}
                className="rounded-xs border border-slate-300 bg-white px-4 py-1.5 text-[13px] font-medium text-slate-700 hover:bg-slate-50">
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default QueriesPage;

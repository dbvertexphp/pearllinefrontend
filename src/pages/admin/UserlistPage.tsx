import { useCallback, useEffect, useMemo, useState } from "react";
import { ArrowUpDown, Trash2 } from "lucide-react";

export interface UserItem {
  id: string | number;
  sNo?: number;
  username: string;
  mobile: string;
  email: string;
  registeredOn: string;
}

type SortField =
  | "sNo"
  | "username"
  | "mobile"
  | "email"
  | "registeredOn"
  | "action";
type SortDirection = "asc" | "desc";

const PAGE_SIZE = 10;
const API_BASE_URL = (import.meta.env.VITE_API_URL || "").replace(/\/$/, "");

function buildAdminUsersUrl(params: URLSearchParams) {
  const path = `/api/admin/users?${params.toString()}`;
  return API_BASE_URL ? `${API_BASE_URL}${path}` : path;
}

export default function UserlistPage() {
  const [users, setUsers] = useState<UserItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>("");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortField, setSortField] = useState<SortField>("sNo");
  const [sortDirection, setSortDirection] = useState<SortDirection>("desc");
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [totalEntries, setTotalEntries] = useState<number>(0);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [deletingId, setDeletingId] = useState<string | number | null>(null);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams({
        page: String(currentPage),
        limit: String(PAGE_SIZE),
        search: searchQuery.trim(),
        sortBy: sortField === "action" ? "sNo" : sortField,
        sortOrder: sortDirection,
      });

      const token =
        localStorage.getItem("accessToken") ||
        localStorage.getItem("token") ||
        "";

      const res = await fetch(buildAdminUsersUrl(params), {
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        credentials: "include",
      });

      const data = await res.json();
      if (!res.ok || data?.success === false) {
        throw new Error(data?.message || "Failed to load users");
      }

      const list: UserItem[] = Array.isArray(data.users) ? data.users : [];
      setUsers(list);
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
      setUsers([]);
    } finally {
      setLoading(false);
    }
  }, [currentPage, searchQuery, sortField, sortDirection]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  function handleSort(field: SortField) {
    if (sortField === field) {
      setSortDirection((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortDirection("asc");
    }
    setCurrentPage(1);
  }

  async function handleDelete(user: UserItem) {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${user.username}"?`,
    );
    if (!confirmed) return;

    setDeletingId(user.id);
    try {
      const token =
        localStorage.getItem("accessToken") ||
        localStorage.getItem("token") ||
        "";

      const base =
        API_BASE_URL ?
          `${API_BASE_URL}/api/admin/users/${user.id}`
        : `/api/admin/users/${user.id}`;
      const res = await fetch(base, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        credentials: "include",
      });

      const data = await res.json();
      if (!res.ok || data?.success === false) {
        throw new Error(data?.message || "Failed to delete user");
      }

      await fetchUsers();
    } catch (err) {
      window.alert(
        err instanceof Error ? err.message : "Failed to delete user",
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

  const columns: { key: SortField; label: string; widthClass?: string }[] = [
    { key: "sNo", label: "S no.", widthClass: "w-24" },
    { key: "username", label: "Username" },
    { key: "mobile", label: "Mobile" },
    { key: "email", label: "Email" },
    { key: "registeredOn", label: "Registered on" },
    { key: "action", label: "Action", widthClass: "w-28" },
  ];

  return (
    <div className="w-full bg-[#f4f6f9] p-3 sm:p-4">
      <div className="border border-[#d2d6de] bg-white shadow-2xs">
        <div className="border-b border-[#f4f4f4] px-4 py-3"></div>

        <div className="px-4 py-3.5">
          <div className="mb-3 flex items-center justify-end">
            <label
              htmlFor="user-search"
              className="flex items-center gap-2 text-[13px] text-[#333333]">
              <span>Search:</span>
              <input
                id="user-search"
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
                className="h-[30px] w-44 rounded-none border border-[#cccccc] bg-white px-2 text-[13px] text-[#333333] focus:border-[#3c8dbc] focus:outline-none sm:w-52"
              />
            </label>
          </div>

          <div className="overflow-x-auto border border-[#e5e5e5]">
            <table className="w-full border-collapse text-left text-[13px] text-[#333333]">
              <thead>
                <tr className="border-b border-[#dddddd] bg-white">
                  {columns.map((col) => (
                    <th
                      key={col.key}
                      onClick={() => handleSort(col.key)}
                      className={`cursor-pointer select-none border-r border-[#eeeeee] px-3 py-2.5 font-bold text-[#333333] last:border-r-0 hover:bg-[#f9fafb] ${col.widthClass ?? ""}`}>
                      <div className="flex items-center justify-between gap-2">
                        <span>{col.label}</span>
                        <ArrowUpDown
                          className="size-3.5 shrink-0 text-[#b5b5b5]"
                          strokeWidth={2}
                        />
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {loading ?
                  <tr>
                    <td
                      colSpan={6}
                      className="px-3 py-6 text-center text-[13px] text-[#666666]">
                      Loading users...
                    </td>
                  </tr>
                : error ?
                  <tr>
                    <td
                      colSpan={6}
                      className="px-3 py-6 text-center text-[13px] text-rose-600">
                      {error}
                    </td>
                  </tr>
                : users.length === 0 ?
                  <tr>
                    <td
                      colSpan={6}
                      className="px-3 py-6 text-center text-[13px] text-[#666666]">
                      No matching records found
                    </td>
                  </tr>
                : users.map((row, idx) => (
                    <tr
                      key={row.id}
                      className={`border-b border-[#eeeeee] last:border-b-0 ${
                        idx % 2 === 0 ? "bg-[#f9f9f9]" : "bg-white"
                      } hover:bg-[#f1f5f9]`}>
                      <td className="border-r border-[#eeeeee] px-3 py-2">
                        {row.sNo ?? (safePage - 1) * PAGE_SIZE + idx + 1}
                      </td>
                      <td className="border-r border-[#eeeeee] px-3 py-2">
                        {row.username}
                      </td>
                      <td className="border-r border-[#eeeeee] px-3 py-2">
                        {row.mobile}
                      </td>
                      <td className="border-r border-[#eeeeee] px-3 py-2">
                        {row.email}
                      </td>
                      <td className="border-r border-[#eeeeee] px-3 py-2">
                        {row.registeredOn}
                      </td>
                      <td className="px-3 py-2">
                        <button
                          type="button"
                          onClick={() => handleDelete(row)}
                          disabled={deletingId === row.id}
                          aria-label={`Delete ${row.username}`}
                          title="Delete user"
                          className="inline-flex items-center justify-center text-[#337ab7] transition-colors hover:text-[#23527c] disabled:opacity-50">
                          <Trash2 className="size-4" strokeWidth={1.9} />
                        </button>
                      </td>
                    </tr>
                  ))
                }
              </tbody>
            </table>
          </div>

          <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3 text-[13px] text-[#333333]">
            <div>
              Showing {startEntry} to {endEntry} of {totalEntries} entries
            </div>

            <div className="flex items-center">
              <button
                type="button"
                disabled={safePage <= 1 || loading}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                className="px-3 py-1.5 text-[#777777] hover:bg-[#eeeeee] disabled:cursor-not-allowed disabled:text-[#999999]">
                Previous
              </button>

              {pageNumbers.map((page, index) =>
                page === "ellipsis" ?
                  <span
                    key={`ellipsis-${index}`}
                    className="px-2.5 py-1.5 text-[#333333]">
                    ...
                  </span>
                : <button
                    key={page}
                    type="button"
                    disabled={loading}
                    onClick={() => setCurrentPage(page)}
                    className={`border px-3 py-1.5 transition-colors ${
                      safePage === page ?
                        "z-10 border-[#dddddd] bg-[#e6e6e6] font-semibold text-[#333333]"
                      : "border-transparent bg-white text-[#333333] hover:border-[#dddddd] hover:bg-[#eeeeee]"
                    }`}>
                    {page}
                  </button>,
              )}

              <button
                type="button"
                disabled={safePage >= totalPages || loading}
                onClick={() =>
                  setCurrentPage((p) => Math.min(totalPages, p + 1))
                }
                className="px-3 py-1.5 text-[#333333] hover:bg-[#eeeeee] disabled:cursor-not-allowed disabled:text-[#999999]">
                Next
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

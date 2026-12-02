"use client";

import { useEffect, useState } from "react";
import { Flag, Eye, Trash2, Clock } from "lucide-react";

const AdminReportsPage = () => {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");
  const [activeFilter, setActiveFilter] = useState("pending");
  const [updatingId, setUpdatingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  
useEffect(() => {
  let ignore = false;

  const loadReports = async () => {
    try {
      const response = await fetch("/api/admin/reports", {
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to load reports");
      }

      if (!ignore) {
        setReports(Array.isArray(data) ? data : []);
      }
    } catch (err) {
      if (!ignore) {
        setError(err.message);
      }
    } finally {
      if (!ignore) {
        setLoading(false);
      }
    }
  };

  loadReports();

  return () => {
    ignore = true;
  };
}, []);


  const showToast = (message) => {
    setToast(message);
    setTimeout(() => setToast(""), 3000);
  };

  // Dismiss Report
  const handleDismiss = async (report) => {
    const confirmDismiss = window.confirm(
      "Are you sure you want to dismiss this report?"
    );

    if (!confirmDismiss) return;

    try {
      setUpdatingId(report._id);

      const response = await fetch(
        `/api/admin/reports/${report._id}/dismiss`,
        {
          method: "PATCH",
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to dismiss report");
      }

      setReports((prevReports) =>
        prevReports.map((item) =>
          item._id === report._id
            ? { ...item, status: "dismissed" }
            : item
        )
      );

      showToast("Report dismissed successfully!");
    } catch (err) {
      showToast(err.message);
    } finally {
      setUpdatingId(null);
    }
  };

  // Remove Reported Recipe
  const handleRemoveRecipe = async (report) => {
    const confirmDelete = window.confirm(
      `Are you sure you want to remove "${report.recipeName}"? This action cannot be undone.`
    );

    if (!confirmDelete) return;

    try {
      setDeletingId(report._id);

      const response = await fetch(
        `/api/admin/reports/${report._id}/remove-recipe`,
        {
          method: "DELETE",
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to remove recipe");
      }

      // Update all reports for the same recipe
      setReports((prevReports) =>
        prevReports.map((item) =>
          item.recipeId === report.recipeId &&
          item.status === "pending"
            ? { ...item, status: "resolved" }
            : item
        )
      );

      showToast("Recipe removed and reports resolved!");
    } catch (err) {
      showToast(err.message);
    } finally {
      setDeletingId(null);
    }
  };

  // Filter Reports
  const filteredReports = reports.filter(
    (report) => report.status === activeFilter
  );

  const pendingCount = reports.filter(
    (report) => report.status === "pending"
  ).length;

  const dismissedCount = reports.filter(
    (report) => report.status === "dismissed"
  ).length;

  const resolvedCount = reports.filter(
    (report) => report.status === "resolved"
  ).length;

  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const statusStyle = {
    pending: "bg-amber-50 text-amber-600",
    dismissed: "bg-gray-100 text-gray-500",
    resolved: "bg-green-50 text-green-600",
  };

  return (
    <div className="space-y-6">
      {/* Page Heading */}
      <div>
        <h1 className="text-2xl font-bold text-[#3D2439]">
          Recipe Reports
        </h1>

        <p className="mt-1 text-sm text-gray-500">
          Review and manage reported recipes submitted by users.
        </p>
      </div>

      {/* Toast */}
      {toast && (
        <div className="rounded-lg border border-[#EAE4EB] bg-white px-4 py-3 text-sm text-[#3D2439]">
          {toast}
        </div>
      )}

      {/* Report Statistics */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-[#EAE4EB] bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500">Pending Reports</p>
            <Flag size={20} className="text-amber-500" />
          </div>

          <h2 className="mt-3 text-2xl font-bold text-[#3D2439]">
            {pendingCount}
          </h2>
        </div>

        <div className="rounded-xl border border-[#EAE4EB] bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500">Dismissed Reports</p>
            <Eye size={20} className="text-gray-400" />
          </div>

          <h2 className="mt-3 text-2xl font-bold text-[#3D2439]">
            {dismissedCount}
          </h2>
        </div>

        <div className="rounded-xl border border-[#EAE4EB] bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500">Resolved Reports</p>
            <Trash2 size={20} className="text-green-500" />
          </div>

          <h2 className="mt-3 text-2xl font-bold text-[#3D2439]">
            {resolvedCount}
          </h2>
        </div>
      </div>

      {/* Reports Table */}
      <div className="rounded-xl border border-[#EAE4EB] bg-white p-5">
        <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="font-semibold text-[#3D2439]">
            All Reports
          </h2>

          <span className="text-sm text-gray-500">
            Total: {reports.length}
          </span>
        </div>

        {/* Filter Tabs */}
        <div className="mb-5 flex flex-wrap gap-2">
          {[
            { label: "Pending", value: "pending", count: pendingCount },
            { label: "Dismissed", value: "dismissed", count: dismissedCount },
            { label: "Resolved", value: "resolved", count: resolvedCount },
          ].map((filter) => (
            <button
              key={filter.value}
              onClick={() => setActiveFilter(filter.value)}
              className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
                activeFilter === filter.value
                  ? "bg-[#A61D87] text-white"
                  : "border border-[#EAE4EB] text-[#3D2439] hover:bg-[#F8EDF6]"
              }`}
            >
              {filter.label} ({filter.count})
            </button>
          ))}
        </div>

        {loading ? (
          <p className="py-10 text-center text-gray-500">
            Loading reports...
          </p>
        ) : error ? (
          <p className="py-10 text-center text-red-500">
            {error}
          </p>
        ) : filteredReports.length === 0 ? (
          <div className="py-12 text-center">
            <Flag
              size={35}
              className="mx-auto mb-3 text-gray-300"
            />

            <p className="font-medium text-[#3D2439]">
              No {activeFilter} reports found.
            </p>

            <p className="mt-1 text-sm text-gray-400">
              Reports will appear here when available.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[950px] text-left text-sm">
              <thead>
                <tr className="border-b border-[#EAE4EB] text-gray-500">
                  <th className="px-3 py-3 font-medium">
                    Recipe
                  </th>

                  <th className="px-3 py-3 font-medium">
                    Reporter
                  </th>

                  <th className="px-3 py-3 font-medium">
                    Reason
                  </th>

                  <th className="px-3 py-3 font-medium">
                    Date
                  </th>

                  <th className="px-3 py-3 font-medium">
                    Status
                  </th>

                  <th className="px-3 py-3 text-right font-medium">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody>
                {filteredReports.map((report) => (
                  <tr
                    key={report._id}
                    className="border-b border-[#F1EDF1] last:border-0"
                  >
                    <td className="px-3 py-4">
                      <span className="font-medium text-[#3D2439]">
                        {report.recipeName || "Untitled Recipe"}
                      </span>
                    </td>

                    <td className="px-3 py-4 text-gray-600">
                      {report.reporterEmail || "Unknown"}
                    </td>

                    <td className="px-3 py-4">
                      <span className="rounded-full bg-[#F8EDF6] px-3 py-1 text-xs font-medium text-[#A61D87]">
                        {report.reason}
                      </span>
                    </td>

                    <td className="px-3 py-4 text-gray-500">
                      <div className="flex items-center gap-1.5">
                        <Clock size={14} />
                        {formatDate(report.createdAt)}
                      </div>
                    </td>

                    <td className="px-3 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-medium ${
                          statusStyle[report.status] ||
                          "bg-gray-100 text-gray-500"
                        }`}
                      >
                        {report.status}
                      </span>
                    </td>

                    <td className="px-3 py-4 text-right">
                      {report.status === "pending" ? (
                        <>
                          <button
                            onClick={() => handleDismiss(report)}
                            disabled={
                              updatingId === report._id ||
                              deletingId === report._id
                            }
                            className="mr-2 rounded-lg border border-[#E9C8E1] px-3 py-1.5 text-xs font-medium text-[#A61D87] hover:bg-[#F8EDF6] disabled:opacity-50"
                          >
                            {updatingId === report._id
                              ? "Dismissing..."
                              : "Dismiss"}
                          </button>

                          <button
                            onClick={() => handleRemoveRecipe(report)}
                            disabled={
                              deletingId === report._id ||
                              updatingId === report._id
                            }
                            className="rounded-lg border border-red-100 px-3 py-1.5 text-xs text-red-500 hover:bg-red-50 disabled:opacity-50"
                          >
                            {deletingId === report._id
                              ? "Removing..."
                              : "Remove Recipe"}
                          </button>
                        </>
                      ) : (
                        <span className="text-xs text-gray-400">
                          No actions available
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminReportsPage;

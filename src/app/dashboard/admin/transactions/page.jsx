"use client";

import { useEffect, useState } from "react";
import {
  ArrowDownUp,
  CreditCard,
  Receipt,
  Search,
  Loader2,
} from "lucide-react";

const AdminTransactionsPage = () => {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  useEffect(() => {
    let ignore = false;

    const fetchTransactions = async () => {
      try {
        const response = await fetch("/api/admin/transactions");

        if (!response.ok) {
          throw new Error("Failed to load transactions");
        }

        const data = await response.json();

        if (!ignore) {
          setTransactions(
            Array.isArray(data) ? data : data.transactions || []
          );
        }
      } catch (err) {
        if (!ignore) {
          setError(err.message || "Something went wrong");
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    fetchTransactions();

    return () => {
      ignore = true;
    };
  }, []);

  const filteredTransactions = transactions.filter((transaction) => {
    const userName = transaction.userName || transaction.name || "";
    const userEmail = transaction.userEmail || transaction.email || "";
    const transactionId = transaction.transactionId || "N/A";
    const status = transaction.paymentStatus || "Unknown";

    const matchesSearch = [
      userName,
      userEmail,
      transactionId,
    ]
      .join(" ")
      .toLowerCase()
      .includes(searchTerm.toLowerCase());

    const matchesStatus =
      statusFilter === "all" ||
      status.toLowerCase() === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const getStatusStyle = (status) => {
    switch (status?.toLowerCase()) {
      case "paid":
        return "bg-green-50 text-green-700";

      case "pending":
        return "bg-yellow-50 text-yellow-700";

      case "failed":
        return "bg-red-50 text-red-700";

      default:
        return "bg-gray-100 text-gray-600";
    }
  };

  const formatDate = (date) => {
    if (!date) return "N/A";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "N/A";
    }

    return parsedDate.toLocaleDateString("en-US", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const formatAmount = (amount) => {
    if (amount === undefined || amount === null) {
      return "N/A";
    }

    return `$${Number(amount).toFixed(2)}`;
  };

  const paidCount = transactions.filter(
    (item) => item.paymentStatus?.toLowerCase() === "paid"
  ).length;

  const totalRevenue = transactions.reduce((total, item) => {
    if (item.paymentStatus?.toLowerCase() !== "paid") {
      return total;
    }

    return total + (Number(item.amount) || 0);
  }, 0);

  return (
    <div className="space-y-7">
      {/* Header */}
      <div>
        <h1 className="text-2xl md:text-3xl font-bold text-[#3D2439]">
          Transactions
        </h1>

        <p className="mt-2 text-sm text-[#958995]">
          Monitor all recipe purchase transactions.
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="rounded-xl border border-[#EAE4EB] bg-white p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-[#958995]">
                Total Transactions
              </p>

              <h2 className="mt-2 text-2xl font-bold text-[#3D2439]">
                {transactions.length}
              </h2>
            </div>

            <div className="rounded-lg bg-purple-50 p-3">
              <Receipt className="text-[#A61D87]" size={23} />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-[#EAE4EB] bg-white p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-[#958995]">
                Total Paid Revenue
              </p>

              <h2 className="mt-2 text-2xl font-bold text-[#3D2439]">
                ${totalRevenue.toFixed(2)}
              </h2>

              <p className="mt-1 text-xs text-[#958995]">
                {paidCount} successful payments
              </p>
            </div>

            <div className="rounded-lg bg-green-50 p-3">
              <CreditCard className="text-green-600" size={23} />
            </div>
          </div>
        </div>
      </div>

      {/* Transactions Table */}
      <div className="overflow-hidden rounded-xl border border-[#EAE4EB] bg-white">
        <div className="flex flex-col gap-4 border-b border-[#EAE4EB] p-5 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-[#3D2439]">
              All Transactions
            </h2>

            <p className="mt-1 text-sm text-[#958995]">
              View payment details and transaction history.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative">
              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-[#958995]"
              />

              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search transactions..."
                className="w-full rounded-lg border border-[#EAE4EB] py-2.5 pl-9 pr-3 text-sm outline-none focus:border-[#A61D87] sm:w-56"
              />
            </div>

            <div className="relative">
              <ArrowDownUp
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-[#958995]"
              />

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full appearance-none rounded-lg border border-[#EAE4EB] bg-white py-2.5 pl-9 pr-8 text-sm text-[#3D2439] outline-none focus:border-[#A61D87] sm:w-40"
              >
                <option value="all">All Status</option>
                <option value="paid">Paid</option>
                <option value="pending">Pending</option>
                <option value="failed">Failed</option>
                <option value="unknown">Unknown</option>
              </select>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="flex min-h-64 flex-col items-center justify-center gap-3">
            <Loader2
              size={30}
              className="animate-spin text-[#A61D87]"
            />

            <p className="text-sm text-[#958995]">
              Loading transactions...
            </p>
          </div>
        ) : error ? (
          <div className="flex min-h-64 items-center justify-center">
            <p className="text-sm text-red-500">{error}</p>
          </div>
        ) : filteredTransactions.length === 0 ? (
          <div className="flex min-h-64 flex-col items-center justify-center px-5 text-center">
            <Receipt size={35} className="text-[#C7B9C5]" />

            <h3 className="mt-3 font-semibold text-[#3D2439]">
              No transactions found
            </h3>

            <p className="mt-1 text-sm text-[#958995]">
              Try changing your search or filter.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left">
              <thead className="bg-[#FAF8FA]">
                <tr className="text-xs uppercase tracking-wide text-[#958995]">
                  <th className="px-5 py-4 font-semibold">User</th>
                  <th className="px-5 py-4 font-semibold">Amount</th>
                  <th className="px-5 py-4 font-semibold">Date</th>
                  <th className="px-5 py-4 font-semibold">
                    Payment Status
                  </th>
                  <th className="px-5 py-4 font-semibold">
                    Transaction ID
                  </th>
                </tr>
              </thead>

              <tbody>
                {filteredTransactions.map((transaction, index) => {
                  const userName =
                    transaction.userName ||
                    transaction.name ||
                    "Unknown User";

                  const userEmail =
                    transaction.userEmail ||
                    transaction.email ||
                    "No email";

                  const status =
                    transaction.paymentStatus || "Unknown";

                  return (
                    <tr
                      key={transaction._id || index}
                      className="border-t border-[#F0EBF0] transition hover:bg-[#FCFAFC]"
                    >
                      <td className="px-5 py-4">
                        <p className="font-medium text-[#3D2439]">
                          {userName}
                        </p>

                        <p className="mt-1 text-xs text-[#958995]">
                          {userEmail}
                        </p>
                      </td>

                      <td className="px-5 py-4 font-semibold text-[#3D2439]">
                        {formatAmount(transaction.amount)}
                      </td>

                      <td className="px-5 py-4 text-sm text-[#6F626F]">
                        {formatDate(
                          transaction.purchasedAt || transaction.date
                        )}
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${getStatusStyle(status)}`}
                        >
                          {status}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className="block max-w-[190px] truncate font-mono text-xs text-[#6F626F]"
                          title={transaction.transactionId || "N/A"}
                        >
                          {transaction.transactionId || "N/A"}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {!loading && !error && filteredTransactions.length > 0 && (
          <div className="border-t border-[#EAE4EB] px-5 py-4">
            <p className="text-xs text-[#958995]">
              Showing {filteredTransactions.length} of{" "}
              {transactions.length} transactions
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminTransactionsPage;

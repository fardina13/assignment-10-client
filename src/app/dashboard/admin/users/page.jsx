"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import {
  Users,
  Search,
  ShieldCheck,
  ShieldBan,
} from "lucide-react";

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [updatingId, setUpdatingId] = useState(null);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const response = await fetch("/api/admin/users");

        if (!response.ok) {
          throw new Error("Failed to fetch users");
        }

        const data = await response.json();
        setUsers(data);
      } catch (error) {
        console.error("Users error:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, []);

  const handleUserStatus = async (user) => {
    const action = user.banned ? "unblock" : "block";

    setUpdatingId(user._id);

    try {
      const response = await fetch("/api/admin/users", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          userId: user._id,
          action,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to update user");
      }

      setUsers((prevUsers) =>
        prevUsers.map((item) =>
          item._id === user._id
            ? { ...item, banned: action === "block" }
            : item
        )
      );
    } catch (error) {
      console.error("User status error:", error);
      alert(error.message);
    } finally {
      setUpdatingId(null);
    }
  };

  const filteredUsers = users.filter((user) =>
    `${user.name} ${user.email}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const formatDate = (date) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-[#3D2439]">
            Manage Users
          </h1>
          <p className="text-[#8B7D89] mt-2">
            View and manage all registered users.
          </p>
        </div>

        <div className="flex items-center gap-2 bg-[#F8F2F7] px-4 py-3 rounded-xl">
          <Users size={20} className="text-[#A61D87]" />
          <span className="font-semibold text-[#3D2439]">
            {users.length} Users
          </span>
        </div>
      </div>

      <div className="mt-8 bg-white border border-[#EAE4EB] rounded-2xl overflow-hidden">
        <div className="p-5 border-b border-[#EAE4EB]">
          <div className="relative max-w-sm">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8B7D89]"
            />

            <input
              type="text"
              placeholder="Search by name or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 border border-[#EAE4EB] rounded-xl outline-none focus:border-[#A61D87] text-sm"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-[#FAF8FA]">
              <tr className="text-sm text-[#8B7D89]">
                <th className="px-5 py-4 font-semibold">User</th>
                <th className="px-5 py-4 font-semibold">Email</th>
                <th className="px-5 py-4 font-semibold">Role</th>
                <th className="px-5 py-4 font-semibold">Joined</th>
                <th className="px-5 py-4 font-semibold">Status</th>
                <th className="px-5 py-4 font-semibold">Action</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-[#EAE4EB]">
              {loading ? (
                <tr>
                  <td colSpan="6" className="text-center py-10 text-[#8B7D89]">
                    Loading users...
                  </td>
                </tr>
              ) : filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan="6" className="text-center py-10 text-[#8B7D89]">
                    No users found.
                  </td>
                </tr>
              ) : (
                filteredUsers.map((user) => {
                  const userImage = Array.isArray(user.image)
                    ? user.image[0]
                    : user.image;

                  return (
                    <tr
                      key={user._id}
                      className="hover:bg-[#FCFAFC] transition"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3 min-w-40">
                          <div className="relative w-10 h-10 rounded-full overflow-hidden bg-[#F8F2F7] shrink-0">
                            {userImage && (
                              <Image
                                src={userImage}
                                alt={user.name || "User"}
                                fill
                                sizes="40px"
                                unoptimized
                                className="object-cover"
                              />
                            )}
                          </div>

                          <span className="font-medium text-[#3D2439]">
                            {user.name}
                          </span>
                        </div>
                      </td>

                      <td className="px-5 py-4 text-sm text-[#6F626D]">
                        {user.email}
                      </td>

                      <td className="px-5 py-4">
                        <span className="text-sm font-medium text-[#3D2439] capitalize">
                          {user.role || "user"}
                        </span>
                      </td>

                      <td className="px-5 py-4 text-sm text-[#6F626D] whitespace-nowrap">
                        {formatDate(user.createdAt)}
                      </td>

                      <td className="px-5 py-4">
                        {user.banned ? (
                          <span className="text-sm text-red-600 font-medium">
                            <ShieldBan size={16} className="inline mr-1" />
                            Blocked
                          </span>
                        ) : (
                          <span className="text-sm text-green-700 font-medium">
                            <ShieldCheck size={16} className="inline mr-1" />
                            Active
                          </span>
                        )}
                      </td>

                      <td className="px-5 py-4">
                        {user.role === "admin" ? (
                          <span className="text-xs text-[#8B7D89]">
                            Admin
                          </span>
                        ) : (
                          <button
                            onClick={() => handleUserStatus(user)}
                            disabled={updatingId === user._id}
                            className={`px-4 py-2 rounded-lg text-sm font-medium transition disabled:opacity-50 disabled:cursor-not-allowed ${
                              user.banned
                                ? "bg-green-50 text-green-700 hover:bg-green-100"
                                : "bg-red-50 text-red-600 hover:bg-red-100"
                            }`}
                          >
                            {updatingId === user._id
                              ? "Updating..."
                              : user.banned
                                ? "Unblock"
                                : "Block"}
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminUsers;

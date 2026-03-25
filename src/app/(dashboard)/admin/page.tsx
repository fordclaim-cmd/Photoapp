"use client";

import { useState } from "react";
import { useApi, apiPatch, apiPost } from "@/hooks/useApi";
import { Shield, Users, FolderOpen, Plus } from "lucide-react";
import Modal from "@/components/ui/Modal";

interface UserItem {
  id: string;
  name: string;
  email: string;
  role: "ADMIN" | "OFFICE" | "CREW";
  active: boolean;
  team?: { id: string; name: string } | null;
}

interface TeamItem {
  id: string;
  name: string;
  _count: { users: number; projects: number };
}

export default function AdminPage() {
  const { data: users, refetch: refetchUsers } = useApi<UserItem[]>("/api/users");
  const { data: teams, refetch: refetchTeams } = useApi<TeamItem[]>("/api/teams");
  const [tab, setTab] = useState<"users" | "teams">("users");
  const [showAddTeam, setShowAddTeam] = useState(false);
  const [newTeamName, setNewTeamName] = useState("");

  const handleRoleChange = async (userId: string, role: string) => {
    await apiPatch("/api/users", { userId, role });
    refetchUsers();
  };

  const handleToggleActive = async (userId: string, active: boolean) => {
    await apiPatch("/api/users", { userId, active: !active });
    refetchUsers();
  };

  const handleCreateTeam = async () => {
    if (!newTeamName.trim()) return;
    await apiPost("/api/teams", { name: newTeamName });
    setNewTeamName("");
    setShowAddTeam(false);
    refetchTeams();
  };

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <div className="flex items-center gap-2 mb-6">
        <Shield className="h-6 w-6 text-brand-600" />
        <h1 className="text-2xl font-bold">Admin Dashboard</h1>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
        <div className="card p-4">
          <div className="text-2xl font-bold">{users?.length || 0}</div>
          <div className="text-sm text-gray-500">Users</div>
        </div>
        <div className="card p-4">
          <div className="text-2xl font-bold">{teams?.length || 0}</div>
          <div className="text-sm text-gray-500">Teams</div>
        </div>
        <div className="card p-4">
          <div className="text-2xl font-bold">
            {users?.filter((u) => u.active).length || 0}
          </div>
          <div className="text-sm text-gray-500">Active Users</div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 mb-6 border-b border-gray-200">
        <button
          onClick={() => setTab("users")}
          className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 ${
            tab === "users"
              ? "border-brand-600 text-brand-700"
              : "border-transparent text-gray-500"
          }`}
        >
          <Users className="h-4 w-4" /> Users
        </button>
        <button
          onClick={() => setTab("teams")}
          className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 ${
            tab === "teams"
              ? "border-brand-600 text-brand-700"
              : "border-transparent text-gray-500"
          }`}
        >
          <FolderOpen className="h-4 w-4" /> Teams
        </button>
      </div>

      {tab === "users" && (
        <div className="card overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="text-left px-4 py-3 text-sm font-medium text-gray-500">
                  Name
                </th>
                <th className="text-left px-4 py-3 text-sm font-medium text-gray-500">
                  Email
                </th>
                <th className="text-left px-4 py-3 text-sm font-medium text-gray-500">
                  Role
                </th>
                <th className="text-left px-4 py-3 text-sm font-medium text-gray-500">
                  Team
                </th>
                <th className="text-left px-4 py-3 text-sm font-medium text-gray-500">
                  Status
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {users?.map((user) => (
                <tr key={user.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-sm font-medium">
                    {user.name}
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-500">
                    {user.email}
                  </td>
                  <td className="px-4 py-3">
                    <select
                      value={user.role}
                      onChange={(e) => handleRoleChange(user.id, e.target.value)}
                      className="text-sm border rounded px-2 py-1"
                    >
                      <option value="ADMIN">Admin</option>
                      <option value="OFFICE">Office</option>
                      <option value="CREW">Crew</option>
                    </select>
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-500">
                    {user.team?.name || "—"}
                  </td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => handleToggleActive(user.id, user.active)}
                      className={`text-xs px-2 py-1 rounded-full font-medium ${
                        user.active
                          ? "bg-green-100 text-green-700"
                          : "bg-red-100 text-red-700"
                      }`}
                    >
                      {user.active ? "Active" : "Inactive"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === "teams" && (
        <div>
          <button
            onClick={() => setShowAddTeam(true)}
            className="btn-primary flex items-center gap-2 mb-4"
          >
            <Plus className="h-4 w-4" /> New Team
          </button>
          <div className="grid gap-4 md:grid-cols-2">
            {teams?.map((team) => (
              <div key={team.id} className="card p-4">
                <h3 className="font-semibold">{team.name}</h3>
                <div className="flex gap-4 mt-2 text-sm text-gray-500">
                  <span>{team._count.users} members</span>
                  <span>{team._count.projects} projects</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <Modal
        open={showAddTeam}
        onClose={() => setShowAddTeam(false)}
        title="Create Team"
      >
        <div className="space-y-4">
          <input
            type="text"
            value={newTeamName}
            onChange={(e) => setNewTeamName(e.target.value)}
            placeholder="Team name"
            className="input"
            onKeyDown={(e) => e.key === "Enter" && handleCreateTeam()}
          />
          <div className="flex justify-end gap-2">
            <button
              onClick={() => setShowAddTeam(false)}
              className="btn-secondary"
            >
              Cancel
            </button>
            <button onClick={handleCreateTeam} className="btn-primary">
              Create
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

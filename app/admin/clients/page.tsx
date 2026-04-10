"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  FiAlertCircle,
  FiBell,
  FiCheckCircle,
  FiClock,
  FiCopy,
  FiExternalLink,
  FiInbox,
  FiMail,
  FiPlus,
  FiRefreshCw,
  FiSearch,
  FiUsers,
} from "react-icons/fi";

interface ClientPortal {
  id: string;
  clientName: string;
  company?: string;
  email: string;
  portalCode: string;
  isDemo?: boolean;
  active: boolean;
  createdAt: string;
}

interface PortalTask {
  id: string;
  portalId: string;
  title: string;
  description: string;
  priority: "low" | "medium" | "high";
  status: "pending" | "in-progress" | "done";
  dueDate?: string;
  createdAt: string;
  updatedAt: string;
}

interface PortalNotification {
  id: string;
  type: "task" | "portal" | "system";
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
  portalId?: string;
  taskId?: string;
}

interface EmailLog {
  id: string;
  to: string;
  subject: string;
  body: string;
  status: "queued" | "sent" | "failed";
  createdAt: string;
  portalId?: string;
  taskId?: string;
}

interface PortalSummary {
  totalPortals: number;
  totalTasks: number;
  pendingTasks: number;
  unreadNotifications: number;
  emailsQueued: number;
}

interface PortalAccess {
  clientName: string;
  portalCode: string;
  email: string;
  password: string;
}

interface PortalPayload {
  portals: ClientPortal[];
  tasks: PortalTask[];
  notifications: PortalNotification[];
  emailLogs: EmailLog[];
  summary: PortalSummary;
  demo?: PortalAccess;
}

type TaskStatusFilter = "all" | PortalTask["status"];
type TaskPriorityFilter = "all" | PortalTask["priority"];
type TaskSort = "newest" | "oldest" | "priority";
type NotificationFilter = "all" | "unread" | "read";

const statusColors: Record<PortalTask["status"], string> = {
  pending: "#f59e0b",
  "in-progress": "#3b82f6",
  done: "#22c55e",
};

const priorityColors: Record<PortalTask["priority"], string> = {
  low: "#6b7280",
  medium: "#f59e0b",
  high: "#ef4444",
};

const priorityRank: Record<PortalTask["priority"], number> = {
  high: 3,
  medium: 2,
  low: 1,
};

export default function AdminClientPortalsPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [data, setData] = useState<PortalPayload | null>(null);
  const [lastCreatedAccess, setLastCreatedAccess] = useState<PortalAccess | null>(null);
  const [lastResetAccess, setLastResetAccess] = useState<PortalAccess | null>(null);
  const [origin, setOrigin] = useState("");
  const [savingPortal, setSavingPortal] = useState(false);
  const [portalForm, setPortalForm] = useState({
    clientName: "",
    company: "",
    email: "",
    portalPassword: "",
  });
  const [portalSearch, setPortalSearch] = useState("");
  const [taskSearch, setTaskSearch] = useState("");
  const [taskStatusFilter, setTaskStatusFilter] = useState<TaskStatusFilter>("all");
  const [taskPriorityFilter, setTaskPriorityFilter] = useState<TaskPriorityFilter>("all");
  const [selectedPortalId, setSelectedPortalId] = useState<string>("all");
  const [taskSort, setTaskSort] = useState<TaskSort>("newest");
  const [notificationFilter, setNotificationFilter] = useState<NotificationFilter>("all");

  const fetchData = async (options?: { silent?: boolean }) => {
    if (options?.silent) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    try {
      const res = await fetch("/api/portal");
      if (!res.ok) throw new Error("Failed to load portal data");
      const payload = await res.json();
      setData(payload as PortalPayload);
      setError("");
    } catch {
      setError("Failed to load portal data.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    setOrigin(window.location.origin);

    fetch("/api/auth")
      .then((r) => r.json())
      .then((d) => {
        if (!d.authenticated) {
          router.replace("/admin");
          return;
        }
        fetchData();
      })
      .catch(() => {
        setError("Authentication check failed.");
        setLoading(false);
      });
  }, [router]);

  useEffect(() => {
    if (!successMessage) return;

    const timeout = window.setTimeout(() => {
      setSuccessMessage("");
    }, 2600);

    return () => window.clearTimeout(timeout);
  }, [successMessage]);

  const portalById = useMemo(() => {
    return new Map((data?.portals ?? []).map((portal) => [portal.id, portal]));
  }, [data?.portals]);

  const taskSummary = useMemo(() => {
    const tasks = data?.tasks ?? [];
    return {
      total: tasks.length,
      pending: tasks.filter((task) => task.status === "pending").length,
      inProgress: tasks.filter((task) => task.status === "in-progress").length,
      done: tasks.filter((task) => task.status === "done").length,
      highPriority: tasks.filter((task) => task.priority === "high").length,
    };
  }, [data?.tasks]);

  const demoPortal = useMemo(() => {
    if (!data?.portals?.length) return null;
    return data.portals.find((portal) => portal.isDemo) ?? data.portals[0];
  }, [data?.portals]);

  const visiblePortals = useMemo(() => {
    const query = portalSearch.trim().toLowerCase();
    const portals = [...(data?.portals ?? [])].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    );

    if (!query) return portals;

    return portals.filter((portal) => {
      const searchable = [portal.clientName, portal.company, portal.email, portal.portalCode]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return searchable.includes(query);
    });
  }, [data?.portals, portalSearch]);

  const visibleTasks = useMemo(() => {
    const query = taskSearch.trim().toLowerCase();
    let tasks = [...(data?.tasks ?? [])];

    if (selectedPortalId !== "all") {
      tasks = tasks.filter((task) => task.portalId === selectedPortalId);
    }

    if (taskStatusFilter !== "all") {
      tasks = tasks.filter((task) => task.status === taskStatusFilter);
    }

    if (taskPriorityFilter !== "all") {
      tasks = tasks.filter((task) => task.priority === taskPriorityFilter);
    }

    if (query) {
      tasks = tasks.filter((task) => {
        const portal = portalById.get(task.portalId);
        const searchable = [task.title, task.description, portal?.clientName, portal?.portalCode]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        return searchable.includes(query);
      });
    }

    return tasks.sort((a, b) => {
      if (taskSort === "priority") {
        if (priorityRank[b.priority] !== priorityRank[a.priority]) {
          return priorityRank[b.priority] - priorityRank[a.priority];
        }
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }

      const comparison = new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      return taskSort === "newest" ? comparison : -comparison;
    });
  }, [
    data?.tasks,
    taskSearch,
    selectedPortalId,
    taskStatusFilter,
    taskPriorityFilter,
    taskSort,
    portalById,
  ]);

  const visibleNotifications = useMemo(() => {
    const notes = [...(data?.notifications ?? [])];

    if (notificationFilter === "unread") {
      return notes.filter((note) => !note.read);
    }

    if (notificationFilter === "read") {
      return notes.filter((note) => note.read);
    }

    return notes;
  }, [data?.notifications, notificationFilter]);

  const handleCreatePortal = async (e: FormEvent) => {
    e.preventDefault();

    const clientName = portalForm.clientName.trim();
    const email = portalForm.email.trim();
    const portalPassword = portalForm.portalPassword.trim();

    if (!clientName || !email) {
      setError("Client name and email are required.");
      return;
    }

    setSavingPortal(true);
    try {
      const res = await fetch("/api/portal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "createPortal",
          clientName,
          company: portalForm.company.trim(),
          email,
          portalPassword,
        }),
      });

      const payload = await res.json();
      if (!res.ok) throw new Error(payload.error || "Failed to create portal");

      const accessPayload = payload?.access as { portalCode?: string; password?: string } | undefined;
      const nextAccess: PortalAccess | null =
        payload?.portal && accessPayload?.portalCode && accessPayload?.password
          ? {
              clientName: payload.portal.clientName,
              portalCode: accessPayload.portalCode,
              email: payload.portal.email,
              password: accessPayload.password,
            }
          : null;

      setPortalForm({ clientName: "", company: "", email: "", portalPassword: "" });
      setLastCreatedAccess(nextAccess);
      setLastResetAccess(null);
      setSuccessMessage(`Portal created for ${payload.portal?.clientName || "client"}.`);
      fetchData({ silent: true });
    } catch (err) {
      const message = err instanceof Error ? err.message : "Could not create portal";
      setError(message);
    } finally {
      setSavingPortal(false);
    }
  };

  const resetPortalPassword = async (portal: ClientPortal) => {
    const manualPassword = window.prompt(
      `Enter a new password for ${portal.clientName} (leave blank to auto-generate):`,
      "",
    );

    if (manualPassword === null) {
      return;
    }

    try {
      const res = await fetch("/api/portal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "resetPortalPassword",
          portalId: portal.id,
          portalPassword: manualPassword.trim(),
        }),
      });

      const payload = await res.json();
      if (!res.ok) {
        throw new Error(payload.error || "Failed to reset portal password");
      }

      const access = payload?.access as PortalAccess | undefined;
      if (access?.portalCode && access?.password) {
        setLastResetAccess(access);
      }

      setSuccessMessage(`Password reset for ${portal.clientName}.`);
      setError("");
      fetchData({ silent: true });
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to reset portal password";
      setError(message);
    }
  };

  const updateTaskStatus = async (taskId: string, status: PortalTask["status"]) => {
    try {
      const res = await fetch("/api/portal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "updateTaskStatus", taskId, status }),
      });
      if (!res.ok) throw new Error("Failed to update task status");
      setSuccessMessage("Task status updated.");
      fetchData({ silent: true });
    } catch {
      setError("Failed to update task status.");
    }
  };

  const markNotificationRead = async (notificationId: string) => {
    try {
      const res = await fetch("/api/portal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "markNotificationRead", notificationId }),
      });
      if (!res.ok) throw new Error("Failed to update notification");
      setSuccessMessage("Notification marked as read.");
      fetchData({ silent: true });
    } catch {
      setError("Failed to update notification state.");
    }
  };

  const markAllRead = async () => {
    try {
      const res = await fetch("/api/portal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "markNotificationRead", markAll: true }),
      });
      if (!res.ok) throw new Error("Failed to mark notifications as read");
      setSuccessMessage("All notifications marked as read.");
      fetchData({ silent: true });
    } catch {
      setError("Failed to mark notifications as read.");
    }
  };

  const copyValue = async (value: string, label: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setSuccessMessage(`${label} copied.`);
    } catch {
      setError(`Could not copy ${label.toLowerCase()}.`);
    }
  };

  const refreshDashboard = async () => {
    await fetchData({ silent: true });
  };

  const formatDate = (value?: string) => {
    if (!value) return "No date";
    const parsed = new Date(value);
    if (Number.isNaN(parsed.getTime())) return value;
    return parsed.toLocaleDateString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const renderTaskStatusAction = (task: PortalTask, status: PortalTask["status"], label: string) => {
    const isActive = task.status === status;
    return (
      <button
        type="button"
        onClick={() => updateTaskStatus(task.id, status)}
        className="rounded-md border px-2.5 py-1 text-[11px] font-semibold transition"
        style={{
          borderColor: isActive ? `${statusColors[status]}99` : "rgba(255,255,255,0.1)",
          background: isActive ? `${statusColors[status]}1f` : "rgba(255,255,255,0.03)",
          color: isActive ? statusColors[status] : "#bbb",
        }}
      >
        {label}
      </button>
    );
  };

  const topPortalsByTaskCount = useMemo(() => {
    const taskCountByPortal = new Map<string, number>();
    (data?.tasks ?? []).forEach((task) => {
      taskCountByPortal.set(task.portalId, (taskCountByPortal.get(task.portalId) || 0) + 1);
    });

    return [...(data?.portals ?? [])]
      .map((portal) => ({
        ...portal,
        taskCount: taskCountByPortal.get(portal.id) || 0,
      }))
      .sort((a, b) => b.taskCount - a.taskCount)
      .slice(0, 4);
  }, [data?.portals, data?.tasks]);

  const unreadCount = useMemo(
    () => (data?.notifications ?? []).filter((note) => !note.read).length,
    [data?.notifications],
  );

  const queuedEmails = useMemo(
    () => (data?.emailLogs ?? []).filter((email) => email.status === "queued").length,
    [data?.emailLogs],
  );

  const selectedPortalName = selectedPortalId === "all" ? "All clients" : portalById.get(selectedPortalId)?.clientName || "Unknown";

  const pendingVisibleTasks = visibleTasks.filter((task) => task.status === "pending").length;
  const inProgressVisibleTasks = visibleTasks.filter((task) => task.status === "in-progress").length;
  const doneVisibleTasks = visibleTasks.filter((task) => task.status === "done").length;

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] text-white flex items-center justify-center">
        <div className="w-8 h-8 rounded-full border-2 border-[#d4a853]/25 border-t-[#d4a853] animate-spin" />
      </div>
    );
  }

  if (!data) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] text-white p-6">
        <p className="text-red-300">{error || "Could not load client portal manager."}</p>
        <Link href="/admin/dashboard" className="text-[#d4a853] text-sm mt-4 inline-block">
          Back to Dashboard
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-[#d4a853] mb-2">Admin Operations Hub</p>
            <h1 className="text-2xl sm:text-3xl font-bold">Client Portals & Task Center</h1>
            <p className="text-[#777] text-sm mt-1 max-w-2xl">
              Create portal access, monitor delivery tasks, and keep communication events organized in one professional workspace.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={refreshDashboard}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/12 bg-white/5 px-3 py-2 text-xs font-semibold text-[#ddd]"
            >
              <FiRefreshCw size={13} className={refreshing ? "animate-spin" : ""} />
              {refreshing ? "Refreshing" : "Refresh"}
            </button>
            <a
              href="/client-portal"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#d4a853]/30 bg-[#d4a853]/12 px-3 py-2 text-xs font-semibold text-[#d4a853]"
            >
              <FiExternalLink size={13} />
              Open Client Portal
            </a>
            <Link
              href="/admin/dashboard"
              className="inline-flex items-center rounded-lg border border-white/12 bg-white/5 px-3 py-2 text-xs font-semibold text-[#ddd]"
            >
              Back to Dashboard
            </Link>
          </div>
        </div>

        {error && (
          <div className="mb-4 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-200">
            {error}
          </div>
        )}
        {successMessage && (
          <div className="mb-4 rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200">
            {successMessage}
          </div>
        )}

        <div className="grid grid-cols-2 lg:grid-cols-6 gap-3 mb-6">
          <StatCard icon={<FiUsers size={16} />} label="Portals" value={data.summary.totalPortals} />
          <StatCard icon={<FiInbox size={16} />} label="Tasks" value={taskSummary.total} />
          <StatCard icon={<FiClock size={16} />} label="Pending" value={taskSummary.pending} />
          <StatCard icon={<FiCheckCircle size={16} />} label="Done" value={taskSummary.done} />
          <StatCard icon={<FiBell size={16} />} label="Unread" value={unreadCount} />
          <StatCard icon={<FiMail size={16} />} label="Queued Emails" value={queuedEmails} />
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
          <section className="xl:col-span-4 rounded-2xl border border-white/10 bg-[#101010] p-4 sm:p-5">
            <h2 className="text-sm uppercase tracking-[0.16em] text-[#d4a853] mb-4">Create Client Portal</h2>
            <form onSubmit={handleCreatePortal} className="space-y-3">
              <input
                value={portalForm.clientName}
                onChange={(e) => setPortalForm({ ...portalForm, clientName: e.target.value })}
                placeholder="Client Name"
                required
                className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm outline-none"
              />
              <input
                value={portalForm.company}
                onChange={(e) => setPortalForm({ ...portalForm, company: e.target.value })}
                placeholder="Company (optional)"
                className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm outline-none"
              />
              <input
                value={portalForm.email}
                onChange={(e) => setPortalForm({ ...portalForm, email: e.target.value })}
                placeholder="Client Email"
                required
                type="email"
                className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm outline-none"
              />
              <input
                value={portalForm.portalPassword}
                onChange={(e) => setPortalForm({ ...portalForm, portalPassword: e.target.value })}
                placeholder="Portal Password (optional, auto-generated if empty)"
                type="text"
                className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm outline-none"
              />
              <button
                type="submit"
                disabled={savingPortal}
                className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-[#d4a853] to-[#b8923e] text-[#0a0a0a] font-semibold text-sm px-4 py-2"
              >
                <FiPlus size={14} />
                {savingPortal ? "Creating..." : "Create Portal"}
              </button>
            </form>

            {lastCreatedAccess && (
              <div className="mt-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3">
                <p className="text-[11px] uppercase tracking-[0.14em] text-emerald-300 mb-2">Latest Portal Access</p>
                <p className="text-sm text-white font-semibold">{lastCreatedAccess.clientName}</p>
                <p className="text-xs text-emerald-100 mt-1">Code: {lastCreatedAccess.portalCode}</p>
                <p className="text-xs text-emerald-100">Password: {lastCreatedAccess.password}</p>
                <div className="flex flex-wrap gap-2 mt-3">
                  <button
                    type="button"
                    onClick={() => copyValue(lastCreatedAccess.portalCode, "Portal code")}
                    className="inline-flex items-center gap-1.5 rounded-md border border-emerald-200/30 bg-emerald-100/10 px-2.5 py-1.5 text-[11px] text-emerald-100"
                  >
                    <FiCopy size={11} />
                    Copy Code
                  </button>
                  <button
                    type="button"
                    onClick={() => copyValue(lastCreatedAccess.password, "Portal password")}
                    className="inline-flex items-center gap-1.5 rounded-md border border-emerald-200/30 bg-emerald-100/10 px-2.5 py-1.5 text-[11px] text-emerald-100"
                  >
                    <FiCopy size={11} />
                    Copy Password
                  </button>
                </div>
              </div>
            )}

            {lastResetAccess && (
              <div className="mt-4 rounded-xl border border-blue-500/30 bg-blue-500/10 p-3">
                <p className="text-[11px] uppercase tracking-[0.14em] text-blue-300 mb-2">Latest Password Reset</p>
                <p className="text-sm text-white font-semibold">{lastResetAccess.clientName}</p>
                <p className="text-xs text-blue-100 mt-1">Code: {lastResetAccess.portalCode}</p>
                <p className="text-xs text-blue-100">Password: {lastResetAccess.password}</p>
                <div className="flex flex-wrap gap-2 mt-3">
                  <button
                    type="button"
                    onClick={() => copyValue(lastResetAccess.portalCode, "Portal code")}
                    className="inline-flex items-center gap-1.5 rounded-md border border-blue-200/30 bg-blue-100/10 px-2.5 py-1.5 text-[11px] text-blue-100"
                  >
                    <FiCopy size={11} />
                    Copy Code
                  </button>
                  <button
                    type="button"
                    onClick={() => copyValue(lastResetAccess.password, "Portal password")}
                    className="inline-flex items-center gap-1.5 rounded-md border border-blue-200/30 bg-blue-100/10 px-2.5 py-1.5 text-[11px] text-blue-100"
                  >
                    <FiCopy size={11} />
                    Copy Password
                  </button>
                </div>
              </div>
            )}

            <div className="mt-6 rounded-xl border border-white/8 bg-white/3 p-3">
              <h3 className="text-xs uppercase tracking-[0.14em] text-[#777] mb-2">Client Portal URL</h3>
              <p className="text-xs text-[#bbb] break-all">{origin ? `${origin}/client-portal` : "/client-portal"}</p>
            </div>

            {demoPortal && (
              <div className="mt-4 rounded-xl border border-[#d4a853]/25 bg-[#d4a853]/8 p-3">
                <p className="text-[11px] uppercase tracking-[0.16em] text-[#d4a853] mb-2">Ready-To-Use Demo Access</p>
                <p className="text-sm font-semibold text-white">{demoPortal.clientName}</p>
                <p className="text-xs text-[#ddd] mt-1">Code: {demoPortal.portalCode}</p>
                <p className="text-xs text-[#ddd]">Email: {demoPortal.email}</p>
                {data.demo?.password && <p className="text-xs text-[#ddd]">Password: {data.demo.password}</p>}
                <div className="flex flex-wrap gap-2 mt-3">
                  <button
                    type="button"
                    onClick={() => copyValue(demoPortal.portalCode, "Portal code")}
                    className="inline-flex items-center gap-1.5 rounded-md border border-white/12 bg-white/6 px-2.5 py-1.5 text-[11px] text-[#ddd]"
                  >
                    <FiCopy size={11} />
                    Copy Code
                  </button>
                  <button
                    type="button"
                    onClick={() => copyValue(demoPortal.email, "Portal email")}
                    className="inline-flex items-center gap-1.5 rounded-md border border-white/12 bg-white/6 px-2.5 py-1.5 text-[11px] text-[#ddd]"
                  >
                    <FiCopy size={11} />
                    Copy Email
                  </button>
                  {data.demo?.password && (
                    <button
                      type="button"
                      onClick={() => copyValue(data.demo?.password || "", "Demo portal password")}
                      className="inline-flex items-center gap-1.5 rounded-md border border-white/12 bg-white/6 px-2.5 py-1.5 text-[11px] text-[#ddd]"
                    >
                      <FiCopy size={11} />
                      Copy Password
                    </button>
                  )}
                </div>
              </div>
            )}
          </section>

          <section className="xl:col-span-8 rounded-2xl border border-white/10 bg-[#101010] p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
              <h2 className="text-sm uppercase tracking-[0.16em] text-[#d4a853]">Portal Directory</h2>
              <div className="relative w-full sm:w-64">
                <FiSearch size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#777]" />
                <input
                  type="text"
                  value={portalSearch}
                  onChange={(e) => setPortalSearch(e.target.value)}
                  placeholder="Search client, company, code"
                  className="w-full rounded-lg border border-white/12 bg-white/5 py-2 pl-8 pr-3 text-xs text-white outline-none"
                />
              </div>
            </div>

            <p className="text-xs text-[#777] mb-3">
              Showing {visiblePortals.length} of {data.portals.length} portals
            </p>

            <div className="space-y-3 max-h-[430px] overflow-auto pr-1">
              {visiblePortals.length === 0 && (
                <div className="rounded-xl border border-white/8 bg-white/3 px-4 py-5 text-sm text-[#9a9a9a]">
                  No portals match your search yet.
                </div>
              )}

              {visiblePortals.map((portal) => (
                <div key={portal.id} className="rounded-xl border border-white/8 bg-white/3 px-3 py-3">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-sm font-semibold">{portal.clientName}</p>
                        {portal.isDemo && (
                          <span className="rounded-full border border-[#d4a853]/40 bg-[#d4a853]/12 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#d4a853]">
                            Demo
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[#999] mt-1">
                        {portal.company || "Independent"} · {portal.email}
                      </p>
                      <p className="text-[11px] text-[#777] mt-1">Created {formatDate(portal.createdAt)}</p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => copyValue(portal.portalCode, "Portal code")}
                        className="inline-flex items-center gap-1 rounded-md border border-white/12 bg-white/5 text-[#ddd] text-xs px-2 py-1"
                      >
                        <FiCopy size={11} />
                        {portal.portalCode}
                      </button>
                      <button
                        type="button"
                        onClick={() => copyValue(portal.email, "Portal email")}
                        className="inline-flex items-center gap-1 rounded-md border border-white/12 bg-white/5 text-[#ddd] text-xs px-2 py-1"
                      >
                        <FiCopy size={11} />
                        Email
                      </button>
                      <a
                        href="/client-portal"
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 rounded-md border border-[#d4a853]/30 bg-[#d4a853]/10 text-[#d4a853] text-xs px-2 py-1"
                      >
                        <FiExternalLink size={11} />
                        Open
                      </a>
                      <button
                        type="button"
                        onClick={() => resetPortalPassword(portal)}
                        className="inline-flex items-center gap-1 rounded-md border border-blue-500/30 bg-blue-500/10 text-blue-200 text-xs px-2 py-1"
                      >
                        Reset Password
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        <section className="mt-6 rounded-2xl border border-white/10 bg-[#101010] p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div>
              <h2 className="text-sm uppercase tracking-[0.16em] text-[#d4a853]">Task Operations</h2>
              <p className="text-xs text-[#777] mt-1">{selectedPortalName} · {visibleTasks.length} visible tasks</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <MiniSummary label="Pending" value={pendingVisibleTasks} tone="amber" />
              <MiniSummary label="In Progress" value={inProgressVisibleTasks} tone="blue" />
              <MiniSummary label="Done" value={doneVisibleTasks} tone="green" />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-2 mb-4">
            <div className="relative xl:col-span-2">
              <FiSearch size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#777]" />
              <input
                type="text"
                value={taskSearch}
                onChange={(e) => setTaskSearch(e.target.value)}
                placeholder="Search title, description, portal"
                className="w-full rounded-lg border border-white/12 bg-white/5 py-2 pl-8 pr-3 text-xs text-white outline-none"
              />
            </div>
            <select
              value={selectedPortalId}
              onChange={(e) => setSelectedPortalId(e.target.value)}
              className="rounded-lg border border-white/12 bg-white/5 px-3 py-2 text-xs text-white outline-none"
            >
              <option value="all">All clients</option>
              {data.portals.map((portal) => (
                <option key={portal.id} value={portal.id}>
                  {portal.clientName}
                </option>
              ))}
            </select>
            <select
              value={taskStatusFilter}
              onChange={(e) => setTaskStatusFilter(e.target.value as TaskStatusFilter)}
              className="rounded-lg border border-white/12 bg-white/5 px-3 py-2 text-xs text-white outline-none"
            >
              <option value="all">All statuses</option>
              <option value="pending">Pending</option>
              <option value="in-progress">In progress</option>
              <option value="done">Done</option>
            </select>
            <select
              value={taskPriorityFilter}
              onChange={(e) => setTaskPriorityFilter(e.target.value as TaskPriorityFilter)}
              className="rounded-lg border border-white/12 bg-white/5 px-3 py-2 text-xs text-white outline-none"
            >
              <option value="all">All priorities</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
            <select
              value={taskSort}
              onChange={(e) => setTaskSort(e.target.value as TaskSort)}
              className="rounded-lg border border-white/12 bg-white/5 px-3 py-2 text-xs text-white outline-none"
            >
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
              <option value="priority">Highest priority first</option>
            </select>
          </div>

          <div className="space-y-3 max-h-[470px] overflow-auto pr-1">
            {visibleTasks.length === 0 && (
              <div className="rounded-xl border border-white/8 bg-white/3 px-4 py-5 text-sm text-[#9a9a9a]">
                No tasks match your current filters.
              </div>
            )}

            {visibleTasks.map((task) => {
              const portal = portalById.get(task.portalId);
              return (
                <div key={task.id} className="rounded-xl border border-white/8 bg-white/3 p-3">
                  <div className="flex flex-wrap items-start justify-between gap-3 mb-2">
                    <div>
                      <p className="text-sm font-semibold">{task.title}</p>
                      <p className="text-[11px] text-[#888] mt-1">
                        {portal?.clientName || "Unknown client"} · Updated {formatDate(task.updatedAt)}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span
                        className="text-[10px] px-2 py-0.5 rounded-full uppercase tracking-[0.12em] font-semibold"
                        style={{
                          background: `${priorityColors[task.priority]}22`,
                          color: priorityColors[task.priority],
                          border: `1px solid ${priorityColors[task.priority]}55`,
                        }}
                      >
                        {task.priority}
                      </span>
                      <span
                        className="text-[10px] px-2 py-0.5 rounded-full uppercase tracking-[0.12em] font-semibold"
                        style={{
                          background: `${statusColors[task.status]}20`,
                          color: statusColors[task.status],
                          border: `1px solid ${statusColors[task.status]}55`,
                        }}
                      >
                        {task.status.replace("-", " ")}
                      </span>
                    </div>
                  </div>

                  <p className="text-xs text-[#b8b8b8] mb-3">{task.description || "No description provided."}</p>

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-[11px] text-[#777]">
                      Due: {task.dueDate ? formatDate(task.dueDate) : "Not specified"}
                    </p>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {renderTaskStatusAction(task, "pending", "Pending")}
                      {renderTaskStatusAction(task, "in-progress", "In Progress")}
                      {renderTaskStatusAction(task, "done", "Done")}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 mt-6">
          <section className="xl:col-span-7 rounded-2xl border border-white/10 bg-[#101010] p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
              <h2 className="text-sm uppercase tracking-[0.16em] text-[#d4a853]">Notifications</h2>
              <div className="flex items-center gap-2">
                <select
                  value={notificationFilter}
                  onChange={(e) => setNotificationFilter(e.target.value as NotificationFilter)}
                  className="rounded-md border border-white/12 bg-white/5 px-2 py-1 text-xs text-white outline-none"
                >
                  <option value="all">All</option>
                  <option value="unread">Unread</option>
                  <option value="read">Read</option>
                </select>
                <button
                  type="button"
                  onClick={markAllRead}
                  className="text-xs rounded-md border border-white/12 bg-white/5 px-2 py-1 text-[#ccc]"
                >
                  Mark all read
                </button>
              </div>
            </div>

            <div className="space-y-3 max-h-[280px] overflow-auto pr-1">
              {visibleNotifications.length === 0 && (
                <div className="rounded-xl border border-white/8 bg-white/3 px-4 py-5 text-sm text-[#9a9a9a]">
                  No notifications in this filter.
                </div>
              )}

              {visibleNotifications.map((note) => (
                <div
                  key={note.id}
                  className="rounded-xl border p-3"
                  style={{
                    borderColor: note.read ? "rgba(255,255,255,0.08)" : "rgba(212,168,83,0.3)",
                    background: note.read ? "rgba(255,255,255,0.02)" : "rgba(212,168,83,0.08)",
                  }}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-semibold">{note.title}</p>
                        {!note.read && <FiAlertCircle size={14} className="text-[#d4a853]" />}
                      </div>
                      <p className="text-xs text-[#888] mt-1">{note.message}</p>
                      <p className="text-[11px] text-[#666] mt-2">{formatDate(note.createdAt)}</p>
                    </div>
                    {!note.read && (
                      <button
                        type="button"
                        onClick={() => markNotificationRead(note.id)}
                        className="text-xs px-2 py-1 rounded-md border border-[#d4a853]/35 bg-[#d4a853]/12 text-[#d4a853]"
                      >
                        Read
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="xl:col-span-5 rounded-2xl border border-white/10 bg-[#101010] p-4 sm:p-5">
            <h2 className="text-sm uppercase tracking-[0.16em] text-[#d4a853] mb-3">Email Log</h2>
            <div className="space-y-2 max-h-[280px] overflow-auto pr-1 mb-4">
              {data.emailLogs.length === 0 && (
                <div className="rounded-xl border border-white/8 bg-white/3 px-4 py-5 text-sm text-[#9a9a9a]">
                  No email events yet.
                </div>
              )}

              {data.emailLogs.map((email) => (
                <div key={email.id} className="rounded-lg border border-white/8 bg-white/3 px-3 py-2.5">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <p className="text-xs text-[#ddd] font-semibold truncate">{email.subject}</p>
                    <span
                      className="text-[10px] uppercase rounded-full px-2 py-0.5 border"
                      style={{
                        color:
                          email.status === "sent"
                            ? "#22c55e"
                            : email.status === "failed"
                              ? "#ef4444"
                              : "#f59e0b",
                        borderColor:
                          email.status === "sent"
                            ? "#22c55e55"
                            : email.status === "failed"
                              ? "#ef444455"
                              : "#f59e0b55",
                        background:
                          email.status === "sent"
                            ? "#22c55e1a"
                            : email.status === "failed"
                              ? "#ef44441a"
                              : "#f59e0b1a",
                      }}
                    >
                      {email.status}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#888] truncate">to {email.to}</p>
                  <p className="text-[11px] text-[#666] mt-1">{formatDate(email.createdAt)}</p>
                </div>
              ))}
            </div>

            <h3 className="text-xs uppercase tracking-[0.14em] text-[#777] mb-2">Top Active Clients</h3>
            <div className="space-y-2">
              {topPortalsByTaskCount.length === 0 && (
                <div className="rounded-lg border border-white/8 bg-white/3 px-3 py-3 text-xs text-[#8f8f8f]">
                  Activity metrics will appear once tasks are created.
                </div>
              )}
              {topPortalsByTaskCount.map((portal) => (
                <div key={portal.id} className="rounded-lg border border-white/8 bg-white/3 px-3 py-2 text-xs flex items-center justify-between gap-2">
                  <span className="text-[#ddd] truncate">{portal.clientName}</span>
                  <span className="text-[#777]">{portal.taskCount} tasks</span>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

function StatCard({ icon, label, value }: { icon: React.ReactNode; label: string; value: number }) {
  return (
    <div className="rounded-xl border border-white/10 bg-[#101010] px-3 py-3">
      <div className="inline-flex items-center justify-center w-7 h-7 rounded-md bg-[#d4a853]/12 text-[#d4a853] mb-2">
        {icon}
      </div>
      <p className="text-lg font-bold leading-none">{value}</p>
      <p className="text-[11px] text-[#777] mt-1 uppercase tracking-[0.12em]">{label}</p>
    </div>
  );
}

function MiniSummary({
  label,
  value,
  tone,
}: {
  label: string;
  value: number;
  tone: "amber" | "blue" | "green";
}) {
  const tones = {
    amber: {
      border: "rgba(245,158,11,0.45)",
      background: "rgba(245,158,11,0.12)",
      text: "#f59e0b",
    },
    blue: {
      border: "rgba(59,130,246,0.45)",
      background: "rgba(59,130,246,0.12)",
      text: "#60a5fa",
    },
    green: {
      border: "rgba(34,197,94,0.45)",
      background: "rgba(34,197,94,0.12)",
      text: "#4ade80",
    },
  };

  return (
    <div
      className="rounded-md border px-2.5 py-1.5 text-[11px]"
      style={{
        borderColor: tones[tone].border,
        background: tones[tone].background,
      }}
    >
      <span className="text-[#9c9c9c] uppercase tracking-[0.1em]">{label}</span>{" "}
      <span style={{ color: tones[tone].text }} className="font-semibold">
        {value}
      </span>
    </div>
  );
}

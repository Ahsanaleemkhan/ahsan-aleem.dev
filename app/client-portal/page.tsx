"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  FiArrowLeft,
  FiCheckCircle,
  FiClock,
  FiCopy,
  FiPlus,
  FiRefreshCw,
  FiSearch,
  FiSend,
} from "react-icons/fi";

type TaskPriority = "low" | "medium" | "high";
type TaskStatus = "pending" | "in-progress" | "done";

interface PortalInfo {
  id: string;
  clientName: string;
  company?: string;
  email: string;
  portalCode: string;
}

interface PortalTask {
  id: string;
  portalId: string;
  title: string;
  description: string;
  priority: TaskPriority;
  status: TaskStatus;
  dueDate?: string;
  createdAt: string;
  updatedAt: string;
}

interface DemoCredentials {
  clientName: string;
  portalCode: string;
  email: string;
  password?: string;
}

type TaskFilter = "all" | TaskStatus;
type TaskSort = "newest" | "oldest" | "due-soon";

const statusColors: Record<TaskStatus, string> = {
  pending: "#f59e0b",
  "in-progress": "#3b82f6",
  done: "#22c55e",
};

const priorityColors: Record<TaskPriority, string> = {
  low: "#6b7280",
  medium: "#f59e0b",
  high: "#ef4444",
};

export default function ClientPortalPage() {
  const [portalCode, setPortalCode] = useState("");
  const [email, setEmail] = useState("");
  const [portalPassword, setPortalPassword] = useState("");
  const [portal, setPortal] = useState<PortalInfo | null>(null);
  const [tasks, setTasks] = useState<PortalTask[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingDemo, setLoadingDemo] = useState(true);
  const [demoCredentials, setDemoCredentials] = useState<DemoCredentials | null>(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [taskFilter, setTaskFilter] = useState<TaskFilter>("all");
  const [taskSort, setTaskSort] = useState<TaskSort>("newest");

  const [taskForm, setTaskForm] = useState({
    title: "",
    description: "",
    priority: "medium" as TaskPriority,
    dueDate: "",
  });

  const statusCounts = useMemo(() => {
    return tasks.reduce(
      (acc, task) => {
        acc.total += 1;
        acc[task.status] += 1;
        return acc;
      },
      {
        total: 0,
        pending: 0,
        "in-progress": 0,
        done: 0,
      } as Record<"total" | TaskStatus, number>,
    );
  }, [tasks]);

  const visibleTasks = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const filtered = tasks.filter((task) => {
      const matchesStatus = taskFilter === "all" || task.status === taskFilter;
      const matchesQuery =
        !query ||
        task.title.toLowerCase().includes(query) ||
        task.description.toLowerCase().includes(query) ||
        (task.dueDate ?? "").toLowerCase().includes(query);

      return matchesStatus && matchesQuery;
    });

    return filtered.sort((a, b) => {
      if (taskSort === "oldest") {
        return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      }

      if (taskSort === "due-soon") {
        const aDue = a.dueDate ? new Date(a.dueDate).getTime() : Number.POSITIVE_INFINITY;
        const bDue = b.dueDate ? new Date(b.dueDate).getTime() : Number.POSITIVE_INFINITY;

        if (aDue !== bDue) return aDue - bDue;
      }

      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }, [searchQuery, taskFilter, taskSort, tasks]);

  const loadPortal = async (code: string, password: string, portalEmail = "") => {
    const res = await fetch("/api/portal", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "portalLogin",
        portalCode: code,
        password,
        email: portalEmail,
      }),
    });
    const payload = await res.json();

    if (!res.ok) {
      throw new Error(payload.error || "Unable to access portal");
    }

    setPortal(payload.portal);
    setTasks(payload.tasks);
  };

  const copyText = async (value: string, label: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setSuccess(`${label} copied.`);
      setError("");
    } catch {
      setError(`Could not copy ${label.toLowerCase()}.`);
    }
  };

  const clearMessages = () => {
    setError("");
    setSuccess("");
  };

  const formatDate = (value: string) => {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "-";

    return new Intl.DateTimeFormat("en", {
      month: "short",
      day: "numeric",
      year: "numeric",
    }).format(date);
  };

  useEffect(() => {
    fetch("/api/portal?view=demo")
      .then((res) => res.json())
      .then((payload) => {
        if (payload?.success && payload?.demo) {
          setDemoCredentials(payload.demo as DemoCredentials);
          setPortalCode(payload.demo.portalCode);
          setEmail(payload.demo.email);
          setPortalPassword(payload.demo.password || "");
        }
      })
      .catch(() => {
        // Keep manual login available if demo fetch fails.
      })
      .finally(() => setLoadingDemo(false));
  }, []);

  useEffect(() => {
    if (!success) return;

    const timer = window.setTimeout(() => setSuccess(""), 3200);
    return () => window.clearTimeout(timer);
  }, [success]);

  const connectToPortal = async (code: string, password: string, portalEmail = "") => {
    setLoading(true);
    clearMessages();

    try {
      const normalizedCode = code.trim().toUpperCase();
      const normalizedPassword = password.trim();
      const normalizedEmail = portalEmail.trim().toLowerCase();

      await loadPortal(normalizedCode, normalizedPassword, normalizedEmail);
      setPortalCode(normalizedCode);
      setPortalPassword(normalizedPassword);
      setEmail(normalizedEmail);
      setTaskFilter("all");
      setSearchQuery("");
      setTaskSort("newest");
      setSuccess("Portal connected successfully.");
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to connect to portal";
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  const handleConnect = async (e: FormEvent) => {
    e.preventDefault();

    if (!portalCode.trim() || !portalPassword.trim()) {
      setError("Portal code and password are required.");
      return;
    }

    connectToPortal(portalCode, portalPassword, email);
  };

  const handleCreateTask = async (e: FormEvent) => {
    e.preventDefault();
    if (!portal) return;

    const title = taskForm.title.trim();
    const description = taskForm.description.trim();

    if (title.length < 3) {
      setError("Task title should be at least 3 characters.");
      return;
    }

    if (description && description.length < 10) {
      setError("Description should be at least 10 characters, or leave it empty.");
      return;
    }

    setLoading(true);
    clearMessages();

    try {
      const res = await fetch("/api/portal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "createTask",
          portalCode,
          password: portalPassword,
          email,
          title,
          description,
          priority: taskForm.priority,
          dueDate: taskForm.dueDate,
        }),
      });

      const payload = await res.json();
      if (!res.ok) {
        throw new Error(payload.error || "Failed to create task");
      }

      setTaskForm({ title: "", description: "", priority: "medium", dueDate: "" });
        await loadPortal(portalCode, portalPassword, email);
      setSuccess("Task submitted successfully.");
    } catch (err) {
      const message = err instanceof Error ? err.message : "Could not submit task";
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  const handleRefreshTasks = async () => {
    if (!portal) return;

    setRefreshing(true);
    clearMessages();

    try {
      await loadPortal(portalCode, portalPassword, email);
      setSuccess("Tasks refreshed.");
    } catch {
      setError("Could not refresh tasks right now.");
    } finally {
      setRefreshing(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
        <Link href="/" className="inline-flex items-center gap-2 text-sm text-[#777] hover:text-[#d4a853] transition-colors">
          <FiArrowLeft size={14} />
          Back to Portfolio
        </Link>

        <div className="mt-5 mb-8">
          <p className="text-xs tracking-[0.26em] uppercase text-[#d4a853]">Client Workspace</p>
          <h1 className="text-3xl sm:text-4xl font-bold mt-2">Client Portal</h1>
          <p className="text-[#777] text-sm mt-2">
            Organized task updates, clear status tracking, and a polished client delivery flow.
          </p>
        </div>

        {error && (
          <div className="rounded-xl border border-red-500/30 bg-red-500/10 text-red-200 text-sm px-4 py-3 mb-6">
            {error}
          </div>
        )}

        {success && (
          <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 text-emerald-200 text-sm px-4 py-3 mb-6">
            {success}
          </div>
        )}

        {!portal ? (
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 items-stretch">
            <div className="lg:col-span-3 rounded-2xl border border-white/10 bg-[#101010] p-5 sm:p-6">
              <p className="text-xs uppercase tracking-[0.16em] text-[#d4a853] mb-3">Secure Access</p>
              <form onSubmit={handleConnect} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs uppercase tracking-wider text-[#666]">Portal Code</label>
                  <input
                    value={portalCode}
                    onChange={(e) => setPortalCode(e.target.value.toUpperCase())}
                    placeholder="Portal Code (e.g., DEMO-001)"
                    required
                    className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm outline-none"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs uppercase tracking-wider text-[#666]">Portal Password</label>
                  <input
                    value={portalPassword}
                    onChange={(e) => setPortalPassword(e.target.value)}
                    placeholder="Enter portal password"
                    type="password"
                    required
                    className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm outline-none"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-[#d4a853] to-[#b8923e] px-4 py-2 text-sm font-semibold text-[#0a0a0a]"
                >
                  <FiSend size={14} />
                  {loading ? "Connecting..." : "Access Portal"}
                </button>
              </form>
            </div>

            <div className="lg:col-span-2 rounded-2xl border border-[#d4a853]/25 bg-[#d4a853]/8 p-5 sm:p-6">
              <p className="text-[11px] uppercase tracking-[0.14em] text-[#d4a853] mb-2">Instant Demo Access</p>
              {loadingDemo ? (
                <p className="text-sm text-[#888]">Preparing demo portal credentials...</p>
              ) : demoCredentials ? (
                <>
                  <p className="text-sm text-[#ddd]">
                    Client: <span className="text-white font-semibold">{demoCredentials.clientName}</span>
                  </p>
                  <p className="text-xs text-[#aaa] mt-1">Portal Code: {demoCredentials.portalCode}</p>
                  <p className="text-xs text-[#aaa]">Email: {demoCredentials.email}</p>
                  {demoCredentials.password ? (
                    <p className="text-xs text-[#aaa]">Password: {demoCredentials.password}</p>
                  ) : (
                    <p className="text-xs text-[#888]">Password is hidden by server policy. Enter it manually.</p>
                  )}
                  <div className="flex flex-wrap gap-2 mt-3">
                    <button
                      type="button"
                      onClick={() => {
                        setPortalCode(demoCredentials.portalCode);
                        setEmail(demoCredentials.email);
                        setPortalPassword(demoCredentials.password || "");
                      }}
                      className="inline-flex items-center gap-1.5 rounded-md border border-white/12 bg-white/6 px-3 py-1.5 text-xs text-[#ddd]"
                    >
                      <FiCopy size={12} />
                      Fill Demo Credentials
                    </button>
                    {demoCredentials.password && (
                      <button
                        type="button"
                        onClick={() =>
                          connectToPortal(demoCredentials.portalCode, demoCredentials.password || "", demoCredentials.email)
                        }
                        disabled={loading}
                        className="inline-flex items-center gap-1.5 rounded-md border border-[#d4a853]/35 bg-[#d4a853]/14 px-3 py-1.5 text-xs font-semibold text-[#d4a853]"
                      >
                        <FiSend size={12} />
                        Connect Demo Now
                      </button>
                    )}
                  </div>
                </>
              ) : (
                <p className="text-sm text-[#888]">Demo credentials are unavailable right now. Manual login still works.</p>
              )}
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="rounded-2xl border border-white/10 bg-[#101010] p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-[#d4a853] text-xs uppercase tracking-[0.18em]">Connected Portal</p>
                  <h2 className="text-xl font-semibold mt-1">{portal.clientName}</h2>
                  <p className="text-[#777] text-sm">{portal.company || "Independent"} · {portal.email}</p>
                  <div className="flex flex-wrap gap-2 mt-3">
                    <button
                      type="button"
                      onClick={() => copyText(portal.portalCode, "Portal code")}
                      className="text-[11px] rounded-md border border-white/12 bg-white/5 px-2.5 py-1.5 text-[#ccc]"
                    >
                      Copy Code: {portal.portalCode}
                    </button>
                    <button
                      type="button"
                      onClick={() => copyText(portal.email, "Portal email")}
                      className="text-[11px] rounded-md border border-white/12 bg-white/5 px-2.5 py-1.5 text-[#ccc]"
                    >
                      Copy Email
                    </button>
                  </div>
                </div>

                <div className="flex gap-2 flex-wrap">
                  <button
                    type="button"
                    onClick={handleRefreshTasks}
                    disabled={refreshing}
                    className="text-xs rounded-md border border-[#d4a853]/35 bg-[#d4a853]/14 px-3 py-2 text-[#d4a853] inline-flex items-center gap-1.5"
                  >
                    <FiRefreshCw size={12} className={refreshing ? "animate-spin" : ""} />
                    {refreshing ? "Refreshing..." : "Refresh Tasks"}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPortal(null);
                      setTasks([]);
                      setSearchQuery("");
                      setTaskFilter("all");
                      setTaskSort("newest");
                      setPortalPassword("");
                      clearMessages();
                    }}
                    className="text-xs rounded-md border border-white/12 bg-white/5 px-3 py-2 text-[#ccc]"
                  >
                    Disconnect
                  </button>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <SummaryCard label="Total Tasks" value={statusCounts.total} />
              <SummaryCard label="Pending" value={statusCounts.pending} accent={statusColors.pending} />
              <SummaryCard label="In Progress" value={statusCounts["in-progress"]} accent={statusColors["in-progress"]} />
              <SummaryCard label="Completed" value={statusCounts.done} accent={statusColors.done} />
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
              <section className="rounded-2xl border border-white/10 bg-[#101010] p-5 sm:p-6 xl:col-span-1">
                <h3 className="text-sm uppercase tracking-[0.16em] text-[#d4a853] mb-4">Assign Daily Task</h3>
                <form onSubmit={handleCreateTask} className="space-y-3">
                  <input
                    value={taskForm.title}
                    onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })}
                    placeholder="Task title"
                    required
                    className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm outline-none"
                  />
                  <textarea
                    value={taskForm.description}
                    onChange={(e) => setTaskForm({ ...taskForm, description: e.target.value })}
                    placeholder="Task details"
                    rows={4}
                    className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm outline-none resize-y"
                  />
                  <p className="text-[11px] text-[#666] -mt-1">
                    {taskForm.description.trim().length}/300 characters
                  </p>
                  <div className="grid grid-cols-2 gap-3">
                    <select
                      value={taskForm.priority}
                      onChange={(e) => setTaskForm({ ...taskForm, priority: e.target.value as TaskPriority })}
                      className="rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm outline-none"
                    >
                      <option value="low">Low Priority</option>
                      <option value="medium">Medium Priority</option>
                      <option value="high">High Priority</option>
                    </select>
                    <input
                      value={taskForm.dueDate}
                      onChange={(e) => setTaskForm({ ...taskForm, dueDate: e.target.value })}
                      type="date"
                      className="rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm outline-none"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={loading}
                    className="inline-flex items-center gap-2 rounded-lg border border-[#d4a853]/35 bg-[#d4a853]/14 px-4 py-2 text-sm font-semibold text-[#d4a853]"
                  >
                    <FiPlus size={14} />
                    {loading ? "Submitting..." : "Submit Task"}
                  </button>
                </form>

                <div className="mt-5 rounded-xl border border-white/8 bg-white/3 px-3 py-3">
                  <p className="text-[11px] uppercase tracking-[0.14em] text-[#666] mb-2">Professional Tip</p>
                  <p className="text-xs text-[#888] leading-relaxed">
                    Keep one task per deliverable with clear outcomes and due date. This helps your admin team respond faster and keep timelines predictable.
                  </p>
                </div>
              </section>

              <section className="rounded-2xl border border-white/10 bg-[#101010] p-5 sm:p-6 xl:col-span-2">
                <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                  <h3 className="text-sm uppercase tracking-[0.16em] text-[#d4a853]">Task Workspace</h3>
                  <div className="inline-flex items-center gap-2 text-[11px] text-[#666]">
                    <FiClock size={12} />
                    Updated live
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-[1fr_auto] gap-3 mb-4">
                  <label className="relative">
                    <FiSearch size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#555]" />
                    <input
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search by title, details or due date"
                      className="w-full rounded-lg border border-white/10 bg-white/5 pl-9 pr-3 py-2 text-sm outline-none"
                    />
                  </label>

                  <select
                    value={taskSort}
                    onChange={(e) => setTaskSort(e.target.value as TaskSort)}
                    className="rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm outline-none"
                  >
                    <option value="newest">Newest First</option>
                    <option value="oldest">Oldest First</option>
                    <option value="due-soon">Due Soon</option>
                  </select>
                </div>

                <div className="flex flex-wrap gap-2 mb-4">
                  {([
                    { id: "all", label: "All" },
                    { id: "pending", label: "Pending" },
                    { id: "in-progress", label: "In Progress" },
                    { id: "done", label: "Done" },
                  ] as Array<{ id: TaskFilter; label: string }>).map((item) => {
                    const isActive = taskFilter === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setTaskFilter(item.id)}
                        className={`text-xs rounded-full px-3 py-1.5 border transition-colors ${
                          isActive
                            ? "border-[#d4a853]/40 bg-[#d4a853]/14 text-[#d4a853]"
                            : "border-white/12 bg-white/5 text-[#888]"
                        }`}
                      >
                        {item.label}
                      </button>
                    );
                  })}
                </div>

                <div className="space-y-3 max-h-[440px] overflow-auto pr-1">
                  {visibleTasks.length === 0 && (
                    <div className="rounded-xl border border-white/8 bg-white/3 p-4 text-sm text-[#777]">
                      No matching tasks found. Try changing filters or submit a new task.
                    </div>
                  )}

                  {visibleTasks.map((task) => (
                    <div key={task.id} className="rounded-xl border border-white/8 bg-white/3 p-3">
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                        <p className="text-sm font-semibold">{task.title}</p>
                        <div className="flex items-center gap-2">
                          <span
                            className="text-[10px] uppercase tracking-wider font-semibold px-2 py-0.5 rounded-full"
                            style={{
                              color: priorityColors[task.priority],
                              border: `1px solid ${priorityColors[task.priority]}55`,
                              background: `${priorityColors[task.priority]}22`,
                            }}
                          >
                            {task.priority}
                          </span>
                          <span
                            className="text-[10px] uppercase tracking-wider font-semibold px-2 py-0.5 rounded-full"
                            style={{
                              color: statusColors[task.status],
                              border: `1px solid ${statusColors[task.status]}55`,
                              background: `${statusColors[task.status]}22`,
                            }}
                          >
                            {task.status}
                          </span>
                        </div>
                      </div>
                      <p className="text-xs text-[#888] mb-2">{task.description || "No details"}</p>
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[#666]">
                        <span className="inline-flex items-center gap-1.5">
                          <FiClock size={12} />
                          Created {formatDate(task.createdAt)}
                        </span>
                        <span>{task.dueDate ? `Due ${formatDate(task.dueDate)}` : "No due date"}</span>
                      </div>
                    </div>
                  ))}
                </div>

                <p className="text-[11px] text-[#666] mt-4 inline-flex items-center gap-1.5">
                  <FiCheckCircle size={12} />
                  New tasks are instantly visible in admin notifications and email logs.
                </p>
              </section>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function SummaryCard({ label, value, accent }: { label: string; value: number; accent?: string }) {
  return (
    <div
      className="rounded-xl border bg-[#101010] px-3 py-3"
      style={{ borderColor: accent ? `${accent}55` : "rgba(255,255,255,0.1)" }}
    >
      <p className="text-lg font-bold leading-none" style={{ color: accent ?? "#f0f0f0" }}>
        {value}
      </p>
      <p className="text-[11px] text-[#777] mt-1 uppercase tracking-[0.12em]">{label}</p>
    </div>
  );
}

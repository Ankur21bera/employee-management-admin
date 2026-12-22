
import { useCallback, useEffect, useMemo, useState } from "react";
import { useDispatch } from "react-redux";
import { adminApiRequest } from "../../redux/slices/adminSlice";
import toast from "react-hot-toast";

import {
  Users,
  UserCheck,
  UserX,
  CalendarCheck,
  CalendarClock,
  ClipboardList,
  CheckCircle2,
  Clock3,
  Wallet,
  Megaphone,
  RefreshCw,
  ArrowUpRight,
  ArrowRight,
  BriefcaseBusiness,
  TrendingUp,
  CalendarDays,
  MapPin,
  Mail,
  CircleDollarSign,
  Activity,
  AlertCircle,
  FileText,
  LoaderCircle,
  LayoutDashboard,
} from "lucide-react";

const formatCurrency = (amount = 0) => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(amount) || 0);
};

const formatDate = (date) => {
  if (!date) return "—";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "—";

  return parsedDate.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const getInitials = (name = "") => {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();
};

const statusStyles = {
  Active: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  Inactive: "bg-gray-100 text-gray-600 ring-gray-200",
  Pending: "bg-amber-50 text-amber-700 ring-amber-200",
  Approved: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  Rejected: "bg-rose-50 text-rose-700 ring-rose-200",
  Cancelled: "bg-gray-100 text-gray-600 ring-gray-200",
  Completed: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  "In Progress": "bg-blue-50 text-blue-700 ring-blue-200",
  Published: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  Draft: "bg-amber-50 text-amber-700 ring-amber-200",
  Archived: "bg-gray-100 text-gray-600 ring-gray-200",
};

const priorityStyles = {
  Low: "text-gray-500 bg-gray-100",
  Medium: "text-blue-700 bg-blue-50",
  High: "text-orange-700 bg-orange-50",
  Urgent: "text-rose-700 bg-rose-50",
};

const StatusBadge = ({ status }) => (
  <span
    className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${
      statusStyles[status] || "bg-gray-100 text-gray-600 ring-gray-200"
    }`}
  >
    {status || "Unknown"}
  </span>
);

const PriorityBadge = ({ priority }) => (
  <span
    className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${
      priorityStyles[priority] || "bg-gray-100 text-gray-600"
    }`}
  >
    {priority || "Normal"}
  </span>
);

const SectionHeading = ({ title, subtitle, action }) => (
  <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
    <div>
      <h2 className="text-lg font-bold tracking-tight text-gray-900">
        {title}
      </h2>
      {subtitle && (
        <p className="mt-1 text-sm text-gray-500">{subtitle}</p>
      )}
    </div>
    {action}
  </div>
);

const EmptyState = ({ message = "No records available" }) => (
  <div className="flex flex-col items-center justify-center py-10 text-center">
    <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-gray-100 text-gray-400">
      <FileText size={22} />
    </div>
    <p className="text-sm font-medium text-gray-500">{message}</p>
  </div>
);

const StatCard = ({
  title,
  value,
  subtitle,
  icon: Icon,
  iconBg,
  iconColor,
  accent,
}) => (
  <div className="group rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-lg">
    <div className="flex items-start justify-between gap-3">
      <div>
        <p className="text-sm font-medium text-gray-500">{title}</p>
        <h3 className="mt-3 text-2xl font-bold tracking-tight text-gray-900">
          {value}
        </h3>
        <p className="mt-2 text-xs text-gray-500">{subtitle}</p>
      </div>

      <div className={`rounded-xl p-3 ${iconBg} ${iconColor}`}>
        <Icon size={22} />
      </div>
    </div>

    {accent !== undefined && (
      <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-gray-100">
        <div
          className="h-full rounded-full bg-indigo-500 transition-all"
          style={{ width: `${Math.min(Math.max(accent, 0), 100)}%` }}
        />
      </div>
    )}
  </div>
);

const ProgressRow = ({ label, value, total, color, icon: Icon }) => {
  const percentage =
    total > 0 ? Math.min((value / total) * 100, 100) : 0;

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <Icon size={15} className="text-gray-400" />
          <span>{label}</span>
        </div>
        <span className="text-sm font-bold text-gray-900">{value}</span>
      </div>

      <div className="h-2 overflow-hidden rounded-full bg-gray-100">
        <div
          className={`h-full rounded-full transition-all duration-700 ${color}`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
};

const AdminDashboard = () => {
  const dispatch = useDispatch();

  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const fetchDashboard = useCallback(
    async (showRefresh = false) => {
      if (showRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      try {
        const result = await dispatch(
          adminApiRequest({
            url: "/admin/dashboard",
            method: "GET",
          })
        ).unwrap();

        if (!result?.data?.success || !result?.data?.dashboard) {
          throw new Error(
            result?.data?.message || "Unable to load dashboard"
          );
        }

        setDashboard(result.data.dashboard);

        if (showRefresh) {
          toast.success("Dashboard refreshed successfully");
        }
      } catch (err) {
        const message =
          err?.message ||
          err?.data?.message ||
          "Failed to fetch dashboard data";

        setError(message);
        toast.error(message);
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [dispatch]
  );

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  const employees = dashboard?.employees || {};
  const attendance = dashboard?.attendance || {};
  const leaves = dashboard?.leaves || {};
  const tasks = dashboard?.tasks || {};
  const payroll = dashboard?.payroll || {};
  const announcements = dashboard?.announcements || {};
  const recent = dashboard?.recent || {};

  const attendanceTotal =
    attendance.present +
    attendance.late +
    attendance.halfDay +
    attendance.absent;

  const employeePercentage = useMemo(() => {
    if (!employees.total) return 0;

    return Math.round((employees.active / employees.total) * 100);
  }, [employees.active, employees.total]);

  const payrollMonth = useMemo(() => {
    if (!payroll.month || !payroll.year) return "Current Month";

    return new Date(
      Number(payroll.year),
      Number(payroll.month) - 1
    ).toLocaleDateString("en-IN", {
      month: "long",
      year: "numeric",
    });
  }, [payroll.month, payroll.year]);

  const todayLabel = useMemo(() => {
    return new Date().toLocaleDateString("en-IN", {
      weekday: "long",
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f8fafc] p-5 md:p-8">
        <div className="mx-auto max-w-[1600px] animate-pulse space-y-7">
          <div className="h-24 rounded-2xl bg-gray-200" />

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {Array.from({ length: 8 }).map((_, index) => (
              <div
                key={index}
                className="h-36 rounded-2xl bg-gray-200"
              />
            ))}
          </div>

          <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
            <div className="h-80 rounded-2xl bg-gray-200" />
            <div className="h-80 rounded-2xl bg-gray-200" />
          </div>
        </div>
      </div>
    );
  }

  if (error && !dashboard) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center bg-[#f8fafc] p-5">
        <div className="w-full max-w-md rounded-2xl border border-gray-200 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-500">
            <AlertCircle size={28} />
          </div>

          <h2 className="mt-5 text-xl font-bold text-gray-900">
            Dashboard unavailable
          </h2>

          <p className="mt-2 text-sm text-gray-500">{error}</p>

          <button
            onClick={() => fetchDashboard()}
            className="mt-6 inline-flex cursor-pointer items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700"
          >
            <RefreshCw size={16} />
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f8fafc] p-4 md:p-6 xl:p-8">
      <div className="mx-auto max-w-[1600px] space-y-7">

        {/* Header */}
        <div className="flex flex-col justify-between gap-5 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm md:flex-row md:items-center md:p-7">
          <div>
            <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-indigo-600">
              <LayoutDashboard size={17} />
              <span>WORKSPHERE OVERVIEW</span>
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-gray-900 md:text-3xl">
              Admin Dashboard
            </h1>

            <p className="mt-2 text-sm text-gray-500">
              Welcome back! Here's what's happening in your organization.
            </p>

            <div className="mt-4 flex items-center gap-2 text-xs font-medium text-gray-500">
              <CalendarDays size={15} />
              {todayLabel}
            </div>
          </div>

          <button
            onClick={() => fetchDashboard(true)}
            disabled={refreshing}
            className="inline-flex cursor-pointer items-center justify-center gap-2 self-start rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60 md:self-center"
          >
            <RefreshCw
              size={16}
              className={refreshing ? "animate-spin" : ""}
            />
            {refreshing ? "Refreshing..." : "Refresh Dashboard"}
          </button>
        </div>

        {/* Employee Stats */}
        <div>
          <SectionHeading
            title="Employee Overview"
            subtitle="Your organization's employee statistics"
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              title="Total Employees"
              value={employees.total ?? 0}
              subtitle="All registered employees"
              icon={Users}
              iconBg="bg-indigo-50"
              iconColor="text-indigo-600"
            />

            <StatCard
              title="Active Employees"
              value={employees.active ?? 0}
              subtitle={`${employeePercentage}% of total employees`}
              icon={UserCheck}
              iconBg="bg-emerald-50"
              iconColor="text-emerald-600"
              accent={employeePercentage}
            />

            <StatCard
              title="Inactive Employees"
              value={employees.inactive ?? 0}
              subtitle="Currently inactive accounts"
              icon={UserX}
              iconBg="bg-rose-50"
              iconColor="text-rose-600"
            />

            <StatCard
              title="Today's Attendance"
              value={attendance.totalRecords ?? 0}
              subtitle={`${attendance.checkedIn ?? 0} employees currently checked in`}
              icon={CalendarCheck}
              iconBg="bg-sky-50"
              iconColor="text-sky-600"
            />
          </div>
        </div>

        {/* Attendance + Leave */}
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">

          {/* Attendance */}
          <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm md:p-6">
            <SectionHeading
              title="Attendance Overview"
              subtitle={`Attendance summary for ${formatDate(attendance.date)}`}
            />

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                {
                  label: "Present",
                  value: attendance.present ?? 0,
                  color: "text-emerald-600",
                  bg: "bg-emerald-50",
                  icon: UserCheck,
                },
                {
                  label: "Late",
                  value: attendance.late ?? 0,
                  color: "text-amber-600",
                  bg: "bg-amber-50",
                  icon: Clock3,
                },
                {
                  label: "Half Day",
                  value: attendance.halfDay ?? 0,
                  color: "text-blue-600",
                  bg: "bg-blue-50",
                  icon: CalendarClock,
                },
                {
                  label: "Absent",
                  value: attendance.absent ?? 0,
                  color: "text-rose-600",
                  bg: "bg-rose-50",
                  icon: UserX,
                },
              ].map((item) => (
                <div
                  key={item.label}
                  className="rounded-xl border border-gray-100 p-4"
                >
                  <div
                    className={`mb-3 flex h-9 w-9 items-center justify-center rounded-lg ${item.bg} ${item.color}`}
                  >
                    <item.icon size={18} />
                  </div>

                  <p className="text-2xl font-bold text-gray-900">
                    {item.value}
                  </p>
                  <p className="mt-1 text-xs font-medium text-gray-500">
                    {item.label}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-6 space-y-4">
              <ProgressRow
                label="Present"
                value={attendance.present ?? 0}
                total={attendanceTotal}
                color="bg-emerald-500"
                icon={CheckCircle2}
              />
              <ProgressRow
                label="Late"
                value={attendance.late ?? 0}
                total={attendanceTotal}
                color="bg-amber-500"
                icon={Clock3}
              />
              <ProgressRow
                label="Half Day"
                value={attendance.halfDay ?? 0}
                total={attendanceTotal}
                color="bg-blue-500"
                icon={CalendarClock}
              />
              <ProgressRow
                label="Absent"
                value={attendance.absent ?? 0}
                total={attendanceTotal}
                color="bg-rose-500"
                icon={UserX}
              />
            </div>

            <div className="mt-6 grid grid-cols-2 gap-3 border-t border-gray-100 pt-5">
              <div className="rounded-xl bg-indigo-50 p-4">
                <p className="text-xs font-medium text-indigo-600">
                  Checked In
                </p>
                <p className="mt-1 text-2xl font-bold text-indigo-900">
                  {attendance.checkedIn ?? 0}
                </p>
              </div>

              <div className="rounded-xl bg-gray-50 p-4">
                <p className="text-xs font-medium text-gray-500">
                  Not Checked In
                </p>
                <p className="mt-1 text-2xl font-bold text-gray-900">
                  {attendance.notCheckedIn ?? 0}
                </p>
              </div>
            </div>
          </div>

          {/* Leaves */}
          <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm md:p-6">
            <SectionHeading
              title="Leave Management"
              subtitle="Overview of employee leave requests"
            />

            <div className="grid grid-cols-3 gap-3">
              <div className="rounded-xl bg-amber-50 p-4">
                <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg bg-white text-amber-600">
                  <Clock3 size={18} />
                </div>
                <p className="text-2xl font-bold text-amber-900">
                  {leaves.pending ?? 0}
                </p>
                <p className="mt-1 text-xs font-medium text-amber-700">
                  Pending
                </p>
              </div>

              <div className="rounded-xl bg-emerald-50 p-4">
                <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg bg-white text-emerald-600">
                  <CheckCircle2 size={18} />
                </div>
                <p className="text-2xl font-bold text-emerald-900">
                  {leaves.approved ?? 0}
                </p>
                <p className="mt-1 text-xs font-medium text-emerald-700">
                  Approved
                </p>
              </div>

              <div className="rounded-xl bg-rose-50 p-4">
                <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg bg-white text-rose-600">
                  <AlertCircle size={18} />
                </div>
                <p className="text-2xl font-bold text-rose-900">
                  {leaves.rejected ?? 0}
                </p>
                <p className="mt-1 text-xs font-medium text-rose-700">
                  Rejected
                </p>
              </div>
            </div>

            <div className="mt-6 rounded-xl border border-gray-100 p-5">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-gray-800">
                    Leave Request Summary
                  </p>
                  <p className="mt-1 text-xs text-gray-500">
                    Current request distribution
                  </p>
                </div>
                <CalendarDays size={20} className="text-gray-400" />
              </div>

              {[
                {
                  label: "Pending",
                  value: leaves.pending ?? 0,
                  color: "bg-amber-500",
                },
                {
                  label: "Approved",
                  value: leaves.approved ?? 0,
                  color: "bg-emerald-500",
                },
                {
                  label: "Rejected",
                  value: leaves.rejected ?? 0,
                  color: "bg-rose-500",
                },
              ].map((item) => {
                const total =
                  (leaves.pending ?? 0) +
                  (leaves.approved ?? 0) +
                  (leaves.rejected ?? 0);

                return (
                  <div key={item.label} className="mb-4 last:mb-0">
                    <ProgressRow
                      label={item.label}
                      value={item.value}
                      total={total}
                      color={item.color}
                      icon={ClipboardList}
                    />
                  </div>
                );
              })}
            </div>

            <div className="mt-5 flex items-center gap-3 rounded-xl bg-gray-50 p-4">
              <div className="rounded-lg bg-white p-2 text-indigo-600">
                <Activity size={20} />
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-800">
                  Keep your leave records updated
                </p>
                <p className="mt-1 text-xs text-gray-500">
                  Review pending requests regularly.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Tasks + Payroll */}
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">

          {/* Tasks */}
          <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm md:p-6">
            <SectionHeading
              title="Task Management"
              subtitle="Current task progress across the organization"
            />

            <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                {
                  label: "Total Tasks",
                  value: tasks.total ?? 0,
                  color: "text-gray-900",
                },
                {
                  label: "Pending",
                  value: tasks.pending ?? 0,
                  color: "text-amber-600",
                },
                {
                  label: "In Progress",
                  value: tasks.inProgress ?? 0,
                  color: "text-blue-600",
                },
                {
                  label: "Completed",
                  value: tasks.completed ?? 0,
                  color: "text-emerald-600",
                },
              ].map((item) => (
                <div
                  key={item.label}
                  className="rounded-xl border border-gray-100 p-4"
                >
                  <p className={`text-2xl font-bold ${item.color}`}>
                    {item.value}
                  </p>
                  <p className="mt-1 text-xs font-medium text-gray-500">
                    {item.label}
                  </p>
                </div>
              ))}
            </div>

            <div className="space-y-5">
              <ProgressRow
                label="Pending Tasks"
                value={tasks.pending ?? 0}
                total={tasks.total ?? 0}
                color="bg-amber-500"
                icon={Clock3}
              />
              <ProgressRow
                label="In Progress"
                value={tasks.inProgress ?? 0}
                total={tasks.total ?? 0}
                color="bg-blue-500"
                icon={Activity}
              />
              <ProgressRow
                label="Completed"
                value={tasks.completed ?? 0}
                total={tasks.total ?? 0}
                color="bg-emerald-500"
                icon={CheckCircle2}
              />
            </div>

            <div className="mt-6 flex items-center justify-between rounded-xl bg-indigo-50 p-4">
              <div>
                <p className="text-sm font-semibold text-indigo-900">
                  Task Completion
                </p>
                <p className="mt-1 text-xs text-indigo-600">
                  {tasks.total > 0
                    ? `${Math.round(
                        ((tasks.completed ?? 0) / tasks.total) * 100
                      )}% of all tasks completed`
                    : "No tasks created yet"}
                </p>
              </div>

              <div className="flex h-12 w-12 items-center justify-center rounded-full border-4 border-indigo-200 bg-white text-sm font-bold text-indigo-700">
                {tasks.total > 0
                  ? `${Math.round(
                      ((tasks.completed ?? 0) / tasks.total) * 100
                    )}%`
                  : "0%"}
              </div>
            </div>
          </div>

          {/* Payroll */}
          <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm md:p-6">
            <SectionHeading
              title="Payroll Overview"
              subtitle={`Salary summary for ${payrollMonth}`}
            />

            <div className="rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-700 p-6 text-white shadow-lg shadow-indigo-100">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-indigo-100">
                    Total Net Payroll
                  </p>
                  <h3 className="mt-3 text-3xl font-bold tracking-tight">
                    {formatCurrency(payroll.totalNetSalary)}
                  </h3>
                </div>

                <div className="rounded-xl bg-white/15 p-3">
                  <Wallet size={25} />
                </div>
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-white/20 pt-4">
                <div>
                  <p className="text-xs text-indigo-100">
                    Payroll Records
                  </p>
                  <p className="mt-1 text-xl font-bold">
                    {payroll.totalRecords ?? 0}
                  </p>
                </div>

                <div className="text-right">
                  <p className="text-xs text-indigo-100">Payroll Period</p>
                  <p className="mt-1 text-sm font-semibold">
                    {payrollMonth}
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-5 space-y-4">
              {[
                {
                  label: "Basic Salary",
                  value: payroll.totalBasicSalary,
                  icon: Wallet,
                  color: "text-indigo-600",
                },
                {
                  label: "Allowances",
                  value: payroll.totalAllowances,
                  icon: CircleDollarSign,
                  color: "text-emerald-600",
                },
                {
                  label: "Bonus",
                  value: payroll.totalBonus,
                  icon: TrendingUp,
                  color: "text-sky-600",
                },
                {
                  label: "Deductions",
                  value: payroll.totalDeductions,
                  icon: ArrowUpRight,
                  color: "text-rose-600",
                },
              ].map((item) => (
                <div
                  key={item.label}
                  className="flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3">
                    <div className="rounded-lg bg-gray-50 p-2">
                      <item.icon size={17} className={item.color} />
                    </div>
                    <span className="text-sm font-medium text-gray-600">
                      {item.label}
                    </span>
                  </div>

                  <span className="text-sm font-bold text-gray-900">
                    {formatCurrency(item.value)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Announcements */}
        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm md:p-6">
          <SectionHeading
            title="Announcements"
            subtitle="Organization-wide announcements overview"
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="flex items-center gap-4 rounded-xl border border-gray-100 p-5">
              <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600">
                <Megaphone size={22} />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">
                  {announcements.published ?? 0}
                </p>
                <p className="text-sm text-gray-500">Published</p>
              </div>
            </div>

            <div className="flex items-center gap-4 rounded-xl border border-gray-100 p-5">
              <div className="rounded-xl bg-amber-50 p-3 text-amber-600">
                <FileText size={22} />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">
                  {announcements.draft ?? 0}
                </p>
                <p className="text-sm text-gray-500">Drafts</p>
              </div>
            </div>

            <div className="flex items-center gap-4 rounded-xl border border-gray-100 p-5">
              <div className="rounded-xl bg-gray-100 p-3 text-gray-600">
                <ClipboardList size={22} />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">
                  {announcements.archived ?? 0}
                </p>
                <p className="text-sm text-gray-500">Archived</p>
              </div>
            </div>
          </div>
        </div>

        {/* Recent Activity */}
        <div>
          <SectionHeading
            title="Recent Activity"
            subtitle="Latest updates from across your organization"
          />

          <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">

            {/* Recent Employees */}
            <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
              <div className="flex items-center justify-between border-b border-gray-100 p-5">
                <div className="flex items-center gap-2">
                  <Users size={19} className="text-indigo-600" />
                  <h3 className="font-bold text-gray-900">
                    Recent Employees
                  </h3>
                </div>
                <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-600">
                  Latest 5
                </span>
              </div>

              <div className="divide-y divide-gray-100">
                {recent.employees?.length > 0 ? (
                  recent.employees.map((employee) => (
                    <div
                      key={employee._id}
                      className="flex items-center justify-between gap-3 p-4 transition hover:bg-gray-50"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        {employee.profilePicture?.url ? (
                          <img
                            src={employee.profilePicture.url}
                            alt={employee.fullName}
                            className="h-11 w-11 rounded-full border border-gray-100 object-cover"
                          />
                        ) : (
                          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-sm font-bold text-indigo-700">
                            {getInitials(employee.fullName)}
                          </div>
                        )}

                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-gray-900">
                            {employee.fullName}
                          </p>
                          <p className="mt-1 truncate text-xs text-gray-500">
                            {employee.employeeId} · {employee.department}
                          </p>
                        </div>
                      </div>

                      <div className="flex shrink-0 flex-col items-end gap-1.5">
                        <StatusBadge status={employee.accountStatus} />
                        <span className="text-[11px] text-gray-400">
                          {formatDate(employee.createdAt)}
                        </span>
                      </div>
                    </div>
                  ))
                ) : (
                  <EmptyState message="No employees found" />
                )}
              </div>
            </div>

            {/* Recent Leaves */}
            <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
              <div className="flex items-center justify-between border-b border-gray-100 p-5">
                <div className="flex items-center gap-2">
                  <CalendarClock size={19} className="text-amber-600" />
                  <h3 className="font-bold text-gray-900">
                    Recent Leave Requests
                  </h3>
                </div>
                <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700">
                  Latest 5
                </span>
              </div>

              <div className="divide-y divide-gray-100">
                {recent.leaves?.length > 0 ? (
                  recent.leaves.map((leave) => (
                    <div
                      key={leave._id}
                      className="flex items-center justify-between gap-3 p-4 transition hover:bg-gray-50"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-gray-900">
                          {leave.employee?.fullName || "Unknown Employee"}
                        </p>
                        <p className="mt-1 text-xs text-gray-500">
                          {leave.employee?.employeeId || "—"} · {leave.leaveType}
                        </p>
                        <p className="mt-1 text-xs text-gray-400">
                          {formatDate(leave.startDate)} – {formatDate(leave.endDate)}
                        </p>
                      </div>

                      <div className="flex shrink-0 flex-col items-end gap-1.5">
                        <StatusBadge status={leave.status} />
                        <span className="text-[11px] text-gray-400">
                          {leave.totalDays || 0} days
                        </span>
                      </div>
                    </div>
                  ))
                ) : (
                  <EmptyState message="No leave requests found" />
                )}
              </div>
            </div>

            {/* Recent Tasks */}
            <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
              <div className="flex items-center justify-between border-b border-gray-100 p-5">
                <div className="flex items-center gap-2">
                  <ClipboardList size={19} className="text-blue-600" />
                  <h3 className="font-bold text-gray-900">Recent Tasks</h3>
                </div>
                <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                  Latest 5
                </span>
              </div>

              <div className="divide-y divide-gray-100">
                {recent.tasks?.length > 0 ? (
                  recent.tasks.map((task) => (
                    <div
                      key={task._id}
                      className="p-4 transition hover:bg-gray-50"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-gray-900">
                            {task.title}
                          </p>
                          <p className="mt-1 text-xs text-gray-500">
                            Assigned to:{" "}
                            {task.assignedEmployee?.fullName || "Unassigned"}
                          </p>
                          <p className="mt-1 text-xs text-gray-400">
                            Deadline: {formatDate(task.deadline)}
                          </p>
                        </div>

                        <div className="flex shrink-0 flex-col items-end gap-1.5">
                          <StatusBadge status={task.status} />
                          <PriorityBadge priority={task.priority} />
                        </div>
                      </div>

                      <div className="mt-3 flex items-center gap-3">
                        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-gray-100">
                          <div
                            className="h-full rounded-full bg-indigo-500"
                            style={{
                              width: `${Math.min(
                                Math.max(Number(task.progress) || 0, 0),
                                100
                              )}%`,
                            }}
                          />
                        </div>
                        <span className="text-xs font-semibold text-gray-600">
                          {task.progress ?? 0}%
                        </span>
                      </div>
                    </div>
                  ))
                ) : (
                  <EmptyState message="No tasks found" />
                )}
              </div>
            </div>

            {/* Recent Announcements */}
            <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
              <div className="flex items-center justify-between border-b border-gray-100 p-5">
                <div className="flex items-center gap-2">
                  <Megaphone size={19} className="text-violet-600" />
                  <h3 className="font-bold text-gray-900">
                    Recent Announcements
                  </h3>
                </div>
                <span className="rounded-full bg-violet-50 px-3 py-1 text-xs font-semibold text-violet-700">
                  Latest 5
                </span>
              </div>

              <div className="divide-y divide-gray-100">
                {recent.announcements?.length > 0 ? (
                  recent.announcements.map((announcement) => (
                    <div
                      key={announcement._id}
                      className="p-4 transition hover:bg-gray-50"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-gray-900">
                            {announcement.title}
                          </p>
                          <p className="mt-1 line-clamp-2 text-xs text-gray-500">
                            {announcement.description}
                          </p>
                        </div>

                        <StatusBadge status={announcement.status} />
                      </div>

                      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-gray-400">
                        <span className="inline-flex items-center gap-1">
                          <CalendarDays size={13} />
                          {formatDate(announcement.createdAt)}
                        </span>

                        <span className="inline-flex items-center gap-1">
                          <BriefcaseBusiness size={13} />
                          {announcement.category}
                        </span>

                        {announcement.location && (
                          <span className="inline-flex items-center gap-1">
                            <MapPin size={13} />
                            {announcement.location}
                          </span>
                        )}
                      </div>
                    </div>
                  ))
                ) : (
                  <EmptyState message="No announcements found" />
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex flex-col items-center justify-between gap-2 border-t border-gray-200 py-5 text-xs text-gray-400 sm:flex-row">
          <p>© {new Date().getFullYear()} WorkSphere. All rights reserved.</p>
          <p className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            Admin Dashboard
          </p>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;

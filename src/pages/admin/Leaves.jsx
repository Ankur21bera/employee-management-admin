
import { useCallback, useEffect, useMemo, useState } from "react";
import { useDispatch } from "react-redux";
import { adminApiRequest } from "../../redux/slices/adminSlice";
import toast from "react-hot-toast";

import {
  Search,
  RefreshCw,
  CalendarDays,
  Clock3,
  CheckCircle2,
  XCircle,
  AlertCircle,
  FileText,
  ChevronDown,
  Filter,
  X,
  LoaderCircle,
  Wallet,
  CalendarCheck,
  CalendarX,
  Users,
  Pencil,
  ShieldCheck,
  ArrowUpRight,
  BriefcaseBusiness,
  CalendarRange,
  UserRound,
} from "lucide-react";

/* -------------------- HELPERS -------------------- */

const formatDate = (date) => {
  if (!date) return "—";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const formatDateRange = (start, end) => {
  if (!start || !end) return "—";
  return `${formatDate(start)} - ${formatDate(end)}`;
};

const statusStyles = {
  Pending: "bg-amber-50 text-amber-700 ring-amber-200",
  Approved: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  Rejected: "bg-rose-50 text-rose-700 ring-rose-200",
  Cancelled: "bg-slate-100 text-slate-600 ring-slate-200",
};

const leaveTypeStyles = {
  Casual: "bg-blue-50 text-blue-700",
  Sick: "bg-rose-50 text-rose-700",
  Paid: "bg-violet-50 text-violet-700",
  Unpaid: "bg-slate-100 text-slate-700",
};

const statusOptions = ["Pending", "Approved", "Rejected", "Cancelled"];
const leaveTypes = ["Casual", "Sick", "Paid", "Unpaid"];

const getInitials = (name = "") =>
  name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase())
    .join("") || "?";

/* -------------------- SMALL COMPONENTS -------------------- */

const Avatar = ({ employee, size = "h-11 w-11" }) => (
  <div
    className={`${size} flex shrink-0 items-center justify-center overflow-hidden rounded-full border border-slate-200 bg-slate-100`}
  >
    {employee?.profilePicture?.url ? (
      <img
        src={employee.profilePicture.url}
        alt={employee.fullName || "Employee"}
        className="h-full w-full object-cover"
      />
    ) : (
      <span className="text-sm font-bold text-slate-500">
        {getInitials(employee?.fullName)}
      </span>
    )}
  </div>
);

const StatusBadge = ({ status }) => (
  <span
    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ring-1 ring-inset ${
      statusStyles[status] || statusStyles.Pending
    }`}
  >
    <span className="h-1.5 w-1.5 rounded-full bg-current" />
    {status || "Pending"}
  </span>
);

const SummaryCard = ({ title, value, description, icon: Icon, color }) => {
  const colors = {
    blue: "bg-blue-50 text-blue-600",
    amber: "bg-amber-50 text-amber-600",
    emerald: "bg-emerald-50 text-emerald-600",
    rose: "bg-rose-50 text-rose-600",
  };

  return (
    <div className="flex min-h-[142px] items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <div className="min-w-0">
        <p className="text-sm font-medium text-slate-500">{title}</p>
        <p className="mt-3 text-3xl font-bold tracking-tight text-slate-900">
          {value}
        </p>
        <p className="mt-1 text-xs text-slate-400">{description}</p>
      </div>

      <div className={`shrink-0 rounded-xl p-3 ${colors[color]}`}>
        <Icon size={23} />
      </div>
    </div>
  );
};

/* -------------------- MAIN COMPONENT -------------------- */

const Leaves = () => {
  const dispatch = useDispatch();

  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [processing, setProcessing] = useState(false);

  const [activeTab, setActiveTab] = useState("requests");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [typeFilter, setTypeFilter] = useState("All");

  const [selectedLeave, setSelectedLeave] = useState(null);
  const [reviewModal, setReviewModal] = useState(false);
  const [reviewAction, setReviewAction] = useState("");
  const [adminRemarks, setAdminRemarks] = useState("");

  const [balanceModal, setBalanceModal] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [balanceForm, setBalanceForm] = useState({
    casual: "",
    sick: "",
    paid: "",
  });
  const [updatedBalance, setUpdatedBalance] = useState(null);

  /* -------------------- API -------------------- */

  const apiRequest = useCallback(
    async (url, method = "GET", data = null) => {
      const result = await dispatch(
        adminApiRequest({ url, method, data })
      ).unwrap();

      return result.data;
    },
    [dispatch]
  );

  const fetchLeaves = useCallback(
    async (showLoader = true) => {
      try {
        if (showLoader) setLoading(true);
        else setRefreshing(true);

        const response = await apiRequest("/admin/leave/all");

        if (response?.success) {
          setLeaves(response.leaves || []);
        } else {
          toast.error(response?.message || "Unable to fetch leave requests");
        }
      } catch (error) {
        toast.error(error?.message || "Failed to load leave requests");
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [apiRequest]
  );

  useEffect(() => {
    fetchLeaves();
  }, [fetchLeaves]);

  /* -------------------- FILTERS -------------------- */

  const filteredLeaves = useMemo(() => {
    const query = search.trim().toLowerCase();

    return leaves.filter((leave) => {
      const employee = leave.employee || {};

      const matchesSearch =
        !query ||
        employee.fullName?.toLowerCase().includes(query) ||
        employee.email?.toLowerCase().includes(query) ||
        employee.employeeId?.toLowerCase().includes(query) ||
        employee.department?.toLowerCase().includes(query) ||
        leave.reason?.toLowerCase().includes(query);

      const matchesStatus =
        statusFilter === "All" || leave.status === statusFilter;

      const matchesType =
        typeFilter === "All" || leave.leaveType === typeFilter;

      return matchesSearch && matchesStatus && matchesType;
    });
  }, [leaves, search, statusFilter, typeFilter]);

  const summary = useMemo(
    () => ({
      total: leaves.length,
      pending: leaves.filter((item) => item.status === "Pending").length,
      approved: leaves.filter((item) => item.status === "Approved").length,
      rejected: leaves.filter((item) => item.status === "Rejected").length,
      cancelled: leaves.filter((item) => item.status === "Cancelled").length,
      cancellationPending: leaves.filter(
        (item) =>
          item.status === "Approved" &&
          item.cancellationStatus === "Pending"
      ).length,
    }),
    [leaves]
  );

  const employees = useMemo(() => {
    const unique = new Map();

    leaves.forEach((leave) => {
      if (leave.employee?._id) {
        unique.set(leave.employee._id, leave.employee);
      }
    });

    return Array.from(unique.values());
  }, [leaves]);

  /* -------------------- REVIEW LEAVE -------------------- */

  const openReviewModal = (leave, action, isCancellation = false) => {
    setSelectedLeave(leave);
    setReviewAction(isCancellation ? `Cancellation ${action}` : action);
    setAdminRemarks("");
    setReviewModal(true);
  };

  const closeReviewModal = () => {
    if (processing) return;
    setReviewModal(false);
    setSelectedLeave(null);
    setAdminRemarks("");
  };

  const submitReview = async () => {
    if (!selectedLeave) return;

    const isCancellation = reviewAction.startsWith("Cancellation");
    const status = reviewAction.replace("Cancellation ", "");

    try {
      setProcessing(true);

      const endpoint = isCancellation
        ? `/admin/leave/${selectedLeave._id}/cancellation-review`
        : `/admin/leave/${selectedLeave._id}/review`;

      const payload = isCancellation
        ? { status, cancellationRemarks: adminRemarks }
        : { status, adminRemarks };

      const response = await apiRequest(endpoint, "PATCH", payload);

      if (!response?.success) {
        toast.error(response?.message || "Unable to update leave");
        return;
      }

      toast.success(response.message || "Leave request updated");
      setReviewModal(false);
      setSelectedLeave(null);
      await fetchLeaves(false);
    } catch (error) {
      toast.error(error?.message || "Leave review failed");
    } finally {
      setProcessing(false);
    }
  };

  /* -------------------- LEAVE BALANCE -------------------- */

  const openBalanceModal = (employee) => {
    if (!employee?._id) {
      toast.error("Employee details not available");
      return;
    }

    setSelectedEmployee(employee);
    setBalanceForm({ casual: "", sick: "", paid: "" });
    setUpdatedBalance(null);
    setBalanceModal(true);
  };

  const closeBalanceModal = () => {
    if (processing) return;
    setBalanceModal(false);
    setSelectedEmployee(null);
  };

  const handleBalanceChange = (event) => {
    const { name, value } = event.target;

    setBalanceForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const submitBalance = async () => {
    if (!selectedEmployee?._id) return;

    const payload = {};

    for (const key of ["casual", "sick", "paid"]) {
      if (balanceForm[key] !== "") {
        const value = Number(balanceForm[key]);

        if (!Number.isInteger(value) || value < 0) {
          toast.error("Enter a valid whole number of days");
          return;
        }

        payload[key] = value;
      }
    }

    if (Object.keys(payload).length === 0) {
      toast.error("Enter at least one leave total");
      return;
    }

    try {
      setProcessing(true);

      const response = await apiRequest(
        `/admin/leave/balance/${selectedEmployee._id}`,
        "PUT",
        payload
      );

      if (!response?.success) {
        toast.error(response?.message || "Unable to update leave balance");
        return;
      }

      setUpdatedBalance(response.balance);
      setBalanceForm({ casual: "", sick: "", paid: "" });
      toast.success(response.message || "Leave balance updated");
    } catch (error) {
      toast.error(error?.message || "Leave balance update failed");
    } finally {
      setProcessing(false);
    }
  };

  /* -------------------- RENDER -------------------- */

  return (
    <div className="min-h-screen bg-[#f8fafc] px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-[1500px] space-y-6">

        {/* HEADER */}
        <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-slate-400">
              <span>WORKSPHERE</span>
              <span>/</span>
              <span className="text-blue-600">LEAVES</span>
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Leave Management
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Manage employee leave applications and entitlements.
            </p>
          </div>

          <button
            type="button"
            onClick={() => fetchLeaves(false)}
            disabled={loading || refreshing}
            className="inline-flex cursor-pointer items-center justify-center gap-2 self-start rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700 disabled:cursor-not-allowed disabled:opacity-50 sm:self-center"
          >
            <RefreshCw
              size={16}
              className={refreshing ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </section>

        {/* SUMMARY CARDS */}
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <SummaryCard
            title="Total Requests"
            value={summary.total}
            description="All leave applications"
            icon={CalendarDays}
            color="blue"
          />
          <SummaryCard
            title="Pending Requests"
            value={summary.pending}
            description="Waiting for review"
            icon={Clock3}
            color="amber"
          />
          <SummaryCard
            title="Approved Requests"
            value={summary.approved}
            description="Successfully approved"
            icon={CheckCircle2}
            color="emerald"
          />
          <SummaryCard
            title="Rejected Requests"
            value={summary.rejected}
            description="Rejected applications"
            icon={XCircle}
            color="rose"
          />
        </section>

        {/* SECONDARY STATS */}
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div>
              <p className="text-sm font-medium text-slate-500">
                Cancelled Requests
              </p>
              <p className="mt-2 text-2xl font-bold text-slate-900">
                {summary.cancelled}
              </p>
            </div>
            <div className="rounded-xl bg-slate-100 p-3 text-slate-600">
              <CalendarX size={22} />
            </div>
          </div>

          <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div>
              <p className="text-sm font-medium text-slate-500">
                Cancellation Pending
              </p>
              <p className="mt-2 text-2xl font-bold text-slate-900">
                {summary.cancellationPending}
              </p>
            </div>
            <div className="rounded-xl bg-violet-50 p-3 text-violet-600">
              <AlertCircle size={22} />
            </div>
          </div>
        </section>

        {/* TABS */}
        <section className="flex w-full gap-1 rounded-xl border border-slate-200 bg-white p-1.5 shadow-sm sm:w-fit">
          <button
            type="button"
            onClick={() => setActiveTab("requests")}
            className={`inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition sm:flex-none ${
              activeTab === "requests"
                ? "bg-blue-600 text-white shadow-sm"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            <CalendarCheck size={17} />
            Leave Requests
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("balance")}
            className={`inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition sm:flex-none ${
              activeTab === "balance"
                ? "bg-blue-600 text-white shadow-sm"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            <Wallet size={17} />
            Leave Balance
          </button>
        </section>

        {/* REQUESTS TAB */}
        {activeTab === "requests" && (
          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

            {/* TABLE HEADER */}
            <div className="border-b border-slate-100 p-5">
              <div className="flex flex-col justify-between gap-4 xl:flex-row xl:items-center">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">
                    Employee Leave Requests
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    Review and manage employee leave applications.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:flex xl:items-center">
                  {/* SEARCH */}
                  <div className="relative sm:col-span-2 xl:w-64">
                    <Search
                      size={17}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                    />
                    <input
                      type="text"
                      value={search}
                      onChange={(event) => setSearch(event.target.value)}
                      placeholder="Search employee..."
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:bg-white focus:ring-4 focus:ring-blue-50"
                    />
                  </div>

                  {/* STATUS FILTER */}
                  <div className="relative">
                    <Filter
                      size={15}
                      className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                    />
                    <select
                      value={statusFilter}
                      onChange={(event) =>
                        setStatusFilter(event.target.value)
                      }
                      className="w-full cursor-pointer appearance-none rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-9 text-sm font-medium text-slate-700 outline-none focus:border-blue-400 focus:ring-4 focus:ring-blue-50 sm:w-40"
                    >
                      <option value="All">All Status</option>
                      {statusOptions.map((status) => (
                        <option key={status} value={status}>
                          {status}
                        </option>
                      ))}
                    </select>
                    <ChevronDown
                      size={15}
                      className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                    />
                  </div>

                  {/* TYPE FILTER */}
                  <div className="relative">
                    <BriefcaseBusiness
                      size={15}
                      className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                    />
                    <select
                      value={typeFilter}
                      onChange={(event) => setTypeFilter(event.target.value)}
                      className="w-full cursor-pointer appearance-none rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-9 text-sm font-medium text-slate-700 outline-none focus:border-blue-400 focus:ring-4 focus:ring-blue-50 sm:w-40"
                    >
                      <option value="All">All Types</option>
                      {leaveTypes.map((type) => (
                        <option key={type} value={type}>
                          {type}
                        </option>
                      ))}
                    </select>
                    <ChevronDown
                      size={15}
                      className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* TABLE CONTENT */}
            {loading ? (
              <div className="flex min-h-[350px] flex-col items-center justify-center gap-3">
                <LoaderCircle
                  size={32}
                  className="animate-spin text-blue-600"
                />
                <p className="text-sm font-medium text-slate-500">
                  Loading leave requests...
                </p>
              </div>
            ) : (
              <>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[1100px] text-left">
                    <thead>
                      <tr className="border-b border-slate-100 bg-slate-50/80">
                        {[
                          "Employee",
                          "Leave Type",
                          "Duration",
                          "Days",
                          "Reason",
                          "Status",
                          "Attachment",
                          "Actions",
                        ].map((heading) => (
                          <th
                            key={heading}
                            className={`whitespace-nowrap px-5 py-4 text-[11px] font-bold uppercase tracking-wider text-slate-500 ${
                              heading === "Actions" ? "text-right" : ""
                            }`}
                          >
                            {heading}
                          </th>
                        ))}
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-slate-100">
                      {filteredLeaves.map((leave) => {
                        const employee = leave.employee || {};

                        const cancellationPending =
                          leave.status === "Approved" &&
                          leave.cancellationStatus === "Pending";

                        return (
                          <tr
                            key={leave._id}
                            className="transition hover:bg-slate-50/70"
                          >
                            {/* EMPLOYEE */}
                            <td className="px-5 py-4">
                              <div className="flex min-w-[190px] items-center gap-3">
                                <Avatar employee={employee} />
                                <div className="min-w-0">
                                  <p className="truncate text-sm font-semibold text-slate-800">
                                    {employee.fullName || "Employee"}
                                  </p>
                                  <p className="mt-1 text-xs text-slate-400">
                                    {employee.employeeId || "—"}
                                  </p>
                                  <p className="mt-0.5 text-xs text-slate-400">
                                    {employee.department || "—"}
                                  </p>
                                </div>
                              </div>
                            </td>

                            {/* TYPE */}
                            <td className="px-5 py-4">
                              <span
                                className={`inline-flex whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold ${
                                  leaveTypeStyles[leave.leaveType] ||
                                  "bg-slate-100 text-slate-600"
                                }`}
                              >
                                {leave.leaveType || "—"}
                              </span>
                            </td>

                            {/* DURATION */}
                            <td className="whitespace-nowrap px-5 py-4">
                              <div className="flex items-center gap-2 text-sm text-slate-600">
                                <CalendarRange
                                  size={15}
                                  className="shrink-0 text-slate-400"
                                />
                                {formatDateRange(
                                  leave.startDate,
                                  leave.endDate
                                )}
                              </div>
                            </td>

                            {/* DAYS */}
                            <td className="px-5 py-4">
                              <span className="text-sm font-bold text-slate-800">
                                {leave.totalDays ?? 0}
                              </span>
                              <span className="ml-1 text-xs text-slate-400">
                                days
                              </span>
                            </td>

                            {/* REASON */}
                            <td className="max-w-[190px] px-5 py-4">
                              <p
                                title={leave.reason}
                                className="truncate text-sm text-slate-600"
                              >
                                {leave.reason || "—"}
                              </p>
                              {leave.adminRemarks && (
                                <p
                                  title={leave.adminRemarks}
                                  className="mt-1 truncate text-xs text-slate-400"
                                >
                                  Admin: {leave.adminRemarks}
                                </p>
                              )}
                            </td>

                            {/* STATUS */}
                            <td className="px-5 py-4">
                              <div className="flex flex-col items-start gap-2">
                                <StatusBadge status={leave.status} />

                                {cancellationPending && (
                                  <span className="rounded-full bg-violet-50 px-2.5 py-1 text-[10px] font-semibold text-violet-700">
                                    Cancellation Pending
                                  </span>
                                )}

                                {leave.cancellationStatus === "Rejected" && (
                                  <span className="text-[10px] font-semibold text-rose-600">
                                    Cancellation Rejected
                                  </span>
                                )}
                              </div>
                            </td>

                            {/* ATTACHMENT */}
                            <td className="px-5 py-4">
                              {leave.attachment?.url ? (
                                <a
                                  href={leave.attachment.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
                                >
                                  <FileText size={14} />
                                  View File
                                  <ArrowUpRight size={12} />
                                </a>
                              ) : (
                                <span className="text-xs text-slate-400">
                                  No attachment
                                </span>
                              )}
                            </td>

                            {/* ACTIONS */}
                            <td className="px-5 py-4">
                              <div className="flex min-w-[190px] flex-wrap justify-end gap-2">
                                {leave.status === "Pending" && (
                                  <>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        openReviewModal(leave, "Approved")
                                      }
                                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-100"
                                    >
                                      <CheckCircle2 size={14} />
                                      Approve
                                    </button>

                                    <button
                                      type="button"
                                      onClick={() =>
                                        openReviewModal(leave, "Rejected")
                                      }
                                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 transition hover:bg-rose-100"
                                    >
                                      <XCircle size={14} />
                                      Reject
                                    </button>
                                  </>
                                )}

                                {cancellationPending && (
                                  <>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        openReviewModal(
                                          leave,
                                          "Approved",
                                          true
                                        )
                                      }
                                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-100"
                                    >
                                      <CheckCircle2 size={14} />
                                      Approve
                                    </button>

                                    <button
                                      type="button"
                                      onClick={() =>
                                        openReviewModal(
                                          leave,
                                          "Rejected",
                                          true
                                        )
                                      }
                                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 transition hover:bg-rose-100"
                                    >
                                      <XCircle size={14} />
                                      Reject
                                    </button>
                                  </>
                                )}

                                {leave.status !== "Pending" &&
                                  !cancellationPending && (
                                    <button
                                      type="button"
                                      onClick={() => openBalanceModal(employee)}
                                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
                                    >
                                      <Wallet size={14} />
                                      Balance
                                    </button>
                                  )}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {/* EMPTY STATE */}
                {filteredLeaves.length === 0 && (
                  <div className="flex min-h-[300px] flex-col items-center justify-center px-5 text-center">
                    <div className="rounded-2xl bg-slate-100 p-4">
                      <CalendarDays size={30} className="text-slate-400" />
                    </div>
                    <h3 className="mt-4 text-base font-bold text-slate-800">
                      No Leave Requests Found
                    </h3>
                    <p className="mt-1 max-w-sm text-sm text-slate-500">
                      No applications match your current search or filters.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setSearch("");
                        setStatusFilter("All");
                        setTypeFilter("All");
                      }}
                      className="mt-4 cursor-pointer text-sm font-semibold text-blue-600 hover:text-blue-700"
                    >
                      Clear Filters
                    </button>
                  </div>
                )}

                {/* TABLE FOOTER */}
                <div className="flex flex-col justify-between gap-2 border-t border-slate-100 px-5 py-4 text-xs text-slate-500 sm:flex-row sm:items-center">
                  <p>
                    Showing{" "}
                    <span className="font-bold text-slate-800">
                      {filteredLeaves.length}
                    </span>{" "}
                    of{" "}
                    <span className="font-bold text-slate-800">
                      {leaves.length}
                    </span>{" "}
                    requests
                  </p>
                  <p>Leave Management</p>
                </div>
              </>
            )}
          </section>
        )}

        {/* BALANCE TAB */}
        {activeTab === "balance" && (
          <section className="space-y-5">

            {/* BALANCE INTRO */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">
                    Employee Leave Balance
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    Manage casual, sick and paid leave entitlements.
                  </p>
                </div>

                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                  <Wallet size={23} />
                </div>
              </div>

              <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
                <div className="rounded-xl border border-blue-100 bg-blue-50/60 p-4">
                  <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100 text-blue-600">
                    <CalendarDays size={20} />
                  </div>
                  <h3 className="font-bold text-slate-800">Casual Leave</h3>
                  <p className="mt-1 text-xs leading-5 text-slate-500">
                    Personal work and occasional leave.
                  </p>
                </div>

                <div className="rounded-xl border border-rose-100 bg-rose-50/60 p-4">
                  <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-rose-100 text-rose-600">
                    <CalendarCheck size={20} />
                  </div>
                  <h3 className="font-bold text-slate-800">Sick Leave</h3>
                  <p className="mt-1 text-xs leading-5 text-slate-500">
                    Medical and health-related leave.
                  </p>
                </div>

                <div className="rounded-xl border border-violet-100 bg-violet-50/60 p-4">
                  <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-violet-100 text-violet-600">
                    <BriefcaseBusiness size={20} />
                  </div>
                  <h3 className="font-bold text-slate-800">Paid Leave</h3>
                  <p className="mt-1 text-xs leading-5 text-slate-500">
                    Annual paid leave entitlement.
                  </p>
                </div>
              </div>
            </div>

            {/* EMPLOYEE LIST */}
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="flex flex-col justify-between gap-2 border-b border-slate-100 p-5 sm:flex-row sm:items-center">
                <div>
                  <h3 className="font-bold text-slate-900">
                    Employees
                  </h3>
                  <p className="mt-1 text-sm text-slate-500">
                    Select an employee to update their leave totals.
                  </p>
                </div>

                <span className="inline-flex w-fit items-center gap-2 rounded-lg bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-600">
                  <Users size={15} />
                  {employees.length} Employees
                </span>
              </div>

              {loading ? (
                <div className="flex min-h-[220px] items-center justify-center">
                  <LoaderCircle
                    size={28}
                    className="animate-spin text-blue-600"
                  />
                </div>
              ) : employees.length === 0 ? (
                <div className="flex min-h-[250px] flex-col items-center justify-center px-5 text-center">
                  <UserRound size={30} className="text-slate-300" />
                  <p className="mt-3 font-semibold text-slate-700">
                    No Employees Available
                  </p>
                  <p className="mt-1 text-sm text-slate-500">
                    Employees will appear here when leave requests are available.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-3 p-5 md:grid-cols-2 xl:grid-cols-3">
                  {employees.map((employee) => (
                    <div
                      key={employee._id}
                      className="flex min-w-0 items-center justify-between gap-3 rounded-xl border border-slate-200 p-4 transition hover:border-blue-200 hover:shadow-sm"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <Avatar employee={employee} size="h-10 w-10" />

                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-slate-800">
                            {employee.fullName || "Employee"}
                          </p>
                          <p className="mt-1 text-xs text-slate-400">
                            {employee.employeeId || "—"}
                          </p>
                          <p className="mt-0.5 truncate text-xs text-slate-400">
                            {employee.department || "—"}
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => openBalanceModal(employee)}
                        className="inline-flex cursor-pointer shrink-0 items-center gap-1.5 rounded-lg bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700 transition hover:bg-blue-100"
                      >
                        <Pencil size={13} />
                        Manage
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <div className="border-t border-blue-100 bg-blue-50/60 p-4 sm:p-5">
                <div className="flex items-start gap-3">
                  <ShieldCheck
                    size={19}
                    className="mt-0.5 shrink-0 text-blue-600"
                  />
                  <div>
                    <p className="text-sm font-semibold text-blue-900">
                      Important information
                    </p>
                    <p className="mt-1 text-xs leading-5 text-blue-700">
                      Your backend currently provides an API to update leave
                      totals, but no separate API to fetch existing balances.
                      The actual balance will be displayed here in the modal
                      after a successful update.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}
      </div>

      {/* -------------------- REVIEW MODAL -------------------- */}
      {reviewModal && selectedLeave && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4 backdrop-blur-sm">
          <div className="my-auto w-full max-w-[480px] overflow-hidden rounded-2xl bg-white shadow-2xl">

            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  {reviewAction.startsWith("Cancellation")
                    ? "Review Cancellation"
                    : "Review Leave Request"}
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                  Confirm your decision for this application.
                </p>
              </div>

              <button
                type="button"
                onClick={closeReviewModal}
                disabled={processing}
                className="cursor-pointer rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:cursor-not-allowed"
              >
                <X size={19} />
              </button>
            </div>

            <div className="space-y-4 p-5">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <div className="flex items-center gap-3">
                  <Avatar employee={selectedLeave.employee} />

                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-slate-800">
                      {selectedLeave.employee?.fullName || "Employee"}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      {selectedLeave.employee?.employeeId || "—"}
                    </p>
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-4 border-t border-slate-200 pt-4">
                  <div>
                    <p className="text-xs text-slate-400">Leave Type</p>
                    <p className="mt-1 text-sm font-semibold text-slate-700">
                      {selectedLeave.leaveType}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-slate-400">Total Days</p>
                    <p className="mt-1 text-sm font-semibold text-slate-700">
                      {selectedLeave.totalDays} Days
                    </p>
                  </div>

                  <div className="col-span-2">
                    <p className="text-xs text-slate-400">Duration</p>
                    <p className="mt-1 text-sm font-semibold text-slate-700">
                      {formatDateRange(
                        selectedLeave.startDate,
                        selectedLeave.endDate
                      )}
                    </p>
                  </div>

                  <div className="col-span-2">
                    <p className="text-xs text-slate-400">Employee Reason</p>
                    <p className="mt-1 text-sm text-slate-700">
                      {selectedLeave.reason || "—"}
                    </p>
                  </div>
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  {reviewAction.startsWith("Cancellation")
                    ? "Cancellation Remarks"
                    : "Admin Remarks"}
                  <span className="ml-1 font-normal text-slate-400">
                    (Optional)
                  </span>
                </label>

                <textarea
                  rows={3}
                  value={adminRemarks}
                  onChange={(event) => setAdminRemarks(event.target.value)}
                  placeholder="Write your remarks here..."
                  className="w-full resize-none rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:ring-4 focus:ring-blue-50"
                />
              </div>

              <div
                className={`rounded-xl border p-3 text-xs leading-5 ${
                  reviewAction.includes("Approved")
                    ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                    : "border-rose-200 bg-rose-50 text-rose-800"
                }`}
              >
                {reviewAction.includes("Approved")
                  ? "You are approving this request. The employee's leave balance may be updated by the backend."
                  : "You are rejecting this request. Please confirm your decision."}
              </div>
            </div>

            <div className="flex flex-col-reverse gap-2 border-t border-slate-100 px-5 py-4 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={closeReviewModal}
                disabled={processing}
                className="cursor-pointer rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={submitReview}
                disabled={processing}
                className={`inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition disabled:cursor-not-allowed disabled:opacity-60 ${
                  reviewAction.includes("Approved")
                    ? "bg-emerald-600 hover:bg-emerald-700"
                    : "bg-rose-600 hover:bg-rose-700"
                }`}
              >
                {processing && (
                  <LoaderCircle size={16} className="animate-spin" />
                )}
                Confirm {reviewAction.replace("Cancellation ", "")}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* -------------------- BALANCE MODAL -------------------- */}
      {balanceModal && selectedEmployee && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4 backdrop-blur-sm">
          <div className="my-auto max-h-[92vh] w-full max-w-[480px] overflow-y-auto rounded-2xl bg-white shadow-2xl">

            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-100 bg-white px-5 py-4">
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  Manage Leave Balance
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                  Update employee leave entitlements.
                </p>
              </div>

              <button
                type="button"
                onClick={closeBalanceModal}
                disabled={processing}
                className="cursor-pointer rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:cursor-not-allowed"
              >
                <X size={19} />
              </button>
            </div>

            <div className="space-y-5 p-5">
              {/* EMPLOYEE */}
              <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3">
                <Avatar employee={selectedEmployee} />

                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-slate-800">
                    {selectedEmployee.fullName}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    {selectedEmployee.employeeId || "—"}
                    {selectedEmployee.department
                      ? ` · ${selectedEmployee.department}`
                      : ""}
                  </p>
                </div>
              </div>

              {/* INPUTS */}
              <div>
                <h4 className="text-sm font-bold text-slate-800">
                  Set Leave Totals
                </h4>
                <p className="mt-1 text-xs leading-5 text-slate-500">
                  Enter the new total entitlement. Leave a field empty to keep
                  its existing total unchanged.
                </p>

                <div className="mt-4 space-y-4">
                  {[
                    {
                      name: "casual",
                      label: "Casual Leave",
                      color: "text-blue-600",
                    },
                    {
                      name: "sick",
                      label: "Sick Leave",
                      color: "text-rose-600",
                    },
                    {
                      name: "paid",
                      label: "Paid Leave",
                      color: "text-violet-600",
                    },
                  ].map((item) => (
                    <div key={item.name}>
                      <label
                        htmlFor={`balance-${item.name}`}
                        className="mb-2 block text-sm font-semibold text-slate-700"
                      >
                        <span className={`${item.color} mr-1`}>●</span>
                        {item.label} Total (Days)
                      </label>

                      <input
                        id={`balance-${item.name}`}
                        type="number"
                        min="0"
                        step="1"
                        name={item.name}
                        value={balanceForm[item.name]}
                        onChange={handleBalanceChange}
                        placeholder="Enter total days"
                        className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:ring-4 focus:ring-blue-50"
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* UPDATED BALANCE */}
              {updatedBalance && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4">
                  <div className="mb-3 flex items-center gap-2">
                    <CheckCircle2 size={18} className="text-emerald-600" />
                    <p className="text-sm font-bold text-emerald-800">
                      Updated Leave Balance
                    </p>
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    {["casual", "sick", "paid"].map((key) => (
                      <div
                        key={key}
                        className="rounded-lg bg-white p-3 text-center"
                      >
                        <p className="text-xs font-medium capitalize text-slate-500">
                          {key}
                        </p>
                        <p className="mt-1 text-xl font-bold text-slate-800">
                          {updatedBalance[key]?.total ?? 0}
                        </p>
                        <p className="mt-1 text-[10px] text-slate-400">
                          Used: {updatedBalance[key]?.used ?? 0}
                        </p>
                        <p className="text-[10px] font-semibold text-emerald-600">
                          Remaining:{" "}
                          {(updatedBalance[key]?.total ?? 0) -
                            (updatedBalance[key]?.used ?? 0)}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* INFORMATION */}
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-3">
                <div className="flex items-start gap-2">
                  <AlertCircle
                    size={17}
                    className="mt-0.5 shrink-0 text-amber-600"
                  />
                  <p className="text-xs leading-5 text-amber-800">
                    Total leave days cannot be less than already used leave
                    days. The backend validates this before saving.
                  </p>
                </div>
              </div>
            </div>

            <div className="sticky bottom-0 flex flex-col-reverse gap-2 border-t border-slate-100 bg-white px-5 py-4 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={closeBalanceModal}
                disabled={processing}
                className="cursor-pointer rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Close
              </button>

              <button
                type="button"
                onClick={submitBalance}
                disabled={processing}
                className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {processing ? (
                  <LoaderCircle size={16} className="animate-spin" />
                ) : (
                  <Wallet size={16} />
                )}
                Update Balance
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Leaves;

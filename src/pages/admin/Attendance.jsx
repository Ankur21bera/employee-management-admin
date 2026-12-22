
import { useCallback, useEffect, useMemo, useState } from "react";
import { useDispatch } from "react-redux";
import { adminApiRequest } from "../../redux/slices/adminSlice";
import toast from "react-hot-toast";

import {
  CalendarDays,
  Clock3,
  Users,
  UserCheck,
  UserX,
  AlertCircle,
  Search,
  RefreshCw,
  ChevronDown,
  CheckCircle2,
  XCircle,
  Timer,
  CalendarCheck,
  Filter,
  MoreHorizontal,
  LoaderCircle,
  ClipboardList,
  Building2,
  BriefcaseBusiness,
  X,
  Image as ImageIcon,
} from "lucide-react";

const getLocalDate = () => {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());

  const values = {};
  parts.forEach((part) => {
    values[part.type] = part.value;
  });

  return `${values.year}-${values.month}-${values.day}`;
};

const getCurrentMonth = () => getLocalDate().slice(0, 7);

const formatDate = (date) => {
  if (!date) return "—";

  return new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const formatTime = (time) => {
  if (!time) return "—";

  const date = new Date(time);

  if (Number.isNaN(date.getTime())) return time;

  return date.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
};

const statusStyles = {
  Present: "bg-emerald-50 text-emerald-700 border-emerald-200",
  Late: "bg-amber-50 text-amber-700 border-amber-200",
  "Half-Day": "bg-violet-50 text-violet-700 border-violet-200",
  Absent: "bg-rose-50 text-rose-700 border-rose-200",
  "Not Checked In": "bg-slate-100 text-slate-600 border-slate-200",
};

const statusOptions = ["Present", "Late", "Half-Day", "Absent"];

const Attendance = () => {
  const dispatch = useDispatch();

  const [activeTab, setActiveTab] = useState("today");
  const [todayData, setTodayData] = useState(null);
  const [monthlyData, setMonthlyData] = useState(null);

  const [month, setMonth] = useState(getCurrentMonth());
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [updatingId, setUpdatingId] = useState("");

  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [showAbsentModal, setShowAbsentModal] = useState(false);
  const [absentRemarks, setAbsentRemarks] = useState("");

  const apiRequest = useCallback(
    async (url, method = "GET", data = null) => {
      const result = await dispatch(
        adminApiRequest({
          url,
          method,
          data,
        })
      ).unwrap();

      return result.data;
    },
    [dispatch]
  );

  const fetchTodayAttendance = useCallback(
    async (showLoader = true) => {
      try {
        if (showLoader) setLoading(true);
        else setRefreshing(true);

        const response = await apiRequest("/admin/attendance/today");

        if (response?.success) {
          setTodayData(response);
        } else {
          toast.error(response?.message || "Unable To Fetch Attendance");
        }
      } catch (error) {
        toast.error(error?.message || "Failed To Load Attendance");
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [apiRequest]
  );

  const fetchMonthlyAttendance = useCallback(
    async (showLoader = true) => {
      try {
        if (showLoader) setLoading(true);
        else setRefreshing(true);

        const response = await apiRequest(
          `/admin/attendance/monthly?month=${month}`
        );

        if (response?.success) {
          setMonthlyData(response);
        } else {
          toast.error(response?.message || "Unable To Fetch Monthly Attendance");
        }
      } catch (error) {
        toast.error(error?.message || "Failed To Load Monthly Attendance");
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [apiRequest, month]
  );

  useEffect(() => {
    if (activeTab === "today") {
      fetchTodayAttendance();
    } else {
      fetchMonthlyAttendance();
    }
  }, [activeTab, fetchTodayAttendance, fetchMonthlyAttendance]);

  const refreshAttendance = () => {
    if (activeTab === "today") {
      fetchTodayAttendance(false);
    } else {
      fetchMonthlyAttendance(false);
    }
  };

  const allTodayEmployees = useMemo(() => {
    if (!todayData?.employees) return [];

    const groups = todayData.employees;

    return [
      ...(groups.presentEmployees || []),
      ...(groups.lateEmployees || []),
      ...(groups.halfDayEmployees || []),
      ...(groups.absentEmployees || []),
      ...(groups.notCheckedInEmployees || []),
    ];
  }, [todayData]);

  const filteredTodayEmployees = useMemo(() => {
    return allTodayEmployees.filter((employee) => {
      const query = search.toLowerCase();

      const matchesSearch =
        employee.fullName?.toLowerCase().includes(query) ||
        employee.email?.toLowerCase().includes(query) ||
        employee.employeeId?.toLowerCase().includes(query) ||
        employee.department?.toLowerCase().includes(query);

      const employeeStatus = employee.status || "Not Checked In";

      const matchesStatus =
        statusFilter === "All" || employeeStatus === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [allTodayEmployees, search, statusFilter]);

  const filteredMonthlyRecords = useMemo(() => {
    if (!monthlyData?.attendance) return [];

    return monthlyData.attendance.filter((record) => {
      const employee = record.employee || {};
      const query = search.toLowerCase();

      const matchesSearch =
        employee.fullName?.toLowerCase().includes(query) ||
        employee.employeeId?.toLowerCase().includes(query) ||
        employee.department?.toLowerCase().includes(query);

      const matchesStatus =
        statusFilter === "All" || record.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [monthlyData, search, statusFilter]);

  const updateAttendanceStatus = async (attendanceId, status) => {
    try {
      setUpdatingId(attendanceId);

      const response = await apiRequest(
        `/admin/attendance/${attendanceId}/status`,
        "PATCH",
        { status }
      );

      if (response?.success) {
        toast.success(response.message || "Attendance Updated Successfully");
        await fetchTodayAttendance(false);
      } else {
        toast.error(response?.message || "Unable To Update Attendance");
      }
    } catch (error) {
      toast.error(error?.message || "Attendance Update Failed");
    } finally {
      setUpdatingId("");
    }
  };

  const openAbsentModal = (employee) => {
    setSelectedEmployee(employee);
    setAbsentRemarks("");
    setShowAbsentModal(true);
  };

  const markEmployeeAbsent = async () => {
    if (!selectedEmployee) return;

    try {
      setUpdatingId(selectedEmployee._id);

      const response = await apiRequest(
        "/admin/attendance/mark-absent",
        "POST",
        {
          employeeId: selectedEmployee._id,
          date: todayData?.date || getLocalDate(),
          remarks: absentRemarks.trim() || "Marked absent by Admin",
        }
      );

      if (response?.success) {
        toast.success(response.message || "Employee Marked Absent");
        setShowAbsentModal(false);
        setSelectedEmployee(null);
        await fetchTodayAttendance(false);
      } else {
        toast.error(response?.message || "Unable To Mark Absent");
      }
    } catch (error) {
      toast.error(error?.message || "Failed To Mark Absent");
    } finally {
      setUpdatingId("");
    }
  };

  const summary = todayData?.summary || {
    totalEmployees: 0,
    present: 0,
    late: 0,
    halfDay: 0,
    absent: 0,
    notCheckedIn: 0,
  };

  const monthlySummary = monthlyData?.summary || {
    totalRecords: 0,
    present: 0,
    late: 0,
    halfDay: 0,
    absent: 0,
    totalWorkingHours: 0,
  };

  const summaryCards = [
    {
      title: "Total Employees",
      value: summary.totalEmployees,
      icon: Users,
      color: "blue",
      description: "Active employees",
    },
    {
      title: "Present",
      value: summary.present,
      icon: UserCheck,
      color: "emerald",
      description: "On time attendance",
    },
    {
      title: "Late Arrivals",
      value: summary.late,
      icon: Clock3,
      color: "amber",
      description: "Arrived late",
    },
    {
      title: "Half Day",
      value: summary.halfDay,
      icon: Timer,
      color: "violet",
      description: "Half day attendance",
    },
    {
      title: "Absent",
      value: summary.absent,
      icon: UserX,
      color: "rose",
      description: "Marked absent",
    },
    {
      title: "Not Checked In",
      value: summary.notCheckedIn,
      icon: AlertCircle,
      color: "slate",
      description: "No attendance record",
    },
  ];

  const colorClasses = {
    blue: "bg-blue-50 text-blue-600",
    emerald: "bg-emerald-50 text-emerald-600",
    amber: "bg-amber-50 text-amber-600",
    violet: "bg-violet-50 text-violet-600",
    rose: "bg-rose-50 text-rose-600",
    slate: "bg-slate-100 text-slate-600",
  };

  const tabs = [
    { id: "today", label: "Today's Attendance", icon: CalendarCheck },
    { id: "monthly", label: "Monthly Report", icon: CalendarDays },
  ];

  return (
    <div className="min-h-screen bg-[#f8fafc] p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-[1600px] space-y-6">

        {/* Header */}
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm font-medium text-slate-500">
              <span>WorkSphere</span>
              <span>/</span>
              <span className="text-blue-600">Attendance</span>
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Attendance Management
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Monitor employee attendance and manage daily records.
            </p>
          </div>

          <button
            onClick={refreshAttendance}
            disabled={loading || refreshing}
            className="inline-flex items-center justify-center cursor-pointer gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <RefreshCw
              size={16}
              className={refreshing ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </div>

        {/* Tabs */}
        <div className="flex w-full gap-1 overflow-x-auto rounded-xl border border-slate-200 bg-white p-1.5 shadow-sm sm:w-fit">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;

            return (
              <button
                key={tab.id}
                onClick={() => {
                  setActiveTab(tab.id);
                  setSearch("");
                  setStatusFilter("All");
                }}
                className={`inline-flex cursor-pointer shrink-0 items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition ${
                  active
                    ? "bg-blue-600 text-white shadow-sm"
                    : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                <Icon size={17} />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Today's Attendance */}
        {activeTab === "today" && (
          <>
            {/* Date Banner */}
            <div className="flex flex-col justify-between gap-3 rounded-2xl bg-gradient-to-r from-[#172554] via-[#1e40af] to-[#2563eb] p-5 text-white shadow-lg shadow-blue-900/10 sm:flex-row sm:items-center sm:p-6">
              <div>
                <p className="text-sm font-medium text-blue-100">
                  Attendance Overview
                </p>

                <h2 className="mt-1 text-xl font-bold sm:text-2xl">
                  {todayData?.date
                    ? new Date(`${todayData.date}T00:00:00`).toLocaleDateString(
                        "en-IN",
                        {
                          weekday: "long",
                          day: "2-digit",
                          month: "long",
                          year: "numeric",
                        }
                      )
                    : "Today's Attendance"}
                </h2>

                <p className="mt-1 text-sm text-blue-100">
                  Daily employee attendance summary
                </p>
              </div>

              <div className="flex items-center gap-3 rounded-xl border border-white/20 bg-white/10 px-4 py-3">
                <div className="rounded-lg bg-white/15 p-2">
                  <CalendarDays size={22} />
                </div>
                <div>
                  <p className="text-xs text-blue-100">Total Workforce</p>
                  <p className="text-xl font-bold">
                    {summary.totalEmployees} Employees
                  </p>
                </div>
              </div>
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {summaryCards.map((card) => {
                const Icon = card.icon;

                return (
                  <div
                    key={card.title}
                    className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="text-sm font-medium text-slate-500">
                          {card.title}
                        </p>

                        <h3 className="mt-3 text-3xl font-bold tracking-tight text-slate-900">
                          {card.value}
                        </h3>

                        <p className="mt-1 text-xs text-slate-400">
                          {card.description}
                        </p>
                      </div>

                      <div
                        className={`rounded-xl p-3 ${colorClasses[card.color]}`}
                      >
                        <Icon size={22} />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Attendance Table */}
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="flex flex-col gap-4 border-b border-slate-100 p-5 lg:flex-row lg:items-center lg:justify-between">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">
                    Employee Attendance
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    View and manage today's employee records.
                  </p>
                </div>

                <div className="flex flex-col gap-3 sm:flex-row">
                  <div className="relative">
                    <Search
                      size={17}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                    />
                    <input
                      type="text"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Search employees..."
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-blue-400 focus:bg-white focus:ring-4 focus:ring-blue-50 sm:w-64"
                    />
                  </div>

                  <div className="relative">
                    <Filter
                      size={16}
                      className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                    />
                    <select
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value)}
                      className="w-full appearance-none rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-9 text-sm font-medium text-slate-700 outline-none focus:border-blue-400 focus:ring-4 focus:ring-blue-50 sm:w-48"
                    >
                      <option value="All">All Status</option>
                      <option value="Present">Present</option>
                      <option value="Late">Late</option>
                      <option value="Half-Day">Half-Day</option>
                      <option value="Absent">Absent</option>
                      <option value="Not Checked In">Not Checked In</option>
                    </select>
                    <ChevronDown
                      size={15}
                      className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                    />
                  </div>
                </div>
              </div>

              {loading ? (
                <div className="flex min-h-[300px] flex-col items-center justify-center gap-3">
                  <LoaderCircle
                    size={30}
                    className="animate-spin text-blue-600"
                  />
                  <p className="text-sm font-medium text-slate-500">
                    Loading attendance...
                  </p>
                </div>
              ) : (
                <>
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[900px] text-left">
                      <thead className="bg-slate-50">
                        <tr className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                          <th className="px-5 py-4">Employee</th>
                          <th className="px-5 py-4">Department</th>
                          <th className="px-5 py-4">Check In</th>
                          <th className="px-5 py-4">Check Out</th>
                          <th className="px-5 py-4">Working Hours</th>
                          <th className="px-5 py-4">Status</th>
                          <th className="px-5 py-4 text-right">Action</th>
                        </tr>
                      </thead>

                      <tbody className="divide-y divide-slate-100">
                        {filteredTodayEmployees.map((employee) => {
                          const currentStatus =
                            employee.status || "Not Checked In";

                          const isUpdating = updatingId === employee._id;

                          return (
                            <tr
                              key={employee._id}
                              className="transition hover:bg-slate-50/80"
                            >
                              <td className="px-5 py-4">
                                <div className="flex items-center gap-3">
                                  <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full border border-slate-200 bg-slate-100">
                                    {employee.profilePicture?.url ? (
                                      <img
                                        src={employee.profilePicture.url}
                                        alt={employee.fullName}
                                        className="h-full w-full object-cover"
                                      />
                                    ) : (
                                      <span className="text-sm font-bold text-slate-500">
                                        {employee.fullName
                                          ?.charAt(0)
                                          ?.toUpperCase()}
                                      </span>
                                    )}
                                  </div>

                                  <div className="min-w-0">
                                    <p className="font-semibold text-slate-800">
                                      {employee.fullName}
                                    </p>
                                    <p className="mt-0.5 text-xs text-slate-400">
                                      {employee.employeeId}
                                    </p>
                                  </div>
                                </div>
                              </td>

                              <td className="px-5 py-4">
                                <div className="flex items-center gap-2 text-sm text-slate-600">
                                  <Building2
                                    size={15}
                                    className="text-slate-400"
                                  />
                                  {employee.department || "—"}
                                </div>
                                <p className="mt-1 text-xs text-slate-400">
                                  {employee.designation || "—"}
                                </p>
                              </td>

                              <td className="px-5 py-4 text-sm font-medium text-slate-700">
                                {formatTime(employee.checkIn)}
                              </td>

                              <td className="px-5 py-4 text-sm font-medium text-slate-700">
                                {formatTime(employee.checkOut)}
                              </td>

                              <td className="px-5 py-4 text-sm font-semibold text-slate-700">
                                {employee.workingHours != null
                                  ? `${employee.workingHours} hrs`
                                  : "—"}
                              </td>

                              <td className="px-5 py-4">
                                <span
                                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold ${statusStyles[currentStatus]}`}
                                >
                                  <span className="h-1.5 w-1.5 rounded-full bg-current" />
                                  {currentStatus}
                                </span>
                              </td>

                              <td className="px-5 py-4">
                                <div className="flex justify-end">
                                  {currentStatus === "Not Checked In" ? (
                                    <button
                                      onClick={() => openAbsentModal(employee)}
                                      disabled={isUpdating}
                                      className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 transition hover:bg-rose-100 disabled:opacity-50"
                                    >
                                      <UserX size={14} />
                                      Mark Absent
                                    </button>
                                  ) : (
                                    <div className="relative">
                                      <select
                                        value={currentStatus}
                                        disabled={isUpdating}
                                        onChange={(e) =>
                                          updateAttendanceStatus(
                                            employee.attendanceId,
                                            e.target.value
                                          )
                                        }
                                        className="max-w-[140px] appearance-none rounded-lg border border-slate-200 bg-white py-2 pl-3 pr-8 text-xs font-semibold text-slate-700 outline-none transition hover:border-blue-300 focus:border-blue-500 focus:ring-4 focus:ring-blue-50 disabled:opacity-50"
                                      >
                                        {statusOptions.map((status) => (
                                          <option key={status} value={status}>
                                            {status}
                                          </option>
                                        ))}
                                      </select>
                                      {isUpdating ? (
                                        <LoaderCircle
                                          size={13}
                                          className="absolute right-2 top-1/2 -translate-y-1/2 animate-spin text-blue-600"
                                        />
                                      ) : (
                                        <ChevronDown
                                          size={13}
                                          className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-slate-400"
                                        />
                                      )}
                                    </div>
                                  )}
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                  {filteredTodayEmployees.length === 0 && (
                    <div className="flex min-h-[240px] flex-col items-center justify-center px-4 text-center">
                      <div className="rounded-2xl bg-slate-100 p-4">
                        <ClipboardList
                          size={28}
                          className="text-slate-400"
                        />
                      </div>
                      <h3 className="mt-4 font-semibold text-slate-800">
                        No Employees Found
                      </h3>
                      <p className="mt-1 text-sm text-slate-500">
                        Try changing your search or status filter.
                      </p>
                    </div>
                  )}

                  <div className="flex flex-col justify-between gap-2 border-t border-slate-100 px-5 py-4 text-xs text-slate-500 sm:flex-row sm:items-center">
                    <p>
                      Showing{" "}
                      <span className="font-semibold text-slate-700">
                        {filteredTodayEmployees.length}
                      </span>{" "}
                      of{" "}
                      <span className="font-semibold text-slate-700">
                        {allTodayEmployees.length}
                      </span>{" "}
                      employees
                    </p>
                    <p>Attendance date: {formatDate(todayData?.date)}</p>
                  </div>
                </>
              )}
            </div>
          </>
        )}

        {/* Monthly Attendance */}
        {activeTab === "monthly" && (
          <>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {[
                {
                  title: "Total Records",
                  value: monthlySummary.totalRecords,
                  icon: ClipboardList,
                  color: "blue",
                },
                {
                  title: "Present",
                  value: monthlySummary.present,
                  icon: UserCheck,
                  color: "emerald",
                },
                {
                  title: "Late",
                  value: monthlySummary.late,
                  icon: Clock3,
                  color: "amber",
                },
                {
                  title: "Total Working Hours",
                  value: `${monthlySummary.totalWorkingHours} hrs`,
                  icon: Timer,
                  color: "violet",
                },
              ].map((item) => {
                const Icon = item.icon;

                return (
                  <div
                    key={item.title}
                    className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-slate-500">
                          {item.title}
                        </p>
                        <h3 className="mt-3 text-2xl font-bold text-slate-900">
                          {item.value}
                        </h3>
                      </div>

                      <div className={`rounded-xl p-3 ${colorClasses[item.color]}`}>
                        <Icon size={22} />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="flex flex-col gap-4 border-b border-slate-100 p-5 lg:flex-row lg:items-center lg:justify-between">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">
                    Monthly Attendance Report
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    Review employee attendance records month by month.
                  </p>
                </div>

                <div className="flex flex-col gap-3 sm:flex-row">
                  <input
                    type="month"
                    value={month}
                    max={getCurrentMonth()}
                    onChange={(e) => setMonth(e.target.value)}
                    className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm font-medium text-slate-700 outline-none focus:border-blue-400 focus:bg-white focus:ring-4 focus:ring-blue-50"
                  />

                  <div className="relative">
                    <Search
                      size={17}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                    />
                    <input
                      type="text"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Search employees..."
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-blue-400 focus:bg-white focus:ring-4 focus:ring-blue-50 sm:w-56"
                    />
                  </div>

                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-medium text-slate-700 outline-none focus:border-blue-400 focus:ring-4 focus:ring-blue-50"
                  >
                    <option value="All">All Status</option>
                    {statusOptions.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {loading ? (
                <div className="flex min-h-[300px] flex-col items-center justify-center gap-3">
                  <LoaderCircle
                    size={30}
                    className="animate-spin text-blue-600"
                  />
                  <p className="text-sm font-medium text-slate-500">
                    Loading monthly report...
                  </p>
                </div>
              ) : (
                <>
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[850px] text-left">
                      <thead className="bg-slate-50">
                        <tr className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                          <th className="px-5 py-4">Employee</th>
                          <th className="px-5 py-4">Date</th>
                          <th className="px-5 py-4">Check In</th>
                          <th className="px-5 py-4">Check Out</th>
                          <th className="px-5 py-4">Working Hours</th>
                          <th className="px-5 py-4">Status</th>
                        </tr>
                      </thead>

                      <tbody className="divide-y divide-slate-100">
                        {filteredMonthlyRecords.map((record) => {
                          const employee = record.employee || {};

                          return (
                            <tr
                              key={record._id}
                              className="transition hover:bg-slate-50/80"
                            >
                              <td className="px-5 py-4">
                                <div className="flex items-center gap-3">
                                  <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full border border-slate-200 bg-slate-100">
                                    {employee.profilePicture?.url ? (
                                      <img
                                        src={employee.profilePicture.url}
                                        alt={employee.fullName}
                                        className="h-full w-full object-cover"
                                      />
                                    ) : (
                                      <span className="text-sm font-bold text-slate-500">
                                        {employee.fullName
                                          ?.charAt(0)
                                          ?.toUpperCase() || "?"}
                                      </span>
                                    )}
                                  </div>

                                  <div>
                                    <p className="font-semibold text-slate-800">
                                      {employee.fullName || "Employee"}
                                    </p>
                                    <p className="mt-0.5 text-xs text-slate-400">
                                      {employee.employeeId || "—"}
                                    </p>
                                  </div>
                                </div>
                              </td>

                              <td className="px-5 py-4 text-sm font-medium text-slate-700">
                                {formatDate(record.date)}
                              </td>

                              <td className="px-5 py-4 text-sm text-slate-600">
                                {formatTime(record.checkIn)}
                              </td>

                              <td className="px-5 py-4 text-sm text-slate-600">
                                {formatTime(record.checkOut)}
                              </td>

                              <td className="px-5 py-4 text-sm font-semibold text-slate-700">
                                {record.workingHours || 0} hrs
                              </td>

                              <td className="px-5 py-4">
                                <span
                                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold ${statusStyles[record.status] || statusStyles.Absent}`}
                                >
                                  <span className="h-1.5 w-1.5 rounded-full bg-current" />
                                  {record.status}
                                </span>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                  {filteredMonthlyRecords.length === 0 && (
                    <div className="flex min-h-[240px] flex-col items-center justify-center px-4 text-center">
                      <div className="rounded-2xl bg-slate-100 p-4">
                        <CalendarDays
                          size={28}
                          className="text-slate-400"
                        />
                      </div>
                      <h3 className="mt-4 font-semibold text-slate-800">
                        No Attendance Records
                      </h3>
                      <p className="mt-1 text-sm text-slate-500">
                        No matching records found for this month.
                      </p>
                    </div>
                  )}

                  <div className="border-t border-slate-100 px-5 py-4 text-xs text-slate-500">
                    Showing{" "}
                    <span className="font-semibold text-slate-700">
                      {filteredMonthlyRecords.length}
                    </span>{" "}
                    attendance records for{" "}
                    <span className="font-semibold text-slate-700">
                      {month}
                    </span>
                  </div>
                </>
              )}
            </div>
          </>
        )}
      </div>
      {showAbsentModal && selectedEmployee && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  Mark Employee Absent
                </h3>
                <p className="mt-0.5 text-xs text-slate-500">
                  Confirm today's attendance status.
                </p>
              </div>

              <button
                onClick={() => setShowAbsentModal(false)}
                className="rounded-lg p-2 text-slate-400 cursor-pointer transition hover:bg-slate-100 hover:text-slate-700"
              >
                <X size={19} />
              </button>
            </div>
            <div className="space-y-4 p-5">
              <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3">
                <div className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-full bg-slate-200">
                  {selectedEmployee.profilePicture?.url ? (
                    <img
                      src={selectedEmployee.profilePicture.url}
                      alt={selectedEmployee.fullName}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <span className="font-bold text-slate-600">
                      {selectedEmployee.fullName?.charAt(0)}
                    </span>
                  )}
                </div>
                <div>
                  <p className="font-semibold text-slate-800">
                    {selectedEmployee.fullName}
                  </p>
                  <p className="text-xs text-slate-500">
                    {selectedEmployee.employeeId}
                  </p>
                </div>
              </div>
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Remarks
                </label>
                <textarea
                  rows={3}
                  value={absentRemarks}
                  onChange={(e) => setAbsentRemarks(e.target.value)}
                  placeholder="Enter reason or remarks (optional)"
                  className="w-full resize-none rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-blue-400 focus:ring-4 focus:ring-blue-50"
                />
              </div>
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-5 text-amber-800">
                This action will create an Absent attendance record for this
                employee for today.
              </div>
            </div>
            <div className="flex justify-end gap-3 border-t border-slate-100 px-5 py-4">
              <button
                onClick={() => setShowAbsentModal(false)}
                disabled={updatingId === selectedEmployee._id}
                className="rounded-xl border border-slate-200 px-4 py-2.5 cursor-pointer text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
              >
                Cancel
              </button>

              <button
                onClick={markEmployeeAbsent}
                disabled={updatingId === selectedEmployee._id}
                className="inline-flex items-center gap-2 cursor-pointer rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {updatingId === selectedEmployee._id ? (
                  <LoaderCircle size={16} className="animate-spin" />
                ) : (
                  <UserX size={16} />
                )}
                Confirm Absent
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Attendance;

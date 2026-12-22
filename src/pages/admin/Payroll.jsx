
import { useCallback, useEffect, useMemo, useState } from "react";
import { useDispatch } from "react-redux";
import { adminApiRequest } from "../../redux/slices/adminSlice";
import toast from "react-hot-toast";

import {
  Search,
  Plus,
  RefreshCw,
  Wallet,
  Banknote,
  Users,
  Download,
  Eye,
  Pencil,
  X,
  CalendarDays,
  FileText,
  TrendingUp,
  Filter,
  Calculator,
  Mail,
  Building2,
} from "lucide-react";

// ------------------------------------
// CONSTANTS
// ------------------------------------

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const INITIAL_FORM = {
  employeeId: "",
  month: String(new Date().getMonth() + 1),
  year: String(new Date().getFullYear()),
  basicSalary: "",
  allowances: "0",
  bonus: "0",
  deductions: "0",
  remarks: "",
};

// ------------------------------------
// HELPERS
// ------------------------------------

const formatCurrency = (amount) => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(amount) || 0);
};

const formatDate = (date) => {
  if (!date) return "Not generated";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "Not generated";

  return parsedDate.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const getMonthName = (month) => {
  return MONTHS[Number(month) - 1] || "Unknown";
};

const getInitials = (name = "") => {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase())
    .join("");
};

const getErrorMessage = (error, fallback) => {
  return error?.message || error?.data?.message || fallback;
};

const calculateNetSalary = (form) => {
  return (
    Number(form.basicSalary || 0) +
    Number(form.allowances || 0) +
    Number(form.bonus || 0) -
    Number(form.deductions || 0)
  );
};

// ------------------------------------
// MAIN COMPONENT
// ------------------------------------

const Payroll = () => {
  const dispatch = useDispatch();

  const [payrolls, setPayrolls] = useState([]);
  const [employees, setEmployees] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [downloading, setDownloading] = useState("");

  const [search, setSearch] = useState("");
  const [monthFilter, setMonthFilter] = useState("All");
  const [yearFilter, setYearFilter] = useState("All");

  const [modal, setModal] = useState("");
  const [selectedPayroll, setSelectedPayroll] = useState(null);

  const [form, setForm] = useState(INITIAL_FORM);

  // ------------------------------------
  // FETCH PAYROLLS
  // ------------------------------------

  const fetchPayrolls = useCallback(async () => {
    setLoading(true);

    try {
      const result = await dispatch(
        adminApiRequest({
          url: "/admin/salary/all",
          method: "GET",
        })
      ).unwrap();

      const response = result?.data;

      if (response?.success) {
        setPayrolls(response.payrolls || []);
      } else {
        setPayrolls([]);
        toast.error(response?.message || "Unable to load payrolls");
      }
    } catch (error) {
      setPayrolls([]);
      toast.error(getErrorMessage(error, "Failed to load payrolls"));
    } finally {
      setLoading(false);
    }
  }, [dispatch]);

  // ------------------------------------
  // FETCH EMPLOYEES
  // ------------------------------------

  const fetchEmployees = useCallback(async () => {
    try {
      const result = await dispatch(
        adminApiRequest({
          url: "/admin/all",
          method: "GET",
        })
      ).unwrap();

      const response = result?.data;

      if (response?.success) {
        setEmployees(response.employees || []);
      } else {
        setEmployees([]);
        toast.error(response?.message || "Unable to load employees");
      }
    } catch (error) {
      setEmployees([]);
      toast.error(getErrorMessage(error, "Failed to load employees"));
    }
  }, [dispatch]);

  useEffect(() => {
    fetchPayrolls();
    fetchEmployees();
  }, [fetchPayrolls, fetchEmployees]);

  // ------------------------------------
  // FILTERS
  // ------------------------------------

  const filteredPayrolls = useMemo(() => {
    return payrolls.filter((payroll) => {
      const employeeName = payroll.employee?.fullName || "";
      const employeeCode = payroll.employee?.employeeId || "";

      const matchesSearch =
        employeeName.toLowerCase().includes(search.toLowerCase()) ||
        employeeCode.toLowerCase().includes(search.toLowerCase()) ||
        payroll.remarks?.toLowerCase().includes(search.toLowerCase());

      const matchesMonth =
        monthFilter === "All" ||
        String(payroll.month) === String(monthFilter);

      const matchesYear =
        yearFilter === "All" ||
        String(payroll.year) === String(yearFilter);

      return matchesSearch && matchesMonth && matchesYear;
    });
  }, [payrolls, search, monthFilter, yearFilter]);

  // ------------------------------------
  // STATISTICS
  // ------------------------------------

  const stats = useMemo(() => {
    const totalPayroll = payrolls.reduce(
      (total, payroll) => total + Number(payroll.netSalary || 0),
      0
    );

    const totalBasic = payrolls.reduce(
      (total, payroll) => total + Number(payroll.basicSalary || 0),
      0
    );

    const generated = payrolls.filter(
      (payroll) => payroll.payslipGenerated
    ).length;

    return {
      records: payrolls.length,
      totalPayroll,
      totalBasic,
      generated,
    };
  }, [payrolls]);

  const availableYears = useMemo(() => {
    return [...new Set(payrolls.map((payroll) => payroll.year))].sort(
      (a, b) => b - a
    );
  }, [payrolls]);

  // ------------------------------------
  // FORM HANDLERS
  // ------------------------------------

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const resetForm = () => {
    setForm(INITIAL_FORM);
    setSelectedPayroll(null);
  };

  const closeModal = () => {
    setModal("");
    resetForm();
  };

  const handleEmployeeChange = (event) => {
    const employeeId = event.target.value;

    const employee = employees.find(
      (item) => item._id === employeeId
    );

    setForm((previous) => ({
      ...previous,
      employeeId,
      basicSalary: employee
        ? String(employee.basicSalary || 0)
        : "",
    }));
  };

  // ------------------------------------
  // OPEN CREATE MODAL
  // ------------------------------------

  const openCreateModal = () => {
    resetForm();
    setModal("create");
  };

  // ------------------------------------
  // VALIDATE FORM
  // ------------------------------------

  const validateForm = () => {
    if (!form.employeeId) {
      toast.error("Please select an employee");
      return false;
    }

    if (!form.month || !form.year) {
      toast.error("Please select month and year");
      return false;
    }

    const amounts = [
      form.basicSalary,
      form.allowances,
      form.bonus,
      form.deductions,
    ];

    const validAmounts = amounts.every(
      (value) =>
        value !== "" &&
        Number.isFinite(Number(value)) &&
        Number(value) >= 0
    );

    if (!validAmounts) {
      toast.error("Please enter valid salary amounts");
      return false;
    }

    if (calculateNetSalary(form) < 0) {
      toast.error("Deductions cannot exceed total earnings");
      return false;
    }

    return true;
  };

  // ------------------------------------
  // CREATE PAYROLL
  // ------------------------------------

  const handleCreatePayroll = async (event) => {
    event.preventDefault();

    if (!validateForm()) return;

    const payload = {
      employeeId: form.employeeId,
      month: Number(form.month),
      year: Number(form.year),
      basicSalary: Number(form.basicSalary),
      allowances: Number(form.allowances),
      bonus: Number(form.bonus),
      deductions: Number(form.deductions),
      remarks: form.remarks,
    };

    setSaving(true);

    try {
      const result = await dispatch(
        adminApiRequest({
          url: "/admin/salary/create",
          method: "POST",
          data: payload,
        })
      ).unwrap();

      const response = result?.data;

      if (response?.success) {
        toast.success(response.message || "Payroll created successfully");
        closeModal();
        fetchPayrolls();
      } else {
        toast.error(response?.message || "Payroll creation failed");
      }
    } catch (error) {
      toast.error(getErrorMessage(error, "Payroll creation failed"));
    } finally {
      setSaving(false);
    }
  };

  // ------------------------------------
  // FETCH PAYROLL DETAILS
  // ------------------------------------

  const handleViewPayroll = async (payrollId) => {
    try {
      const result = await dispatch(
        adminApiRequest({
          url: `/admin/salary/${payrollId}`,
          method: "GET",
        })
      ).unwrap();

      const response = result?.data;

      if (response?.success) {
        setSelectedPayroll(response.payroll);
        setModal("details");
      } else {
        toast.error(response?.message || "Unable to load payroll");
      }
    } catch (error) {
      toast.error(getErrorMessage(error, "Failed to load payroll details"));
    }
  };

  // ------------------------------------
  // OPEN EDIT MODAL
  // ------------------------------------

  const handleEditPayroll = async (payroll) => {
    try {
      const result = await dispatch(
        adminApiRequest({
          url: `/admin/salary/${payroll._id}`,
          method: "GET",
        })
      ).unwrap();

      const response = result?.data;

      if (!response?.success || !response.payroll) {
        toast.error(response?.message || "Unable to load payroll");
        return;
      }

      const currentPayroll = response.payroll;

      setSelectedPayroll(currentPayroll);

      setForm({
        employeeId:
          currentPayroll.employee?._id ||
          currentPayroll.employee ||
          "",
        month: String(currentPayroll.month),
        year: String(currentPayroll.year),
        basicSalary: String(currentPayroll.basicSalary ?? 0),
        allowances: String(currentPayroll.allowances ?? 0),
        bonus: String(currentPayroll.bonus ?? 0),
        deductions: String(currentPayroll.deductions ?? 0),
        remarks: currentPayroll.remarks || "",
      });

      setModal("edit");
    } catch (error) {
      toast.error(getErrorMessage(error, "Unable to edit payroll"));
    }
  };

  // ------------------------------------
  // UPDATE PAYROLL
  // ------------------------------------

  const handleUpdatePayroll = async (event) => {
    event.preventDefault();

    if (!selectedPayroll?._id) {
      toast.error("Payroll record not found");
      return;
    }

    const amounts = [
      form.basicSalary,
      form.allowances,
      form.bonus,
      form.deductions,
    ];

    const validAmounts = amounts.every(
      (value) =>
        value !== "" &&
        Number.isFinite(Number(value)) &&
        Number(value) >= 0
    );

    if (!validAmounts) {
      toast.error("Please enter valid salary amounts");
      return;
    }

    if (calculateNetSalary(form) < 0) {
      toast.error("Deductions cannot exceed total earnings");
      return;
    }

    const payload = {
      basicSalary: Number(form.basicSalary),
      allowances: Number(form.allowances),
      bonus: Number(form.bonus),
      deductions: Number(form.deductions),
      remarks: form.remarks,
    };

    setSaving(true);

    try {
      const result = await dispatch(
        adminApiRequest({
          url: `/admin/salary/${selectedPayroll._id}`,
          method: "PUT",
          data: payload,
        })
      ).unwrap();

      const response = result?.data;

      if (response?.success) {
        toast.success(response.message || "Payroll updated successfully");
        closeModal();
        fetchPayrolls();
      } else {
        toast.error(response?.message || "Payroll update failed");
      }
    } catch (error) {
      toast.error(getErrorMessage(error, "Payroll update failed"));
    } finally {
      setSaving(false);
    }
  };

  // ------------------------------------
  // DOWNLOAD PAYSLIP
  // ------------------------------------

  const handleDownloadPayslip = async (payrollId) => {
    setDownloading(payrollId);

    try {
      const result = await dispatch(
        adminApiRequest({
          url: `/admin/salary/${payrollId}/payslip`,
          method: "GET",
          responseType: "blob",
        })
      ).unwrap();

      const blob = result?.data;

      if (!(blob instanceof Blob)) {
        toast.error("Invalid payslip response");
        return;
      }

      const contentType = blob.type;

      if (!contentType.includes("pdf")) {
        toast.error("Payslip PDF could not be generated");
        return;
      }

      const downloadUrl = window.URL.createObjectURL(blob);

      const link = document.createElement("a");
      link.href = downloadUrl;
      link.download = `Payslip_${payrollId}.pdf`;

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.URL.revokeObjectURL(downloadUrl);

      toast.success("Payslip downloaded successfully");

      fetchPayrolls();
    } catch (error) {
      toast.error(getErrorMessage(error, "Payslip download failed"));
    } finally {
      setDownloading("");
    }
  };

  // ------------------------------------
  // INPUT STYLES
  // ------------------------------------

  const inputClass =
    "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10";

  const labelClass =
    "mb-2 block text-sm font-semibold text-slate-700";

  // ------------------------------------
  // JSX
  // ------------------------------------

  return (
    <div className="min-h-screen space-y-6 bg-slate-50 p-4 sm:p-6 lg:p-8">

      {/* PAGE HEADER */}

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Payroll Management
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Manage employee salaries, monthly payroll and payslips.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={fetchPayrolls}
            disabled={loading}
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed"
          >
            <RefreshCw
              size={17}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>

          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700"
          >
            <Plus size={18} />
            Create Payroll
          </button>
        </div>
      </div>

      {/* STATISTICS */}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">
                Payroll Records
              </p>

              <h2 className="mt-2 text-3xl font-bold text-slate-900">
                {stats.records}
              </h2>
            </div>

            <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
              <FileText size={24} />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">
                Total Net Payroll
              </p>

              <h2 className="mt-2 text-2xl font-bold text-emerald-600">
                {formatCurrency(stats.totalPayroll)}
              </h2>
            </div>

            <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600">
              <Wallet size={24} />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">
                Total Basic Salary
              </p>

              <h2 className="mt-2 text-2xl font-bold text-blue-600">
                {formatCurrency(stats.totalBasic)}
              </h2>
            </div>

            <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
              <Banknote size={24} />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">
                Payslips Generated
              </p>

              <h2 className="mt-2 text-3xl font-bold text-purple-600">
                {stats.generated}
              </h2>
            </div>

            <div className="rounded-xl bg-purple-50 p-3 text-purple-600">
              <Download size={24} />
            </div>
          </div>
        </div>

      </div>

      {/* INFORMATION BANNER */}

      <div className="flex flex-col gap-3 rounded-2xl border border-blue-100 bg-blue-50 p-5 sm:flex-row sm:items-center">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-blue-600 shadow-sm">
          <Calculator size={22} />
        </div>

        <div>
          <h3 className="font-bold text-blue-900">
            Automatic Net Salary Calculation
          </h3>

          <p className="mt-1 text-sm text-blue-700">
            Net Salary = Basic Salary + Allowances + Bonus − Deductions
          </p>
        </div>
      </div>

      {/* SEARCH AND FILTERS */}

      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">

          <div className="relative xl:col-span-2">
            <Search
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search employee name or ID..."
              className={`${inputClass} pl-11`}
            />
          </div>

          <div className="relative">
            <Filter
              size={17}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <select
              value={monthFilter}
              onChange={(event) => setMonthFilter(event.target.value)}
              className={`${inputClass} cursor-pointer pl-10`}
            >
              <option value="All">All Months</option>

              {MONTHS.map((month, index) => (
                <option key={month} value={index + 1}>
                  {month}
                </option>
              ))}
            </select>
          </div>

          <select
            value={yearFilter}
            onChange={(event) => setYearFilter(event.target.value)}
            className={`${inputClass} cursor-pointer`}
          >
            <option value="All">All Years</option>

            {availableYears.map((year) => (
              <option key={year} value={year}>
                {year}
              </option>
            ))}
          </select>

        </div>
      </div>

      {/* PAYROLL TABLE */}

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

        <div className="flex flex-col justify-between gap-2 border-b border-slate-100 px-5 py-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-bold text-slate-900">
              Salary Records
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              Showing {filteredPayrolls.length} of {payrolls.length} records
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">

          <table className="w-full min-w-[1050px] text-left">

            <thead className="bg-slate-50">
              <tr className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                <th className="px-5 py-4">Employee</th>
                <th className="px-5 py-4">Pay Period</th>
                <th className="px-5 py-4">Basic Salary</th>
                <th className="px-5 py-4">Allowances</th>
                <th className="px-5 py-4">Deductions</th>
                <th className="px-5 py-4">Net Salary</th>
                <th className="px-5 py-4">Payslip</th>
                <th className="px-5 py-4 text-right">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">

              {loading ? (
                <tr>
                  <td colSpan="8" className="px-5 py-16 text-center">
                    <RefreshCw
                      size={28}
                      className="mx-auto animate-spin text-blue-600"
                    />

                    <p className="mt-3 text-sm text-slate-500">
                      Loading payroll records...
                    </p>
                  </td>
                </tr>
              ) : filteredPayrolls.length === 0 ? (
                <tr>
                  <td colSpan="8" className="px-5 py-16 text-center">
                    <Wallet
                      size={36}
                      className="mx-auto text-slate-300"
                    />

                    <p className="mt-3 font-semibold text-slate-700">
                      No payroll records found
                    </p>

                    <p className="mt-1 text-sm text-slate-500">
                      Create a payroll record or change your filters.
                    </p>
                  </td>
                </tr>
              ) : (
                filteredPayrolls.map((payroll) => {
                  const employee = payroll.employee || {};

                  return (
                    <tr
                      key={payroll._id}
                      className="transition hover:bg-slate-50/80"
                    >

                      {/* EMPLOYEE */}

                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-100 text-xs font-bold text-blue-700">
                            {getInitials(employee.fullName || "NA")}
                          </div>

                          <div>
                            <p className="whitespace-nowrap text-sm font-semibold text-slate-800">
                              {employee.fullName || "Unknown Employee"}
                            </p>

                            <p className="text-xs text-slate-500">
                              {employee.employeeId || ""}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* PERIOD */}

                      <td className="px-5 py-4">
                        <p className="whitespace-nowrap text-sm font-semibold text-slate-800">
                          {getMonthName(payroll.month)} {payroll.year}
                        </p>

                        <p className="mt-1 text-xs text-slate-500">
                          {formatDate(payroll.createdAt)}
                        </p>
                      </td>

                      {/* BASIC */}

                      <td className="px-5 py-4 text-sm font-medium text-slate-700">
                        {formatCurrency(payroll.basicSalary)}
                      </td>

                      {/* ALLOWANCES */}

                      <td className="px-5 py-4 text-sm font-medium text-emerald-600">
                        {formatCurrency(
                          Number(payroll.allowances || 0) +
                          Number(payroll.bonus || 0)
                        )}
                      </td>

                      {/* DEDUCTIONS */}

                      <td className="px-5 py-4 text-sm font-medium text-red-600">
                        {formatCurrency(payroll.deductions)}
                      </td>

                      {/* NET SALARY */}

                      <td className="px-5 py-4">
                        <p className="whitespace-nowrap text-sm font-bold text-slate-900">
                          {formatCurrency(payroll.netSalary)}
                        </p>
                      </td>

                      {/* PAYSLIP */}

                      <td className="px-5 py-4">
                        {payroll.payslipGenerated ? (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700">
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                            Generated
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-700">
                            <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                            Not Generated
                          </span>
                        )}
                      </td>

                      {/* ACTIONS */}

                      <td className="px-5 py-4">
                        <div className="flex justify-end gap-1">

                          <button
                            type="button"
                            title="View Details"
                            onClick={() => handleViewPayroll(payroll._id)}
                            className="cursor-pointer rounded-lg p-2 text-slate-500 transition hover:bg-blue-50 hover:text-blue-600"
                          >
                            <Eye size={17} />
                          </button>

                          <button
                            type="button"
                            title="Edit Payroll"
                            onClick={() => handleEditPayroll(payroll)}
                            className="cursor-pointer rounded-lg p-2 text-slate-500 transition hover:bg-amber-50 hover:text-amber-600"
                          >
                            <Pencil size={17} />
                          </button>

                          <button
                            type="button"
                            title="Download Payslip"
                            onClick={() => handleDownloadPayslip(payroll._id)}
                            disabled={downloading === payroll._id}
                            className="cursor-pointer rounded-lg p-2 text-slate-500 transition hover:bg-emerald-50 hover:text-emerald-600 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            {downloading === payroll._id ? (
                              <RefreshCw size={17} className="animate-spin" />
                            ) : (
                              <Download size={17} />
                            )}
                          </button>

                        </div>
                      </td>

                    </tr>
                  );
                })
              )}

            </tbody>
          </table>
        </div>
      </div>

      {/* -------------------------------- */}
      {/* CREATE / EDIT PAYROLL MODAL */}
      {/* -------------------------------- */}

      {(modal === "create" || modal === "edit") && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4 backdrop-blur-sm">

          <div className="my-auto w-full max-w-2xl overflow-hidden rounded-2xl bg-white shadow-2xl">

            {/* HEADER */}

            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  {modal === "edit" ? "Edit Payroll" : "Create Payroll"}
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  {modal === "edit"
                    ? "Update employee salary information."
                    : "Create a monthly salary record for an employee."}
                </p>
              </div>

              <button
                type="button"
                onClick={closeModal}
                className="cursor-pointer rounded-xl p-2 text-slate-500 transition hover:bg-slate-100"
              >
                <X size={21} />
              </button>
            </div>

            {/* FORM */}

            <form
              onSubmit={
                modal === "edit"
                  ? handleUpdatePayroll
                  : handleCreatePayroll
              }
              className="space-y-5 p-6"
            >

              {/* EMPLOYEE */}

              <div>
                <label className={labelClass}>
                  Select Employee <span className="text-red-500">*</span>
                </label>

                <select
                  name="employeeId"
                  value={form.employeeId}
                  onChange={handleEmployeeChange}
                  disabled={modal === "edit"}
                  className={`${inputClass} cursor-pointer disabled:cursor-not-allowed disabled:bg-slate-100`}
                  required
                >
                  <option value="">Choose an employee</option>

                  {employees.map((employee) => (
                    <option
                      key={employee._id}
                      value={employee._id}
                    >
                      {employee.fullName} - {employee.employeeId}
                    </option>
                  ))}
                </select>

                {modal === "edit" && (
                  <p className="mt-1 text-xs text-slate-500">
                    Employee cannot be changed after payroll creation.
                  </p>
                )}
              </div>

              {/* PERIOD */}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                <div>
                  <label className={labelClass}>
                    Month <span className="text-red-500">*</span>
                  </label>

                  <select
                    name="month"
                    value={form.month}
                    onChange={handleChange}
                    disabled={modal === "edit"}
                    className={`${inputClass} cursor-pointer disabled:bg-slate-100`}
                  >
                    {MONTHS.map((month, index) => (
                      <option key={month} value={index + 1}>
                        {month}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className={labelClass}>
                    Year <span className="text-red-500">*</span>
                  </label>

                  <input
                    type="number"
                    name="year"
                    value={form.year}
                    onChange={handleChange}
                    min="2000"
                    max="2100"
                    disabled={modal === "edit"}
                    className={`${inputClass} disabled:bg-slate-100`}
                    required
                  />
                </div>

              </div>

              {/* SALARY AMOUNTS */}

              <div className="rounded-xl border border-slate-200 p-4">
                <div className="mb-4 flex items-center gap-2">
                  <Banknote size={19} className="text-blue-600" />

                  <h3 className="font-bold text-slate-800">
                    Salary Breakdown
                  </h3>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                  <div>
                    <label className={labelClass}>
                      Basic Salary (₹) <span className="text-red-500">*</span>
                    </label>

                    <input
                      type="number"
                      name="basicSalary"
                      value={form.basicSalary}
                      onChange={handleChange}
                      min="0"
                      step="0.01"
                      placeholder="25000"
                      className={inputClass}
                      required
                    />
                  </div>

                  <div>
                    <label className={labelClass}>
                      Allowances (₹)
                    </label>

                    <input
                      type="number"
                      name="allowances"
                      value={form.allowances}
                      onChange={handleChange}
                      min="0"
                      step="0.01"
                      placeholder="3000"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>
                      Bonus (₹)
                    </label>

                    <input
                      type="number"
                      name="bonus"
                      value={form.bonus}
                      onChange={handleChange}
                      min="0"
                      step="0.01"
                      placeholder="2000"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>
                      Deductions (₹)
                    </label>

                    <input
                      type="number"
                      name="deductions"
                      value={form.deductions}
                      onChange={handleChange}
                      min="0"
                      step="0.01"
                      placeholder="1000"
                      className={inputClass}
                    />
                  </div>

                </div>

                {/* NET SALARY PREVIEW */}

                <div className="mt-5 flex items-center justify-between gap-3 rounded-xl bg-emerald-50 p-4">
                  <div>
                    <p className="text-sm font-semibold text-emerald-800">
                      Net Salary
                    </p>

                    <p className="mt-1 text-xs text-emerald-700">
                      Final payable amount
                    </p>
                  </div>

                  <p className="text-xl font-bold text-emerald-700">
                    {formatCurrency(calculateNetSalary(form))}
                  </p>
                </div>
              </div>

              {/* REMARKS */}

              <div>
                <label className={labelClass}>
                  Remarks
                </label>

                <textarea
                  name="remarks"
                  value={form.remarks}
                  onChange={handleChange}
                  rows="3"
                  placeholder="Enter salary remarks..."
                  className={`${inputClass} resize-none`}
                />
              </div>

              {/* BUTTONS */}

              <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">

                <button
                  type="button"
                  onClick={closeModal}
                  disabled={saving}
                  className="cursor-pointer rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving ? (
                    <>
                      <RefreshCw size={16} className="animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Plus size={17} />
                      {modal === "edit"
                        ? "Update Payroll"
                        : "Create Payroll"}
                    </>
                  )}
                </button>

              </div>

            </form>
          </div>
        </div>
      )}

      {/* -------------------------------- */}
      {/* PAYROLL DETAILS MODAL */}
      {/* -------------------------------- */}

      {modal === "details" && selectedPayroll && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4 backdrop-blur-sm">

          <div className="my-auto w-full max-w-2xl overflow-hidden rounded-2xl bg-white shadow-2xl">

            {/* HEADER */}

            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  Payroll Details
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  {getMonthName(selectedPayroll.month)} {selectedPayroll.year}
                </p>
              </div>

              <button
                type="button"
                onClick={closeModal}
                className="cursor-pointer rounded-xl p-2 text-slate-500 transition hover:bg-slate-100"
              >
                <X size={21} />
              </button>
            </div>

            <div className="max-h-[75vh] space-y-5 overflow-y-auto p-6">

              {/* EMPLOYEE INFORMATION */}

              <div className="rounded-xl border border-slate-200 p-4">
                <p className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-400">
                  Employee Information
                </p>

                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-blue-100 font-bold text-blue-700">
                    {getInitials(
                      selectedPayroll.employee?.fullName || "NA"
                    )}
                  </div>

                  <div className="min-w-0">
                    <p className="font-bold text-slate-900">
                      {selectedPayroll.employee?.fullName || "Unknown"}
                    </p>

                    <p className="text-xs text-slate-500">
                      {selectedPayroll.employee?.employeeId || ""}
                    </p>

                    <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
                      <Mail size={12} />
                      {selectedPayroll.employee?.email || ""}
                    </p>
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-1 gap-3 border-t border-slate-100 pt-4 sm:grid-cols-2">
                  <div>
                    <p className="text-xs text-slate-400">Department</p>

                    <p className="mt-1 flex items-center gap-1 text-sm font-semibold text-slate-700">
                      <Building2 size={14} />
                      {selectedPayroll.employee?.department || "Not set"}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-slate-400">Designation</p>

                    <p className="mt-1 text-sm font-semibold text-slate-700">
                      {selectedPayroll.employee?.designation || "Not set"}
                    </p>
                  </div>
                </div>
              </div>

              {/* PAY PERIOD */}

              <div className="flex items-center justify-between rounded-xl bg-blue-50 p-4">
                <div>
                  <p className="text-xs font-semibold text-blue-600">
                    PAY PERIOD
                  </p>

                  <p className="mt-1 text-lg font-bold text-blue-900">
                    {getMonthName(selectedPayroll.month)} {selectedPayroll.year}
                  </p>
                </div>

                <CalendarDays size={25} className="text-blue-600" />
              </div>

              {/* SALARY BREAKDOWN */}

              <div className="rounded-xl border border-slate-200 p-4">
                <h3 className="mb-4 font-bold text-slate-800">
                  Salary Breakdown
                </h3>

                <div className="space-y-3">

                  <div className="flex justify-between gap-3 text-sm">
                    <span className="text-slate-500">Basic Salary</span>

                    <span className="font-semibold text-slate-800">
                      {formatCurrency(selectedPayroll.basicSalary)}
                    </span>
                  </div>

                  <div className="flex justify-between gap-3 text-sm">
                    <span className="text-slate-500">Allowances</span>

                    <span className="font-semibold text-emerald-600">
                      + {formatCurrency(selectedPayroll.allowances)}
                    </span>
                  </div>

                  <div className="flex justify-between gap-3 text-sm">
                    <span className="text-slate-500">Bonus</span>

                    <span className="font-semibold text-emerald-600">
                      + {formatCurrency(selectedPayroll.bonus)}
                    </span>
                  </div>

                  <div className="flex justify-between gap-3 text-sm">
                    <span className="text-slate-500">Deductions</span>

                    <span className="font-semibold text-red-600">
                      - {formatCurrency(selectedPayroll.deductions)}
                    </span>
                  </div>

                  <div className="border-t border-dashed border-slate-200 pt-4">
                    <div className="flex items-center justify-between gap-3">
                      <span className="font-bold text-slate-800">
                        Net Salary
                      </span>

                      <span className="text-2xl font-bold text-emerald-600">
                        {formatCurrency(selectedPayroll.netSalary)}
                      </span>
                    </div>
                  </div>

                </div>
              </div>

              {/* REMARKS */}

              {selectedPayroll.remarks && (
                <div className="rounded-xl bg-slate-50 p-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Remarks
                  </p>

                  <p className="mt-2 whitespace-pre-wrap text-sm text-slate-600">
                    {selectedPayroll.remarks}
                  </p>
                </div>
              )}

              {/* PAYSLIP INFORMATION */}

              <div className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 p-4 sm:flex-row sm:items-center">
                <div className="flex items-center gap-3">
                  <div className="rounded-lg bg-purple-50 p-3 text-purple-600">
                    <FileText size={21} />
                  </div>

                  <div>
                    <p className="text-sm font-bold text-slate-800">
                      Payslip Status
                    </p>

                    <p className="mt-1 text-xs text-slate-500">
                      {selectedPayroll.payslipGenerated
                        ? `Generated on ${formatDate(selectedPayroll.generatedAt)}`
                        : "Payslip not generated yet"}
                    </p>
                  </div>
                </div>

                <span
                  className={`w-fit rounded-full px-3 py-1.5 text-xs font-semibold ${
                    selectedPayroll.payslipGenerated
                      ? "bg-emerald-100 text-emerald-700"
                      : "bg-amber-100 text-amber-700"
                  }`}
                >
                  {selectedPayroll.payslipGenerated
                    ? "Generated"
                    : "Pending"}
                </span>
              </div>

              {/* CREATED INFO */}

              <div className="grid grid-cols-1 gap-3 text-xs text-slate-500 sm:grid-cols-2">
                <p>
                  Created: {formatDate(selectedPayroll.createdAt)}
                </p>

                <p>
                  Last Updated: {formatDate(selectedPayroll.updatedAt)}
                </p>
              </div>

            </div>

            {/* FOOTER */}

            <div className="flex flex-col-reverse justify-end gap-3 border-t border-slate-100 px-6 py-4 sm:flex-row">

              <button
                type="button"
                onClick={closeModal}
                className="cursor-pointer rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
              >
                Close
              </button>

              <button
                type="button"
                onClick={() =>
                  handleDownloadPayslip(selectedPayroll._id)
                }
                disabled={downloading === selectedPayroll._id}
                className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {downloading === selectedPayroll._id ? (
                  <RefreshCw size={16} className="animate-spin" />
                ) : (
                  <Download size={16} />
                )}

                Download Payslip
              </button>

            </div>

          </div>
        </div>
      )}

    </div>
  );
};

export default Payroll;

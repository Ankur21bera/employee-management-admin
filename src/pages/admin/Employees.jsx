
import { useEffect, useMemo, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { adminApiRequest } from "../../redux/slices/adminSlice";
import toast from "react-hot-toast";

import {
  Search,
  Plus,
  Users,
  UserCheck,
  UserX,
  BriefcaseBusiness,
  Eye,
  EyeOff,
  Pencil,
  Trash2,
  X,
  Upload,
  Camera,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  Mail,
  Phone,
  MapPin,
  CalendarDays,
  Building2,
  Wallet,
  UserRound,
  BadgeCheck,
  Check,
  AlertCircle,
  LoaderCircle,
  ShieldCheck,
  ImagePlus,
} from "lucide-react";

// ==============================
// INITIAL FORM
// ==============================

const initialForm = {
  fullName: "",
  email: "",
  password: "",
  phoneNumber: "",
  gender: "",
  dateOfBirth: "",
  address: "",
  department: "",
  designation: "",
  joiningDate: "",
  employmentType: "",
  basicSalary: "",
  accountStatus: "Active",
};

const departments = [
  "IT",
  "HR",
  "Finance",
  "Marketing",
  "Sales",
  "Operations",
  "Design",
  "Customer Support",
];

const employmentTypes = [
  "Full-Time",
  "Part-Time",
  "Contract",
  "Internship",
];

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition duration-200 placeholder:text-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 disabled:cursor-not-allowed disabled:bg-slate-100";

const labelClass =
  "mb-2 block text-sm font-semibold text-slate-700";

const today = new Date();
today.setHours(0, 0, 0, 0);

const todayString = new Date().toISOString().slice(0, 10);

// ==============================
// HELPER FUNCTIONS
// ==============================

const getDateValue = (date) => {
  if (!date) return "";

  return new Date(date).toISOString().slice(0, 10);
};

const getInitials = (name = "") =>
  name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();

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

const formatSalary = (salary) => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(salary || 0));
};

// ==============================
// INPUT VALIDATION
// ==============================

const validateEmployeeForm = (form, isEdit) => {
  const errors = {};

  // Full name
  const fullName = form.fullName.trim();

  if (!fullName) {
    errors.fullName = "Full name is required";
  } else if (fullName.length < 3) {
    errors.fullName = "Name must contain at least 3 characters";
  } else if (fullName.length > 60) {
    errors.fullName = "Name cannot exceed 60 characters";
  } else if (!/^[a-zA-Z\s.'-]+$/.test(fullName)) {
    errors.fullName = "Enter a valid name";
  }

  // Email
  const email = form.email.trim();

  if (!email) {
    errors.email = "Email address is required";
  } else if (
    !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)
  ) {
    errors.email = "Enter a valid email address";
  }

  // Password
  if (!isEdit || form.password) {
    if (!form.password) {
      errors.password = "Password is required";
    } else if (form.password.length < 8) {
      errors.password = "Password must be at least 8 characters";
    } else if (!/[A-Z]/.test(form.password)) {
      errors.password = "Include at least one uppercase letter";
    } else if (!/[a-z]/.test(form.password)) {
      errors.password = "Include at least one lowercase letter";
    } else if (!/[0-9]/.test(form.password)) {
      errors.password = "Include at least one number";
    }
  }

  // Phone
  const phone = form.phoneNumber.replace(/[\s-]/g, "");

  if (!phone) {
    errors.phoneNumber = "Phone number is required";
  } else if (!/^(?:\+91)?[6-9]\d{9}$/.test(phone)) {
    errors.phoneNumber = "Enter a valid 10-digit Indian mobile number";
  }

  // Gender
  if (!form.gender) {
    errors.gender = "Please select gender";
  }

  // Date of birth
  if (!form.dateOfBirth) {
    errors.dateOfBirth = "Date of birth is required";
  } else {
    const dob = new Date(form.dateOfBirth);
    dob.setHours(0, 0, 0, 0);

    if (Number.isNaN(dob.getTime())) {
      errors.dateOfBirth = "Enter a valid date";
    } else if (dob >= today) {
      errors.dateOfBirth = "Date of birth must be in the past";
    } else {
      const age =
        (today.getTime() - dob.getTime()) /
        (365.25 * 24 * 60 * 60 * 1000);

      if (age < 18) {
        errors.dateOfBirth = "Employee must be at least 18 years old";
      }
    }
  }

  // Address
  const address = form.address.trim();

  if (!address) {
    errors.address = "Address is required";
  } else if (address.length < 5) {
    errors.address = "Address must contain at least 5 characters";
  } else if (address.length > 250) {
    errors.address = "Address cannot exceed 250 characters";
  }

  // Department
  if (!departments.includes(form.department)) {
    errors.department = "Please select a valid department";
  }

  // Designation
  const designation = form.designation.trim();

  if (!designation) {
    errors.designation = "Designation is required";
  } else if (designation.length < 2) {
    errors.designation = "Designation is too short";
  } else if (designation.length > 60) {
    errors.designation = "Designation cannot exceed 60 characters";
  }

  // Joining date
  if (!form.joiningDate) {
    errors.joiningDate = "Joining date is required";
  } else {
    const joiningDate = new Date(form.joiningDate);
    joiningDate.setHours(0, 0, 0, 0);

    if (Number.isNaN(joiningDate.getTime())) {
      errors.joiningDate = "Enter a valid joining date";
    } else if (joiningDate > today) {
      errors.joiningDate = "Joining date cannot be in the future";
    }
  }

  // Employment type
  if (!employmentTypes.includes(form.employmentType)) {
    errors.employmentType = "Please select employment type";
  }

  // Salary
  if (form.basicSalary === "") {
    errors.basicSalary = "Basic salary is required";
  } else {
    const salary = Number(form.basicSalary);

    if (!Number.isFinite(salary) || salary <= 0) {
      errors.basicSalary = "Salary must be greater than zero";
    } else if (salary > 10000000) {
      errors.basicSalary = "Salary cannot exceed ₹1 crore";
    }
  }

  // Account status
  if (!["Active", "Inactive"].includes(form.accountStatus)) {
    errors.accountStatus = "Select a valid account status";
  }

  return errors;
};

// ==============================
// FIELD ERROR
// ==============================

const FieldError = ({ name, formErrors }) => {
  if (!formErrors[name]) return null;

  return (
    <p className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-500">
      <AlertCircle size={13} />
      {formErrors[name]}
    </p>
  );
};

// ==============================
// INPUT FIELD
// ==============================

const InputField = ({
  label,
  name,
  type = "text",
  placeholder,
  required = true,
  form,
  handleChange,
  formErrors,
  disabled = false,
  min,
  max,
}) => {
  const [showPassword, setShowPassword] = useState(false);

  const isPassword = type === "password";

  return (
    <div className="min-w-0">
      <label htmlFor={name} className={labelClass}>
        {label}

        {required && (
          <span className="ml-1 text-red-500">*</span>
        )}
      </label>

      <div className={isPassword ? "relative" : ""}>
        <input
          id={name}
          type={
            isPassword
              ? showPassword
                ? "text"
                : "password"
              : type
          }
          name={name}
          value={form[name] ?? ""}
          onChange={handleChange}
          placeholder={placeholder}
          required={required}
          disabled={disabled}
          min={min}
          max={max}
          autoComplete={
            isPassword
              ? "new-password"
              : name === "email"
                ? "email"
                : "off"
          }
          className={`${inputClass} ${
            isPassword ? "pr-12" : ""
          } ${
            formErrors[name]
              ? "border-red-400 focus:border-red-500 focus:ring-red-500/10"
              : ""
          }`}
        />

        {isPassword && (
          <button
            type="button"
            onClick={() =>
              setShowPassword((previous) => !previous)
            }
            aria-label={
              showPassword ? "Hide password" : "Show password"
            }
            title={
              showPassword ? "Hide password" : "Show password"
            }
            className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-indigo-600"
          >
            {showPassword ? (
              <EyeOff size={18} />
            ) : (
              <Eye size={18} />
            )}
          </button>
        )}
      </div>

      <FieldError name={name} formErrors={formErrors} />
    </div>
  );
};

// ==============================
// SELECT FIELD
// ==============================

const SelectField = ({
  label,
  name,
  options,
  placeholder = "Select option",
  form,
  handleChange,
  formErrors,
}) => (
  <div className="min-w-0">
    <label htmlFor={name} className={labelClass}>
      {label}
      <span className="ml-1 text-red-500">*</span>
    </label>

    <div className="relative">
      <select
        id={name}
        name={name}
        value={form[name] ?? ""}
        onChange={handleChange}
        className={`${inputClass} cursor-pointer appearance-none pr-10 ${
          formErrors[name]
            ? "border-red-400 focus:border-red-500"
            : ""
        }`}
      >
        <option value="">{placeholder}</option>

        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>

      <ChevronDown
        size={17}
        className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-slate-400"
      />
    </div>

    <FieldError name={name} formErrors={formErrors} />
  </div>
);

// ==============================
// SECTION HEADING
// ==============================

const SectionHeading = ({ icon: Icon, title, description }) => (
  <div className="mb-5 flex items-center gap-3">
    <div className="rounded-xl bg-indigo-50 p-2.5 text-indigo-600">
      <Icon size={19} />
    </div>

    <div>
      <h3 className="text-sm font-bold text-slate-800">
        {title}
      </h3>

      {description && (
        <p className="mt-0.5 text-xs text-slate-400">
          {description}
        </p>
      )}
    </div>
  </div>
);

// ==============================
// MAIN COMPONENT
// ==============================

const Employees = () => {
  const dispatch = useDispatch();

  const { loading = {} } = useSelector(
    (state) => state.admin
  );

  const [employees, setEmployees] = useState([]);
  const [loadingEmployees, setLoadingEmployees] = useState(true);

  // Filters
  const [search, setSearch] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("");
  const [designationFilter, setDesignationFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  // Modal
  const [modal, setModal] = useState("");
  const [selectedEmployee, setSelectedEmployee] = useState(null);

  // Form
  const [form, setForm] = useState(initialForm);
  const [formErrors, setFormErrors] = useState({});
  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState("");

  // Loading
  const [submitting, setSubmitting] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [statusLoading, setStatusLoading] = useState("");

  // Pagination
  const [page, setPage] = useState(1);
  const pageSize = 8;

  const fileRef = useRef(null);
  const imageObjectUrlRef = useRef("");

  const listKey = "GET:/admin/all";

  const isLoading = Boolean(
    loading[listKey] || loadingEmployees
  );

  // ==============================
  // IMAGE URL CLEANUP
  // ==============================

  const clearImageObjectUrl = () => {
    if (imageObjectUrlRef.current) {
      URL.revokeObjectURL(imageObjectUrlRef.current);
      imageObjectUrlRef.current = "";
    }
  };

  useEffect(() => {
    return () => {
      clearImageObjectUrl();
    };
  }, []);

  // ==============================
  // FETCH EMPLOYEES
  // ==============================

  const fetchEmployees = async (showLoader = true) => {
    if (showLoader) {
      setLoadingEmployees(true);
    }

    try {
      const result = await dispatch(
        adminApiRequest({
          url: "/admin/all",
          method: "GET",
        })
      ).unwrap();

      if (!result.data?.success) {
        throw new Error(
          result.data?.message || "Unable to load employees"
        );
      }

      setEmployees(result.data?.employees || []);
    } catch (error) {
      toast.error(
        error?.message || "Unable to load employees"
      );
    } finally {
      setLoadingEmployees(false);
    }
  };

  useEffect(() => {
    fetchEmployees();

    // Fetch only when component mounts.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ==============================
  // FILTER EMPLOYEES
  // ==============================

  const filteredEmployees = useMemo(() => {
    const searchValue = search.toLowerCase().trim();

    return employees.filter((employee) => {
      const matchesSearch =
        !searchValue ||
        employee.fullName?.toLowerCase().includes(searchValue) ||
        employee.email?.toLowerCase().includes(searchValue) ||
        employee.employeeId?.toLowerCase().includes(searchValue) ||
        employee.phoneNumber?.toLowerCase().includes(searchValue);

      const matchesDepartment =
        !departmentFilter ||
        employee.department === departmentFilter;

      const matchesDesignation =
        !designationFilter ||
        employee.designation === designationFilter;

      const matchesStatus =
        !statusFilter ||
        employee.accountStatus === statusFilter;

      return (
        matchesSearch &&
        matchesDepartment &&
        matchesDesignation &&
        matchesStatus
      );
    });
  }, [
    employees,
    search,
    departmentFilter,
    designationFilter,
    statusFilter,
  ]);

  // ==============================
  // STATISTICS
  // ==============================

  const totalEmployees = employees.length;

  const activeEmployees = employees.filter(
    (employee) => employee.accountStatus === "Active"
  ).length;

  const inactiveEmployees = employees.filter(
    (employee) => employee.accountStatus === "Inactive"
  ).length;

  const departmentCount = new Set(
    employees
      .map((employee) => employee.department)
      .filter(Boolean)
  ).size;

  // ==============================
  // PAGINATION
  // ==============================

  const totalPages = Math.max(
    1,
    Math.ceil(filteredEmployees.length / pageSize)
  );

  const paginatedEmployees = filteredEmployees.slice(
    (page - 1) * pageSize,
    page * pageSize
  );

  useEffect(() => {
    setPage(1);
  }, [
    search,
    departmentFilter,
    designationFilter,
    statusFilter,
  ]);

  useEffect(() => {
    if (page > totalPages) {
      setPage(totalPages);
    }
  }, [page, totalPages]);

  // ==============================
  // RESET FORM
  // ==============================

  const resetForm = () => {
    clearImageObjectUrl();

    setForm(initialForm);
    setFormErrors({});
    setImage(null);
    setImagePreview("");
    setSelectedEmployee(null);

    if (fileRef.current) {
      fileRef.current.value = "";
    }
  };

  // ==============================
  // OPEN ADD MODAL
  // ==============================

  const openAddModal = () => {
    resetForm();
    setModal("add");
  };

  // ==============================
  // OPEN EDIT MODAL
  // ==============================

  const openEditModal = (employee) => {
    clearImageObjectUrl();

    setSelectedEmployee(employee);

    setForm({
      fullName: employee.fullName || "",
      email: employee.email || "",
      password: "",
      phoneNumber: employee.phoneNumber || "",
      gender: employee.gender || "",
      dateOfBirth: getDateValue(employee.dateOfBirth),
      address: employee.address || "",
      department: employee.department || "",
      designation: employee.designation || "",
      joiningDate: getDateValue(employee.joiningDate),
      employmentType: employee.employmentType || "",
      basicSalary: employee.basicSalary ?? "",
      accountStatus: employee.accountStatus || "Active",
    });

    setImage(null);
    setImagePreview(employee.profilePicture?.url || "");
    setFormErrors({});

    if (fileRef.current) {
      fileRef.current.value = "";
    }

    setModal("edit");
  };

  // ==============================
  // HANDLE INPUT CHANGE
  // ==============================

  const handleChange = (event) => {
    const {
      name,
      value,
      type,
      checked,
    } = event.target;

    const updatedValue =
      type === "checkbox" ? checked : value;

    setForm((previous) => ({
      ...previous,
      [name]: updatedValue,
    }));

    setFormErrors((previous) => ({
      ...previous,
      [name]: "",
    }));
  };

  // ==============================
  // IMAGE VALIDATION
  // ==============================

  const handleImageChange = (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!allowedTypes.includes(file.type)) {
      toast.error("Only JPG, PNG and WEBP images are allowed");

      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image size must be below 5 MB");

      event.target.value = "";
      return;
    }

    clearImageObjectUrl();

    const previewUrl = URL.createObjectURL(file);

    imageObjectUrlRef.current = previewUrl;

    setImage(file);
    setImagePreview(previewUrl);
  };

  // ==============================
  // VALIDATE FORM
  // ==============================

  const validateForm = () => {
    const errors = validateEmployeeForm(
      form,
      modal === "edit"
    );

    setFormErrors(errors);

    if (Object.keys(errors).length > 0) {
      toast.error("Please correct the highlighted fields");

      const firstErrorField = Object.keys(errors)[0];

      document.getElementById(firstErrorField)?.focus();

      return false;
    }

    return true;
  };

  // ==============================
  // SUBMIT ADD / EDIT
  // ==============================

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (submitting) return;

    if (!validateForm()) return;

    setSubmitting(true);

    try {
      const formData = new FormData();

      Object.entries(form).forEach(([key, value]) => {
        // Never send an empty password during edit.
        if (key === "password" && !value) return;

        // Trim text values.
        const finalValue =
          typeof value === "string"
            ? value.trim()
            : value;

        formData.append(key, finalValue);
      });

      if (image) {
        formData.append("profilePicture", image);
      }

      const isEdit = modal === "edit";

      if (isEdit && !selectedEmployee?._id) {
        throw new Error("Employee ID is missing");
      }

      const result = await dispatch(
        adminApiRequest({
          url: isEdit
            ? `/admin/${selectedEmployee._id}`
            : "/admin/add",
          method: isEdit ? "PUT" : "POST",
          data: formData,
        })
      ).unwrap();

      if (!result.data?.success) {
        throw new Error(
          result.data?.message || "Unable to save employee"
        );
      }

      toast.success(
        result.data.message ||
          (isEdit
            ? "Employee updated successfully"
            : "Employee created successfully")
      );

      setModal("");
      resetForm();

      await fetchEmployees(false);
    } catch (error) {
      toast.error(
        error?.message || "Unable to save employee"
      );
    } finally {
      setSubmitting(false);
    }
  };

  // ==============================
  // DELETE EMPLOYEE
  // ==============================

  const handleDelete = async () => {
    if (!selectedEmployee?._id || deleteLoading) return;

    setDeleteLoading(true);

    try {
      const result = await dispatch(
        adminApiRequest({
          url: `/admin/${selectedEmployee._id}`,
          method: "DELETE",
        })
      ).unwrap();

      if (!result.data?.success) {
        throw new Error(
          result.data?.message || "Delete failed"
        );
      }

      toast.success(
        result.data.message || "Employee deleted successfully"
      );

      setEmployees((previous) =>
        previous.filter(
          (employee) => employee._id !== selectedEmployee._id
        )
      );

      setModal("");
      setSelectedEmployee(null);
    } catch (error) {
      toast.error(
        error?.message || "Unable to delete employee"
      );
    } finally {
      setDeleteLoading(false);
    }
  };

  // ==============================
  // UPDATE EMPLOYEE STATUS
  // ==============================

  const handleStatusChange = async (employee) => {
    if (!employee?._id || statusLoading) return;

    const newStatus =
      employee.accountStatus === "Active"
        ? "Inactive"
        : "Active";

    setStatusLoading(employee._id);

    try {
      const result = await dispatch(
        adminApiRequest({
          url: `/admin/${employee._id}/status`,
          method: "PATCH",
          data: {
            accountStatus: newStatus,
          },
        })
      ).unwrap();

      if (!result.data?.success) {
        throw new Error(
          result.data?.message || "Status update failed"
        );
      }

      const updatedEmployee = {
        ...employee,
        accountStatus: newStatus,
      };

      setEmployees((previous) =>
        previous.map((item) =>
          item._id === employee._id
            ? { ...item, accountStatus: newStatus }
            : item
        )
      );

      setSelectedEmployee((previous) =>
        previous?._id === employee._id
          ? updatedEmployee
          : previous
      );

      toast.success(
        result.data.message || "Account status updated"
      );
    } catch (error) {
      toast.error(
        error?.message || "Unable to update status"
      );
    } finally {
      setStatusLoading("");
    }
  };

  // ==============================
  // CLOSE MODAL
  // ==============================

  const closeModal = () => {
    if (submitting || deleteLoading || statusLoading) return;

    setModal("");
    resetForm();
  };

  // ==============================
  // STATUS BADGE
  // ==============================

  const StatusBadge = ({ status }) => (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${
        status === "Active"
          ? "bg-emerald-50 text-emerald-700"
          : "bg-slate-100 text-slate-600"
      }`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          status === "Active"
            ? "bg-emerald-500"
            : "bg-slate-400"
        }`}
      />

      {status || "Unknown"}
    </span>
  );

  // ==============================
  // STAT CARD
  // ==============================

  const statCards = [
    {
      title: "Total Employees",
      value: totalEmployees,
      icon: Users,
      color: "bg-indigo-50 text-indigo-600",
      detail: "All registered employees",
    },
    {
      title: "Active Employees",
      value: activeEmployees,
      icon: UserCheck,
      color: "bg-emerald-50 text-emerald-600",
      detail: "Currently active accounts",
    },
    {
      title: "Inactive Employees",
      value: inactiveEmployees,
      icon: UserX,
      color: "bg-amber-50 text-amber-600",
      detail: "Inactive accounts",
    },
    {
      title: "Departments",
      value: departmentCount,
      icon: Building2,
      color: "bg-violet-50 text-violet-600",
      detail: "Departments represented",
    },
  ];

  // ==============================
  // MAIN UI
  // ==============================

  return (
    <div className="min-h-screen bg-[#f7f8fc] p-4 sm:p-6 lg:p-8">

      {/* HEADER */}

      <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-indigo-600">
            <Users size={15} />
            People Management
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Employees
          </h1>

          <p className="mt-1.5 text-sm text-slate-500">
            Manage your team, employee profiles and work information.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => fetchEmployees()}
            disabled={loadingEmployees}
            className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={loadingEmployees ? "animate-spin" : ""}
            />
            Refresh
          </button>

          <button
            type="button"
            onClick={openAddModal}
            className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-600/20 transition hover:bg-indigo-700"
          >
            <Plus size={18} />
            Add Employee
          </button>
        </div>
      </div>

      {/* STAT CARDS */}

      <div className="mb-7 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map((item) => (
          <div
            key={item.title}
            className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-md"
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500">
                  {item.title}
                </p>

                <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-900">
                  {item.value}
                </h2>
              </div>

              <div className={`rounded-xl p-3 ${item.color}`}>
                <item.icon size={22} />
              </div>
            </div>

            <p className="mt-3 text-xs text-slate-400">
              {item.detail}
            </p>
          </div>
        ))}
      </div>

      {/* EMPLOYEE DIRECTORY */}

      <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">

        {/* TABLE HEADER */}

        <div className="border-b border-slate-100 p-5 sm:p-6">
          <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                All Employees
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                {filteredEmployees.length} employees found
              </p>
            </div>

            <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              Employee Directory
            </div>
          </div>

          {/* FILTERS */}

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">

            {/* SEARCH */}

            <div className="relative sm:col-span-2 xl:col-span-1">
              <Search
                size={18}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="text"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search employees..."
                className={`${inputClass} pl-10`}
              />
            </div>

            {/* DEPARTMENT */}

            <div className="relative">
              <select
                value={departmentFilter}
                onChange={(event) =>
                  setDepartmentFilter(event.target.value)
                }
                className={`${inputClass} cursor-pointer appearance-none pr-9`}
              >
                <option value="">All Departments</option>

                {departments.map((department) => (
                  <option key={department} value={department}>
                    {department}
                  </option>
                ))}
              </select>

              <ChevronDown
                size={16}
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
            </div>

            {/* DESIGNATION */}

            <div className="relative">
              <select
                value={designationFilter}
                onChange={(event) =>
                  setDesignationFilter(event.target.value)
                }
                className={`${inputClass} cursor-pointer appearance-none pr-9`}
              >
                <option value="">All Designations</option>

                {[
                  ...new Set(
                    employees
                      .map((employee) => employee.designation)
                      .filter(Boolean)
                  ),
                ].map((designation) => (
                  <option key={designation} value={designation}>
                    {designation}
                  </option>
                ))}
              </select>

              <ChevronDown
                size={16}
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
            </div>

            {/* STATUS */}

            <div className="relative">
              <select
                value={statusFilter}
                onChange={(event) =>
                  setStatusFilter(event.target.value)
                }
                className={`${inputClass} cursor-pointer appearance-none pr-9`}
              >
                <option value="">All Status</option>
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>

              <ChevronDown
                size={16}
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
            </div>
          </div>

          {/* CLEAR FILTERS */}

          {(search ||
            departmentFilter ||
            designationFilter ||
            statusFilter) && (
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setDepartmentFilter("");
                setDesignationFilter("");
                setStatusFilter("");
              }}
              className="mt-3 cursor-pointer text-xs font-semibold text-indigo-600 hover:text-indigo-800"
            >
              Clear all filters
            </button>
          )}
        </div>

        {/* EMPLOYEE TABLE */}

        <div className="overflow-x-auto">
          <table className="w-full min-w-[950px] text-left">
            <thead className="bg-slate-50">
              <tr className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                <th className="px-6 py-4">Employee</th>
                <th className="px-5 py-4">Employee ID</th>
                <th className="px-5 py-4">Department</th>
                <th className="px-5 py-4">Designation</th>
                <th className="px-5 py-4">Joining Date</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4 text-right">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">

              {/* LOADING */}

              {isLoading ? (
                <tr>
                  <td colSpan="7" className="py-16 text-center">
                    <LoaderCircle
                      size={28}
                      className="mx-auto animate-spin text-indigo-600"
                    />

                    <p className="mt-3 text-sm text-slate-500">
                      Loading employees...
                    </p>
                  </td>
                </tr>
              ) : paginatedEmployees.length === 0 ? (

                /* EMPTY STATE */

                <tr>
                  <td colSpan="7" className="py-16 text-center">
                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                      <Users size={25} />
                    </div>

                    <p className="mt-4 font-semibold text-slate-700">
                      No employees found
                    </p>

                    <p className="mt-1 text-sm text-slate-400">
                      Try changing your search or filters.
                    </p>
                  </td>
                </tr>
              ) : (

                /* EMPLOYEE ROWS */

                paginatedEmployees.map((employee) => (
                  <tr
                    key={employee._id}
                    className="transition hover:bg-slate-50/80"
                  >
                    {/* EMPLOYEE */}

                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        {employee.profilePicture?.url ? (
                          <img
                            src={employee.profilePicture.url}
                            alt={employee.fullName}
                            className="h-11 w-11 rounded-xl border border-slate-100 object-cover"
                          />
                        ) : (
                          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-sm font-bold text-indigo-600">
                            {getInitials(employee.fullName)}
                          </div>
                        )}

                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-slate-800">
                            {employee.fullName}
                          </p>

                          <p className="mt-1 truncate text-xs text-slate-400">
                            {employee.email}
                          </p>
                        </div>
                      </div>
                    </td>

                    {/* EMPLOYEE ID */}

                    <td className="px-5 py-4">
                      <span className="rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-semibold text-slate-600">
                        {employee.employeeId || "—"}
                      </span>
                    </td>

                    {/* DEPARTMENT */}

                    <td className="px-5 py-4 text-sm text-slate-600">
                      {employee.department || "—"}
                    </td>

                    {/* DESIGNATION */}

                    <td className="px-5 py-4 text-sm text-slate-600">
                      {employee.designation || "—"}
                    </td>

                    {/* JOINING DATE */}

                    <td className="px-5 py-4 text-sm text-slate-500">
                      {formatDate(employee.joiningDate)}
                    </td>

                    {/* STATUS */}

                    <td className="px-5 py-4">
                      <StatusBadge status={employee.accountStatus} />
                    </td>

                    {/* ACTIONS */}

                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-1">

                        <button
                          type="button"
                          title="View employee"
                          onClick={() => {
                            setSelectedEmployee(employee);
                            setModal("view");
                          }}
                          className="cursor-pointer rounded-lg p-2 text-slate-400 transition hover:bg-indigo-50 hover:text-indigo-600"
                        >
                          <Eye size={17} />
                        </button>

                        <button
                          type="button"
                          title="Edit employee"
                          onClick={() => openEditModal(employee)}
                          className="cursor-pointer rounded-lg p-2 text-slate-400 transition hover:bg-blue-50 hover:text-blue-600"
                        >
                          <Pencil size={17} />
                        </button>

                        <button
                          type="button"
                          title="Delete employee"
                          onClick={() => {
                            setSelectedEmployee(employee);
                            setModal("delete");
                          }}
                          className="cursor-pointer rounded-lg p-2 text-slate-400 transition hover:bg-red-50 hover:text-red-600"
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* PAGINATION */}

        <div className="flex flex-col justify-between gap-3 border-t border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:px-6">
          <p className="text-xs text-slate-500">
            Showing{" "}
            <span className="font-semibold text-slate-700">
              {filteredEmployees.length === 0
                ? 0
                : (page - 1) * pageSize + 1}
              {" - "}
              {Math.min(
                page * pageSize,
                filteredEmployees.length
              )}
            </span>{" "}
            of{" "}
            <span className="font-semibold text-slate-700">
              {filteredEmployees.length}
            </span>{" "}
            employees
          </p>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={page === 1}
              onClick={() =>
                setPage((previous) =>
                  Math.max(1, previous - 1)
                )
              }
              className="cursor-pointer rounded-lg border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-30"
            >
              <ChevronLeft size={17} />
            </button>

            <span className="min-w-20 text-center text-xs font-semibold text-slate-600">
              Page {page} of {totalPages}
            </span>

            <button
              type="button"
              disabled={page === totalPages}
              onClick={() =>
                setPage((previous) =>
                  Math.min(totalPages, previous + 1)
                )
              }
              className="cursor-pointer rounded-lg border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-30"
            >
              <ChevronRight size={17} />
            </button>
          </div>
        </div>
      </div>

      {/* =====================================
          ADD / EDIT EMPLOYEE MODAL
      ===================================== */}

      {(modal === "add" || modal === "edit") && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/60 p-3 backdrop-blur-sm sm:p-5"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeModal();
            }
          }}
        >
          <div className="flex max-h-[94vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border border-white/50 bg-white shadow-2xl">

            {/* MODAL HEADER */}

            <div className="flex items-center justify-between border-b border-slate-100 bg-white px-5 py-4 sm:px-7">
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-indigo-50 p-2.5 text-indigo-600">
                  {modal === "add" ? (
                    <UserRound size={21} />
                  ) : (
                    <Pencil size={21} />
                  )}
                </div>

                <div>
                  <h2 className="text-lg font-bold text-slate-900">
                    {modal === "add"
                      ? "Add New Employee"
                      : "Edit Employee"}
                  </h2>

                  <p className="mt-1 text-xs text-slate-500">
                    {modal === "add"
                      ? "Create a new employee account"
                      : "Update employee information"}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={closeModal}
                disabled={submitting}
                className="cursor-pointer rounded-xl bg-slate-100 p-2.5 text-slate-500 transition hover:bg-red-50 hover:text-red-500 disabled:cursor-not-allowed"
              >
                <X size={19} />
              </button>
            </div>

            {/* FORM */}

            <form
              onSubmit={handleSubmit}
              noValidate
              className="overflow-y-auto px-5 py-6 sm:px-7"
            >

              {/* PROFILE IMAGE */}

              <div className="mb-7 flex flex-col items-center gap-4 rounded-2xl border border-dashed border-slate-200 bg-slate-50 p-5 sm:flex-row">
                <div className="relative shrink-0">
                  {imagePreview ? (
                    <img
                      src={imagePreview}
                      alt="Employee profile preview"
                      className="h-24 w-24 rounded-2xl border-2 border-white object-cover shadow-md"
                    />
                  ) : (
                    <div className="flex h-24 w-24 items-center justify-center rounded-2xl bg-indigo-100 text-indigo-500">
                      <UserRound size={36} />
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => fileRef.current?.click()}
                    className="absolute -bottom-2 -right-2 cursor-pointer rounded-full border-2 border-white bg-indigo-600 p-2.5 text-white shadow-lg transition hover:bg-indigo-700"
                  >
                    <Camera size={15} />
                  </button>
                </div>

                <div className="text-center sm:text-left">
                  <p className="text-sm font-bold text-slate-800">
                    Employee Profile Picture
                  </p>

                  <p className="mt-1 text-xs text-slate-500">
                    Upload a professional employee photograph.
                  </p>

                  <p className="mt-1 text-xs text-slate-400">
                    JPG, PNG or WEBP · Maximum 5 MB
                  </p>

                  <button
                    type="button"
                    onClick={() => fileRef.current?.click()}
                    className="mt-3 inline-flex cursor-pointer items-center gap-2 rounded-lg bg-indigo-50 px-3 py-2 text-xs font-semibold text-indigo-600 transition hover:bg-indigo-100"
                  >
                    <ImagePlus size={15} />
                    Choose Image
                  </button>

                  <input
                    ref={fileRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleImageChange}
                    className="hidden"
                  />
                </div>
              </div>

              {/* PERSONAL INFORMATION */}

              <div className="mb-7">
                <SectionHeading
                  icon={UserRound}
                  title="Personal Information"
                  description="Basic employee details and contact information"
                />

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">

                  <InputField
                    label="Full Name"
                    name="fullName"
                    placeholder="Enter full name"
                    form={form}
                    handleChange={handleChange}
                    formErrors={formErrors}
                  />

                  <InputField
                    label="Email Address"
                    name="email"
                    type="email"
                    placeholder="employee@example.com"
                    form={form}
                    handleChange={handleChange}
                    formErrors={formErrors}
                  />

                  <InputField
                    label={
                      modal === "edit"
                        ? "New Password (Optional)"
                        : "Password"
                    }
                    name="password"
                    type="password"
                    placeholder={
                      modal === "edit"
                        ? "Leave blank to keep current password"
                        : "Minimum 8 characters"
                    }
                    required={modal === "add"}
                    form={form}
                    handleChange={handleChange}
                    formErrors={formErrors}
                  />

                  <InputField
                    label="Phone Number"
                    name="phoneNumber"
                    type="tel"
                    placeholder="Enter 10-digit mobile number"
                    form={form}
                    handleChange={handleChange}
                    formErrors={formErrors}
                  />

                  <SelectField
                    label="Gender"
                    name="gender"
                    options={["Male", "Female", "Other"]}
                    form={form}
                    handleChange={handleChange}
                    formErrors={formErrors}
                  />

                  <InputField
                    label="Date of Birth"
                    name="dateOfBirth"
                    type="date"
                    max={todayString}
                    form={form}
                    handleChange={handleChange}
                    formErrors={formErrors}
                  />

                  <div className="sm:col-span-2">
                    <label
                      htmlFor="address"
                      className={labelClass}
                    >
                      Address
                      <span className="ml-1 text-red-500">*</span>
                    </label>

                    <textarea
                      id="address"
                      name="address"
                      value={form.address}
                      onChange={handleChange}
                      rows={3}
                      maxLength={250}
                      placeholder="Enter complete residential address"
                      className={`${inputClass} resize-none ${
                        formErrors.address
                          ? "border-red-400 focus:border-red-500"
                          : ""
                      }`}
                    />

                    <div className="mt-1 flex items-center justify-between">
                      <FieldError
                        name="address"
                        formErrors={formErrors}
                      />

                      <span className="ml-auto text-xs text-slate-400">
                        {form.address.length}/250
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* EMPLOYMENT INFORMATION */}

              <div className="mb-7 border-t border-slate-100 pt-7">
                <SectionHeading
                  icon={BriefcaseBusiness}
                  title="Employment Information"
                  description="Department, job role and salary details"
                />

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">

                  <SelectField
                    label="Department"
                    name="department"
                    options={departments}
                    form={form}
                    handleChange={handleChange}
                    formErrors={formErrors}
                  />

                  <InputField
                    label="Designation"
                    name="designation"
                    placeholder="e.g. Software Developer"
                    form={form}
                    handleChange={handleChange}
                    formErrors={formErrors}
                  />

                  <InputField
                    label="Joining Date"
                    name="joiningDate"
                    type="date"
                    max={todayString}
                    form={form}
                    handleChange={handleChange}
                    formErrors={formErrors}
                  />

                  <SelectField
                    label="Employment Type"
                    name="employmentType"
                    options={employmentTypes}
                    form={form}
                    handleChange={handleChange}
                    formErrors={formErrors}
                  />

                  <InputField
                    label="Basic Salary (₹)"
                    name="basicSalary"
                    type="number"
                    placeholder="Enter monthly basic salary"
                    min="1"
                    form={form}
                    handleChange={handleChange}
                    formErrors={formErrors}
                  />

                  <SelectField
                    label="Account Status"
                    name="accountStatus"
                    options={["Active", "Inactive"]}
                    form={form}
                    handleChange={handleChange}
                    formErrors={formErrors}
                  />
                </div>
              </div>

              {/* SECURITY NOTE */}

              <div className="mb-6 flex items-start gap-3 rounded-xl border border-indigo-100 bg-indigo-50/60 p-4">
                <ShieldCheck
                  size={19}
                  className="mt-0.5 shrink-0 text-indigo-600"
                />

                <div>
                  <p className="text-xs font-bold text-indigo-900">
                    Account Security
                  </p>

                  <p className="mt-1 text-xs leading-5 text-indigo-700">
                    Employee credentials should remain confidential.
                    Passwords must be securely hashed on the backend.
                  </p>
                </div>
              </div>

              {/* MODAL FOOTER */}

              <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={submitting}
                  className="cursor-pointer rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-600/20 transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {submitting ? (
                    <>
                      <LoaderCircle
                        size={17}
                        className="animate-spin"
                      />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Check size={17} />

                      {modal === "add"
                        ? "Create Employee"
                        : "Save Changes"}
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =====================================
          VIEW EMPLOYEE MODAL
      ===================================== */}

      {modal === "view" && selectedEmployee && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/60 p-3 backdrop-blur-sm sm:p-5">
          <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white shadow-2xl">

            {/* HEADER */}

            <div className="flex items-center justify-between border-b border-slate-100 p-5 sm:px-7">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Employee Profile
                </h2>

                <p className="mt-1 text-xs text-slate-500">
                  Complete employee information
                </p>
              </div>

              <button
                type="button"
                onClick={closeModal}
                className="cursor-pointer rounded-xl bg-slate-100 p-2.5 text-slate-500 transition hover:bg-red-50 hover:text-red-500"
              >
                <X size={19} />
              </button>
            </div>

            {/* PROFILE BANNER */}

            <div className="bg-gradient-to-r from-indigo-600 to-violet-600 p-6 text-white sm:p-8">
              <div className="flex flex-col items-center gap-4 sm:flex-row">

                {selectedEmployee.profilePicture?.url ? (
                  <img
                    src={selectedEmployee.profilePicture.url}
                    alt={selectedEmployee.fullName}
                    className="h-24 w-24 rounded-2xl border-4 border-white/20 object-cover"
                  />
                ) : (
                  <div className="flex h-24 w-24 items-center justify-center rounded-2xl bg-white/15 text-2xl font-bold">
                    {getInitials(selectedEmployee.fullName)}
                  </div>
                )}

                <div className="text-center sm:text-left">
                  <h3 className="text-xl font-bold">
                    {selectedEmployee.fullName}
                  </h3>

                  <p className="mt-1 text-sm text-indigo-100">
                    {selectedEmployee.designation}
                  </p>

                  <div className="mt-3 flex flex-wrap justify-center gap-2 sm:justify-start">
                    <span className="rounded-lg bg-white/15 px-3 py-1 text-xs">
                      {selectedEmployee.employeeId || "No ID"}
                    </span>

                    <span className="rounded-lg bg-white/15 px-3 py-1 text-xs">
                      {selectedEmployee.department}
                    </span>
                  </div>
                </div>

                <div className="sm:ml-auto">
                  <span className="rounded-full bg-white/15 px-3 py-2 text-xs font-semibold">
                    {selectedEmployee.accountStatus}
                  </span>
                </div>
              </div>
            </div>

            {/* EMPLOYEE DETAILS */}

            <div className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-2 sm:p-7">
              {[
                {
                  label: "Email Address",
                  value: selectedEmployee.email,
                  icon: Mail,
                },
                {
                  label: "Phone Number",
                  value: selectedEmployee.phoneNumber,
                  icon: Phone,
                },
                {
                  label: "Gender",
                  value: selectedEmployee.gender,
                  icon: UserRound,
                },
                {
                  label: "Date of Birth",
                  value: formatDate(selectedEmployee.dateOfBirth),
                  icon: CalendarDays,
                },
                {
                  label: "Address",
                  value: selectedEmployee.address,
                  icon: MapPin,
                },
                {
                  label: "Department",
                  value: selectedEmployee.department,
                  icon: Building2,
                },
                {
                  label: "Designation",
                  value: selectedEmployee.designation,
                  icon: BriefcaseBusiness,
                },
                {
                  label: "Joining Date",
                  value: formatDate(selectedEmployee.joiningDate),
                  icon: CalendarDays,
                },
                {
                  label: "Employment Type",
                  value: selectedEmployee.employmentType,
                  icon: BadgeCheck,
                },
                {
                  label: "Basic Salary",
                  value: formatSalary(selectedEmployee.basicSalary),
                  icon: Wallet,
                },
              ].map((item) => (
                <div
                  key={item.label}
                  className="rounded-xl border border-slate-100 p-4 transition hover:border-indigo-100 hover:bg-slate-50/50"
                >
                  <div className="flex items-center gap-2 text-slate-400">
                    <item.icon size={15} />

                    <span className="text-xs font-medium">
                      {item.label}
                    </span>
                  </div>

                  <p className="mt-2 break-words text-sm font-semibold text-slate-800">
                    {item.value || "—"}
                  </p>
                </div>
              ))}
            </div>

            {/* FOOTER */}

            <div className="flex flex-col-reverse gap-3 border-t border-slate-100 p-5 sm:flex-row sm:justify-end sm:px-7">
              <button
                type="button"
                onClick={closeModal}
                className="cursor-pointer rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
              >
                Close
              </button>

              <button
                type="button"
                onClick={() => openEditModal(selectedEmployee)}
                className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700"
              >
                <Pencil size={16} />
                Edit Employee
              </button>

              <button
                type="button"
                onClick={() => handleStatusChange(selectedEmployee)}
                disabled={statusLoading === selectedEmployee._id}
                className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {statusLoading === selectedEmployee._id ? (
                  <LoaderCircle
                    size={16}
                    className="animate-spin"
                  />
                ) : null}

                {selectedEmployee.accountStatus === "Active"
                  ? "Deactivate"
                  : "Activate"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =====================================
          DELETE CONFIRMATION MODAL
      ===================================== */}

      {modal === "delete" && selectedEmployee && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-3xl border border-slate-100 bg-white p-6 shadow-2xl sm:p-7">

            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-red-50 text-red-600">
              <Trash2 size={27} />
            </div>

            <h2 className="mt-5 text-center text-xl font-bold text-slate-900">
              Delete Employee?
            </h2>

            <p className="mt-2 text-center text-sm leading-6 text-slate-500">
              Are you sure you want to delete{" "}
              <span className="font-bold text-slate-800">
                {selectedEmployee.fullName}
              </span>
              ? This action cannot be undone.
            </p>

            <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row">
              <button
                type="button"
                onClick={closeModal}
                disabled={deleteLoading}
                className="flex-1 cursor-pointer rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleDelete}
                disabled={deleteLoading}
                className="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-red-600/20 transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {deleteLoading ? (
                  <>
                    <LoaderCircle
                      size={16}
                      className="animate-spin"
                    />
                    Deleting...
                  </>
                ) : (
                  <>
                    <Trash2 size={16} />
                    Delete Employee
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Employees;

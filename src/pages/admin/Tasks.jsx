
import { useCallback, useEffect, useMemo, useState } from "react";
import { useDispatch } from "react-redux";
import { adminApiRequest } from "../../redux/slices/adminSlice";
import toast from "react-hot-toast";

import {
  Search,
  Plus,
  ClipboardList,
  Clock,
  CheckCircle2,
  AlertCircle,
  Eye,
  Pencil,
  Trash2,
  X,
  Upload,
  FileText,
  CalendarDays,
  User,
  RefreshCw,
  Filter,
  Paperclip,
  Download,
  Users,
} from "lucide-react";

// ------------------------------------
// CONSTANTS
// ------------------------------------

const PRIORITIES = ["Low", "Medium", "High", "Urgent"];

const STATUSES = ["Pending", "In Progress", "Completed"];

const INITIAL_FORM = {
  title: "",
  description: "",
  assignedEmployee: "",
  priority: "Medium",
  startDate: "",
  deadline: "",
  status: "Pending",
  attachment: null,
};

// ------------------------------------
// HELPERS
// ------------------------------------

const getErrorMessage = (error, fallback) => {
  return error?.message || error?.data?.message || fallback;
};

const formatDate = (date) => {
  if (!date) return "Not set";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "Not set";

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
    .map((word) => word[0]?.toUpperCase())
    .join("");
};

const getPriorityClass = (priority) => {
  const classes = {
    Low: "bg-slate-100 text-slate-600",
    Medium: "bg-blue-100 text-blue-700",
    High: "bg-orange-100 text-orange-700",
    Urgent: "bg-red-100 text-red-700",
  };

  return classes[priority] || classes.Medium;
};

const getStatusClass = (status) => {
  const classes = {
    Pending: "bg-amber-100 text-amber-700",
    "In Progress": "bg-blue-100 text-blue-700",
    Completed: "bg-emerald-100 text-emerald-700",
  };

  return classes[status] || classes.Pending;
};

// ------------------------------------
// MAIN COMPONENT
// ------------------------------------

const Tasks = () => {
  const dispatch = useDispatch();

  const [tasks, setTasks] = useState([]);
  const [employees, setEmployees] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [priorityFilter, setPriorityFilter] = useState("All");

  const [modal, setModal] = useState("");
  const [selectedTask, setSelectedTask] = useState(null);

  const [form, setForm] = useState(INITIAL_FORM);

  // ------------------------------------
  // FETCH TASKS
  // ------------------------------------

  const fetchTasks = useCallback(async () => {
    setLoading(true);

    try {
      const result = await dispatch(
        adminApiRequest({
          url: "/admin/task/all",
          method: "GET",
        })
      ).unwrap();

      const response = result?.data;

      if (response?.success) {
        setTasks(response.tasks || []);
      } else {
        setTasks([]);
        toast.error(response?.message || "Unable to load tasks");
      }
    } catch (error) {
      setTasks([]);
      toast.error(getErrorMessage(error, "Failed to load tasks"));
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
    fetchTasks();
    fetchEmployees();
  }, [fetchTasks, fetchEmployees]);

  // ------------------------------------
  // FILTER TASKS
  // ------------------------------------

  const filteredTasks = useMemo(() => {
    return tasks.filter((task) => {
      const employeeName =
        task.assignedEmployee?.fullName || "";

      const matchesSearch =
        task.title?.toLowerCase().includes(search.toLowerCase()) ||
        employeeName.toLowerCase().includes(search.toLowerCase()) ||
        task.description?.toLowerCase().includes(search.toLowerCase());

      const matchesStatus =
        statusFilter === "All" || task.status === statusFilter;

      const matchesPriority =
        priorityFilter === "All" || task.priority === priorityFilter;

      return matchesSearch && matchesStatus && matchesPriority;
    });
  }, [tasks, search, statusFilter, priorityFilter]);

  // ------------------------------------
  // STATISTICS
  // ------------------------------------

  const stats = useMemo(() => {
    return {
      total: tasks.length,
      pending: tasks.filter((task) => task.status === "Pending").length,
      inProgress: tasks.filter(
        (task) => task.status === "In Progress"
      ).length,
      completed: tasks.filter(
        (task) => task.status === "Completed"
      ).length,
    };
  }, [tasks]);

  // ------------------------------------
  // FORM HANDLERS
  // ------------------------------------

  const handleChange = (event) => {
    const { name, value, files } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]:
        name === "attachment"
          ? files?.[0] || null
          : value,
    }));
  };

  const resetForm = () => {
    setForm(INITIAL_FORM);
    setSelectedTask(null);
  };

  const closeModal = () => {
    setModal("");
    resetForm();
  };

  // ------------------------------------
  // CREATE TASK MODAL
  // ------------------------------------

  const openCreateModal = () => {
    resetForm();
    setModal("create");
  };

  // ------------------------------------
  // CREATE TASK
  // ------------------------------------

  const handleCreateTask = async (event) => {
    event.preventDefault();

    if (!form.title.trim()) {
      return toast.error("Please enter task title");
    }

    if (!form.description.trim()) {
      return toast.error("Please enter task description");
    }

    if (!form.assignedEmployee) {
      return toast.error("Please select an employee");
    }

    if (!form.startDate || !form.deadline) {
      return toast.error("Please select task dates");
    }

    if (new Date(form.deadline) < new Date(form.startDate)) {
      return toast.error("Deadline cannot be before start date");
    }

    const formData = new FormData();

    formData.append("title", form.title.trim());
    formData.append("description", form.description.trim());
    formData.append("assignedEmployee", form.assignedEmployee);
    formData.append("priority", form.priority);
    formData.append("startDate", form.startDate);
    formData.append("deadline", form.deadline);

    if (form.attachment) {
      formData.append("attachment", form.attachment);
    }

    setSaving(true);

    try {
      const result = await dispatch(
        adminApiRequest({
          url: "/admin/task/create",
          method: "POST",
          data: formData,
        })
      ).unwrap();

      const response = result?.data;

      if (response?.success) {
        toast.success(response.message || "Task created successfully");
        closeModal();
        fetchTasks();
      } else {
        toast.error(response?.message || "Task creation failed");
      }
    } catch (error) {
      toast.error(getErrorMessage(error, "Task creation failed"));
    } finally {
      setSaving(false);
    }
  };

  // ------------------------------------
  // GET TASK DETAILS
  // ------------------------------------

  const handleViewTask = async (taskId) => {
    setActionLoading(true);

    try {
      const result = await dispatch(
        adminApiRequest({
          url: `/admin/task/${taskId}`,
          method: "GET",
        })
      ).unwrap();

      const response = result?.data;

      if (response?.success) {
        setSelectedTask(response.task);
        setModal("details");
      } else {
        toast.error(response?.message || "Unable to load task details");
      }
    } catch (error) {
      toast.error(getErrorMessage(error, "Failed to load task details"));
    } finally {
      setActionLoading(false);
    }
  };

  // ------------------------------------
  // OPEN EDIT MODAL
  // ------------------------------------

  const handleEditTask = async (task) => {
    setActionLoading(true);

    try {
      const result = await dispatch(
        adminApiRequest({
          url: `/admin/task/${task._id}`,
          method: "GET",
        })
      ).unwrap();

      const response = result?.data;

      if (!response?.success || !response.task) {
        return toast.error(response?.message || "Unable to load task");
      }

      const currentTask = response.task;

      setSelectedTask(currentTask);

      setForm({
        title: currentTask.title || "",
        description: currentTask.description || "",
        assignedEmployee:
          currentTask.assignedEmployee?._id ||
          currentTask.assignedEmployee ||
          "",
        priority: currentTask.priority || "Medium",
        startDate: currentTask.startDate
          ? new Date(currentTask.startDate).toISOString().slice(0, 10)
          : "",
        deadline: currentTask.deadline
          ? new Date(currentTask.deadline).toISOString().slice(0, 10)
          : "",
        status: currentTask.status || "Pending",
        attachment: null,
      });

      setModal("edit");
    } catch (error) {
      toast.error(getErrorMessage(error, "Unable to open task"));
    } finally {
      setActionLoading(false);
    }
  };

  // ------------------------------------
  // UPDATE TASK
  // ------------------------------------

  const handleUpdateTask = async (event) => {
    event.preventDefault();

    if (!selectedTask?._id) {
      return toast.error("Task not found");
    }

    if (!form.title.trim() || !form.description.trim()) {
      return toast.error("Please fill all required fields");
    }

    if (!form.assignedEmployee) {
      return toast.error("Please select an employee");
    }

    if (!form.startDate || !form.deadline) {
      return toast.error("Please select task dates");
    }

    if (new Date(form.deadline) < new Date(form.startDate)) {
      return toast.error("Deadline cannot be before start date");
    }

    const formData = new FormData();

    formData.append("title", form.title.trim());
    formData.append("description", form.description.trim());
    formData.append("assignedEmployee", form.assignedEmployee);
    formData.append("priority", form.priority);
    formData.append("startDate", form.startDate);
    formData.append("deadline", form.deadline);
    formData.append("status", form.status);

    if (form.attachment) {
      formData.append("attachment", form.attachment);
    }

    setSaving(true);

    try {
      const result = await dispatch(
        adminApiRequest({
          url: `/admin/task/${selectedTask._id}`,
          method: "PUT",
          data: formData,
        })
      ).unwrap();

      const response = result?.data;

      if (response?.success) {
        toast.success(response.message || "Task updated successfully");
        closeModal();
        fetchTasks();
      } else {
        toast.error(response?.message || "Task update failed");
      }
    } catch (error) {
      toast.error(getErrorMessage(error, "Task update failed"));
    } finally {
      setSaving(false);
    }
  };

  // ------------------------------------
  // DELETE TASK
  // ------------------------------------

  const handleDeleteTask = async (taskId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this task?"
    );

    if (!confirmed) return;

    setActionLoading(true);

    try {
      const result = await dispatch(
        adminApiRequest({
          url: `/admin/task/${taskId}`,
          method: "DELETE",
        })
      ).unwrap();

      const response = result?.data;

      if (response?.success) {
        toast.success(response.message || "Task deleted successfully");
        setTasks((previous) =>
          previous.filter((task) => task._id !== taskId)
        );
      } else {
        toast.error(response?.message || "Task deletion failed");
      }
    } catch (error) {
      toast.error(getErrorMessage(error, "Task deletion failed"));
    } finally {
      setActionLoading(false);
    }
  };

  // ------------------------------------
  // REUSABLE INPUT CLASSES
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
            Task Management
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Create, assign and manage employee tasks.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={fetchTasks}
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
            Create Task
          </button>
        </div>
      </div>

      {/* STATISTICS */}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">
                Total Tasks
              </p>
              <h2 className="mt-2 text-3xl font-bold text-slate-900">
                {stats.total}
              </h2>
            </div>

            <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
              <ClipboardList size={24} />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">
                Pending
              </p>
              <h2 className="mt-2 text-3xl font-bold text-amber-600">
                {stats.pending}
              </h2>
            </div>

            <div className="rounded-xl bg-amber-50 p-3 text-amber-600">
              <Clock size={24} />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">
                In Progress
              </p>
              <h2 className="mt-2 text-3xl font-bold text-blue-600">
                {stats.inProgress}
              </h2>
            </div>

            <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
              <AlertCircle size={24} />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">
                Completed
              </p>
              <h2 className="mt-2 text-3xl font-bold text-emerald-600">
                {stats.completed}
              </h2>
            </div>

            <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600">
              <CheckCircle2 size={24} />
            </div>
          </div>
        </div>

      </div>

      {/* FILTERS */}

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
              placeholder="Search task or employee..."
              className={`${inputClass} pl-11`}
            />
          </div>

          <div className="relative">
            <Filter
              size={17}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              className={`${inputClass} cursor-pointer pl-10`}
            >
              <option value="All">All Statuses</option>
              {STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </div>

          <select
            value={priorityFilter}
            onChange={(event) => setPriorityFilter(event.target.value)}
            className={`${inputClass} cursor-pointer`}
          >
            <option value="All">All Priorities</option>
            {PRIORITIES.map((priority) => (
              <option key={priority} value={priority}>
                {priority}
              </option>
            ))}
          </select>

        </div>
      </div>

      {/* TASK TABLE */}

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

        <div className="flex flex-col justify-between gap-2 border-b border-slate-100 px-5 py-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-bold text-slate-900">
              All Tasks
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Showing {filteredTasks.length} of {tasks.length} tasks
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">

          <table className="w-full min-w-[950px] text-left">

            <thead className="bg-slate-50">
              <tr className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                <th className="px-5 py-4">Task</th>
                <th className="px-5 py-4">Assigned Employee</th>
                <th className="px-5 py-4">Priority</th>
                <th className="px-5 py-4">Timeline</th>
                <th className="px-5 py-4">Progress</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4 text-right">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">

              {loading ? (
                <tr>
                  <td colSpan="7" className="px-5 py-16 text-center">
                    <RefreshCw
                      size={28}
                      className="mx-auto animate-spin text-blue-600"
                    />
                    <p className="mt-3 text-sm text-slate-500">
                      Loading tasks...
                    </p>
                  </td>
                </tr>
              ) : filteredTasks.length === 0 ? (
                <tr>
                  <td colSpan="7" className="px-5 py-16 text-center">
                    <ClipboardList
                      size={36}
                      className="mx-auto text-slate-300"
                    />
                    <p className="mt-3 font-semibold text-slate-700">
                      No tasks found
                    </p>
                    <p className="mt-1 text-sm text-slate-500">
                      Create a task or change your filters.
                    </p>
                  </td>
                </tr>
              ) : (
                filteredTasks.map((task) => {
                  const employee = task.assignedEmployee || {};
                  const progress = Number(task.progress || 0);

                  return (
                    <tr
                      key={task._id}
                      className="transition hover:bg-slate-50/80"
                    >

                      {/* TASK */}

                      <td className="max-w-[250px] px-5 py-4">
                        <p className="truncate font-semibold text-slate-800">
                          {task.title}
                        </p>

                        <p className="mt-1 line-clamp-1 text-xs text-slate-500">
                          {task.description}
                        </p>
                      </td>

                      {/* EMPLOYEE */}

                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          {employee.profilePicture?.url ? (
                            <img
                              src={employee.profilePicture.url}
                              alt={employee.fullName || "Employee"}
                              className="h-9 w-9 rounded-full object-cover"
                            />
                          ) : (
                            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-100 text-xs font-bold text-blue-700">
                              {getInitials(employee.fullName || "NA")}
                            </div>
                          )}

                          <div>
                            <p className="whitespace-nowrap text-sm font-semibold text-slate-800">
                              {employee.fullName || "Not assigned"}
                            </p>

                            <p className="text-xs text-slate-500">
                              {employee.employeeId || ""}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* PRIORITY */}

                      <td className="px-5 py-4">
                        <span
                          className={`rounded-full px-3 py-1.5 text-xs font-semibold ${getPriorityClass(
                            task.priority
                          )}`}
                        >
                          {task.priority || "Medium"}
                        </span>
                      </td>

                      {/* TIMELINE */}

                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2 text-xs text-slate-600">
                          <CalendarDays size={14} className="text-slate-400" />
                          <div>
                            <p>{formatDate(task.startDate)}</p>
                            <p className="mt-1 text-slate-400">
                              Due: {formatDate(task.deadline)}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* PROGRESS */}

                      <td className="px-5 py-4">
                        <div className="w-28">
                          <div className="mb-2 flex justify-between text-xs">
                            <span className="font-semibold text-slate-700">
                              {progress}%
                            </span>
                          </div>

                          <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                            <div
                              className="h-full rounded-full bg-blue-600 transition-all"
                              style={{
                                width: `${Math.min(
                                  Math.max(progress, 0),
                                  100
                                )}%`,
                              }}
                            />
                          </div>
                        </div>
                      </td>

                      {/* STATUS */}

                      <td className="px-5 py-4">
                        <span
                          className={`whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold ${getStatusClass(
                            task.status
                          )}`}
                        >
                          {task.status || "Pending"}
                        </span>
                      </td>

                      {/* ACTIONS */}

                      <td className="px-5 py-4">
                        <div className="flex justify-end gap-1">

                          <button
                            type="button"
                            title="View Details"
                            onClick={() => handleViewTask(task._id)}
                            className="cursor-pointer rounded-lg p-2 text-slate-500 transition hover:bg-blue-50 hover:text-blue-600"
                          >
                            <Eye size={17} />
                          </button>

                          <button
                            type="button"
                            title="Edit Task"
                            onClick={() => handleEditTask(task)}
                            className="cursor-pointer rounded-lg p-2 text-slate-500 transition hover:bg-amber-50 hover:text-amber-600"
                          >
                            <Pencil size={17} />
                          </button>

                          <button
                            type="button"
                            title="Delete Task"
                            onClick={() => handleDeleteTask(task._id)}
                            className="cursor-pointer rounded-lg p-2 text-slate-500 transition hover:bg-red-50 hover:text-red-600"
                          >
                            <Trash2 size={17} />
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
      {/* CREATE / EDIT MODAL */}
      {/* -------------------------------- */}

      {(modal === "create" || modal === "edit") && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4 backdrop-blur-sm">

          <div className="my-auto w-full max-w-2xl overflow-hidden rounded-2xl bg-white shadow-2xl">

            {/* MODAL HEADER */}

            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  {modal === "edit" ? "Edit Task" : "Create New Task"}
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  {modal === "edit"
                    ? "Update task information."
                    : "Assign a new task to an employee."}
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

            {/* MODAL FORM */}

            <form
              onSubmit={
                modal === "edit"
                  ? handleUpdateTask
                  : handleCreateTask
              }
              className="space-y-5 p-6"
            >

              {/* TITLE */}

              <div>
                <label className={labelClass}>
                  Task Title <span className="text-red-500">*</span>
                </label>

                <input
                  type="text"
                  name="title"
                  value={form.title}
                  onChange={handleChange}
                  placeholder="Enter task title"
                  className={inputClass}
                  required
                />
              </div>

              {/* DESCRIPTION */}

              <div>
                <label className={labelClass}>
                  Description <span className="text-red-500">*</span>
                </label>

                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  placeholder="Write task description..."
                  rows="4"
                  className={`${inputClass} resize-none`}
                  required
                />
              </div>

              {/* EMPLOYEE AND PRIORITY */}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                <div>
                  <label className={labelClass}>
                    Assign Employee <span className="text-red-500">*</span>
                  </label>

                  <select
                    name="assignedEmployee"
                    value={form.assignedEmployee}
                    onChange={handleChange}
                    className={`${inputClass} cursor-pointer`}
                    required
                  >
                    <option value="">Select Employee</option>

                    {employees.map((employee) => (
                      <option
                        key={employee._id}
                        value={employee._id}
                      >
                        {employee.fullName} - {employee.employeeId}
                      </option>
                    ))}
                  </select>

                  {employees.length === 0 && (
                    <p className="mt-1 text-xs text-amber-600">
                      No employees available.
                    </p>
                  )}
                </div>

                <div>
                  <label className={labelClass}>
                    Priority
                  </label>

                  <select
                    name="priority"
                    value={form.priority}
                    onChange={handleChange}
                    className={`${inputClass} cursor-pointer`}
                  >
                    {PRIORITIES.map((priority) => (
                      <option key={priority} value={priority}>
                        {priority}
                      </option>
                    ))}
                  </select>
                </div>

              </div>

              {/* DATES */}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                <div>
                  <label className={labelClass}>
                    Start Date <span className="text-red-500">*</span>
                  </label>

                  <input
                    type="date"
                    name="startDate"
                    value={form.startDate}
                    onChange={handleChange}
                    className={inputClass}
                    required
                  />
                </div>

                <div>
                  <label className={labelClass}>
                    Deadline <span className="text-red-500">*</span>
                  </label>

                  <input
                    type="date"
                    name="deadline"
                    value={form.deadline}
                    onChange={handleChange}
                    min={form.startDate || undefined}
                    className={inputClass}
                    required
                  />
                </div>

              </div>

              {/* EDIT STATUS */}

              {modal === "edit" && (
                <div>
                  <label className={labelClass}>
                    Task Status
                  </label>

                  <select
                    name="status"
                    value={form.status}
                    onChange={handleChange}
                    className={`${inputClass} cursor-pointer`}
                  >
                    {STATUSES.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* ATTACHMENT */}

              <div>
                <label className={labelClass}>
                  Attachment
                </label>

                <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4 transition hover:border-blue-400 hover:bg-blue-50/50">

                  <div className="rounded-lg bg-blue-100 p-3 text-blue-600">
                    <Upload size={21} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-slate-700">
                      {form.attachment
                        ? form.attachment.name
                        : "Click to upload a file"}
                    </p>

                    <p className="mt-1 text-xs text-slate-500">
                      Select an attachment for this task
                    </p>
                  </div>

                  <input
                    type="file"
                    name="attachment"
                    onChange={handleChange}
                    className="hidden"
                  />
                </label>

                {modal === "edit" &&
                  selectedTask?.attachment?.url && (
                    <a
                      href={selectedTask.attachment.url}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-2 inline-flex items-center gap-2 text-xs font-semibold text-blue-600 hover:underline"
                    >
                      <Paperclip size={14} />
                      View current attachment
                    </a>
                  )}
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
                      {modal === "edit" ? "Update Task" : "Create Task"}
                    </>
                  )}
                </button>

              </div>

            </form>
          </div>
        </div>
      )}

      {/* -------------------------------- */}
      {/* TASK DETAILS MODAL */}
      {/* -------------------------------- */}

      {modal === "details" && selectedTask && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4 backdrop-blur-sm">

          <div className="my-auto w-full max-w-2xl overflow-hidden rounded-2xl bg-white shadow-2xl">

            {/* HEADER */}

            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  Task Details
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Complete information about this task.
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

            <div className="max-h-[75vh] space-y-6 overflow-y-auto p-6">

              {/* TITLE AND STATUS */}

              <div>
                <div className="mb-3 flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded-full px-3 py-1.5 text-xs font-semibold ${getStatusClass(
                      selectedTask.status
                    )}`}
                  >
                    {selectedTask.status}
                  </span>

                  <span
                    className={`rounded-full px-3 py-1.5 text-xs font-semibold ${getPriorityClass(
                      selectedTask.priority
                    )}`}
                  >
                    {selectedTask.priority} Priority
                  </span>
                </div>

                <h3 className="text-xl font-bold text-slate-900">
                  {selectedTask.title}
                </h3>

                <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-600">
                  {selectedTask.description}
                </p>
              </div>

              {/* EMPLOYEE */}

              <div className="rounded-xl border border-slate-200 p-4">
                <p className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-400">
                  Assigned Employee
                </p>

                <div className="flex items-center gap-3">
                  {selectedTask.assignedEmployee?.profilePicture?.url ? (
                    <img
                      src={selectedTask.assignedEmployee.profilePicture.url}
                      alt={selectedTask.assignedEmployee.fullName}
                      className="h-11 w-11 rounded-full object-cover"
                    />
                  ) : (
                    <div className="flex h-11 w-11 items-center justify-center rounded-full bg-blue-100 font-bold text-blue-700">
                      {getInitials(
                        selectedTask.assignedEmployee?.fullName || "NA"
                      )}
                    </div>
                  )}

                  <div>
                    <p className="font-semibold text-slate-800">
                      {selectedTask.assignedEmployee?.fullName ||
                        "Not assigned"}
                    </p>

                    <p className="text-xs text-slate-500">
                      {selectedTask.assignedEmployee?.employeeId || ""}
                    </p>

                    <p className="text-xs text-slate-500">
                      {selectedTask.assignedEmployee?.email || ""}
                    </p>
                  </div>
                </div>
              </div>

              {/* TIMELINE */}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                <div className="rounded-xl bg-slate-50 p-4">
                  <div className="flex items-center gap-2 text-slate-500">
                    <CalendarDays size={16} />
                    <span className="text-xs font-semibold">
                      Start Date
                    </span>
                  </div>

                  <p className="mt-2 font-bold text-slate-800">
                    {formatDate(selectedTask.startDate)}
                  </p>
                </div>

                <div className="rounded-xl bg-slate-50 p-4">
                  <div className="flex items-center gap-2 text-slate-500">
                    <Clock size={16} />
                    <span className="text-xs font-semibold">
                      Deadline
                    </span>
                  </div>

                  <p className="mt-2 font-bold text-slate-800">
                    {formatDate(selectedTask.deadline)}
                  </p>
                </div>

              </div>

              {/* PROGRESS */}

              <div>
                <div className="mb-2 flex items-center justify-between">
                  <p className="text-sm font-bold text-slate-700">
                    Task Progress
                  </p>

                  <p className="text-sm font-bold text-blue-600">
                    {selectedTask.progress || 0}%
                  </p>
                </div>

                <div className="h-3 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-blue-600 transition-all"
                    style={{
                      width: `${Math.min(
                        Math.max(Number(selectedTask.progress || 0), 0),
                        100
                      )}%`,
                    }}
                  />
                </div>
              </div>

              {/* TASK ATTACHMENT */}

              {selectedTask.attachment?.url && (
                <div>
                  <p className="mb-3 text-sm font-bold text-slate-800">
                    Task Attachment
                  </p>

                  <a
                    href={selectedTask.attachment.url}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-3 rounded-xl border border-slate-200 p-4 transition hover:bg-slate-50"
                  >
                    <div className="rounded-lg bg-blue-50 p-3 text-blue-600">
                      <FileText size={20} />
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-slate-800">
                        {selectedTask.attachment.originalName || "Attachment"}
                      </p>

                      <p className="text-xs text-slate-500">
                        View or download file
                      </p>
                    </div>

                    <Download size={18} className="text-slate-400" />
                  </a>
                </div>
              )}

              {/* EMPLOYEE WORK */}

              {selectedTask.workDescription && (
                <div>
                  <p className="mb-2 text-sm font-bold text-slate-800">
                    Employee Work Submission
                  </p>

                  <div className="rounded-xl bg-slate-50 p-4">
                    <p className="whitespace-pre-wrap text-sm leading-6 text-slate-600">
                      {selectedTask.workDescription}
                    </p>
                  </div>
                </div>
              )}

              {/* WORK ATTACHMENT */}

              {selectedTask.workAttachment?.url && (
                <div>
                  <p className="mb-3 text-sm font-bold text-slate-800">
                    Submitted Work Attachment
                  </p>

                  <a
                    href={selectedTask.workAttachment.url}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-3 rounded-xl border border-slate-200 p-4 transition hover:bg-slate-50"
                  >
                    <FileText size={20} className="text-blue-600" />

                    <span className="min-w-0 flex-1 truncate text-sm font-semibold text-slate-700">
                      {selectedTask.workAttachment.originalName ||
                        "Submitted attachment"}
                    </span>

                    <Download size={18} className="text-slate-400" />
                  </a>
                </div>
              )}

              {/* COMMENTS */}

              <div>
                <p className="mb-3 text-sm font-bold text-slate-800">
                  Comments
                </p>

                {selectedTask.comments?.length > 0 ? (
                  <div className="space-y-3">
                    {selectedTask.comments.map((comment, index) => (
                      <div
                        key={comment._id || index}
                        className="rounded-xl border border-slate-100 bg-slate-50 p-4"
                      >
                        <div className="mb-2 flex items-center justify-between gap-2">
                          <span className="text-xs font-bold capitalize text-slate-700">
                            {comment.role || "User"}
                          </span>

                          <span className="text-xs text-slate-400">
                            {comment.createdAt
                              ? formatDate(comment.createdAt)
                              : ""}
                          </span>
                        </div>

                        <p className="whitespace-pre-wrap text-sm text-slate-600">
                          {comment.message}
                        </p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="rounded-xl bg-slate-50 p-5 text-center">
                    <Users
                      size={25}
                      className="mx-auto text-slate-300"
                    />

                    <p className="mt-2 text-sm text-slate-500">
                      No comments available.
                    </p>
                  </div>
                )}
              </div>

            </div>

            {/* FOOTER */}

            <div className="flex justify-end gap-3 border-t border-slate-100 px-6 py-4">

              <button
                type="button"
                onClick={closeModal}
                className="cursor-pointer rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
              >
                Close
              </button>

              <button
                type="button"
                onClick={() => handleEditTask(selectedTask)}
                disabled={actionLoading}
                className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Pencil size={16} />
                Edit Task
              </button>

            </div>

          </div>
        </div>
      )}

    </div>
  );
};

export default Tasks;

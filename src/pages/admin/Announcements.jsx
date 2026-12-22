
import { useCallback, useEffect, useMemo, useState } from "react";
import { useDispatch } from "react-redux";
import { adminApiRequest } from "../../redux/slices/adminSlice";
import toast from "react-hot-toast";

import {
  Megaphone,
  Plus,
  Search,
  Filter,
  CalendarDays,
  MapPin,
  Clock,
  Eye,
  Pencil,
  Trash2,
  Archive,
  Send,
  X,
  Loader2,
  RefreshCw,
  FileText,
  Users,
  CheckCircle2,
  CircleAlert,
  Calendar,
  ChevronDown,
  Bell,
  BookOpen,
  Check,
  XCircle,
  AlertTriangle,
} from "lucide-react";

const initialForm = {
  title: "",
  description: "",
  category: "General",
  priority: "Medium",
  status: "Draft",
  eventDate: "",
  endDate: "",
  location: "",
  publishAt: "",
  expiresAt: "",
};

const categories = [
  "General",
  "Holiday",
  "Event",
  "Policy",
  "Meeting",
  "Training",
  "Maintenance",
  "Important",
];

const priorities = ["Low", "Medium", "High", "Urgent"];

const statuses = ["Draft", "Published", "Archived"];

const getPayload = (response) => {
  return response?.data ?? response;
};

const getDateInput = (date) => {
  if (!date) return "";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return "";

  const offset = parsed.getTimezoneOffset();

  return new Date(parsed.getTime() - offset * 60000)
    .toISOString()
    .slice(0, 16);
};

const formatDate = (date) => {
  if (!date) return "—";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return "—";

  return parsed.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const formatDateTime = (date) => {
  if (!date) return "Not scheduled";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return "—";

  return parsed.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const getStatusStyle = (status) => {
  const styles = {
    Published: "bg-emerald-50 text-emerald-700 border-emerald-200",
    Draft: "bg-amber-50 text-amber-700 border-amber-200",
    Archived: "bg-slate-100 text-slate-600 border-slate-200",
  };

  return styles[status] || styles.Draft;
};

const getPriorityStyle = (priority) => {
  const styles = {
    Low: "bg-slate-100 text-slate-600",
    Medium: "bg-blue-50 text-blue-700",
    High: "bg-orange-50 text-orange-700",
    Urgent: "bg-red-50 text-red-700",
  };

  return styles[priority] || styles.Medium;
};

const getPriorityDot = (priority) => {
  const styles = {
    Low: "bg-slate-400",
    Medium: "bg-blue-500",
    High: "bg-orange-500",
    Urgent: "bg-red-500",
  };

  return styles[priority] || styles.Medium;
};

const StatCard = ({ title, value, icon: Icon, color, description }) => (
  <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
    <div className="flex items-center justify-between gap-3">
      <div>
        <p className="text-sm font-medium text-slate-500">{title}</p>
        <h3 className="mt-2 text-2xl font-bold text-slate-900">
          {value}
        </h3>
        <p className="mt-1 text-xs text-slate-400">{description}</p>
      </div>

      <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${color}`}>
        <Icon size={23} />
      </div>
    </div>
  </div>
);

const ModalWrapper = ({ children, onClose, maxWidth = "max-w-2xl" }) => (
  <div
    className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm"
    onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose();
    }}
  >
    <div className={`max-h-[90vh] w-full ${maxWidth} overflow-y-auto rounded-2xl bg-white shadow-2xl`}>
      {children}
    </div>
  </div>
);

const FieldLabel = ({ children, required }) => (
  <label className="mb-2 block text-sm font-semibold text-slate-700">
    {children}
    {required && <span className="ml-1 text-red-500">*</span>}
  </label>
);

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10";

const AnnouncementFormModal = ({
  form,
  setForm,
  onClose,
  onSubmit,
  saving,
  isEdit,
}) => {
  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  return (
    <ModalWrapper onClose={onClose}>
      <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-100 bg-white px-6 py-5">
        <div>
          <h2 className="text-xl font-bold text-slate-900">
            {isEdit ? "Edit Announcement" : "Create Announcement"}
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Share important updates with your employees.
          </p>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="cursor-pointer rounded-xl p-2 text-slate-500 transition hover:bg-slate-100"
        >
          <X size={21} />
        </button>
      </div>

      <form onSubmit={onSubmit} className="space-y-5 p-6">
        <div>
          <FieldLabel required>Announcement Title</FieldLabel>
          <input
            name="title"
            value={form.title}
            onChange={handleChange}
            placeholder="e.g. Christmas Holiday Notice"
            className={inputClass}
            required
            maxLength={150}
          />
        </div>

        <div>
          <FieldLabel required>Description</FieldLabel>
          <textarea
            name="description"
            value={form.description}
            onChange={handleChange}
            placeholder="Write your announcement details here..."
            rows={5}
            className={`${inputClass} resize-none`}
            required
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <FieldLabel required>Category</FieldLabel>
            <select
              name="category"
              value={form.category}
              onChange={handleChange}
              className={inputClass}
              required
            >
              {categories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>

          <div>
            <FieldLabel>Priority</FieldLabel>
            <select
              name="priority"
              value={form.priority}
              onChange={handleChange}
              className={inputClass}
            >
              {priorities.map((priority) => (
                <option key={priority} value={priority}>
                  {priority}
                </option>
              ))}
            </select>
          </div>

          <div>
            <FieldLabel>Status</FieldLabel>
            <select
              name="status"
              value={form.status}
              onChange={handleChange}
              className={inputClass}
            >
              {statuses.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </div>

          <div>
            <FieldLabel>Location</FieldLabel>
            <input
              name="location"
              value={form.location}
              onChange={handleChange}
              placeholder="e.g. All WorkSphere Offices"
              className={inputClass}
            />
          </div>

          <div>
            <FieldLabel>Event Start Date</FieldLabel>
            <input
              type="date"
              name="eventDate"
              value={form.eventDate}
              onChange={handleChange}
              className={inputClass}
            />
          </div>

          <div>
            <FieldLabel>Event End Date</FieldLabel>
            <input
              type="date"
              name="endDate"
              value={form.endDate}
              onChange={handleChange}
              min={form.eventDate || undefined}
              className={inputClass}
            />
          </div>

          <div>
            <FieldLabel>Schedule Publish Date</FieldLabel>
            <input
              type="datetime-local"
              name="publishAt"
              value={form.publishAt}
              onChange={handleChange}
              className={inputClass}
            />
          </div>

          <div>
            <FieldLabel>Expiry Date</FieldLabel>
            <input
              type="datetime-local"
              name="expiresAt"
              value={form.expiresAt}
              onChange={handleChange}
              className={inputClass}
            />
          </div>
        </div>

        <div className="rounded-xl border border-indigo-100 bg-indigo-50 p-4">
          <div className="flex gap-3">
            <Bell size={19} className="mt-0.5 shrink-0 text-indigo-600" />
            <div>
              <p className="text-sm font-semibold text-indigo-900">
                Employee Notification
              </p>
              <p className="mt-1 text-xs leading-5 text-indigo-700">
                Employees will receive notifications when this announcement
                is published immediately. Draft announcements will not send
                notifications.
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={saving}
            className="flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving ? (
              <Loader2 size={17} className="animate-spin" />
            ) : (
              <Check size={17} />
            )}
            {isEdit ? "Save Changes" : "Create Announcement"}
          </button>
        </div>
      </form>
    </ModalWrapper>
  );
};

const AnnouncementDetailsModal = ({
  announcement,
  onClose,
  onEdit,
  onReadReport,
}) => {
  if (!announcement) return null;

  return (
    <ModalWrapper onClose={onClose}>
      <div className="border-b border-slate-100 p-6">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="mb-3 flex flex-wrap gap-2">
              <span className={`rounded-full border px-3 py-1 text-xs font-semibold ${getStatusStyle(announcement.status)}`}>
                {announcement.status}
              </span>

              <span className={`rounded-full px-3 py-1 text-xs font-semibold ${getPriorityStyle(announcement.priority)}`}>
                {announcement.priority} Priority
              </span>
            </div>

            <h2 className="text-xl font-bold text-slate-900">
              {announcement.title}
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              {announcement.category}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-xl p-2 text-slate-500 hover:bg-slate-100"
          >
            <X size={21} />
          </button>
        </div>
      </div>

      <div className="space-y-6 p-6">
        <div>
          <h3 className="mb-2 text-sm font-bold text-slate-800">
            Description
          </h3>
          <p className="whitespace-pre-wrap text-sm leading-7 text-slate-600">
            {announcement.description}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-xl bg-slate-50 p-4">
            <div className="flex items-center gap-2 text-slate-500">
              <CalendarDays size={17} />
              <span className="text-xs font-medium">Event Start</span>
            </div>
            <p className="mt-2 text-sm font-semibold text-slate-800">
              {formatDate(announcement.eventDate)}
            </p>
          </div>

          <div className="rounded-xl bg-slate-50 p-4">
            <div className="flex items-center gap-2 text-slate-500">
              <Calendar size={17} />
              <span className="text-xs font-medium">Event End</span>
            </div>
            <p className="mt-2 text-sm font-semibold text-slate-800">
              {formatDate(announcement.endDate)}
            </p>
          </div>

          <div className="rounded-xl bg-slate-50 p-4">
            <div className="flex items-center gap-2 text-slate-500">
              <MapPin size={17} />
              <span className="text-xs font-medium">Location</span>
            </div>
            <p className="mt-2 text-sm font-semibold text-slate-800">
              {announcement.location || "Not specified"}
            </p>
          </div>

          <div className="rounded-xl bg-slate-50 p-4">
            <div className="flex items-center gap-2 text-slate-500">
              <Clock size={17} />
              <span className="text-xs font-medium">Publish Date</span>
            </div>
            <p className="mt-2 text-sm font-semibold text-slate-800">
              {formatDateTime(announcement.publishAt)}
            </p>
          </div>
        </div>

        <div className="rounded-xl border border-slate-100 p-4">
          <p className="text-xs font-medium text-slate-500">Created By</p>
          <p className="mt-1 text-sm font-semibold text-slate-800">
            {announcement.createdBy?.email || "Admin"}
          </p>
          <p className="mt-2 text-xs text-slate-400">
            Created on {formatDateTime(announcement.createdAt)}
          </p>
        </div>

        <div className="flex flex-wrap gap-3 border-t border-slate-100 pt-5">
          {announcement.status === "Published" && (
            <button
              type="button"
              onClick={onReadReport}
              className="flex cursor-pointer items-center gap-2 rounded-xl border border-indigo-200 px-4 py-3 text-sm font-semibold text-indigo-700 hover:bg-indigo-50"
            >
              <Users size={17} />
              Read Report
            </button>
          )}

          {announcement.status !== "Archived" && (
            <button
              type="button"
              onClick={onEdit}
              className="flex cursor-pointer items-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              <Pencil size={16} />
              Edit Announcement
            </button>
          )}
        </div>
      </div>
    </ModalWrapper>
  );
};

const ReadReportModal = ({ reportData, loading, onClose }) => {
  const report = reportData?.report || [];

  return (
    <ModalWrapper onClose={onClose} maxWidth="max-w-3xl">
      <div className="flex items-center justify-between border-b border-slate-100 p-6">
        <div>
          <h2 className="text-xl font-bold text-slate-900">
            Announcement Read Report
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Employee reading activity
          </p>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="cursor-pointer rounded-xl p-2 text-slate-500 hover:bg-slate-100"
        >
          <X size={21} />
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="animate-spin text-indigo-600" size={30} />
        </div>
      ) : (
        <div className="p-6">
          <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-xl bg-slate-50 p-4">
              <p className="text-xs text-slate-500">Total Employees</p>
              <h3 className="mt-2 text-2xl font-bold text-slate-900">
                {reportData?.totalEmployees ?? report.length}
              </h3>
            </div>

            <div className="rounded-xl bg-emerald-50 p-4">
              <p className="text-xs text-emerald-700">Read</p>
              <h3 className="mt-2 text-2xl font-bold text-emerald-700">
                {reportData?.readCount ?? 0}
              </h3>
            </div>

            <div className="rounded-xl bg-amber-50 p-4">
              <p className="text-xs text-amber-700">Unread</p>
              <h3 className="mt-2 text-2xl font-bold text-amber-700">
                {reportData?.unreadCount ?? 0}
              </h3>
            </div>
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full min-w-[600px] text-left">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-4 py-3 text-xs font-semibold uppercase text-slate-500">
                    Employee
                  </th>
                  <th className="px-4 py-3 text-xs font-semibold uppercase text-slate-500">
                    Employee ID
                  </th>
                  <th className="px-4 py-3 text-xs font-semibold uppercase text-slate-500">
                    Read Status
                  </th>
                  <th className="px-4 py-3 text-xs font-semibold uppercase text-slate-500">
                    Read Date
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {report.map((item) => (
                  <tr key={item.employee?._id}>
                    <td className="px-4 py-4">
                      <p className="text-sm font-semibold text-slate-800">
                        {item.employee?.fullName || "Unknown"}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        {item.employee?.email}
                      </p>
                    </td>

                    <td className="px-4 py-4 text-sm text-slate-600">
                      {item.employee?.employeeId || "—"}
                    </td>

                    <td className="px-4 py-4">
                      {item.isRead ? (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700">
                          <CheckCircle2 size={14} />
                          Read
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-700">
                          <CircleAlert size={14} />
                          Unread
                        </span>
                      )}
                    </td>

                    <td className="px-4 py-4 text-xs text-slate-500">
                      {formatDateTime(item.readAt)}
                    </td>
                  </tr>
                ))}

                {report.length === 0 && (
                  <tr>
                    <td colSpan="4" className="py-10 text-center text-sm text-slate-400">
                      No employee records found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </ModalWrapper>
  );
};

const Announcements = () => {
  const dispatch = useDispatch();

  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [actionId, setActionId] = useState(null);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [priorityFilter, setPriorityFilter] = useState("All");

  const [modal, setModal] = useState("");
  const [selectedAnnouncement, setSelectedAnnouncement] = useState(null);

  const [form, setForm] = useState(initialForm);

  const [reportData, setReportData] = useState(null);
  const [reportLoading, setReportLoading] = useState(false);

  const fetchAnnouncements = useCallback(async () => {
    try {
      setLoading(true);

      const result = await dispatch(
        adminApiRequest({
          url: "/admin/announcement/all",
          method: "GET",
        })
      ).unwrap();

      const payload = getPayload(result);

      setAnnouncements(
        Array.isArray(payload?.announcements)
          ? payload.announcements
          : []
      );
    } catch (error) {
      toast.error(error?.message || "Failed to load announcements");
    } finally {
      setLoading(false);
    }
  }, [dispatch]);

  useEffect(() => {
    fetchAnnouncements();
  }, [fetchAnnouncements]);

  const stats = useMemo(() => {
    return {
      total: announcements.length,
      published: announcements.filter(
        (item) => item.status === "Published"
      ).length,
      drafts: announcements.filter(
        (item) => item.status === "Draft"
      ).length,
      archived: announcements.filter(
        (item) => item.status === "Archived"
      ).length,
    };
  }, [announcements]);

  const filteredAnnouncements = useMemo(() => {
    return announcements.filter((item) => {
      const searchMatch =
        !search ||
        item.title?.toLowerCase().includes(search.toLowerCase()) ||
        item.description?.toLowerCase().includes(search.toLowerCase()) ||
        item.location?.toLowerCase().includes(search.toLowerCase());

      const statusMatch =
        statusFilter === "All" || item.status === statusFilter;

      const categoryMatch =
        categoryFilter === "All" || item.category === categoryFilter;

      const priorityMatch =
        priorityFilter === "All" || item.priority === priorityFilter;

      return (
        searchMatch &&
        statusMatch &&
        categoryMatch &&
        priorityMatch
      );
    });
  }, [
    announcements,
    search,
    statusFilter,
    categoryFilter,
    priorityFilter,
  ]);

  const openCreateModal = () => {
    setForm(initialForm);
    setSelectedAnnouncement(null);
    setModal("create");
  };

  const openEditModal = (announcement) => {
    setSelectedAnnouncement(announcement);

    setForm({
      title: announcement.title || "",
      description: announcement.description || "",
      category: announcement.category || "General",
      priority: announcement.priority || "Medium",
      status: announcement.status || "Draft",
      eventDate: announcement.eventDate
        ? getDateInput(announcement.eventDate).slice(0, 10)
        : "",
      endDate: announcement.endDate
        ? getDateInput(announcement.endDate).slice(0, 10)
        : "",
      location: announcement.location || "",
      publishAt: getDateInput(announcement.publishAt),
      expiresAt: getDateInput(announcement.expiresAt),
    });

    setModal("edit");
  };

  const closeModal = () => {
    setModal("");
    setSelectedAnnouncement(null);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!form.title.trim() || !form.description.trim()) {
      toast.error("Title and description are required");
      return;
    }

    if (
      form.eventDate &&
      form.endDate &&
      new Date(form.endDate) < new Date(form.eventDate)
    ) {
      toast.error("Event end date cannot be before start date");
      return;
    }

    if (
      form.publishAt &&
      form.expiresAt &&
      new Date(form.expiresAt) < new Date(form.publishAt)
    ) {
      toast.error("Expiry date cannot be before publish date");
      return;
    }

    const payload = {
      ...form,
      title: form.title.trim(),
      description: form.description.trim(),
      eventDate: form.eventDate
        ? new Date(`${form.eventDate}T00:00:00`).toISOString()
        : null,
      endDate: form.endDate
        ? new Date(`${form.endDate}T00:00:00`).toISOString()
        : null,
      publishAt: form.publishAt
        ? new Date(form.publishAt).toISOString()
        : null,
      expiresAt: form.expiresAt
        ? new Date(form.expiresAt).toISOString()
        : null,
    };

    try {
      setSaving(true);

      const isEdit = modal === "edit";

      const result = await dispatch(
        adminApiRequest({
          url: isEdit
            ? `/admin/announcement/update/${selectedAnnouncement._id}`
            : "/admin/announcement/create",
          method: isEdit ? "PUT" : "POST",
          data: payload,
        })
      ).unwrap();

      const response = getPayload(result);

      if (response?.success === false) {
        throw new Error(response.message || "Operation failed");
      }

      toast.success(
        response?.message ||
          (isEdit
            ? "Announcement updated successfully"
            : "Announcement created successfully")
      );

      closeModal();
      fetchAnnouncements();
    } catch (error) {
      toast.error(error?.message || "Unable to save announcement");
    } finally {
      setSaving(false);
    }
  };

  const handlePublish = async (announcement) => {
    if (
      !window.confirm(
        `Are you sure you want to publish "${announcement.title}"?`
      )
    ) {
      return;
    }

    try {
      setActionId(announcement._id);

      const result = await dispatch(
        adminApiRequest({
          url: `/admin/announcement/${announcement._id}/publish`,
          method: "PATCH",
        })
      ).unwrap();

      const response = getPayload(result);

      if (response?.success === false) {
        throw new Error(response.message || "Publishing failed");
      }

      toast.success(response?.message || "Announcement published");
      fetchAnnouncements();
    } catch (error) {
      toast.error(error?.message || "Unable to publish announcement");
    } finally {
      setActionId(null);
    }
  };

  const handleArchive = async (announcement) => {
    if (
      !window.confirm(
        `Are you sure you want to archive "${announcement.title}"?`
      )
    ) {
      return;
    }

    try {
      setActionId(announcement._id);

      const result = await dispatch(
        adminApiRequest({
          url: `/admin/announcement/${announcement._id}/archieve`,
          method: "PATCH",
        })
      ).unwrap();

      const response = getPayload(result);

      if (response?.success === false) {
        throw new Error(response.message || "Archive failed");
      }

      toast.success(response?.message || "Announcement archived");
      fetchAnnouncements();
    } catch (error) {
      toast.error(error?.message || "Unable to archive announcement");
    } finally {
      setActionId(null);
    }
  };

  const handleDelete = async (announcement) => {
    if (
      !window.confirm(
        `Delete "${announcement.title}" permanently? This action cannot be undone.`
      )
    ) {
      return;
    }

    try {
      setActionId(announcement._id);

      const result = await dispatch(
        adminApiRequest({
          url: `/admin/announcement/delete/${announcement._id}`,
          method: "DELETE",
        })
      ).unwrap();

      const response = getPayload(result);

      if (response?.success === false) {
        throw new Error(response.message || "Delete failed");
      }

      toast.success(response?.message || "Announcement deleted");

      if (selectedAnnouncement?._id === announcement._id) {
        closeModal();
      }

      fetchAnnouncements();
    } catch (error) {
      toast.error(error?.message || "Unable to delete announcement");
    } finally {
      setActionId(null);
    }
  };

  const openDetails = async (announcement) => {
    try {
      setActionId(announcement._id);

      const result = await dispatch(
        adminApiRequest({
          url: `/admin/announcement/${announcement._id}`,
          method: "GET",
        })
      ).unwrap();

      const response = getPayload(result);

      if (response?.success === false) {
        throw new Error(response.message || "Unable to load details");
      }

      setSelectedAnnouncement(response.announcement || announcement);
      setModal("details");
    } catch (error) {
      toast.error(error?.message || "Unable to load announcement details");
    } finally {
      setActionId(null);
    }
  };

  const openReadReport = async () => {
    if (!selectedAnnouncement?._id) return;

    try {
      setReportLoading(true);
      setReportData(null);
      setModal("report");

      const result = await dispatch(
        adminApiRequest({
          url: `/admin/announcement/${selectedAnnouncement._id}/read-report`,
          method: "GET",
        })
      ).unwrap();

      const response = getPayload(result);

      if (response?.success === false) {
        throw new Error(response.message || "Unable to load read report");
      }

      setReportData(response);
    } catch (error) {
      toast.error(error?.message || "Unable to load read report");
    } finally {
      setReportLoading(false);
    }
  };

  return (
    <div className="min-h-screen space-y-6 bg-slate-50/70 p-4 sm:p-6 lg:p-8">
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-100 text-indigo-600">
              <Megaphone size={22} />
            </div>

            <div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                Announcements
              </h1>
              <p className="mt-1 text-sm text-slate-500">
                Manage company news, events and employee updates.
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={fetchAnnouncements}
            disabled={loading}
            className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-600 shadow-sm transition hover:bg-slate-50 disabled:opacity-60"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>

          <button
            type="button"
            onClick={openCreateModal}
            className="flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
          >
            <Plus size={18} />
            Create Announcement
          </button>
        </div>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Announcements"
          value={stats.total}
          icon={Megaphone}
          color="bg-indigo-50 text-indigo-600"
          description="All company announcements"
        />

        <StatCard
          title="Published"
          value={stats.published}
          icon={CheckCircle2}
          color="bg-emerald-50 text-emerald-600"
          description="Live announcements"
        />

        <StatCard
          title="Drafts"
          value={stats.drafts}
          icon={FileText}
          color="bg-amber-50 text-amber-600"
          description="Not yet published"
        />

        <StatCard
          title="Archived"
          value={stats.archived}
          icon={Archive}
          color="bg-slate-100 text-slate-600"
          description="Archived announcements"
        />
      </div>

      {/* Filters */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="mb-4 flex items-center gap-2">
          <Filter size={18} className="text-slate-500" />
          <h2 className="text-sm font-bold text-slate-800">
            Search & Filters
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <div className="relative">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search announcements..."
              className={`${inputClass} pl-10`}
            />
          </div>

          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            className={inputClass}
          >
            <option value="All">All Status</option>
            {statuses.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>

          <select
            value={categoryFilter}
            onChange={(event) => setCategoryFilter(event.target.value)}
            className={inputClass}
          >
            <option value="All">All Categories</option>
            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>

          <select
            value={priorityFilter}
            onChange={(event) => setPriorityFilter(event.target.value)}
            className={inputClass}
          >
            <option value="All">All Priorities</option>
            {priorities.map((priority) => (
              <option key={priority} value={priority}>
                {priority}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Announcement Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-2 border-b border-slate-100 px-5 py-5 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              All Announcements
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Showing {filteredAnnouncements.length} of {announcements.length} announcements
            </p>
          </div>

          <span className="rounded-lg bg-indigo-50 px-3 py-2 text-xs font-semibold text-indigo-700">
            {filteredAnnouncements.length} Records
          </span>
        </div>

        {loading ? (
          <div className="flex min-h-[300px] items-center justify-center">
            <Loader2 size={32} className="animate-spin text-indigo-600" />
          </div>
        ) : filteredAnnouncements.length === 0 ? (
          <div className="flex min-h-[320px] flex-col items-center justify-center px-4 text-center">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
              <Megaphone size={30} />
            </div>

            <h3 className="text-base font-bold text-slate-800">
              No announcements found
            </h3>

            <p className="mt-2 max-w-sm text-sm text-slate-500">
              Create a new announcement or change your search and filter criteria.
            </p>

            <button
              type="button"
              onClick={openCreateModal}
              className="mt-5 cursor-pointer rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              <Plus size={16} className="mr-2 inline" />
              Create Announcement
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1050px] text-left">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-5 py-4 text-xs font-bold uppercase tracking-wider text-slate-500">
                    Announcement
                  </th>

                  <th className="px-5 py-4 text-xs font-bold uppercase tracking-wider text-slate-500">
                    Category
                  </th>

                  <th className="px-5 py-4 text-xs font-bold uppercase tracking-wider text-slate-500">
                    Priority
                  </th>

                  <th className="px-5 py-4 text-xs font-bold uppercase tracking-wider text-slate-500">
                    Event Date
                  </th>

                  <th className="px-5 py-4 text-xs font-bold uppercase tracking-wider text-slate-500">
                    Status
                  </th>

                  <th className="px-5 py-4 text-xs font-bold uppercase tracking-wider text-slate-500">
                    Created
                  </th>

                  <th className="px-5 py-4 text-right text-xs font-bold uppercase tracking-wider text-slate-500">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {filteredAnnouncements.map((announcement) => (
                  <tr
                    key={announcement._id}
                    className="transition hover:bg-slate-50/80"
                  >
                    <td className="px-5 py-4">
                      <div className="flex max-w-[300px] items-start gap-3">
                        <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                          <Megaphone size={19} />
                        </div>

                        <div className="min-w-0">
                          <button
                            type="button"
                            onClick={() => openDetails(announcement)}
                            className="cursor-pointer text-left text-sm font-bold text-slate-800 transition hover:text-indigo-600"
                          >
                            {announcement.title}
                          </button>

                          <p className="mt-1 line-clamp-2 text-xs leading-5 text-slate-500">
                            {announcement.description}
                          </p>

                          {announcement.location && (
                            <p className="mt-1 flex items-center gap-1 text-xs text-slate-400">
                              <MapPin size={12} />
                              {announcement.location}
                            </p>
                          )}
                        </div>
                      </div>
                    </td>

                    <td className="px-5 py-4">
                      <span className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-600">
                        {announcement.category}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <span className={`inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-semibold ${getPriorityStyle(announcement.priority)}`}>
                        <span className={`h-1.5 w-1.5 rounded-full ${getPriorityDot(announcement.priority)}`} />
                        {announcement.priority}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2 text-sm text-slate-600">
                        <CalendarDays size={15} className="text-slate-400" />
                        {formatDate(announcement.eventDate)}
                      </div>
                    </td>

                    <td className="px-5 py-4">
                      <span className={`rounded-full border px-3 py-1.5 text-xs font-semibold ${getStatusStyle(announcement.status)}`}>
                        {announcement.status}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <p className="text-sm text-slate-600">
                        {formatDate(announcement.createdAt)}
                      </p>
                      <p className="mt-1 text-xs text-slate-400">
                        {announcement.createdBy?.email || "Admin"}
                      </p>
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          title="View Details"
                          onClick={() => openDetails(announcement)}
                          disabled={actionId === announcement._id}
                          className="cursor-pointer rounded-lg p-2 text-slate-500 transition hover:bg-indigo-50 hover:text-indigo-600 disabled:opacity-50"
                        >
                          {actionId === announcement._id ? (
                            <Loader2 size={17} className="animate-spin" />
                          ) : (
                            <Eye size={17} />
                          )}
                        </button>

                        {announcement.status !== "Archived" && (
                          <button
                            type="button"
                            title="Edit"
                            onClick={() => openEditModal(announcement)}
                            className="cursor-pointer rounded-lg p-2 text-slate-500 transition hover:bg-blue-50 hover:text-blue-600"
                          >
                            <Pencil size={17} />
                          </button>
                        )}

                        {announcement.status === "Draft" && (
                          <button
                            type="button"
                            title="Publish"
                            onClick={() => handlePublish(announcement)}
                            disabled={actionId === announcement._id}
                            className="cursor-pointer rounded-lg p-2 text-slate-500 transition hover:bg-emerald-50 hover:text-emerald-600 disabled:opacity-50"
                          >
                            <Send size={17} />
                          </button>
                        )}

                        {announcement.status !== "Archived" && (
                          <button
                            type="button"
                            title="Archive"
                            onClick={() => handleArchive(announcement)}
                            disabled={actionId === announcement._id}
                            className="cursor-pointer rounded-lg p-2 text-slate-500 transition hover:bg-amber-50 hover:text-amber-600 disabled:opacity-50"
                          >
                            <Archive size={17} />
                          </button>
                        )}

                        <button
                          type="button"
                          title="Delete"
                          onClick={() => handleDelete(announcement)}
                          disabled={actionId === announcement._id}
                          className="cursor-pointer rounded-lg p-2 text-slate-500 transition hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="flex flex-col items-center justify-between gap-2 border-t border-slate-100 px-5 py-4 sm:flex-row">
          <p className="text-xs text-slate-500">
            Total {filteredAnnouncements.length} announcements
          </p>

          <p className="text-xs text-slate-400">
            WorkSphere Admin Panel
          </p>
        </div>
      </div>

      {/* Create Modal */}
      {(modal === "create" || modal === "edit") && (
        <AnnouncementFormModal
          form={form}
          setForm={setForm}
          onClose={closeModal}
          onSubmit={handleSubmit}
          saving={saving}
          isEdit={modal === "edit"}
        />
      )}

      {/* Details Modal */}
      {modal === "details" && (
        <AnnouncementDetailsModal
          announcement={selectedAnnouncement}
          onClose={closeModal}
          onEdit={() => openEditModal(selectedAnnouncement)}
          onReadReport={openReadReport}
        />
      )}

      {/* Read Report Modal */}
      {modal === "report" && (
        <ReadReportModal
          reportData={reportData}
          loading={reportLoading}
          onClose={() => {
            setModal("details");
            setReportData(null);
          }}
        />
      )}
    </div>
  );
};

export default Announcements;

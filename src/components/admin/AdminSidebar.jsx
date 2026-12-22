
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  CalendarCheck,
  CalendarDays,
  ClipboardList,
  Wallet,
  Megaphone,
  Building2,
  X,
  PanelLeftClose,
} from "lucide-react";

const menuItems = [
  { name: "Dashboard", path: "/admin/dashboard", icon: LayoutDashboard },
  { name: "Employees", path: "/admin/employees", icon: Users },
  { name: "Attendance", path: "/admin/attendance", icon: CalendarCheck },
  { name: "Leave Management", path: "/admin/leaves", icon: CalendarDays },
  { name: "Task Management", path: "/admin/tasks", icon: ClipboardList },
  { name: "Payroll", path: "/admin/payroll", icon: Wallet },
  { name: "Announcements", path: "/admin/announcements", icon: Megaphone },
];

const AdminSidebar = ({ open, onClose, collapsed, onToggleCollapse }) => {
  return (
    <>
      {open && (
        <button
          aria-label="Close sidebar"
          onClick={onClose}
          className="fixed inset-0 z-40 bg-slate-950/40 lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex flex-col border-r border-slate-200 bg-white transition-all duration-300 lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${
          collapsed ? "lg:w-[88px]" : "lg:w-[270px]"
        } ${open ? "translate-x-0" : "-translate-x-full"} w-[270px]`}
      >
        <div className="flex h-[76px] shrink-0 items-center justify-between border-b border-slate-100 px-5">
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-lg shadow-indigo-600/20">
              <Building2 size={22} />
            </div>

            {!collapsed && (
              <div>
                <h1 className="text-lg font-bold tracking-tight text-slate-900">
                  WorkSphere
                </h1>
                <p className="text-[10px] font-bold tracking-[0.16em] text-slate-400">
                  ADMIN WORKSPACE
                </p>
              </div>
            )}
          </div>

          <button
            onClick={onClose}
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 lg:hidden"
          >
            <X size={19} />
          </button>

          <button
            onClick={onToggleCollapse}
            className="hidden rounded-lg p-2 text-slate-400 hover:bg-slate-100 lg:block"
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            <PanelLeftClose size={19} />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-6">
          {!collapsed && (
            <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400">
              Main Menu
            </p>
          )}

          {menuItems.map(({ name, path, icon: Icon }) => (
            <NavLink
              key={path}
              to={path}
              onClick={onClose}
              title={collapsed ? name : ""}
              className={({ isActive }) =>
                `group flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold transition-all ${
                  isActive
                    ? "bg-indigo-50 text-indigo-700 shadow-sm"
                    : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
                } ${collapsed ? "lg:justify-center" : ""}`
              }
            >
              <Icon size={20} className="shrink-0" />
              {!collapsed && <span>{name}</span>}
            </NavLink>
          ))}
        </nav>

        {!collapsed && (
          <div className="border-t border-slate-100 p-4">
            <div className="rounded-2xl bg-gradient-to-br from-[#151D35] to-indigo-900 p-4 text-white">
              <p className="text-sm font-semibold">WorkSphere Admin</p>
              <p className="mt-1 text-xs leading-5 text-indigo-200">
                Manage your organization from one place.
              </p>
            </div>
          </div>
        )}
      </aside>
    </>
  );
};

export default AdminSidebar;


import { useState } from "react";
import { Bell, Menu, LogOut, UserCircle, ChevronDown } from "lucide-react";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { adminLogout } from "../../redux/slices/adminSlice";
import ConfirmModal from "./ConfirmModal";

const AdminNavbar = ({ onMenuClick }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [showLogout, setShowLogout] = useState(false);
  const [showProfile, setShowProfile] = useState(false);

  const admin = JSON.parse(sessionStorage.getItem("adminData") || "null");

  const handleLogout = () => {
    dispatch(adminLogout());
    setShowLogout(false);
    toast.success("Logged out successfully");
    navigate("/admin/login", { replace: true });
  };

  return (
    <>
      <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-slate-200 bg-white/90 px-4 backdrop-blur-xl sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <button
            onClick={onMenuClick}
            className="rounded-xl p-2.5 text-slate-600 hover:bg-slate-100 lg:hidden"
          >
            <Menu size={21} />
          </button>

          <div>
            <p className="text-sm font-bold text-slate-800">Admin Workspace</p>
            <p className="hidden text-xs text-slate-400 sm:block">
              Manage your organization
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => toast("Live notifications will be connected with Socket.IO.")}
            className="relative rounded-xl border border-slate-200 p-2.5 text-slate-500 transition hover:bg-slate-50 hover:text-indigo-600"
            title="Notifications"
          >
            <Bell size={19} />
          </button>

          <div className="relative">
            <button
              onClick={() => setShowProfile(!showProfile)}
              className="flex items-center gap-2 rounded-xl p-1.5 cursor-pointer transition hover:bg-slate-50"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-100 text-indigo-700">
                <UserCircle size={23} />
              </div>

              <div className="hidden text-left sm:block">
                <p className="max-w-40 truncate text-xs font-bold text-slate-800">
                  Administrator
                </p>
                <p className="max-w-40 truncate text-[11px] text-slate-400">
                  {admin?.email || "Admin Account"}
                </p>
              </div>

              <ChevronDown size={15} className="hidden text-slate-400 sm:block cursor-pointer" />
            </button>

            {showProfile && (
              <div className="absolute right-0 top-14 z-50 w-64 rounded-2xl border border-slate-200 bg-white p-3 shadow-xl">
                <div className="border-b border-slate-100 px-3 pb-3">
                  <p className="text-sm font-bold text-slate-800">Admin Account</p>
                  <p className="mt-1 break-all text-xs text-slate-500">
                    {admin?.email}
                  </p>
                </div>

                <button
                  onClick={() => {
                    setShowProfile(false);
                    setShowLogout(true);
                  }}
                  className="mt-2 flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm cursor-pointer font-semibold text-red-600 hover:bg-red-50"
                >
                  <LogOut size={17} />
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      <ConfirmModal
        open={showLogout}
        title="Logout from WorkSphere?"
        message="Are you sure you want to end your current admin session?"
        confirmText="Logout"
        onCancel={() => setShowLogout(false)}
        onConfirm={handleLogout}
      />
    </>
  );
};

export default AdminNavbar;

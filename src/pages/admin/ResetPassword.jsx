
import { useState } from "react";
import { useDispatch } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Eye, EyeOff, LockKeyhole, LoaderCircle, ShieldCheck } from "lucide-react";
import toast from "react-hot-toast";
import AuthLayout from "../../components/admin/AuthLayout";
import { adminApiRequest } from "../../redux/slices/adminSlice";

const ResetPassword = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const email = sessionStorage.getItem("adminResetEmail");
  const isVerified = sessionStorage.getItem("adminOtpVerified") === "true";

  const [form, setForm] = useState({
    newPassword: "",
    confirmPassword: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  if (!email || !isVerified) {
    return (
      <AuthLayout
        title="Verification required"
        subtitle="Verify your email before resetting your password."
      >
        <Link
          to="/admin/forgot-password"
          className="flex h-12 items-center justify-center rounded-xl bg-indigo-600 text-sm font-semibold text-white"
        >
          Start password recovery
        </Link>
      </AuthLayout>
    );
  }

  const validate = () => {
    const next = {};

    if (form.newPassword.length < 8) {
      next.newPassword = "Password must be at least 8 characters";
    }

    if (!form.confirmPassword) {
      next.confirmPassword = "Please confirm your password";
    } else if (form.newPassword !== form.confirmPassword) {
      next.confirmPassword = "Passwords do not match";
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);

    try {
      const result = await dispatch(
        adminApiRequest({
          url: "/admin/reset-password",
          method: "POST",
          data: {
            email,
            newPassword: form.newPassword,
            confirmPassword: form.confirmPassword,
          },
        })
      );

      if (!adminApiRequest.fulfilled.match(result)) {
        toast.error(result.payload?.message || "Password reset failed");
        return;
      }

      if (!result.payload.data?.success) {
        toast.error(result.payload.data?.message || "Password reset failed");
        return;
      }

      sessionStorage.removeItem("adminResetEmail");
      sessionStorage.removeItem("adminOtpVerified");

      toast.success("Password reset successfully. Please login.");
      navigate("/admin/login", { replace: true });
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Create new password"
      subtitle="Choose a strong password to secure your WorkSphere admin account."
    >
      <div className="mb-6 flex items-center gap-3 rounded-xl border border-emerald-100 bg-emerald-50 p-4">
        <ShieldCheck className="shrink-0 text-emerald-600" size={21} />
        <div>
          <p className="text-sm font-semibold text-emerald-800">Email verified</p>
          <p className="text-xs text-emerald-700">{email}</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="mb-2 block text-sm font-semibold text-slate-700">
            New password
          </label>
          <div className={`flex items-center rounded-xl border px-4 focus-within:border-indigo-500 focus-within:ring-4 focus-within:ring-indigo-500/10 ${errors.newPassword ? "border-red-400" : "border-slate-200"}`}>
            <LockKeyhole size={18} className="text-slate-400" />
            <input
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              placeholder="Minimum 8 characters"
              value={form.newPassword}
              onChange={(e) => {
                setForm({ ...form, newPassword: e.target.value });
                setErrors({ ...errors, newPassword: "" });
              }}
              className="h-12 w-full bg-transparent px-3 text-sm outline-none"
            />
            <button type="button" onClick={() => setShowPassword(!showPassword)} className="text-slate-400">
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
          {errors.newPassword && <p className="mt-1.5 text-xs text-red-500">{errors.newPassword}</p>}
        </div>

        <div>
          <label className="mb-2 block text-sm font-semibold text-slate-700">
            Confirm new password
          </label>
          <div className={`flex items-center rounded-xl border px-4 focus-within:border-indigo-500 focus-within:ring-4 focus-within:ring-indigo-500/10 ${errors.confirmPassword ? "border-red-400" : "border-slate-200"}`}>
            <LockKeyhole size={18} className="text-slate-400" />
            <input
              type={showConfirm ? "text" : "password"}
              autoComplete="new-password"
              placeholder="Re-enter new password"
              value={form.confirmPassword}
              onChange={(e) => {
                setForm({ ...form, confirmPassword: e.target.value });
                setErrors({ ...errors, confirmPassword: "" });
              }}
              className="h-12 w-full bg-transparent px-3 text-sm outline-none"
            />
            <button type="button" onClick={() => setShowConfirm(!showConfirm)} className="text-slate-400 cursor-pointer">
              {showConfirm ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
          {errors.confirmPassword && <p className="mt-1.5 text-xs text-red-500">{errors.confirmPassword}</p>}
        </div>

        <p className="text-xs text-slate-500">
          Your password must contain at least 8 characters.
        </p>

        <button
          type="submit"
          disabled={loading}
          className="flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-indigo-600 text-sm font-semibold text-white shadow-lg shadow-indigo-600/20 hover:bg-indigo-700 disabled:opacity-60"
        >
          {loading ? <LoaderCircle size={19} className="animate-spin" /> : "Reset password"}
        </button>
      </form>

      <Link
        to="/admin/login"
        className="mt-7 flex items-center justify-center cursor-pointer gap-2 text-sm font-semibold text-slate-500 hover:text-indigo-600"
      >
        <ArrowLeft size={16} /> Back to login
      </Link>
    </AuthLayout>
  );
};

export default ResetPassword;

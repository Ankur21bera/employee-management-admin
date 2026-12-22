
import { useEffect, useRef, useState } from "react";
import { useDispatch } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, LoaderCircle, RefreshCw, ShieldCheck } from "lucide-react";
import toast from "react-hot-toast";
import AuthLayout from "../../components/admin/AuthLayout";
import { adminApiRequest } from "../../redux/slices/adminSlice";

const VerifyOTP = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const email = sessionStorage.getItem("adminResetEmail");

  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [seconds, setSeconds] = useState(60);
  const [resendSeconds, setResendSeconds] = useState(30);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const inputRefs = useRef([]);

  useEffect(() => {
    if (!email) {
      navigate("/admin/forgot-password", { replace: true });
    }
  }, [email, navigate]);

  useEffect(() => {
    const timer = setInterval(() => {
      setSeconds((s) => Math.max(0, s - 1));
      setResendSeconds((s) => Math.max(0, s - 1));
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const handleChange = (value, index) => {
    const digit = value.replace(/\D/g, "").slice(-1);
    const updated = [...otp];
    updated[index] = digit;
    setOtp(updated);

    if (digit && index < 5) inputRefs.current[index + 1]?.focus();
  };

  const handleKeyDown = (e, index) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }

    if (e.key === "ArrowLeft" && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }

    if (e.key === "ArrowRight" && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);

    if (!pasted) return;

    const updated = Array(6).fill("");
    pasted.split("").forEach((digit, index) => {
      updated[index] = digit;
    });

    setOtp(updated);
    inputRefs.current[Math.min(pasted.length, 5)]?.focus();
  };

  const handleVerify = async (e) => {
    e.preventDefault();

    const code = otp.join("");
    if (code.length !== 6) {
      toast.error("Please enter the complete 6-digit OTP");
      return;
    }

    if (seconds <= 0) {
      toast.error("OTP expired. Please request a new OTP.");
      return;
    }

    setLoading(true);

    try {
      const result = await dispatch(
        adminApiRequest({
          url: "/admin/verify-otp",
          method: "POST",
          data: { email, otp: code },
        })
      );

      if (!adminApiRequest.fulfilled.match(result)) {
        toast.error(result.payload?.message || "Invalid OTP");
        return;
      }

      if (!result.payload.data?.success) {
        toast.error(result.payload.data?.message || "OTP verification failed");
        return;
      }

      sessionStorage.setItem("adminOtpVerified", "true");
      toast.success("OTP verified successfully");
      navigate("/admin/reset-password", { replace: true });
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (resendSeconds > 0 || resending) return;

    setResending(true);

    try {
      const result = await dispatch(
        adminApiRequest({
          url: "/admin/resend-otp",
          method: "POST",
          data: { email },
        })
      );

      if (!adminApiRequest.fulfilled.match(result)) {
        toast.error(result.payload?.message || "Unable to resend OTP");
        return;
      }

      setOtp(["", "", "", "", "", ""]);
      setSeconds(60);
      setResendSeconds(30);
      inputRefs.current[0]?.focus();
      toast.success("If your account exists, a new OTP will be sent.");
    } finally {
      setResending(false);
    }
  };

  const formatTime = (value) =>
    `00:${String(value).padStart(2, "0")}`;

  return (
    <AuthLayout
      title="Verify your email"
      subtitle="Enter the 6-digit verification code sent to your registered email address."
    >
      <div className="mb-6 rounded-xl border border-indigo-100 bg-indigo-50/70 p-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-indigo-600 shadow-sm">
            <ShieldCheck size={21} />
          </div>
          <div className="min-w-0">
            <p className="text-xs text-slate-500">Verification code sent to</p>
            <p className="truncate text-sm font-semibold text-slate-800">{email}</p>
          </div>
        </div>
      </div>

      <form onSubmit={handleVerify}>
        <label className="mb-3 block text-sm font-semibold text-slate-700">
          Enter verification code
        </label>

        <div className="flex justify-between gap-2" onPaste={handlePaste}>
          {otp.map((digit, index) => (
            <input
              key={index}
              ref={(el) => (inputRefs.current[index] = el)}
              value={digit}
              onChange={(e) => handleChange(e.target.value, index)}
              onKeyDown={(e) => handleKeyDown(e, index)}
              onPaste={handlePaste}
              inputMode="numeric"
              autoComplete={index === 0 ? "one-time-code" : "off"}
              maxLength={1}
              aria-label={`OTP digit ${index + 1}`}
              className="h-13 w-full min-w-0 rounded-xl border border-slate-200 bg-white text-center text-xl font-bold text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
            />
          ))}
        </div>

        <div className="mt-5 flex items-center justify-between text-sm">
          <span className="text-slate-500">OTP expires in</span>
          <span className={`font-bold tabular-nums ${seconds <= 10 ? "text-red-600" : "text-indigo-600"}`}>
            {formatTime(seconds)}
          </span>
        </div>

        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-indigo-600 transition-all duration-1000"
            style={{ width: `${(seconds / 60) * 100}%` }}
          />
        </div>

        <button
          type="submit"
          disabled={loading || seconds <= 0}
          className="mt-7 flex h-12 w-full items-center justify-center gap-2 rounded-xl cursor-pointer bg-indigo-600 text-sm font-semibold text-white shadow-lg shadow-indigo-600/20 hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? <LoaderCircle size={19} className="animate-spin" /> : "Verify OTP"}
        </button>
      </form>

      <div className="mt-6 text-center">
        <p className="text-sm text-slate-500">Didn't receive the code?</p>
        <button
          type="button"
          onClick={handleResend}
          disabled={resendSeconds > 0 || resending}
          className="mt-2 inline-flex items-center gap-2 text-sm cursor-pointer font-semibold text-indigo-600 hover:text-indigo-700 disabled:cursor-not-allowed disabled:text-slate-400"
        >
          {resending ? (
            <LoaderCircle size={16} className="animate-spin" />
          ) : (
            <RefreshCw size={15} />
          )}
          {resendSeconds > 0
            ? `Resend OTP in ${formatTime(resendSeconds)}`
            : "Resend OTP"}
        </button>
      </div>

      <Link
        to="/admin/forgot-password"
        className="mt-7 flex items-center cursor-pointer justify-center gap-2 text-sm font-semibold text-slate-500 hover:text-indigo-600"
      >
        <ArrowLeft size={16} /> Change email address
      </Link>
    </AuthLayout>
  );
};

export default VerifyOTP;

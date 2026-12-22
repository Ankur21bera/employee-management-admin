
import { ShieldCheck, Users, ChartNoAxesCombined } from "lucide-react";

const AuthLayout = ({ children, title, subtitle }) => {
  return (
    <div className="min-h-screen bg-slate-50 lg:grid lg:grid-cols-2">
      <section className="relative hidden min-h-screen overflow-hidden bg-[#10172A] p-12 text-white lg:flex lg:flex-col lg:justify-between xl:p-16">
        <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full bg-indigo-500/20 blur-3xl" />
        <div className="absolute -bottom-40 -left-32 h-96 w-96 rounded-full bg-blue-500/20 blur-3xl" />

        <div className="relative flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-500">
            <Users size={25} />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">WorkSphere</h1>
            <p className="text-xs text-slate-400">EMPLOYEE MANAGEMENT</p>
          </div>
        </div>

        <div className="relative max-w-xl">
          <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-indigo-200">
            <ShieldCheck size={16} />
            Secure Admin Workspace
          </div>

          <h2 className="text-4xl font-bold leading-tight xl:text-5xl">
            Manage your people.
            <span className="mt-2 block text-indigo-400">
              Empower your workplace.
            </span>
          </h2>

          <p className="mt-6 max-w-md text-base leading-7 text-slate-400">
            One central workspace to manage employees, attendance, leaves,
            tasks, payroll and company announcements.
          </p>

          <div className="mt-12 flex items-center gap-4 rounded-2xl border border-white/10 bg-white/5 p-5">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-500/20 text-indigo-300">
              <ChartNoAxesCombined size={24} />
            </div>
            <div>
              <p className="font-semibold">Your organization, in control</p>
              <p className="mt-1 text-sm text-slate-400">
                A smarter way to manage everyday operations.
              </p>
            </div>
          </div>
        </div>

        <p className="relative text-xs text-slate-500">
          © {new Date().getFullYear()} WorkSphere. All rights reserved.
        </p>
      </section>

      <section className="flex min-h-screen items-center justify-center px-5 py-10 sm:px-8">
        <div className="w-full max-w-md">
          <div className="mb-9 lg:hidden">
            <h1 className="text-2xl font-bold text-slate-900">WorkSphere</h1>
            <p className="mt-1 text-xs font-semibold tracking-widest text-slate-400">
              EMPLOYEE MANAGEMENT
            </p>
          </div>

          <div className="mb-8">
            <p className="mb-3 text-sm font-semibold text-indigo-600">
              ADMIN PORTAL
            </p>
            <h2 className="text-3xl font-bold tracking-tight text-slate-900">
              {title}
            </h2>
            <p className="mt-2 text-sm leading-6 text-slate-500">
              {subtitle}
            </p>
          </div>

          {children}

          <p className="mt-9 text-center text-xs text-slate-400">
            Protected access · WorkSphere Admin
          </p>
        </div>
      </section>
    </div>
  );
};

export default AuthLayout;

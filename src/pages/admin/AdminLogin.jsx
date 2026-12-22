import React, { useState } from 'react'
import { useDispatch } from 'react-redux'
import { Link, useNavigate } from 'react-router-dom';
import { adminApiRequest } from '../../redux/slices/adminSlice';
import toast from 'react-hot-toast';
import AuthLayout from '../../components/admin/AuthLayout';
import { ArrowRight, Eye, EyeOff, LoaderCircle, LockKeyhole, Mail } from 'lucide-react';

const AdminLogin = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const [form,setForm] = useState({email:"",password:""});
    const [showPassword,setShowPassword] = useState(false);
    const [loading,setLoading] = useState(false);
    const [errors,setErrors] = useState({});
    const validate = () => {
        const next = {};
        if(!form.email.trim()) next.email = "Email Is Required";
        else if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim()))
        next.email = "Please Enter A Valid Email Address";
       if(!form.password) next.password = "Password Is Required";
       setErrors(next);
       return Object.keys(next).length === 0; 
    }

    const handleSubmit = async(e) => {
        e.preventDefault();
        if(!validate()) return;
        setLoading(true);
        try {
            const result = await dispatch(adminApiRequest({url:"/admin/login",method:"POST",data:{email:form.email.trim().toLowerCase(),password:form.password}}));
            if(!adminApiRequest.fulfilled.match(result)){
                toast.error(result.payload?.message || "Login Failed");
                return;
            }
            if(!result.payload.data?.success || !result.payload.data?.token){
                toast.error(result.payload.data?.message || "Unable To Login");
                return;
            }
            toast.success("Welcome To Worksphere");
            navigate("/admin/dashboard",{replace:true})
        } catch (error) {
            toast.error("Something Went Wrong Please Try Again")
        } finally {
            setLoading(false)
        }
    }
  return (
   <AuthLayout title="Welcome Back" subtitle="Enter your admin credentials to access your workspace.">
    <form className='space-y-5' onSubmit={handleSubmit}>
     <div>
        <label className="mb-2 block text-sm font-semibold text-slate-700">Email Address</label>
        <div className={`flex items-center rounded-xl border bg-white px-4 transition focus-within:border-indigo-500 focus-within:ring-4 focus-within:ring-indigo-500/10 ${errors.email ? "border-red-400" : "border-slate-200"}`}>
         <Mail size={18} className='text-slate-400'/>
         <input type="email" autoComplete='username' placeholder='Please Enter Your Email Address' value={form.email} onChange={(e)=>{setForm({...form,email:e.target.value});setErrors({...errors,email:""})}} className='h-12 w-full bg-transparent px-3 text-sm text-slate-800 outline-none placeholder:text-slate-400' />
        </div>
        {errors.email && <p className='mt-1.5 text-xs text-red-500'>{errors.email}</p>}
     </div>
     <div>
        <div className='mb-2 flex items-center justify-between'>
         <label className="text-sm font-semibold text-slate-700">Password</label>
         <Link className='text-xs font-semibold text-indigo-600 hover:text-indigo-700 cursor-pointer' to="/admin/forgot-password">
          Forgot Password?
         </Link>
        </div>
        <div className={`flex items-center rounded-xl border bg-white px-4 transition focus-within:border-indigo-500 focus-within:ring-4 focus-within:ring-indigo-500/10 ${errors.password ? "border-red-400" : "border-slate-200"}`}>
          <LockKeyhole size={18} className='text-slate-400'/>
          <input type={showPassword ? "text":"password"} autoComplete='current-password' placeholder='Enter Your Password' value={form.password} onChange={(e)=>{setForm({...form,password:e.target.value});setErrors({...errors,password:""})}} className='h-12 w-full bg-transparent px-3 text-sm text-slate-800 outline-none placeholder:text-slate-400' />
          <button type='button' onClick={()=>setShowPassword(!showPassword)} className='text-slate-400 hover:text-slate-700 cursor-pointer'>
            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>
        {errors.password && <p className="mt-1.5 text-xs text-red-500">{errors.password}</p>}
     </div>
     <button className='flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 text-sm font-semibold text-white shadow-lg shadow-indigo-600/20 transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer' type='submit' disabled={loading}>
      {loading ? <LoaderCircle size={19} className="animate-spin" /> : <>Sign in to dashboard <ArrowRight size={18} /></>}
     </button>
    </form>
      <div className="mt-7 flex items-center justify-center gap-2 text-xs text-slate-400">
        <LockKeyhole size={14} />
        Your account is protected with secure authentication.
      </div>
   </AuthLayout>
  )
}

export default AdminLogin
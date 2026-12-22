import React, { useState } from 'react'
import { useDispatch } from 'react-redux'
import { Link, useNavigate } from 'react-router-dom';
import { adminApiRequest } from '../../redux/slices/adminSlice';
import toast from 'react-hot-toast';
import AuthLayout from '../../components/admin/AuthLayout';
import { ArrowLeft, LoaderCircle, Mail, Send } from 'lucide-react';

const ForgotPassword = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const [email,setEmail] = useState("");
    const [error,setError] = useState("");
    const [loading,setLoading] = useState(false);

    const handleSubmit = async(e) => {
        e.preventDefault();
        const normalizedEmail = email.trim().toLowerCase();
        if(!normalizedEmail) return setError("Email Is Required");
        if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail))
        return setError("Please Enter Valid Email Address");
        setLoading(true);
        try {
        const result = await dispatch(adminApiRequest({url: "/admin/forgot-password",method:"POST",data:{email:normalizedEmail}}));
        if(!adminApiRequest.fulfilled.match(result)){
            toast.error(result.payload?.message || "Unable To Send Otp");
            return;
        }
        sessionStorage.setItem("adminResetEmail",normalizedEmail);
        toast.success("Otp Sent To Your Email Address");
        navigate("/admin/verify-otp",{replace:true});
        } finally {
            setLoading(false);
        }
    }
  return (
    <AuthLayout title="Forgot Password" subtitle="Enter your registered admin email. We'll send you a one-time verification code.">
     <form className='space-y-5' onSubmit={handleSubmit}>
      <div>
        <label className="mb-2 block text-sm font-semibold text-slate-700">Registered Email</label>
        <div className={`flex items-center rounded-xl border bg-white px-4 focus-within:border-indigo-500 focus-within:ring-4 focus-within:ring-blue-500/10 ${error? "border-red-400":"border-slate-200"}`}>
         <Mail size={18} className='text-slate-400'/>
         <input type="email" autoComplete='email' placeholder='Enter Your Email Address' value={email} onChange={(e)=>{setEmail(e.target.value);setError("")}} className='w-full h-12 bg-transparent px-3 text-sm outline-none' />
        </div>
        {error && <p className='mt-1.5 text-xs text-red-500'>{error}</p>}
      </div>
      <button type='submit' disabled={loading} className='w-full h-12 flex items-center justify-center gap-2 rounded-xl bg-indigo-600 text-sm font-semibold text-white shadow-lg shadow-indigo-600/20 hover:bg-indigo-700 disabled:opacity-60 cursor-pointer'>
        {loading ? <LoaderCircle size={19} className="animate-spin" /> : <>Send verification code <Send size={17} /></>}
      </button>
       <Link to="/admin/login" className="flex items-center justify-center gap-2 cursor-pointer text-sm font-semibold text-slate-500 hover:text-indigo-600">
          <ArrowLeft size={16} /> Back to login
      </Link>
     </form>
    </AuthLayout>
  )
}

export default ForgotPassword
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { toast } from "react-hot-toast";
import { Eye, EyeClosed, Loader2, AlertCircle, CheckCircle2, Lock, Mail, X } from "lucide-react";
import { loginAdmin, forgetPassword } from "../../services/UserServices";
import { setUser } from "../../feature/userSlice";

function Login() {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  // Form states
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  // Forgot password modal state
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [forgotEmail, setForgotEmail] = useState("");
  const [forgotLoading, setForgotLoading] = useState(false);
  const [forgotSuccessMsg, setForgotSuccessMsg] = useState("");
  const [forgotErrorMsg, setForgotErrorMsg] = useState("");

  // Handle Admin Login submission
  const handleLogin = async (e) => {
    e.preventDefault();
    setErrorMsg("");

    if (!email.trim()) {
      setErrorMsg("Please enter your admin email.");
      return;
    }

    if (!password) {
      setErrorMsg("Please enter your password.");
      return;
    }

    try {
      setLoading(true);
      const res = await loginAdmin({
        email: email.trim(),
        password: password,
      });

      if (res?.success) {
        toast.success(res.message || "Admin login successful!");
        if (res.user) {
          dispatch(setUser(res.user));
        }
        // Redirect to admin dashboard
        navigate("/admin");
      } else {
        const message = res?.message || "Invalid admin credentials.";
        setErrorMsg(message);
        toast.error(message);
      }
    } catch (err) {
      console.error("Admin Login Error:", err);
      const msg = err?.message || "Failed to log in. Please check your credentials.";
      setErrorMsg(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  // Handle Forgot Password submission
  const handleForgotPassword = async (e) => {
    e.preventDefault();
    setForgotErrorMsg("");
    setForgotSuccessMsg("");

    if (!forgotEmail.trim()) {
      setForgotErrorMsg("Please enter your admin email address.");
      return;
    }

    try {
      setForgotLoading(true);
      const res = await forgetPassword({ email: forgotEmail.trim() });
      
      if (res?.success) {
        setForgotSuccessMsg(res.message || "Password reset instructions sent to your email!");
        toast.success("Reset link sent successfully!");
        setForgotEmail("");
      } else {
        setForgotErrorMsg(res?.message || "Could not process request. Please try again.");
      }
    } catch (err) {
      console.error("Forgot Password Error:", err);
      const msg = err?.message || "Failed to send reset link. Please check your email.";
      setForgotErrorMsg(msg);
      toast.error(msg);
    } finally {
      setForgotLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F8F7F4] px-4 sm:px-6 py-12 select-none">
      <div className="w-full max-w-md bg-white border border-[#E2DDD6] rounded-xl p-6 sm:p-8 shadow-sm">
        
        {/* Brand Header */}
        <div className="w-7 h-px bg-[#BFBAB2] mb-3"></div>

        <h1 className="text-3xl font-light tracking-[0.25em] uppercase text-[#1A1A1A]">
          CK FASHION
        </h1>

        <p className="text-[11px] font-semibold tracking-[0.12em] uppercase text-emerald-600 mt-1 mb-6 flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
          Admin Portal
        </p>

        {/* Divider */}
        <div className="h-px bg-[#E2DDD6] mb-6"></div>

        {/* Inline Error Alert */}
        {errorMsg && (
          <div className="mb-5 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs flex items-start gap-2 animate-fadeIn">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-500" />
            <span className="leading-relaxed">{errorMsg}</span>
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleLogin} className="space-y-5">
          
          {/* Email Input */}
          <div>
            <label className="block text-[11px] font-medium tracking-[0.1em] uppercase text-[#6B6560] mb-2">
              Admin Email
            </label>
            <div className="relative">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (errorMsg) setErrorMsg("");
                }}
                placeholder="admin@ckfashion.com"
                className="w-full h-[44px] pl-10 pr-4 text-sm bg-[#F8F7F4] border border-[#E2DDD6] rounded-lg outline-none focus:border-[#1A1A1A] focus:bg-white transition-all text-[#1A1A1A]"
              />
              <Mail className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#A09890]" />
            </div>
          </div>

          {/* Password Input */}
          <div>
            <label className="block text-[11px] font-medium tracking-[0.1em] uppercase text-[#6B6560] mb-2">
              Password
            </label>

            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                required
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (errorMsg) setErrorMsg("");
                }}
                placeholder="Enter admin password"
                className="w-full h-[44px] pl-10 pr-12 text-sm bg-[#F8F7F4] border border-[#E2DDD6] rounded-lg outline-none focus:border-[#1A1A1A] focus:bg-white transition-all text-[#1A1A1A]"
              />
              <Lock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#A09890]" />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="cursor-pointer absolute right-3 top-1/2 -translate-y-1/2 text-[13px] text-[#A09890] hover:text-[#1A1A1A] transition-colors p-1"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <Eye className="w-4 h-4" /> : <EyeClosed className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Forgot Password trigger */}
          <div className="flex justify-end pt-1">
            <button
              type="button"
              onClick={() => {
                setForgotEmail(email);
                setForgotErrorMsg("");
                setForgotSuccessMsg("");
                setShowForgotModal(true);
              }}
              className="cursor-pointer text-xs font-medium text-[#8A8178] hover:text-[#1A1A1A] transition-colors"
            >
              Forgot Password?
            </button>
          </div>

          {/* Sign In Button */}
          <button
            type="submit"
            disabled={loading}
            className="cursor-pointer w-full h-[44px] mt-4 bg-[#1A1A1A] text-[#F8F7F4] rounded-lg text-xs font-semibold tracking-[0.15em] uppercase hover:bg-neutral-800 active:scale-[0.99] transition-all flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed shadow-sm"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin text-[#F8F7F4]" />
                <span>Signing In...</span>
              </>
            ) : (
              <span>Sign In</span>
            )}
          </button>
        </form>

      </div>

      {/* Forgot Password Modal */}
      {showForgotModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-fadeIn">
          <div className="w-full max-w-md bg-white rounded-xl border border-[#E2DDD6] p-6 shadow-2xl relative">
            
            {/* Close Button */}
            <button
              onClick={() => setShowForgotModal(false)}
              className="cursor-pointer absolute right-4 top-4 text-[#8A8178] hover:text-[#1A1A1A] p-1 rounded-full hover:bg-[#F8F7F4] transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-lg font-medium text-[#1A1A1A] uppercase tracking-wider mb-1">
              Reset Admin Password
            </h3>
            <p className="text-xs text-[#6B6560] leading-relaxed mb-6">
              Enter your registered admin email address below. We'll send you a link to reset your password.
            </p>

            {forgotErrorMsg && (
              <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 text-red-500" />
                <span>{forgotErrorMsg}</span>
              </div>
            )}

            {forgotSuccessMsg && (
              <div className="mb-4 p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-500" />
                <span>{forgotSuccessMsg}</span>
              </div>
            )}

            <form onSubmit={handleForgotPassword} className="space-y-4">
              <div>
                <label className="block text-[11px] font-medium tracking-[0.1em] uppercase text-[#6B6560] mb-2">
                  Admin Email
                </label>
                <input
                  type="email"
                  required
                  value={forgotEmail}
                  onChange={(e) => setForgotEmail(e.target.value)}
                  placeholder="admin@ckfashion.com"
                  className="w-full h-[42px] px-4 text-sm bg-[#F8F7F4] border border-[#E2DDD6] rounded-lg outline-none focus:border-[#1A1A1A] transition-colors text-[#1A1A1A]"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowForgotModal(false)}
                  className="cursor-pointer px-4 py-2 text-xs font-medium text-[#6B6560] hover:text-[#1A1A1A] transition-colors"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={forgotLoading}
                  className="cursor-pointer px-5 py-2.5 bg-[#1A1A1A] text-[#F8F7F4] rounded-lg text-xs font-medium tracking-wider uppercase hover:bg-neutral-800 transition-colors flex items-center gap-2 disabled:opacity-50"
                >
                  {forgotLoading ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Sending...</span>
                    </>
                  ) : (
                    <span>Send Reset Link</span>
                  )}
                </button>
              </div>
            </form>

          </div>
        </div>
      )}

    </div>
  );
}

export default Login;
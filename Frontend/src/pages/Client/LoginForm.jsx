import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useDispatch } from "react-redux";
import {
  ArrowLeft,
  ShieldCheck,
  Sparkles,
  Phone,
  Lock,
  ChevronRight,
} from "lucide-react";
import { PinInput, Button } from "@mantine/core";
import { sendOTP, loginUser } from "../../services/UserServices.js";
import { setUser } from "../../feature/userSlice.js";
import { toast } from "react-hot-toast";

const RESEND_SECONDS = 30;

function LoginForm() {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [step, setStep] = useState("phone");
  const [mobile, setMobile] = useState("");
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [resendIn, setResendIn] = useState(RESEND_SECONDS);

  const mobileValid = /^[6-9]\d{9}$/.test(mobile);
  const otpComplete = otp.length === 6;

  useEffect(() => {
    let t;
    if (step === "otp" && resendIn > 0) {
      t = setTimeout(() => setResendIn((s) => s - 1), 1000);
    }
    return () => clearTimeout(t);
  }, [step, resendIn]);

  const handleSendOtp = async (e) => {
    if (e) e.preventDefault();
    if (!mobileValid || loading) return;

    try {
      setLoading(true);
      const response = await sendOTP(mobile);
      if (response && response.success !== false) {
        toast.success(response.message || "OTP sent successfully!");
        setStep("otp");
        setResendIn(RESEND_SECONDS);
      } else {
        toast.error(response?.message || "Failed to send OTP");
      }
    } catch (error) {
      console.error("Error while sending OTP ::", error);
      toast.error(
        error?.message ||
          error?.response?.data?.message ||
          "Failed to send OTP. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async (e) => {
    if (e) e.preventDefault();
    if (!otpComplete || loading) return;

    try {
      setLoading(true);
      const response = await loginUser({ phone: mobile, otp });
      if (response?.success !== false) {
        const userData = response?.user || { phone: mobile };
        dispatch(setUser(userData));
        toast.success(response?.message || "Logged in successfully!");
        navigate("/");
      } else {
        toast.error(response?.message || "Failed to verify OTP");
      }
    } catch (error) {
      console.error("Error while logging in ::", error);
      toast.error(
        error?.message ||
          error?.response?.data?.message ||
          "Failed to log in. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleResendOtp = async () => {
    if (resendIn > 0 || loading) return;
    setOtp("");
    await handleSendOtp();
  };

  const handleEditNumber = () => {
    setStep("phone");
    setOtp("");
  };

  return (
    <div className="min-h-screen w-full flex flex-col md:flex-row-reverse font-body overflow-hidden relative bg-[#FAF7F2]">
      {/* ── Animated Background Orbs ── */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute -top-32 -right-32 w-96 h-96 rounded-full bg-amber-200/20 blur-3xl animate-pulse" />
        <div
          className="absolute -bottom-48 -left-48 w-[500px] h-[500px] rounded-full bg-orange-100/30 blur-3xl"
          style={{ animation: "pulse 4s ease-in-out infinite alternate" }}
        />
        <div
          className="absolute top-1/2 left-1/3 w-64 h-64 rounded-full bg-amber-100/15 blur-2xl"
          style={{
            animation: "pulse 6s ease-in-out infinite alternate-reverse",
          }}
        />
      </div>

      {/* ── RIGHT: Image Panel ── */}
      <div className="relative w-full md:w-[52%] lg:w-[56%] h-56 sm:h-72 md:h-screen overflow-hidden bg-[#1B1917] flex-shrink-0">
        <img
          src="/images/Form-Image.png"
          alt="AUREVE Collection"
          className="absolute inset-0 w-full h-full object-cover opacity-90 transition-transform duration-[1200ms] hover:scale-105"
        />
        {/* Multi-layer gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/25 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/30 to-transparent md:hidden" />

        {/* Decorative corner accent */}
        <div className="absolute top-6 right-6 hidden md:flex items-center gap-2">
          <div className="w-8 h-[1px] bg-[#D4AF37]/60" />
          <div className="w-2 h-2 rotate-45 border border-[#D4AF37]/60" />
        </div>

        {/* Brand Overlay Content */}
        <div className="absolute bottom-0 left-0 right-0 p-8 md:p-12 text-white space-y-4">
          <div className="flex items-center gap-2.5 text-[#D4AF37] text-[11px] font-semibold tracking-[0.25em] uppercase">
            <Sparkles size={14} className="animate-pulse" />
            Exclusive Access
          </div>
          <h2 className="font-display text-2xl md:text-4xl lg:text-[42px] font-light tracking-wide text-[#FAF7F2] leading-tight">
            Elevate Your
            <br className="hidden md:block" /> Personal Style
          </h2>
          <p className="text-[13px] text-[#C8BEB0] max-w-md leading-relaxed hidden md:block">
            Sign in to explore your saved favorites, track orders, and enjoy a
            seamless luxury shopping experience.
          </p>
          {/* Decorative line */}
          <div className="flex items-center gap-3 pt-2 hidden md:flex">
            <div className="w-12 h-[1px] bg-gradient-to-r from-[#D4AF37] to-transparent" />
            <span className="text-[10px] text-[#D4AF37]/70 tracking-[0.2em] uppercase">
              Est. 2024
            </span>
          </div>
        </div>
      </div>

      {/* ── LEFT: Form Panel ── */}
      <div className="relative z-10 w-full md:w-[48%] lg:w-[44%] flex items-center justify-center px-5 sm:px-8 py-10 md:py-0">
        <div className="w-full max-w-[420px]">
          {/* Step Progress Indicator */}
          <div className="flex items-center gap-3 mb-8">
            <div
              className={`flex items-center justify-center w-8 h-8 rounded-full text-xs font-bold transition-all duration-500 ${
                step === "phone"
                  ? "bg-gradient-to-br from-neutral-900 to-neutral-700 text-white shadow-lg shadow-neutral-900/25"
                  : "bg-emerald-500 text-white shadow-lg shadow-emerald-500/25"
              }`}
            >
              {step === "otp" ? "✓" : "1"}
            </div>
            <div
              className={`flex-1 h-[2px] rounded-full transition-all duration-700 ${
                step === "otp"
                  ? "bg-gradient-to-r from-emerald-500 to-neutral-900"
                  : "bg-neutral-200"
              }`}
            />
            <div
              className={`flex items-center justify-center w-8 h-8 rounded-full text-xs font-bold transition-all duration-500 ${
                step === "otp"
                  ? "bg-gradient-to-br from-neutral-900 to-neutral-700 text-white shadow-lg shadow-neutral-900/25"
                  : "bg-neutral-200 text-neutral-400"
              }`}
            >
              2
            </div>
          </div>

          {/* Header */}
          <div className="mb-8">
            <p className="tracking-[0.3em] text-[10px] text-[#C2985B] uppercase font-semibold mb-3 flex items-center gap-2">
              <span className="w-5 h-[1px] bg-[#C2985B]" />
              {step === "phone" ? "Sign In" : "Verification"}
            </p>
            <h1 className="font-display text-[34px] sm:text-[40px] md:text-[44px] text-[#1B1917] leading-[1.1] mb-3 font-normal">
              Welcome Back
            </h1>
            <p className="text-[14px] text-[#8A8279] leading-relaxed">
              {step === "phone" ? (
                "Enter your registered mobile number to sign in to your account."
              ) : (
                <>
                  Enter the 6-digit verification code sent to{" "}
                  <span className="font-semibold text-[#1B1917]">
                    +91 {mobile}
                  </span>
                </>
              )}
            </p>
          </div>

          {/* ── STEP 1: Phone Input ── */}
          {step === "phone" && (
            <form onSubmit={handleSendOtp} className="space-y-7">
              <div>
                <label className="text-[11px] text-[#8A8279] uppercase tracking-[0.15em] block mb-2.5 font-semibold">
                  Mobile Number
                </label>
                <div className="relative group">
                  <div className="absolute left-0 top-0 bottom-0 flex items-center pl-4">
                    <Phone
                      size={16}
                      className="text-[#B4AB9C] group-focus-within:text-[#C2985B] transition-colors"
                    />
                  </div>
                  <div className="flex items-center rounded-2xl border-2 border-[#E5DDD2] bg-white/70 backdrop-blur-sm focus-within:border-[#1B1917] focus-within:bg-white focus-within:shadow-lg focus-within:shadow-neutral-900/5 transition-all duration-300">
                    <span className="text-sm font-semibold text-[#1B1917] pl-11 pr-3 py-4 border-r border-[#E5DDD2]">
                      +91
                    </span>
                    <input
                      type="tel"
                      inputMode="numeric"
                      maxLength={10}
                      value={mobile}
                      onChange={(e) =>
                        setMobile(e.target.value.replace(/\D/g, ""))
                      }
                      placeholder="Enter 10-digit number"
                      autoFocus
                      className="w-full bg-transparent outline-none py-4 px-4 text-[15px] text-[#1B1917] placeholder:text-[#C4BDB2] font-medium tracking-wide"
                    />
                    {mobileValid && (
                      <div className="pr-4">
                        <div className="w-5 h-5 rounded-full bg-emerald-500 flex items-center justify-center">
                          <span className="text-white text-[10px] font-bold">
                            ✓
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
                {mobile.length > 0 && !mobileValid && (
                  <p className="text-[11px] text-red-500 mt-2 pl-1 flex items-center gap-1">
                    <span className="inline-block w-1 h-1 rounded-full bg-red-500" />
                    Please enter a valid 10-digit Indian mobile number.
                  </p>
                )}
              </div>

              <Button
                type="submit"
                fullWidth
                size="lg"
                loading={loading}
                disabled={!mobileValid || loading}
                className="h-[56px] rounded-2xl bg-gradient-to-r from-neutral-900 via-neutral-800 to-neutral-900 text-white font-semibold tracking-[0.18em] uppercase text-[13px] shadow-xl shadow-black/15 transition-all duration-300 hover:shadow-2xl hover:shadow-black/25 hover:scale-[1.015] active:scale-[0.985] disabled:from-neutral-200 disabled:to-neutral-200 disabled:text-neutral-400 disabled:shadow-none disabled:scale-100 relative overflow-hidden group"
              >
                <span className="relative z-10 flex items-center justify-center gap-2">
                  Send OTP
                  <ChevronRight
                    size={16}
                    className="transition-transform group-hover:translate-x-0.5"
                  />
                </span>
              </Button>
            </form>
          )}

          {/* ── STEP 2: OTP Input ── */}
          {step === "otp" && (
            <form onSubmit={handleVerify} className="space-y-7">
              {/* OTP Sent Confirmation Banner */}
              <div className="flex items-center justify-between bg-gradient-to-r from-emerald-50 to-green-50 border border-emerald-200/60 px-4 py-3 rounded-2xl">
                <div className="flex items-center gap-2.5 text-emerald-700">
                  <div className="w-7 h-7 rounded-full bg-emerald-100 flex items-center justify-center flex-shrink-0">
                    <ShieldCheck size={14} />
                  </div>
                  <span className="text-xs font-medium">
                    OTP sent to +91 {mobile}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleEditNumber}
                  className="text-[11px] text-emerald-700 hover:text-emerald-900 font-semibold underline underline-offset-4 transition-colors flex items-center gap-1"
                >
                  <ArrowLeft size={11} />
                  Change
                </button>
              </div>

              {/* OTP Pin Input */}
              <div>
                <label className="text-[11px] text-[#8A8279] uppercase tracking-[0.15em] block mb-3 font-semibold flex items-center gap-2">
                  <Lock size={12} />
                  Verification Code
                </label>
                <div className="flex justify-center py-1">
                  <PinInput
                    length={6}
                    type="number"
                    value={otp}
                    onChange={setOtp}
                    size="xl"
                    autoFocus
                    oneTimeCode
                    styles={{
                      input: {
                        border: "2px solid #E5DDD2",
                        borderRadius: "14px",
                        backgroundColor: "rgba(255,255,255,0.7)",
                        backdropFilter: "blur(8px)",
                        fontSize: "1.35rem",
                        fontWeight: "700",
                        color: "#1B1917",
                        transition: "all 0.3s ease",
                        "&:focus": {
                          borderColor: "#1B1917",
                          backgroundColor: "#fff",
                          boxShadow: "0 4px 20px rgba(27, 25, 23, 0.08)",
                        },
                      },
                    }}
                  />
                </div>
              </div>

              <Button
                type="submit"
                fullWidth
                size="lg"
                loading={loading}
                disabled={!otpComplete || loading}
                className="h-[56px] rounded-2xl bg-gradient-to-r from-neutral-900 via-neutral-800 to-neutral-900 text-white font-semibold tracking-[0.18em] uppercase text-[13px] shadow-xl shadow-black/15 transition-all duration-300 hover:shadow-2xl hover:shadow-black/25 hover:scale-[1.015] active:scale-[0.985] disabled:from-neutral-200 disabled:to-neutral-200 disabled:text-neutral-400 disabled:shadow-none disabled:scale-100 relative overflow-hidden group"
              >
                <span className="relative z-10 flex items-center justify-center gap-2">
                  Verify & Log In
                  <ChevronRight
                    size={16}
                    className="transition-transform group-hover:translate-x-0.5"
                  />
                </span>
              </Button>

              {/* Resend OTP */}
              <div className="text-center">
                {resendIn > 0 ? (
                  <p className="text-sm text-[#8A8279]">
                    Resend code in{" "}
                    <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-neutral-100 text-[#1B1917] font-bold text-xs">
                      {resendIn}
                    </span>
                  </p>
                ) : (
                  <button
                    type="button"
                    onClick={handleResendOtp}
                    disabled={loading}
                    className="text-sm text-[#1B1917] font-semibold underline underline-offset-4 hover:text-black transition-colors disabled:opacity-50 flex items-center gap-1.5 mx-auto"
                  >
                    Resend verification code
                  </button>
                )}
              </div>
            </form>
          )}

          {/* Divider */}
          <div className="flex items-center gap-4 mt-10 mb-6">
            <div className="flex-1 h-[1px] bg-gradient-to-r from-transparent via-[#D9CFC1] to-transparent" />
            <span className="text-[10px] text-[#B4AB9C] uppercase tracking-[0.2em] font-medium">
              or
            </span>
            <div className="flex-1 h-[1px] bg-gradient-to-r from-transparent via-[#D9CFC1] to-transparent" />
          </div>

          {/* Footer Link */}
          <p className="text-center text-[14px] text-[#8A8279]">
            Don't have an account?{" "}
            <Link
              to="/signup"
              className="text-[#1B1917] font-semibold hover:text-[#C2985B] transition-colors relative group"
            >
              Create account
              <span className="absolute -bottom-0.5 left-0 w-full h-[1.5px] bg-[#C2985B] origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-300" />
            </Link>
          </p>

          {/* Trust Badges */}
          <div className="flex items-center justify-center gap-6 mt-10 pt-6 border-t border-[#E5DDD2]/60">
            <div className="flex items-center gap-1.5 text-[10px] text-[#B4AB9C] uppercase tracking-wider">
              <ShieldCheck size={12} className="text-[#C2985B]" />
              Secure
            </div>
            <div className="w-[3px] h-[3px] rounded-full bg-[#D9CFC1]" />
            <div className="flex items-center gap-1.5 text-[10px] text-[#B4AB9C] uppercase tracking-wider">
              <Lock size={12} className="text-[#C2985B]" />
              Encrypted
            </div>
            <div className="w-[3px] h-[3px] rounded-full bg-[#D9CFC1]" />
            <div className="flex items-center gap-1.5 text-[10px] text-[#B4AB9C] uppercase tracking-wider">
              <Sparkles size={12} className="text-[#C2985B]" />
              Premium
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default LoginForm;

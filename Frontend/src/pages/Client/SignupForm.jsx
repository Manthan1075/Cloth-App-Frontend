import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import {
  ArrowLeft,
  ChevronRight,
  Lock,
  Mail,
  Phone,
  ShieldCheck,
  Sparkles,
  UserRound,
} from "lucide-react";
import { Button, PinInput } from "@mantine/core";
import { toast } from "react-hot-toast";
import { setUser } from "../../feature/userSlice.js";
import {
  createUser,
  sendRegistrationOTP,
  verifyRegistrationOTP,
} from "../../services/UserServices.js";

const RESEND_SECONDS = 60;
const inputClassName =
  "w-full rounded-2xl border-2 border-[#E5DDD2] bg-white/70 px-4 py-4 text-[15px] font-medium text-[#1B1917] outline-none transition-all placeholder:text-[#C4BDB2] focus:border-[#1B1917] focus:bg-white focus:shadow-lg focus:shadow-neutral-900/5";

function SignupForm() {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [step, setStep] = useState("details");
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
  });
  const [otp, setOtp] = useState("");
  const [registrationToken, setRegistrationToken] = useState("");
  const [loading, setLoading] = useState(false);
  const [resendIn, setResendIn] = useState(RESEND_SECONDS);

  const mobileValid = /^[6-9]\d{9}$/.test(form.phone);
  const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim());
  const detailsValid =
    form.name.trim().length >= 2 &&
    emailValid &&
    form.password.length >= 8 &&
    mobileValid;
  const otpComplete = /^\d{6}$/.test(otp);

  useEffect(() => {
    if (step !== "otp" || resendIn <= 0) return undefined;
    const timer = setTimeout(() => setResendIn((seconds) => seconds - 1), 1000);
    return () => clearTimeout(timer);
  }, [step, resendIn]);

  const updateField = (field) => (event) => {
    const value =
      field === "phone"
        ? event.target.value.replace(/\D/g, "").slice(0, 10)
        : event.target.value;
    setForm((current) => ({ ...current, [field]: value }));
  };

  const handleSendOtp = async (event) => {
    event.preventDefault();
    if (!detailsValid || loading) return;

    try {
      setLoading(true);
      const response = await sendRegistrationOTP({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        phone: form.phone,
      });
      setRegistrationToken(response.registrationToken);
      setStep("otp");
      setResendIn(response.resendAfterSeconds || RESEND_SECONDS);
      toast.success("Verification code sent to your email.");
    } catch (error) {
      toast.error(
        error?.message ||
          "Could not send a verification code. Please try again.",
      );
      if (error?.retryAfterSeconds) setResendIn(error.retryAfterSeconds);
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async (event) => {
    event.preventDefault();
    if (!otpComplete || !registrationToken || loading) return;

    try {
      setLoading(true);
      const verification = await verifyRegistrationOTP({
        registrationToken,
        otp,
      });
      if (!verification?.success) {
        toast.error(verification?.message || "Could not verify this code.");
        return;
      }

      const registration = await createUser({
        verificationToken: registrationToken,
      });
      dispatch(setUser(registration.user));
      toast.success(
        registration.message || "Your CK - FASHION account is ready.",
      );
      navigate("/");
    } catch (error) {
      toast.error(
        error?.message || "Could not verify this code. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleResendOtp = async () => {
    if (resendIn > 0 || loading || !registrationToken) return;

    try {
      setLoading(true);
      const response = await sendRegistrationOTP({ registrationToken });
      setRegistrationToken(response.registrationToken || registrationToken);
      setOtp("");
      setResendIn(response.resendAfterSeconds || RESEND_SECONDS);
      toast.success("A new verification code has been sent.");
    } catch (error) {
      toast.error(error?.message || "Could not resend the verification code.");
      if (error?.retryAfterSeconds) setResendIn(error.retryAfterSeconds);
    } finally {
      setLoading(false);
    }
  };

  const handleEditDetails = () => {
    setRegistrationToken("");
    setOtp("");
    setStep("details");
  };

  return (
    <div className="min-h-screen w-full flex flex-col md:flex-row font-body relative bg-[#FAF7F2]">
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute -top-40 -left-40 w-[420px] h-[420px] rounded-full bg-amber-200/20 blur-3xl" />
        <div className="absolute -bottom-32 -right-32 w-96 h-96 rounded-full bg-orange-100/30 blur-3xl" />
      </div>

      <div className="relative w-full md:w-[52%] lg:w-[56%] h-56 sm:h-72 md:h-screen overflow-hidden bg-[#1B1917] flex-shrink-0">
        <img
          src="/images/Form-Image.png"
          alt="AUREVE Collection"
          className="absolute inset-0 w-full h-full object-cover opacity-90"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/25 to-transparent" />
        <div className="absolute top-6 left-6 hidden md:flex items-center gap-2">
          <div className="w-2 h-2 rotate-45 border border-[#D4AF37]/60" />
          <div className="w-8 h-[1px] bg-[#D4AF37]/60" />
        </div>
        <div className="absolute bottom-0 left-0 right-0 p-8 md:p-12 text-white space-y-4">
          <div className="flex items-center gap-2.5 text-[#D4AF37] text-[11px] font-semibold tracking-[0.25em] uppercase">
            <Sparkles size={14} />
            Luxury Redefined
          </div>
          <h2 className="font-display text-2xl md:text-4xl lg:text-[42px] font-light tracking-wide text-[#FAF7F2] leading-tight">
            Timeless Elegance
            <br className="hidden md:block" /> &amp; Modern Style
          </h2>
          <p className="text-[13px] text-[#C8BEB0] max-w-md leading-relaxed hidden md:block">
            Join the CK - FASHION community to unlock curated collections,
            exclusive drops, and personalized style recommendations.
          </p>
          <div className="hidden md:flex items-center gap-3 pt-2">
            <div className="w-12 h-[1px] bg-gradient-to-r from-[#D4AF37] to-transparent" />
            <span className="text-[10px] text-[#D4AF37]/70 tracking-[0.2em] uppercase">
              Est. 2024
            </span>
          </div>
        </div>
      </div>

      <div className="relative z-10 w-full md:w-[48%] lg:w-[44%] flex items-center justify-center px-5 sm:px-8 py-10 md:py-8">
        <div className="w-full max-w-[420px]">
          <div
            className="flex items-center gap-3 mb-8"
            aria-label={`Step ${step === "details" ? 1 : 2} of 2`}
          >
            <div
              className={`flex items-center justify-center w-8 h-8 rounded-full text-xs font-bold ${step === "details" ? "bg-neutral-900 text-white" : "bg-emerald-500 text-white"}`}
            >
              {step === "otp" ? "✓" : "1"}
            </div>
            <div
              className={`flex-1 h-[2px] rounded-full ${step === "otp" ? "bg-gradient-to-r from-emerald-500 to-neutral-900" : "bg-neutral-200"}`}
            />
            <div
              className={`flex items-center justify-center w-8 h-8 rounded-full text-xs font-bold ${step === "otp" ? "bg-neutral-900 text-white" : "bg-neutral-200 text-neutral-400"}`}
            >
              2
            </div>
          </div>

          <div className="mb-8">
            <p className="tracking-[0.3em] text-[10px] text-[#C2985B] uppercase font-semibold mb-3 flex items-center gap-2">
              <span className="w-5 h-[1px] bg-[#C2985B]" />
              {step === "details" ? "Create Account" : "Verification"}
            </p>
            <h1 className="font-display text-[34px] sm:text-[40px] md:text-[44px] text-[#1B1917] leading-[1.1] mb-3 font-normal">
              Join CK - FASHION
            </h1>
            <p className="text-[14px] text-[#8A8279] leading-relaxed">
              {step === "details" ? (
                "Create your account and discover a more considered wardrobe."
              ) : (
                <>
                  Enter the 6-digit code sent to{" "}
                  <span className="font-semibold text-[#1B1917]">
                    {form.email.trim().toLowerCase()}
                  </span>
                  .
                </>
              )}
            </p>
          </div>

          {step === "details" ? (
            <form onSubmit={handleSendOtp} className="space-y-4">
              <label className="block">
                <span className="text-[11px] text-[#8A8279] uppercase tracking-[0.15em] block mb-2 font-semibold">
                  Full Name
                </span>
                <span className="relative block">
                  <UserRound
                    size={16}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-[#B4AB9C]"
                  />
                  <input
                    type="text"
                    value={form.name}
                    onChange={updateField("name")}
                    placeholder="Your full name"
                    autoComplete="name"
                    maxLength={100}
                    required
                    className={`${inputClassName} pl-11`}
                  />
                </span>
              </label>

              <label className="block">
                <span className="text-[11px] text-[#8A8279] uppercase tracking-[0.15em] block mb-2 font-semibold">
                  Email Address
                </span>
                <span className="relative block">
                  <Mail
                    size={16}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-[#B4AB9C]"
                  />
                  <input
                    type="email"
                    value={form.email}
                    onChange={updateField("email")}
                    placeholder="you@example.com"
                    autoComplete="email"
                    required
                    className={`${inputClassName} pl-11`}
                  />
                </span>
              </label>

              <label className="block">
                <span className="text-[11px] text-[#8A8279] uppercase tracking-[0.15em] block mb-2 font-semibold">
                  Password
                </span>
                <span className="relative block">
                  <Lock
                    size={16}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-[#B4AB9C]"
                  />
                  <input
                    type="password"
                    value={form.password}
                    onChange={updateField("password")}
                    placeholder="At least 8 characters"
                    autoComplete="new-password"
                    minLength={8}
                    maxLength={128}
                    required
                    className={`${inputClassName} pl-11`}
                  />
                </span>
              </label>

              <label className="block">
                <span className="text-[11px] text-[#8A8279] uppercase tracking-[0.15em] block mb-2 font-semibold">
                  Mobile Number
                </span>
                <span className="flex items-center rounded-2xl border-2 border-[#E5DDD2] bg-white/70 transition-all focus-within:border-[#1B1917] focus-within:bg-white">
                  <span className="flex items-center gap-2 border-r border-[#E5DDD2] py-4 pl-4 pr-3 text-sm font-semibold text-[#1B1917]">
                    <Phone size={15} className="text-[#B4AB9C]" /> +91
                  </span>
                  <input
                    type="tel"
                    inputMode="numeric"
                    value={form.phone}
                    onChange={updateField("phone")}
                    placeholder="10-digit number"
                    autoComplete="tel-national"
                    maxLength={10}
                    required
                    className="w-full bg-transparent px-4 py-4 text-[15px] font-medium tracking-wide text-[#1B1917] outline-none placeholder:text-[#C4BDB2]"
                  />
                </span>
                {form.phone.length > 0 && !mobileValid && (
                  <span className="mt-2 block pl-1 text-[11px] text-red-500">
                    Enter a valid 10-digit Indian mobile number.
                  </span>
                )}
              </label>

              <Button
                type="submit"
                fullWidth
                size="lg"
                loading={loading}
                disabled={!detailsValid || loading}
                className="mt-3 h-[56px] rounded-2xl bg-gradient-to-r from-neutral-900 via-neutral-800 to-neutral-900 text-white font-semibold tracking-[0.18em] uppercase text-[13px] shadow-xl shadow-black/15 transition-all hover:shadow-2xl disabled:from-neutral-200 disabled:to-neutral-200 disabled:text-neutral-400"
              >
                <span className="flex items-center justify-center gap-2">
                  Send OTP <ChevronRight size={16} />
                </span>
              </Button>
            </form>
          ) : (
            <form onSubmit={handleVerify} className="space-y-7">
              <div className="flex items-center justify-between rounded-2xl border border-emerald-200/60 bg-gradient-to-r from-emerald-50 to-green-50 px-4 py-3">
                <div className="flex items-center gap-2.5 text-emerald-700">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-100">
                    <ShieldCheck size={14} />
                  </span>
                  <span className="text-xs font-medium">
                    Code sent to {form.email.trim().toLowerCase()}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleEditDetails}
                  className="flex items-center gap-1 text-[11px] font-semibold text-emerald-700 underline underline-offset-4"
                >
                  <ArrowLeft size={11} /> Change
                </button>
              </div>

              <div>
                <label className="mb-3 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.15em] text-[#8A8279]">
                  <Lock size={12} /> Verification Code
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
                        fontSize: "1.35rem",
                        fontWeight: "700",
                        color: "#1B1917",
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
                className="h-[56px] rounded-2xl bg-gradient-to-r from-neutral-900 via-neutral-800 to-neutral-900 text-white font-semibold tracking-[0.18em] uppercase text-[13px] shadow-xl shadow-black/15 disabled:from-neutral-200 disabled:to-neutral-200 disabled:text-neutral-400"
              >
                <span className="flex items-center justify-center gap-2">
                  Verify &amp; Continue <ChevronRight size={16} />
                </span>
              </Button>

              <div className="text-center">
                {resendIn > 0 ? (
                  <p className="text-sm text-[#8A8279]">
                    Resend code in{" "}
                    <span className="font-semibold text-[#1B1917]">
                      {resendIn}s
                    </span>
                  </p>
                ) : (
                  <button
                    type="button"
                    onClick={handleResendOtp}
                    disabled={loading}
                    className="text-sm font-semibold text-[#1B1917] underline underline-offset-4 disabled:opacity-50"
                  >
                    Resend verification code
                  </button>
                )}
              </div>
            </form>
          )}

          <div className="mt-10 mb-6 flex items-center gap-4">
            <div className="h-[1px] flex-1 bg-gradient-to-r from-transparent via-[#D9CFC1] to-transparent" />
            <span className="text-[10px] font-medium uppercase tracking-[0.2em] text-[#B4AB9C]">
              or
            </span>
            <div className="h-[1px] flex-1 bg-gradient-to-r from-transparent via-[#D9CFC1] to-transparent" />
          </div>

          <p className="text-center text-[14px] text-[#8A8279]">
            Already have an account?{" "}
            <Link
              to="/login"
              className="font-semibold text-[#1B1917] hover:text-[#C2985B]"
            >
              Log in
            </Link>
          </p>

          <div className="mt-10 flex items-center justify-center gap-6 border-t border-[#E5DDD2]/60 pt-6">
            <span className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-[#B4AB9C]">
              <ShieldCheck size={12} className="text-[#C2985B]" /> Secure
            </span>
            <span className="h-[3px] w-[3px] rounded-full bg-[#D9CFC1]" />
            <span className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-[#B4AB9C]">
              <Lock size={12} className="text-[#C2985B]" /> Encrypted
            </span>
            <span className="h-[3px] w-[3px] rounded-full bg-[#D9CFC1]" />
            <span className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-[#B4AB9C]">
              <Sparkles size={12} className="text-[#C2985B]" /> Premium
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default SignupForm;

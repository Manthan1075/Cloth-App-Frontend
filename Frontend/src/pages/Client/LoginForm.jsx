import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { ArrowLeft, ShieldCheck, Sparkles } from 'lucide-react';
import { PinInput, Button } from '@mantine/core';
import { sendOTP, loginUser } from '../../services/UserServices.js';
import { setUser } from '../../feature/userSlice.js';
import { toast } from 'react-hot-toast';

const RESEND_SECONDS = 30;

function LoginForm() {
    const navigate = useNavigate();
    const dispatch = useDispatch();

    const [step, setStep] = useState('phone');
    const [mobile, setMobile] = useState('');
    const [otp, setOtp] = useState('');
    const [loading, setLoading] = useState(false);
    const [resendIn, setResendIn] = useState(RESEND_SECONDS);

    const mobileValid = /^[6-9]\d{9}$/.test(mobile);
    const otpComplete = otp.length === 6;

    useEffect(() => {
        let t;
        if (step === 'otp' && resendIn > 0) {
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
                setStep('otp');
                setResendIn(RESEND_SECONDS);
            } else {
                toast.error(response?.message || "Failed to send OTP");
            }
        } catch (error) {
            console.error("Error while sending OTP ::", error);
            toast.error(error?.message || error?.response?.data?.message || "Failed to send OTP. Please try again.");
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
                navigate('/');
            } else {
                toast.error(response?.message || "Failed to verify OTP");
            }
        } catch (error) {
            console.error("Error while logging in ::", error);
            toast.error(error?.message || error?.response?.data?.message || "Failed to log in. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    const handleResendOtp = async () => {
        if (resendIn > 0 || loading) return;
        setOtp('');
        await handleSendOtp();
    };

    const handleEditNumber = () => {
        setStep('phone');
        setOtp('');
    };

    return (
        <div className="min-h-screen w-full bg-[#FAF7F2] flex flex-col md:flex-row-reverse font-body">

            {/* RIGHT: Image panel */}
            <div className="relative w-full md:w-[50%] lg:w-[58%] h-64 md:h-screen overflow-hidden bg-[#1B1917]">
                <img
                    src="/images/signup.png"
                    alt="CK Fashion Collection"
                    className="absolute inset-0 w-full h-full object-fill opacity-90 transition-transform duration-700 hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />

                {/* Brand Overlay Tagline on Image */}
                <div className="absolute bottom-10 left-10 right-10 hidden md:block text-white space-y-2">
                    <div className="flex items-center gap-2 text-[#D4AF37] text-xs font-semibold tracking-widest uppercase">
                        <Sparkles size={14} /> Exclusive Access
                    </div>
                    <h2 className="font-display text-3xl font-light tracking-wide text-[#FAF7F2]">
                        Elevate Your Personal Style
                    </h2>
                    <p className="text-xs text-[#D9CFC1] max-w-md leading-relaxed">
                        Sign in to explore your saved favorites, track orders, and enjoy a seamless luxury shopping experience.
                    </p>
                </div>
            </div>

            {/* LEFT: Form panel */}
            <div className="w-full md:w-[50%] lg:w-[42%] flex items-center justify-center px-6 py-12 md:py-0">
                <div className="w-full max-w-[390px]">

                    {/* Step Badge */}
                    <div className="flex items-center justify-between mb-2">
                        <p className="tracking-[0.3em] text-[10px] text-[#A9825C] uppercase font-semibold">
                            {step === 'phone' ? 'Step 1 of 2' : 'Step 2 of 2'}
                        </p>
                        {step === 'otp' && (
                            <button
                                type="button"
                                onClick={handleEditNumber}
                                className="flex items-center gap-1.5 text-xs text-[#6B655A] hover:text-[#1B1917] transition-colors underline-offset-4 hover:underline"
                            >
                                <ArrowLeft size={13} />
                                Edit number
                            </button>
                        )}
                    </div>

                    <h1 className="font-display text-[32px] md:text-[38px] text-[#1B1917] leading-tight mb-2 font-normal">
                        Welcome Back
                    </h1>

                    <p className="text-sm text-[#6B655A] mb-8 leading-relaxed">
                        {step === 'phone' ? (
                            'Enter your registered mobile number to sign in.'
                        ) : (
                            <>
                                Enter the 6-digit code sent to <span className="font-semibold text-[#1B1917]">+91 {mobile}</span>.
                            </>
                        )}
                    </p>

                    {/* STEP 1: PHONE INPUT */}
                    {step === 'phone' && (
                        <form onSubmit={handleSendOtp} className="space-y-6">
                            <div>
                                <label className="text-xs text-[#6B655A] uppercase tracking-wider block mb-2 font-medium">
                                    Mobile number
                                </label>
                                <div className="flex items-center border-b-2 border-[#D9CFC1] focus-within:border-[#1B1917] transition-colors pb-1">
                                    <span className="text-sm font-semibold text-[#1B1917] pr-[#3] pr-3 border-r border-[#D9CFC1]">
                                        +91
                                    </span>
                                    <input
                                        type="tel"
                                        inputMode="numeric"
                                        maxLength={10}
                                        value={mobile}
                                        onChange={(e) => setMobile(e.target.value.replace(/\D/g, ''))}
                                        placeholder="Enter 10-digit mobile number"
                                        autoFocus
                                        className="w-full bg-transparent outline-none py-2.5 pl-3 text-[15px] text-[#1B1917] placeholder:text-[#B4AB9C] font-medium"
                                    />
                                </div>
                                {mobile.length > 0 && !mobileValid && (
                                    <p className="text-[11px] text-red-500 mt-1.5">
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
                                className="h-14 rounded-xl bg-gradient-to-r from-neutral-900 via-neutral-800 to-neutral-900 text-white font-semibold tracking-[0.18em] uppercase shadow-xl shadow-black/20 transition-all duration-300 hover:scale-[1.02] hover:shadow-2xl active:scale-[0.98] disabled:from-neutral-300 disabled:to-neutral-300 disabled:text-neutral-500 disabled:shadow-none"
                            >
                                Send OTP
                            </Button>
                        </form>
                    )}

                    {/* STEP 2: OTP INPUT */}
                    {step === 'otp' && (
                        <form onSubmit={handleVerify} className="space-y-8">
                            <div className="flex items-center justify-between bg-[#EFECE6] px-3.5 py-2 rounded-md">
                                <div className="flex items-center gap-2 text-[#3B6D11]">
                                    <ShieldCheck size={16} />
                                    <span className="text-xs font-medium">OTP sent to +91 {mobile}</span>
                                </div>
                                <button
                                    type="button"
                                    onClick={handleEditNumber}
                                    className="text-xs text-[#6B655A] hover:text-[#1B1917] underline font-medium"
                                >
                                    Change
                                </button>
                            </div>

                            {/* MANTINE OTP PIN INPUT */}
                            <div className="flex justify-center py-2">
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
                                            borderTop: 'none',
                                            borderLeft: 'none',
                                            borderRight: 'none',
                                            borderBottom: '2px solid #D9CFC1',
                                            borderRadius: 0,
                                            backgroundColor: 'transparent',
                                            fontSize: '1.5rem',
                                            fontWeight: '600',
                                            color: '#1B1917',
                                            transition: 'border-color 0.2s ease',
                                            '&:focus': {
                                                borderBottomColor: '#1B1917',
                                            }
                                        }
                                    }}
                                />
                            </div>

                            <Button
                                type="submit"
                                fullWidth
                                size="lg"
                                loading={loading}
                                disabled={!otpComplete || loading}
                                className="h-14 rounded-xl bg-gradient-to-r from-neutral-900 via-neutral-800 to-neutral-900 text-white font-semibold tracking-[0.18em] uppercase shadow-xl shadow-black/20 transition-all duration-300 hover:scale-[1.02] hover:shadow-2xl active:scale-[0.98] disabled:from-neutral-300 disabled:to-neutral-300 disabled:text-neutral-500 disabled:shadow-none"
                            >
                                Verify & Log In
                            </Button>

                            <div className="text-center text-sm text-[#6B655A]">
                                {resendIn > 0 ? (
                                    <p>Resend code in <span className="text-[#1B1917] font-semibold">{resendIn}s</span></p>
                                ) : (
                                    <button
                                        type="button"
                                        onClick={handleResendOtp}
                                        disabled={loading}
                                        className="text-[#1B1917] font-semibold underline underline-offset-4 hover:text-black transition-colors disabled:opacity-50"
                                    >
                                        Resend code
                                    </button>
                                )}
                            </div>
                        </form>
                    )}

                    {/* Footer Link */}
                    <p className="text-center text-sm text-[#6B655A] mt-12">
                        Don't have an account?{' '}
                        <Link to="/signup" className="text-[#1B1917] font-semibold underline underline-offset-4 hover:text-black transition-colors">
                            Create account
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    );
}

export default LoginForm;

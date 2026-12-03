import { useState, useContext, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import { Eye, EyeOff, ShieldCheck, Phone, ArrowLeft, RefreshCw, KeyRound, Lock } from "lucide-react";

export default function Login() {
    const {
        login,
        verifyOTP,
        setupPhone,
        resendOTP,
        forgotPasswordOTP,
        resetPasswordOTP
    } = useContext(AuthContext);
    const navigate = useNavigate();

    // Steps: "CREDENTIALS" | "PHONE_SETUP" | "OTP_VERIFY" | "FORGOT_REQUEST" | "FORGOT_RESET"
    const [step, setStep] = useState("CREDENTIALS");

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);

    // Phone setup state
    const [phone, setPhone] = useState("");
    const [maskedPhone, setMaskedPhone] = useState("");

    // Login OTP state
    const [otp, setOtp] = useState("");
    const [countdown, setCountdown] = useState(60);
    const [canResend, setCanResend] = useState(false);

    // Forgot Password via OTP state
    const [resetIdentifier, setResetIdentifier] = useState("");
    const [resetEmail, setResetEmail] = useState("");
    const [resetOtp, setResetOtp] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmNewPassword, setConfirmNewPassword] = useState("");
    const [showNewPassword, setShowNewPassword] = useState(false);

    // Status / Messages
    const [loading, setLoading] = useState(false);
    const [errorMsg, setErrorMsg] = useState("");
    const [successMsg, setSuccessMsg] = useState("");

    // Countdown timer for OTP resend
    useEffect(() => {
        let timer;
        if ((step === "OTP_VERIFY" || step === "FORGOT_RESET") && countdown > 0) {
            timer = setInterval(() => {
                setCountdown((prev) => {
                    if (prev <= 1) {
                        setCanResend(true);
                        return 0;
                    }
                    return prev - 1;
                });
            }, 1000);
        }
        return () => clearInterval(timer);
    }, [step, countdown]);

    // ==========================================
    // STEP 1: Verify Email & Password
    // ==========================================
    const handleCredentialsSubmit = async (e) => {
        e.preventDefault();
        setErrorMsg("");
        setSuccessMsg("");

        try {
            setLoading(true);
            const res = await login(email, password);

            if (res.requirePhoneSetup) {
                setStep("PHONE_SETUP");
                setSuccessMsg("Security verification: Please link your contact mobile number to receive login OTPs.");
            } else if (res.otpRequired) {
                setMaskedPhone(res.phone || "");
                setStep("OTP_VERIFY");
                setCountdown(60);
                setCanResend(false);
                setSuccessMsg(res.message || "OTP code sent via SMS to your registered mobile.");
            } else {
                navigate("/dashboard");
            }
        } catch (error) {
            setErrorMsg(error.response?.data?.message || "Invalid email or password.");
        } finally {
            setLoading(false);
        }
    };

    // ==========================================
    // STEP 2A: Link Mobile Number for Existing Admin
    // ==========================================
    const handlePhoneSetupSubmit = async (e) => {
        e.preventDefault();
        setErrorMsg("");
        setSuccessMsg("");

        try {
            setLoading(true);
            const res = await setupPhone(email, password, phone);
            setMaskedPhone(res.phone || phone);
            setStep("OTP_VERIFY");
            setCountdown(60);
            setCanResend(false);
            setSuccessMsg("Mobile number linked! Enter the 6-digit OTP code sent via SMS.");
        } catch (error) {
            setErrorMsg(error.response?.data?.message || "Failed to link phone number. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    // ==========================================
    // STEP 2B: Verify 6-digit OTP
    // ==========================================
    const handleOTPVerifySubmit = async (e) => {
        e.preventDefault();
        setErrorMsg("");
        setSuccessMsg("");

        if (!otp || otp.trim().length < 6) {
            setErrorMsg("Please enter the complete 6-digit verification code.");
            return;
        }

        try {
            setLoading(true);
            await verifyOTP(email, otp.trim());
            navigate("/dashboard");
        } catch (error) {
            setErrorMsg(error.response?.data?.message || "Invalid or expired OTP code.");
        } finally {
            setLoading(false);
        }
    };

    // ==========================================
    // Resend Login OTP
    // ==========================================
    const handleResendOTP = async () => {
        if (!canResend || loading) return;
        setErrorMsg("");
        setSuccessMsg("");

        try {
            setLoading(true);
            const res = await resendOTP(email);
            setCountdown(60);
            setCanResend(false);
            setOtp("");
            setSuccessMsg(res.message || "A fresh OTP code has been sent via SMS.");
        } catch (error) {
            setErrorMsg(error.response?.data?.message || "Failed to resend OTP. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    // ==========================================
    // FORGOT PASSWORD STEP 1: Request Mobile OTP
    // ==========================================
    const handleForgotRequestSubmit = async (e) => {
        e.preventDefault();
        setErrorMsg("");
        setSuccessMsg("");

        if (!resetIdentifier.trim()) {
            setErrorMsg("Please enter your account email or registered mobile number.");
            return;
        }

        try {
            setLoading(true);
            const res = await forgotPasswordOTP(resetIdentifier.trim());
            setResetEmail(res.email || resetIdentifier.trim());
            setMaskedPhone(res.phone || "");
            setResetOtp("");
            setNewPassword("");
            setConfirmNewPassword("");
            setCountdown(60);
            setCanResend(false);
            setStep("FORGOT_RESET");
            setSuccessMsg(res.message || "Password reset OTP sent via SMS.");
        } catch (error) {
            setErrorMsg(error.response?.data?.message || "Failed to send password reset OTP.");
        } finally {
            setLoading(false);
        }
    };

    // ==========================================
    // Resend Forgot Password OTP
    // ==========================================
    const handleResendForgotOTP = async () => {
        if (!canResend || loading) return;
        setErrorMsg("");
        setSuccessMsg("");

        try {
            setLoading(true);
            const res = await forgotPasswordOTP(resetEmail || resetIdentifier.trim());
            setCountdown(60);
            setCanResend(false);
            setResetOtp("");
            setSuccessMsg(res.message || "A fresh password reset OTP has been sent via SMS.");
        } catch (error) {
            setErrorMsg(error.response?.data?.message || "Failed to resend reset OTP.");
        } finally {
            setLoading(false);
        }
    };

    // ==========================================
    // FORGOT PASSWORD STEP 2: Verify OTP & Set Password
    // ==========================================
    const handleForgotResetSubmit = async (e) => {
        e.preventDefault();
        setErrorMsg("");
        setSuccessMsg("");

        if (!resetOtp || resetOtp.trim().length < 6) {
            setErrorMsg("Please enter the 6-digit reset OTP sent to your mobile.");
            return;
        }
        if (newPassword.length < 8) {
            setErrorMsg("New password must be at least 8 characters.");
            return;
        }
        if (newPassword !== confirmNewPassword) {
            setErrorMsg("New password and confirmation do not match.");
            return;
        }

        try {
            setLoading(true);
            const res = await resetPasswordOTP(resetEmail || resetIdentifier.trim(), resetOtp.trim(), newPassword);
            setEmail(resetEmail || email);
            setPassword("");
            setResetOtp("");
            setNewPassword("");
            setConfirmNewPassword("");
            setStep("CREDENTIALS");
            setSuccessMsg(res.message || "Password reset successful! Please log in with your new password.");
        } catch (error) {
            setErrorMsg(error.response?.data?.message || "Failed to reset password.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div
            className="min-h-screen flex items-center justify-center bg-cover bg-center px-4"
            style={{
                backgroundImage: "url('/mosque-bg.jpg')"
            }}
        >
            <div className="bg-white/95 backdrop-blur-md p-8 rounded-2xl shadow-2xl w-full max-w-md border border-white/40">
                {/* Header Badge */}
                <div className="flex flex-col items-center mb-6 text-center">
                    <div className="w-14 h-14 bg-emerald-100 rounded-full flex items-center justify-center text-emerald-700 mb-3 shadow-inner">
                        {step === "OTP_VERIFY" ? (
                            <KeyRound size={28} />
                        ) : step === "PHONE_SETUP" ? (
                            <Phone size={28} />
                        ) : step === "FORGOT_REQUEST" || step === "FORGOT_RESET" ? (
                            <Lock size={28} />
                        ) : (
                            <ShieldCheck size={32} />
                        )}
                    </div>
                    <h2 className="text-2xl font-extrabold text-gray-900 tracking-tight">
                        {step === "OTP_VERIFY"
                            ? "Two-Factor Verification"
                            : step === "PHONE_SETUP"
                            ? "Link Mobile Contact"
                            : step === "FORGOT_REQUEST"
                            ? "Forgot Password"
                            : step === "FORGOT_RESET"
                            ? "Reset Password via OTP"
                            : "Mosque Admin Portal"}
                    </h2>
                    <p className="text-xs text-gray-500 mt-1 uppercase tracking-wider font-semibold">
                        Zaviyathul Khairiya Jumua'h Masjid
                    </p>
                </div>

                {/* Notifications */}
                {errorMsg && (
                    <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-xs font-medium">
                        ⚠️ {errorMsg}
                    </div>
                )}
                {successMsg && (
                    <div className="mb-4 p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-lg text-xs font-medium">
                        ✓ {successMsg}
                    </div>
                )}

                {/* ==================================================== */}
                {/* STEP 1: Email & Password                             */}
                {/* ==================================================== */}
                {step === "CREDENTIALS" && (
                    <form onSubmit={handleCredentialsSubmit} className="space-y-4">
                        <div>
                            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wide mb-1">
                                Administrator Email
                            </label>
                            <input
                                type="email"
                                placeholder="admin@zkjm.lk"
                                className="w-full p-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                                autoFocus
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wide mb-1">
                                Password
                            </label>
                            <div className="relative">
                                <input
                                    type={showPassword ? "text" : "password"}
                                    placeholder="Enter your password"
                                    className="w-full p-2.5 border border-gray-300 rounded-lg text-sm pr-10 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-3 top-2.5 text-gray-400 hover:text-gray-600 cursor-pointer"
                                    tabIndex={-1}
                                >
                                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                </button>
                            </div>
                        </div>

                        <div className="flex justify-end">
                            <button
                                type="button"
                                onClick={() => {
                                    setResetIdentifier(email);
                                    setErrorMsg("");
                                    setSuccessMsg("");
                                    setStep("FORGOT_REQUEST");
                                }}
                                className="text-xs font-semibold text-emerald-700 hover:underline cursor-pointer"
                            >
                                Forgot Password? Reset via Mobile OTP
                            </button>
                        </div>

                        <div className="pt-1">
                            <button
                                type="submit"
                                disabled={loading}
                                className={`w-full py-2.5 rounded-lg text-white font-semibold text-sm transition shadow-md flex items-center justify-center gap-2 ${
                                    loading
                                        ? "bg-gray-400 cursor-not-allowed"
                                        : "bg-emerald-600 hover:bg-emerald-700"
                                }`}
                            >
                                {loading ? "Authenticating..." : "Continue to 2FA OTP →"}
                            </button>
                        </div>
                    </form>
                )}

                {/* ==================================================== */}
                {/* STEP 2A: First-Time Phone Setup                      */}
                {/* ==================================================== */}
                {step === "PHONE_SETUP" && (
                    <form onSubmit={handlePhoneSetupSubmit} className="space-y-4">
                        <div className="bg-amber-50 border border-amber-200 p-3 rounded-lg text-xs text-amber-900 leading-relaxed">
                            <strong>Security Requirement:</strong> Your account does not have a registered mobile phone number.
                            Enter your Sri Lankan contact number to receive your one-time SMS verification code.
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wide mb-1">
                                Sri Lankan Mobile Number
                            </label>
                            <input
                                type="tel"
                                placeholder="0771234567 or 94771234567"
                                className="w-full p-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none font-mono tracking-wider"
                                value={phone}
                                onChange={(e) => setPhone(e.target.value)}
                                required
                                autoFocus
                            />
                            <p className="text-[11px] text-gray-500 mt-1">
                                An SMS with your 6-digit login OTP will be sent to this number.
                            </p>
                        </div>

                        <div className="flex items-center gap-2 pt-2">
                            <button
                                type="button"
                                onClick={() => {
                                    setStep("CREDENTIALS");
                                    setErrorMsg("");
                                }}
                                className="px-3 py-2.5 border border-gray-300 rounded-lg text-xs font-semibold text-gray-600 hover:bg-gray-100 flex items-center gap-1"
                            >
                                <ArrowLeft size={14} /> Back
                            </button>
                            <button
                                type="submit"
                                disabled={loading}
                                className={`flex-1 py-2.5 rounded-lg text-white font-semibold text-sm transition shadow-md ${
                                    loading
                                        ? "bg-gray-400 cursor-not-allowed"
                                        : "bg-emerald-600 hover:bg-emerald-700"
                                }`}
                            >
                                {loading ? "Registering & Sending..." : "Register & Send OTP"}
                            </button>
                        </div>
                    </form>
                )}

                {/* ==================================================== */}
                {/* STEP 2B: 6-Digit OTP Verification                   */}
                {/* ==================================================== */}
                {step === "OTP_VERIFY" && (
                    <form onSubmit={handleOTPVerifySubmit} className="space-y-4">
                        <div className="text-center text-xs text-gray-600">
                            Enter the 6-digit verification code sent to:
                            <div className="font-bold text-gray-900 text-sm mt-0.5 font-mono">
                                {maskedPhone || "your mobile phone"}
                            </div>
                        </div>

                        <div>
                            <input
                                type="text"
                                maxLength={6}
                                placeholder="• • • • • •"
                                className="w-full text-center tracking-[12px] text-2xl font-bold py-2.5 border-2 border-emerald-500 rounded-lg focus:outline-none bg-emerald-50/40 text-gray-900 font-mono"
                                value={otp}
                                onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                                required
                                autoFocus
                            />
                        </div>

                        <div className="flex items-center justify-between text-xs text-gray-500 pt-1">
                            <span>Valid for 10 minutes</span>
                            {canResend ? (
                                <button
                                    type="button"
                                    onClick={handleResendOTP}
                                    disabled={loading}
                                    className="text-emerald-700 font-bold hover:underline flex items-center gap-1 cursor-pointer"
                                >
                                    <RefreshCw size={12} /> Resend OTP
                                </button>
                            ) : (
                                <span className="font-medium text-gray-400">
                                    Resend in {countdown}s
                                </span>
                            )}
                        </div>

                        <div className="flex items-center gap-2 pt-2">
                            <button
                                type="button"
                                onClick={() => {
                                    setStep("CREDENTIALS");
                                    setOtp("");
                                    setErrorMsg("");
                                    setSuccessMsg("");
                                }}
                                className="px-3 py-2.5 border border-gray-300 rounded-lg text-xs font-semibold text-gray-600 hover:bg-gray-100 flex items-center gap-1"
                            >
                                <ArrowLeft size={14} /> Back
                            </button>
                            <button
                                type="submit"
                                disabled={loading || otp.length < 6}
                                className={`flex-1 py-2.5 rounded-lg text-white font-semibold text-sm transition shadow-md ${
                                    loading || otp.length < 6
                                        ? "bg-gray-400 cursor-not-allowed"
                                        : "bg-emerald-600 hover:bg-emerald-700 cursor-pointer"
                                }`}
                            >
                                {loading ? "Verifying..." : "Verify & Login"}
                            </button>
                        </div>
                    </form>
                )}

                {/* ==================================================== */}
                {/* FORGOT PASSWORD STEP 1: Request Mobile OTP           */}
                {/* ==================================================== */}
                {step === "FORGOT_REQUEST" && (
                    <form onSubmit={handleForgotRequestSubmit} className="space-y-4">
                        <p className="text-xs text-gray-600 leading-relaxed">
                            Enter your account email address or registered mobile number. We will send a 6-digit password reset OTP to your registered mobile via SMS.
                        </p>

                        <div>
                            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wide mb-1">
                                Email or Registered Mobile Number
                            </label>
                            <input
                                type="text"
                                placeholder="e.g. admin@zkjm.lk or 0771234567"
                                className="w-full p-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                                value={resetIdentifier}
                                onChange={(e) => setResetIdentifier(e.target.value)}
                                required
                                autoFocus
                            />
                        </div>

                        <div className="flex items-center gap-2 pt-2">
                            <button
                                type="button"
                                onClick={() => {
                                    setStep("CREDENTIALS");
                                    setErrorMsg("");
                                    setSuccessMsg("");
                                }}
                                className="px-3 py-2.5 border border-gray-300 rounded-lg text-xs font-semibold text-gray-600 hover:bg-gray-100 flex items-center gap-1"
                            >
                                <ArrowLeft size={14} /> Back
                            </button>
                            <button
                                type="submit"
                                disabled={loading}
                                className={`flex-1 py-2.5 rounded-lg text-white font-semibold text-sm transition shadow-md ${
                                    loading
                                        ? "bg-gray-400 cursor-not-allowed"
                                        : "bg-emerald-600 hover:bg-emerald-700"
                                }`}
                            >
                                {loading ? "Sending OTP..." : "Send Reset OTP"}
                            </button>
                        </div>
                    </form>
                )}

                {/* ==================================================== */}
                {/* FORGOT PASSWORD STEP 2: Verify OTP & Set Password    */}
                {/* ==================================================== */}
                {step === "FORGOT_RESET" && (
                    <form onSubmit={handleForgotResetSubmit} className="space-y-4">
                        <div className="text-center text-xs text-gray-600">
                            Enter the 6-digit OTP sent to:
                            <div className="font-bold text-gray-900 text-sm mt-0.5 font-mono">
                                {maskedPhone || "your registered mobile"}
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wide mb-1">
                                6-Digit Reset OTP
                            </label>
                            <input
                                type="text"
                                maxLength={6}
                                placeholder="• • • • • •"
                                className="w-full text-center tracking-[12px] text-2xl font-bold py-2.5 border-2 border-emerald-500 rounded-lg focus:outline-none bg-emerald-50/40 text-gray-900 font-mono"
                                value={resetOtp}
                                onChange={(e) => setResetOtp(e.target.value.replace(/\D/g, ""))}
                                required
                                autoFocus
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wide mb-1">
                                New Password
                            </label>
                            <div className="relative">
                                <input
                                    type={showNewPassword ? "text" : "password"}
                                    placeholder="Minimum 8 characters"
                                    className="w-full p-2.5 border border-gray-300 rounded-lg text-sm pr-10 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                                    value={newPassword}
                                    onChange={(e) => setNewPassword(e.target.value)}
                                    minLength={8}
                                    required
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowNewPassword(!showNewPassword)}
                                    className="absolute right-3 top-2.5 text-gray-400 hover:text-gray-600 cursor-pointer"
                                    tabIndex={-1}
                                >
                                    {showNewPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                </button>
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wide mb-1">
                                Confirm New Password
                            </label>
                            <input
                                type={showNewPassword ? "text" : "password"}
                                placeholder="Re-enter new password"
                                className="w-full p-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                                value={confirmNewPassword}
                                onChange={(e) => setConfirmNewPassword(e.target.value)}
                                minLength={8}
                                required
                            />
                        </div>

                        <div className="flex items-center justify-between text-xs text-gray-500 pt-1">
                            <span>Valid for 10 minutes</span>
                            {canResend ? (
                                <button
                                    type="button"
                                    onClick={handleResendForgotOTP}
                                    disabled={loading}
                                    className="text-emerald-700 font-bold hover:underline flex items-center gap-1 cursor-pointer"
                                >
                                    <RefreshCw size={12} /> Resend OTP
                                </button>
                            ) : (
                                <span className="font-medium text-gray-400">
                                    Resend in {countdown}s
                                </span>
                            )}
                        </div>

                        <div className="flex items-center gap-2 pt-2">
                            <button
                                type="button"
                                onClick={() => {
                                    setStep("FORGOT_REQUEST");
                                    setErrorMsg("");
                                    setSuccessMsg("");
                                }}
                                className="px-3 py-2.5 border border-gray-300 rounded-lg text-xs font-semibold text-gray-600 hover:bg-gray-100 flex items-center gap-1"
                            >
                                <ArrowLeft size={14} /> Back
                            </button>
                            <button
                                type="submit"
                                disabled={loading || resetOtp.length < 6}
                                className={`flex-1 py-2.5 rounded-lg text-white font-semibold text-sm transition shadow-md ${
                                    loading || resetOtp.length < 6
                                        ? "bg-gray-400 cursor-not-allowed"
                                        : "bg-emerald-600 hover:bg-emerald-700 cursor-pointer"
                                }`}
                            >
                                {loading ? "Resetting..." : "Reset Password"}
                            </button>
                        </div>
                    </form>
                )}
            </div>
        </div>
    );
}

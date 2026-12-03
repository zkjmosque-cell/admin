import { useState, useEffect, useContext } from "react";
import { AuthContext } from "../context/AuthContext";
import { User, Lock, Phone, Mail, ShieldCheck, KeyRound, Eye, EyeOff, RefreshCw } from "lucide-react";

const ROLE_LABELS = {
    ultrasuperadmin: "Ultra Super Admin",
    superadmin: "Super Admin",
    admin: "Admin",
    cashier: "Cashier"
};

const ROLE_BADGE_STYLES = {
    ultrasuperadmin: "bg-amber-100 text-amber-800 border-amber-300",
    superadmin: "bg-purple-100 text-purple-800 border-purple-300",
    admin: "bg-blue-100 text-blue-800 border-blue-300",
    cashier: "bg-emerald-100 text-emerald-800 border-emerald-300"
};

export default function Profile() {
    const { user, getProfile, changePassword, forgotPasswordOTP, resetPasswordOTP } = useContext(AuthContext);

    const [profile, setProfile] = useState(null);
    const [loadingProfile, setLoadingProfile] = useState(true);

    // Edit password via current password
    const [currentPassword, setCurrentPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [showCurrent, setShowCurrent] = useState(false);
    const [showNew, setShowNew] = useState(false);
    const [savingPassword, setSavingPassword] = useState(false);
    const [passwordMsg, setPasswordMsg] = useState({ type: "", text: "" });

    // Reset password via Mobile OTP
    const [otpSent, setOtpSent] = useState(false);
    const [maskedPhone, setMaskedPhone] = useState("");
    const [otpCode, setOtpCode] = useState("");
    const [otpNewPassword, setOtpNewPassword] = useState("");
    const [otpConfirmPassword, setOtpConfirmPassword] = useState("");
    const [showOtpNew, setShowOtpNew] = useState(false);
    const [sendingOtp, setSendingOtp] = useState(false);
    const [resettingOtp, setResettingOtp] = useState(false);
    const [otpMsg, setOtpMsg] = useState({ type: "", text: "" });
    const [countdown, setCountdown] = useState(0);

    useEffect(() => {
        const load = async () => {
            try {
                setLoadingProfile(true);
                const data = await getProfile();
                setProfile(data);
            } catch (err) {
                console.error("Profile fetch error:", err);
            } finally {
                setLoadingProfile(false);
            }
        };
        load();
    }, [getProfile]);

    useEffect(() => {
        if (countdown <= 0) return;
        const timer = setInterval(() => {
            setCountdown((prev) => (prev <= 1 ? 0 : prev - 1));
        }, 1000);
        return () => clearInterval(timer);
    }, [countdown]);

    const handleChangePassword = async (e) => {
        e.preventDefault();
        setPasswordMsg({ type: "", text: "" });

        if (newPassword.length < 8) {
            setPasswordMsg({ type: "error", text: "New password must be at least 8 characters." });
            return;
        }
        if (newPassword !== confirmPassword) {
            setPasswordMsg({ type: "error", text: "New password and confirmation do not match." });
            return;
        }

        try {
            setSavingPassword(true);
            const res = await changePassword(currentPassword, newPassword);
            setPasswordMsg({ type: "success", text: res.message || "Password updated successfully." });
            setCurrentPassword("");
            setNewPassword("");
            setConfirmPassword("");
        } catch (err) {
            setPasswordMsg({
                type: "error",
                text: err.response?.data?.message || "Failed to update password."
            });
        } finally {
            setSavingPassword(false);
        }
    };

    const handleSendResetOtp = async () => {
        setOtpMsg({ type: "", text: "" });
        const identifier = profile?.email || user?.email;
        if (!identifier) {
            setOtpMsg({ type: "error", text: "Account email not found." });
            return;
        }

        try {
            setSendingOtp(true);
            const res = await forgotPasswordOTP(identifier);
            setOtpSent(true);
            setMaskedPhone(res.phone || "");
            setCountdown(60);
            setOtpMsg({ type: "success", text: res.message || "OTP sent to your registered mobile number." });
        } catch (err) {
            setOtpMsg({
                type: "error",
                text: err.response?.data?.message || "Failed to send OTP."
            });
        } finally {
            setSendingOtp(false);
        }
    };

    const handleOtpPasswordReset = async (e) => {
        e.preventDefault();
        setOtpMsg({ type: "", text: "" });

        if (!otpCode || otpCode.trim().length < 6) {
            setOtpMsg({ type: "error", text: "Please enter the 6-digit OTP code." });
            return;
        }
        if (otpNewPassword.length < 8) {
            setOtpMsg({ type: "error", text: "New password must be at least 8 characters." });
            return;
        }
        if (otpNewPassword !== otpConfirmPassword) {
            setOtpMsg({ type: "error", text: "Passwords do not match." });
            return;
        }

        try {
            setResettingOtp(true);
            const res = await resetPasswordOTP(profile?.email || user?.email, otpCode.trim(), otpNewPassword);
            setOtpMsg({ type: "success", text: res.message || "Password reset successfully." });
            setOtpSent(false);
            setOtpCode("");
            setOtpNewPassword("");
            setOtpConfirmPassword("");
            setCountdown(0);
        } catch (err) {
            setOtpMsg({
                type: "error",
                text: err.response?.data?.message || "Failed to reset password."
            });
        } finally {
            setResettingOtp(false);
        }
    };

    const displayUser = profile || user || {};
    const roleKey = displayUser.role || "admin";

    return (
        <div className="min-h-screen bg-gray-50 p-4 md:p-8 flex justify-center">
            <div className="w-full max-w-3xl space-y-6">

                {/* PROFILE SUMMARY CARD */}
                <div className="bg-white rounded-2xl shadow-lg p-6 md:p-8 border border-gray-100">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-gray-100 pb-5 mb-5">
                        <div className="flex items-center gap-4">
                            <div className="w-14 h-14 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                                <User size={28} />
                            </div>
                            <div>
                                <h1 className="text-2xl font-bold text-gray-900">
                                    {loadingProfile ? "Loading Profile..." : displayUser.name || "User Profile"}
                                </h1>
                                <p className="text-xs text-gray-500">
                                    Zaviyathul Khairiya Jumua'h Masjid — Account Settings
                                </p>
                            </div>
                        </div>

                        <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase border self-start sm:self-center ${ROLE_BADGE_STYLES[roleKey] || "bg-gray-100 text-gray-700 border-gray-200"}`}>
                            {ROLE_LABELS[roleKey] || roleKey}
                        </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                        <div className="bg-gray-50 rounded-xl p-4 border border-gray-100 flex items-center gap-3">
                            <Mail className="text-emerald-600 shrink-0" size={18} />
                            <div className="min-w-0">
                                <p className="text-[11px] uppercase font-bold text-gray-400">Email / Username</p>
                                <p className="font-mono font-semibold text-gray-800 truncate">{displayUser.email || "-"}</p>
                            </div>
                        </div>

                        <div className="bg-gray-50 rounded-xl p-4 border border-gray-100 flex items-center gap-3">
                            <Phone className="text-emerald-600 shrink-0" size={18} />
                            <div>
                                <p className="text-[11px] uppercase font-bold text-gray-400">2FA Mobile Number</p>
                                <p className="font-mono font-semibold text-gray-800">
                                    {displayUser.phone ? `+${displayUser.phone}` : "Not Linked"}
                                </p>
                            </div>
                        </div>

                        <div className="bg-gray-50 rounded-xl p-4 border border-gray-100 flex items-center gap-3">
                            <ShieldCheck className="text-emerald-600 shrink-0" size={18} />
                            <div>
                                <p className="text-[11px] uppercase font-bold text-gray-400">Account Status</p>
                                <p className={`font-bold ${displayUser.isSuspended ? "text-red-600" : "text-emerald-700"}`}>
                                    {displayUser.isSuspended ? "Suspended" : "Active"}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* EDIT PASSWORD CARD */}
                <div className="bg-white rounded-2xl shadow-lg p-6 md:p-8 border border-gray-100">
                    <div className="flex items-center gap-2 mb-1">
                        <Lock className="text-emerald-600" size={20} />
                        <h2 className="text-xl font-bold text-gray-900">Change Password</h2>
                    </div>
                    <p className="text-xs text-gray-500 mb-5">
                        Update your password using your current password.
                    </p>

                    {passwordMsg.text && (
                        <div className={`mb-4 p-3 rounded-lg text-xs font-medium border ${
                            passwordMsg.type === "success"
                                ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                                : "bg-red-50 border-red-200 text-red-700"
                        }`}>
                            {passwordMsg.text}
                        </div>
                    )}

                    <form onSubmit={handleChangePassword} className="space-y-4">
                        <div>
                            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wide mb-1">
                                Current Password
                            </label>
                            <div className="relative">
                                <input
                                    type={showCurrent ? "text" : "password"}
                                    placeholder="Enter current password"
                                    className="w-full p-3 border rounded-lg pr-10 text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                                    value={currentPassword}
                                    onChange={(e) => setCurrentPassword(e.target.value)}
                                    required
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowCurrent(!showCurrent)}
                                    className="absolute right-3 top-3 text-gray-400 hover:text-gray-600"
                                    tabIndex={-1}
                                >
                                    {showCurrent ? <EyeOff size={18} /> : <Eye size={18} />}
                                </button>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wide mb-1">
                                    New Password
                                </label>
                                <div className="relative">
                                    <input
                                        type={showNew ? "text" : "password"}
                                        placeholder="Minimum 8 characters"
                                        className="w-full p-3 border rounded-lg pr-10 text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                                        value={newPassword}
                                        onChange={(e) => setNewPassword(e.target.value)}
                                        minLength={8}
                                        required
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowNew(!showNew)}
                                        className="absolute right-3 top-3 text-gray-400 hover:text-gray-600"
                                        tabIndex={-1}
                                    >
                                        {showNew ? <EyeOff size={18} /> : <Eye size={18} />}
                                    </button>
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wide mb-1">
                                    Confirm New Password
                                </label>
                                <input
                                    type={showNew ? "text" : "password"}
                                    placeholder="Re-enter new password"
                                    className="w-full p-3 border rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                                    value={confirmPassword}
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                    minLength={8}
                                    required
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={savingPassword}
                            className={`w-full py-3 rounded-lg font-semibold text-white text-sm transition shadow ${
                                savingPassword
                                    ? "bg-gray-400 cursor-not-allowed"
                                    : "bg-emerald-600 hover:bg-emerald-700"
                            }`}
                        >
                            {savingPassword ? "Updating Password..." : "Update Password"}
                        </button>
                    </form>
                </div>

                {/* PASSWORD RESET VIA MOBILE OTP CARD */}
                <div className="bg-white rounded-2xl shadow-lg p-6 md:p-8 border border-gray-100">
                    <div className="flex items-center gap-2 mb-1">
                        <KeyRound className="text-blue-600" size={20} />
                        <h2 className="text-xl font-bold text-gray-900">Reset Password via Mobile OTP</h2>
                    </div>
                    <p className="text-xs text-gray-500 mb-5">
                        Send a 6-digit verification OTP to your registered mobile number to set a new password.
                    </p>

                    {otpMsg.text && (
                        <div className={`mb-4 p-3 rounded-lg text-xs font-medium border ${
                            otpMsg.type === "success"
                                ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                                : "bg-red-50 border-red-200 text-red-700"
                        }`}>
                            {otpMsg.text}
                        </div>
                    )}

                    {!otpSent ? (
                        <button
                            type="button"
                            onClick={handleSendResetOtp}
                            disabled={sendingOtp || !displayUser.phone}
                            className={`w-full py-3 rounded-lg font-semibold text-white text-sm transition shadow ${
                                sendingOtp || !displayUser.phone
                                    ? "bg-gray-400 cursor-not-allowed"
                                    : "bg-blue-600 hover:bg-blue-700"
                            }`}
                        >
                            {!displayUser.phone
                                ? "Link a mobile number first to use OTP reset"
                                : sendingOtp
                                ? "Sending OTP..."
                                : "Send Reset OTP to Mobile"}
                        </button>
                    ) : (
                        <form onSubmit={handleOtpPasswordReset} className="space-y-4">
                            <p className="text-xs text-gray-600">
                                Enter the 6-digit OTP sent to <span className="font-mono font-bold">{maskedPhone}</span>:
                            </p>

                            <input
                                type="text"
                                maxLength={6}
                                placeholder="• • • • • •"
                                className="w-full text-center tracking-[10px] text-xl font-bold py-2.5 border-2 border-blue-500 rounded-lg focus:outline-none bg-blue-50/40 font-mono"
                                value={otpCode}
                                onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ""))}
                                required
                            />

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div className="relative">
                                    <input
                                        type={showOtpNew ? "text" : "password"}
                                        placeholder="New password (min 8 chars)"
                                        className="w-full p-3 border rounded-lg pr-10 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                        value={otpNewPassword}
                                        onChange={(e) => setOtpNewPassword(e.target.value)}
                                        minLength={8}
                                        required
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowOtpNew(!showOtpNew)}
                                        className="absolute right-3 top-3 text-gray-400 hover:text-gray-600"
                                        tabIndex={-1}
                                    >
                                        {showOtpNew ? <EyeOff size={18} /> : <Eye size={18} />}
                                    </button>
                                </div>

                                <input
                                    type={showOtpNew ? "text" : "password"}
                                    placeholder="Confirm new password"
                                    className="w-full p-3 border rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                    value={otpConfirmPassword}
                                    onChange={(e) => setOtpConfirmPassword(e.target.value)}
                                    minLength={8}
                                    required
                                />
                            </div>

                            <div className="flex items-center justify-between text-xs text-gray-500">
                                <span>OTP valid for 10 minutes</span>
                                {countdown > 0 ? (
                                    <span>Resend in {countdown}s</span>
                                ) : (
                                    <button
                                        type="button"
                                        onClick={handleSendResetOtp}
                                        disabled={sendingOtp}
                                        className="text-blue-600 font-bold hover:underline flex items-center gap-1"
                                    >
                                        <RefreshCw size={12} /> Resend OTP
                                    </button>
                                )}
                            </div>

                            <button
                                type="submit"
                                disabled={resettingOtp}
                                className={`w-full py-3 rounded-lg font-semibold text-white text-sm transition shadow ${
                                    resettingOtp
                                        ? "bg-gray-400 cursor-not-allowed"
                                        : "bg-blue-600 hover:bg-blue-700"
                                }`}
                            >
                                {resettingOtp ? "Resetting Password..." : "Verify OTP & Reset Password"}
                            </button>
                        </form>
                    )}
                </div>

            </div>
        </div>
    );
}

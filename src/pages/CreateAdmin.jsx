import { useState, useEffect, useContext } from "react";
import api from "../services/api";
import { AuthContext } from "../context/AuthContext";
import {
    Eye,
    EyeOff,
    ShieldCheck,
    Phone,
    Edit2,
    Check,
    X,
    Ban,
    CheckCircle2
} from "lucide-react";

const ROLE_LABELS = {
    ultrasuperadmin: "Ultra Super Admin",
    superadmin: "Super Admin",
    admin: "Admin",
    cashier: "Cashier"
};

const ROLE_COLORS = {
    ultrasuperadmin: "bg-amber-100 text-amber-800",
    superadmin: "bg-purple-100 text-purple-700",
    admin: "bg-blue-100 text-blue-700",
    cashier: "bg-emerald-100 text-emerald-700"
};

export default function CreateAdmin() {
    const { user } = useContext(AuthContext);
    const isUltra = user?.role === "ultrasuperadmin";

    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [phone, setPhone] = useState("");
    const [role, setRole] = useState("cashier");
    const [showPassword, setShowPassword] = useState(false);

    const [creatingAdmin, setCreatingAdmin] = useState(false);

    const [admins, setAdmins] = useState([]);
    const [loadingAdmins, setLoadingAdmins] = useState(false);
    const [editingAdminId, setEditingAdminId] = useState(null);
    const [editingPhone, setEditingPhone] = useState("");
    const [updatingPhone, setUpdatingPhone] = useState(false);
    const [togglingStatusId, setTogglingStatusId] = useState(null);

    const [customMessage, setCustomMessage] = useState("");
    const [sendingSMS, setSendingSMS] = useState(false);
    const [smsResult, setSmsResult] = useState(null);

    // Fetch existing users
    const fetchAdmins = async () => {
        try {
            setLoadingAdmins(true);
            const res = await api.get("/auth/admins");
            setAdmins(res.data || []);
        } catch (err) {
            console.error("Failed to fetch users:", err);
        } finally {
            setLoadingAdmins(false);
        }
    };

    useEffect(() => {
        fetchAdmins();
    }, []);

    // ===============================
    // CREATE USER
    // ===============================
    const submitHandler = async (e) => {
        e.preventDefault();

        if (creatingAdmin) return;

        try {
            setCreatingAdmin(true);

            const res = await api.post("/auth/create-admin", {
                name,
                email,
                password,
                phone,
                role
            });

            alert(res.data?.message || "User created successfully with registered contact number");

            setName("");
            setEmail("");
            setPassword("");
            setPhone("");
            setRole("cashier");
            fetchAdmins();
        } catch (error) {
            alert(error.response?.data?.message || "Error creating user");
        } finally {
            setCreatingAdmin(false);
        }
    };

    // ===============================
    // UPDATE USER PHONE NUMBER
    // ===============================
    const saveAdminPhone = async (adminId) => {
        if (!editingPhone.trim()) {
            alert("Please enter a phone number");
            return;
        }

        try {
            setUpdatingPhone(true);
            await api.put(`/auth/admin/${adminId}/phone`, {
                phone: editingPhone.trim()
            });
            alert("User phone number updated successfully");
            setEditingAdminId(null);
            setEditingPhone("");
            fetchAdmins();
        } catch (err) {
            alert(err.response?.data?.message || "Failed to update phone number");
        } finally {
            setUpdatingPhone(false);
        }
    };

    // ===============================
    // SUSPEND / RESUME USER (ULTRA SUPER ADMIN)
    // ===============================
    const handleToggleSuspend = async (adm) => {
        if (!isUltra) return;
        const action = adm.isSuspended ? "resume" : "suspend";
        if (!window.confirm(`Are you sure you want to ${action} ${adm.name} (${adm.email})?`)) {
            return;
        }

        try {
            setTogglingStatusId(adm._id);
            const res = await api.patch(`/auth/admin/${adm._id}/${action}`);
            alert(res.data?.message || `User ${action}d successfully`);
            fetchAdmins();
        } catch (err) {
            alert(err.response?.data?.message || `Failed to ${action} user`);
        } finally {
            setTogglingStatusId(null);
        }
    };

    // ===============================
    // SEND CUSTOM SMS
    // ===============================
    const sendCustomSMS = async () => {
        if (sendingSMS) return;

        if (!customMessage.trim()) {
            alert("Please enter a message");
            return;
        }

        if (!window.confirm("Send this SMS to ALL families?")) {
            return;
        }

        try {
            setSendingSMS(true);
            setSmsResult(null);

            const res = await api.post("/sms/send-custom", {
                message: customMessage.trim()
            });

            setSmsResult(res.data);
            setCustomMessage("");
        } catch (error) {
            alert(error.response?.data?.message || "SMS sending failed");
        } finally {
            setSendingSMS(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 p-4 md:p-8 flex justify-center">
            <div className="w-full max-w-4xl space-y-8">

                {/* ===============================
                   CREATE USER
                =============================== */}
                <div className="bg-white shadow-lg rounded-2xl p-6 md:p-8 border border-gray-100">
                    <div className="flex items-center justify-center gap-2 mb-2">
                        <ShieldCheck className="text-blue-600" size={28} />
                        <h2 className="text-2xl font-bold text-center text-gray-900">
                            Create System User
                        </h2>
                    </div>
                    <p className="text-xs text-center text-gray-500 mb-6">
                        {isUltra
                            ? "Ultra Super Admin access: create Super Admins, Admins, Cashiers, or Ultra Super Admins with 2FA OTP verification."
                            : "Create Cashier or Admin user credentials and link mobile number for mandatory 2FA OTP verification."}
                    </p>

                    <form onSubmit={submitHandler} className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wide mb-1">
                                    Full Name
                                </label>
                                <input
                                    type="text"
                                    placeholder="e.g. Abdul Rahman"
                                    className="w-full p-3 border rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wide mb-1">
                                    User Role
                                </label>
                                <select
                                    className="w-full p-3 border rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none bg-white"
                                    value={role}
                                    onChange={(e) => setRole(e.target.value)}
                                    required
                                >
                                    <option value="cashier">Cashier</option>
                                    <option value="admin">Admin</option>
                                    {isUltra && <option value="superadmin">Super Admin</option>}
                                    {isUltra && <option value="ultrasuperadmin">Ultra Super Admin</option>}
                                </select>
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wide mb-1">
                                Email Address (Login)
                            </label>
                            <input
                                type="email"
                                placeholder="e.g. user@zkjm.lk"
                                className="w-full p-3 border rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wide mb-1">
                                Contact Mobile Number (For Login & Password Reset OTP SMS)
                            </label>
                            <div className="relative">
                                <span className="absolute left-3 top-3 text-gray-400">
                                    <Phone size={18} />
                                </span>
                                <input
                                    type="tel"
                                    placeholder="0771234567 or 94771234567"
                                    className="w-full p-3 pl-10 border rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none font-mono"
                                    value={phone}
                                    onChange={(e) => setPhone(e.target.value)}
                                    required
                                />
                            </div>
                            <p className="text-[11px] text-gray-500 mt-1">
                                Sri Lankan mobile number where 2FA login & password reset OTP SMS codes will be delivered.
                            </p>
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wide mb-1">
                                Password
                            </label>
                            <div className="relative">
                                <input
                                    type={showPassword ? "text" : "password"}
                                    placeholder="Minimum 8 characters"
                                    className="w-full p-3 border rounded-lg pr-10 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                    minLength={8}
                                />

                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-3 top-3 text-gray-500 hover:text-gray-700 cursor-pointer"
                                    tabIndex={-1}
                                >
                                    {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                                </button>
                            </div>
                        </div>

                        <button
                            disabled={creatingAdmin}
                            className={`w-full py-3 rounded-lg font-semibold text-white transition shadow ${
                                creatingAdmin
                                    ? "bg-gray-400 cursor-not-allowed"
                                    : "bg-blue-600 hover:bg-blue-700 cursor-pointer"
                            }`}
                        >
                            {creatingAdmin ? "Creating User..." : `Create ${ROLE_LABELS[role] || "User"} Account`}
                        </button>
                    </form>
                </div>

                {/* ===============================
                   EXISTING USERS, ROLES & STATUS
                =============================== */}
                <div className="bg-white shadow-lg rounded-2xl p-6 md:p-8 border border-gray-100">
                    <div className="flex items-center justify-between mb-4">
                        <div>
                            <h3 className="text-xl font-bold text-gray-900">
                                System Users, 2FA Numbers & Status
                            </h3>
                            <p className="text-xs text-gray-500">
                                {isUltra
                                    ? "Manage user 2FA phone numbers and suspend or resume user access."
                                    : "Contact numbers linked to user accounts for 2FA OTP verification."}
                            </p>
                        </div>
                        <button
                            type="button"
                            onClick={fetchAdmins}
                            className="text-xs text-blue-600 hover:underline font-semibold"
                        >
                            Refresh List
                        </button>
                    </div>

                    {loadingAdmins ? (
                        <div className="text-center py-6 text-gray-500 text-sm">Loading users...</div>
                    ) : admins.length === 0 ? (
                        <div className="text-center py-6 text-gray-500 text-sm">No users found.</div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm border-collapse">
                                <thead>
                                    <tr className="border-b bg-gray-50 text-gray-600 uppercase text-[11px] font-bold">
                                        <th className="py-2.5 px-3">Name</th>
                                        <th className="py-2.5 px-3">Email</th>
                                        <th className="py-2.5 px-3">Role</th>
                                        <th className="py-2.5 px-3">Status</th>
                                        <th className="py-2.5 px-3">2FA Mobile</th>
                                        <th className="py-2.5 px-3 text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {admins.map((adm) => {
                                        const isSelf = user?.email && adm.email?.toLowerCase() === user.email.toLowerCase();
                                        const canEditPhone = isUltra || (adm.role !== "ultrasuperadmin" && adm.role !== "superadmin");

                                        return (
                                            <tr key={adm._id} className="border-b hover:bg-gray-50/60">
                                                <td className="py-2.5 px-3 font-semibold text-gray-800">
                                                    {adm.name}
                                                </td>
                                                <td className="py-2.5 px-3 text-gray-600 font-mono text-xs">
                                                    {adm.email}
                                                </td>
                                                <td className="py-2.5 px-3">
                                                    <span className={`px-2 py-0.5 rounded text-[11px] font-bold uppercase whitespace-nowrap ${
                                                        ROLE_COLORS[adm.role] || "bg-gray-100 text-gray-700"
                                                    }`}>
                                                        {ROLE_LABELS[adm.role] || adm.role}
                                                    </span>
                                                </td>
                                                <td className="py-2.5 px-3">
                                                    {adm.isSuspended ? (
                                                        <span className="px-2 py-0.5 rounded text-[11px] font-bold uppercase bg-red-100 text-red-700">
                                                            Suspended
                                                        </span>
                                                    ) : (
                                                        <span className="px-2 py-0.5 rounded text-[11px] font-bold uppercase bg-emerald-100 text-emerald-700">
                                                            Active
                                                        </span>
                                                    )}
                                                </td>
                                                <td className="py-2.5 px-3">
                                                    {editingAdminId === adm._id ? (
                                                        <input
                                                            type="tel"
                                                            value={editingPhone}
                                                            onChange={(e) => setEditingPhone(e.target.value)}
                                                            placeholder="0771234567"
                                                            className="p-1 border rounded text-xs font-mono w-32 focus:ring-1 focus:ring-blue-500"
                                                            autoFocus
                                                        />
                                                    ) : adm.phone ? (
                                                        <span className="font-mono text-xs text-emerald-700 font-semibold bg-emerald-50 px-2 py-0.5 rounded">
                                                            +{adm.phone}
                                                        </span>
                                                    ) : (
                                                        <span className="text-xs text-amber-600 italic bg-amber-50 px-2 py-0.5 rounded">
                                                            ⚠️ Not Linked
                                                        </span>
                                                    )}
                                                </td>
                                                <td className="py-2.5 px-3 text-right">
                                                    <div className="flex items-center justify-end gap-2">
                                                        {editingAdminId === adm._id ? (
                                                            <>
                                                                <button
                                                                    disabled={updatingPhone}
                                                                    onClick={() => saveAdminPhone(adm._id)}
                                                                    className="p-1 bg-green-600 hover:bg-green-700 text-white rounded text-xs"
                                                                    title="Save"
                                                                >
                                                                    <Check size={14} />
                                                                </button>
                                                                <button
                                                                    onClick={() => {
                                                                        setEditingAdminId(null);
                                                                        setEditingPhone("");
                                                                    }}
                                                                    className="p-1 bg-gray-300 hover:bg-gray-400 text-gray-700 rounded text-xs"
                                                                    title="Cancel"
                                                                >
                                                                    <X size={14} />
                                                                </button>
                                                            </>
                                                        ) : (
                                                            <>
                                                                {canEditPhone && (
                                                                    <button
                                                                        onClick={() => {
                                                                            setEditingAdminId(adm._id);
                                                                            setEditingPhone(adm.phone ? "0" + adm.phone.replace(/^94/, "") : "");
                                                                        }}
                                                                        className="text-xs text-blue-600 hover:text-blue-800 font-semibold inline-flex items-center gap-1"
                                                                    >
                                                                        <Edit2 size={12} /> {adm.phone ? "Phone" : "Link"}
                                                                    </button>
                                                                )}

                                                                {isUltra && !isSelf && (
                                                                    <button
                                                                        disabled={togglingStatusId === adm._id}
                                                                        onClick={() => handleToggleSuspend(adm)}
                                                                        className={`text-xs font-semibold inline-flex items-center gap-1 px-2 py-1 rounded ${
                                                                            adm.isSuspended
                                                                                ? "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                                                                                : "bg-red-50 text-red-700 hover:bg-red-100"
                                                                        }`}
                                                                    >
                                                                        {adm.isSuspended ? (
                                                                            <>
                                                                                <CheckCircle2 size={12} /> Resume
                                                                            </>
                                                                        ) : (
                                                                            <>
                                                                                <Ban size={12} /> Suspend
                                                                            </>
                                                                        )}
                                                                    </button>
                                                                )}
                                                            </>
                                                        )}
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>

                {/* ===============================
                   CUSTOM SMS
                =============================== */}
                <div className="bg-white shadow-lg rounded-2xl p-6 md:p-8 border border-gray-100">
                    <h3 className="text-xl font-bold mb-1 text-gray-900">
                        Send Custom SMS Broadcast
                    </h3>
                    <p className="text-xs text-gray-500 mb-4">
                        Broadcast important announcements directly to all registered family contact numbers
                    </p>

                    <textarea
                        value={customMessage}
                        onChange={(e) => setCustomMessage(e.target.value)}
                        placeholder="Type your announcement here..."
                        className="w-full p-3 border rounded-lg h-28 resize-none text-sm focus:ring-2 focus:ring-green-500 focus:outline-none"
                    />

                    <p className="text-xs text-gray-500 text-right mt-1">
                        {customMessage.length}/160 characters (1 SMS credit per 160 characters)
                    </p>

                    <button
                        disabled={sendingSMS}
                        onClick={sendCustomSMS}
                        className={`mt-3 w-full py-2.5 rounded-lg font-semibold text-white transition shadow ${
                            sendingSMS
                                ? "bg-gray-400 cursor-not-allowed"
                                : "bg-emerald-600 hover:bg-emerald-700 cursor-pointer"
                        }`}
                    >
                        {sendingSMS ? "Sending SMS Broadcast..." : "Broadcast Message to All Families"}
                    </button>

                    {smsResult && (
                        <div className="mt-4 p-4 bg-gray-50 border border-gray-200 rounded-lg text-sm">
                            <p className="font-semibold text-emerald-800">
                                ✓ SMS Broadcast Completed
                            </p>
                            <p className="text-xs text-gray-600 mt-1">Total Numbers: {smsResult.totalNumbers}</p>
                            <p className="text-xs text-emerald-600 font-medium">
                                Successfully Sent: {smsResult.sent}
                            </p>
                            <p className="text-xs text-red-600 font-medium">
                                Failed: {smsResult.failed}
                            </p>
                        </div>
                    )}
                </div>

            </div>
        </div>
    );
}

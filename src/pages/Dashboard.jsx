import { useNavigate } from "react-router-dom";
import { useEffect, useState, useContext } from "react";
import { AuthContext } from "../context/AuthContext";
import EidEffect from "../components/EidEffect";

export default function Dashboard() {
    const navigate = useNavigate();
    const { user } = useContext(AuthContext);
    const [dateTime, setDateTime] = useState(new Date());

    useEffect(() => {
        const timer = setInterval(() => setDateTime(new Date()), 1000);
        return () => clearInterval(timer);
    }, []);

    const hijriDate = new Intl.DateTimeFormat(
        "en-TN-u-ca-islamic",
        { day: "numeric", month: "long", year: "numeric" }
    ).format(dateTime);

    const isSuperAdmin = ["ultrasuperadmin", "superadmin"].includes(user?.role);

    return (
        <div className="min-h-screen bg-[#0f172a] flex flex-col items-center py-12 px-4 font-sans">

            {/* Header */}
            <div className="text-center mb-10">
                {/*<EidEffect />*/}
                <h1 className="text-4xl md:text-6xl font-black text-emerald-300">
                    Zaviyathul Khairiya Jumua'h Masjid
                </h1>
                <p className="text-emerald-400 text-lg mt-2">
                    Mattakkuliya, Colombo 15
                </p>

                <div className="mt-6 text-white">
                    <p className="text-xl font-semibold">
                        Welcome, {user?.name}
                    </p>
                    <p className="text-slate-400">
                        Role: {user?.role}
                    </p>
                </div>
            </div>

            {/* Time Section */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full max-w-3xl mb-14">

                <div className="bg-white/10 backdrop-blur-xl rounded-3xl p-8 text-center text-white shadow-lg">
                    <p className="text-xs uppercase tracking-widest text-emerald-400 mb-2">
                        Current Time
                    </p>
                    <p className="text-4xl font-bold">
                        {dateTime.toLocaleTimeString()}
                    </p>
                    <p className="text-slate-400 mt-2">
                        {dateTime.toLocaleDateString()}
                    </p>
                </div>

                <div className="bg-emerald-600/20 backdrop-blur-xl rounded-3xl p-8 text-center text-white shadow-lg">
                    <p className="text-xs uppercase tracking-widest text-amber-400 mb-2">
                        Islamic Date
                    </p>
                    <p className="text-2xl font-bold">
                        🌙 {hijriDate}
                    </p>
                </div>

            </div>

            {/* Navigation Section */}

            {isSuperAdmin ? (
                // Superadmin Layout (4 buttons)
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 w-full max-w-5xl">

                    <ModernNavButton
                        title="Add Family"
                        onClick={() => navigate("/add-family")}
                    />

                    <ModernNavButton
                        title="View Families"
                        onClick={() => navigate("/view-family")}
                    />

                    <ModernNavButton
                        title="Payments"
                        onClick={() => navigate("/payments")}
                    />

                    <ModernNavButton
                        title="Monthly Report"
                        onClick={() => navigate("/monthly-report")}
                    />

                </div>
            ) : (
                // Admin Layout (Centered 2 buttons)
                <div className="flex justify-center gap-6 flex-wrap w-full max-w-4xl">


                    <ModernNavButton
                        title="Add Family"
                        onClick={() => navigate("/add-family")}
                    />

                    <ModernNavButton
                        title="Payments"
                        onClick={() => navigate("/payments")}
                    />

                    <ModernNavButton
                        title="Monthly Report"
                        onClick={() => navigate("/monthly-report")}
                    />

                </div>
            )}

            <div className="mt-8 flex flex-wrap justify-center gap-4">
                <button
                    onClick={() => navigate("/profile")}
                    className="bg-white/10 hover:bg-white/20 text-emerald-200 border border-emerald-500/40 px-6 py-3 rounded-2xl font-semibold text-sm transition"
                >
                    My Profile & Change Password
                </button>
                {isSuperAdmin && (
                    <button
                        onClick={() => navigate("/create-admin")}
                        className="bg-white/10 hover:bg-white/20 text-amber-200 border border-amber-500/40 px-6 py-3 rounded-2xl font-semibold text-sm transition"
                    >
                        Manage System Users
                    </button>
                )}
            </div>

        </div>
    );
}

function ModernNavButton({ title, onClick }) {
    return (
        <button
            onClick={onClick}
            className="bg-gradient-to-br from-emerald-500 to-emerald-700 hover:scale-105 hover:shadow-2xl transition-all duration-300 text-white p-8 rounded-3xl shadow-xl font-bold text-lg min-w-[200px]"
        >
            {title}
        </button>
    );
}
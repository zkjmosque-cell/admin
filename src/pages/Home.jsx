import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";

export default function Home() {
    const navigate = useNavigate();
    const [dateTime, setDateTime] = useState(new Date());

    useEffect(() => {
        const timer = setInterval(() => setDateTime(new Date()), 1000);
        return () => clearInterval(timer);
    }, []);

    const hijriDate = new Intl.DateTimeFormat(
        "en-TN-u-ca-islamic",
        { day: "numeric", month: "long", year: "numeric" }
    ).format(dateTime);

    return (
        <div className="min-h-screen bg-[#0f172a] flex flex-col items-center py-12 px-4 relative overflow-hidden font-sans">

            {/* Header */}
            <div className="text-center mb-12">
                <h1 className="text-4xl md:text-6xl font-black text-emerald-300">
                    Zaviyathul Khairiya Jumua'h Masjid
                </h1>
                <p className="text-emerald-400 text-lg mt-2">
                    Mattakkuliya, Colombo 15
                </p>
            </div>

            {/* Time Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full max-w-3xl mb-12">

                <div className="bg-white/10 backdrop-blur-xl rounded-3xl p-8 text-center text-white">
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

                <div className="bg-emerald-600/20 backdrop-blur-xl rounded-3xl p-8 text-center text-white">
                    <p className="text-xs uppercase tracking-widest text-amber-400 mb-2">
                        Islamic Date
                    </p>
                    <p className="text-2xl font-bold">
                        🌙 {hijriDate}
                    </p>
                </div>

            </div>

            {/* Navigation Buttons */}
            <div className="w-full max-w-4xl grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">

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

        </div>
    );
}

function ModernNavButton({ title, onClick }) {
    return (
        <button
            onClick={onClick}
            className="bg-gradient-to-br from-emerald-500 to-emerald-700 hover:scale-105 transition-all text-white p-8 rounded-3xl shadow-xl font-bold text-lg"
        >
            {title}
        </button>
    );
}
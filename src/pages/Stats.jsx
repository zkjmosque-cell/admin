import { useEffect, useState } from "react";
import API from "../services/api";
import {
    PieChart,
    Pie,
    Cell,
    Tooltip,
    Legend,
    ResponsiveContainer
} from "recharts";
import Loader from "../components/Loader";

/* ===========================
   Generate Unique Colors
=========================== */
const generateColors = (count) => {
    const colors = [];
    for (let i = 0; i < count; i++) {
        const hue = Math.floor((360 / count) * i);
        colors.push(`hsl(${hue}, 70%, 50%)`);
    }
    return colors;
};

/* ===========================
   Donut Card Component
=========================== */
function DonutCard({ title, data = [] }) {

    const [isMobile, setIsMobile] = useState(false);

    useEffect(() => {
        const checkMobile = () => {
            setIsMobile(window.innerWidth < 640);
        };

        checkMobile();
        window.addEventListener("resize", checkMobile);

        return () => window.removeEventListener("resize", checkMobile);
    }, []);

    const total = data.reduce((sum, item) => sum + item.count, 0);

    const formattedData = data.map(item => ({
        name: item._id || "N/A",
        value: item.count
    }));

    const chartColors = generateColors(formattedData.length);

    return (
        <div className="bg-white p-4 sm:p-6 rounded-2xl shadow-lg space-y-4">

            <h2 className="text-lg font-semibold text-center">
                {title}
            </h2>

            <div className="h-[320px] sm:h-[420px]">
                <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                        <Pie
                            data={formattedData}
                            cx="50%"
                            cy="50%"
                            innerRadius={isMobile ? 40 : 50}
                            outerRadius={isMobile ? 90 : 120}
                            dataKey="value"
                            labelLine={!isMobile}
                            label={isMobile ? false : ({ value, cx, cy, midAngle, outerRadius }) => {

                                const RADIAN = Math.PI / 180;
                                const radius = outerRadius + 25;

                                const x = cx + radius * Math.cos(-midAngle * RADIAN);
                                const y = cy + radius * Math.sin(-midAngle * RADIAN);

                                const percent = (value / total) * 100;

                                const displayValue =
                                    percent < 1
                                        ? percent.toFixed(1) + "%"
                                        : percent.toFixed(0) + "%";

                                return (
                                    <text
                                        x={x}
                                        y={y}
                                        fill="#333"
                                        textAnchor={x > cx ? "start" : "end"}
                                        dominantBaseline="central"
                                        fontSize={12}
                                        fontWeight="600"
                                    >
                                        {displayValue}
                                    </text>
                                );
                            }}
                        >
                            {formattedData.map((entry, index) => (
                                <Cell key={index} fill={chartColors[index]} />
                            ))}
                        </Pie>

                        <Tooltip />

                        <Legend
                            verticalAlign="bottom"
                            align="center"
                            layout="horizontal"
                            wrapperStyle={{
                                fontSize: 12,
                                marginTop: 20
                            }}
                        />
                    </PieChart>
                </ResponsiveContainer>
            </div>

            {/* List Section */}
            <div className="space-y-1 pt-2">

                {formattedData.map((item, index) => {

                    const percent = ((item.value / total) * 100).toFixed(1);

                    return (
                        <div
                            key={index}
                            className="flex justify-between text-sm py-2 px-2 rounded-lg hover:bg-gray-200 transition duration-200"
                        >
                            <span>{item.name}</span>

                            <span className="font-semibold">
                                {item.value}
                                <span className="text-gray-500 ml-1 sm:hidden">
                                    ({percent}%)
                                </span>
                            </span>
                        </div>
                    );
                })}

                <div className="flex justify-between font-bold pt-2">
                    <span>Total</span>
                    <span>{total}</span>
                </div>

            </div>

        </div>
    );
}

/* ===========================
   Main Stats Page
=========================== */
export default function Stats() {

    const [stats, setStats] = useState(null);

    const handlePrint = () => {
        window.print();
    };

    useEffect(() => {
        const fetchStats = async () => {
            const res = await API.get("/families/stats/full");
            setStats(res.data);
        };
        fetchStats();
    }, []);

    if (!stats) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <Loader />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-100 p-6 space-y-8">

            {/* PRINT STYLES */}
            <style>
                {`
                @media print {

                    body * {
                        visibility: hidden;
                    }

                    .print-area, .print-area * {
                        visibility: visible;
                    }

                    .print-area {
                        position: absolute;
                        left: 0;
                        top: 0;
                        width: 100%;
                    }

                    .no-print {
                        display: none !important;
                    }

                    .shadow-lg {
                        box-shadow: none !important;
                    }

                    .bg-gray-100 {
                        background: white !important;
                    }
                }
                `}
            </style>

            <div className="print-area space-y-8">

                <h1 className="text-3xl font-bold text-center">
                    Complete Population Statistics
                </h1>

                <div className="bg-gradient-to-r from-emerald-300 via-emerald-400 to-teal-400 p-6 rounded-2xl  shadow text-center">


                    <div className="text-lg">Total People</div>
                    <div className="text-3xl font-bold">
                        {stats.totalPeople}
                    </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">

                    <DonutCard title="Age Categories (Demographics)" data={stats.ageCategories || []} />
                    <DonutCard title="Gender" data={stats.gender} />
                    <DonutCard title="Occupation" data={stats.occupation} />
                    <DonutCard title="Education Level" data={stats.education} />
                    <DonutCard title="Marital Status" data={stats.marital} />
                    <DonutCard title="Disability" data={stats.disability} />

                </div>

            </div>

            {/* Print Button */}
            <div className="flex justify-end no-print">
                <button
                    onClick={handlePrint}
                    className="bg-green-600 text-white px-4 py-2 rounded-lg shadow hover:bg-green-700"
                >
                    Print
                </button>
            </div>

        </div>
    );
}
import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    Tooltip,
    CartesianGrid,
    ResponsiveContainer
} from "recharts";

export default function WeeklyPaymentChart({ payments = [] }) {

    const monthlyTotals = {};

    payments.forEach(p => {

        // use actual paid date
        const date = new Date(p.paidDate);

        if (isNaN(date)) return;

        const year = date.getFullYear();
        const month = date.getMonth() + 1;

        const key = `${year}-${month.toString().padStart(2,"0")}`;

        if (!monthlyTotals[key]) {
            monthlyTotals[key] = 0;
        }

        monthlyTotals[key] += Number(p.amount || 0);

    });

    const chartData = Object.keys(monthlyTotals)
        .sort()
        .map(key => ({
            month: key,
            amount: monthlyTotals[key]
        }));

    return (

        <div className="bg-white p-6 rounded-xl shadow-lg">

            <h2 className="text-lg font-semibold mb-4">
                Payment Analysis (Based on Paid Date)
            </h2>

            <div style={{ width: "100%", height: 350 }}>

                <ResponsiveContainer>

                    <LineChart data={chartData}>

                        <CartesianGrid strokeDasharray="3 3" />

                        <XAxis dataKey="month" />

                        <YAxis />

                        <Tooltip />

                        <Line
                            type="monotone"
                            dataKey="amount"
                            stroke="#16a34a"
                            strokeWidth={3}
                        />

                    </LineChart>

                </ResponsiveContainer>

            </div>

        </div>

    );

}
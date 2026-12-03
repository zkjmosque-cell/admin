import { useEffect, useState } from "react";
import API from "../services/api";

export default function OtherPaymentsReport() {

    const currentYear = new Date().getFullYear();

    const [payments, setPayments] = useState([]);
    const [selectedType, setSelectedType] = useState(null);

    const [month, setMonth] = useState(new Date().getMonth() + 1);
    const [year, setYear] = useState(currentYear);

    const [editingId, setEditingId] = useState(null);
    const [editAmount, setEditAmount] = useState("");

    useEffect(() => {
        loadPayments();
    }, []);

    // ===============================
    // LOAD PAYMENTS
    // ===============================
    const loadPayments = async () => {

        try {

            const res = await API.get("/custom-payments");

            setPayments(res.data);

        } catch {

            console.log("Failed loading payments");

        }

    };

    // ===============================
    // FILTER MONTH + YEAR
    // ===============================
    const monthFiltered = payments.filter(p => {

        const d = new Date(p.date);

        return (
            d.getMonth() + 1 === month &&
            d.getFullYear() === year
        );

    });

    const paymentTypes = [...new Set(
        monthFiltered.map(p => p.type || p.description)
    )];

    const filtered = monthFiltered
        .filter(p => (p.type || p.description) === selectedType)
        .sort((a, b) => {

            const numA = parseInt(String(a.familyId).replace(/\D/g, "")) || 0;
            const numB = parseInt(String(b.familyId).replace(/\D/g, "")) || 0;

            return numA - numB;

        });

    const total = filtered.reduce((sum, p) => sum + Number(p.amount), 0);

    // ===============================
    // EDIT PAYMENT
    // ===============================
    const startEdit = (payment) => {

        setEditingId(payment._id);
        setEditAmount(payment.amount);

    };

    // ===============================
    // UPDATE PAYMENT
    // ===============================
    const updatePayment = async (id) => {

        try {

            await API.put(`/custom-payments/${id}`, {
                amount: editAmount
            });

            setEditingId(null);

            loadPayments();

        } catch {

            alert("Update failed");

        }

    };

    // ===============================
    // DELETE PAYMENT
    // ===============================
    const deletePayment = async (id) => {

        if (!window.confirm("Delete this payment?")) return;

        try {

            await API.delete(`/custom-payments/${id}`);

            loadPayments();

        } catch {

            alert("Delete failed");

        }

    };

    // ===============================
    // PRINT REPORT
    // ===============================
    const printReport = () => {

        if (!selectedType) {
            alert("Select payment type");
            return;
        }

        const isNashaTicket = selectedType === "NASHA TICKET";

        const win = window.open(
            "",
            "PRINT",
            isNashaTicket
                ? "height=500,width=300"
                : "height=700,width=900"
        );

        win.document.write(`
<html>
<head>
<title>Other Payments Report</title>

<style>

@page{
    size: ${
            isNashaTicket
                ? "80mm 297mm"
                : "A4 portrait"
        };
    margin:0;
}

html,body{
    margin:0;
    padding:0;
    font-family:Arial, sans-serif;
}

.receipt-container{
    width:${isNashaTicket ? "78mm" : "100%"};
    padding:${isNashaTicket ? "4mm" : "15px"};
    box-sizing:border-box;
    font-size:${isNashaTicket ? "11px" : "14px"};
    display:block;
    float:left;
}

table{
    width:100%;
    border-collapse:collapse;
}

th,td{
    border:1px solid black;
    padding:${isNashaTicket ? "3px" : "6px"};
    text-align:center;
}

th{
    background:#f2f2f2;
}

h2,h3,h4{
    margin:0;
    line-height:1.2;
}

</style>
</head>

<body>
<div class="receipt-container">

<h2 style="text-align:center;">
    Zaviyathul Khairiya Jumua'h Masjid
</h2>

<h4 style="text-align:center;">
    22, Zaviya Lane, Mattakkuliya, Colombo 15.
</h4>

<h3 style="text-align:center;margin-top:4px;">
    ${selectedType} Collection Report
</h3>

<p>
<strong>Month:</strong>
${new Date(0, month - 1).toLocaleString('default',{month:'long'})} ${year}
</p>

<table>

<tr>
<th>Family ID</th>
<th>Head Name</th>
<th>Amount</th>
</tr>

${filtered.map(p => `
<tr>
<td>${p.familyId || "-"}</td>

<td style="text-align:left;padding-left:5px;">
${p.headTitle ? p.headTitle + " " : ""}
${p.headName || p.name || "Walk-in Donor"}
</td>

<td style="text-align:right;padding-right:5px;">
Rs. ${Number(p.amount).toLocaleString()}
</td>
</tr>
`).join("")}

<tr>
<td colspan="2">
<strong>Total</strong>
</td>

<td style="text-align:right;padding-right:5px;">
<strong>
Rs. ${Number(total).toLocaleString()}
</strong>
</td>
</tr>

</table>
</div>
</body>
</html>
`);

        win.document.close();
        win.focus();
        win.print();

    };

    // Generate Year Options
    const years = [];
    for (let i = currentYear - 6; i <= currentYear + 1; i++) {
        years.push(i);
    }

    return (

        <div className="p-6 max-w-6xl mx-auto">

            <h1 className="text-2xl font-bold mb-6">
                Other Payments Report
            </h1>

            {/* MONTH + YEAR FILTER */}

            <div className="flex gap-4 mb-6 flex-wrap">

                <select
                    value={month}
                    onChange={(e)=>setMonth(Number(e.target.value))}
                    className="border px-4 py-2 rounded"
                >
                    {[...Array(12)].map((_,i)=>(
                        <option key={`month-${i}`} value={i+1}>

                            {new Date(0,i).toLocaleString('default',{month:'long'})}
                        </option>
                    ))}
                </select>

                <select
                    value={year}
                    onChange={(e)=>setYear(Number(e.target.value))}
                    className="border px-4 py-2 rounded"
                >
                    {years.map(y=>(
                        <option key={y} value={y}>{y}</option>
                    ))}
                </select>

            </div>

            {/* PAYMENT TYPES */}

            <div className="flex gap-3 mb-6 flex-wrap">

                {paymentTypes.map((type, index) => (

                    <button
                        key={type || index}
                        onClick={()=>setSelectedType(type)}
                        className={`px-4 py-2 rounded text-white ${
                            selectedType === type
                                ? "bg-green-600"
                                : "bg-blue-600"
                        }`}
                    >
                        {type || "Unknown"}
                    </button>

                ))}

            </div>

            {/* TABLE */}

            {selectedType && (

                <div className="bg-white border rounded shadow overflow-x-auto">

                    <table className="w-full text-sm">

                        <thead className="bg-gray-100">

                        <tr>
                            <th className="border p-2">Family ID</th>
                            <th className="border p-2">Head Name</th>
                            <th className="border p-2">Amount</th>
                            <th className="border p-2">Action</th>
                        </tr>

                        </thead>

                        <tbody>

                        {filtered.map(p => (

                            <tr key={p._id}>

                                <td className="border p-2 text-center">{p.familyId || "-"}</td>

                                <td className="border p-2 text-left">
                                    {p.headTitle ? p.headTitle + " " : ""}
                                    {p.headName || p.name || "Walk-in Donor"}
                                </td>

                                <td className="border p-2 text-center">

                                    {editingId === p._id ? (

                                        <input
                                            type="number"
                                            value={editAmount}
                                            onChange={(e) => setEditAmount(e.target.value)}
                                            className="border p-1 w-24"
                                        />

                                    ) : (

                                        `Rs. ${Number(p.amount).toLocaleString()}`

                                    )}

                                </td>

                                <td className="border p-2 flex gap-2 justify-center">

                                    {editingId === p._id ? (

                                        <button
                                            onClick={() => updatePayment(p._id)}
                                            className="bg-green-600 text-white px-2 py-1 rounded"
                                        >
                                            Save
                                        </button>

                                    ) : (

                                        <button
                                            onClick={() => startEdit(p)}
                                            className="bg-blue-600 text-white px-2 py-1 rounded"
                                        >
                                            Edit
                                        </button>

                                    )}

                                    <button
                                        onClick={() => deletePayment(p._id)}
                                        className="bg-red-600 text-white px-2 py-1 rounded"
                                    >
                                        Delete
                                    </button>

                                </td>

                            </tr>

                        ))}

                        </tbody>

                        <tfoot>

                        <tr className="bg-gray-200 font-bold">

                            <td colSpan="2" className="border p-2 text-right">
                                Total
                            </td>

                            <td className="border p-2 text-center">
                                Rs. {total}
                            </td>

                            <td></td>

                        </tr>

                        </tfoot>

                    </table>

                    <button
                        onClick={printReport}
                        className="bg-green-600 text-white px-5 py-2 rounded mt-4 ml-2"
                    >
                        Print Report
                    </button>

                </div>

            )}

        </div>

    );

}
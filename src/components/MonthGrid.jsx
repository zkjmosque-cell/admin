import { useEffect, useState } from "react";
import API from "../services/api";

const months = [
    "Jan","Feb","Mar","Apr",
    "May","Jun","Jul","Aug",
    "Sep","Oct","Nov","Dec"
];

export default function MonthGrid({
                                      mongoId,
                                      displayId,
                                      headName,
                                      monthlyAmount,
                                      totalArrears,
                                      onPaymentSuccess
                                  }) {

    const currentYear = new Date().getFullYear();

    const [paidMonths, setPaidMonths] = useState([]);
    const [selectedYear, setSelectedYear] = useState(currentYear);
    const [sessionPayments, setSessionPayments] = useState([]);
    const [sendingSMS, setSendingSMS] = useState(false);

    const safeAmount = parseFloat(monthlyAmount) || 0;
    const [payFullYear, setPayFullYear] = useState({});
    const [bulkPaidMonths, setBulkPaidMonths] = useState({});
    // =============================
    // Fetch Payments
    // =============================

    const fetchPayments = async () => {

        try {

            if (!mongoId) return;

            const res = await API.get(`/payments/${mongoId}/${selectedYear}`);

            setPaidMonths(res.data || []);

        } catch (error) {

            console.error("Fetch payment error:", error);
            setPaidMonths([]);

        }

    };

    useEffect(() => {

        fetchPayments();

        // Reset checkbox and bulk months when year changes

        setBulkPaidMonths({});

    }, [mongoId, selectedYear]);

    // =============================
    // Paid Month Set
    // =============================

    const paidMonthSet = new Set(
        paidMonths.map(p => Number(p.month))
    );

    const lastPaidMonth = Math.max(
        0,
        ...paidMonths
            .filter(p => Number(p.year) === Number(selectedYear))
            .map(p => Number(p.month))
    );

    const isPaid = (monthNumber) =>
        paidMonthSet.has(Number(monthNumber));

    // =============================
    // =============================
// Arrears Calculation
// =============================

    const currentMonth = new Date().getMonth() + 1;

    const totalMonths =
        selectedYear === currentYear
            ? currentMonth
            : 12;

    const unpaidMonthsCount =
        totalMonths - paidMonthSet.size;

    const arrearsAmount =
        unpaidMonthsCount * safeAmount;

    // =============================
    // Send SMS
    // =============================

    const handleSendSMS = async (paymentId) => {
        if (!paymentId) {
            alert("Invalid payment ID");
            return;
        }

        try {
            setSendingSMS(true);
            const monthsToSend = sessionPayments.length > 0
                ? [...new Set(
                    sessionPayments
                        .filter(p => p.year === selectedYear)
                        .map(p => Number(p.month))
                )].sort((a,b)=>a-b)
                : paidMonths.length > 0
                    ? [Number(paidMonths[paidMonths.length - 1].month)]
                    : [];

            const res = await API.post(`/payments/${paymentId}/send-sms`, {
                months: monthsToSend,
                year: selectedYear
            });

            alert(res.data?.message || "SMS receipt sent successfully");
        } catch (err) {
            console.error("SMS error:", err);
            const msg = err.response?.data?.message || err.message || "SMS failed";
            alert("SMS failed: " + msg);
        } finally {
            setSendingSMS(false);
        }
    };

    // =============================
    // Mark Month Paid (Fast UI)
    // =============================

    const markPaid = async (monthIndex) => {

        try {

            const clickedMonth = monthIndex + 1;

            const existingPayment = paidMonths.find(
                p => Number(p.month) === clickedMonth
            );

            // =========================
            // UNPAID (DELETE)
            // =========================
            if (existingPayment) {

                await API.delete(`/payments/${existingPayment._id}`);

                setPaidMonths(prev =>
                    prev.filter(p => p._id !== existingPayment._id)
                );

                setSessionPayments(prev =>
                    prev.filter(p => p._id !== existingPayment._id)
                );

                if (onPaymentSuccess) onPaymentSuccess();

                return;
            }

            // =========================
            // PAY JAN → CLICKED MONTH
            // =========================

            const monthsToPay = [];

            for (let m = 1; m <= clickedMonth; m++) {

                if (!paidMonthSet.has(m)) {
                    monthsToPay.push(m);
                }

            }

            const newPayments = await Promise.all(

                monthsToPay.map(async (monthNumber) => {

                    const res = await API.post("/payments", {
                        family: mongoId,
                        year: selectedYear,
                        month: monthNumber
                    });

                    return res.data;

                })

            );

            setPaidMonths(prev => [...prev, ...newPayments]);
            setSessionPayments(prev => [...prev, ...newPayments]);

            if (onPaymentSuccess) onPaymentSuccess();

        } catch (error) {

            alert(error.response?.data?.message || "Payment failed");
            fetchPayments();

        }

    };


    const payNextMonths = async (count) => {

        try {

            const monthsToPay = [];

            for (let i = 1; i <= count; i++) {

                const month = lastPaidMonth + i;

                if (month > 12) break;

                monthsToPay.push(month);
            }

            const newPayments = await Promise.all(
                monthsToPay.map(async (monthNumber) => {

                    const res = await API.post("/payments", {
                        family: mongoId,
                        year: selectedYear,
                        month: monthNumber
                    });

                    return res.data;

                })
            );

            setPaidMonths(prev => [...prev, ...newPayments]);
            setSessionPayments(prev => [...prev, ...newPayments]);

            if (onPaymentSuccess) onPaymentSuccess();

        } catch (error) {

            alert("Payment failed");

        }

    };


    // =============================
// Clear All Payments (Selected Year)
// =============================
    const clearAllPayments = async () => {

        try {

            const paymentsOfYear = paidMonths.filter(
                p => Number(p.year) === Number(selectedYear)
            );

            await Promise.all(
                paymentsOfYear.map(async (payment) => {
                    await API.delete(`/payments/${payment._id}`);
                })
            );

            // Update UI instantly
            setPaidMonths(prev =>
                prev.filter(p => Number(p.year) !== Number(selectedYear))
            );

            setSessionPayments(prev =>
                prev.filter(p => Number(p.year) !== Number(selectedYear))
            );

            // Reset checkbox state
            setPayFullYear(prev => ({
                ...prev,
                [selectedYear]: false
            }));

            if (onPaymentSuccess) onPaymentSuccess();

        } catch (error) {
            console.error("Clear payments error:", error);
        }
    };


    // =============================
    // Print Receipt
    // =============================
    const generateReceipt = async () => {

        if (sessionPayments.length === 0) {
            alert("No new payments to print");
            return;
        }

        // 🔹 Send SMS before printing
        const lastPayment = sessionPayments[sessionPayments.length - 1];

        if (lastPayment?._id) {
            try {
                await API.put(`/payments/print/${lastPayment._id}`, {
                        months: [...new Set(
                            sessionPayments
                                .filter(p => p.year === selectedYear)
                                .map(p => Number(p.month))
                        )].sort((a,b)=>a-b),
                    year: selectedYear
                });
            } catch (err) {
                console.log("SMS send failed:", err);
            }
        }

        const totalAmount =
            sessionPayments.length * safeAmount;

        const receiptWindow =
            window.open("", "PRINT", "height=700,width=900");

        receiptWindow.document.write(`
        
<html>
<head>
<title>Payment Receipt</title>
<style>
body { font-family: Arial; padding: 40px; }

.receipt-box {
border: 3px solid #000;
padding: 30px;
}

.header {
text-align: center;
line-height: 1.2;
margin-bottom: 5px;
}

.header h1 {
margin: 0;
font-size: 26px;
}

.header p {
margin: 2px 0;
font-size: 14px;
}

table {
width: 100%;
border-collapse: collapse;
margin-top: 10px;
}

th,td {
border: 1px solid #000;
padding: 8px;
text-align:center;
}

.totals {
margin-top:15px;
text-align:right;
}

.signature {
margin-top:40px;
}
@page {
  size: A5 portrait;
  margin: 5mm;
}

body {
  font-family: Arial, Helvetica, sans-serif;
  padding: 10px;
  font-size: 12px;
}

.receipt-box {
  border: 2px solid #000;
  padding: 12px;
}

.header {
  text-align: center;
  line-height: 1.1;
  margin-bottom: 5px;
}

.header h1 {
  margin: 0;
  font-size: 18px;
}

.header p {
  margin: 0;
  font-size: 11px;
}

hr {
  margin: 6px 0;
}

p {
  margin: 2px 0;
  font-size: 12px;
}

table {
  width: 100%;
  border-collapse: collapse;
  margin-top: 6px;
  font-size: 12px;
}

th, td {
  border: 1px solid #000;
  padding: 4px;
  text-align: center;
}

th {
  font-size: 12px;
}

.totals {
  margin-top: 6px;
  text-align: right;
  font-size: 12px;
}

.signature {
  margin-top: 20px;
  font-size: 12px;
}
</style>
</head>

<body>

<div class="receipt-box">

<div class="header">
<h1>Zaviyathul Khairiya Jumua'h Masjid</h1>
<p>22, Zaviya Lane, Mattakkuliya, Colombo 15</p>
<p>Official Payment Receipt</p>
</div>

<hr/>

<p><strong>Family ID:</strong> ${displayId}</p>
<p><strong>Head Name:</strong> ${headName}</p>
<p><strong>Date:</strong> ${new Date().toLocaleDateString()}</p>

<table>

<tr>
<th>Month</th>
<th>Amount</th>
</tr>

${sessionPayments.map(p=>`
<tr>
<td>${months[p.month-1]} ${p.year}</td>
<td>Rs. ${safeAmount}</td>
</tr>
`).join("")}

</table>

<div class="totals">

<p><strong>This Payment Total:</strong> Rs. ${totalAmount}</p>

<p><strong>Total Outstanding Arrears:</strong> Rs. ${totalArrears}</p>

</div>

<div class="signature">

_________________________<br/>
Authorized Signature

</div>

</div>

</body>
</html>
`);

        receiptWindow.document.close();
        receiptWindow.focus();
        receiptWindow.print();
        receiptWindow.close();

        setSessionPayments([]);
    };

    // =============================
    // Year Options
    // =============================

    const yearOptions = [];

    for (let i = currentYear - 6; i <= currentYear + 1; i++) {
        yearOptions.push(i);
    }

    return (

        <div className="space-y-6 min-h-screen overflow-y-auto pb-20">

            {/* YEAR SELECTOR */}

            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3">

                <h3 className="text-xl font-semibold">
                    Year: {selectedYear}
                </h3>

                <select
                    value={selectedYear}
                    onChange={(e) => setSelectedYear(Number(e.target.value))}
                    className="border px-3 py-2 rounded"
                >

                    {yearOptions.map(y => (
                        <option key={y} value={y}>{y}</option>
                    ))}

                </select>

            </div>

            {/* ARREARS */}

            {/*<div className="bg-red-50 border border-red-300 p-4 rounded-xl">*/}

            {/*    <h3 className="text-lg font-semibold text-red-700">*/}
            {/*        Arrears (Selected Year)*/}
            {/*    </h3>*/}

            {/*    <p className="text-xl font-bold text-red-600 mt-2">*/}
            {/*        Rs. {arrearsAmount}*/}
            {/*    </p>*/}

            {/*    <p className="text-sm text-gray-600 mt-1">*/}
            {/*        Unpaid Months: {unpaidMonthsCount}*/}
            {/*    </p>*/}

            {/*</div>*/}

            {/* BUTTONS */}

            <div className="flex flex-wrap gap-3">

                <button
                    onClick={generateReceipt}
                    className="bg-green-600 text-white px-6 py-3 rounded-xl"
                >
                    Print Receipt
                </button>

                <button
                    disabled={sendingSMS || (sessionPayments.length === 0 && paidMonths.length === 0)}
                    onClick={() => {
                        const targetPayment =
                            sessionPayments.length > 0
                                ? sessionPayments[sessionPayments.length - 1]
                                : paidMonths[paidMonths.length - 1];

                        if (!targetPayment?._id) {
                            alert("No payment found to send SMS receipt for.");
                            return;
                        }

                        handleSendSMS(targetPayment._id);
                    }}
                    className={`px-6 py-3 rounded-xl text-white font-medium transition ${
                        sendingSMS || (sessionPayments.length === 0 && paidMonths.length === 0)
                            ? "bg-gray-400 cursor-not-allowed"
                            : "bg-blue-600 hover:bg-blue-700 shadow-md active:scale-95"
                    }`}
                >
                    {sendingSMS ? "Sending SMS..." : "Send SMS Receipt"}
                </button>
                {/*<button*/}
                {/*    onClick={() => payNextMonths(3)}*/}
                {/*    className="bg-purple-600 text-white px-5 py-3 rounded-xl"*/}
                {/*>*/}
                {/*    Pay Next 3 Months*/}
                {/*</button>*/}

                {/*<button*/}
                {/*    onClick={() => payNextMonths(6)}*/}
                {/*    className="bg-indigo-600 text-white px-5 py-3 rounded-xl"*/}
                {/*>*/}
                {/*    Pay Next 6 Months*/}
                {/*</button>*/}


                <button
                    onClick={clearAllPayments}
                    className="bg-red-600 hover:bg-red-700 text-white px-6 py-3 rounded-xl"
                >
                    Clear Payments
                </button>

            </div>

            {/* MONTH GRID */}

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">

                {months.map((m, i) => {

                    const monthNumber = i + 1;

                    const paid = isPaid(monthNumber);

                    const payment = paidMonths.find(
                        p => Number(p.month) === monthNumber
                    );

                    return (

                        <div
                            key={i}
                            onClick={() => markPaid(i)}
                            className={`relative p-4 sm:p-6 rounded-xl text-center transition ${
                                paid
                                    ? "bg-green-500 text-white hover:bg-green-600"
                                    : "bg-gray-200 hover:bg-gray-300"
                            }`}
                        >
                            {/* Month Number */}
                            <div
                                className="absolute top-2 left-2 bg-red-600 text-white w-6 h-6 flex items-center justify-center rounded-full text-xs font-bold">
                                {monthNumber}
                            </div>

                            <div className="font-bold text-lg">
                                {m}
                            </div>

                            {paid && payment?.paidDate && (

                                <div className="text-sm mt-2">

                                    Paid ✔

                                    <br/>

                                    {new Date(payment.paidDate)
                                        .toLocaleDateString()}

                                </div>

                            )}

                        </div>

                    );

                })}

            </div>

        </div>

    );

}
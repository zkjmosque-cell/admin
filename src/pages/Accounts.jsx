import { useEffect, useState } from "react";
import API from "../services/api";
import Loader from "../components/Loader";

export default function Accounts() {

    const [month, setMonth] = useState(new Date().getMonth() + 1);
    const currentYear = new Date().getFullYear();
    const [year, setYear] = useState(currentYear);

    const [transactions, setTransactions] = useState([]);

    const [incomeDesc, setIncomeDesc] = useState("");
    const [incomeAmount, setIncomeAmount] = useState("");

    const [expenseDesc, setExpenseDesc] = useState("");
    const [expenseAmount, setExpenseAmount] = useState("");

    const [editingId, setEditingId] = useState(null);
    const [editingType, setEditingType] = useState("");

    const [loading, setLoading] = useState(false);
    const [initialLoading, setInitialLoading] = useState(true);
    const [openingBalance, setOpeningBalance] = useState(0);
    const monthName = new Date(0, month - 1).toLocaleString("default", {
        month: "long"
    });


    // =============================
    // Fetch Accounts
    // =============================

    const fetchAccounts = async () => {

        setLoading(true);

        try {

            const res = await API.get(`/accounts/${year}/${month}`);

            const sorted = (res.data.transactions || []).sort(
                (a, b) => new Date(a.date) - new Date(b.date)
            );

            // transactions
            setTransactions(sorted);

            // opening balance from backend
            setOpeningBalance(res.data.openingBalance || 0);

        } catch (err) {

            console.error(err);

        }



    };


    useEffect(() => {
        fetchAccounts();
    }, [month, year]);

    // =============================
    // Start Edit
    // =============================

    const startEdit = (t) => {

        if (t.type === "payment") {
            setIncomeDesc(t.description || "Monthly Payment");
            setIncomeAmount(t.amount);
            setEditingId(t.date || t._id);
            setEditingType("payment");
            window.scrollTo({ top: 350, behavior: "smooth" });
        }

        if (t.type === "income") {

            setIncomeDesc(t.description);
            setIncomeAmount(t.amount);

            setEditingId(t._id);
            setEditingType("income");

        }

        if (t.type === "expense") {

            setExpenseDesc(t.description);
            setExpenseAmount(t.amount);

            setEditingId(t._id);
            setEditingType("expense");

        }

    };

    // =============================
    // Add / Update Income
    // =============================

    const addIncome = async () => {

        if (!incomeDesc || !incomeAmount) return;

        try {

            if (editingId && editingType === "payment") {

                await API.put(`/accounts/payment/${editingId}`, {
                    description: incomeDesc,
                    amount: Number(incomeAmount)
                });

            } else if (editingId && editingType === "income") {

                await API.put(`/income/${editingId}`, {
                    description: incomeDesc,
                    amount: incomeAmount
                });

            } else {

                await API.post("/income", {
                    description: incomeDesc,
                    amount: incomeAmount
                });

            }

            setIncomeDesc("");
            setIncomeAmount("");
            setEditingId(null);
            setEditingType("");

            fetchAccounts();

        } catch (err) {

            alert(err.response?.data?.message || "Failed to save record");

        }

    };

    // =============================
    // Add / Update Expense
    // =============================

    const addExpense = async () => {

        if (!expenseDesc || !expenseAmount) return;

        try {

            if (editingId && editingType === "expense") {

                await API.put(`/expense/${editingId}`, {
                    description: expenseDesc,
                    amount: expenseAmount
                });

            } else {

                await API.post("/expense", {
                    description: expenseDesc,
                    amount: expenseAmount
                });

            }

            setExpenseDesc("");
            setExpenseAmount("");
            setEditingId(null);
            setEditingType("");

            fetchAccounts();

        } catch {

            alert("Failed to save expense");

        }

    };

    // =============================
    // Delete Transaction
    // =============================

    const deleteTransaction = async (id, type, t = null) => {

        if (!window.confirm("Delete this record from cash book?")) return;

        try {

            if (type === "income") {
                await API.delete(`/income/${id}`);
            }

            if (type === "expense") {
                await API.delete(`/expense/${id}`);
            }

            if (type === "payment") {
                const dateKey = t?.date || id;
                await API.delete(`/accounts/payment/${dateKey}`);
            }

            fetchAccounts();

        } catch (err) {

            alert(err.response?.data?.message || "Delete failed");

        }

    };

    // =============================
    // Calculations
    // =============================

    const totalIncome = transactions
        .filter(t => t.type !== "expense")
        .reduce((sum, t) => sum + Number(t.amount), 0);

    const totalExpense = transactions
        .filter(t => t.type === "expense")
        .reduce((sum, t) => sum + Number(t.amount), 0);

    const balance = openingBalance + totalIncome - totalExpense;

    let runningBalance = openingBalance;


    // =============================
    // PRINT ACCOUNTS REPORT
    // =============================

    const [includeCashBalance, setIncludeCashBalance] = useState(false);

    const printAccounts = () => {

        const win = window.open("", "PRINT", "height=900,width=1200");

        let running = openingBalance;

        const rows = transactions.map(t => {

            if (t.type === "expense") {
                running -= Number(t.amount);
            } else {
                running += Number(t.amount);
            }

            return `
        <tr>
            <td>${new Date(t.date).toLocaleDateString()}</td>
            <td>${t.description}</td>
            <td class="income">${t.type !== "expense" ? "Rs. " + Number(t.amount).toLocaleString() : ""}</td>
            <td class="expense">${t.type === "expense" ? "Rs. " + Number(t.amount).toLocaleString() : ""}</td>
            ${includeCashBalance ? `<td class="balance">Rs. ${running.toLocaleString()}</td>` : ""}
        </tr>
        `;

        }).join("");

        win.document.write(`

    <html>

    <head>

    <title>Mosque Accounts</title>

    <style>

    body{
        font-family: Arial, sans-serif;
        padding:40px;
    }

    h2,h3{
        text-align:center;
        margin:5px;
    }

    table{
        width:100%;
        border-collapse:collapse;
        margin-top:20px;
    }

    th,td{
        border:1px solid black;
        padding:6px;
        font-size:12px;
    }

    th{
        background:#f2f2f2;
        text-align:center;
    }

    .income,
    .expense,
    .balance{
        text-align:right;
        padding-right:10px;
    }

    .summary{
        margin-top:30px;
        width:320px;
        margin-left:auto;
    }

    .summary td{
        border:1px solid black;
        padding:8px;
        text-align:right;
        font-weight:bold;
    }

    </style>

    </head>

    <body>

    <h2>Zaviyathul Khairiya Jumua'h Masjid</h2>
    <h3>22, Zaviya Lane, Mattakkuliya, Colombo 15</h3>

    <h3>
    Cash Book - 
    ${new Date(0, month-1).toLocaleString('default',{month:'long'})} ${year}
    </h3>

    <table>

    <tr>
        <th>Date</th>
        <th>Description</th>
        <th class="income">Income</th>
        <th class="expense">Expense</th>
        ${includeCashBalance ? `<th class="balance">Balance</th>` : ""}
    </tr>

    ${rows}

    </table>

    <table class="summary">

        <tr>
            <td>Total Income</td>
            <td>Rs. ${totalIncome.toLocaleString()}</td>
        </tr>

        <tr>
            <td>Total Expenses</td>
            <td>Rs. ${totalExpense.toLocaleString()}</td>
        </tr>

        ${includeCashBalance ? `
        <tr>
            <td>Cash Balance</td>
            <td>Rs. ${balance.toLocaleString()}</td>
        </tr>
        ` : ""}

    </table>

    </body>

    </html>

    `);

        win.document.close();
        win.focus();
        win.print();

    };



    return (

        <div className="p-3 md:p-6">

            <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3 mb-6">

                <h1 className="text-2xl font-bold">
                    Mosque Cash Book
                </h1>

                <div className="flex items-center gap-3">
                    <label className="flex items-center gap-2 text-xs font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 px-3 py-2 rounded-lg border border-gray-300 cursor-pointer transition select-none">
                        <input
                            type="checkbox"
                            checked={includeCashBalance}
                            onChange={(e) => setIncludeCashBalance(e.target.checked)}
                            className="rounded text-green-600 focus:ring-green-500 w-4 h-4"
                        />
                        <span>Include Cash Balance in Print</span>
                    </label>

                    <button
                        onClick={printAccounts}
                        className="bg-green-600 hover:bg-green-700 text-white font-semibold px-4 py-2 rounded-lg shadow transition"
                    >
                        Print Report
                    </button>
                </div>

            </div>
            {/* Month Dropdown */}

            {/* Month + Year Dropdown */}

            <div className="flex gap-4 mb-6 flex-wrap">

                <select
                    value={month}
                    onChange={(e) => setMonth(Number(e.target.value))}
                    className="border px-3 py-2 rounded"
                >
                    {[...Array(12)].map((_, i) => (
                        <option key={i} value={i + 1}>
                            {new Date(0, i).toLocaleString('default', {month: 'long'})}
                        </option>
                    ))}
                </select>

                <select
                    value={year}
                    onChange={(e) => setYear(Number(e.target.value))}
                    className="border px-3 py-2 rounded"
                >
                    {Array.from({length: 8}, (_, i) => currentYear - 6 + i).map(y => (
                        <option key={y} value={y}>{y}</option>
                    ))}
                </select>

            </div>

            {/* Summary */}

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3">

                <div className="bg-green-100 p-4 rounded shadow text-center">
                    <h3 className="font-semibold text-green-700">
                        {monthName} Income
                    </h3>
                    <p className="text-2xl font-bold text-green-800 mt-2">
                        Rs. {totalIncome}
                    </p>
                </div>

                <div className="bg-red-100 p-4 rounded shadow text-center">
                    <h3 className="font-semibold text-red-700">
                        {monthName} Expenses
                    </h3>
                    <p className="text-2xl font-bold text-red-800 mt-2">
                        Rs. {totalExpense}
                    </p>
                </div>

                <div className="bg-yellow-100 p-4 rounded shadow text-center">
                    <h3 className="font-semibold text-yellow-700">Cash Balance</h3>
                    <p className="text-2xl font-bold text-yellow-800 mt-2">
                        Rs. {balance}
                    </p>
                </div>

            </div>

            {/* Add / Edit Income / Payment */}

            <div className={`border p-4 rounded mb-4 ${editingType === "payment" ? "bg-blue-50 border-blue-200" : "bg-green-50 border-green-200"}`}>

                <div className="flex justify-between items-center mb-3">
                    <h3 className="font-semibold text-slate-800">
                        {editingType === "payment"
                            ? `Edit Monthly Payment (${editingId})`
                            : editingType === "income"
                                ? "Edit Income"
                                : "Add Income"}
                    </h3>
                    {editingId && (
                        <button
                            type="button"
                            onClick={() => {
                                setEditingId(null);
                                setEditingType("");
                                setIncomeDesc("");
                                setIncomeAmount("");
                            }}
                            className="text-xs text-gray-500 hover:text-gray-800 underline font-medium"
                        >
                            Cancel Edit
                        </button>
                    )}
                </div>

                <div className="flex gap-2 flex-wrap">

                    <input
                        placeholder="Description"
                        value={incomeDesc}
                        onChange={(e) => setIncomeDesc(e.target.value)}
                        className="border p-2 rounded flex-1 min-w-[200px]"
                    />

                    <input
                        type="number"
                        placeholder="Amount"
                        value={incomeAmount}
                        onChange={(e) => setIncomeAmount(e.target.value)}
                        className="border p-2 rounded w-36"
                    />

                    <button
                        onClick={addIncome}
                        className={`text-white px-4 py-2 rounded font-medium ${editingType === "payment" ? "bg-blue-600 hover:bg-blue-700" : "bg-green-600 hover:bg-green-700"}`}
                    >
                        {editingType === "payment"
                            ? "Update Monthly Payment"
                            : editingType === "income"
                                ? "Update Income"
                                : "Add Income"}
                    </button>

                </div>

            </div>

            {/* Add Expense */}

            <div className="bg-red-50 border p-4 rounded mb-6">

                <h3 className="font-semibold mb-3">
                    {editingType === "expense" ? "Edit Expense" : "Add Expense"}
                </h3>

                <div className="flex gap-2 flex-wrap">

                    <input
                        placeholder="Description"
                        value={expenseDesc}
                        onChange={(e) => setExpenseDesc(e.target.value)}
                        className="border p-2 rounded"
                    />

                    <input
                        type="number"
                        placeholder="Amount"
                        value={expenseAmount}
                        onChange={(e) => setExpenseAmount(e.target.value)}
                        className="border p-2 rounded"
                    />

                    <button
                        onClick={addExpense}
                        className="bg-red-600 text-white px-4 py-2 rounded"
                    >
                        {editingType === "expense" ? "Update Expense" : "Add Expense"}
                    </button>

                </div>

            </div>

            {/* Cashbook */}


            <div className="overflow-x-auto">

                <table className="w-full border">

                    <thead>
                    <tr className="bg-gray-100 text-sm">

                        <th className="border p-2">Date</th>
                        <th className="border p-2">Description</th>

                        <th className="border p-2 hidden md:table-cell">Income</th>
                        <th className="border p-2 hidden md:table-cell">Expense</th>
                        <th className="border p-2 hidden md:table-cell">Balance</th>

                        <th className="border p-2 md:hidden">Amount</th>

                        <th className="border p-2">Action</th>

                    </tr>
                    </thead>

                    <tbody>
                    <tr className="bg-yellow-100 font-semibold">

                        <td className="border p-2">--</td>

                        <td className="border p-2">
                            Opening Balance
                        </td>

                        <td className="border p-2 text-green-600 text-right pr-3 hidden md:table-cell">
                            Rs. {openingBalance}
                        </td>

                        <td className="border p-2 hidden md:table-cell"></td>

                        <td className="border p-2 text-right pr-3 hidden md:table-cell">
                            Rs. {openingBalance}
                        </td>

                        <td className="border p-2 md:hidden text-green-600">
                            + Rs. {openingBalance}
                        </td>

                        <td className="border p-2"></td>

                    </tr>


                    {transactions.map((t, i) => {

                        if (t.type === "expense") {
                            runningBalance -= t.amount;
                        } else {
                            runningBalance += t.amount;
                        }

                        const amount =
                            t.type === "expense"
                                ? `- Rs. ${t.amount}`
                                : `+ Rs. ${t.amount}`;

                        return (

                            <tr key={i} className="text-sm">

                                <td className="border p-2">
                                    {new Date(t.date).toLocaleDateString()}
                                </td>

                                <td className="border p-2">
                                    {t.description}
                                </td>

                                {/* Desktop only */}
                                <td className="border p-2 text-green-600 text-right pr-3 hidden md:table-cell">
                                    {t.type !== "expense" ? `Rs. ${t.amount}` : ""}
                                </td>

                                <td className="border p-2 text-red-600 text-right pr-3 hidden md:table-cell">
                                    {t.type === "expense" ? `Rs. ${t.amount}` : ""}
                                </td>

                                <td className="border p-2 font-semibold text-right pr-3 hidden md:table-cell">
                                    Rs. {runningBalance}
                                </td>

                                {/* Mobile amount */}
                                <td className={`border p-2 md:hidden font-semibold ${
                                    t.type === "expense" ? "text-red-600" : "text-green-600"
                                }`}>
                                    {amount}
                                </td>

                                <td className="border p-2 flex gap-2 justify-center">

                                    <button
                                        onClick={() => startEdit(t)}
                                        className="bg-blue-500 hover:bg-blue-600 text-white px-2 py-1 rounded text-xs md:text-sm font-medium"
                                    >
                                        Edit
                                    </button>

                                    <button
                                        onClick={() => deleteTransaction(t._id, t.type, t)}
                                        className="bg-red-500 hover:bg-red-600 text-white px-2 py-1 rounded text-xs md:text-sm font-medium"
                                    >
                                        Delete
                                    </button>

                                </td>

                            </tr>

                        );
                    })}
                    </tbody>
                </table>
            </div>


        </div>

    );

}
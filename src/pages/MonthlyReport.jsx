import { useEffect, useState, useMemo, useCallback } from "react";
import API from "../services/api";
import Loader from "../components/Loader";
import { useNavigate } from "react-router-dom";

const months = [
    "Jan","Feb","Mar","Apr",
    "May","Jun","Jul","Aug",
    "Sep","Oct","Nov","Dec"
];

export default function MonthlyReport() {

    const currentYear = new Date().getFullYear();
    const [selectedYear, setSelectedYear] = useState(currentYear);
    const [unpaidFilter, setUnpaidFilter] = useState("");
    const [searchQuery, setSearchQuery] = useState("");
    const [families, setFamilies] = useState([]);
    const [payments, setPayments] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    // ============================
    // Fetch Report
    // ============================
    const fetchReport = useCallback(async () => {
        try {
            setLoading(true);

            const res = await API.get(`/reports/monthly/${selectedYear}`);
            setFamilies(res.data.families || []);
            setPayments(res.data.payments || []);

        } catch (err) {
            console.error("Report fetch error", err);
        } finally {
            setLoading(false);
        }
    }, [selectedYear]);

    useEffect(() => {
        fetchReport();
    }, [fetchReport]);

    // ============================
    // Calculate Unpaid Months for Family
    // ============================
    const getUnpaidMonths = (f) => {
        if (f.unpaidMonths !== undefined && f.unpaidMonths !== null) {
            return Number(f.unpaidMonths);
        }
        const monthly = Number(f.monthlyAmount || 0);
        const arrears = Number(f.totalArrears || 0);
        if (monthly > 0 && arrears > 0) {
            return Math.round(arrears / monthly);
        }
        return 0;
    };

    // ============================
    // SORT FAMILIES PROPERLY
    // ============================
    const sortedFamilies = useMemo(() => {
        return [...families].sort((a, b) => {
            const idA = String(a.familyId).toUpperCase();
            const idB = String(b.familyId).toUpperCase();

            // Move R families to bottom
            const isRA = idA.startsWith("R");
            const isRB = idB.startsWith("R");

            if (isRA && !isRB) return 1;
            if (!isRA && isRB) return -1;

            // Natural sort (handles 1, 2, 10, 11A, etc.)
            return idA.localeCompare(idB, undefined, {
                numeric: true,
                sensitivity: "base"
            });
        });
    }, [families]);

    // ============================
    // FILTER FAMILIES (BY UNPAID MONTHS & SEARCH)
    // ============================
    const filteredFamilies = useMemo(() => {
        return sortedFamilies.filter((f) => {
            // 1. Unpaid months filter
            if (unpaidFilter !== "") {
                const minMonths = Number(unpaidFilter);
                const unpaid = getUnpaidMonths(f);
                if (unpaid < minMonths) {
                    return false;
                }
            }

            // 2. Search query filter
            if (searchQuery.trim()) {
                const q = searchQuery.trim().toUpperCase();
                const matchId = String(f.familyId || "").toUpperCase().includes(q);
                const matchName = String(f.headName || "").toUpperCase().includes(q);
                if (!matchId && !matchName) return false;
            }

            return true;
        });
    }, [sortedFamilies, unpaidFilter, searchQuery]);

    const paymentMap = useMemo(() => {
        const map = {};

        payments.forEach(p => {
            const key = `${p.family}_${p.month}`;
            map[key] = true;
        });

        return map;
    }, [payments]);

    // ============================
    // Check if Paid
    // ============================
    const isPaid = (familyId, month) => {
        return paymentMap[`${familyId}_${month}`];
    };

    // ============================
    // PRINT FILTERED ARREARS LIST (FONT SIZE 14)
    // Columns: Family ID (faid), Family Head Name, Unpaid Months, Arrears Amount
    // ============================
    const printFilteredArrearsReport = () => {
        const printWindow = window.open("", "PRINT", "height=900,width=1100");

        const filterTitle = unpaidFilter
            ? `${unpaidFilter}+ Unpaid Months`
            : "All Families";

        const totalFilteredArrears = filteredFamilies.reduce(
            (sum, f) => sum + Number(f.totalArrears || 0),
            0
        );

        printWindow.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
            <title>Unpaid Months & Arrears Report - ${selectedYear}</title>
            <style>
                @page {
                    size: A4 portrait;
                    margin: 12mm 10mm;
                }
                body {
                    font-family: Arial, sans-serif;
                    margin: 0;
                    padding: 8px;
                    color: #000;
                    font-size: 14px;
                }
                .header {
                    text-align: center;
                    margin-bottom: 16px;
                    border-bottom: 2px solid #000;
                    padding-bottom: 10px;
                }
                .header h1 {
                    margin: 0 0 4px 0;
                    font-size: 20px;
                    font-weight: bold;
                }
                .header h2 {
                    margin: 0 0 6px 0;
                    font-size: 15px;
                    font-weight: 600;
                }
                .report-title {
                    font-size: 16px;
                    font-weight: bold;
                    margin: 6px 0;
                    text-transform: uppercase;
                }
                .meta-row {
                    display: flex;
                    justify-content: space-between;
                    font-size: 14px;
                    margin-top: 8px;
                    padding: 4px 0;
                }
                table {
                    width: 100%;
                    border-collapse: collapse;
                    border: 1px solid #000;
                    margin-top: 10px;
                    font-size: 14px;
                }
                th, td {
                    border: 1px solid #000;
                    padding: 6px 8px;
                    font-size: 14px;
                    line-height: 1.35;
                }
                th {
                    background-color: #f2f2f2;
                    font-weight: bold;
                    text-align: center;
                }
                thead {
                    display: table-header-group;
                }
                tfoot {
                    display: table-row-group;
                }
                @media print {
                    thead {
                        display: table-header-group;
                    }
                    tfoot {
                        display: table-row-group;
                    }
                }
                tr {
                    page-break-inside: avoid;
                }
                .text-left {
                    text-align: left;
                }
                .text-center {
                    text-align: center;
                }
                .text-right {
                    text-align: right;
                }
                .total-row {
                    page-break-inside: avoid;
                    break-inside: avoid;
                }
                .total-row td {
                    font-weight: bold;
                    background-color: #f7f7f7;
                    font-size: 14px;
                }
            </style>
        </head>
        <body>
            <div class="header">
                <h1>Zaviyathul Khairiya Jumua'h Masjid</h1>
                <h2>22, Zaviya Lane, Mattakkuliya, Colombo 15</h2>
                <div class="report-title">
                    Unpaid Months & Arrears Report (${selectedYear})
                </div>
                <div class="meta-row">
                    <span><strong>Filter:</strong> ${filterTitle}</span>
                    <span><strong>Total Families:</strong> ${filteredFamilies.length}</span>
                    <span><strong>Date:</strong> ${new Date().toLocaleDateString()}</span>
                </div>
            </div>

            <table>
                <thead>
                    <tr>
                        <th style="width: 40px; white-space: nowrap;">No</th>
                        <th style="width: 75px; white-space: nowrap;">Family ID</th>
                        <th class="text-left" style="padding-left: 8px;">Family Head Name</th>
                        <th style="width: 100px; white-space: nowrap;">Unpaid Months</th>
                        <th class="text-right" style="width: 135px; white-space: nowrap;">Arrears Amount</th>
                    </tr>
                </thead>
                <tbody>
                    ${filteredFamilies.map((f, index) => `
                        <tr>
                            <td class="text-center" style="white-space: nowrap;">${index + 1}</td>
                            <td class="text-center" style="font-weight: 600; white-space: nowrap;">${f.familyId}</td>
                            <td class="text-left" style="padding-left: 8px;">
                                ${f.headTitle ? f.headTitle + " " : ""}${f.headName || "-"}
                            </td>
                            <td class="text-center" style="font-weight: 600; white-space: nowrap;">
                                ${getUnpaidMonths(f)}
                            </td>
                            <td class="text-right" style="padding-right: 8px; font-weight: 600; white-space: nowrap;">
                                Rs. ${Number(f.totalArrears || 0).toLocaleString()}
                            </td>
                        </tr>
                    `).join("")}
                </tbody>
                <tfoot>
                    <tr class="total-row">
                        <td colspan="3" class="text-right" style="padding-right: 12px;">Grand Total:</td>
                        <td class="text-center" style="white-space: nowrap;">
                            ${filteredFamilies.reduce((acc, f) => acc + getUnpaidMonths(f), 0)} mos
                        </td>
                        <td class="text-right" style="padding-right: 8px; white-space: nowrap;">
                            Rs. ${totalFilteredArrears.toLocaleString()}
                        </td>
                    </tr>
                </tfoot>
            </table>
        </body>
        </html>
        `);

        printWindow.document.close();
        printWindow.focus();
        setTimeout(() => {
            printWindow.print();
            printWindow.close();
        }, 250);
    };

    // ============================
    // Print Monthly Grid (Original Jan-Dec view)
    // ============================
    const printMonthlyGrid = () => {
        const printWindow = window.open("", "PRINT", "height=900,width=1300");

        printWindow.document.write(`
        <html>
        <head>
            <title>Monthly Report</title>
            <style>
                body {
                    font-family: Arial, sans-serif;
                    padding: 10px;
                    font-size: 10px;
                }
                @page {
                    size: A4 portrait;
                    margin: 4mm;
                }
                table {
                    width: 100%;
                    border-collapse: collapse;
                    border: 1px solid black;
                }
                th, td {
                    border: 1px solid black;
                    padding: 2px;
                    text-align: center;
                    font-size: 11px;
                    line-height: 1.3;
                }
                th {
                    background: #f2f2f2;
                }
                h2 {
                    margin: 0;
                    font-size: 16px;
                }
                h3 {
                    margin: 5px 0 10px 0;
                    font-size: 13px;
                }
                thead { display: table-header-group; }
                tfoot { display: table-row-group; }
                tr { page-break-inside: avoid; }
            </style>
        </head>
        <body>
            <h2 style="text-align:center;">
                Zaviyathul Khairiya Jumua'h Masjid <br> 22, Zaviya Lane, Mattakkuliya, Colombo 15.
            </h2>
            <h3 style="text-align:center;">
                Masjid Monthly Payment Report - ${selectedYear}
            </h3>
            <table>
                <thead>
                    <tr>
                        <th>Family No</th>
                        <th>Head Name</th>
                        <th>Monthly Fee</th>
                        <th>Unpaid Mos</th>
                        <th>Arrears</th>
                        ${months.map(m => `<th>${m}</th>`).join("")}
                    </tr>
                </thead>
                <tbody>
                    ${filteredFamilies.map((f) => `
                        <tr>
                            <td>${f.familyId}</td>
                            <td style="text-align:left;padding-left:8px;">
                                ${f.headTitle ? f.headTitle + " " : ""}${f.headName}
                            </td>
                            <td>Rs. ${f.monthlyAmount}</td>
                            <td>${getUnpaidMonths(f)}</td>
                            <td style="text-align:right;padding-right:8px;white-space:nowrap;">
                                Rs.&nbsp;${Number(f.totalArrears || 0).toLocaleString()}
                            </td>
                            ${months.map((_, i) => `
                                <td>${isPaid(f._id, i+1) ? "✔" : ""}</td>
                            `).join("")}
                        </tr>
                    `).join("")}
                </tbody>
            </table>
        </body>
        </html>
        `);

        printWindow.document.close();
        printWindow.focus();
        setTimeout(() => {
            printWindow.print();
            printWindow.close();
        }, 250);
    };

    // ============================
    // Generate Year Options
    // ============================
    const yearOptions = [];
    for (let i = currentYear - 6; i <= currentYear + 1; i++) {
        yearOptions.push(i);
    }

    const totalArrearsAll = useMemo(() => {
        return filteredFamilies.reduce((sum, f) => sum + Number(f.totalArrears || 0), 0);
    }, [filteredFamilies]);

    return (
        <div className="p-6">

            <div className="flex flex-col lg:flex-row lg:justify-between lg:items-center gap-4 mb-4">
                <div>
                    <h1 className="text-2xl font-bold">
                        Monthly Report
                    </h1>
                    <p className="text-sm text-gray-500">
                        View monthly payments, unpaid months, and family arrears
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                    {/* Year Selector */}
                    <div className="flex items-center gap-1.5">
                        <span className="text-sm font-medium text-gray-600">Year:</span>
                        <select
                            value={selectedYear}
                            onChange={(e) => setSelectedYear(Number(e.target.value))}
                            className="border border-gray-300 bg-white px-3 py-2 rounded-lg font-medium text-sm shadow-sm"
                        >
                            {yearOptions.map(y => (
                                <option key={y} value={y}>{y}</option>
                            ))}
                        </select>
                    </div>

                    {/* Unpaid Months Filter Dropdown */}
                    <div className="flex items-center gap-1.5">
                        <span className="text-sm font-medium text-gray-600">Unpaid Months:</span>
                        <select
                            value={unpaidFilter}
                            onChange={(e) => setUnpaidFilter(e.target.value)}
                            className="border border-gray-300 bg-white px-3 py-2 rounded-lg font-medium text-sm shadow-sm text-gray-800"
                        >
                            <option value="">All Families</option>
                            <option value="12">12+ Months (1 Year)</option>
                            <option value="24">24+ Months (2 Years)</option>
                            <option value="36">36+ Months (3 Years)</option>
                            <option value="48">48+ Months (4 Years)</option>
                            <option value="60">60+ Months (5 Years)</option>
                            <option value="1">Has Arrears (&gt;0 Months)</option>
                        </select>
                    </div>

                    {/* Quick Search */}
                    <div className="relative">
                        <input
                            type="text"
                            placeholder="Filter by ID or Name..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="border border-gray-300 bg-white px-3 py-2 pr-7 rounded-lg text-sm shadow-sm w-44"
                        />
                        {searchQuery && (
                            <button
                                onClick={() => setSearchQuery("")}
                                className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 text-xs font-bold"
                            >
                                ✕
                            </button>
                        )}
                    </div>

                    {/* Print Filtered Arrears List (Font 14) Button */}
                    <button
                        onClick={printFilteredArrearsReport}
                        className="bg-green-600 hover:bg-green-700 transition-colors text-white px-4 py-2 rounded-xl text-sm font-semibold shadow-sm flex items-center gap-1.5 cursor-pointer"
                        title="Print filtered table with Family ID, Head Name, Unpaid Months, and Arrears Amount (Font 14)"
                    >
                        <span>🖨️</span>
                        <span>Print Filtered List (Font 14)</span>
                    </button>

                    {/* Print Monthly Grid Button */}
                    <button
                        onClick={printMonthlyGrid}
                        className="bg-blue-600 hover:bg-blue-700 transition-colors text-white px-4 py-2 rounded-xl text-sm font-semibold shadow-sm flex items-center gap-1.5 cursor-pointer"
                        title="Print full 12-month payment grid"
                    >
                        <span>📄</span>
                        <span>Print Grid</span>
                    </button>

                    <button
                        onClick={() => navigate("/other-payments")}
                        className="bg-purple-600 hover:bg-purple-700 transition-colors text-white px-4 py-2 rounded-xl text-sm font-semibold shadow-sm cursor-pointer"
                    >
                        Other Payments
                    </button>
                </div>
            </div>

            {/* Filter Summary Banner */}
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-3 mb-3 flex flex-wrap justify-between items-center text-sm gap-2">
                <div className="flex flex-wrap items-center gap-3">
                    <span className="font-semibold text-blue-900">
                        Families Found: {filteredFamilies.length} of {families.length}
                    </span>
                    {unpaidFilter && (
                        <span className="bg-red-100 text-red-700 px-2.5 py-0.5 rounded-full text-xs font-bold">
                            Filter: {unpaidFilter}+ Unpaid Months
                        </span>
                    )}
                    {searchQuery && (
                        <span className="bg-amber-100 text-amber-800 px-2.5 py-0.5 rounded-full text-xs font-semibold">
                            Search: "{searchQuery}"
                        </span>
                    )}
                </div>

                <div className="flex items-center gap-4">
                    <span className="font-bold text-gray-800">
                        Total Arrears: Rs. {totalArrearsAll.toLocaleString()}
                    </span>
                    {(unpaidFilter || searchQuery) && (
                        <button
                            onClick={() => {
                                setUnpaidFilter("");
                                setSearchQuery("");
                            }}
                            className="text-xs text-blue-600 hover:text-blue-800 font-semibold underline cursor-pointer"
                        >
                            Reset Filters
                        </button>
                    )}
                </div>
            </div>

            <div className="overflow-x-auto mt-2 w-full">

                {loading ? (
                    <div className="flex justify-center items-center py-16">
                        <Loader/>
                    </div>
                ) : filteredFamilies.length === 0 ? (
                    <div className="p-12 text-center text-gray-500 bg-gray-50 border border-gray-200 rounded-xl">
                        No families match the selected filter ({unpaidFilter ? `${unpaidFilter}+ unpaid months` : ""}).
                    </div>
                ) : (

                    <table
                        style={{
                            width: "100%",
                            borderCollapse: "collapse",
                            border: "2px solid black"
                        }}
                    >
                        <thead className="bg-gray-100 sticky top-0">
                        <tr>
                            <th style={cellStyle}>No</th>
                            <th style={cellStyle}>Family No</th>
                            <th style={cellStyle}>Head Name</th>
                            <th style={cellStyle}>Monthly Fee</th>
                            <th style={{...cellStyle, backgroundColor: "#fee2e2", color: "#991b1b"}}>Unpaid Mos</th>
                            <th style={cellStyle}>Arrears</th>
                            {months.map(m => (
                                <th key={m} style={cellStyle}>{m}</th>
                            ))}
                        </tr>
                        </thead>

                        <tbody>
                        {filteredFamilies.map((f, index) => {
                            const unpaid = getUnpaidMonths(f);
                            return (
                                <tr key={f._id} className="hover:bg-blue-50 transition-colors">
                                    <td style={cellStyle}>{index + 1}</td>
                                    <td style={{...cellStyle, fontWeight: "600"}}>{f.familyId}</td>
                                    <td style={{...cellStyle, textAlign: "left", paddingLeft: "8px"}}>
                                        {f.headTitle ? f.headTitle + " " : ""}{f.headName}
                                    </td>
                                    <td style={cellStyle}>Rs. {f.monthlyAmount}</td>
                                    <td
                                        style={{
                                            ...cellStyle,
                                            fontWeight: "bold",
                                            color: unpaid >= 12 ? "#dc2626" : unpaid > 0 ? "#d97706" : "#16a34a",
                                            backgroundColor: unpaid >= 12 ? "#fef2f2" : "transparent"
                                        }}
                                    >
                                        {unpaid}
                                    </td>
                                    <td
                                        style={{
                                            ...cellStyle,
                                            textAlign: "right",
                                            paddingRight: "8px",
                                            color: f.totalArrears > 0 ? "red" : "black",
                                            fontWeight: f.totalArrears > 0 ? "bold" : "normal"
                                        }}
                                    >
                                        Rs. {Number(f.totalArrears || 0).toLocaleString()}
                                    </td>
                                    {months.map((_, i) => (
                                        <td key={i} style={cellStyle}>
                                            {isPaid(f._id, i + 1) ? "✔" : ""}
                                        </td>
                                    ))}
                                </tr>
                            );
                        })}
                        </tbody>
                    </table>
                )}
            </div>

        </div>
    );
}

const cellStyle = {
    border: "1px solid black",
    padding: "5px 4px",
    textAlign: "center",
    fontSize: "12px",
    whiteSpace: "nowrap"
};

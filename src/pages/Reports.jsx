import React, { useEffect, useState } from "react";
import API from "../services/api";

export default function Reports() {
    const [loading, setLoading] = useState(true);
    const [sendingSMS, setSendingSMS] = useState(false);

    const [stats, setStats] = useState({
        kanjiToday: 0,
        qurbanThisYear: 0,
    });
    const [qurbanPending, setQurbanPending] = useState([]);

    const [kanjiDaily, setKanjiDaily] = useState([]);

    // 🔥 NEW REPORT STATES
    const [reportData, setReportData] = useState([]);
    const [month, setMonth] = useState(new Date().getMonth() + 1);
    const [year, setYear] = useState(new Date().getFullYear());
    const [selectedCollector, setSelectedCollector] = useState("");

    const fetchQurbanPending = async () => {
        try {
            const res = await API.get(
                `/reports/qurban-not-collected/${year}`
            );

            setQurbanPending(res.data.data || []);

        } catch (err) {
            console.error("Qurban pending error:", err);
        }
    };

    const sendAllArrears = async () => {

        const confirmSend = window.confirm(
            `⚠️ SEND BULK ARREARS REMINDERS

This will send SMS reminders to ALL families that have outstanding arrears.

Please ensure:
• SMS credits are available
• Arrears calculations are correct
• You want to notify all pending families

Continue?`
        );

        if (!confirmSend) return;

        try {

            setSendingSMS(true);

            const res = await API.post(
                "/payments/send-all-arrears"
            );

            alert(
                `✅ SMS Process Completed

Families Checked : ${res.data.totalFamilies}
SMS Sent         : ${res.data.sent}
Skipped          : ${res.data.skipped}
Failed           : ${res.data.failed}`
            );

            // Optional refresh
            fetchStats();

        } catch (err) {

            console.error(err);

            alert(
                err.response?.data?.message ||
                "Failed to send arrears reminders."
            );

        } finally {

            setSendingSMS(false);

        }
    };


    const sortedQurbanPending = [...qurbanPending].sort((a, b) => {

        const splitId = (id) => {
            const match = id.match(/^(\d+)([A-Za-z]*)(\d*)$/);

            return {
                number: parseInt(match?.[1] || 0),
                letters: match?.[2] || "",
                extra: parseInt(match?.[3] || 0)
            };
        };

        const A = splitId(a.familyId);
        const B = splitId(b.familyId);

        // Main number sort
        if (A.number !== B.number) {
            return A.number - B.number;
        }

        // Letter sort
        if (A.letters !== B.letters) {
            return A.letters.localeCompare(B.letters);
        }

        // Extra number sort
        return A.extra - B.extra;
    });

    useEffect(() => {
        Promise.all([
            fetchStats(),
            fetchKanjiDaily(),
            fetchDailyReport(),
            fetchQurbanPending(),
        ]).finally(() => {
            setLoading(false);
        });
    }, [month, year]);

    // =========================
    // FETCH FUNCTIONS
    // =========================

    const fetchStats = async () => {
        try {
            const res = await API.get("/dashboard/stats");
            setStats(res.data);
        } catch (err) {
            console.error("Stats error:", err);
        }
    };

    const fetchKanjiDaily = async () => {
        try {
            const res = await API.get("/dashboard/kanji-daily");
            setKanjiDaily(res.data);
        } catch (err) {
            console.error("Kanji daily error:", err);
        }
    };

    const filteredData = reportData.map(role => {
        const users = role.users.filter(u =>
            selectedCollector ? u.name === selectedCollector : true
        );

        const roleTotal = users.reduce((sum, u) => sum + u.total, 0);

        return { ...role, users, roleTotal };
    });

    const collectorTotal = reportData
        .flatMap(r => r.users)
        .filter(u => selectedCollector ? u.name === selectedCollector : true)
        .reduce((sum, u) => sum + u.total, 0);

    const fetchDailyReport = async () => {
        try {
            const token = localStorage.getItem("token");

            const res = await API.get(
                `/payments/monthly-role?month=${month}&year=${year}`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            // IMPORTANT: backend returns { success, data }
            setReportData(res.data.data || []);
        } catch (err) {
            console.error("Report error:", err);
        }
    };

    // =========================
    // LOADING
    // =========================

    if (loading) {
        return (
            <div style={styles.loadingContainer}>
                <div style={styles.spinner}></div>
                <p style={styles.loadingText}>Loading Dashboard...</p>
            </div>
        );
    }

    // =========================
    // UI
    // =========================

    return (
        <div style={styles.pageContainer}>
            <div style={styles.header}>
                <h2 style={styles.title}>🕌 Mosque Reports & Analytics</h2>
                <p style={styles.subtitle}>
                    Overview of daily operations and financial collections
                </p>
            </div>


            {/* ===================== */}
            {/* SUMMARY CARDS */}
            {/* ===================== */}

            <div style={styles.summaryGrid}>
                <div style={styles.statCard}>
                    <div style={styles.cardIconWrapper}>🍲</div>
                    <div>
                        <h3 style={styles.cardTitle}>Kanji Today</h3>
                        <h1 style={styles.cardValue}>{stats.kanjiToday}</h1>
                    </div>
                </div>

                <div style={styles.statCard}>
                    <div style={styles.cardIconWrapper}>🐄</div>
                    <div>
                        <h3 style={styles.cardTitle}>Qurban This Year</h3>
                        <h1 style={styles.cardValue}>{stats.qurbanThisYear}</h1>
                    </div>
                </div>
            </div>

            <button
                onClick={sendAllArrears}
                disabled={sendingSMS}
                style={{
                    background: sendingSMS
                        ? "#9ca3af"
                        : "linear-gradient(135deg, #dc2626 0%, #b91c1c 100%)",
                    color: "#ffffff",
                    border: "none",
                    padding: "14px 24px",
                    borderRadius: "10px",
                    cursor: sendingSMS ? "not-allowed" : "pointer",
                    fontWeight: "700",
                    fontSize: "15px",
                    marginBottom: "20px",
                    boxShadow: "0 6px 15px rgba(220,38,38,0.25)"
                }}
            >
                {sendingSMS
                    ? "⏳ Sending SMS..."
                    : "📩 Send All Arrears Reminders"}
            </button>


            <div style={{padding: "20px"}}>

                {/* Pending Count Summary */}
                <div style={{
                    marginBottom: "20px",
                    padding: "20px",
                    borderRadius: "14px",
                    background: "linear-gradient(135deg, #dc2626 0%, #ef4444 100%)",
                    color: "#ffffff",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    flexWrap: "wrap", // ✅ responsive
                    gap: "15px",
                    boxShadow: "0 8px 20px rgba(239,68,68,0.25)"
                }}>
                    <div>
                        <p style={{
                            margin: 0,
                            fontSize: "13px",
                            fontWeight: "700",
                            textTransform: "uppercase",
                            opacity: 0.9
                        }}>
                            Qurban Distribution Pending Families
                        </p>

                        <h2 style={{
                            margin: "5px 0 0 0",
                            fontSize: window.innerWidth < 600 ? "26px" : "32px",
                            fontWeight: "900"
                        }}>
                            {qurbanPending.length}
                        </h2>
                    </div>

                    <div style={{
                        fontSize: window.innerWidth < 600 ? "40px" : "50px",
                        opacity: 0.9
                    }}>
                        ❌
                    </div>
                </div>

                {qurbanPending.length === 0 ? (
                    <div style={{
                        padding: "30px",
                        textAlign: "center",
                        backgroundColor: "#fef2f2",
                        borderRadius: "10px",
                        color: "#991b1b",
                        fontWeight: "600"
                    }}>
                        All families completed Qurban collection.
                    </div>
                ) : (
                    <div style={{
                        overflowX: "auto", // ✅ horizontal scroll for mobile
                        WebkitOverflowScrolling: "touch"
                    }}>
                        <table style={{
                            width: "100%",
                            minWidth: "600px", // ✅ prevents breaking
                            borderCollapse: "collapse",
                            backgroundColor: "#ffffff"
                        }}>
                            <thead>
                            <tr style={{
                                backgroundColor: "#fee2e2"
                            }}>
                                <th style={{
                                    padding: "12px",
                                    textAlign: "left",
                                    fontSize: "14px",
                                    whiteSpace: "nowrap"
                                }}>
                                    Family ID
                                </th>

                                <th style={{
                                    padding: "12px",
                                    textAlign: "left",
                                    fontSize: "14px",
                                    whiteSpace: "nowrap"
                                }}>
                                    Head Name
                                </th>

                                <th style={{
                                    padding: "12px",
                                    textAlign: "left",
                                    fontSize: "14px",
                                    whiteSpace: "nowrap"
                                }}>
                                    Address
                                </th>
                            </tr>
                            </thead>

                            <tbody>
                            {sortedQurbanPending.map((family, i) => (
                                <tr
                                    key={i}
                                    style={{
                                        borderBottom: "1px solid #fee2e2"
                                    }}
                                >
                                    <td style={{
                                        padding: "12px",
                                        fontSize: "14px",
                                        color: "#111827"
                                    }}>
                                        {family.familyId}
                                    </td>

                                    <td style={{
                                        padding: "12px",
                                        fontSize: "14px",
                                        color: "#111827"
                                    }}>
                                        {family.headName}
                                    </td>

                                    <td style={{
                                        padding: "12px",
                                        fontSize: "14px",
                                        color: "#111827"
                                    }}>
                                        {family.address}
                                    </td>
                                </tr>
                            ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* ===================== */}
            {/* KANJI TABLE */}
            {/* ===================== */}

            <div style={styles.tableCard}>
                <div style={styles.tableHeader}>
                    <h3 style={styles.tableTitle}>📅 Kanji Daily History</h3>
                </div>

                <div style={styles.tableWrapper}>
                    <table style={styles.table}>
                        <thead>
                        <tr>
                            <th style={styles.th}>Date</th>
                            <th style={styles.th}>Count</th>
                        </tr>
                        </thead>
                        <tbody>
                        {kanjiDaily.length === 0 ? (
                            <tr>
                                <td colSpan="2" style={styles.emptyState}>
                                    No records
                                </td>
                            </tr>
                        ) : (
                            kanjiDaily.map((item, i) => (
                                <tr key={i}>
                                    <td style={styles.td}>{item._id}</td>
                                    <td style={styles.td}>{item.count}</td>
                                </tr>
                            ))
                        )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* DAILY COLLECTION REPORT */}
            {/* DAILY COLLECTION REPORT */}
            {/* ===================== */}
            <div style={{
                backgroundColor: "#ffffff",
                borderRadius: "16px",
                boxShadow: "0 10px 30px rgba(6, 95, 70, 0.08)",
                border: "2px solid #10b981", // Emerald border
                overflow: "hidden",
                fontFamily: "'Inter', sans-serif"
            }}>
                {/* Deep Emerald Header */}
                <div style={{
                    padding: "24px",
                    background: "linear-gradient(135deg, #064e3b 0%, #065f46 100%)",
                    color: "#ffffff",
                    borderBottom: "4px solid #10b981"
                }}>
                    <h3 style={{
                        margin: 0,
                        fontSize: "22px",
                        fontWeight: "700",
                        display: "flex",
                        alignItems: "center",
                        gap: "12px"
                    }}>
                        <span style={{filter: "drop-shadow(0 2px 4px rgba(0,0,0,0.2))"}}>🕌</span>
                        Collection Report
                    </h3>
                </div>

                <div style={{padding: "24px", backgroundColor: "#f0fdf4"}}> {/* Soft Mint Background */}

                    {/* Filters Row */}
                    <div style={{display: "flex", gap: "12px", marginBottom: "24px", flexWrap: "wrap"}}>
                        <select
                            value={month}
                            onChange={(e) => setMonth(e.target.value)}
                            style={{
                                padding: "12px",
                                borderRadius: "10px",
                                border: "2px solid #a7f3d0",
                                backgroundColor: "#ffffff",
                                color: "#065f46",
                                fontWeight: "600",
                                outline: "none",
                                cursor: "pointer",
                                flex: "1"
                            }}
                        >
                            {[...Array(12)].map((_, i) => (
                                <option key={i} value={i + 1}>
                                    {new Date(0, i).toLocaleString("default", {month: "long"})}
                                </option>
                            ))}
                        </select>

                        <select
                            value={year}
                            onChange={(e) => setYear(e.target.value)}
                            style={{
                                padding: "12px",
                                borderRadius: "10px",
                                border: "2px solid #a7f3d0",
                                backgroundColor: "#ffffff",
                                color: "#065f46",
                                fontWeight: "600",
                                outline: "none",
                                cursor: "pointer",
                                flex: "1"
                            }}
                        >
                            {[2023, 2024, 2025, 2026].map((y) => (
                                <option key={y} value={y}>{y}</option>
                            ))}
                        </select>

                        <select
                            value={selectedCollector}
                            onChange={(e) => setSelectedCollector(e.target.value)}
                            style={{
                                padding: "12px",
                                borderRadius: "10px",
                                border: "2px solid #a7f3d0",
                                backgroundColor: "#ffffff",
                                color: "#065f46",
                                fontWeight: "600",
                                outline: "none",
                                cursor: "pointer",
                                flex: "2"
                            }}
                        >
                            <option value="">👤 All Collectors</option>
                            {[...new Set(reportData.flatMap(r => r.users.map(u => u.name)))].map((name, i) => (
                                <option key={i} value={name}>{name}</option>
                            ))}
                        </select>
                    </div>

                    {/* Data Cards */}
                    {reportData.length === 0 ? (
                        <div style={{
                            textAlign: "center",
                            padding: "60px",
                            color: "#065f46",
                            backgroundColor: "#d1fae5",
                            borderRadius: "12px",
                            border: "2px dashed #6ee7b7"
                        }}>
                            <p style={{fontWeight: "600"}}>No collections recorded for this period.</p>
                        </div>
                    ) : (
                        filteredData.map((role, i) => (
                            <div key={i} style={{
                                marginBottom: "20px",
                                borderRadius: "12px",
                                border: "1px solid #6ee7b7",
                                backgroundColor: "#ffffff",
                                boxShadow: "0 4px 6px rgba(6, 95, 70, 0.05)"
                            }}>
                                <div style={{backgroundColor: "#065f46", padding: "12px 16px", color: "#ffffff"}}>
                                    <h4 style={{
                                        margin: 0,
                                        fontSize: "14px",
                                        textTransform: "uppercase",
                                        fontWeight: "700",
                                        letterSpacing: "1px"
                                    }}>
                                        {role._id.replace('_', ' ')}
                                    </h4>
                                </div>

                                <div style={{padding: "8px 16px"}}>
                                    {role.users.map((u, j) => (
                                        <div key={j} style={{
                                            display: "flex",
                                            justifyContent: "space-between",
                                            padding: "12px 0",
                                            borderBottom: j === role.users.length - 1 ? "none" : "1px solid #ecfdf5",
                                            fontSize: "15px"
                                        }}>
                                            <span style={{color: "#064e3b", fontWeight: "500"}}>{u.name}</span>
                                            <span style={{
                                                fontWeight: "700",
                                                color: "#047857"
                                            }}>Rs. {u.total.toLocaleString()}</span>
                                        </div>
                                    ))}
                                </div>

                                <div style={{
                                    padding: "12px 16px",
                                    backgroundColor: "#ecfdf5",
                                    borderTop: "1px solid #d1fae5",
                                    display: "flex",
                                    justifyContent: "space-between",
                                    fontSize: "14px",
                                    fontWeight: "700",
                                    color: "#065f46"
                                }}>
                                    <span>Category Subtotal</span>
                                    <span>Rs. {role.roleTotal.toLocaleString()}</span>
                                </div>
                            </div>
                        ))
                    )}

                    {/* Emerald Grand Total Box */}
                    <div style={{
                        marginTop: "24px",
                        padding: "24px",
                        background: "linear-gradient(135deg, #10b981 0%, #059669 100%)",
                        borderRadius: "14px",
                        color: "#ffffff",
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        boxShadow: "0 10px 15px -3px rgba(16, 185, 129, 0.3)"
                    }}>
                        <div>
                            <p style={{
                                margin: 0,
                                fontSize: "12px",
                                opacity: 0.9,
                                textTransform: "uppercase",
                                fontWeight: "800",
                                letterSpacing: "0.5px"
                            }}>Grand Total</p>
                            <p style={{margin: 0, fontSize: "14px", fontWeight: "500"}}>Verified Collection Sum</p>
                        </div>
                        <div style={{fontSize: "32px", fontWeight: "900"}}>
                            Rs. {collectorTotal.toLocaleString()}
                        </div>
                    </div>
                </div>
            </div>


        </div>
    );
}

// =========================
// STYLES (UNCHANGED)
// =========================

const styles = {
    pageContainer: {padding: "30px", background: "#f4f7f6"},
    header: {marginBottom: "20px"},
    title: {fontSize: "24px", color: "#065f46"},
    subtitle: {color: "#718096"},

    summaryGrid: {
        display: "flex",
        gap: "20px",
        marginTop: "20px",
        marginBottom: "20px",
    },

    statCard: {
        background: "#fff",
        padding: "20px",
        borderRadius: "10px",
        flex: 1,
    },

    cardIconWrapper: {fontSize: "30px"},
    cardTitle: {fontSize: "14px"},
    cardValue: {fontSize: "28px"},

    tableCard: {
        background: "#fff",
        borderRadius: "10px",
        marginTop: "20px",
    },

    tableHeader: {
        padding: "15px",
        borderBottom: "1px solid #eee",
    },

    tableTitle: {fontSize: "18px"},

    tableWrapper: {padding: "10px"},
    table: {width: "100%"},

    th: {textAlign: "left", padding: "10px"},
    td: {padding: "10px"},

    emptyState: {textAlign: "center", padding: "20px"},

    loadingContainer: {
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        marginTop: "100px",
    },

    spinner: {
        width: "40px",
        height: "40px",
        border: "4px solid #ccc",
        borderTopColor: "#059669",
        borderRadius: "50%",
        animation: "spin 1s linear infinite",
    },

    loadingText: {marginTop: "10px"},
};
import React, { useEffect, useState } from "react";
import { getNashaQRReport } from "../services/nashaQRService";

const NashaReport = () => {
    const [report, setReport] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const loadReport = async () => {
        try {
            setLoading(true);
            setError("");

            const result = await getNashaQRReport();

            setReport(result?.data || {});
        } catch (err) {
            console.error("NASHA REPORT ERROR:", err);

            setError(
                err?.response?.data?.message ||
                err?.message ||
                "Failed to load Nasha report."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadReport();
    }, []);

    // =====================================================
    // LOADING
    // =====================================================

    if (loading) {
        return (
            <div className="rounded-xl border border-gray-200 bg-white p-8 text-center">
                <div className="mx-auto h-6 w-6 animate-spin rounded-full border-2 border-gray-300 border-t-black" />

                <p className="mt-3 text-sm text-gray-500">
                    Loading Nasha report...
                </p>
            </div>
        );
    }

    // =====================================================
    // ERROR
    // =====================================================

    if (error) {
        return (
            <div className="rounded-xl border border-red-200 bg-red-50 p-4">
                <p className="text-sm font-medium text-red-700">
                    {error}
                </p>

                <button
                    type="button"
                    onClick={loadReport}
                    className="mt-3 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
                >
                    Retry
                </button>
            </div>
        );
    }

    if (!report) {
        return null;
    }

    // =====================================================
    // SAFE VALUES
    // =====================================================

    const totalQR = Number(report.totalQR || 0);

    const qrIssued = Number(report.qrIssued || 0);

    const availableQR = Number(
        report.availableQR ??
        Math.max(totalQR - qrIssued, 0)
    );

    const nashaIssued = Number(
        report.nashaIssued || 0
    );

    const pendingNasha = Number(
        report.pendingNasha ??
        Math.max(qrIssued - nashaIssued, 0)
    );

    const todayNasha = Number(
        report.today?.nashaIssued || 0
    );

    const todayAmount = Number(
        report.today?.totalAmount || 0
    );

    const totalAmount = Number(
        report.totalAmount || 0
    );

    // =====================================================
    // REPORT CARDS
    // =====================================================

    const cards = [
        {
            label: "Total QR Codes",
            value: totalQR,
            description: "Generated QR codes",
        },

        {
            label: "QR Issued",
            value: qrIssued,
            description: "QR cards issued to customers",
        },

        {
            label: "Available QR",
            value: availableQR,
            description: "QR cards still available",
        },

        {
            label: "Nasha Issued",
            value: nashaIssued,
            description: "Nasha already collected",
        },

        {
            label: "Pending Nasha",
            value: pendingNasha,
            description: "QR issued but Nasha pending",
        },

        {
            label: "Today's Nasha",
            value: todayNasha,
            description: "Nasha issued today",
        },

        {
            label: "Today's Amount",
            value: `Rs. ${todayAmount.toLocaleString()}`,
            description: "Today's collected amount",
        },

        {
            label: "Total Amount",
            value: `Rs. ${totalAmount.toLocaleString()}`,
            description: "Total recorded amount",
        },
    ];

    // =====================================================
    // UI
    // =====================================================

    return (
        <div className="space-y-6">

            {/* =================================================
                HEADER
            ================================================= */}

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">

                <div>
                    <h2 className="text-xl font-semibold text-gray-900">
                        Nasha Report
                    </h2>

                    <p className="mt-1 text-sm text-gray-500">
                        QR issuing, Nasha issuing and account summary.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={loadReport}
                    disabled={loading}
                    className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                >
                    Refresh
                </button>

            </div>

            {/* =================================================
                SUMMARY CARDS
            ================================================= */}

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">

                {cards.map((card) => (
                    <div
                        key={card.label}
                        className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
                    >

                        <p className="text-sm font-medium text-gray-500">
                            {card.label}
                        </p>

                        <p className="mt-2 text-2xl font-bold text-gray-900">
                            {typeof card.value === "number"
                                ? card.value.toLocaleString()
                                : card.value}
                        </p>

                        <p className="mt-1 text-xs text-gray-400">
                            {card.description}
                        </p>

                    </div>
                ))}

            </div>

            {/* =================================================
                QR STATUS SUMMARY
            ================================================= */}

            <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">

                <h3 className="text-base font-semibold text-gray-900">
                    QR Status
                </h3>

                <div className="mt-4 grid gap-4 sm:grid-cols-3">

                    <div className="rounded-lg bg-gray-50 p-4">
                        <p className="text-sm text-gray-500">
                            Generated
                        </p>

                        <p className="mt-1 text-xl font-bold">
                            {totalQR.toLocaleString()}
                        </p>
                    </div>

                    <div className="rounded-lg bg-gray-50 p-4">
                        <p className="text-sm text-gray-500">
                            QR Issued
                        </p>

                        <p className="mt-1 text-xl font-bold">
                            {qrIssued.toLocaleString()}
                        </p>
                    </div>

                    <div className="rounded-lg bg-gray-50 p-4">
                        <p className="text-sm text-gray-500">
                            Available
                        </p>

                        <p className="mt-1 text-xl font-bold">
                            {availableQR.toLocaleString()}
                        </p>
                    </div>

                </div>

            </div>

            {/* =================================================
                NASHA STATUS
            ================================================= */}

            <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">

                <h3 className="text-base font-semibold text-gray-900">
                    Nasha Status
                </h3>

                <div className="mt-4 grid gap-4 sm:grid-cols-2">

                    <div className="rounded-lg bg-gray-50 p-4">
                        <p className="text-sm text-gray-500">
                            Nasha Issued
                        </p>

                        <p className="mt-1 text-xl font-bold">
                            {nashaIssued.toLocaleString()}
                        </p>
                    </div>

                    <div className="rounded-lg bg-gray-50 p-4">
                        <p className="text-sm text-gray-500">
                            Pending Nasha
                        </p>

                        <p className="mt-1 text-xl font-bold">
                            {pendingNasha.toLocaleString()}
                        </p>
                    </div>

                </div>

            </div>

            {/* =================================================
                TODAY'S ACCOUNTS
            ================================================= */}

            <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">

                <h3 className="text-base font-semibold text-gray-900">
                    Today's Accounts
                </h3>

                <div className="mt-4 grid gap-4 sm:grid-cols-2">

                    <div className="rounded-lg bg-gray-50 p-4">
                        <p className="text-sm text-gray-500">
                            Today's Nasha
                        </p>

                        <p className="mt-1 text-2xl font-bold text-gray-900">
                            {todayNasha.toLocaleString()}
                        </p>
                    </div>

                    <div className="rounded-lg bg-gray-50 p-4">
                        <p className="text-sm text-gray-500">
                            Today's Collection
                        </p>

                        <p className="mt-1 text-2xl font-bold text-gray-900">
                            Rs. {todayAmount.toLocaleString()}
                        </p>
                    </div>

                </div>

            </div>

        </div>
    );
};

export default NashaReport;
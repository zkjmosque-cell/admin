import React, { useEffect, useRef, useState } from "react";
import { Html5Qrcode } from "html5-qrcode";
import toast from "react-hot-toast";

import {
    scanNashaTicket,
    issueNasha,
} from "../services/nashaApi";

export default function NashaScanner() {

    const scannerRef = useRef(null);

    const [scanning, setScanning] = useState(false);
    const [loading, setLoading] = useState(false);
    const [issuing, setIssuing] = useState(false);

    const [ticket, setTicket] = useState(null);

    const [issueQuantity, setIssueQuantity] = useState(1);

    // =====================================================
    // START SCANNER
    // =====================================================

    const startScanner = async () => {

        try {

            setTicket(null);
            setScanning(true);

            const scanner = new Html5Qrcode(
                "nasha-qr-reader"
            );

            scannerRef.current = scanner;

            await scanner.start(
                {
                    facingMode: "environment",
                },
                {
                    fps: 10,
                    qrbox: {
                        width: 250,
                        height: 250,
                    },
                },
                async (decodedText) => {

                    console.log(
                        "QR scanned:",
                        decodedText
                    );

                    await stopScanner();

                    await handleQRCode(
                        decodedText
                    );
                },
                () => {
                    // Ignore QR scanning errors
                }
            );

        } catch (error) {

            console.error(
                "Camera error:",
                error
            );

            setScanning(false);

            toast.error(
                "Unable to access camera. Please allow camera permission."
            );
        }
    };

    // =====================================================
    // STOP SCANNER
    // =====================================================

    const stopScanner = async () => {

        try {

            if (
                scannerRef.current &&
                scannerRef.current.isScanning
            ) {

                await scannerRef.current.stop();

                await scannerRef.current.clear();
            }

        } catch (error) {

            console.error(
                "Stop scanner error:",
                error
            );
        }

        scannerRef.current = null;

        setScanning(false);
    };

    // =====================================================
    // PROCESS QR
    // =====================================================

    const handleQRCode = async (qrValue) => {

        try {

            setLoading(true);

            let token = qrValue;

            // =================================================
            // If QR contains a full URL
            // Example:
            // https://zkjm.lk/nasha/scan/ABC123
            // =================================================

            try {

                const url = new URL(qrValue);

                const parts =
                    url.pathname
                        .split("/")
                        .filter(Boolean);

                const scanIndex =
                    parts.indexOf("scan");

                if (
                    scanIndex !== -1 &&
                    parts[scanIndex + 1]
                ) {

                    token =
                        parts[
                        scanIndex + 1
                            ];
                }

            } catch {
                // QR contains token directly
            }

            console.log(
                "Nasha Token:",
                token
            );

            // =================================================
            // CALL BACKEND
            // =================================================

            const data =
                await scanNashaTicket(token);

            console.log(
                "Nasha ticket:",
                data
            );

            /*
             * Your API function already returns
             * response.data
             *
             * Therefore DON'T use:
             *
             * data.data
             */

            const ticketData =
                data?.ticket ||
                data?.data ||
                data;

            setTicket(ticketData);

            toast.success(
                "Nasha ticket verified"
            );

        } catch (error) {

            console.error(
                "QR verification error:",
                error
            );

            toast.error(
                error?.response?.data?.message ||
                error?.message ||
                "Invalid or expired Nasha ticket"
            );

        } finally {

            setLoading(false);
        }
    };

    // =====================================================
    // ISSUE NASHA
    // =====================================================

    const handleIssue = async () => {

        if (!ticket) {
            return;
        }

        const ticketId =
            ticket._id ||
            ticket.id;

        if (!ticketId) {

            toast.error(
                "Ticket ID not found"
            );

            return;
        }

        const ordered =
            Number(
                ticket.nashaQuantity ??
                ticket.quantity ??
                0
            );

        const issued =
            Number(
                ticket.issuedQuantity ??
                ticket.nashaIssued ??
                0
            );

        const remaining =
            Number(
                ticket.nashaRemaining ??
                ticket.remainingQuantity ??
                Math.max(
                    ordered - issued,
                    0
                )
            );

        if (
            issueQuantity <= 0 ||
            issueQuantity > remaining
        ) {

            toast.error(
                `Maximum available Nasha: ${remaining}`
            );

            return;
        }

        try {

            setIssuing(true);

            const data =
                await issueNasha(
                    ticketId,
                    issueQuantity
                );

            /*
             * issueNasha() already returns
             * response.data
             */

            const updatedTicket =
                data?.ticket ||
                data?.data ||
                data;

            setTicket(
                updatedTicket
            );

            toast.success(
                `${issueQuantity} Nasha issued successfully`
            );

            setIssueQuantity(1);

        } catch (error) {

            console.error(
                "Issue Nasha error:",
                error
            );

            toast.error(
                error?.response?.data?.message ||
                error?.message ||
                "Failed to issue Nasha"
            );

        } finally {

            setIssuing(false);
        }
    };

    // =====================================================
    // CLEANUP
    // =====================================================

    useEffect(() => {

        return () => {

            if (
                scannerRef.current &&
                scannerRef.current.isScanning
            ) {

                scannerRef.current
                    .stop()
                    .catch(() => {});
            }

        };

    }, []);

    // =====================================================
    // FORMAT MONEY
    // =====================================================

    const formatAmount = (amount) => {

        return Number(
            amount || 0
        ).toLocaleString(
            "en-LK",
            {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
            }
        );
    };

    // =====================================================
    // TICKET VALUES
    // =====================================================

    const ordered =
        Number(
            ticket?.nashaQuantity ??
            ticket?.quantity ??
            0
        );

    const issued =
        Number(
            ticket?.issuedQuantity ??
            ticket?.nashaIssued ??
            0
        );

    const remaining =
        Number(
            ticket?.nashaRemaining ??
            ticket?.remainingQuantity ??
            Math.max(
                ordered - issued,
                0
            )
        );

    // =====================================================
    // RENDER
    // =====================================================

    return (

        <div className="min-h-screen bg-gray-50 p-4 md:p-6">

            <div className="mx-auto max-w-3xl">

                {/* ================================================= */}
                {/* PAGE HEADER */}
                {/* ================================================= */}

                <div className="mb-6">

                    <h1 className="text-2xl font-bold text-gray-900">
                        Nasha QR Scanner
                    </h1>

                    <p className="mt-1 text-sm text-gray-500">
                        Scan the QR code printed on
                        the Nasha ticket.
                    </p>

                </div>

                {/* ================================================= */}
                {/* SCANNER */}
                {/* ================================================= */}

                {!ticket && (

                    <div className="rounded-2xl bg-white p-5 shadow-sm border border-gray-200">

                        <div
                            id="nasha-qr-reader"
                            className="mx-auto w-full max-w-md overflow-hidden rounded-xl"
                        />

                        {!scanning && !loading && (

                            <div className="text-center">

                                <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-green-50 text-3xl">
                                    QR
                                </div>

                                <h2 className="text-lg font-semibold text-gray-900">
                                    Scan Nasha Ticket
                                </h2>

                                <p className="mt-2 text-sm text-gray-500">
                                    Tap the button below
                                    to open your camera.
                                </p>

                                <button
                                    onClick={
                                        startScanner
                                    }
                                    className="mt-6 rounded-lg bg-green-600 px-6 py-3 font-semibold text-white hover:bg-green-700"
                                >
                                    Open Camera
                                </button>

                            </div>
                        )}

                        {scanning && (

                            <div className="mt-5 text-center">

                                <p className="text-sm font-medium text-green-600">
                                    Camera is active
                                </p>

                                <button
                                    onClick={
                                        stopScanner
                                    }
                                    className="mt-3 rounded-lg border border-red-300 px-5 py-2 text-sm font-medium text-red-600 hover:bg-red-50"
                                >
                                    Stop Camera
                                </button>

                            </div>
                        )}

                        {loading && (

                            <div className="py-6 text-center">

                                <div className="mx-auto h-6 w-6 animate-spin rounded-full border-2 border-gray-300 border-t-green-600" />

                                <p className="mt-3 text-sm text-gray-500">
                                    Verifying ticket...
                                </p>

                            </div>
                        )}

                    </div>
                )}

                {/* ================================================= */}
                {/* TICKET DETAILS */}
                {/* ================================================= */}

                {ticket && (

                    <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">

                        {/* HEADER */}

                        <div className="border-b p-5">

                            <div className="flex items-center justify-between">

                                <div>

                                    <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                                        Nasha Ticket
                                    </p>

                                    <h2 className="mt-1 text-xl font-bold text-gray-900">
                                        {ticket.ticketNo ||
                                            ticket.ticketNumber ||
                                            "Nasha Ticket"}
                                    </h2>

                                </div>

                                <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-bold text-green-700">
                                    VERIFIED
                                </span>

                            </div>

                        </div>

                        {/* CUSTOMER DETAILS */}

                        <div className="grid gap-4 p-5 sm:grid-cols-2">

                            <div className="rounded-xl bg-gray-50 p-4">

                                <p className="text-xs uppercase text-gray-400">
                                    Name
                                </p>

                                <p className="mt-1 text-lg font-semibold text-gray-900">
                                    {ticket.name ||
                                        ticket.customerName ||
                                        "-"}
                                </p>

                            </div>

                            <div className="rounded-xl bg-gray-50 p-4">

                                <p className="text-xs uppercase text-gray-400">
                                    Paid Amount
                                </p>

                                <p className="mt-1 text-lg font-semibold text-gray-900">
                                    Rs.{" "}
                                    {formatAmount(
                                        ticket.amountPaid ??
                                        ticket.amount
                                    )}
                                </p>

                            </div>

                        </div>

                        {/* NASHA STATISTICS */}

                        <div className="grid grid-cols-3 gap-3 px-5">

                            <div className="rounded-xl border p-4 text-center">

                                <p className="text-xs text-gray-500">
                                    Ordered
                                </p>

                                <p className="mt-1 text-2xl font-bold text-gray-900">
                                    {ordered}
                                </p>

                            </div>

                            <div className="rounded-xl border p-4 text-center">

                                <p className="text-xs text-gray-500">
                                    Issued
                                </p>

                                <p className="mt-1 text-2xl font-bold text-green-600">
                                    {issued}
                                </p>

                            </div>

                            <div className="rounded-xl border p-4 text-center">

                                <p className="text-xs text-gray-500">
                                    Remaining
                                </p>

                                <p className="mt-1 text-2xl font-bold text-orange-600">
                                    {remaining}
                                </p>

                            </div>

                        </div>

                        {/* ISSUE */}

                        {remaining > 0 && (

                            <div className="mt-6 border-t p-5">

                                <h3 className="font-semibold text-gray-900">
                                    Issue Nasha
                                </h3>

                                <p className="mt-1 text-sm text-gray-500">
                                    Select how many Nasha
                                    to issue.
                                </p>

                                <div className="mt-4 flex gap-3">

                                    <select
                                        value={
                                            issueQuantity
                                        }
                                        onChange={(e) =>
                                            setIssueQuantity(
                                                Number(
                                                    e.target.value
                                                )
                                            )
                                        }
                                        className="rounded-lg border border-gray-300 bg-white px-4 py-3"
                                    >

                                        {Array.from(
                                            {
                                                length:
                                                remaining,
                                            },
                                            (_, i) =>
                                                i + 1
                                        ).map(
                                            (number) => (

                                                <option
                                                    key={
                                                        number
                                                    }
                                                    value={
                                                        number
                                                    }
                                                >
                                                    {number}
                                                </option>

                                            )
                                        )}

                                    </select>

                                    <button
                                        onClick={
                                            handleIssue
                                        }
                                        disabled={
                                            issuing
                                        }
                                        className="flex-1 rounded-lg bg-green-600 px-5 py-3 font-semibold text-white hover:bg-green-700 disabled:opacity-50"
                                    >

                                        {issuing
                                            ? "Issuing..."
                                            : `Issue ${issueQuantity} Nasha`}

                                    </button>

                                </div>

                            </div>
                        )}

                        {/* FULLY ISSUED */}

                        {remaining === 0 && (

                            <div className="m-5 rounded-xl bg-green-50 p-4 text-center">

                                <p className="font-semibold text-green-700">
                                    All Nasha has been issued
                                </p>

                                <p className="mt-1 text-sm text-green-600">
                                    No remaining quantity.
                                </p>

                            </div>
                        )}

                        {/* SCAN AGAIN */}

                        <div className="border-t p-5">

                            <button
                                onClick={() => {

                                    setTicket(null);

                                    setIssueQuantity(1);

                                }}
                                className="w-full rounded-lg border border-gray-300 px-5 py-3 font-semibold text-gray-700 hover:bg-gray-50"
                            >
                                Scan Another Ticket
                            </button>

                        </div>

                    </div>
                )}

            </div>

        </div>
    );
}
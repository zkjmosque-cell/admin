import React, { useState } from "react";
import {
    scanNashaQR,
    issueQR,
    issueNasha,
    cleanNashaQRToken,
} from "../services/nashaQRService";

const NashaQRScanner = () => {
    const [token, setToken] = useState("");
    const [qr, setQr] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const handleScan = async () => {
        setError("");
        setSuccess("");
        setQr(null);

        try {
            const cleanToken = cleanNashaQRToken(token);

            setLoading(true);

            const response = await scanNashaQR(cleanToken);

            const data = response?.data || response;

            setQr(data);
        } catch (err) {
            setError(
                err?.response?.data?.message ||
                err?.message ||
                "Invalid or unavailable Nasha QR code."
            );
        } finally {
            setLoading(false);
        }
    };

    const handleIssueQR = async () => {
        if (!qr?._id) return;

        try {
            setLoading(true);
            setError("");
            setSuccess("");

            const response = await issueQR(qr._id);

            setQr(response?.data || response);

            setSuccess("QR issued successfully.");
        } catch (err) {
            setError(
                err?.response?.data?.message ||
                err?.message ||
                "Failed to issue QR."
            );
        } finally {
            setLoading(false);
        }
    };

    const handleIssueNasha = async () => {
        if (!qr?._id) return;

        try {
            setLoading(true);
            setError("");
            setSuccess("");

            const response = await issueNasha(qr._id);

            setQr(response?.data || response);

            setSuccess("Nasha issued successfully.");
        } catch (err) {
            setError(
                err?.response?.data?.message ||
                err?.message ||
                "Failed to issue Nasha."
            );
        } finally {
            setLoading(false);
        }
    };

    const handleClear = () => {
        setToken("");
        setQr(null);
        setError("");
        setSuccess("");
    };

    return (
        <div className="mx-auto w-full max-w-xl">

            <div className="mb-6">
                <h1 className="text-2xl font-semibold text-gray-900">
                    Nasha QR Scanner
                </h1>

                <p className="mt-1 text-sm text-gray-500">
                    Scan a Nasha QR code to issue the QR or Nasha.
                </p>
            </div>

            {/* SCAN */}

            <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">

                <label className="mb-2 block text-sm font-medium text-gray-700">
                    Scan QR Code
                </label>

                <div className="flex gap-2">

                    <input
                        type="text"
                        value={token}
                        onChange={(e) =>
                            setToken(e.target.value)
                        }
                        onKeyDown={(e) => {
                            if (e.key === "Enter") {
                                handleScan();
                            }
                        }}
                        placeholder="Scan QR token..."
                        disabled={loading}
                        autoFocus
                        className="flex-1 rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-green-500 focus:ring-2 focus:ring-green-100"
                    />

                    <button
                        type="button"
                        onClick={handleScan}
                        disabled={
                            loading ||
                            !token.trim()
                        }
                        className="rounded-lg bg-green-700 px-5 py-3 text-sm font-medium text-white hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {loading
                            ? "Checking..."
                            : "Scan"}
                    </button>

                </div>

                {/* ERROR */}

                {error && (
                    <div className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3">
                        <p className="text-sm text-red-700">
                            {error}
                        </p>
                    </div>
                )}

                {/* SUCCESS */}

                {success && (
                    <div className="mt-4 rounded-lg border border-green-200 bg-green-50 p-3">
                        <p className="text-sm text-green-700">
                            {success}
                        </p>
                    </div>
                )}
            </div>


            {/* QR RESULT */}

            {qr && (
                <div className="mt-5 rounded-xl border border-gray-200 bg-white p-6 shadow-sm">

                    <h2 className="text-lg font-semibold text-gray-900">
                        QR Status
                    </h2>

                    <div className="mt-4 rounded-lg bg-gray-50 p-4">

                        <div className="flex items-center justify-between">
                            <span className="text-sm text-gray-500">
                                QR Number
                            </span>

                            <span className="font-medium text-gray-900">
                                {qr.qrNumber || "-"}
                            </span>
                        </div>

                        <div className="mt-3 flex items-center justify-between">
                            <span className="text-sm text-gray-500">
                                QR Status
                            </span>

                            <span
                                className={`rounded-full px-3 py-1 text-xs font-medium ${
                                    qr.qrIssued
                                        ? "bg-green-100 text-green-700"
                                        : "bg-yellow-100 text-yellow-700"
                                }`}
                            >
                                {qr.qrIssued
                                    ? "QR ISSUED"
                                    : "AVAILABLE"}
                            </span>
                        </div>

                        <div className="mt-3 flex items-center justify-between">
                            <span className="text-sm text-gray-500">
                                Nasha Status
                            </span>

                            <span
                                className={`rounded-full px-3 py-1 text-xs font-medium ${
                                    qr.nashaIssued
                                        ? "bg-green-100 text-green-700"
                                        : "bg-yellow-100 text-yellow-700"
                                }`}
                            >
                                {qr.nashaIssued
                                    ? "NASHA ISSUED"
                                    : "PENDING"}
                            </span>
                        </div>

                    </div>


                    {/* ISSUE QR */}

                    {!qr.qrIssued &&
                        !qr.nashaIssued && (
                            <button
                                type="button"
                                onClick={handleIssueQR}
                                disabled={loading}
                                className="mt-5 w-full rounded-lg bg-black px-5 py-3 text-sm font-medium text-white hover:bg-gray-800 disabled:opacity-50"
                            >
                                {loading
                                    ? "Processing..."
                                    : "Issue QR"}
                            </button>
                        )}


                    {/* ISSUE NASHA */}

                    {qr.qrIssued &&
                        !qr.nashaIssued && (
                            <button
                                type="button"
                                onClick={handleIssueNasha}
                                disabled={loading}
                                className="mt-5 w-full rounded-lg bg-green-700 px-5 py-3 text-sm font-medium text-white hover:bg-green-800 disabled:opacity-50"
                            >
                                {loading
                                    ? "Processing..."
                                    : "Issue Nasha"}
                            </button>
                        )}


                    {/* COMPLETED */}

                    {qr.qrIssued &&
                        qr.nashaIssued && (
                            <div className="mt-5 rounded-lg border border-green-200 bg-green-50 p-4 text-center">
                                <p className="font-medium text-green-700">
                                    Nasha Already Issued
                                </p>

                                <p className="mt-1 text-sm text-green-600">
                                    This QR has already been completely used.
                                </p>
                            </div>
                        )}


                    <button
                        type="button"
                        onClick={handleClear}
                        disabled={loading}
                        className="mt-3 w-full rounded-lg border border-gray-300 bg-white px-5 py-3 text-sm font-medium text-gray-700 hover:bg-gray-50"
                    >
                        Scan Another QR
                    </button>

                </div>
            )}

        </div>
    );
};

export default NashaQRScanner;
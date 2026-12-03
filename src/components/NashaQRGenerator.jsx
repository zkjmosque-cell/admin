import React, { useState } from "react";
import { generateNashaQRs } from "../services/nashaQRService";

const MAX_QR_PER_BATCH = 5000;

const NashaQRGenerator = ({ onGenerated }) => {
    const [quantity, setQuantity] = useState(100);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const handleQuantityChange = (event) => {
        const value = event.target.value;

        // Allow empty field while typing
        if (value === "") {
            setQuantity("");
            return;
        }

        const numericValue = Number(value);

        if (!Number.isInteger(numericValue)) {
            return;
        }

        setQuantity(numericValue);
        setError("");
        setSuccess("");
    };

    const handleGenerate = async () => {
        setError("");
        setSuccess("");

        const value = Number(quantity);

        // ---------------------------------------------
        // VALIDATION
        // ---------------------------------------------

        if (!Number.isInteger(value) || value <= 0) {
            setError("Please enter a valid QR quantity.");
            return;
        }

        if (value > MAX_QR_PER_BATCH) {
            setError(
                `Maximum ${MAX_QR_PER_BATCH.toLocaleString()} QR codes can be generated in one batch.`
            );
            return;
        }

        try {
            setLoading(true);

            const result = await generateNashaQRs(value);

            // ---------------------------------------------
            // SUCCESS
            // ---------------------------------------------

            const generatedCount =
                result?.data?.count ??
                result?.count ??
                value;

            setSuccess(
                `${Number(generatedCount).toLocaleString()} QR codes generated successfully.`
            );

            // Notify parent component
            onGenerated?.(result);

            // Reset quantity
            setQuantity(100);
        } catch (err) {
            console.error(
                "GENERATE NASHA QR ERROR:",
                err
            );

            const message =
                err?.response?.data?.message ||
                err?.message ||
                "Failed to generate QR codes.";

            setError(message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            {/* =====================================================
                HEADER
            ===================================================== */}

            <div className="mb-5">
                <h2 className="text-lg font-semibold text-gray-900">
                    Generate Nasha QR Codes
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                    Generate bulk QR codes that can be printed,
                    separated and issued to customers.
                </p>
            </div>

            {/* =====================================================
                FORM
            ===================================================== */}

            <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
                {/* QUANTITY */}

                <div>
                    <label
                        htmlFor="nasha-qr-quantity"
                        className="mb-1.5 block text-sm font-medium text-gray-700"
                    >
                        QR Quantity
                    </label>

                    <input
                        id="nasha-qr-quantity"
                        type="number"
                        min="1"
                        max={MAX_QR_PER_BATCH}
                        step="1"
                        value={quantity}
                        disabled={loading}
                        onChange={handleQuantityChange}
                        placeholder="100"
                        className="w-44 rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none transition focus:border-gray-500 focus:ring-2 focus:ring-gray-200 disabled:bg-gray-100"
                    />

                    <p className="mt-1 text-xs text-gray-400">
                        Maximum{" "}
                        {MAX_QR_PER_BATCH.toLocaleString()}{" "}
                        per batch
                    </p>
                </div>

                {/* GENERATE BUTTON */}

                <button
                    type="button"
                    disabled={
                        loading ||
                        !quantity ||
                        Number(quantity) <= 0
                    }
                    onClick={handleGenerate}
                    className="rounded-lg bg-black px-5 py-2.5 text-sm font-medium text-white transition hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-50"
                >
                    {loading ? (
                        <span className="flex items-center gap-2">
                            <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />

                            Generating...
                        </span>
                    ) : (
                        "Generate QR Codes"
                    )}
                </button>
            </div>

            {/* =====================================================
                ERROR
            ===================================================== */}

            {error && (
                <div className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3">
                    <p className="text-sm font-medium text-red-700">
                        {error}
                    </p>
                </div>
            )}

            {/* =====================================================
                SUCCESS
            ===================================================== */}

            {success && (
                <div className="mt-4 rounded-lg border border-green-200 bg-green-50 p-3">
                    <p className="text-sm font-medium text-green-700">
                        {success}
                    </p>
                </div>
            )}
        </div>
    );
};

export default NashaQRGenerator;
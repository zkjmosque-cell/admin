import React from "react";

const NashaQRTable = ({
                          qrs = [],
                          selectedIds = [],
                          onSelect,
                          onSelectAll,
                          loading = false,
                      }) => {
    // =====================================================
    // SELECTION
    // =====================================================

    const selectableQrs = qrs.filter(
        (qr) => !qr.qrIssued && !qr.nashaIssued
    );

    const allSelected =
        selectableQrs.length > 0 &&
        selectableQrs.every((qr) =>
            selectedIds.includes(qr._id)
        );

    const handleSelectAll = () => {
        onSelectAll?.(allSelected);
    };

    // =====================================================
    // STATUS BADGES
    // =====================================================

    const getQRStatus = (qr) => {
        if (qr.qrIssued) {
            return {
                label: "QR ISSUED",
                className:
                    "bg-green-100 text-green-700",
            };
        }

        return {
            label: "AVAILABLE",
            className:
                "bg-gray-100 text-gray-700",
        };
    };

    const getNashaStatus = (qr) => {
        if (qr.nashaIssued) {
            return {
                label: "NASHA ISSUED",
                className:
                    "bg-green-100 text-green-700",
            };
        }

        if (qr.qrIssued) {
            return {
                label: "NASHA PENDING",
                className:
                    "bg-yellow-100 text-yellow-700",
            };
        }

        return {
            label: "NOT AVAILABLE",
            className:
                "bg-gray-100 text-gray-500",
        };
    };

    // =====================================================
    // LOADING
    // =====================================================

    if (loading) {
        return (
            <div className="rounded-xl border border-gray-200 bg-white p-10 text-center shadow-sm">
                <div className="flex flex-col items-center justify-center gap-3">
                    <div className="h-6 w-6 animate-spin rounded-full border-2 border-gray-300 border-t-black" />

                    <p className="text-sm text-gray-500">
                        Loading QR codes...
                    </p>
                </div>
            </div>
        );
    }

    // =====================================================
    // TABLE
    // =====================================================

    return (
        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">

            <div className="overflow-x-auto">

                <table className="w-full min-w-[1100px] text-sm">

                    {/* =================================================
                        HEADER
                    ================================================= */}

                    <thead className="border-b bg-gray-50">

                    <tr>

                        {/* SELECT */}

                        <th className="w-12 px-4 py-3 text-left">

                            <input
                                type="checkbox"
                                checked={allSelected}
                                disabled={
                                    selectableQrs.length === 0
                                }
                                onChange={handleSelectAll}
                                className="h-4 w-4 rounded border-gray-300"
                            />

                        </th>

                        {/* QR NUMBER */}

                        <th className="px-4 py-3 text-left font-semibold text-gray-700">
                            QR Number
                        </th>

                        {/* CUSTOMER */}

                        <th className="px-4 py-3 text-left font-semibold text-gray-700">
                            Customer
                        </th>

                        {/* MOBILE */}

                        <th className="px-4 py-3 text-left font-semibold text-gray-700">
                            Mobile
                        </th>

                        {/* QR STATUS */}

                        <th className="px-4 py-3 text-left font-semibold text-gray-700">
                            QR Status
                        </th>

                        {/* NASHA STATUS */}

                        <th className="px-4 py-3 text-left font-semibold text-gray-700">
                            Nasha Status
                        </th>

                        {/* AMOUNT */}

                        <th className="px-4 py-3 text-left font-semibold text-gray-700">
                            Amount
                        </th>

                        {/* QUANTITY */}

                        <th className="px-4 py-3 text-left font-semibold text-gray-700">
                            Nasha Qty
                        </th>

                        {/* PRINTED */}

                        <th className="px-4 py-3 text-left font-semibold text-gray-700">
                            Printed
                        </th>

                    </tr>

                    </thead>

                    {/* =================================================
                        BODY
                    ================================================= */}

                    <tbody>

                    {qrs.length === 0 ? (

                        <tr>

                            <td
                                colSpan="10"
                                className="px-4 py-12 text-center"
                            >

                                <div className="flex flex-col items-center">

                                    <p className="font-medium text-gray-700">
                                        No QR codes found
                                    </p>

                                    <p className="mt-1 text-sm text-gray-400">
                                        Generate QR codes to see them here.
                                    </p>

                                </div>

                            </td>

                        </tr>

                    ) : (

                        qrs.map((qr) => {

                            const qrStatus =
                                getQRStatus(qr);

                            const nashaStatus =
                                getNashaStatus(qr);

                            const selected =
                                selectedIds.includes(
                                    qr._id
                                );

                            const isLocked =
                                qr.qrIssued ||
                                qr.nashaIssued;

                            return (
                                <tr
                                    key={qr._id}
                                    className={`border-b last:border-b-0 transition ${
                                        selected
                                            ? "bg-gray-50"
                                            : "hover:bg-gray-50"
                                    }`}
                                >

                                    {/* =================================================
                                            SELECT
                                        ================================================= */}

                                    <td className="px-4 py-3">

                                        <input
                                            type="checkbox"
                                            checked={selected}
                                            disabled={isLocked}
                                            onChange={() =>
                                                onSelect?.(
                                                    qr._id
                                                )
                                            }
                                            className="h-4 w-4 rounded border-gray-300 disabled:cursor-not-allowed disabled:opacity-40"
                                        />

                                    </td>

                                    {/* =================================================
                                            QR NUMBER
                                        ================================================= */}

                                    <td className="px-4 py-3">

                                        <div className="font-medium text-gray-900">
                                            {qr.qrNumber}
                                        </div>

                                        {qr.token && (
                                            <div className="mt-0.5 text-xs text-gray-400">
                                                {qr.token}
                                            </div>
                                        )}

                                    </td>

                                    {/* =================================================
                                            CUSTOMER
                                        ================================================= */}

                                    <td className="px-4 py-3">

                                        {qr.customerName ? (
                                            <span className="font-medium text-gray-700">
                                                    {qr.customerName}
                                                </span>
                                        ) : (
                                            <span className="text-gray-400">
                                                    -
                                                </span>
                                        )}

                                    </td>

                                    {/* =================================================
                                            MOBILE
                                        ================================================= */}

                                    <td className="px-4 py-3">

                                        {qr.customerMobile ? (
                                            qr.customerMobile
                                        ) : (
                                            <span className="text-gray-400">
                                                    -
                                                </span>
                                        )}

                                    </td>

                                    {/* =================================================
                                            QR STATUS
                                        ================================================= */}

                                    <td className="px-4 py-3">

                                            <span
                                                className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${qrStatus.className}`}
                                            >
                                                {qrStatus.label}
                                            </span>

                                        {qr.qrIssuedAt && (
                                            <div className="mt-1 text-xs text-gray-400">
                                                {new Date(
                                                    qr.qrIssuedAt
                                                ).toLocaleDateString()}
                                            </div>
                                        )}

                                    </td>

                                    {/* =================================================
                                            NASHA STATUS
                                        ================================================= */}

                                    <td className="px-4 py-3">

                                            <span
                                                className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${nashaStatus.className}`}
                                            >
                                                {nashaStatus.label}
                                            </span>

                                        {qr.nashaIssuedAt && (
                                            <div className="mt-1 text-xs text-gray-400">
                                                {new Date(
                                                    qr.nashaIssuedAt
                                                ).toLocaleDateString()}
                                            </div>
                                        )}

                                    </td>

                                    {/* =================================================
                                            AMOUNT
                                        ================================================= */}

                                    <td className="px-4 py-3">

                                        {qr.amountPaid !== undefined &&
                                        qr.amountPaid !== null ? (
                                            <span className="font-medium text-gray-700">
                                                    Rs.{" "}
                                                {Number(
                                                    qr.amountPaid
                                                ).toLocaleString()}
                                                </span>
                                        ) : (
                                            <span className="text-gray-400">
                                                    -
                                                </span>
                                        )}

                                    </td>

                                    {/* =================================================
                                            NASHA QUANTITY
                                        ================================================= */}

                                    <td className="px-4 py-3">

                                            <span className="font-medium text-gray-700">
                                                {qr.nashaQuantity || 1}
                                            </span>

                                    </td>

                                    {/* =================================================
                                            PRINT STATUS
                                        ================================================= */}

                                    <td className="px-4 py-3">

                                        {qr.printed ? (

                                            <span className="inline-flex rounded-full bg-blue-100 px-2.5 py-1 text-xs font-semibold text-blue-700">
                                                    PRINTED
                                                </span>

                                        ) : (

                                            <span className="inline-flex rounded-full bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-600">
                                                    NOT PRINTED
                                                </span>

                                        )}

                                    </td>

                                </tr>
                            );
                        })

                    )}

                    </tbody>

                </table>

            </div>

            {/* =====================================================
                FOOTER
            ===================================================== */}

            {qrs.length > 0 && (
                <div className="border-t bg-gray-50 px-4 py-3">

                    <div className="flex flex-col gap-2 text-xs text-gray-500 sm:flex-row sm:items-center sm:justify-between">

                        <span>
                            Total QR Codes:{" "}
                            <strong className="text-gray-700">
                                {qrs.length.toLocaleString()}
                            </strong>
                        </span>

                        <span>
                            Selected:{" "}
                            <strong className="text-gray-700">
                                {selectedIds.length.toLocaleString()}
                            </strong>
                        </span>

                    </div>

                </div>
            )}

        </div>
    );
};

export default NashaQRTable;
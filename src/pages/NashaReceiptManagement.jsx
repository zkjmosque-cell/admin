import React, {
    useEffect,
    useState,
} from "react";

import NashaReceiptForm
    from "../components/NashaReceiptForm";

import {
    createNashaReceipt,
    getNashaReceipts,
    getNashaReceiptSummary,
} from "../services/nashaReceiptService";

import { useNavigate } from "react-router-dom";

const NashaReceiptManagement = () => {

    const navigate = useNavigate();

    const [receipts, setReceipts] =
        useState([]);

    const [summary, setSummary] =
        useState({
            totalReceipts: 0,
            totalAmount: 0,
            totalNashaAccount: 0,
        });

    const [loading, setLoading] =
        useState(true);

    const [formLoading, setFormLoading] =
        useState(false);

    const [error, setError] =
        useState("");

    const [search, setSearch] =
        useState("");


    // =====================================================
    // LOAD DATA
    // =====================================================

    const loadData = async () => {

        try {

            setLoading(true);

            setError("");

            const [
                receiptResult,
                summaryResult,
            ] = await Promise.all([

                getNashaReceipts({
                    page: 1,
                    limit: 100,
                    search,
                }),

                getNashaReceiptSummary(),

            ]);

            setReceipts(
                receiptResult?.data || []
            );

            setSummary(
                summaryResult?.data || {
                    totalReceipts: 0,
                    totalAmount: 0,
                    totalNashaAccount: 0,
                }
            );

        } catch (err) {

            console.error(
                "LOAD NASHA RECEIPTS ERROR:",
                err
            );

            setError(
                err?.response?.data?.message ||
                err?.message ||
                "Failed to load Nasha receipts."
            );

        } finally {

            setLoading(false);

        }
    };


    useEffect(() => {
        loadData();
    }, [search]);


    // =====================================================
    // CREATE RECEIPT
    // =====================================================

    const handleCreateReceipt =
        async (data) => {

            try {

                setFormLoading(true);

                setError("");

                const result =
                    await createNashaReceipt(
                        data
                    );

                if (result?.data) {

                    // Immediately add receipt
                    setReceipts(
                        (previous) => [
                            result.data,
                            ...previous,
                        ]
                    );

                    // Open separate print page
                    window.open(
                        `/nasha-receipts/${result.data._id}/print`,
                        "_blank",
                        "width=900,height=900"
                    );
                }

                // Reload summary
                const summaryResult =
                    await getNashaReceiptSummary();

                setSummary(
                    summaryResult?.data || {
                        totalReceipts: 0,
                        totalAmount: 0,
                        totalNashaAccount: 0,
                    }
                );

                return result;

            } catch (err) {

                console.error(
                    "CREATE NASHA RECEIPT ERROR:",
                    err
                );

                setError(
                    err?.response?.data?.message ||
                    err?.message ||
                    "Failed to create receipt."
                );

                throw err;

            } finally {

                setFormLoading(false);

            }
        };


    // =====================================================
    // PRINT EXISTING RECEIPT
    // =====================================================

    const handlePrint =
        (receiptId) => {

            window.open(
                `/nasha-receipts/${receiptId}/print`,
                "_blank",
                "width=900,height=900"
            );
        };


    // =====================================================
    // FORMAT AMOUNT
    // =====================================================

    const formatAmount =
        (amount) => {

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
    // RENDER
    // =====================================================

    return (
        <div className="mx-auto max-w-7xl space-y-6 p-4 md:p-6">

            {/* HEADER */}

            <div>

                <h1 className="text-2xl font-bold text-gray-900">
                    Nasha Receipt Management
                </h1>

                <p className="mt-1 text-sm text-gray-500">
                    Issue and manage Nasha receipts without QR codes.
                </p>

            </div>


            {/* ERROR */}

            {error && (

                <div className="rounded-lg border border-red-200 bg-red-50 p-4">

                    <p className="text-sm text-red-700">
                        {error}
                    </p>

                </div>

            )}


            {/* FORM */}

            <NashaReceiptForm
                onSubmit={handleCreateReceipt}
                loading={formLoading}
            />


            {/* SUMMARY */}

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">

                {/* TOTAL RECEIPTS */}

                <div className="rounded-xl border bg-white p-5 shadow-sm">

                    <p className="text-sm text-gray-500">
                        Total Receipts
                    </p>

                    <p className="mt-2 text-2xl font-bold text-gray-900">
                        {Number(
                            summary.totalReceipts || 0
                        ).toLocaleString()}
                    </p>

                </div>


                {/* TOTAL AMOUNT */}

                <div className="rounded-xl border bg-white p-5 shadow-sm">

                    <p className="text-sm text-gray-500">
                        Total Amount
                    </p>

                    <p className="mt-2 text-2xl font-bold text-gray-900">
                        Rs.{" "}
                        {formatAmount(
                            summary.totalAmount
                        )}
                    </p>

                </div>


                {/* TOTAL NASHA */}

                <div className="rounded-xl border bg-white p-5 shadow-sm">

                    <p className="text-sm text-gray-500">
                        Total Nasha Account
                    </p>

                    <p className="mt-2 text-2xl font-bold text-gray-900">
                        {Number(
                            summary.totalNashaAccount || 0
                        ).toLocaleString()}
                    </p>

                </div>

            </div>


            {/* RECEIPT LIST */}

            <div className="overflow-hidden rounded-xl border bg-white shadow-sm">

                {/* LIST HEADER */}

                <div className="flex flex-col gap-3 border-b p-5 md:flex-row md:items-center md:justify-between">

                    <div>

                        <h2 className="font-semibold text-gray-900">
                            Issued Receipts
                        </h2>

                        <p className="text-xs text-gray-500">
                            View and print previous Nasha receipts.
                        </p>

                    </div>


                    <div className="flex gap-2">

                        <input
                            type="text"
                            value={search}
                            onChange={(e) =>
                                setSearch(
                                    e.target.value
                                )
                            }
                            placeholder="Search receipt or customer..."
                            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-green-500 md:w-64"
                        />

                        <button
                            type="button"
                            onClick={loadData}
                            className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium hover:bg-gray-50"
                        >
                            Refresh
                        </button>

                    </div>

                </div>


                {/* LOADING */}

                {loading ? (

                    <div className="p-10 text-center text-sm text-gray-500">
                        Loading receipts...
                    </div>

                ) : receipts.length === 0 ? (

                    <div className="p-10 text-center text-sm text-gray-500">
                        No Nasha receipts found.
                    </div>

                ) : (

                    <div className="overflow-x-auto">

                        <table className="w-full min-w-[800px] text-sm">

                            <thead className="border-b bg-gray-50">

                            <tr>

                                <th className="px-5 py-3 text-left">
                                    Receipt No
                                </th>

                                <th className="px-5 py-3 text-left">
                                    Customer
                                </th>

                                <th className="px-5 py-3 text-left">
                                    Nasha Account
                                </th>

                                <th className="px-5 py-3 text-left">
                                    Amount
                                </th>

                                <th className="px-5 py-3 text-left">
                                    Date
                                </th>

                                <th className="px-5 py-3 text-right">
                                    Action
                                </th>

                            </tr>

                            </thead>


                            <tbody>

                            {receipts.map(
                                (receipt) => (

                                    <tr
                                        key={
                                            receipt._id
                                        }
                                        className="border-b last:border-b-0 hover:bg-gray-50"
                                    >

                                        <td className="px-5 py-3 font-medium">
                                            {
                                                receipt.receiptNo
                                            }
                                        </td>

                                        <td className="px-5 py-3">
                                            {
                                                receipt.customerName
                                            }
                                        </td>

                                        <td className="px-5 py-3">
                                            {
                                                receipt.nashaAccount
                                            }
                                        </td>

                                        <td className="px-5 py-3 font-semibold">
                                            Rs.{" "}
                                            {formatAmount(
                                                receipt.amountPaid
                                            )}
                                        </td>

                                        <td className="px-5 py-3 text-gray-500">

                                            {receipt.paymentDate
                                                ? new Date(
                                                    receipt.paymentDate
                                                ).toLocaleString()
                                                : "-"}

                                        </td>

                                        <td className="px-5 py-3 text-right">

                                            <button
                                                type="button"
                                                onClick={() =>
                                                    handlePrint(
                                                        receipt._id
                                                    )
                                                }
                                                className="rounded-lg bg-black px-4 py-2 text-xs font-semibold text-white hover:bg-gray-800"
                                            >
                                                Print
                                            </button>

                                        </td>

                                    </tr>

                                )
                            )}

                            </tbody>

                        </table>

                    </div>

                )}

            </div>

        </div>
    );
};

export default NashaReceiptManagement;
import React, {
    useCallback,
    useEffect,
    useState,
} from "react";

import {
    createNashaReceipt,
    getNashaReceipts,
    getNashaReceiptSummary,
} from "../services/nashaReceiptService";

const NashaReceiptManager = () => {
    // =====================================================
    // FORM STATE
    // =====================================================

    const [customerName, setCustomerName] =
        useState("");

    const [nashaAccount, setNashaAccount] =
        useState("");

    const [amountPaid, setAmountPaid] =
        useState("");

    const [notes, setNotes] =
        useState("");

    // =====================================================
    // DATA STATE
    // =====================================================

    const [receipts, setReceipts] =
        useState([]);

    const [summary, setSummary] =
        useState({
            totalReceipts: 0,
            totalAmount: 0,
            totalNashaAccount: 0,
        });

    // =====================================================
    // SEARCH / PAGINATION
    // =====================================================

    const [search, setSearch] =
        useState("");

    const [page, setPage] =
        useState(1);

    const [pagination, setPagination] =
        useState({
            page: 1,
            limit: 50,
            total: 0,
            pages: 1,
        });

    // =====================================================
    // LOADING STATE
    // =====================================================

    const [loading, setLoading] =
        useState(true);

    const [saving, setSaving] =
        useState(false);

    // =====================================================
    // MESSAGE STATE
    // =====================================================

    const [error, setError] =
        useState("");

    const [success, setSuccess] =
        useState("");


    // =====================================================
    // LOAD RECEIPTS
    // =====================================================

    const loadReceipts =
        useCallback(
            async () => {
                try {
                    setLoading(true);
                    setError("");

                    const result =
                        await getNashaReceipts({
                            page,
                            limit: 50,
                            search,
                        });

                    setReceipts(
                        result?.data || []
                    );

                    setPagination(
                        result?.pagination || {
                            page,
                            limit: 50,
                            total: 0,
                            pages: 1,
                        }
                    );
                } catch (err) {
                    console.error(
                        "LOAD NASHA RECEIPTS ERROR:",
                        err
                    );

                    setError(
                        err?.response?.data
                            ?.message ||
                        err?.message ||
                        "Failed to load Nasha receipts."
                    );
                } finally {
                    setLoading(false);
                }
            },
            [page, search]
        );


    // =====================================================
    // LOAD SUMMARY
    // =====================================================

    const loadSummary =
        useCallback(
            async () => {
                try {
                    const result =
                        await getNashaReceiptSummary();

                    setSummary(
                        result?.data || {
                            totalReceipts: 0,
                            totalAmount: 0,
                            totalNashaAccount: 0,
                        }
                    );
                } catch (err) {
                    console.error(
                        "LOAD NASHA RECEIPT SUMMARY ERROR:",
                        err
                    );

                    setError(
                        err?.response?.data
                            ?.message ||
                        err?.message ||
                        "Failed to load receipt summary."
                    );
                }
            },
            []
        );


    // =====================================================
    // LOAD ALL DATA
    // =====================================================

    const loadData =
        useCallback(
            async () => {
                await Promise.all([
                    loadReceipts(),
                    loadSummary(),
                ]);
            },
            [
                loadReceipts,
                loadSummary,
            ]
        );


    // =====================================================
    // INITIAL LOAD
    // =====================================================

    useEffect(() => {
        loadData();
    }, [loadData]);


    // =====================================================
    // FORM SUBMIT
    // =====================================================

    const handleSubmit =
        async (event) => {
            event.preventDefault();

            setError("");
            setSuccess("");

            const name =
                customerName.trim();

            const account =
                Number(nashaAccount);

            const amount =
                Number(amountPaid);

            // -------------------------------------------------
            // VALIDATION
            // -------------------------------------------------

            if (!name) {
                setError(
                    "Customer name is required."
                );

                return;
            }

            if (
                !Number.isInteger(
                    account
                ) ||
                account < 1
            ) {
                setError(
                    "Please enter a valid Nasha account."
                );

                return;
            }

            if (
                !Number.isFinite(
                    amount
                ) ||
                amount < 0
            ) {
                setError(
                    "Please enter a valid amount."
                );

                return;
            }

            try {
                setSaving(true);

                const result =
                    await createNashaReceipt({
                        customerName:
                        name,

                        nashaAccount:
                        account,

                        amountPaid:
                        amount,

                        notes,
                    });

                const receipt =
                    result?.data;

                setSuccess(
                    receipt?.receiptNo
                        ? `Receipt ${receipt.receiptNo} issued successfully.`
                        : "Nasha receipt issued successfully."
                );

                // -------------------------------------------------
                // RESET FORM
                // -------------------------------------------------

                setCustomerName("");
                setNashaAccount("");
                setAmountPaid("");
                setNotes("");

                // -------------------------------------------------
                // GO TO FIRST PAGE
                // -------------------------------------------------

                setPage(1);

                // -------------------------------------------------
                // REFRESH DATA
                // -------------------------------------------------

                await Promise.all([
                    getNashaReceipts({
                        page: 1,
                        limit: 50,
                        search,
                    }).then(
                        (result) => {
                            setReceipts(
                                result?.data ||
                                []
                            );

                            setPagination(
                                result?.pagination ||
                                {}
                            );
                        }
                    ),

                    loadSummary(),
                ]);
            } catch (err) {
                console.error(
                    "CREATE NASHA RECEIPT ERROR:",
                    err
                );

                setError(
                    err?.response?.data
                        ?.message ||
                    err?.message ||
                    "Failed to issue Nasha receipt."
                );
            } finally {
                setSaving(false);
            }
        };


    // =====================================================
    // SEARCH
    // =====================================================

    const handleSearch =
        (event) => {
            setSearch(
                event.target.value
            );

            setPage(1);
            setError("");
        };


    // =====================================================
    // REFRESH
    // =====================================================

    const handleRefresh =
        async () => {
            setError("");
            setSuccess("");

            await loadData();
        };


    // =====================================================
    // FORMAT CURRENCY
    // =====================================================

    const formatCurrency =
        (value) => {
            return `Rs. ${Number(
                value || 0
            ).toLocaleString()}`;
        };


    // =====================================================
    // FORMAT DATE
    // =====================================================

    const formatDate =
        (value) => {
            if (!value) {
                return "-";
            }

            return new Date(
                value
            ).toLocaleString();
        };


    // =====================================================
    // RENDER
    // =====================================================

    return (
        <div className="space-y-5">

            {/* =================================================
                HEADER
            ================================================= */}

            <div>
                <h2 className="text-lg font-semibold text-gray-900">
                    Nasha Receipts
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                    Issue Nasha receipts without using QR codes.
                </p>
            </div>


            {/* =================================================
                SUMMARY CARDS
            ================================================= */}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">

                {/* TOTAL RECEIPTS */}

                <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
                    <p className="text-sm text-gray-500">
                        Total Receipts
                    </p>

                    <p className="mt-2 text-2xl font-bold text-gray-900">
                        {Number(
                            summary.totalReceipts ||
                            0
                        ).toLocaleString()}
                    </p>
                </div>


                {/* TOTAL AMOUNT */}

                <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
                    <p className="text-sm text-gray-500">
                        Total Amount
                    </p>

                    <p className="mt-2 text-2xl font-bold text-gray-900">
                        {formatCurrency(
                            summary.totalAmount
                        )}
                    </p>
                </div>


                {/* TOTAL NASHA */}

                <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
                    <p className="text-sm text-gray-500">
                        Total Nasha Account
                    </p>

                    <p className="mt-2 text-2xl font-bold text-gray-900">
                        {Number(
                            summary.totalNashaAccount ||
                            0
                        ).toLocaleString()}
                    </p>
                </div>

            </div>


            {/* =================================================
                ISSUE RECEIPT
            ================================================= */}

            <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">

                <div className="mb-5">

                    <h3 className="text-base font-semibold text-gray-900">
                        Issue Nasha Receipt
                    </h3>

                    <p className="mt-1 text-sm text-gray-500">
                        Create a Nasha receipt directly without assigning a QR.
                    </p>

                </div>


                <form
                    onSubmit={
                        handleSubmit
                    }
                    className="space-y-4"
                >

                    {/* FIRST ROW */}

                    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">

                        {/* CUSTOMER */}

                        <div>
                            <label
                                htmlFor="nasha-customer-name"
                                className="mb-1.5 block text-sm font-medium text-gray-700"
                            >
                                Customer Name
                            </label>

                            <input
                                id="nasha-customer-name"
                                type="text"
                                value={
                                    customerName
                                }
                                disabled={
                                    saving
                                }
                                onChange={(
                                    event
                                ) =>
                                    setCustomerName(
                                        event.target.value
                                    )
                                }
                                placeholder="Enter customer name"
                                maxLength={150}
                                className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none transition focus:border-gray-500 focus:ring-2 focus:ring-gray-200 disabled:bg-gray-100"
                            />
                        </div>


                        {/* NASHA ACCOUNT */}

                        <div>
                            <label
                                htmlFor="nasha-account"
                                className="mb-1.5 block text-sm font-medium text-gray-700"
                            >
                                Nasha Account
                            </label>

                            <input
                                id="nasha-account"
                                type="number"
                                min="1"
                                step="1"
                                value={
                                    nashaAccount
                                }
                                disabled={
                                    saving
                                }
                                onChange={(
                                    event
                                ) =>
                                    setNashaAccount(
                                        event.target.value
                                    )
                                }
                                placeholder="Enter Nasha account"
                                className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none transition focus:border-gray-500 focus:ring-2 focus:ring-gray-200 disabled:bg-gray-100"
                            />
                        </div>


                        {/* AMOUNT */}

                        <div>
                            <label
                                htmlFor="nasha-amount"
                                className="mb-1.5 block text-sm font-medium text-gray-700"
                            >
                                Amount
                            </label>

                            <input
                                id="nasha-amount"
                                type="number"
                                min="0"
                                step="0.01"
                                value={
                                    amountPaid
                                }
                                disabled={
                                    saving
                                }
                                onChange={(
                                    event
                                ) =>
                                    setAmountPaid(
                                        event.target.value
                                    )
                                }
                                placeholder="Enter amount"
                                className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none transition focus:border-gray-500 focus:ring-2 focus:ring-gray-200 disabled:bg-gray-100"
                            />
                        </div>

                    </div>


                    {/* NOTES */}

                    <div>

                        <label
                            htmlFor="nasha-notes"
                            className="mb-1.5 block text-sm font-medium text-gray-700"
                        >
                            Notes
                        </label>

                        <input
                            id="nasha-notes"
                            type="text"
                            value={notes}
                            disabled={saving}
                            onChange={(
                                event
                            ) =>
                                setNotes(
                                    event.target.value
                                )
                            }
                            placeholder="Optional notes"
                            maxLength={500}
                            className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none transition focus:border-gray-500 focus:ring-2 focus:ring-gray-200 disabled:bg-gray-100"
                        />

                    </div>


                    {/* BUTTON */}

                    <div className="flex justify-end">

                        <button
                            type="submit"
                            disabled={
                                saving
                            }
                            className="rounded-lg bg-black px-6 py-2.5 text-sm font-medium text-white transition hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {saving ? (
                                <span className="flex items-center gap-2">

                                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />

                                    Issuing...

                                </span>
                            ) : (
                                "Issue Nasha Receipt"
                            )}
                        </button>

                    </div>

                </form>


                {/* ERROR */}

                {error && (
                    <div className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3">
                        <p className="text-sm font-medium text-red-700">
                            {error}
                        </p>
                    </div>
                )}


                {/* SUCCESS */}

                {success && (
                    <div className="mt-4 rounded-lg border border-green-200 bg-green-50 p-3">
                        <p className="text-sm font-medium text-green-700">
                            {success}
                        </p>
                    </div>
                )}

            </div>


            {/* =================================================
                RECEIPT LIST
            ================================================= */}

            <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">

                {/* HEADER */}

                <div className="flex flex-col gap-3 border-b border-gray-200 p-5 sm:flex-row sm:items-center sm:justify-between">

                    <div>

                        <h3 className="font-semibold text-gray-900">
                            Issued Receipts
                        </h3>

                        <p className="mt-1 text-sm text-gray-500">
                            {pagination.total || 0} receipt
                            {pagination.total === 1
                                ? ""
                                : "s"}
                        </p>

                    </div>


                    <div className="flex gap-2">

                        {/* SEARCH */}

                        <input
                            type="text"
                            value={search}
                            onChange={
                                handleSearch
                            }
                            placeholder="Search receipt or customer..."
                            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-gray-500 focus:ring-2 focus:ring-gray-200 sm:w-64"
                        />


                        {/* REFRESH */}

                        <button
                            type="button"
                            onClick={
                                handleRefresh
                            }
                            disabled={
                                loading
                            }
                            className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                        >
                            Refresh
                        </button>

                    </div>

                </div>


                {/* TABLE */}

                {loading ? (
                    <div className="p-10 text-center text-sm text-gray-500">
                        Loading Nasha receipts...
                    </div>
                ) : receipts.length === 0 ? (
                    <div className="p-10 text-center">

                        <p className="text-sm font-medium text-gray-600">
                            No Nasha receipts found.
                        </p>

                        <p className="mt-1 text-xs text-gray-400">
                            Issued receipts will appear here.
                        </p>

                    </div>
                ) : (
                    <div className="overflow-x-auto">

                        <table className="w-full min-w-[750px] text-sm">

                            <thead className="border-b border-gray-200 bg-gray-50">

                            <tr>

                                <th className="px-5 py-3 text-left font-medium text-gray-600">
                                    Receipt No
                                </th>

                                <th className="px-5 py-3 text-left font-medium text-gray-600">
                                    Customer
                                </th>

                                <th className="px-5 py-3 text-left font-medium text-gray-600">
                                    Nasha Account
                                </th>

                                <th className="px-5 py-3 text-left font-medium text-gray-600">
                                    Amount
                                </th>

                                <th className="px-5 py-3 text-left font-medium text-gray-600">
                                    Date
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
                                        className="border-b border-gray-100 last:border-b-0 hover:bg-gray-50"
                                    >

                                        <td className="px-5 py-3 font-medium text-gray-900">
                                            {
                                                receipt.receiptNo
                                            }
                                        </td>

                                        <td className="px-5 py-3 text-gray-700">
                                            {
                                                receipt.customerName
                                            }
                                        </td>

                                        <td className="px-5 py-3 text-gray-700">
                                            {
                                                receipt.nashaAccount
                                            }
                                        </td>

                                        <td className="px-5 py-3 font-medium text-gray-900">
                                            {formatCurrency(
                                                receipt.amountPaid
                                            )}
                                        </td>

                                        <td className="px-5 py-3 text-gray-500">
                                            {formatDate(
                                                receipt.paymentDate
                                            )}
                                        </td>

                                    </tr>
                                )
                            )}

                            </tbody>

                        </table>

                    </div>
                )}


                {/* PAGINATION */}

                {!loading &&
                    receipts.length > 0 &&
                    pagination.pages > 1 && (
                        <div className="flex items-center justify-between border-t border-gray-200 px-5 py-4">

                            <p className="text-sm text-gray-500">
                                Page{" "}
                                {pagination.page}{" "}
                                of{" "}
                                {pagination.pages}
                            </p>


                            <div className="flex gap-2">

                                <button
                                    type="button"
                                    disabled={
                                        page <=
                                        1
                                    }
                                    onClick={() =>
                                        setPage(
                                            (current) =>
                                                Math.max(
                                                    current -
                                                    1,
                                                    1
                                                )
                                        )
                                    }
                                    className="rounded-lg border border-gray-300 px-3 py-2 text-sm hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                                >
                                    Previous
                                </button>


                                <button
                                    type="button"
                                    disabled={
                                        page >=
                                        pagination.pages
                                    }
                                    onClick={() =>
                                        setPage(
                                            (current) =>
                                                Math.min(
                                                    current +
                                                    1,
                                                    pagination.pages
                                                )
                                        )
                                    }
                                    className="rounded-lg border border-gray-300 px-3 py-2 text-sm hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                                >
                                    Next
                                </button>

                            </div>

                        </div>
                    )}

            </div>

        </div>
    );
};

export default NashaReceiptManager;
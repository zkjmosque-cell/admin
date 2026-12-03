import React, { useEffect, useState } from "react";
import toast from "react-hot-toast";

import {
    getNashaReport,
    getNashaTickets,
} from "../services/nashaApi";

export default function NashaReport() {
    const [summary, setSummary] = useState({
        totalTickets: 0,
        totalAmountPaid: 0,
        totalNashaOrdered: 0,
        totalNashaIssued: 0,
        totalNashaRemaining: 0,
    });

    const [tickets, setTickets] = useState([]);

    const [loading, setLoading] = useState(false);

    const [filters, setFilters] = useState({
        from: "",
        to: "",
        search: "",
        status: "",
    });

    const loadReport = async () => {
        try {
            setLoading(true);

            const params = {};

            if (filters.from) {
                params.from = filters.from;
            }

            if (filters.to) {
                params.to = filters.to;
            }

            const [reportResponse, ticketsResponse] =
                await Promise.all([
                    getNashaReport(params),

                    getNashaTickets({
                        ...params,
                        search: filters.search || undefined,
                        status: filters.status || undefined,
                        page: 1,
                        limit: 100,
                    }),
                ]);

            setSummary(
                reportResponse.data || {
                    totalTickets: 0,
                    totalAmountPaid: 0,
                    totalNashaOrdered: 0,
                    totalNashaIssued: 0,
                    totalNashaRemaining: 0,
                }
            );

            setTickets(
                ticketsResponse.data || []
            );
        } catch (error) {
            console.error(
                "Nasha report error:",
                error
            );

            toast.error(
                error.response?.data?.message ||
                "Failed to load Nasha report"
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadReport();
    }, []);

    const handleFilterChange = (event) => {
        const { name, value } = event.target;

        setFilters((previous) => ({
            ...previous,
            [name]: value,
        }));
    };

    const handleSearch = (event) => {
        event.preventDefault();

        loadReport();
    };

    const clearFilters = () => {
        setFilters({
            from: "",
            to: "",
            search: "",
            status: "",
        });

        setTimeout(() => {
            loadReport();
        }, 0);
    };

    const formatCurrency = (amount) => {
        return Number(amount || 0).toLocaleString(
            "en-LK",
            {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
            }
        );
    };

    const formatDate = (date) => {
        if (!date) {
            return "-";
        }

        return new Date(date).toLocaleDateString(
            "en-LK",
            {
                year: "numeric",
                month: "short",
                day: "numeric",
            }
        );
    };

    const getStatusClass = (status) => {
        switch (status) {
            case "ISSUED":
                return "bg-green-100 text-green-700";

            case "PARTIALLY_ISSUED":
                return "bg-yellow-100 text-yellow-700";

            case "NOT_ISSUED":
                return "bg-blue-100 text-blue-700";

            case "CANCELLED":
                return "bg-red-100 text-red-700";

            default:
                return "bg-gray-100 text-gray-700";
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 p-4 md:p-6">

            {/* ================================================= */}
            {/* HEADER */}
            {/* ================================================= */}

            <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">

                <div>
                    <h1 className="text-2xl md:text-3xl font-bold text-gray-900">
                        Nasha Report
                    </h1>

                    <p className="mt-1 text-sm text-gray-500">
                        Monitor Nasha payments, orders
                        and issued quantities.
                    </p>
                </div>

                <button
                    onClick={loadReport}
                    disabled={loading}
                    className="rounded-lg bg-gray-900 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-50"
                >
                    {loading
                        ? "Loading..."
                        : "Refresh Report"}
                </button>

            </div>

            {/* ================================================= */}
            {/* SUMMARY CARDS */}
            {/* ================================================= */}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">

                {/* Tickets */}

                <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">

                    <p className="text-sm font-medium text-gray-500">
                        Total Tickets
                    </p>

                    <p className="mt-2 text-3xl font-bold text-gray-900">
                        {summary.totalTickets}
                    </p>

                    <p className="mt-1 text-xs text-gray-400">
                        Nasha payment tickets
                    </p>

                </div>

                {/* Amount */}

                <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">

                    <p className="text-sm font-medium text-gray-500">
                        Total Amount
                    </p>

                    <p className="mt-2 text-2xl font-bold text-gray-900">
                        Rs.{" "}
                        {formatCurrency(
                            summary.totalAmountPaid
                        )}
                    </p>

                    <p className="mt-1 text-xs text-gray-400">
                        Total payments received
                    </p>

                </div>

                {/* Ordered */}

                <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">

                    <p className="text-sm font-medium text-gray-500">
                        Nasha Ordered
                    </p>

                    <p className="mt-2 text-3xl font-bold text-gray-900">
                        {summary.totalNashaOrdered}
                    </p>

                    <p className="mt-1 text-xs text-gray-400">
                        Total quantity ordered
                    </p>

                </div>

                {/* Issued */}

                <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">

                    <p className="text-sm font-medium text-gray-500">
                        Nasha Issued
                    </p>

                    <p className="mt-2 text-3xl font-bold text-green-600">
                        {summary.totalNashaIssued}
                    </p>

                    <p className="mt-1 text-xs text-gray-400">
                        Already distributed
                    </p>

                </div>

                {/* Remaining */}

                <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">

                    <p className="text-sm font-medium text-gray-500">
                        Nasha Remaining
                    </p>

                    <p className="mt-2 text-3xl font-bold text-orange-600">
                        {summary.totalNashaRemaining}
                    </p>

                    <p className="mt-1 text-xs text-gray-400">
                        Yet to be issued
                    </p>

                </div>

            </div>

            {/* ================================================= */}
            {/* FILTERS */}
            {/* ================================================= */}

            <div className="mt-6 rounded-xl border border-gray-200 bg-white p-5 shadow-sm">

                <form
                    onSubmit={handleSearch}
                    className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-5"
                >

                    {/* From */}

                    <div>
                        <label className="mb-2 block text-sm font-medium text-gray-700">
                            From Date
                        </label>

                        <input
                            type="date"
                            name="from"
                            value={filters.from}
                            onChange={
                                handleFilterChange
                            }
                            className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-gray-900"
                        />
                    </div>

                    {/* To */}

                    <div>
                        <label className="mb-2 block text-sm font-medium text-gray-700">
                            To Date
                        </label>

                        <input
                            type="date"
                            name="to"
                            value={filters.to}
                            onChange={
                                handleFilterChange
                            }
                            className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-gray-900"
                        />
                    </div>

                    {/* Search */}

                    <div>
                        <label className="mb-2 block text-sm font-medium text-gray-700">
                            Search
                        </label>

                        <input
                            type="text"
                            name="search"
                            value={filters.search}
                            onChange={
                                handleFilterChange
                            }
                            placeholder="Name / Ticket No."
                            className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-gray-900"
                        />
                    </div>

                    {/* Status */}

                    <div>
                        <label className="mb-2 block text-sm font-medium text-gray-700">
                            Status
                        </label>

                        <select
                            name="status"
                            value={filters.status}
                            onChange={
                                handleFilterChange
                            }
                            className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-gray-900"
                        >
                            <option value="">
                                All Status
                            </option>

                            <option value="NOT_ISSUED">
                                Not Issued
                            </option>

                            <option value="PARTIALLY_ISSUED">
                                Partially Issued
                            </option>

                            <option value="ISSUED">
                                Issued
                            </option>

                            <option value="CANCELLED">
                                Cancelled
                            </option>
                        </select>
                    </div>

                    {/* Buttons */}

                    <div className="flex items-end gap-2">

                        <button
                            type="submit"
                            disabled={loading}
                            className="flex-1 rounded-lg bg-gray-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-gray-800 disabled:opacity-50"
                        >
                            Search
                        </button>

                        <button
                            type="button"
                            onClick={
                                clearFilters
                            }
                            className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
                        >
                            Clear
                        </button>

                    </div>

                </form>

            </div>

            {/* ================================================= */}
            {/* TABLE */}
            {/* ================================================= */}

            <div className="mt-6 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">

                <div className="flex items-center justify-between border-b border-gray-200 px-5 py-4">

                    <div>
                        <h2 className="text-lg font-semibold text-gray-900">
                            Nasha Tickets
                        </h2>

                        <p className="text-sm text-gray-500">
                            {tickets.length} ticket
                            {tickets.length !== 1
                                ? "s"
                                : ""}
                        </p>
                    </div>

                </div>

                {loading ? (

                    <div className="flex items-center justify-center py-16">

                        <div className="text-sm text-gray-500">
                            Loading Nasha report...
                        </div>

                    </div>

                ) : tickets.length === 0 ? (

                    <div className="flex flex-col items-center justify-center py-16">

                        <div className="mb-3 text-4xl">
                            —
                        </div>

                        <p className="font-medium text-gray-700">
                            No Nasha tickets found
                        </p>

                        <p className="mt-1 text-sm text-gray-500">
                            Try changing your filters.
                        </p>

                    </div>

                ) : (

                    <div className="overflow-x-auto">

                        <table className="w-full min-w-[1000px]">

                            <thead>
                            <tr className="border-b border-gray-200 bg-gray-50">

                                <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                                    Ticket
                                </th>

                                <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                                    Name
                                </th>

                                <th className="px-5 py-3 text-right text-xs font-semibold uppercase tracking-wide text-gray-500">
                                    Paid
                                </th>

                                <th className="px-5 py-3 text-center text-xs font-semibold uppercase tracking-wide text-gray-500">
                                    Ordered
                                </th>

                                <th className="px-5 py-3 text-center text-xs font-semibold uppercase tracking-wide text-gray-500">
                                    Issued
                                </th>

                                <th className="px-5 py-3 text-center text-xs font-semibold uppercase tracking-wide text-gray-500">
                                    Remaining
                                </th>

                                <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                                    Status
                                </th>

                                <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                                    Date
                                </th>

                            </tr>
                            </thead>

                            <tbody>

                            {tickets.map(
                                (ticket) => {

                                    const remaining =
                                        Math.max(
                                            Number(
                                                ticket.nashaQuantity
                                            ) -
                                            Number(
                                                ticket.issuedQuantity
                                            ),
                                            0
                                        );

                                    return (
                                        <tr
                                            key={
                                                ticket.id
                                            }
                                            className="border-b border-gray-100 hover:bg-gray-50"
                                        >

                                            {/* Ticket */}

                                            <td className="px-5 py-4">

                                                    <span className="font-semibold text-gray-900">
                                                        {
                                                            ticket.ticketNo
                                                        }
                                                    </span>

                                            </td>

                                            {/* Name */}

                                            <td className="px-5 py-4">

                                                    <span className="font-medium text-gray-800">
                                                        {
                                                            ticket.name
                                                        }
                                                    </span>

                                            </td>

                                            {/* Amount */}

                                            <td className="px-5 py-4 text-right">

                                                    <span className="font-medium text-gray-800">
                                                        Rs.{" "}
                                                        {formatCurrency(
                                                            ticket.amountPaid
                                                        )}
                                                    </span>

                                            </td>

                                            {/* Ordered */}

                                            <td className="px-5 py-4 text-center">

                                                    <span className="font-semibold text-gray-900">
                                                        {
                                                            ticket.nashaQuantity
                                                        }
                                                    </span>

                                            </td>

                                            {/* Issued */}

                                            <td className="px-5 py-4 text-center">

                                                    <span className="font-semibold text-green-600">
                                                        {
                                                            ticket.issuedQuantity
                                                        }
                                                    </span>

                                            </td>

                                            {/* Remaining */}

                                            <td className="px-5 py-4 text-center">

                                                    <span
                                                        className={`font-semibold ${
                                                            remaining >
                                                            0
                                                                ? "text-orange-600"
                                                                : "text-gray-400"
                                                        }`}
                                                    >
                                                        {
                                                            remaining
                                                        }
                                                    </span>

                                            </td>

                                            {/* Status */}

                                            <td className="px-5 py-4">

                                                    <span
                                                        className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${getStatusClass(
                                                            ticket.status
                                                        )}`}
                                                    >
                                                        {ticket.status
                                                            ?.replace(
                                                                /_/g,
                                                                " "
                                                            )}
                                                    </span>

                                            </td>

                                            {/* Date */}

                                            <td className="px-5 py-4 text-sm text-gray-500">

                                                {formatDate(
                                                    ticket.paymentDate
                                                )}

                                            </td>

                                        </tr>
                                    );
                                }
                            )}

                            </tbody>

                        </table>

                    </div>
                )}

            </div>

        </div>
    );
}
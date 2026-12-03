import React from "react";

const NashaReceiptTable = ({
                               receipts = [],
                               loading = false,
                               onRefresh,
                           }) => {
    if (loading) {
        return (
            <div className="rounded-xl border bg-white p-8 text-center text-gray-500">
                Loading receipts...
            </div>
        );
    }

    return (
        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">

            <div className="flex items-center justify-between border-b px-5 py-4">

                <div>
                    <h2 className="font-semibold text-gray-900">
                        Receipt List
                    </h2>

                    <p className="text-sm text-gray-500">
                        Nasha payment receipts
                    </p>
                </div>

                <button
                    type="button"
                    onClick={onRefresh}
                    className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium hover:bg-gray-50"
                >
                    Refresh
                </button>

            </div>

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

                    {receipts.length === 0 ? (
                        <tr>
                            <td
                                colSpan="6"
                                className="px-5 py-10 text-center text-gray-500"
                            >
                                No receipts found.
                            </td>
                        </tr>
                    ) : (
                        receipts.map(
                            (receipt) => (
                                <tr
                                    key={
                                        receipt._id
                                    }
                                    className="border-b last:border-b-0"
                                >
                                    <td className="px-5 py-4 font-medium">
                                        {receipt.receiptNo ||
                                            "-"}
                                    </td>

                                    <td className="px-5 py-4">
                                        {receipt.customerName ||
                                            "-"}
                                    </td>

                                    <td className="px-5 py-4">
                                        {receipt.nashaAccount ||
                                            "-"}
                                    </td>

                                    <td className="px-5 py-4 font-medium">
                                        Rs.{" "}
                                        {Number(
                                            receipt.amount ||
                                            0
                                        ).toLocaleString()}
                                    </td>

                                    <td className="px-5 py-4">
                                        {receipt.createdAt
                                            ? new Date(
                                                receipt.createdAt
                                            ).toLocaleString()
                                            : "-"}
                                    </td>

                                    <td className="px-5 py-4 text-right">

                                        <button
                                            type="button"
                                            onClick={() =>
                                                window.open(
                                                    `/nasha-receipts/${receipt._id}/print`,
                                                    "_blank"
                                                )
                                            }
                                            className="rounded-lg border border-gray-300 px-3 py-2 text-xs font-medium hover:bg-gray-50"
                                        >
                                            Print
                                        </button>

                                    </td>
                                </tr>
                            )
                        )
                    )}

                    </tbody>

                </table>

            </div>

        </div>
    );
};

export default NashaReceiptTable;
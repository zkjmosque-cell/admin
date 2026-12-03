import React from "react";

const NashaReceiptList = ({
                              receipts = [],
                              loading = false,
                              onPrint,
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

            <div className="overflow-x-auto">

                <table className="w-full min-w-[800px] text-sm">

                    <thead className="border-b bg-gray-50">

                    <tr>

                        <th className="px-4 py-3 text-left">
                            Receipt No
                        </th>

                        <th className="px-4 py-3 text-left">
                            Customer
                        </th>

                        <th className="px-4 py-3 text-left">
                            Nasha Account
                        </th>

                        <th className="px-4 py-3 text-left">
                            Amount
                        </th>

                        <th className="px-4 py-3 text-left">
                            Date
                        </th>

                        <th className="px-4 py-3 text-right">
                            Action
                        </th>

                    </tr>

                    </thead>

                    <tbody>

                    {receipts.length === 0 ? (
                        <tr>
                            <td
                                colSpan="6"
                                className="px-4 py-10 text-center text-gray-500"
                            >
                                No Nasha receipts found.
                            </td>
                        </tr>
                    ) : (
                        receipts.map((receipt) => (
                            <tr
                                key={receipt._id}
                                className="border-b last:border-b-0 hover:bg-gray-50"
                            >

                                <td className="px-4 py-3 font-medium">
                                    {receipt.receiptNo || "-"}
                                </td>

                                <td className="px-4 py-3">
                                    {receipt.customerName || "-"}
                                </td>

                                <td className="px-4 py-3">
                                    {receipt.nashaAccount ?? "-"}
                                </td>

                                <td className="px-4 py-3 font-medium">
                                    Rs.{" "}
                                    {Number(
                                        receipt.amountPaid || 0
                                    ).toLocaleString(
                                        "en-LK",
                                        {
                                            minimumFractionDigits: 2,
                                        }
                                    )}
                                </td>

                                <td className="px-4 py-3 text-gray-600">
                                    {receipt.paymentDate
                                        ? new Date(
                                            receipt.paymentDate
                                        ).toLocaleString()
                                        : "-"}
                                </td>

                                <td className="px-4 py-3 text-right">

                                    <button
                                        type="button"
                                        onClick={() =>
                                            onPrint?.(
                                                receipt
                                            )
                                        }
                                        className="rounded-lg border border-gray-300 px-3 py-1.5 text-xs font-medium hover:bg-gray-100"
                                    >
                                        Print
                                    </button>

                                </td>

                            </tr>
                        ))
                    )}

                    </tbody>

                </table>

            </div>

        </div>
    );
};

export default NashaReceiptList;
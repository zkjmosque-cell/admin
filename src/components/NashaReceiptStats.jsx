import React from "react";

const NashaReceiptStats = ({
                               report,
                               loading = false,
                           }) => {
    const totalReceipts =
        report?.totalReceipts || 0;

    const totalAmount =
        report?.totalAmount || 0;

    const cards = [
        {
            label: "Total Receipts",
            value: Number(
                totalReceipts
            ).toLocaleString(),
        },
        {
            label: "Total Amount",
            value: `Rs. ${Number(
                totalAmount
            ).toLocaleString()}`,
        },
    ];

    return (
        <div className="grid gap-4 sm:grid-cols-2">

            {cards.map((card) => (
                <div
                    key={card.label}
                    className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
                >
                    <p className="text-sm text-gray-500">
                        {card.label}
                    </p>

                    <p className="mt-2 text-2xl font-bold text-gray-900">
                        {loading
                            ? "..."
                            : card.value}
                    </p>
                </div>
            ))}

        </div>
    );
};

export default NashaReceiptStats;
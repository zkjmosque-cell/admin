import React from "react";

const NashaReceiptPrint = ({
                               receipt,
                           }) => {
    if (!receipt) {
        return null;
    }

    const paymentDate = receipt.paymentDate
        ? new Date(
            receipt.paymentDate
        ).toLocaleString()
        : new Date().toLocaleString();

    return (
        <div
            id="nasha-print-receipt"
            className="nasha-print-receipt"
        >

            <div className="receipt-header">

                <div className="receipt-mosque">
                    ZAVIYATHUL KHAIRIYA JUMUA'H MASJID
                </div>

                <div className="receipt-location">
                    22, Zaviya Lane, Mattakkuliya, Colombo 15
                </div>

                <div className="receipt-title">
                    NASHA RECEIPT
                </div>

            </div>


            <div className="receipt-line" />


            <div className="receipt-row">
                <span>Receipt No</span>
                <strong>
                    {receipt.receiptNo || "-"}
                </strong>
            </div>

            <div className="receipt-row">
                <span>Date</span>
                <strong>
                    {paymentDate}
                </strong>
            </div>


            <div className="receipt-line" />


            <div className="receipt-row">
                <span>Customer</span>
                <strong>
                    {receipt.customerName || "-"}
                </strong>
            </div>

            <div className="receipt-row">
                <span>Nasha Account</span>
                <strong>
                    {receipt.nashaAccount ?? "-"}
                </strong>
            </div>


            <div className="receipt-line" />


            <div className="receipt-total">

                <span>
                    TOTAL
                </span>

                <strong>
                    Rs.{" "}
                    {Number(
                        receipt.amountPaid || 0
                    ).toLocaleString(
                        "en-LK",
                        {
                            minimumFractionDigits: 2,
                        }
                    )}
                </strong>

            </div>


            <div className="receipt-line" />


            <div className="receipt-footer">
                Thank you
            </div>

        </div>
    );
};

export default NashaReceiptPrint;
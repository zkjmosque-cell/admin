import React, {
    useEffect,
    useState,
} from "react";

import {
    useParams,
} from "react-router-dom";

import {
    getNashaReceipt,
} from "../../services/nashaReceiptService";

const NashaReceiptPrint = () => {

    const { id } = useParams();

    const [receipt, setReceipt] =
        useState(null);

    const [loading, setLoading] =
        useState(true);

    const [error, setError] =
        useState("");


    useEffect(() => {

        const loadReceipt = async () => {

            try {

                const result =
                    await getNashaReceipt(id);

                setReceipt(
                    result?.data
                );

            } catch (err) {

                console.error(
                    "PRINT RECEIPT ERROR:",
                    err
                );

                setError(
                    err?.response?.data?.message ||
                    err?.message ||
                    "Failed to load receipt."
                );

            } finally {

                setLoading(false);

            }
        };

        loadReceipt();

    }, [id]);


    useEffect(() => {

        if (!receipt) {
            return;
        }

        const timer =
            setTimeout(() => {

                window.print();

            }, 700);

        return () => {
            clearTimeout(timer);
        };

    }, [receipt]);


    if (loading) {

        return (
            <div className="flex min-h-screen items-center justify-center">
                Loading receipt...
            </div>
        );
    }


    if (error) {

        return (
            <div className="p-10 text-center text-red-600">
                {error}
            </div>
        );
    }


    if (!receipt) {

        return (
            <div className="p-10 text-center">
                Receipt not found.
            </div>
        );
    }


    const amount =
        Number(
            receipt.amountPaid || 0
        );


    const date =
        receipt.paymentDate
            ? new Date(
                receipt.paymentDate
            ).toLocaleString(
                "en-LK"
            )
            : "-";


    return (
        <>
            <style>
                {`
                    @page {
                        size: 74mm 105mm;
                        margin: 0;
                    }

                    html,
                    body {
                        margin: 0;
                        padding: 0;
                        background: white;
                    }

                    body {
                        font-family: Arial, Helvetica, sans-serif;
                    }

                    .receipt-page {
                        width: 74mm;
                        height: 105mm;
                        box-sizing: border-box;
                        padding: 5mm;
                        background: white;
                        color: #000;
                    }

                    .receipt {
                        width: 100%;
                        height: 100%;
                        box-sizing: border-box;
                        border: 1px solid #000;
                        padding: 4mm;
                        display: flex;
                        flex-direction: column;
                    }

                    .header {
                        text-align: center;
                        border-bottom: 1px solid #000;
                        padding-bottom: 3mm;
                        margin-bottom: 3mm;
                    }

                    .mosque {
                        font-size: 11px;
                        font-weight: 800;
                        text-transform: uppercase;
                    }

                    .location {
                        font-size: 7px;
                        margin-top: 1mm;
                    }

                    .title {
                        font-size: 10px;
                        font-weight: 800;
                        margin-top: 3mm;
                        text-transform: uppercase;
                    }

                    .row {
                        display: flex;
                        justify-content: space-between;
                        gap: 3mm;
                        border-bottom: 1px dotted #888;
                        padding: 2mm 0;
                        font-size: 8px;
                    }

                    .label {
                        font-weight: 700;
                    }

                    .value {
                        text-align: right;
                        max-width: 55%;
                        word-break: break-word;
                    }

                    .amount-box {
                        margin-top: 4mm;
                        border: 1.5px solid #000;
                        padding: 3mm;
                        display: flex;
                        justify-content: space-between;
                        align-items: center;
                        font-weight: 800;
                        font-size: 10px;
                    }

                    .footer {
                        margin-top: auto;
                        text-align: center;
                        font-size: 6.5px;
                        line-height: 1.5;
                    }

                    .print-button {
                        position: fixed;
                        top: 10px;
                        right: 10px;
                        padding: 8px 14px;
                        border: none;
                        background: #000;
                        color: white;
                        cursor: pointer;
                        border-radius: 4px;
                    }

                    @media print {
                        .print-button {
                            display: none;
                        }
                    }
                `}
            </style>


            <button
                className="print-button"
                onClick={() =>
                    window.print()
                }
            >
                Print
            </button>


            <div className="receipt-page">

                <div className="receipt">

                    <div className="header">

                        <div className="mosque">
                            Zaviyathul Khairiya Jumua'h Masjid
                        </div>

                        <div className="location">
                            Mattakkuliya, Colombo 15
                        </div>

                        <div className="title">
                            Nasha Payment Receipt
                        </div>

                    </div>


                    <div className="row">

                        <span className="label">
                            Receipt No
                        </span>

                        <span className="value">
                            {receipt.receiptNo}
                        </span>

                    </div>


                    <div className="row">

                        <span className="label">
                            Date
                        </span>

                        <span className="value">
                            {date}
                        </span>

                    </div>


                    <div className="row">

                        <span className="label">
                            Customer
                        </span>

                        <span className="value">
                            {receipt.customerName}
                        </span>

                    </div>


                    <div className="row">

                        <span className="label">
                            Nasha Account
                        </span>

                        <span className="value">
                            {receipt.nashaAccount}
                        </span>

                    </div>


                    <div className="amount-box">

                        <span>
                            Amount Paid
                        </span>

                        <span>
                            Rs.{" "}
                            {amount.toLocaleString(
                                "en-LK",
                                {
                                    minimumFractionDigits: 2,
                                    maximumFractionDigits: 2,
                                }
                            )}
                        </span>

                    </div>


                    <div className="footer">

                        Thank you.

                        <br />

                        Zaviyathul Khairiya Jumua'h Masjid

                        <br />

                        This is a computer-generated receipt.

                    </div>

                </div>

            </div>
        </>
    );
};

export default NashaReceiptPrint;
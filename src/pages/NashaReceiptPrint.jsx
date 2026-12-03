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
                const response =
                    await getNashaReceipt(id);

                setReceipt(
                    response?.data ||
                    response
                );
            } catch (err) {
                setError(
                    err?.response?.data?.message ||
                    err?.message ||
                    "Failed to load receipt."
                );
            } finally {
                setLoading(false);
            }
        };

        if (id) {
            loadReceipt();
        }
    }, [id]);

    useEffect(() => {
        if (receipt) {
            setTimeout(() => {
                window.print();
            }, 500);
        }
    }, [receipt]);

    if (loading) {
        return (
            <div className="p-10 text-center">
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

    return (
        <div className="min-h-screen bg-gray-100 p-6">

            <div className="mx-auto w-full max-w-md bg-white p-8 shadow">

                <div className="text-center">

                    <h1 className="text-xl font-bold">
                        Zaviyathul Khairiya Jumua'h Masjid
                    </h1>

                    <p className="text-xs text-gray-500">
                        22, Zaviya Lane, Mattakkuliya, Colombo 15
                    </p>

                    <h2 className="mt-1 text-lg font-semibold">
                        NASHA RECEIPT
                    </h2>

                    <div className="my-5 border-t" />

                </div>

                <div className="space-y-3 text-sm">

                    <div className="flex justify-between">
                        <span className="text-gray-500">
                            Receipt No
                        </span>

                        <span className="font-medium">
                            {receipt.receiptNo}
                        </span>
                    </div>

                    <div className="flex justify-between">
                        <span className="text-gray-500">
                            Customer
                        </span>

                        <span className="font-medium">
                            {receipt.customerName}
                        </span>
                    </div>

                    <div className="flex justify-between">
                        <span className="text-gray-500">
                            Nasha Account
                        </span>

                        <span className="font-medium">
                            {receipt.nashaAccount}
                        </span>
                    </div>

                    <div className="flex justify-between">
                        <span className="text-gray-500">
                            Date
                        </span>

                        <span>
                            {new Date(
                                receipt.createdAt
                            ).toLocaleString()}
                        </span>
                    </div>

                </div>

                <div className="my-6 border-t" />

                <div className="flex justify-between text-lg font-bold">
                    <span>
                        Total
                    </span>

                    <span>
                        Rs.{" "}
                        {Number(
                            receipt.amount || 0
                        ).toLocaleString()}
                    </span>
                </div>

                <div className="mt-8 text-center text-xs text-gray-500">
                    Thank you
                </div>

            </div>

        </div>
    );
};

export default NashaReceiptPrint;
import React, { useState } from "react";

const NashaReceiptForm = ({
                              onSubmit,
                              loading = false,
                          }) => {

    const [customerName, setCustomerName] =
        useState("");

    const [nashaAccount, setNashaAccount] =
        useState("");

    const [amount, setAmount] =
        useState("");

    const [error, setError] =
        useState("");

    const handleSubmit = async (event) => {

        event.preventDefault();

        setError("");

        const name =
            customerName.trim();

        const account =
            Number(nashaAccount);

        const amountValue =
            Number(amount);

        if (!name) {
            setError(
                "Customer name is required."
            );
            return;
        }

        if (
            !Number.isInteger(account) ||
            account < 1
        ) {
            setError(
                "Please enter a valid Nasha account."
            );
            return;
        }

        if (
            !Number.isFinite(amountValue) ||
            amountValue <= 0
        ) {
            setError(
                "Please enter a valid amount."
            );
            return;
        }

        try {

            await onSubmit({
                customerName: name,

                nashaAccount: account,

                amount: amountValue,
            });

            setCustomerName("");
            setNashaAccount("");
            setAmount("");

        } catch (err) {

            setError(
                err?.response?.data?.message ||
                err?.message ||
                "Failed to create receipt."
            );
        }
    };

    return (
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">

            <div className="mb-5">

                <h2 className="text-lg font-semibold text-gray-900">
                    Issue Nasha Receipt
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                    Create a Nasha payment receipt without using a QR code.
                </p>

            </div>

            <form
                onSubmit={handleSubmit}
                className="grid gap-4 md:grid-cols-4"
            >

                {/* CUSTOMER */}

                <div>

                    <label className="mb-1.5 block text-sm font-medium text-gray-700">
                        Customer Name
                    </label>

                    <input
                        type="text"
                        value={customerName}
                        disabled={loading}
                        onChange={(e) =>
                            setCustomerName(
                                e.target.value
                            )
                        }
                        placeholder="Customer name"
                        className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-green-500 focus:ring-2 focus:ring-green-100 disabled:bg-gray-100"
                    />

                </div>


                {/* NASHA ACCOUNT */}

                <div>

                    <label className="mb-1.5 block text-sm font-medium text-gray-700">
                        Nasha Account
                    </label>

                    <input
                        type="number"
                        min="1"
                        step="1"
                        value={nashaAccount}
                        disabled={loading}
                        onChange={(e) =>
                            setNashaAccount(
                                e.target.value
                            )
                        }
                        placeholder="Nasha account"
                        className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-green-500 focus:ring-2 focus:ring-green-100 disabled:bg-gray-100"
                    />

                </div>


                {/* AMOUNT */}

                <div>

                    <label className="mb-1.5 block text-sm font-medium text-gray-700">
                        Amount
                    </label>

                    <input
                        type="number"
                        min="0.01"
                        step="0.01"
                        value={amount}
                        disabled={loading}
                        onChange={(e) =>
                            setAmount(
                                e.target.value
                            )
                        }
                        placeholder="0.00"
                        className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-green-500 focus:ring-2 focus:ring-green-100 disabled:bg-gray-100"
                    />

                </div>


                {/* BUTTON */}

                <div className="flex items-end">

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full rounded-lg bg-black px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-50"
                    >

                        {loading
                            ? "Saving..."
                            : "Add Receipt"}

                    </button>

                </div>

            </form>


            {error && (

                <div className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3">

                    <p className="text-sm text-red-700">
                        {error}
                    </p>

                </div>

            )}

        </div>
    );
};

export default NashaReceiptForm;
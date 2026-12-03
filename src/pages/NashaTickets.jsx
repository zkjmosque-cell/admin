import React, {
    useEffect,
    useState
} from "react";

import toast from "react-hot-toast";

import {
    createNashaTicket,
    getNashaTickets
} from "../services/nashaApi";

import NashaTicketPrint
    from "../components/NashaTicketPrint";

const initialForm = {
    name: "",
    amountPaid: "",
    nashaQuantity: "",
    paymentDate: new Date()
        .toISOString()
        .split("T")[0],
    notes: ""
};

export default function NashaTickets() {

    const [form, setForm] =
        useState(initialForm);

    const [tickets, setTickets] =
        useState([]);

    const [loading, setLoading] =
        useState(false);

    const [selectedTicket, setSelectedTicket] =
        useState(null);

    const loadTickets = async () => {
        try {
            const response =
                await getNashaTickets({
                    limit: 50
                });

            setTickets(
                response.data || []
            );

        } catch (error) {
            toast.error(
                error.response?.data?.message ||
                "Failed to load tickets"
            );
        }
    };

    useEffect(() => {
        loadTickets();
    }, []);

    const handleChange = (event) => {
        const {
            name,
            value
        } = event.target;

        setForm(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = async (
        event
    ) => {
        event.preventDefault();

        if (!form.name.trim()) {
            return toast.error(
                "Enter customer name"
            );
        }

        if (
            !form.amountPaid ||
            Number(form.amountPaid) < 0
        ) {
            return toast.error(
                "Enter valid paid amount"
            );
        }

        if (
            !form.nashaQuantity ||
            Number(form.nashaQuantity) <= 0
        ) {
            return toast.error(
                "Enter valid Nasha quantity"
            );
        }

        try {
            setLoading(true);

            const response =
                await createNashaTicket(
                    form
                );

            toast.success(
                "Nasha ticket created"
            );

            setSelectedTicket(
                response.data
            );

            setForm(initialForm);

            await loadTickets();

        } catch (error) {
            toast.error(
                error.response?.data?.message ||
                "Failed to create ticket"
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="p-6 max-w-7xl mx-auto">

            <div className="mb-6">
                <h1 className="text-2xl font-bold">
                    Nasha Tickets
                </h1>

                <p className="text-gray-500">
                    Record Nasha payments and
                    generate QR tickets.
                </p>
            </div>

            <form
                onSubmit={handleSubmit}
                className="bg-white rounded-xl shadow p-6 mb-8"
            >

                <div className="grid md:grid-cols-2 gap-5">

                    <div>
                        <label className="block mb-2 font-medium">
                            Name
                        </label>

                        <input
                            name="name"
                            value={form.name}
                            onChange={handleChange}
                            className="w-full border rounded-lg px-4 py-3"
                            placeholder="Enter name"
                        />
                    </div>

                    <div>
                        <label className="block mb-2 font-medium">
                            Paid Amount
                        </label>

                        <input
                            type="number"
                            min="0"
                            step="0.01"
                            name="amountPaid"
                            value={form.amountPaid}
                            onChange={handleChange}
                            className="w-full border rounded-lg px-4 py-3"
                            placeholder="5000"
                        />
                    </div>

                    <div>
                        <label className="block mb-2 font-medium">
                            Nasha Quantity
                        </label>

                        <input
                            type="number"
                            min="1"
                            step="1"
                            name="nashaQuantity"
                            value={form.nashaQuantity}
                            onChange={handleChange}
                            className="w-full border rounded-lg px-4 py-3"
                            placeholder="10"
                        />
                    </div>

                    <div>
                        <label className="block mb-2 font-medium">
                            Payment Date
                        </label>

                        <input
                            type="date"
                            name="paymentDate"
                            value={form.paymentDate}
                            onChange={handleChange}
                            className="w-full border rounded-lg px-4 py-3"
                        />
                    </div>

                </div>

                <button
                    disabled={loading}
                    className="mt-6 bg-black text-white px-6 py-3 rounded-lg disabled:opacity-50"
                >
                    {loading
                        ? "Creating..."
                        : "Create Nasha Ticket"}
                </button>

            </form>

            <div className="bg-white rounded-xl shadow overflow-hidden">

                <div className="p-5 border-b">
                    <h2 className="font-semibold text-lg">
                        Recent Nasha Tickets
                    </h2>
                </div>

                <div className="overflow-x-auto">

                    <table className="w-full">

                        <thead>
                        <tr className="border-b bg-gray-50">
                            <th className="p-4 text-left">
                                Ticket
                            </th>

                            <th className="p-4 text-left">
                                Name
                            </th>

                            <th className="p-4 text-left">
                                Amount
                            </th>

                            <th className="p-4 text-left">
                                Nasha
                            </th>

                            <th className="p-4 text-left">
                                Issued
                            </th>

                            <th className="p-4 text-left">
                                Status
                            </th>

                            <th className="p-4">
                                Action
                            </th>
                        </tr>
                        </thead>

                        <tbody>

                        {tickets.map(ticket => (

                            <tr
                                key={ticket.id}
                                className="border-b"
                            >

                                <td className="p-4 font-medium">
                                    {ticket.ticketNo}
                                </td>

                                <td className="p-4">
                                    {ticket.name}
                                </td>

                                <td className="p-4">
                                    Rs.{" "}
                                    {Number(
                                        ticket.amountPaid
                                    ).toLocaleString()}
                                </td>

                                <td className="p-4">
                                    {ticket.nashaQuantity}
                                </td>

                                <td className="p-4">
                                    {ticket.issuedQuantity}
                                </td>

                                <td className="p-4">
                                    {ticket.status}
                                </td>

                                <td className="p-4">

                                    <button
                                        onClick={() =>
                                            setSelectedTicket(
                                                ticket
                                            )
                                        }
                                        className="px-4 py-2 rounded-lg bg-gray-900 text-white"
                                    >
                                        Print
                                    </button>

                                </td>

                            </tr>

                        ))}

                        </tbody>

                    </table>

                </div>

            </div>

            {selectedTicket && (
                <NashaTicketPrint
                    ticket={
                        selectedTicket
                    }
                    onClose={() =>
                        setSelectedTicket(
                            null
                        )
                    }
                />
            )}

        </div>
    );
}
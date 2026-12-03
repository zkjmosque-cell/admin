import api from "./api";

// =====================================================
// CREATE NASHA RECEIPT
// POST /api/nasha-receipts
// =====================================================

export const createNashaReceipt = async ({
                                             customerName,
                                             nashaAccount,
                                             amount,
                                             amountPaid,
                                             notes = "",
                                         }) => {

    const name =
        String(customerName || "").trim();

    const account =
        Number(nashaAccount);

    // Support both names but always send amountPaid
    const finalAmount =
        amountPaid !== undefined
            ? Number(amountPaid)
            : Number(amount);

    if (!name) {
        throw new Error(
            "Customer name is required."
        );
    }

    if (
        !Number.isInteger(account) ||
        account < 1
    ) {
        throw new Error(
            "Valid Nasha account is required."
        );
    }

    if (
        !Number.isFinite(finalAmount) ||
        finalAmount <= 0
    ) {
        throw new Error(
            "Valid amount is required."
        );
    }

    const response =
        await api.post(
            "/nasha-receipts",
            {
                customerName: name,

                nashaAccount: account,

                amountPaid: finalAmount,

                notes:
                    String(
                        notes || ""
                    ).trim(),
            }
        );

    return response.data;
};


// =====================================================
// GET RECEIPTS
// GET /api/nasha-receipts
// =====================================================

export const getNashaReceipts = async ({
                                           page = 1,
                                           limit = 100,
                                           search = "",
                                       } = {}) => {

    const response =
        await api.get(
            "/nasha-receipts",
            {
                params: {
                    page,
                    limit,
                    search:
                        String(
                            search || ""
                        ).trim(),
                },
            }
        );

    return response.data;
};


// =====================================================
// GET SUMMARY
// GET /api/nasha-receipts/summary
// =====================================================

export const getNashaReceiptSummary =
    async () => {

        const response =
            await api.get(
                "/nasha-receipts/summary"
            );

        return response.data;
    };


// =====================================================
// GET SINGLE RECEIPT
// GET /api/nasha-receipts/:id
// =====================================================

export const getNashaReceipt =
    async (id) => {

        if (!id) {
            throw new Error(
                "Receipt ID is required."
            );
        }

        const response =
            await api.get(
                `/nasha-receipts/${encodeURIComponent(
                    id
                )}`
            );

        return response.data;
    };


// =====================================================
// DEFAULT EXPORT
// =====================================================

const nashaReceiptService = {
    createNashaReceipt,
    getNashaReceipts,
    getNashaReceiptSummary,
    getNashaReceipt,
};

export default nashaReceiptService;
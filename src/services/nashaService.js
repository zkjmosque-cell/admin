import api from "./api";

// =====================================================
// CREATE NASHA TICKET
// POST /api/nasha
// =====================================================
//
// Creates the customer/account record.
//
// QR operations are handled separately by:
// nashaQRService.js
//
// =====================================================

export const createNashaTicket = async ({
                                            customerName,
                                            mobileNumber,
                                            amountPaid,
                                            nashaQuantity,
                                            notes = "",
                                        }) => {
    const name = String(customerName || "").trim();
    const mobile = String(mobileNumber || "").trim();
    const amount = Number(amountPaid);
    const quantity = Number(nashaQuantity);

    // -------------------------------------------------
    // VALIDATION
    // -------------------------------------------------

    if (!name) {
        throw new Error("Customer name is required.");
    }

    if (!mobile) {
        throw new Error("Mobile number is required.");
    }

    if (!Number.isInteger(quantity) || quantity < 1) {
        throw new Error(
            "Nasha quantity must be at least 1."
        );
    }

    if (!Number.isFinite(amount) || amount < 0) {
        throw new Error(
            "Please enter a valid amount."
        );
    }

    // -------------------------------------------------
    // API REQUEST
    // -------------------------------------------------

    const response = await api.post(
        "/nasha",
        {
            customerName: name,
            mobileNumber: mobile,
            amountPaid: amount,
            nashaQuantity: quantity,
            notes: String(notes || "").trim(),
        }
    );

    return response.data;
};


// =====================================================
// GET NASHA TICKETS
// GET /api/nasha
// =====================================================

export const getNashaTickets = async ({
                                          page = 1,
                                          limit = 50,
                                          search = "",
                                      } = {}) => {
    const response = await api.get(
        "/nasha",
        {
            params: {
                page: Number(page) || 1,
                limit: Number(limit) || 50,
                search: String(search || "").trim(),
            },
        }
    );

    return response.data;
};


// =====================================================
// GET SINGLE NASHA TICKET
// GET /api/nasha/:id
// =====================================================

export const getNashaTicket = async (id) => {
    if (!id) {
        throw new Error(
            "Nasha ticket ID is required."
        );
    }

    const response = await api.get(
        `/nasha/${encodeURIComponent(id)}`
    );

    return response.data;
};


// =====================================================
// NASHA ACCOUNT REPORT
// GET /api/nasha/reports/summary
// =====================================================
//
// This report is for account/payment information.
//
// QR statistics are handled separately by:
// getNashaQRReport()
//
// =====================================================

export const getNashaReport = async (params = {}) => {
    const response = await api.get(
        "/nasha/reports/summary",
        {
            params,
        }
    );

    return response.data;
};


// =====================================================
// SEARCH NASHA TICKETS
// GET /api/nasha
// =====================================================

export const searchNashaTickets = async (
    search = "",
    params = {}
) => {
    const response = await api.get(
        "/nasha",
        {
            params: {
                ...params,
                page: Number(params.page) || 1,
                limit: Number(params.limit) || 50,
                search: String(search || "").trim(),
            },
        }
    );

    return response.data;
};


// =====================================================
// DEFAULT EXPORT
// =====================================================

const nashaService = {
    createNashaTicket,
    getNashaTickets,
    getNashaTicket,
    getNashaReport,
    searchNashaTickets,
};

export default nashaService;
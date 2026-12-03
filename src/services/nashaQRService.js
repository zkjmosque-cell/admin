import api from "./api";

// =====================================================
// CLEAN QR TOKEN
// =====================================================

export const cleanNashaQRToken = (token) => {
    if (!token) {
        throw new Error("QR token is required.");
    }

    let cleanToken = String(token).trim();

    // Support:
    // nasha:NASHA-XXXX
    if (
        cleanToken
            .toLowerCase()
            .startsWith("nasha:")
    ) {
        cleanToken = cleanToken
            .substring(6)
            .trim();
    }

    if (!cleanToken) {
        throw new Error("Invalid QR token.");
    }

    return cleanToken;
};


// =====================================================
// GENERATE NASHA QR CODES
// POST /api/nasha-qr/generate
// =====================================================

export const generateNashaQRs = async (quantity) => {
    const qty = Number(quantity);

    if (!Number.isInteger(qty) || qty <= 0) {
        throw new Error(
            "Valid QR quantity is required."
        );
    }

    if (qty > 5000) {
        throw new Error(
            "Maximum 5000 QR codes can be generated at once."
        );
    }

    const response = await api.post(
        "/nasha-qr/generate",
        {
            quantity: qty,
        }
    );

    return response.data;
};


// =====================================================
// GET AVAILABLE QR CODES
// GET /api/nasha-qr/available
// =====================================================

export const getAvailableNashaQRs = async (
    params = {}
) => {
    const response = await api.get(
        "/nasha-qr/available",
        {
            params,
        }
    );

    return response.data;
};


// =====================================================
// GET ALL QR CODES
// GET /api/nasha-qr
// =====================================================

export const getNashaQRs = async (
    params = {}
) => {
    const response = await api.get(
        "/nasha-qr",
        {
            params,
        }
    );

    return response.data;
};


// =====================================================
// GET SINGLE QR
// GET /api/nasha-qr/:id
// =====================================================

export const getNashaQR = async (id) => {
    if (!id) {
        throw new Error(
            "QR ID is required."
        );
    }

    const response = await api.get(
        `/nasha-qr/${encodeURIComponent(id)}`
    );

    return response.data;
};


// =====================================================
// GET QR IMAGE
// GET /api/nasha-qr/:id/image
// =====================================================

export const getNashaQRImage = async (id) => {
    if (!id) {
        throw new Error(
            "QR ID is required."
        );
    }

    const response = await api.get(
        `/nasha-qr/${encodeURIComponent(id)}/image`
    );

    return response.data;
};


// =====================================================
// PRINT QR CODES
// POST /api/nasha-qr/print
// =====================================================

export const printNashaQRs = async (
    qrIds
) => {
    if (
        !Array.isArray(qrIds) ||
        qrIds.length === 0
    ) {
        throw new Error(
            "Select at least one QR code to print."
        );
    }

    const response = await api.post(
        "/nasha-qr/print",
        {
            qrIds,
        }
    );

    return response.data;
};


// =====================================================
// SCAN QR
// GET /api/nasha-qr/scan/:token
// =====================================================

export const scanNashaQR = async (
    token
) => {
    const cleanToken =
        cleanNashaQRToken(token);

    const response = await api.get(
        `/nasha-qr/scan/${encodeURIComponent(
            cleanToken
        )}`
    );

    return response.data;
};


// =====================================================
// ISSUE QR
// POST /api/nasha-qr/:id/issue-qr
// =====================================================
//
// FIRST OPERATION
//
// QR scanned
//      ↓
// Issue QR
//      ↓
// qrIssued = true
//
// =====================================================

export const issueQR = async (
    qrId
) => {
    if (!qrId) {
        throw new Error(
            "QR ID is required."
        );
    }

    const response = await api.post(
        `/nasha-qr/${encodeURIComponent(
            qrId
        )}/issue-qr`
    );

    return response.data;
};


// =====================================================
// ISSUE NASHA
// POST /api/nasha-qr/:id/issue-nasha
// =====================================================
//
// SECOND OPERATION
//
// Same QR scanned again
//      ↓
// Issue Nasha
//      ↓
// nashaIssued = true
//
// =====================================================

export const issueNasha = async (
    qrId,
    details = {}
) => {
    if (!qrId) {
        throw new Error(
            "QR ID is required."
        );
    }

    const payload = {};

    if (
        details.customerName !==
        undefined
    ) {
        payload.customerName =
            String(
                details.customerName
            ).trim();
    }

    if (
        details.customerMobile !==
        undefined
    ) {
        payload.customerMobile =
            String(
                details.customerMobile
            ).trim();
    }

    if (
        details.nashaQuantity !==
        undefined
    ) {
        const quantity = Number(
            details.nashaQuantity
        );

        if (
            !Number.isInteger(
                quantity
            ) ||
            quantity < 1
        ) {
            throw new Error(
                "Invalid Nasha quantity."
            );
        }

        payload.nashaQuantity =
            quantity;
    }

    if (
        details.amountPaid !==
        undefined
    ) {
        const amount = Number(
            details.amountPaid
        );

        if (
            !Number.isFinite(amount) ||
            amount < 0
        ) {
            throw new Error(
                "Invalid amount."
            );
        }

        payload.amountPaid =
            amount;
    }

    if (
        details.notes !==
        undefined
    ) {
        payload.notes =
            String(
                details.notes
            ).trim();
    }

    const response = await api.post(
        `/nasha-qr/${encodeURIComponent(
            qrId
        )}/issue-nasha`,
        payload
    );

    return response.data;
};


// =====================================================
// UPDATE QR DETAILS
// PUT /api/nasha-qr/:id
// =====================================================

export const updateNashaQRDetails =
    async (
        qrId,
        data
    ) => {
        if (!qrId) {
            throw new Error(
                "QR ID is required."
            );
        }

        if (
            !data ||
            typeof data !==
            "object"
        ) {
            throw new Error(
                "QR details are required."
            );
        }

        const response =
            await api.put(
                `/nasha-qr/${encodeURIComponent(
                    qrId
                )}`,
                data
            );

        return response.data;
    };


// =====================================================
// CANCEL QR
// POST /api/nasha-qr/:id/cancel
// =====================================================

export const cancelNashaQR =
    async (
        qrId,
        reason = ""
    ) => {
        if (!qrId) {
            throw new Error(
                "QR ID is required."
            );
        }

        const response =
            await api.post(
                `/nasha-qr/${encodeURIComponent(
                    qrId
                )}/cancel`,
                {
                    reason:
                        String(
                            reason
                        ).trim(),
                }
            );

        return response.data;
    };


// =====================================================
// NASHA QR REPORT
// GET /api/nasha-qr/reports/summary
// =====================================================

export const getNashaQRReport =
    async (
        params = {}
    ) => {
        const response =
            await api.get(
                "/nasha-qr/reports/summary",
                {
                    params,
                }
            );

        return response.data;
    };


// =====================================================
// DEFAULT EXPORT
// =====================================================

const nashaQRService = {
    cleanNashaQRToken,

    generateNashaQRs,

    getAvailableNashaQRs,

    getNashaQRs,

    getNashaQR,

    getNashaQRImage,

    printNashaQRs,

    scanNashaQR,

    issueQR,

    issueNasha,

    updateNashaQRDetails,

    cancelNashaQR,

    getNashaQRReport,
};

export default nashaQRService;
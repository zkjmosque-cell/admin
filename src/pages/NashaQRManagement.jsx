import React, {
    useCallback,
    useEffect,
    useState,
} from "react";

import QRCode from "qrcode";

import NashaQRGenerator from "../components/NashaQRGenerator";
import NashaQRScanner from "../components/NashaQRScanner";
import NashaQRTable from "../components/NashaQRTable";
import NashaReport from "../components/NashaReport";

import {
    getNashaQRs,
    printNashaQRs,
} from "../services/nashaQRService";

// =====================================================
// NASHA QR MANAGEMENT
// =====================================================

const NashaQRManagement = () => {

    // =================================================
    // STATE
    // =================================================

    const [qrs, setQrs] = useState([]);

    const [selectedIds, setSelectedIds] =
        useState([]);

    const [loading, setLoading] =
        useState(true);

    const [printing, setPrinting] =
        useState(false);

    const [search, setSearch] =
        useState("");

    const [refreshKey, setRefreshKey] =
        useState(0);

    // =================================================
    // LOAD QR CODES
    // =================================================

    const loadQRs = useCallback(
        async () => {
            try {
                setLoading(true);

                const result =
                    await getNashaQRs({
                        page: 1,
                        limit: 200,
                        search: search.trim(),
                    });

                setQrs(
                    result?.data || []
                );

            } catch (error) {

                console.error(
                    "LOAD NASHA QRS ERROR:",
                    error
                );

                alert(
                    error?.response?.data
                        ?.message ||
                    "Failed to load Nasha QR codes."
                );

            } finally {
                setLoading(false);
            }
        },
        [search]
    );

    // =================================================
    // REFRESH
    // =================================================

    useEffect(() => {
        loadQRs();
    }, [
        loadQRs,
        refreshKey,
    ]);

    // =================================================
    // GENERATED
    // =================================================

    const handleGenerated = () => {

        setSelectedIds([]);

        setRefreshKey(
            (value) => value + 1
        );
    };

    // =================================================
    // UPDATED
    // =================================================

    const handleUpdated = () => {

        setSelectedIds([]);

        setRefreshKey(
            (value) => value + 1
        );
    };

    // =================================================
    // SELECT SINGLE
    // =================================================

    const handleSelect = (id) => {

        setSelectedIds(
            (current) => {

                if (
                    current.includes(id)
                ) {
                    return current.filter(
                        (item) =>
                            item !== id
                    );
                }

                return [
                    ...current,
                    id,
                ];
            }
        );
    };

    // =================================================
    // SELECT ALL
    // =================================================

    const handleSelectAll = (
        allSelected
    ) => {

        if (allSelected) {

            setSelectedIds(
                qrs.map(
                    (qr) => qr._id
                )
            );

        } else {

            setSelectedIds([]);
        }
    };

    // =================================================
    // PRINT SELECTED
    // =================================================

    const handlePrint = async () => {

        if (
            selectedIds.length === 0
        ) {
            alert(
                "Please select at least one QR code to print."
            );

            return;
        }

        try {

            setPrinting(true);

            // -----------------------------------------
            // MARK AS PRINTED IN BACKEND
            // -----------------------------------------

            await printNashaQRs(
                selectedIds
            );

            // -----------------------------------------
            // GET SELECTED RECORDS
            // -----------------------------------------

            const selectedQrs =
                qrs.filter(
                    (qr) =>
                        selectedIds.includes(
                            qr._id
                        )
                );

            if (
                selectedQrs.length === 0
            ) {
                alert(
                    "Selected QR codes could not be found."
                );

                return;
            }

            // -----------------------------------------
            // OPEN PRINT WINDOW
            // -----------------------------------------

            await openPrintWindow(
                selectedQrs
            );

            // -----------------------------------------
            // CLEAR SELECTION
            // -----------------------------------------

            setSelectedIds([]);

            // -----------------------------------------
            // REFRESH
            // -----------------------------------------

            setRefreshKey(
                (value) => value + 1
            );

        } catch (error) {

            console.error(
                "PRINT NASHA QR ERROR:",
                error
            );

            alert(
                error?.response?.data
                    ?.message ||
                error?.message ||
                "Failed to print QR codes."
            );

        } finally {

            setPrinting(false);
        }
    };

    // =================================================
    // OPEN PRINT WINDOW
    // =================================================

    const openPrintWindow =
        async (items) => {

            const printWindow =
                window.open(
                    "",
                    "_blank",
                    "width=1000,height=800"
                );

            if (!printWindow) {

                alert(
                    "Please allow popups for printing."
                );

                return;
            }

            // -----------------------------------------
            // GENERATE ACTUAL QR IMAGES
            // -----------------------------------------

            const cards = [];

            for (
                const qr of items
                ) {

                try {

                    const qrDataUrl =
                        await QRCode.toDataURL(
                            String(
                                qr.token
                            ),
                            {
                                width: 500,

                                margin: 1,

                                errorCorrectionLevel:
                                    "H",
                            }
                        );

                    cards.push(`
                        <div class="qr-card">

                            <div class="qr-title">
                                NASHA
                            </div>

                            <img
                                class="qr-image"
                                src="${qrDataUrl}"
                                alt="Nasha QR"
                            />

                            <div class="qr-number">
                                ${escapeHtml(
                        qr.qrNumber
                    )}
                            </div>

                        </div>
                    `);

                } catch (error) {

                    console.error(
                        "QR IMAGE GENERATION ERROR:",
                        error
                    );

                    cards.push(`
                        <div class="qr-card">

                            <div class="qr-title">
                                NASHA
                            </div>

                            <div class="qr-error">
                                QR GENERATION ERROR
                            </div>

                            <div class="qr-number">
                                ${escapeHtml(
                        qr.qrNumber
                    )}
                            </div>

                        </div>
                    `);
                }
            }

            // -----------------------------------------
            // WRITE PRINT DOCUMENT
            // -----------------------------------------

            printWindow.document.write(`
                <!DOCTYPE html>

                <html>

                <head>

                    <meta charset="UTF-8" />

                    <title>
                        Nasha QR Print
                    </title>

                    <style>

                        @page {
                            size: A4;
                            margin: 5mm;
                        }

                        * {
                            box-sizing: border-box;
                        }

                        html,
                        body {
                            margin: 0;
                            padding: 0;
                            width: 100%;
                            background: white;
                        }

                        body {
                            font-family:
                                Arial,
                                Helvetica,
                                sans-serif;
                        }

                        /*
                         * A4:
                         *
                         * 210mm x 297mm
                         *
                         * Card:
                         *
                         * 63.5mm x 63.5mm
                         *
                         * 2.5 inch x 2.5 inch
                         */

                        .print-page {

                            width: 200mm;

                            min-height: 287mm;

                            display: grid;

                            grid-template-columns:
                                repeat(
                                    3,
                                    63.5mm
                                );

                            grid-auto-rows:
                                63.5mm;

                            column-gap:
                                3mm;

                            row-gap:
                                3mm;

                            justify-content:
                                center;

                            align-content:
                                start;

                            padding-top:
                                0;
                        }

                        /*
                         * Individual QR card
                         */

                        .qr-card {

                            width: 63.5mm;

                            height: 63.5mm;

                            border:
                                0.3mm dashed #777;

                            display: flex;

                            flex-direction:
                                column;

                            align-items:
                                center;

                            justify-content:
                                center;

                            padding:
                                3mm;

                            overflow: hidden;

                            break-inside:
                                avoid;

                            page-break-inside:
                                avoid;
                        }

                        /*
                         * NASHA title
                         */

                        .qr-title {

                            font-size:
                                12pt;

                            font-weight:
                                700;

                            letter-spacing:
                                1px;

                            margin-bottom:
                                2mm;

                            text-align:
                                center;
                        }

                        /*
                         * Actual QR image
                         */

                        .qr-image {

                            width:
                                48mm;

                            height:
                                48mm;

                            object-fit:
                                contain;

                            display:
                                block;
                        }

                        /*
                         * QR Number
                         */

                        .qr-number {

                            margin-top:
                                1.5mm;

                            font-size:
                                7.5pt;

                            font-weight:
                                700;

                            text-align:
                                center;

                            white-space:
                                nowrap;

                            overflow:
                                hidden;

                            max-width:
                                100%;
                        }

                        /*
                         * Error state
                         */

                        .qr-error {

                            width:
                                48mm;

                            height:
                                48mm;

                            display:
                                flex;

                            align-items:
                                center;

                            justify-content:
                                center;

                            text-align:
                                center;

                            font-size:
                                8pt;

                            color:
                                #cc0000;

                            border:
                                1px solid #cc0000;
                        }

                        /*
                         * Print behaviour
                         */

                        @media print {

                            html,
                            body {

                                width:
                                    210mm;

                                height:
                                    297mm;

                            }

                            .print-page {

                                break-after:
                                    page;

                            }

                            .qr-card {

                                break-inside:
                                    avoid;

                                page-break-inside:
                                    avoid;

                            }

                        }

                    </style>

                </head>

                <body>

                    <div class="print-page">

                        ${cards.join("")}

                    </div>

                    <script>

                        window.onload =
                            function () {

                                setTimeout(
                                    function () {

                                        window.print();

                                    },
                                    500
                                );

                            };

                    </script>

                </body>

                </html>
            `);

            printWindow.document.close();
        };

    // =================================================
    // ESCAPE HTML
    // =================================================

    const escapeHtml = (value) => {

        return String(
            value ?? ""
        )
            .replace(
                /&/g,
                "&amp;"
            )
            .replace(
                /</g,
                "&lt;"
            )
            .replace(
                />/g,
                "&gt;"
            )
            .replace(
                /"/g,
                "&quot;"
            )
            .replace(
                /'/g,
                "&#039;"
            );
    };

    // =================================================
    // RENDER
    // =================================================

    return (
        <div className="space-y-6 p-6">

            {/* =========================================
                HEADER
            ========================================= */}

            <div>

                <h1 className="text-2xl font-bold">
                    Nasha QR Management
                </h1>

                <p className="mt-1 text-sm text-gray-500">
                    Generate, print and manage
                    Nasha QR cards.
                </p>

            </div>

            {/* =========================================
                REPORT
            ========================================= */}

            <NashaReport />

            {/* =========================================
                QR GENERATOR
            ========================================= */}

            <NashaQRGenerator
                onGenerated={
                    handleGenerated
                }
            />

            {/* =========================================
                QR SCANNER
            ========================================= */}

            <NashaQRScanner
                onUpdated={
                    handleUpdated
                }
            />

            {/* =========================================
                QR TABLE
            ========================================= */}

            <div
                className="
                    rounded-xl
                    border
                    bg-white
                    p-5
                    shadow-sm
                "
            >

                {/* -------------------------------------
                    TABLE HEADER
                ------------------------------------- */}

                <div
                    className="
                        mb-4
                        flex
                        flex-col
                        gap-3
                        md:flex-row
                        md:items-center
                        md:justify-between
                    "
                >

                    <div>

                        <h2
                            className="
                                text-lg
                                font-semibold
                            "
                        >
                            QR Codes
                        </h2>

                        <p
                            className="
                                text-sm
                                text-gray-500
                            "
                        >
                            Select QR cards and
                            print them on A4 paper.
                        </p>

                    </div>

                    {/* ---------------------------------
                        PRINT BUTTON
                    --------------------------------- */}

                    <button
                        type="button"
                        disabled={
                            printing ||
                            selectedIds.length ===
                            0
                        }
                        onClick={
                            handlePrint
                        }
                        className="
                            rounded-lg
                            bg-black
                            px-5
                            py-2.5
                            font-medium
                            text-white
                            transition
                            hover:bg-gray-800
                            disabled:cursor-not-allowed
                            disabled:opacity-40
                        "
                    >

                        {printing
                            ? "Preparing..."
                            : `Print Selected (${selectedIds.length})`
                        }

                    </button>

                </div>

                {/* -------------------------------------
                    SEARCH
                ------------------------------------- */}

                <div className="mb-5">

                    <input
                        type="text"
                        value={search}
                        onChange={(e) =>
                            setSearch(
                                e.target.value
                            )
                        }
                        placeholder="
                            Search QR number,
                            customer or mobile...
                        "
                        className="
                            w-full
                            rounded-lg
                            border
                            px-4
                            py-2.5
                            outline-none
                            transition
                            focus:ring-2
                        "
                    />

                </div>

                {/* -------------------------------------
                    TABLE
                ------------------------------------- */}

                <NashaQRTable
                    qrs={qrs}
                    selectedIds={
                        selectedIds
                    }
                    onSelect={
                        handleSelect
                    }
                    onSelectAll={
                        handleSelectAll
                    }
                    loading={
                        loading
                    }
                />

            </div>

        </div>
    );
};

export default NashaQRManagement;
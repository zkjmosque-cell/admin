import React, {
    useEffect,
    useRef,
    useState
} from "react";

import { getNashaQR } from "../services/nashaApi";

export default function NashaTicketPrint({
                                             ticket,
                                             onClose
                                         }) {
    const printRef = useRef(null);

    const [qrImage, setQrImage] = useState("");
    const [loading, setLoading] = useState(true);
    const [qrError, setQrError] = useState("");

    // =====================================================
    // LOAD QR CODE
    // =====================================================

    useEffect(() => {
        let mounted = true;

        const loadQR = async () => {
            try {
                setLoading(true);
                setQrError("");

                if (!ticket?.id) {
                    throw new Error(
                        "Ticket ID is missing"
                    );
                }

                const response =
                    await getNashaQR(ticket.id);

                const image =
                    response?.data?.qrImage;

                if (!image) {
                    throw new Error(
                        "QR image was not returned"
                    );
                }

                if (mounted) {
                    setQrImage(image);
                }

            } catch (error) {
                console.error(
                    "Nasha QR generation error:",
                    error
                );

                if (mounted) {
                    setQrError(
                        "Unable to generate QR code."
                    );
                }

            } finally {
                if (mounted) {
                    setLoading(false);
                }
            }
        };

        loadQR();

        return () => {
            mounted = false;
        };
    }, [ticket?.id]);

    // =====================================================
    // FORMAT AMOUNT
    // =====================================================

    const formattedAmount =
        Number(
            ticket?.amountPaid || 0
        ).toLocaleString(
            "en-LK",
            {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
            }
        );

    // =====================================================
    // PRINT TICKET
    // =====================================================

    const printTicket = () => {
        if (!printRef.current) {
            return;
        }

        const content =
            printRef.current.innerHTML;

        const printWindow =
            window.open(
                "",
                "_blank",
                "width=900,height=900"
            );

        if (!printWindow) {
            alert(
                "Please allow pop-ups to print the ticket."
            );

            return;
        }

        printWindow.document.write(`
<!DOCTYPE html>

<html>

<head>

    <meta charset="UTF-8">

    <meta
        name="viewport"
        content="width=device-width, initial-scale=1.0"
    >

    <title>
        Nasha Ticket -
        ${ticket?.ticketNo || ""}
    </title>

    <style>

        /* =================================================
           GLOBAL
        ================================================= */

        * {
            box-sizing: border-box;

            -webkit-print-color-adjust:
                exact;

            print-color-adjust:
                exact;
        }

        html,
        body {

            width: 148mm;

            height: 210mm;

            margin: 0;

            padding: 0;

            background: #ffffff;

            font-family:
                Arial,
                Helvetica,
                sans-serif;
        }

        body {

            overflow: hidden;
        }

        /* =================================================
           A5 PAGE

           148mm × 210mm
        ================================================= */

        .print-page {

            width: 148mm;

            height: 210mm;

            margin: 0;

            padding: 0;

            display: flex;

            flex-direction: column;

            background: #ffffff;
        }

        /* =================================================
           RECEIPT

           4 × 52.5mm = 210mm

           NO GAP
           NO MARGIN
           NO EXTRA BOTTOM SPACE
        ================================================= */

        .receipt {

            width: 148mm;

            height: 52.5mm;

            min-height: 52.5mm;

            max-height: 52.5mm;

            flex: 0 0 52.5mm;

            margin: 0;

            padding: 0;

            position: relative;

            overflow: hidden;

            background: #ffffff;

            border-left:
                0.3mm solid #222;

            border-right:
                0.3mm solid #222;

            border-top:
                0.3mm solid #222;

            display: flex;

            flex-direction: column;
        }

        .receipt:last-child {

            border-bottom:
                0.3mm solid #222;
        }

        /* =================================================
           HEADER
        ================================================= */

        .header {

            height: 11mm;

            min-height: 11mm;

            display: flex;

            align-items: center;

            justify-content: space-between;

            padding:
                1.8mm 4mm;

            background: #fafafa;

            border-bottom:
                0.25mm solid #222;
        }

        /* =================================================
           MOSQUE BRAND
        ================================================= */

        .mosque {

            display: flex;

            flex-direction: column;

            justify-content: center;

            min-width: 0;
        }

        .mosque-name {

            font-size: 11px;

            font-weight: 900;

            color: #111;

            line-height: 1.15;

            letter-spacing:
                0.2px;

            text-transform:
                uppercase;

            white-space:
                nowrap;
        }

        .mosque-location {

            margin-top:
                0.8mm;

            font-size: 5.5px;

            font-weight: 700;

            color: #666;

            letter-spacing:
                0.7px;

            text-transform:
                uppercase;
        }

        /* =================================================
           TICKET TITLE
        ================================================= */

        .ticket-title {

            text-align: right;

            display: flex;

            flex-direction: column;

            justify-content: center;
        }

        .ticket-title-main {

            font-size: 10px;

            font-weight: 900;

            color: #111;

            letter-spacing:
                0.7px;
        }

        .ticket-title-sub {

            margin-top:
                0.7mm;

            font-size: 5px;

            font-weight: 700;

            color: #777;

            letter-spacing:
                0.5px;

            text-transform:
                uppercase;
        }

        /* =================================================
           BODY
        ================================================= */

        .body {

            height: 34mm;

            min-height: 34mm;

            display: flex;

            align-items: center;

            padding:
                2mm 4mm;

            gap: 3mm;

            flex: 1;

            min-width: 0;
        }

        /* =================================================
           DETAILS
        ================================================= */

        .details {

            flex: 1;

            min-width: 0;

            height: 100%;

            display: flex;

            flex-direction: column;

            justify-content: center;
        }

        .customer-name {

            font-size: 12px;

            font-weight: 900;

            color: #111;

            margin-bottom:
                2mm;

            white-space:
                nowrap;

            overflow:
                hidden;

            text-overflow:
                ellipsis;
        }

        /* =================================================
           INFORMATION
        ================================================= */

        .information {

            display: flex;

            align-items: flex-start;

            gap: 8mm;
        }

        .info-column {

            display: flex;

            flex-direction: column;

            gap: 2mm;
        }

        .info-item {

            display: flex;

            flex-direction: column;
        }

        .label {

            font-size: 5px;

            font-weight: 800;

            color: #777;

            letter-spacing:
                0.5px;

            text-transform:
                uppercase;

            margin-bottom:
                0.5mm;
        }

        .value {

            font-size: 8px;

            font-weight: 800;

            color: #111;

            line-height: 1.1;
        }

        .amount {

            font-size: 9px;

            font-weight: 900;
        }

        .nasha {

            font-size: 11px;

            font-weight: 900;
        }

        /* =================================================
           QR AREA
        ================================================= */

        .qr-area {

            width: 31mm;

            min-width: 31mm;

            height: 100%;

            border-left:
                0.25mm solid #ddd;

            padding-left:
                3mm;

            display: flex;

            flex-direction: column;

            align-items: center;

            justify-content: center;
        }

        .qr {

            width: 25mm;

            height: 25mm;

            object-fit: contain;

            display: block;
        }

        .qr-label {

            margin-top:
                0.8mm;

            font-size: 4.5px;

            font-weight: 800;

            color: #666;

            letter-spacing:
                0.4px;

            text-transform:
                uppercase;

            text-align: center;
        }

        .qr-loading {

            font-size: 6px;

            color: #777;

            text-align: center;
        }

        .qr-error {

            font-size: 6px;

            color: #c00;

            text-align: center;

            line-height: 1.2;
        }

        /* =================================================
           FOOTER
        ================================================= */

        .footer {

            height: 7.5mm;

            min-height: 7.5mm;

            display: flex;

            align-items: center;

            justify-content: space-between;

            padding:
                1mm 4mm;

            border-top:
                0.25mm solid #ddd;
        }

        .ticket-number {

            font-size: 6px;

            font-weight: 900;

            color: #111;

            letter-spacing:
                0.5px;
        }

        .footer-note {

            font-size: 4.5px;

            color: #777;

            text-align: right;

            white-space:
                nowrap;
        }

        /* =================================================
           PRINT SETTINGS
        ================================================= */

        @page {

            size: A5 portrait;

            margin: 0;
        }

        @media print {

            html,
            body {

                width: 148mm;

                height: 210mm;

                margin: 0;

                padding: 0;
            }

            .print-page {

                width: 148mm;

                height: 210mm;

                margin: 0;

                padding: 0;
            }

            .receipt {

                page-break-inside:
                    avoid;

                break-inside:
                    avoid;
            }
        }

    </style>

</head>

<body>

    <div class="print-page">

        ${content}

    </div>

</body>

</html>
        `);

        printWindow.document.close();

        printWindow.focus();

        setTimeout(() => {

            printWindow.print();

            setTimeout(() => {

                printWindow.close();

            }, 500);

        }, 500);
    };

    // =====================================================
    // PREVIEW
    // =====================================================

    return (
        <div
            className="
                fixed
                inset-0
                z-50
                bg-black/60
                flex
                items-center
                justify-center
                p-4
            "
        >

            <div
                className="
                    bg-white
                    rounded-2xl
                    shadow-2xl
                    w-full
                    max-w-3xl
                    max-h-[95vh]
                    overflow-y-auto
                "
            >

                {/* =================================================
                   MODAL HEADER
                ================================================= */}

                <div
                    className="
                        sticky
                        top-0
                        z-20
                        bg-white
                        border-b
                        px-6
                        py-4
                        flex
                        items-center
                        justify-between
                    "
                >

                    <div>

                        <h2
                            className="
                                text-lg
                                font-bold
                                text-gray-900
                            "
                        >
                            Nasha Ticket Preview
                        </h2>

                        <p
                            className="
                                text-xs
                                text-gray-500
                                mt-1
                            "
                        >
                            A5 Portrait · 4 Receipts
                        </p>

                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        className="
                            w-9
                            h-9
                            rounded-full
                            bg-gray-100
                            hover:bg-gray-200
                            text-gray-600
                            text-xl
                            transition
                        "
                    >
                        ×
                    </button>

                </div>

                {/* =================================================
                   PREVIEW AREA
                ================================================= */}

                <div
                    className="
                        p-6
                        bg-gray-100
                    "
                >

                    <div
                        className="
                            bg-white
                            shadow-lg
                            mx-auto
                        "
                        style={{
                            width: "148mm",
                            maxWidth: "100%"
                        }}
                    >

                        <div
                            ref={printRef}
                        >

                            {/* =================================================
                               RECEIPT
                            ================================================= */}

                            <div className="receipt">

                                {/* HEADER */}

                                <div className="header">

                                    <div className="mosque">

                                        <div
                                            className="
                                                mosque-name
                                            "
                                        >
                                            Zaviyathul Khairiya
                                            Jumua'h Masjid
                                        </div>

                                        <div
                                            className="
                                                mosque-location
                                            "
                                        >
                                            Mattakkuliya, Colombo 15
                                        </div>

                                    </div>

                                    <div
                                        className="
                                            ticket-title
                                        "
                                    >

                                        <div
                                            className="
                                                ticket-title-main
                                            "
                                        >
                                            NASHA TICKET
                                        </div>

                                        <div
                                            className="
                                                ticket-title-sub
                                            "
                                        >
                                            PAYMENT RECEIPT
                                        </div>

                                    </div>

                                </div>

                                {/* BODY */}

                                <div className="body">

                                    {/* DETAILS */}

                                    <div className="details">

                                        <div
                                            className="
                                                customer-name
                                            "
                                        >
                                            {ticket?.name ||
                                                "Customer"}
                                        </div>

                                        <div
                                            className="
                                                information
                                            "
                                        >

                                            {/* COLUMN 1 */}

                                            <div
                                                className="
                                                    info-column
                                                "
                                            >

                                                <div
                                                    className="
                                                        info-item
                                                    "
                                                >

                                                    <span
                                                        className="
                                                            label
                                                        "
                                                    >
                                                        Ticket No
                                                    </span>

                                                    <span
                                                        className="
                                                            value
                                                        "
                                                    >
                                                        {ticket?.ticketNo ||
                                                            "-"}
                                                    </span>

                                                </div>

                                                <div
                                                    className="
                                                        info-item
                                                    "
                                                >

                                                    <span
                                                        className="
                                                            label
                                                        "
                                                    >
                                                        Amount Paid
                                                    </span>

                                                    <span
                                                        className="
                                                            value
                                                            amount
                                                        "
                                                    >
                                                        Rs.{" "}
                                                        {
                                                            formattedAmount
                                                        }
                                                    </span>

                                                </div>

                                            </div>

                                            {/* COLUMN 2 */}

                                            <div
                                                className="
                                                    info-column
                                                "
                                            >

                                                <div
                                                    className="
                                                        info-item
                                                    "
                                                >

                                                    <span
                                                        className="
                                                            label
                                                        "
                                                    >
                                                        Nasha Ordered
                                                    </span>

                                                    <span
                                                        className="
                                                            value
                                                            nasha
                                                        "
                                                    >
                                                        {ticket?.nashaQuantity ??
                                                            0}
                                                    </span>

                                                </div>

                                                <div
                                                    className="
                                                        info-item
                                                    "
                                                >

                                                    <span
                                                        className="
                                                            label
                                                        "
                                                    >
                                                        Status
                                                    </span>

                                                    <span
                                                        className="
                                                            value
                                                        "
                                                    >
                                                        PAID
                                                    </span>

                                                </div>

                                            </div>

                                        </div>

                                    </div>

                                    {/* QR */}

                                    <div
                                        className="
                                            qr-area
                                        "
                                    >

                                        {loading && (
                                            <div
                                                className="
                                                    qr-loading
                                                "
                                            >
                                                Generating QR...
                                            </div>
                                        )}

                                        {!loading &&
                                            qrError && (
                                                <div
                                                    className="
                                                        qr-error
                                                    "
                                                >
                                                    {qrError}
                                                </div>
                                            )}

                                        {!loading &&
                                            !qrError &&
                                            qrImage && (
                                                <>
                                                    <img
                                                        src={
                                                            qrImage
                                                        }
                                                        alt="
                                                            Nasha QR
                                                        "
                                                        className="
                                                            qr
                                                        "
                                                    />

                                                    <div
                                                        className="
                                                            qr-label
                                                        "
                                                    >
                                                        Scan to
                                                        Verify
                                                    </div>
                                                </>
                                            )}

                                    </div>

                                </div>

                                {/* FOOTER */}

                                <div className="footer">

                                    <div
                                        className="
                                            ticket-number
                                        "
                                    >
                                        {ticket?.ticketNo ||
                                            "-"}
                                    </div>

                                    <div
                                        className="
                                            footer-note
                                        "
                                    >
                                        DO NOT LOSE THIS TICKET.THE QR CODE IS REQUIRED FOR NASHA COLLECTION.
                                    </div>

                                </div>

                            </div>

                        </div>

                    </div>

                </div>

                {/* =================================================
                   ACTIONS
                ================================================= */}

                <div
                    className="
                        px-6
                        py-4
                        border-t
                        bg-white
                        flex
                        gap-3
                    "
                >

                    <button
                        type="button"
                        onClick={printTicket}
                        disabled={
                            loading ||
                            !qrImage
                        }
                        className="
                            flex-1
                            bg-green-700
                            hover:bg-green-800
                            disabled:bg-gray-300
                            disabled:cursor-not-allowed
                            text-white
                            font-semibold
                            py-3
                            rounded-xl
                            transition
                        "
                    >
                        {loading
                            ? "Generating QR..."
                            : "Print Nasha Ticket"}
                    </button>

                    <button
                        type="button"
                        onClick={onClose}
                        className="
                            px-6
                            py-3
                            border
                            border-gray-300
                            hover:bg-gray-50
                            text-gray-700
                            font-semibold
                            rounded-xl
                            transition
                        "
                    >
                        Close
                    </button>

                </div>

            </div>

        </div>
    );
}
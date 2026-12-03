const escapeHtml = (
    value
) => {
    return String(value ?? "")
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


// =====================================================
// PRINT NASHA RECEIPT
// SIZE: 74mm × 105mm
// =====================================================

export const printNashaReceipt = (
    receipt
) => {
    if (!receipt) {
        return;
    }

    const printWindow =
        window.open(
            "",
            "_blank",
            "width=500,height=700"
        );

    if (!printWindow) {
        alert(
            "Please allow pop-ups to print the receipt."
        );

        return;
    }

    const amount =
        Number(
            receipt.amountPaid || 0
        );

    const paymentDate =
        receipt.paymentDate
            ? new Date(
                receipt.paymentDate
            )
            : new Date();

    const date =
        paymentDate.toLocaleDateString(
            "en-GB"
        );

    const time =
        paymentDate.toLocaleTimeString(
            "en-GB",
            {
                hour: "2-digit",
                minute: "2-digit",
            }
        );

    const formattedAmount =
        amount.toLocaleString(
            "en-LK",
            {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
            }
        );

    const receiptNo =
        escapeHtml(
            receipt.receiptNo ||
            "-"
        );

    const customerName =
        escapeHtml(
            receipt.customerName ||
            "-"
        );

    const nashaAccount =
        escapeHtml(
            receipt.nashaAccount ||
            "-"
        );

    printWindow.document.open();

    printWindow.document.write(`
<!DOCTYPE html>

<html>

<head>

<meta charset="UTF-8">

<title>
Nasha Receipt ${receiptNo}
</title>

<style>

@page {
    size: 74mm 105mm;
    margin: 0;
}

* {
    box-sizing: border-box;
}

html,
body {
    margin: 0;
    padding: 0;
    width: 74mm;
    height: 105mm;
}

body {
    font-family:
        Arial,
        Helvetica,
        sans-serif;

    background: white;
    color: #111;
}

.receipt {
    width: 74mm;
    height: 105mm;

    padding:
        5mm
        5mm
        4mm
        5mm;

    overflow: hidden;
}

.header {
    text-align: center;
}

.masjid {
    font-size: 10px;
    font-weight: 800;
    line-height: 1.2;
}

.location {
    margin-top: 1mm;
    font-size: 7px;
    color: #555;
}

.title {
    margin-top: 4mm;
    text-align: center;
    font-size: 10px;
    font-weight: 800;
}

.line {
    border-top:
        1px dashed #555;

    margin:
        3mm
        0;
}

.row {
    display: flex;

    justify-content:
        space-between;

    align-items:
        flex-start;

    gap: 3mm;

    margin:
        2mm
        0;

    font-size: 8px;
}

.row-label {
    color: #555;
    flex-shrink: 0;
}

.row-value {
    text-align: right;
    font-weight: 700;
    max-width: 43mm;
    word-break: break-word;
}

.amount-box {
    display: flex;

    justify-content:
        space-between;

    align-items:
        center;

    margin-top: 4mm;

    font-size: 9px;

    font-weight: 700;
}

.amount {
    font-size: 13px;
    font-weight: 800;
}

.thank-you {
    margin-top: 5mm;

    text-align: center;

    font-size: 8px;

    font-weight: 700;
}

.footer {
    margin-top: 2mm;

    text-align: center;

    font-size: 6.5px;

    color: #777;
}

@media screen {

    body {
        padding: 10mm;
        background: #eeeeee;
    }

    .receipt {
        background: white;

        box-shadow:
            0 2px 12px
            rgba(
                0,
                0,
                0,
                0.15
            );
    }

}

</style>

</head>

<body>

<div class="receipt">

    <div class="header">

        <div class="masjid">
            ZAVIYATHUL KHAIRIYA JUMUA'H MASJID
        </div>

        <div class="location">
            MATTAKKULIYA, COLOMBO 15
        </div>

    </div>


    <div class="title">
        NASHA PAYMENT RECEIPT
    </div>


    <div class="line"></div>


    <div class="row">

        <span class="row-label">
            Receipt No
        </span>

        <span class="row-value">
            ${receiptNo}
        </span>

    </div>


    <div class="row">

        <span class="row-label">
            Date
        </span>

        <span class="row-value">
            ${date}
        </span>

    </div>


    <div class="row">

        <span class="row-label">
            Time
        </span>

        <span class="row-value">
            ${time}
        </span>

    </div>


    <div class="row">

        <span class="row-label">
            Customer
        </span>

        <span class="row-value">
            ${customerName}
        </span>

    </div>


    <div class="row">

        <span class="row-label">
            Nasha Account
        </span>

        <span class="row-value">
            ${nashaAccount}
        </span>

    </div>


    <div class="line"></div>


    <div class="amount-box">

        <span>
            AMOUNT PAID
        </span>

        <span class="amount">
            Rs. ${formattedAmount}
        </span>

    </div>


    <div class="line"></div>


    <div class="thank-you">
        Thank you.
    </div>


    <div class="footer">
        Zaviyathul Khairiya Jumua'h Masjid
    </div>

</div>


<script>

window.onload = function () {

    setTimeout(
        function () {

            window.print();

        },
        300
    );

};

window.onafterprint = function () {

    setTimeout(
        function () {

            window.close();

        },
        300
    );

};

</script>

</body>

</html>
    `);

    printWindow.document.close();
};
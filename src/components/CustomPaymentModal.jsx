import React, { useState, useEffect } from "react";
import API from "../services/api";

const CustomPaymentModal = ({ onClose }) => {

    const [saving, setSaving] = useState(false);   // ✅ ADD THIS
    const today = () => {
        const d = new Date();
        d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
        return d.toISOString().split("T")[0];
    };

    const [form, setForm] = useState({
        name: "",
        description: "",
        amount: "",
        date: today()
    });


    const handleChange = (e) => {

        let value = e.target.value;

        if (e.target.name === "name" || e.target.name === "description") {
            value = value.toUpperCase();
        }

        setForm({
            ...form,
            [e.target.name]: value
        });

    };

    const savePayment = async () => {

        if (!form.name.trim()) {
            alert("Please enter a name");
            return;
        }

        if (!form.amount || isNaN(form.amount)) {
            alert("Please enter a valid amount");
            return;
        }

        try {

            setSaving(true);   // disable button

            const res = await API.post("/custom-payments", {
                name: form.name,
                description: form.description,
                amount: Number(form.amount),
                date: form.date
            });

            generateReceipt({
                ...res.data,
                description: form.description,
                name: form.name,
                amount: form.amount,
                date: form.date
            });

            onClose();

        } catch (err) {

            console.error(err);
            alert("Payment failed");

        } finally {

            setSaving(false);  // enable again if needed

        }

    };

    const generateReceipt = (payment) => {
        const w = window.open("", "PRINT", "height=800,width=600");

        w.document.write(`
<html>
<head>
<title>Zaviyathul Khairiya Jumua'h Masjid Receipt</title>

<style>

@page{
  size:A5;
  margin:0;
}

*{ box-sizing:border-box; }

html,body{
  margin:0;
  padding:0;
  width:148mm;
  height:210mm;
  font-family:'Segoe UI', Arial, sans-serif;
}

.receipt-border > *{
  position:relative;
  z-index:1;
}

.page-wrapper{
  width:100%;
  height:100%;
  padding:6mm;
  display:flex;
}

.receipt{
  flex:1;
  border:2px solid #0f766e;
  padding:8mm;
  display:flex;
  flex-direction:column;
  position:relative;
  overflow:hidden;
}

/* HEADER */

.header{
  text-align:center;
  border-bottom:2px solid #0f766e;
  padding-bottom:6px;
}

.logo{
  width:80px;   /* bigger logo */
  margin-bottom:4px;
}

.mosque{
  font-size:18px;
  font-weight:700;
  color:#0f766e;
}

.location{
  font-size:13px;
}

.receipt-title{
  font-size:14px;
  font-weight:700;
  letter-spacing:2px;
  margin-top:4px;
}

/* CONTENT */

.content{
  flex:1;
  margin-top:12px;
}

.row{
  display:grid;
  grid-template-columns:130px auto;
  padding:4px 0;
  border-bottom:2px dashed #999;
}

.label{
  font-weight:600;
  color:#555;
}

.value{
  font-weight:600;
}

/* AMOUNT */

.amount-box{
  margin:18px 0;
  padding:14px;
  border:2px dashed #10b981;
  text-align:center;
}

.amount{
  font-size:34px;
  font-weight:600;
  color:#065f46;
}

/* MESSAGE */

.message{
  text-align:center;
  font-size:12px;
  margin-top:8px;
}

/* BANK DETAILS */

.bank{
  margin-top:80px;
  font-size:12px;
}

.bank-title{
  font-weight:700;
  margin-bottom:4px;
}

/* FOOTER AREA */

.footer-area{
  margin-top:auto;
  display:flex;
  justify-content:space-between;
  align-items:flex-end;
  padding-top:20px;
}

.signature{
  text-align:center;
  width:150px;
}

.sig-line{
  border-top:1.5px solid black;
  margin-bottom:4px;
}

/* WATERMARK */

.watermark{
  position:absolute;
  top:50%;
  left:50%;
  transform:translate(-50%,-50%);
  width:50%;
  opacity:0.5;
  filter: grayscale(100%);
  z-index:0;
}

@media print {
  img{
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }
}

</style>
</head>

<body>

<div class="page-wrapper">

<div class="receipt">



<div class="header">
<img src="/logo.png" class="logo"/>
<div class="mosque">Zaviyathul Khairiya Jumua'h Masjid</div>
<div class="location">22, Zaviya Lane, Mattakkuliya, Colombo 15.</div>
<div class="receipt-title">DONATION RECEIPT</div>
</div>

<div class="content">

<div class="row">
<span class="label">Receipt No</span>
<span class="value">#${payment.receiptNo}</span>
</div>

<div class="row">
<span class="label">Date</span>
<span class="value">${new Date(payment.date).toLocaleDateString()}</span>
</div>

<div class="row">
<span class="label">Name</span>
<span class="value">${payment.name || "WALK-IN DONOR"}</span>
</div>

<div class="row">
<span class="label">Purpose</span>
<span class="value">${payment.description || "-"}</span>
</div>

<div class="amount-box">
<div>Amount Received</div>
<div class="amount">LKR ${Number(payment.amount).toLocaleString()}/=</div>
</div>

<div class="message">
Jazakumullahu Khairan for your generous donation. May Allah accept it from you.
</div>

<div class="bank">
<div class="bank-title">Masjid Contact & Donation Inquiries</div>
<div>Account Name : ZAVIYATHUL KHAIRIYA JUMUA'H MASJID</div>
<div>Address : 22, Zaviya Lane, Mattakkuliya, Colombo 15</div>
<div>Tel : +94 11 252 0924</div>
<div>Email : info@zkjm.lk</div>
</div>

</div>

<div class="footer-area">

<div style="font-size:10px;color:#666">
System Generated Receipt
</div>

<div class="signature">
<div class="sig-line"></div>
Treasurer
</div>

</div>

</div>

</div>

</body>
</html>
`);
        w.document.close();
        w.onload = function () {
            w.focus();
            w.print();
        };
    };

    return (

        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center">

            <div className="bg-white p-6 rounded w-96">

                <h2 className="text-xl font-bold mb-4">
                    Custom Mosque Payment
                </h2>

                <input
                    name="name"
                    placeholder="Name"
                    className="border p-2 w-full mb-3 uppercase"
                    value={form.name}
                    onChange={handleChange}
                />

                <input
                    name="description"
                    placeholder="Description"
                    className="border p-2 w-full mb-3 uppercase"
                    value={form.description}
                    onChange={handleChange}
                />

                <input
                    name="amount"
                    type="number"
                    placeholder="Amount"
                    className="border p-2 w-full mb-3"
                    value={form.amount}
                    onChange={handleChange}
                />

                <input
                    name="date"
                    type="date"
                    className="border p-2 w-full mb-4"
                    value={form.date}
                    onChange={handleChange}
                />

                <div className="flex justify-between">

                    <button
                        onClick={savePayment}
                        disabled={saving}
                        className={`px-4 py-2 rounded text-white ${
                            saving ? "bg-gray-400 cursor-not-allowed" : "bg-green-600"
                        }`}
                    >
                        {saving ? "Saving..." : "Save Payment"}
                    </button>

                    <button
                        onClick={onClose}
                        className="bg-gray-400 text-white px-4 py-2 rounded"
                    >
                        Cancel
                    </button>

                </div>

            </div>

        </div>

    );
};

export default CustomPaymentModal;
import React, { forwardRef } from "react";

export const QRPrintPage = forwardRef(({ families }, ref) => {

    // 🔹 8 cards per page
    const chunkArray = (arr, size) => {
        const result = [];
        for (let i = 0; i < arr.length; i += size) {
            result.push(arr.slice(i, i + size));
        }
        return result;
    };

    const pages = chunkArray(families, 8);

    return (
        <div ref={ref} className="print-wrapper">
            <style>
                {`
                @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');

                .print-wrapper {
                    background-color: #f8fafc; 
                    width: 100%;
                    font-family: 'Inter', 'Helvetica Neue', Helvetica, Arial, sans-serif;
                    display: flex;
                    flex-direction: column;
                    align-items: center; 
                    padding-top: 20px; 
                }

                .print-page {
                    page-break-after: always;
                    break-after: page;
                    page-break-inside: avoid;
                    break-inside: avoid;
                    padding: 3mm 2mm; 
                    margin-bottom: 0; 
                    background-color: white; 
                    width: 100%;
                    max-width: 210mm; 
                    max-height: 278mm;
                    overflow: hidden;
                    box-sizing: border-box;
                }

                .print-page:last-child {
                    page-break-after: auto !important;
                    break-after: auto !important;
                }

                .qr-grid-container {
                    display: grid;
                    grid-template-columns: repeat(2, 1fr);
                    grid-template-rows: repeat(4, 52mm); 
                    gap: 5mm 4mm; 
                    width: 100%;
                    box-sizing: border-box;
                }

                .qr-card {
                    break-inside: avoid;
                    page-break-inside: avoid;
                    height: 52mm; 
                    border: 1px solid #cbd5e1; 
                    border-radius: 10px;
                    padding: 6px 10px; 
                    display: flex;
                    flex-direction: column;
                    background-color: #fff;
                    position: relative;
                    overflow: hidden;
                    justify-content: space-between; 
                    box-sizing: border-box;
                }

                .qr-card::before {
                    content: '';
                    position: absolute;
                    left: 0;
                    top: 0;
                    bottom: 0;
                    width: 5px;
                    background-color: #3b82f6; 
                }

                .masjid-header {
                    margin: 0 0 4px 0; 
                    font-size: 8.5pt;
                    font-weight: 700;
                    text-transform: uppercase;
                    letter-spacing: 0.5px;
                    color: #64748b;
                    text-align: center;
                    border-bottom: 1px solid #f1f5f9;
                    padding-bottom: 6px; 
                    line-height: 1.2;
                }

                .card-content {
                    display: flex;
                    flex-direction: row;
                    align-items: center;
                    flex-grow: 1;
                }

                .qr-left {
                    flex-shrink: 0;
                    margin-right: 12px;
                    margin-left: 5px; 
                    padding: 4px;
                    border: 1px solid #e2e8f0;
                    border-radius: 8px;
                    background-color: #fff;
                }

                .qr-image {
                    width: 36mm; 
                    height: 36mm;
                    display: block;
                    border-radius: 4px;
                }

                .qr-right {
                    flex-grow: 1;
                    display: flex;
                    flex-direction: column;
                    justify-content: center;
                }

                .info-line {
                    margin: 0 0 4px 0; 
                    line-height: 1.2;
                    word-wrap: break-word;
                }

                .field-label {
                    font-weight: 500; 
                    color: #64748b; 
                    font-size: 9pt;
                    margin-right: 4px;
                }

                /* 🔥 REDUCED NAME FONT SIZE */
                .name-text {
                    font-weight: 700; 
                    font-size: 9.5pt; 
                    color: #0f172a; 
                }

                .id-text {
                    font-weight: 700; 
                    font-size: 10pt; 
                    color: #1d4ed8; 
                    letter-spacing: 0.5px;
                }

                .members-badge {
                    font-size: 10pt;
                    font-weight: 800;
                    background-color: #f8fafc;
                    color: #334155;
                    padding: 4px 10px;
                    border-radius: 8px; 
                    display: inline-flex;
                    align-items: center;
                    border: 1px solid #e2e8f0;
                    margin-top: 2px;
                    width: max-content;
                }

                .card-footer {
                    margin-top: 4px; 
                    padding-top: 6px;
                    border-top: 1px dashed #e2e8f0;
                    font-size: 6.5pt;
                    font-weight: 500;
                    color: #94a3b8;
                    text-align: center;
                    line-height: 1.2;
                }

                @media print {
                    body {
                        -webkit-print-color-adjust: exact;
                        print-color-adjust: exact;
                        margin: 0;
                        background-color: white; 
                    }
                    
                    .print-wrapper {
                        align-items: stretch; 
                        padding-top: 0;
                    }
                    
                    .print-page {
                        max-width: none; 
                        margin: 0;
                        box-shadow: none;
                        padding: 0; 
                        max-height: 278mm;
                        overflow: hidden;
                        page-break-after: always;
                        break-after: page;
                    }

                    .print-page:last-child {
                        page-break-after: auto !important;
                        break-after: auto !important;
                    }

                    .qr-card {
                        box-shadow: none !important; 
                        border: 1.5px solid #cbd5e1; 
                        height: 52mm !important;
                    }

                    @page {
                        size: A4 portrait;
                        margin: 8mm 6mm 8mm 6mm; 
                    }
                }
                `}
            </style>

            {pages.map((page, pageIndex) => (
                <div key={pageIndex} className="print-page">
                    <div className="qr-grid-container">
                        {page.map((f) => (
                            <div key={f._id} className="qr-card">
                                <p className="masjid-header">
                                    Zaviyathul Khairiya Jumua'h Masjid, Colombo 15
                                </p>

                                <div className="card-content">
                                    <div className="qr-left">
                                        {f.qrCode ? (
                                            <img
                                                src={f.qrCode}
                                                alt={f.familyId}
                                                className="qr-image"
                                            />
                                        ) : (
                                            <div
                                                style={{
                                                    width: "36mm",
                                                    height: "36mm",
                                                    border: "1px dashed #cbd5e1",
                                                    borderRadius: "4px"
                                                }}
                                            />
                                        )}
                                    </div>

                                    <div className="qr-right">
                                        <div className="info-line">
                                            <span className="field-label">Name:</span>
                                            <span className="name-text">
                                                {f.headTitle || ""} {f.headName}
                                            </span>
                                        </div>

                                        <div className="info-line">
                                            <span className="field-label">Fam ID:</span>
                                            <span className="id-text">
                                                {f.familyId}
                                            </span>
                                        </div>

                                        <div className="members-badge">
                                            👥 {f.totalMembers || 0} {(f.totalMembers || 0) === 1 ? "Member" : "Members"}
                                        </div>
                                    </div>
                                </div>

                                <div className="card-footer">
                                If this card is found, please kindly return it to Zaviyathul Khairiya Jumua'h Masjid, 22 Zaviya Lane, Colombo 15.

                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            ))}
        </div>
    );
});
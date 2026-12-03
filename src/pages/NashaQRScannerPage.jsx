import React from "react";
import NashaQRScanner from "../components/NashaQRScanner";

export default function NashaQRScannerPage() {
    return (
        <div className="mx-auto max-w-7xl px-4 py-6">

            <div className="mb-5">
                <h1 className="text-xl font-bold text-gray-900">
                    Nasha QR Scanner
                </h1>

                <p className="mt-1 text-sm text-gray-500">
                    Scan a Nasha QR code to issue Nasha.
                </p>
            </div>

            <NashaQRScanner />

        </div>
    );
}
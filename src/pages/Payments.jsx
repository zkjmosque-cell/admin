import API from "../services/api";
import { useState, useEffect, useRef } from "react";
import MonthGrid from "../components/MonthGrid";
import CustomPaymentModal from "../components/CustomPaymentModal";

export default function Payments() {

    const currentRequest = useRef(0);
    const searchContainerRef = useRef(null);
    const [searchValue, setSearchValue] = useState("");
    const [suggestions, setSuggestions] = useState([]);
    const [family, setFamily] = useState(null);
    const [summary, setSummary] = useState(null);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const [paymentType, setPaymentType] = useState("Eid Donation");
    const [paymentAmount, setPaymentAmount] = useState("");
    const [customPayments, setCustomPayments] = useState([]);
    const [totalArrearsAll, setTotalArrearsAll] = useState(0);

    const [showCustomPayment, setShowCustomPayment] = useState(false);
    const [saving, setSaving] = useState(false);
    const [editingMonthly, setEditingMonthly] = useState(false);
    const [newMonthlyAmount, setNewMonthlyAmount] = useState("");
    const [savingMonthly, setSavingMonthly] = useState(false);

    const totalArrears = summary?.totalArrears ?? 0;

    // ================================
    // LOAD SUMMARY
    // ================================
    const loadSummary = async (familyId) => {

        try {

            const res = await API.get(`/payments/summary/${familyId}`);

            setSummary(res.data);

        } catch {

            console.log("Summary reload failed");

        }

    };

    const loadTotalArrearsAll = async () => {
        try {
            const res = await API.get("/payments/total-arrears-all");
            setTotalArrearsAll(res.data.totalArrears || 0);
        } catch (err) {
            console.error("Failed to load total arrears", err);
        }
    };

    useEffect(() => {
        loadTotalArrearsAll();
    }, []);

    useEffect(() => {
        const handleClickOutside = (e) => {
            if (searchContainerRef.current && !searchContainerRef.current.contains(e.target)) {
                setSuggestions([]);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    // ================================
    // LOAD CUSTOM PAYMENTS
    // ================================
    const loadCustomPayments = async (familyId) => {

        try {

            const res = await API.get(`/custom-payments/family/${familyId}`);

            setCustomPayments(res.data);

        } catch {

            console.log("Failed loading custom payments");

        }

    };

    // ================================
    // ADD CUSTOM PAYMENT
    // ================================
    const addCustomPayment = async () => {

        if (!paymentAmount) {

            alert("Enter payment amount");
            return;

        }

        try {

            await API.post("/custom-payments", {

                family: family._id,
                familyId: family.familyId,
                headTitle: family.headTitle,   // ADD THIS
                headName: family.headName,
                type: paymentType,
                amount: paymentAmount

            });

            setPaymentAmount("");

            loadCustomPayments(family.familyId);

        } catch {

            alert("Failed to add payment");

        }

    };

    // ================================
    // UPDATE MONTHLY AMOUNT
    // ================================
    const handleSaveMonthlyAmount = async () => {
        const amt = parseFloat(newMonthlyAmount);
        if (isNaN(amt) || amt <= 0) {
            alert("Please enter a valid monthly amount");
            return;
        }

        try {
            setSavingMonthly(true);
            await API.put(`/families/${family._id}`, {
                ...family,
                monthlyAmount: amt
            });

            setFamily(prev => ({
                ...prev,
                monthlyAmount: amt
            }));

            setEditingMonthly(false);
            await loadSummary(family.familyId);
            await loadTotalArrearsAll();
            alert("Monthly amount updated successfully");
        } catch (err) {
            console.error("Failed to update monthly amount", err);
            alert("Failed to update monthly amount");
        } finally {
            setSavingMonthly(false);
        }
    };

    // ================================
    // LIVE SEARCH
    // ================================
    const handleChange = async (value) => {

        const upperValue = value.toUpperCase();

        setSearchValue(upperValue);
        setError("");

        if (!upperValue.trim()) {
            currentRequest.current++;
            setSuggestions([]);
            return;
        }

        const requestId = ++currentRequest.current;

        try {

            const res = await API.get(`/families/search/${encodeURIComponent(upperValue.trim())}`);

            if (requestId !== currentRequest.current) return;

            setSuggestions(res.data || []);

        } catch {
            if (requestId === currentRequest.current) {
                setSuggestions([]);
            }
        }
    };

    // ================================
    // SELECT FAMILY
    // ================================
    const selectFamily = async (fam) => {

        setSearchValue("");
        setSuggestions([]);
        setError("");

        try {

            setLoading(true);

            const res = await API.get(`/families/${fam.familyId}`);

            const familyData = res.data.family || res.data;

            if (!familyData || !familyData._id) {
                throw new Error("Invalid family response");
            }

            setFamily(familyData);
            setNewMonthlyAmount(familyData.monthlyAmount || "");
            setEditingMonthly(false);

            await loadSummary(familyData.familyId);
            await loadCustomPayments(familyData.familyId);

        } catch {

            setFamily(null);
            setSummary(null);
            setError("Family not found");

        } finally {

            setLoading(false);

        }

    };

    // ================================
    // MANUAL SEARCH
    // ================================
    const handleSearch = async () => {

        const upperValue = searchValue.trim().toUpperCase();

        if (!upperValue) {
            setError("Please enter Family ID or Name");
            return;
        }

        try {

            setLoading(true);
            setError("");

            currentRequest.current++;

            // 1. First attempt: Direct lookup by familyId
            try {
                const res = await API.get(`/families/${encodeURIComponent(upperValue)}`);
                const familyData = res.data.family || res.data;
                if (familyData && familyData._id) {
                    setSuggestions([]);
                    selectFamily(familyData);
                    return;
                }
            } catch {
                // Not found by ID, proceed to search by name/keyword
            }

            // 2. Second attempt: Search by name/keyword
            const searchRes = await API.get(`/families/search/${encodeURIComponent(upperValue)}`);
            const results = searchRes.data || [];

            if (results.length === 1) {
                setSuggestions([]);
                selectFamily(results[0]);
                return;
            }

            if (results.length > 1) {
                setSuggestions(results);
                return;
            }

            setFamily(null);
            setSummary(null);
            setError(`No family found matching: "${upperValue}"`);

        } catch {

            setFamily(null);
            setSummary(null);
            setError("Family not found");

        } finally {

            setLoading(false);

        }
    };

    return (

        <div className="max-w-4xl mx-auto p-6">

            <h1 className="text-2xl font-bold mb-6">Payments</h1>

            <div className="bg-red-100 border border-red-300 p-4 rounded-xl mb-4">

                <h2 className="text-lg font-semibold text-red-700">
                    Total Arrears (All Families)
                </h2>

                <p className="text-2xl font-bold text-red-600">
                    Rs. {totalArrearsAll.toLocaleString()}
                </p>


            </div>
            <button
                onClick={() => setShowCustomPayment(true)}
                className="bg-green-600 text-white px-4 py-2 rounded mb-6"
            >
                Custom Payment
            </button>

            {/* SEARCH */}
            <div ref={searchContainerRef} className="relative mb-6">

                <div className="flex gap-4">

                    <div className="relative flex-1">
                        <input
                            placeholder="Search by Family ID, Head Name, or Member Name"
                            className="input w-full pr-10"
                            value={searchValue}
                            onChange={(e) => handleChange(e.target.value)}
                            onKeyDown={(e) => {
                                if (e.key === "Enter") {
                                    handleSearch();
                                }
                            }}
                        />
                        {searchValue && (
                            <button
                                type="button"
                                onClick={() => {
                                    setSearchValue("");
                                    setSuggestions([]);
                                    setError("");
                                }}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 font-bold text-lg cursor-pointer"
                            >
                                ✕
                            </button>
                        )}
                    </div>

                    <button
                        onClick={handleSearch}
                        className="bg-blue-600 hover:bg-blue-700 transition-colors text-white px-6 rounded-xl font-medium cursor-pointer"
                    >
                        {loading ? "Searching..." : "Search"}
                    </button>

                </div>


                {searchValue.trim() && suggestions.length > 0 && (

                    <div
                        className="absolute top-full left-0 bg-white border border-gray-200 w-full mt-1 rounded-xl shadow-2xl z-50 max-h-80 overflow-y-auto">

                        <div className="px-4 py-2 bg-gray-50 border-b text-xs text-gray-500 font-semibold flex justify-between">
                            <span>Matching People / Families ({suggestions.length})</span>
                            <span>Click to select</span>
                        </div>

                        {suggestions.map((fam) => (

                            <div
                                key={fam._id}
                                onClick={() => selectFamily(fam)}
                                className="px-4 py-2.5 hover:bg-blue-50 cursor-pointer border-b last:border-b-0 transition-colors"
                            >

                                <div className="font-semibold text-gray-900 flex items-center gap-2">
                                    <span>{fam.headTitle ? fam.headTitle + " " : ""}{fam.headName}</span>
                                    {fam.matchedMember && (
                                        <span className="text-xs font-normal text-blue-700 bg-blue-100 px-2 py-0.5 rounded-full">
                                            Member: {fam.matchedMember}
                                        </span>
                                    )}
                                </div>

                                <div className="text-sm text-gray-500 flex justify-between mt-0.5">
                                    <span className="font-medium text-blue-600">ID: {fam.familyId}</span>
                                    {fam.houseNumber && <span>House: {fam.houseNumber}</span>}
                                    {fam.address && <span className="truncate max-w-[200px] text-gray-400">{fam.address}</span>}
                                </div>

                            </div>

                        ))}

                    </div>

                )}

            </div>

            {error && (
                <div className="text-red-500 mb-4">{error}</div>
            )}

            {/* FAMILY DETAILS */}
            {family && (

                <div className="bg-white p-6 rounded-xl shadow space-y-6">

                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b pb-4">
                        <div>
                            <h2 className="text-xl font-semibold">
                                {family.headTitle ? family.headTitle + " " : ""}{family.headName}
                            </h2>
                            <p className="text-gray-600">Family ID: {family.familyId}</p>
                        </div>

                        <div className="flex items-center gap-2">
                            {editingMonthly ? (
                                <div className="flex items-center gap-2 bg-blue-50 border border-blue-200 p-2 rounded-lg">
                                    <span className="text-sm font-medium text-gray-700">Monthly Rs:</span>
                                    <input
                                        type="number"
                                        className="border px-2 py-1 rounded w-28 text-sm bg-white"
                                        value={newMonthlyAmount}
                                        onChange={(e) => setNewMonthlyAmount(e.target.value)}
                                        placeholder="Amount"
                                    />
                                    <button
                                        disabled={savingMonthly}
                                        onClick={handleSaveMonthlyAmount}
                                        className="bg-green-600 hover:bg-green-700 text-white px-3 py-1 rounded text-sm font-medium"
                                    >
                                        {savingMonthly ? "Saving..." : "Save"}
                                    </button>
                                    <button
                                        disabled={savingMonthly}
                                        onClick={() => {
                                            setEditingMonthly(false);
                                            setNewMonthlyAmount(family.monthlyAmount || "");
                                        }}
                                        className="bg-gray-300 hover:bg-gray-400 text-gray-800 px-3 py-1 rounded text-sm"
                                    >
                                        Cancel
                                    </button>
                                </div>
                            ) : (
                                <div className="flex items-center gap-3 bg-blue-50 border border-blue-200 px-3 py-1.5 rounded-lg">
                                    <span className="font-semibold text-blue-900">
                                        Monthly Amount: Rs. {parseFloat(family.monthlyAmount) || 0}
                                    </span>
                                    <button
                                        onClick={() => {
                                            setNewMonthlyAmount(family.monthlyAmount || "");
                                            setEditingMonthly(true);
                                        }}
                                        className="text-xs bg-blue-600 hover:bg-blue-700 text-white px-2 py-1 rounded font-medium"
                                    >
                                        Change
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* PAYMENT SUMMARY */}
                    {summary && (
                        <div className="bg-gray-100 p-4 rounded-lg border space-y-2">
                            <p>
                                <strong>Last Payment Date:</strong>{" "}
                                {summary.lastPaymentDate
                                    ? new Date(summary.lastPaymentDate).toLocaleDateString()
                                    : "No Payments Yet"}
                            </p>

                            <p>
                                <strong>Last Paid Month:</strong>{" "}
                                {summary.lastPaidMonth || "N/A"}
                            </p>

                            {/* Previous arrears */}
                            <p className="text-orange-600">
                                <strong>Previous Arrears (2010-2020):</strong> Rs. {(family?.manualArrears || 0).toLocaleString()}
                            </p>

                            <p
                                className={
                                    totalArrears > 0
                                        ? "text-red-600 font-semibold"
                                        : "text-green-600 font-semibold"
                                }
                            >
                                <strong>Total Arrears:</strong> Rs. {Number(totalArrears).toLocaleString()}
                            </p>
                        </div>
                    )}

                    {/* CUSTOM PAYMENT SECTION */}
                    <div className="bg-blue-50 border p-4 rounded-lg">

                        <h3 className="font-semibold mb-3">
                            Add Other Payment
                        </h3>

                        <div className="flex gap-3 flex-wrap">

                            <select
                                value={paymentType}
                                onChange={(e) => setPaymentType(e.target.value)}
                                className="border p-2 rounded"
                            >
                                <option value="EID DONATION">QURBAN SHARE</option>

                                <option value="DONATION">DONATION</option>

                                <option value="OTHER">OTHER</option>
                            </select>

                            <input
                                type="number"
                                placeholder="Amount"
                                value={paymentAmount}
                                onChange={(e) => setPaymentAmount(e.target.value)}
                                className="border p-2 rounded"
                            />

                            <button
                                onClick={addCustomPayment}
                                className="bg-blue-600 text-white px-4 py-2 rounded"
                            >
                                Add Payment
                            </button>

                        </div>

                    </div>

                    {/* MONTH GRID */}
                    <MonthGrid
                        mongoId={family._id}
                        displayId={family.familyId}
                        headName={`${family.headTitle ? family.headTitle + " " : ""}${family.headName}`}
                        monthlyAmount={family.monthlyAmount}
                        totalArrears={totalArrears}
                        onPaymentSuccess={() => {
                            loadSummary(family.familyId);
                            loadTotalArrearsAll(); // 🔥 THIS FIXES YOUR ISSUE
                        }}
                    />


                </div>

            )}
            {/* Custom Payment Modal */}
            {showCustomPayment && (
                <CustomPaymentModal
                    onClose={() => setShowCustomPayment(false)}
                />
            )}

        </div>

    );

}
import {useEffect, useState, useRef } from "react";
import API from "../services/api";
import {useNavigate} from "react-router-dom";
import Loader from "../components/Loader";
import { useReactToPrint } from "react-to-print";
import { QRPrintPage } from "../components/QRPrintPage";


export default function ViewFamily() {

    const [searchId, setSearchId] = useState("");
    const [family, setFamily] = useState(null);
    const [members, setMembers] = useState([]);
    const [editMode, setEditMode] = useState(false);
    const [families, setFamilies] = useState([]);
    const [suggestions, setSuggestions] = useState([]);
    const [showSuggestions, setShowSuggestions] = useState(false);

    const [loading, setLoading] = useState(true);

    const navigate = useNavigate();
    const printRef = useRef();
    const searchContainerRef = useRef(null);
    const [newMember, setNewMember] = useState({
        name: "", relation: "", gender: "", occupation: ""
    });

    const getSortedFamiliesForPrint = () => {
        return [...families].sort((a, b) => {
            const idA = String(a.familyId).toUpperCase();
            const idB = String(b.familyId).toUpperCase();

            const startsWithR_A = idA.startsWith("R");
            const startsWithR_B = idB.startsWith("R");

            // 1. If one starts with R and the other doesn't, put the R one at the end
            if (startsWithR_A && !startsWithR_B) return 1;
            if (!startsWithR_A && startsWithR_B) return -1;

            // 2. Natural Sort for everything else (handles 1, 2, 3, 3A, 10, 11)
            return idA.localeCompare(idB, undefined, {
                numeric: true,
                sensitivity: 'base'
            });
        });
    };


    const prepareQRCodes = async () => {
        const missingQR = families.some(f => !f.qrCode);
        if (missingQR) {
            await API.post("/qr/generate-all");
            const res = await API.get("/families");
            setFamilies(res.data);
        }
    };





    const qrRef = useRef();

    const handlePrintQR = useReactToPrint({
        contentRef: qrRef,
        pageStyle: `
        @page { size: A4 portrait; margin: 8mm 6mm; }
        body { -webkit-print-color-adjust: exact; print-color-adjust: exact; margin: 0; }
    `,
    });



    // ================= FETCH ALL FAMILIES =================
    useEffect(() => {
        const fetchFamilies = async () => {
            try {
                setLoading(true);

                const res = await API.get("/families");
                setFamilies(res.data || []);

            } catch (err) {
                console.log("Failed to load families");
            } finally {
                setLoading(false);
            }
        };

        fetchFamilies();
    }, []);

    useEffect(() => {
        const ensureQR = async () => {
            const missingQR = families.filter(f => !f.qrCode);
            if (missingQR.length > 0) {
                await API.post("/qr/generate-all");
                // refetch families with QR
                const res = await API.get("/families");
                setFamilies(res.data);
            }
        };
        if (families.length) ensureQR();
    }, [families]);


    useEffect(() => {
        const handleClickOutside = (e) => {
            if (searchContainerRef.current && !searchContainerRef.current.contains(e.target)) {
                setShowSuggestions(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    // ================= SEARCH INPUT CHANGE =================
    const handleSearchChange = (value) => {
        const upperValue = value.toUpperCase();
        setSearchId(upperValue);

        if (upperValue.trim().length > 0) {
            const query = upperValue.trim();

            const filtered = families
                .filter(f => {
                    const matchId = f.familyId?.toUpperCase().includes(query);
                    const matchHead = f.headName?.toUpperCase().includes(query);
                    const matchHouse = f.houseNumber?.toUpperCase().includes(query);
                    const matchAddress = f.address?.toUpperCase().includes(query);
                    const matchMember = f.memberNames?.some(name => name.toUpperCase().includes(query));
                    return matchId || matchHead || matchHouse || matchAddress || matchMember;
                })
                .map(f => {
                    const memberMatch = f.memberNames?.find(name => name.toUpperCase().includes(query));
                    return {
                        ...f,
                        matchedMember: !f.headName?.toUpperCase().includes(query) && memberMatch ? memberMatch : ""
                    };
                });

            // Smart sort: exact/prefix match first
            filtered.sort((a, b) => {
                const idA = String(a.familyId || "").toUpperCase();
                const idB = String(b.familyId || "").toUpperCase();
                const headA = String(a.headName || "").toUpperCase();
                const headB = String(b.headName || "").toUpperCase();

                const aStarts = idA.startsWith(query) || headA.startsWith(query);
                const bStarts = idB.startsWith(query) || headB.startsWith(query);

                if (aStarts && !bStarts) return -1;
                if (!aStarts && bStarts) return 1;

                return idA.localeCompare(idB, undefined, { numeric: true, sensitivity: "base" });
            });

            setSuggestions(filtered);
            setShowSuggestions(true);
        } else {
            setSuggestions([]);
            setShowSuggestions(false);
        }
    };

    // ================= GET FILTERED FAMILIES FOR TABLE =================
    const getFilteredFamilies = () => {
        const query = searchId.trim().toUpperCase();
        if (!query) return families;

        return families.filter(f => {
            const matchId = f.familyId?.toUpperCase().includes(query);
            const matchHead = f.headName?.toUpperCase().includes(query);
            const matchHouse = f.houseNumber?.toUpperCase().includes(query);
            const matchAddress = f.address?.toUpperCase().includes(query);
            const matchMember = f.memberNames?.some(name => name.toUpperCase().includes(query));
            return matchId || matchHead || matchHouse || matchAddress || matchMember;
        });
    };

    // ================= SEARCH BUTTON =================
    const handleSearch = () => {
        const query = searchId.trim().toUpperCase();
        if (!query) {
            alert("Enter Family ID or Head Name");
            return;
        }

        // 1. Direct family ID match
        const exact = families.find(f => f.familyId?.toUpperCase() === query);
        if (exact) {
            setShowSuggestions(false);
            navigate(`/view-family/${exact.familyId}`);
            return;
        }

        // 2. Exact 1 match in suggestions or filtered
        if (suggestions.length === 1) {
            setShowSuggestions(false);
            navigate(`/view-family/${suggestions[0].familyId}`);
            return;
        }

        // 3. Multiple matches - close suggestions so user can see filtered table
        if (suggestions.length > 1) {
            setShowSuggestions(false);
            return;
        }

        alert("No family found matching: " + searchId);
    };
    if (loading) return <Loader/>;

    const renderColorDots = (colors = []) => {
        return colors.map((c, i) => {
            let bg = "bg-gray-400";

            if (c === "red") bg = "bg-red-500";
            if (c === "green") bg = "bg-green-500";
            if (c === "yellow") bg = "bg-yellow-400";
            if (c === "black") bg = "bg-black";

            return (<span
                    key={i}
                    className={`inline-block w-3 h-3 rounded-full mr-1 ${bg}`}
                ></span>);
        });
    };


    const printFamilies = () => {

        const sortedFamilies = [...families].sort((a, b) => a.familyId.localeCompare(b.familyId, undefined, {numeric: true}));

        const printWindow = window.open("", "PRINT", "height=900,width=1200");

        printWindow.document.write(`
    <html>
    <head>
        <title>Families List</title>

        <style>

     body{
    font-family: Arial, sans-serif;
    padding:15px;
    font-size:11px;
}

table{
    width:100%;
    border-collapse:collapse;
}

th,td{
    border:1px solid black;
    padding:3px;
    text-align:center;
    font-size:11px;
}

th{
    background:#f2f2f2;
}

h2{
    text-align:center;
    margin-bottom:15px;
    font-size:14px;
}

        </style>
    </head>

    <body>

    <h2>
    Zaviyathul Khairiya Jumua'h Masjid <br>
    22, Zaviya Lane, Mattakkuliya, Colombo 15 <br>
    Family Register
    </h2>

    <table>

        <thead>
            <tr>
                <th>No</th>
                <th>Family ID</th>
                <th>Head Name</th>
                <th>House No</th>
                <th>Address</th>
                <th>Total</th>
                <th>Male</th>
                <th>Female</th>
            </tr>
        </thead>

        <tbody>

        ${sortedFamilies.map((f, index) => `

            <tr>

                <td>${index + 1}</td>

                <td>${f.familyId}</td>

                <td style="text-align:left;padding-left:8px;">
                ${f.headTitle ? f.headTitle + " " : ""}${f.headName}
                </td>

                <td>${f.houseNumber || "-"}</td>

                <td style="text-align:left;padding-left:8px;">
                ${f.address}
                </td>

                <td>${f.totalMembers || 1}</td>

                <td>${f.maleCount || 0}</td>

                <td>${f.femaleCount || 0}</td>

            </tr>

        `).join("")}

        </tbody>

    </table>

    </body>
    </html>
    `);

        printWindow.document.close();
        printWindow.focus();
        printWindow.print();
        printWindow.close();
    };


    return (<div className="w-full max-w-[1400px] mx-auto p-6 space-y-6">


            <h1 className="text-2xl font-bold">
                View / Edit Family
            </h1>
        {/* HEADER SECTION */}
        <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold">
                All Families
            </h2>

            {/* Buttons Container */}
            <div className="flex items-center gap-2">
                <button
                    onClick={printFamilies}
                    className="bg-green-600 hover:bg-green-700 transition-colors text-white px-4 py-2 rounded-lg shadow-sm"
                >
                    Print
                </button>

                <button
                    onClick={async () => {
                        try {
                            if (families.length === 0) {
                                alert("No families to print");
                                return;
                            }

                            const missingQR = families.some(f => !f.qrCode);
                            if (missingQR) {
                                await API.post("/qr/generate-all");
                                const res = await API.get("/families");
                                setFamilies(res.data);
                            }

                            const waitForRef = () =>
                                new Promise((resolve, reject) => {
                                    let attempts = 0;
                                    const interval = setInterval(() => {
                                        attempts++;
                                        if (qrRef.current) {
                                            clearInterval(interval);
                                            resolve(true);
                                        } else if (attempts > 20) {
                                            clearInterval(interval);
                                            reject("QRPrintPage not ready");
                                        }
                                    }, 100);
                                });

                            await waitForRef();
                            handlePrintQR();

                        } catch (err) {
                            alert(err);
                        }
                    }}
                    className="bg-purple-600 hover:bg-purple-700 transition-colors text-white px-4 py-2 rounded-lg shadow-sm disabled:opacity-50"
                >
                    Print All QR Codes
                </button>
            </div>
        </div>


        {/* SEARCH SECTION */}
        <div ref={searchContainerRef} className="relative mb-6">
            <div className="flex gap-4">
                <div className="relative flex-1">
                    <input
                        className="input w-full pr-10"
                        placeholder="Search by Family ID, Head Name, or Member Name"
                        value={searchId}
                        onChange={(e) => handleSearchChange(e.target.value)}
                        onFocus={() => {
                            if (searchId.trim() && suggestions.length > 0) {
                                setShowSuggestions(true);
                            }
                        }}
                        onKeyDown={(e) => {
                            if (e.key === "Enter") {
                                handleSearch();
                            }
                        }}
                    />
                    {searchId && (
                        <button
                            type="button"
                            onClick={() => {
                                setSearchId("");
                                setSuggestions([]);
                                setShowSuggestions(false);
                            }}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 font-bold text-lg"
                        >
                            ✕
                        </button>
                    )}
                </div>

                <button
                    onClick={handleSearch}
                    className="bg-blue-600 hover:bg-blue-700 transition-colors text-white px-6 rounded-xl font-medium"
                >
                    Search
                </button>
            </div>

            {/* SUGGESTIONS DROPDOWN */}
            {showSuggestions && suggestions.length > 0 && (
                <div className="absolute top-full left-0 w-full bg-white border border-gray-200 rounded-xl shadow-2xl z-50 mt-1 max-h-80 overflow-y-auto">
                    <div className="px-4 py-2 bg-gray-50 border-b text-xs text-gray-500 font-semibold flex justify-between">
                        <span>Matching People / Families ({suggestions.length})</span>
                        <span>Click to view</span>
                    </div>
                    {suggestions.map((f) => (
                        <div
                            key={f._id}
                            className="px-4 py-2.5 hover:bg-blue-50 cursor-pointer border-b last:border-b-0 transition-colors"
                            onClick={() => {
                                setSearchId(f.familyId);
                                setShowSuggestions(false);
                                navigate(`/view-family/${f.familyId}`);
                            }}
                        >
                            <div className="font-semibold text-gray-900 flex items-center gap-2">
                                <span>{f.headTitle ? f.headTitle + " " : ""}{f.headName}</span>
                                {f.matchedMember && (
                                    <span className="text-xs font-normal text-blue-700 bg-blue-100 px-2 py-0.5 rounded-full">
                                        Member: {f.matchedMember}
                                    </span>
                                )}
                            </div>
                            <div className="text-sm text-gray-500 flex justify-between mt-0.5">
                                <span className="font-medium text-blue-600">ID: {f.familyId}</span>
                                {f.houseNumber && <span>House: {f.houseNumber}</span>}
                                {f.address && <span className="truncate max-w-[200px] text-gray-400">{f.address}</span>}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>

        {/* FAMILY TABLE */}
        <div className="bg-white shadow rounded-xl p-6">

            <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-semibold">
                    {searchId.trim()
                        ? `Search Results (${getFilteredFamilies().length} of ${families.length} families)`
                        : `All Families (${families.length})`}
                </h2>
                {searchId.trim() && (
                    <button
                        onClick={() => {
                            setSearchId("");
                            setSuggestions([]);
                            setShowSuggestions(false);
                        }}
                        className="text-sm text-blue-600 hover:text-blue-800 font-medium"
                    >
                        Clear Search
                    </button>
                )}
            </div>


            {/* ================= QR PRINT PAGE (HIDDEN) ================= */}
            {/* ✅ Always mounted */}
            {/* ================= QR PRINT PAGE (HIDDEN) ================= */}
            {families.length > 0 && (
                <div style={{
                    position: "fixed",
                    top: 0,
                    left: "-9999px",
                    width: "210mm",
                    opacity: 0
                }}>
                    <QRPrintPage
                        ref={qrRef}
                        // Sorting only happens here for the print component
                        families={getSortedFamiliesForPrint()}
                    />
                </div>
            )}

            {/* ================= MOBILE CARD VIEW ================= */}

            <div className="lg:hidden space-y-3">
                {getFilteredFamilies().length === 0 ? (
                    <div className="p-8 text-center text-gray-500 bg-gray-50 rounded-xl">
                        No families found matching "{searchId}".
                    </div>
                ) : (
                    [...getFilteredFamilies()]
                        .sort((a, b) => a.familyId.localeCompare(b.familyId, undefined, {
                            numeric: true, sensitivity: "base"
                        }))
                        .map((f, index) => (<div
                        key={f._id}
                        className={`border rounded-xl p-4 shadow-sm 
${f.color?.includes("red") ? "bg-red-100" : f.color?.includes("yellow") ? "bg-yellow-100" : f.color?.includes("green") ? "bg-green-100" : f.color?.includes("black") ? "bg-gray-800 text-white" : "bg-gray-50"}`}
                    >

                        <div className="flex justify-between items-center mb-2">
                            <div className="font-bold text-lg">
                                {f.headTitle ? f.headTitle + " " : ""}{f.headName}
                            </div>

                            <div className="text-sm text-gray-500">
                                ID: {f.familyId}
                            </div>
                        </div>

                        <div className="flex justify-between items-center text-sm mb-2">

<span className="font-medium">
Status:
</span>

                            <span>
{renderColorDots(f.color)}
</span>

                        </div>

                        <div className="flex justify-between items-center text-sm text-gray-600 mb-2">

                            <div>
                                House No: {f.houseNumber || "-"}
                            </div>


                        </div>


                        <div className="text-sm text-gray-600 mb-3">
                            Address: {f.address}
                        </div>

                        <div className="flex justify-between text-sm mb-3">

                            <div className="text-blue-600">
                                Total: {f.totalMembers || 1}
                            </div>

                            <div className="text-green-600">
                                Male: {f.maleCount || 0}
                            </div>

                            <div className="text-pink-600">
                                Female: {f.femaleCount || 0}
                            </div>

                        </div>

                        <button
                            onClick={() => navigate(`/view-family/${f.familyId}`)}
                            className="w-full bg-blue-600 text-white py-2 rounded-lg"
                        >
                            View Family
                        </button>

                    </div>))
                )}

            </div>


            {/* ================= DESKTOP TABLE ================= */}

            <div className="hidden lg:block bg-white rounded-2xl shadow-lg overflow-hidden border">

                <div className="overflow-x-auto max-h-[600px] overflow-y-auto">


                    <table className="w-full text-sm text-gray-700">

                        {/* HEADER */}
                        <thead
                            className="bg-gray-100 text-gray-600 uppercase text-xs tracking-wider sticky top-0 z-20">


                        <tr>
                            <th className="px-4 py-3 text-left">#</th>
                            <th className="px-4 py-3 text-left">Family ID</th>
                            <th className="px-4 py-3 text-center">Status</th>
                            <th className="px-4 py-3 text-left">Head Name</th>
                            <th className="px-4 py-3 text-center">House No</th>
                            <th className="px-4 py-3 text-left">Address</th>
                            <th className="px-4 py-3 text-center">Total</th>
                            <th className="px-4 py-3 text-center">Male</th>
                            <th className="px-4 py-3 text-center">Female</th>
                            <th className="px-4 py-3 text-center">Action</th>
                        </tr>

                        </thead>

                        {/* BODY */}
                        <tbody className="divide-y">
                        {getFilteredFamilies().length === 0 ? (
                            <tr>
                                <td colSpan="10" className="px-4 py-8 text-center text-gray-500">
                                    No families found matching "{searchId}".
                                </td>
                            </tr>
                        ) : (
                            [...getFilteredFamilies()]
                                .sort((a, b) => a.familyId.localeCompare(b.familyId, undefined, {
                                    numeric: true, sensitivity: "base"
                                }))
                                .map((f, index) => (

                                    <tr
                                        key={f._id}
                                        className="hover:bg-blue-50 transition duration-200"
                                    >

                                    <td className="px-4 py-3 font-medium text-gray-500">
                                        {index + 1}
                                    </td>

                                    <td className="px-4 py-3 font-semibold text-blue-600">
                                        {f.familyId}
                                    </td>

                                    <td className="px-4 py-3 text-center">
                                        <div className="flex justify-center">
                                            {renderColorDots(f.color)}
                                        </div>
                                    </td>

                                    <td className="px-4 py-3 font-medium">
                                        {f.headTitle ? f.headTitle + " " : ""}{f.headName}
                                    </td>

                                    <td className="px-4 py-3 text-center">
                                        {f.houseNumber || "-"}
                                    </td>

                                    <td className="px-4 py-3 text-gray-600">
                                        {f.address}
                                    </td>

                                    <td className="px-4 py-3 text-center">
            <span className="px-3 py-1 rounded-full bg-blue-100 text-blue-700 text-xs font-semibold">
              {f.totalMembers || 1}
            </span>
                                    </td>

                                    <td className="px-4 py-3 text-center">
            <span className="px-3 py-1 rounded-full bg-green-100 text-green-700 text-xs font-semibold">
              {f.maleCount || 0}
            </span>
                                    </td>

                                    <td className="px-4 py-3 text-center">
            <span className="px-3 py-1 rounded-full bg-pink-100 text-pink-700 text-xs font-semibold">
              {f.femaleCount || 0}
            </span>
                                    </td>

                                    <td className="px-4 py-3 text-center">

                                        <button
                                            onClick={() => navigate(`/view-family/${f.familyId}`)}
                                            className="px-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold shadow"
                                        >
                                            View
                                        </button>

                                    </td>

                                </tr>

                            ))
                        )}

                        </tbody>

                    </table>
                </div>
            </div>
        </div>
    </div>);
}




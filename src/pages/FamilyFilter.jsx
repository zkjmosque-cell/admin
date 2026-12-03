import { useState, useEffect } from "react";
import API from "../services/api";
import Loader from "../components/Loader";
import { Printer, Filter, Calendar, Phone, MapPin, RefreshCw } from "lucide-react";

const AGE_PRESETS = [
    { label: "All Ages", min: "", max: "" },
    { label: "Children (0 - 12)", min: 0, max: 12 },
    { label: "Teens (13 - 19)", min: 13, max: 19 },
    { label: "Youth (20 - 35)", min: 20, max: 35 },
    { label: "Adults (36 - 59)", min: 36, max: 59 },
    { label: "Seniors (60+)", min: 60, max: "" }
];

export default function FamilyFilter() {
    const todayStr = new Date().toISOString().split("T")[0];

    const [filters, setFilters] = useState({
        asOfDate: todayStr,
        personType: "ALL"
    });
    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(false);
    const [viewMode, setViewMode] = useState("table"); // "table" or "grid"
    const [activePreset, setActivePreset] = useState("All Ages");

    useEffect(() => {
        const hasActiveFilters = Object.entries(filters).some(([key, val]) => {
            if (key === "asOfDate" || key === "personType") return false;
            return val !== "" && val !== undefined && val !== null;
        }) || (filters.personType && filters.personType !== "ALL");

        if (!hasActiveFilters) {
            setResult(null);
            return;
        }

        const delayDebounce = setTimeout(async () => {
            try {
                setLoading(true);
                const res = await API.post("/families/filter", filters);
                setResult(res.data || []);
            } catch (err) {
                console.error("Filter failed", err);
            } finally {
                setLoading(false);
            }
        }, 350);

        return () => clearTimeout(delayDebounce);
    }, [filters]);

    const clearFilters = () => {
        setFilters({
            asOfDate: todayStr,
            personType: "ALL"
        });
        setActivePreset("All Ages");
        setResult(null);
    };

    const applyAgePreset = (preset) => {
        setActivePreset(preset.label);
        setFilters(prev => ({
            ...prev,
            minAge: preset.min,
            maxAge: preset.max
        }));
    };

    const handlePrint = () => {
        if (!result || result.length === 0) {
            alert("No data to print");
            return;
        }

        const sorted = [...result].sort((a, b) =>
            (a.familyId || "").localeCompare(b.familyId || "", undefined, { numeric: true })
        );

        const printWin = window.open("", "PRINT", "height=900,width=1200");

        const rowsHtml = sorted.map((item, idx) => {
            const formattedDob = formatDate(item.dob);
            const fullName = (item.title ? item.title + " " : "") + (item.name || "N/A");
            const role = item.relation || item.type || "MEMBER";
            const ageDisplay = item.age !== null && item.age !== undefined ? item.age : "-";
            const contact = item.phone || item.whatsapp || "-";
            const address = item.address || "-";
            const gender = item.gender || "-";

            return `
                <tr>
                    <td style="text-align:center;">${idx + 1}</td>
                    <td style="font-weight:600;">${fullName}</td>
                    <td style="font-weight:bold; color:#047857;">${item.familyId || "-"}</td>
                    <td>${role}</td>
                    <td style="text-align:center; font-weight:bold;">${ageDisplay}</td>
                    <td>${formattedDob}</td>
                    <td style="text-transform:uppercase;">${gender}</td>
                    <td style="font-family:monospace;">${contact}</td>
                    <td>${address}</td>
                </tr>
            `;
        }).join("");

        // Build criteria summary text
        let criteriaList = [];
        if (filters.minAge !== undefined && filters.minAge !== "" && filters.maxAge !== undefined && filters.maxAge !== "") {
            criteriaList.push(`Age: ${filters.minAge} – ${filters.maxAge} yrs`);
        } else if (filters.minAge !== undefined && filters.minAge !== "") {
            criteriaList.push(`Min Age: ${filters.minAge}+ yrs`);
        } else if (filters.maxAge !== undefined && filters.maxAge !== "") {
            criteriaList.push(`Max Age: up to ${filters.maxAge} yrs`);
        }
        if (filters.asOfDate) criteriaList.push(`As of Date: ${filters.asOfDate}`);
        if (filters.personType && filters.personType !== "ALL") criteriaList.push(`Category: ${filters.personType}`);
        if (filters.gender) criteriaList.push(`Gender: ${filters.gender}`);
        if (filters.occupation) criteriaList.push(`Occupation: ${filters.occupation}`);
        if (filters.color) criteriaList.push(`Status: ${filters.color}`);
        if (filters.maritalStatus) criteriaList.push(`Marital: ${filters.maritalStatus}`);
        if (filters.educationLevel) criteriaList.push(`Education: ${filters.educationLevel}`);
        const criteriaText = criteriaList.length > 0 ? criteriaList.join(" | ") : "All Demographic Records";

        printWin.document.write(`
            <!DOCTYPE html>
            <html>
            <head>
                <title>ZKJM Demographic & Age Filter Report</title>
                <style>
                    @page {
                        size: A4 portrait;
                        margin: 12mm 10mm 15mm 10mm;
                    }
                    body {
                        font-family: Arial, Helvetica, sans-serif;
                        margin: 0;
                        padding: 10px;
                        color: #111;
                        background: #fff;
                    }
                    .header {
                        text-align: center;
                        border-bottom: 2px solid #047857;
                        padding-bottom: 10px;
                        margin-bottom: 12px;
                    }
                    .header h1 {
                        margin: 0;
                        font-size: 18pt;
                        text-transform: uppercase;
                        letter-spacing: 0.5px;
                        color: #047857;
                    }
                    .header p {
                        margin: 2px 0 0 0;
                        font-size: 9pt;
                        color: #4b5563;
                        font-weight: 500;
                    }
                    .header .report-title {
                        margin-top: 6px;
                        font-size: 12pt;
                        font-weight: bold;
                        text-transform: uppercase;
                        color: #111827;
                        letter-spacing: 0.3px;
                    }
                    .meta-bar {
                        display: flex;
                        justify-content: space-between;
                        font-size: 8.5pt;
                        background: #f9fafb;
                        border: 1px solid #e5e7eb;
                        padding: 6px 10px;
                        border-radius: 4px;
                        margin-bottom: 12px;
                    }
                    .meta-bar .criteria {
                        font-weight: 500;
                        color: #374151;
                    }
                    .meta-bar .summary-counts {
                        text-align: right;
                        color: #111827;
                    }
                    table {
                        width: 100%;
                        border-collapse: collapse;
                        font-size: 8.5pt;
                    }
                    th, td {
                        border: 1px solid #d1d5db;
                        padding: 5px 6px;
                        line-height: 1.25;
                    }
                    th {
                        background-color: #f3f4f6;
                        color: #1f2937;
                        font-weight: bold;
                        text-align: left;
                        text-transform: uppercase;
                        font-size: 8pt;
                    }
                    tr:nth-child(even) td {
                        background-color: #fafafa;
                    }
                    tr {
                        page-break-inside: avoid;
                    }
                    .footer {
                        margin-top: 15px;
                        text-align: center;
                        font-size: 7.5pt;
                        color: #6b7280;
                        border-top: 1px dashed #e5e7eb;
                        padding-top: 6px;
                    }
                </style>
            </head>
            <body>
                <div class="header">
                    <h1>Zaviyathul Khairiya Jumua'h Masjid</h1>
                    <p>22, Zaviya Lane, Mattakkuliya, Colombo 15, Sri Lanka | Mosque Information Management System</p>
                    <div class="report-title">Demographic & Age Filter Report</div>
                </div>

                <div class="meta-bar">
                    <div class="criteria">
                        <strong>Filters Applied:</strong> ${criteriaText}
                    </div>
                    <div class="summary-counts">
                        <strong>Total:</strong> ${sorted.length} (Heads: ${headCount}, Members: ${memberCount}) &nbsp;|&nbsp;
                        <strong>Date:</strong> ${new Date().toLocaleDateString("en-GB")} ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </div>
                </div>

                <table>
                    <thead>
                        <tr>
                            <th style="width: 25px; text-align: center;">#</th>
                            <th style="width: 160px;">Full Name</th>
                            <th style="width: 65px;">Fam ID</th>
                            <th style="width: 75px;">Role</th>
                            <th style="width: 35px; text-align: center;">Age</th>
                            <th style="width: 75px;">DOB</th>
                            <th style="width: 55px;">Gender</th>
                            <th style="width: 95px;">Contact</th>
                            <th>Address</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${rowsHtml}
                    </tbody>
                </table>

                <div class="footer">
                    Generated by Zaviyathul Khairiya Jumua'h Masjid MIS &bull; Official &bull; Printed On ${new Date().toLocaleString()}
                </div>
            </body>
            </html>
        `);

        printWin.document.close();
        printWin.focus();
        setTimeout(() => {
            printWin.print();
        }, 250);
    };

    const headCount = result?.filter(r => r.type === "HEAD").length || 0;
    const memberCount = result?.filter(r => r.type === "MEMBER").length || 0;

    // Format Date of Birth helper
    const formatDate = (dateVal) => {
        if (!dateVal) return "N/A";
        try {
            const d = new Date(dateVal);
            if (isNaN(d.getTime())) return "N/A";
            return d.toLocaleDateString("en-GB", { year: "numeric", month: "short", day: "numeric" });
        } catch {
            return "N/A";
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 text-gray-800">
            {/* ================= PRINT-ONLY STYLES & HEADER ================= */}
            <style dangerouslySetInnerHTML={{ __html: `
                @media print {
                    @page {
                        size: A4 portrait;
                        margin: 12mm 10mm 12mm 10mm;
                    }
                    body {
                        background: white !important;
                        color: black !important;
                        font-size: 11pt;
                    }
                    .no-print {
                        display: none !important;
                    }
                    .print-only {
                        display: block !important;
                    }
                    table {
                        width: 100% !important;
                        border-collapse: collapse !important;
                    }
                    th, td {
                        border: 1px solid #333 !important;
                        padding: 4px 6px !important;
                        font-size: 9.5pt !important;
                        color: #000 !important;
                    }
                    th {
                        background-color: #f0f0f0 !important;
                        font-weight: bold !important;
                    }
                    tr {
                        page-break-inside: avoid;
                    }
                }
            ` }} />

            {/* PRINT-ONLY OFFICIAL DOCUMENT HEADER */}
            <div className="hidden print-only mb-4 border-b-2 border-gray-800 pb-3">
                <div className="text-center">
                    <h1 className="text-xl font-bold uppercase tracking-wider text-gray-900">
                        ZAVIYATHUL KHAIRIYA JUMUA'H MASJID
                    </h1>
                    <p className="text-xs text-gray-700 font-medium">
                        22, Zaviya Lane, Mattakkuliya, Colombo 15, Sri Lanka | Mosque Information System
                    </p>
                    <h2 className="text-base font-semibold mt-2 underline uppercase">
                        Demographic & Age Filter Report
                    </h2>
                </div>

                <div className="flex justify-between items-center text-xs mt-3 text-gray-700">
                    <div>
                        <span className="font-semibold">Criteria: </span>
                        {filters.minAge !== undefined && filters.minAge !== "" && filters.maxAge !== undefined && filters.maxAge !== "" ? (
                            <span>Age Range: {filters.minAge} – {filters.maxAge} yrs | </span>
                        ) : filters.minAge !== undefined && filters.minAge !== "" ? (
                            <span>Min Age: {filters.minAge}+ yrs | </span>
                        ) : filters.maxAge !== undefined && filters.maxAge !== "" ? (
                            <span>Max Age: up to {filters.maxAge} yrs | </span>
                        ) : null}
                        <span>As of Date: {filters.asOfDate || todayStr} | </span>
                        {filters.gender && <span>Gender: {filters.gender} | </span>}
                        {filters.occupation && <span>Occupation: {filters.occupation} | </span>}
                        <span>Category: {filters.personType || "ALL"}</span>
                    </div>
                    <div className="text-right">
                        <div><span className="font-semibold">Total Records:</span> {result?.length || 0} (Heads: {headCount}, Members: {memberCount})</div>
                        <div><span className="font-semibold">Printed on:</span> {new Date().toLocaleString()}</div>
                    </div>
                </div>
            </div>

            {/* ================= SCREEN-ONLY PAGE HEADER ================= */}
            <div className="no-print bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 shadow-md text-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col md:flex-row md:justify-between md:items-center gap-4">
                    <div>
                        <div className="flex items-center gap-2">
                            <Filter className="w-7 h-7 text-emerald-200" />
                            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                                Family & Age Filter
                            </h1>
                        </div>
                        <p className="text-xs sm:text-sm text-emerald-100 mt-1">
                            Search, filter by Age Range & Date of Birth, and print demographic contact lists.
                        </p>
                    </div>

                    <div className="flex items-center gap-3">
                        {result && result.length > 0 && (
                            <button
                                onClick={handlePrint}
                                className="bg-white text-emerald-800 hover:bg-emerald-50 px-4 py-2.5 rounded-xl font-bold shadow-md flex items-center gap-2 transition"
                            >
                                <Printer className="w-4 h-4 text-emerald-700" />
                                Print List ({result.length})
                            </button>
                        )}

                        <button
                            onClick={clearFilters}
                            className="bg-emerald-800/60 hover:bg-emerald-800 text-white px-4 py-2.5 rounded-xl font-medium shadow-sm flex items-center gap-2 transition"
                        >
                            <RefreshCw className="w-4 h-4" />
                            Clear Filters
                        </button>
                    </div>
                </div>
            </div>

            {/* ================= MAIN CONTENT CONTAINER ================= */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">

                {/* FILTER CONTROLS (SCREEN ONLY) */}
                <div className="no-print bg-white rounded-2xl shadow-sm border border-gray-200 p-5 sm:p-6 space-y-6">

                    {/* SECTION 1: AGE RANGE & TARGET DATE */}
                    <div className="bg-gradient-to-br from-emerald-50 to-teal-50 border border-emerald-200 rounded-xl p-4 sm:p-5">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
                            <div className="flex items-center gap-2">
                                <Calendar className="w-5 h-5 text-emerald-700" />
                                <h3 className="font-bold text-gray-900 text-base">
                                    Age Range & Date of Birth Filter
                                </h3>
                            </div>
                            <span className="text-xs font-semibold text-emerald-800 bg-emerald-100 px-3 py-1 rounded-full w-fit">
                                Dynamic Age Calculation
                            </span>
                        </div>

                        {/* AGE PRESET BUTTONS */}
                        <div className="flex flex-wrap gap-2 mb-4">
                            {AGE_PRESETS.map((preset) => (
                                <button
                                    key={preset.label}
                                    type="button"
                                    onClick={() => applyAgePreset(preset)}
                                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                                        activePreset === preset.label
                                            ? "bg-emerald-600 text-white shadow-sm"
                                            : "bg-white text-gray-700 border border-emerald-200 hover:bg-emerald-100/60"
                                    }`}
                                >
                                    {preset.label}
                                </button>
                            ))}
                        </div>

                        {/* AGE INPUTS GRID */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                            <div>
                                <label className="block text-xs font-bold text-gray-700 mb-1">
                                    Min Age (Years)
                                </label>
                                <input
                                    type="number"
                                    min="0"
                                    max="120"
                                    placeholder="e.g. 18"
                                    value={filters.minAge ?? ""}
                                    onChange={(e) => {
                                        setActivePreset("Custom");
                                        setFilters(prev => ({ ...prev, minAge: e.target.value }));
                                    }}
                                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-emerald-500 outline-none bg-white"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-gray-700 mb-1">
                                    Max Age (Years)
                                </label>
                                <input
                                    type="number"
                                    min="0"
                                    max="120"
                                    placeholder="e.g. 35"
                                    value={filters.maxAge ?? ""}
                                    onChange={(e) => {
                                        setActivePreset("Custom");
                                        setFilters(prev => ({ ...prev, maxAge: e.target.value }));
                                    }}
                                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-emerald-500 outline-none bg-white"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-gray-700 mb-1">
                                    Age As Of Date
                                </label>
                                <input
                                    type="date"
                                    value={filters.asOfDate || todayStr}
                                    onChange={(e) => setFilters(prev => ({ ...prev, asOfDate: e.target.value }))}
                                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-emerald-500 outline-none bg-white"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-gray-700 mb-1">
                                    Person Category
                                </label>
                                <select
                                    value={filters.personType || "ALL"}
                                    onChange={(e) => setFilters(prev => ({ ...prev, personType: e.target.value }))}
                                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-emerald-500 outline-none bg-white"
                                >
                                    <option value="ALL">All (Heads & Members)</option>
                                    <option value="HEAD">Family Heads Only</option>
                                    <option value="MEMBER">Family Members Only</option>
                                </select>
                            </div>
                        </div>
                    </div>

                    {/* SECTION 2: DEMOGRAPHIC FILTERS */}
                    <div>
                        <h3 className="font-semibold text-gray-900 text-sm mb-3">
                            Demographic & Status Filters
                        </h3>

                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                            {/* Gender */}
                            <div>
                                <label className="block text-xs font-medium text-gray-600 mb-1">Gender</label>
                                <select
                                    value={filters.gender || ""}
                                    onChange={(e) => setFilters(prev => ({ ...prev, gender: e.target.value }))}
                                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
                                >
                                    <option value="">All Genders</option>
                                    <option value="MALE">Male</option>
                                    <option value="FEMALE">Female</option>
                                </select>
                            </div>

                            {/* Occupation */}
                            <div>
                                <label className="block text-xs font-medium text-gray-600 mb-1">Occupation</label>
                                <select
                                    value={filters.occupation || ""}
                                    onChange={(e) => setFilters(prev => ({ ...prev, occupation: e.target.value }))}
                                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
                                >
                                    <option value="">All Occupations</option>
                                    <option value="STUDENT">STUDENT</option>
                                    <option value="LABOUR">LABOUR</option>
                                    <option value="TEACHER">TEACHER</option>
                                    <option value="USTHADH">USTHADH</option>
                                    <option value="AALIMA">AALIMA</option>
                                    <option value="HOUSEWIFE">HOUSEWIFE</option>
                                    <option value="KIDS">KIDS</option>
                                    <option value="SALESMAN">SALESMAN</option>
                                    <option value="FOREIGN">FOREIGN</option>
                                    <option value="RETIRED">RETIRED</option>
                                    <option value="ENGINEER">ENGINEER</option>
                                    <option value="DOCTOR">DOCTOR</option>
                                    <option value="LAWYER">LAWYER</option>
                                    <option value="GOVERNMENT">GOVERNMENT</option>
                                    <option value="PRIVATE">PRIVATE</option>
                                    <option value="SELF EMPLOYED">SELF EMPLOYED</option>
                                    <option value="BUSINESS">BUSINESS</option>
                                    <option value="UNEMPLOYED">UNEMPLOYED</option>
                                </select>
                            </div>

                            {/* Marital Status */}
                            <div>
                                <label className="block text-xs font-medium text-gray-600 mb-1">Marital Status</label>
                                <select
                                    value={filters.maritalStatus || ""}
                                    onChange={(e) => setFilters(prev => ({ ...prev, maritalStatus: e.target.value }))}
                                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
                                >
                                    <option value="">All Statuses</option>
                                    <option value="SINGLE">SINGLE</option>
                                    <option value="MARRIED">MARRIED</option>
                                    <option value="WIDOWED">WIDOWED</option>
                                    <option value="DIVORCED">DIVORCED</option>
                                </select>
                            </div>

                            {/* Family Status Color */}
                            <div>
                                <label className="block text-xs font-medium text-gray-600 mb-1">Family Color Status</label>
                                <select
                                    value={filters.color || ""}
                                    onChange={(e) => setFilters(prev => ({ ...prev, color: e.target.value }))}
                                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
                                >
                                    <option value="">All Colors</option>
                                    <option value="green">Green</option>
                                    <option value="yellow">Yellow</option>
                                    <option value="red">Red</option>
                                    <option value="black">Black</option>
                                </select>
                            </div>

                            {/* Education Level */}
                            <div>
                                <label className="block text-xs font-medium text-gray-600 mb-1">Education Level</label>
                                <select
                                    value={filters.educationLevel || ""}
                                    onChange={(e) => setFilters(prev => ({ ...prev, educationLevel: e.target.value }))}
                                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
                                >
                                    <option value="">All Education Levels</option>
                                    <option value="PRIMARY">PRIMARY</option>
                                    <option value="O/L">O/L</option>
                                    <option value="A/L">A/L</option>
                                    <option value="DIPLOMA">DIPLOMA</option>
                                    <option value="HIGHER NATIONAL DIPLOMA">HIGHER NATIONAL DIPLOMA</option>
                                    <option value="LOCAL DEGREE">LOCAL DEGREE</option>
                                    <option value="FOREIGN DEGREE">FOREIGN DEGREE</option>
                                    <option value="MOULAVI">MOULAVI</option>
                                    <option value="HAFIL">HAFIL</option>
                                    <option value="MASTER OF SCIENCE">MASTER OF SCIENCE</option>
                                    <option value="PhD">PhD</option>
                                    <option value="N/A">N/A</option>
                                </select>
                            </div>

                            {/* Disability */}
                            <div>
                                <label className="block text-xs font-medium text-gray-600 mb-1">Disability</label>
                                <select
                                    value={filters.disability || ""}
                                    onChange={(e) => setFilters(prev => ({ ...prev, disability: e.target.value }))}
                                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
                                >
                                    <option value="">All</option>
                                    <option value="true">With Disability</option>
                                    <option value="false">Without Disability</option>
                                </select>
                            </div>

                            {/* Converted Family */}
                            <div>
                                <label className="block text-xs font-medium text-gray-600 mb-1">Converted Family</label>
                                <select
                                    value={filters.converted || ""}
                                    onChange={(e) => setFilters(prev => ({ ...prev, converted: e.target.value }))}
                                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
                                >
                                    <option value="">All</option>
                                    <option value="true">Yes</option>
                                    <option value="false">No</option>
                                </select>
                            </div>
                        </div>
                    </div>

                    {/* ACTIVE BADGES */}
                    <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-gray-100">
                        <span className="text-xs font-semibold text-gray-500">Active Criteria:</span>
                        {Object.entries(filters).map(([k, v]) => {
                            if (!v || (k === "asOfDate" && v === todayStr) || (k === "personType" && v === "ALL")) return null;
                            return (
                                <span
                                    key={k}
                                    className="bg-emerald-100 text-emerald-800 text-xs px-2.5 py-1 rounded-full font-medium flex items-center gap-1"
                                >
                                    <span>{k}:</span>
                                    <span className="font-bold">{String(v)}</span>
                                </span>
                            );
                        })}
                    </div>
                </div>

                {/* LOADING STATE */}
                {loading && (
                    <div className="no-print flex justify-center items-center py-12">
                        <Loader />
                    </div>
                )}

                {/* RESULTS SECTION */}
                {!loading && result && (
                    <div className="space-y-4">
                        {/* STATS BAR (SCREEN ONLY) */}
                        <div className="no-print flex flex-wrap items-center justify-between gap-4 bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
                            <div className="flex flex-wrap items-center gap-4">
                                <div className="bg-emerald-50 border border-emerald-200 px-4 py-2 rounded-lg">
                                    <span className="text-xs text-emerald-700 uppercase font-semibold">Total People</span>
                                    <p className="text-2xl font-bold text-emerald-900">{result.length}</p>
                                </div>
                                <div className="bg-blue-50 border border-blue-200 px-4 py-2 rounded-lg">
                                    <span className="text-xs text-blue-700 uppercase font-semibold">Family Heads</span>
                                    <p className="text-2xl font-bold text-blue-900">{headCount}</p>
                                </div>
                                <div className="bg-purple-50 border border-purple-200 px-4 py-2 rounded-lg">
                                    <span className="text-xs text-purple-700 uppercase font-semibold">Members</span>
                                    <p className="text-2xl font-bold text-purple-900">{memberCount}</p>
                                </div>
                            </div>

                            <div className="flex items-center gap-3">
                                <div className="flex items-center bg-gray-100 p-1 rounded-lg border border-gray-200 text-xs font-medium">
                                    <button
                                        onClick={() => setViewMode("table")}
                                        className={`px-3 py-1.5 rounded-md transition ${viewMode === "table" ? "bg-white shadow-sm font-bold text-emerald-800" : "text-gray-600"}`}
                                    >
                                        Table View
                                    </button>
                                    <button
                                        onClick={() => setViewMode("grid")}
                                        className={`px-3 py-1.5 rounded-md transition ${viewMode === "grid" ? "bg-white shadow-sm font-bold text-emerald-800" : "text-gray-600"}`}
                                    >
                                        Card View
                                    </button>
                                </div>

                                <button
                                    onClick={handlePrint}
                                    className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg text-sm font-bold shadow flex items-center gap-2 transition"
                                >
                                    <Printer className="w-4 h-4" />
                                    Print Report
                                </button>
                            </div>
                        </div>

                        {/* ================= PRINTABLE & SCREEN TABLE ================= */}
                        {/* TABLE VIEW (Always used for Print, and conditionally on screen) */}
                        <div className={`overflow-x-auto bg-white rounded-xl shadow-sm border border-gray-200 ${viewMode === "grid" ? "hidden print:block" : "block"}`}>
                            <table className="min-w-full divide-y divide-gray-200 text-left text-sm">
                                <thead className="bg-gray-100 text-gray-700 font-bold">
                                    <tr>
                                        <th className="px-3 py-3 w-12 text-center">#</th>
                                        <th className="px-3 py-3">Full Name</th>
                                        <th className="px-3 py-3 w-24">Family ID</th>
                                        <th className="px-3 py-3 w-28">Role / Relation</th>
                                        <th className="px-3 py-3 w-16 text-center">Age</th>
                                        <th className="px-3 py-3 w-28">DOB</th>
                                        <th className="px-3 py-3 w-20">Gender</th>
                                        <th className="px-3 py-3 w-36">Contact Number</th>
                                        <th className="px-3 py-3">Address</th>
                                        <th className="px-3 py-3 no-print w-20 text-center">Status</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-200 bg-white">
                                    {result.length === 0 ? (
                                        <tr>
                                            <td colSpan="10" className="px-4 py-8 text-center text-gray-500">
                                                No people found matching the selected criteria.
                                            </td>
                                        </tr>
                                    ) : (
                                        [...result]
                                            .sort((a, b) => (a.familyId || "").localeCompare(b.familyId || "", undefined, { numeric: true }))
                                            .map((item, idx) => {
                                                const colors = Array.isArray(item.color) ? item.color : [item.color].filter(Boolean);
                                                const mainColor = colors[0] || "green";

                                                return (
                                                    <tr key={idx} className="hover:bg-gray-50/80 transition-colors">
                                                        <td className="px-3 py-2.5 text-center text-gray-500 font-mono text-xs">
                                                            {idx + 1}
                                                        </td>
                                                        <td className="px-3 py-2.5 font-semibold text-gray-900">
                                                            {item.title ? `${item.title} ` : ""}{item.name}
                                                        </td>
                                                        <td className="px-3 py-2.5 font-bold text-emerald-800">
                                                            {item.familyId || "-"}
                                                        </td>
                                                        <td className="px-3 py-2.5">
                                                            <span className={`inline-block px-2 py-0.5 rounded text-xs font-semibold ${
                                                                item.type === "HEAD"
                                                                    ? "bg-blue-100 text-blue-800"
                                                                    : "bg-purple-100 text-purple-800"
                                                            }`}>
                                                                {item.relation || item.type}
                                                            </span>
                                                        </td>
                                                        <td className="px-3 py-2.5 text-center font-bold text-gray-900">
                                                            {item.age !== null && item.age !== undefined ? item.age : "-"}
                                                        </td>
                                                        <td className="px-3 py-2.5 text-gray-600 text-xs">
                                                            {formatDate(item.dob)}
                                                        </td>
                                                        <td className="px-3 py-2.5 text-gray-700 text-xs uppercase">
                                                            {item.gender || "-"}
                                                        </td>
                                                        <td className="px-3 py-2.5 font-mono text-xs text-gray-800">
                                                            {item.phone || item.whatsapp || "-"}
                                                        </td>
                                                        <td className="px-3 py-2.5 text-xs text-gray-700">
                                                            {item.address || "-"}
                                                        </td>
                                                        <td className="px-3 py-2.5 text-center no-print">
                                                            <span className={`inline-block w-3 h-3 rounded-full ${
                                                                mainColor === "red" ? "bg-red-500" :
                                                                mainColor === "yellow" ? "bg-yellow-400" :
                                                                mainColor === "black" ? "bg-black" : "bg-green-500"
                                                            }`} title={`Status: ${mainColor}`} />
                                                        </td>
                                                    </tr>
                                                );
                                            })
                                    )}
                                </tbody>
                            </table>
                        </div>

                        {/* CARD GRID VIEW (SCREEN ONLY) */}
                        {viewMode === "grid" && (
                            <div className="no-print grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                {[...result]
                                    .sort((a, b) => (a.familyId || "").localeCompare(b.familyId || "", undefined, { numeric: true }))
                                    .map((item, idx) => {
                                        const colors = Array.isArray(item.color) ? item.color : [item.color].filter(Boolean);
                                        const mainColor = colors[0] || "green";

                                        return (
                                            <div
                                                key={idx}
                                                className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm hover:shadow-md transition relative flex flex-col justify-between"
                                            >
                                                <div>
                                                    <div className="flex items-start justify-between gap-2 mb-2">
                                                        <div>
                                                            <span className="text-xs font-bold text-emerald-700">
                                                                Family ID: {item.familyId}
                                                            </span>
                                                            <h4 className="font-bold text-lg text-gray-900 leading-snug">
                                                                {item.title ? `${item.title} ` : ""}{item.name}
                                                            </h4>
                                                        </div>

                                                        <span className={`text-xs px-2.5 py-1 rounded-full font-bold uppercase tracking-wide ${
                                                            item.type === "HEAD"
                                                                ? "bg-blue-100 text-blue-800"
                                                                : "bg-purple-100 text-purple-800"
                                                        }`}>
                                                            {item.relation || item.type}
                                                        </span>
                                                    </div>

                                                    <div className="grid grid-cols-2 gap-2 my-3 p-3 bg-gray-50 rounded-lg text-xs">
                                                        <div>
                                                            <span className="text-gray-500 block">Age:</span>
                                                            <span className="font-bold text-base text-gray-900">
                                                                {item.age !== null && item.age !== undefined ? `${item.age} yrs` : "N/A"}
                                                            </span>
                                                        </div>
                                                        <div>
                                                            <span className="text-gray-500 block">Date of Birth:</span>
                                                            <span className="font-semibold text-gray-800">
                                                                {formatDate(item.dob)}
                                                            </span>
                                                        </div>
                                                        <div>
                                                            <span className="text-gray-500 block">Gender:</span>
                                                            <span className="font-semibold text-gray-800">
                                                                {item.gender || "N/A"}
                                                            </span>
                                                        </div>
                                                        <div>
                                                            <span className="text-gray-500 block">Occupation:</span>
                                                            <span className="font-semibold text-gray-800">
                                                                {item.occupation || "N/A"}
                                                            </span>
                                                        </div>
                                                    </div>

                                                    <div className="space-y-1.5 text-xs text-gray-700">
                                                        {(item.phone || item.whatsapp) && (
                                                            <div className="flex items-center gap-1.5">
                                                                <Phone className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
                                                                <span className="font-mono font-medium">{item.phone || item.whatsapp}</span>
                                                            </div>
                                                        )}
                                                        {item.address && (
                                                            <div className="flex items-start gap-1.5">
                                                                <MapPin className="w-3.5 h-3.5 text-gray-400 flex-shrink-0 mt-0.5" />
                                                                <span className="line-clamp-2">{item.address}</span>
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>

                                                <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between text-xs">
                                                    <span className="text-gray-500">Family Status</span>
                                                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold uppercase text-white ${
                                                        mainColor === "red" ? "bg-red-500" :
                                                        mainColor === "yellow" ? "bg-yellow-400 text-gray-900" :
                                                        mainColor === "black" ? "bg-black" : "bg-green-600"
                                                    }`}>
                                                        {mainColor}
                                                    </span>
                                                </div>
                                            </div>
                                        );
                                    })}
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}

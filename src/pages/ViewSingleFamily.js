import {useEffect, useState} from "react";
import API from "../services/api";
import {useNavigate, useParams} from "react-router-dom";
import Loader from "../components/Loader";

export default function ViewSingleFamily() {

    const {familyId} = useParams();
    const navigate = useNavigate();

    const [family, setFamily] = useState(null);
    const [color, setColor] = useState(["green"]);
    const [members, setMembers] = useState([]);
    const [editMode, setEditMode] = useState(false);
    const [saving, setSaving] = useState(false);
    const [qrCode, setQrCode] = useState(null); // 🔥 QR code state



    const toggleColor = (value) => {

        if (color.includes(value)) {
            setColor(color.filter(c => c !== value));
        } else {
            setColor([...color, value]);
        }

    };

    useEffect(() => {
        const fetchFamily = async () => {
            try {
                const res = await API.get(`/families/${familyId}`);
                setFamily(res.data.family);
                setColor(res.data.family.color || ["green"]);
                setMembers((res.data.members || []).map(member => ({
                    ...member,
                    disability: !!member.disabilityDetails,
                    disabilityType: member.disabilityDetails && ["PHYSICAL DISABILITY", "KIDNEY DISEASE", "HEART DISEASE", "DIABETES"].includes(member.disabilityDetails) ? member.disabilityDetails : member.disabilityDetails ? "OTHER" : "",
                    disabilityDetails: member.disabilityDetails && !["PHYSICAL DISABILITY", "KIDNEY DISEASE", "HEART DISEASE", "DIABETES"].includes(member.disabilityDetails) ? member.disabilityDetails : ""
                })));

                // ✅ QR code
                setQrCode(res.data.family.qrCode);
                // 🔥 Fetch QR code if backend provides it
                if (res.data.family.qrCodeUrl) {
                    setQrCode(res.data.family.qrCodeUrl);
                } else if (res.data.family.qrCodeData) {
                    setQrCode(res.data.family.qrCode);
                }
            } catch (err) {
                alert("Family not found");
                navigate("/view-family");
            }
        };
        fetchFamily();
    }, [familyId, navigate]);

    // ================= DELETE MEMBER =================
    const handleDeleteMember = async (memberId) => {
        if (!window.confirm("Are you sure you want to delete this member?")) return;

        try {
            await API.delete(`/members/${memberId}`);
            setMembers(members.filter(m => m._id !== memberId));
        } catch {
            alert("Delete failed");
        }
    };

    // ================= PRINT SINGLE FAMILY QR (A5 TOP-LEFT) =================
    const printSingleFamilyQR = () => {
        if (!family) return;

        const qrImgSrc = qrCode || family.qrCode;
        const totalCount = (members?.length || 0) + 1; // Head + Members

        const win = window.open("", "PRINT_QR", "height=700,width=900");
        win.document.write(`
            <!DOCTYPE html>
            <html>
            <head>
                <title>Family QR - ${family.familyId}</title>
                <style>
                    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');

                    @page {
                        size: A5 portrait;
                        margin: 8mm 8mm;
                    }

                    body {
                        font-family: 'Inter', -apple-system, BlinkMacSystemFont, Arial, sans-serif;
                        margin: 0;
                        padding: 0;
                        background: #fff;
                        -webkit-print-color-adjust: exact;
                        print-color-adjust: exact;
                    }

                    .page-container {
                        width: 100%;
                        height: 100%;
                        display: block;
                    }

                    /* Single card positioned at top-left corner of A5 */
                    .qr-card {
                        width: 95mm;
                        height: 52mm;
                        border: 1.5px solid #cbd5e1;
                        border-radius: 10px;
                        padding: 6px 10px;
                        display: flex;
                        flex-direction: column;
                        justify-content: space-between;
                        position: relative;
                        background-color: #fff;
                        box-sizing: border-box;
                        overflow: hidden;
                        margin: 0; /* Align top-left corner */
                    }

                    .qr-card::before {
                        content: '';
                        position: absolute;
                        left: 0;
                        top: 0;
                        bottom: 0;
                        width: 4px;
                        background-color: #3b82f6;
                    }

                    .masjid-header {
                        margin: 0 0 4px 0;
                        font-size: 8pt;
                        font-weight: 700;
                        text-transform: uppercase;
                        letter-spacing: 0.5px;
                        color: #64748b;
                        text-align: center;
                        border-bottom: 1px solid #f1f5f9;
                        padding-bottom: 4px;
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
                        margin-right: 10px;
                        margin-left: 3px;
                        padding: 3px;
                        border: 1px solid #e2e8f0;
                        border-radius: 6px;
                        background-color: #fff;
                    }

                    .qr-image {
                        width: 34mm;
                        height: 34mm;
                        display: block;
                        border-radius: 4px;
                    }

                    .qr-right {
                        flex-grow: 1;
                        display: flex;
                        flex-direction: column;
                        justify-content: center;
                        overflow: hidden;
                    }

                    .info-line {
                        margin: 0 0 3px 0;
                        line-height: 1.2;
                    }

                    .field-label {
                        font-weight: 500;
                        color: #64748b;
                        font-size: 8.5pt;
                        margin-right: 4px;
                    }

                    .name-text {
                        font-weight: 700;
                        font-size: 9pt;
                        color: #0f172a;
                    }

                    .id-text {
                        font-weight: 700;
                        font-size: 9.5pt;
                        color: #1d4ed8;
                        letter-spacing: 0.5px;
                    }

                    .members-badge {
                        font-size: 9pt;
                        font-weight: 800;
                        background-color: #f8fafc;
                        color: #334155;
                        padding: 3px 8px;
                        border-radius: 6px;
                        display: inline-flex;
                        align-items: center;
                        border: 1px solid #e2e8f0;
                        margin-top: 2px;
                        width: max-content;
                    }

                    .card-footer {
                        margin-top: 3px;
                        padding-top: 4px;
                        border-top: 1px dashed #e2e8f0;
                        font-size: 6pt;
                        font-weight: 500;
                        color: #94a3b8;
                        text-align: center;
                        line-height: 1.2;
                    }
                </style>
            </head>
            <body>
                <div class="page-container">
                    <div class="qr-card">
                        <p class="masjid-header">
                            Zaviyathul Khairiya Jumua'h Masjid, Colombo 15
                        </p>

                        <div class="card-content">
                            <div class="qr-left">
                                ${qrImgSrc ? `
                                    <img src="${qrImgSrc}" alt="${family.familyId}" class="qr-image" />
                                ` : `
                                    <div style="width:34mm;height:34mm;border:1px dashed #cbd5e1;border-radius:4px;"></div>
                                `}
                            </div>

                            <div class="qr-right">
                                <div class="info-line">
                                    <span class="field-label">Name:</span>
                                    <span class="name-text">${family.headTitle || ""} ${family.headName || ""}</span>
                                </div>

                                <div class="info-line">
                                    <span class="field-label">Fam ID:</span>
                                    <span class="id-text">${family.familyId || ""}</span>
                                </div>

                                <div class="members-badge">
                                    👥 ${totalCount} ${totalCount === 1 ? "Member" : "Members"}
                                </div>
                            </div>
                        </div>

                        <div class="card-footer">
                            If this card is found, please kindly return it to Zaviyathul Khairiya Jumua'h Masjid, 22 Zaviya Lane, Colombo 15.
                        </div>
                    </div>
                </div>
            </body>
            </html>
        `);

        win.document.close();
        win.focus();
        setTimeout(() => {
            win.print();
        }, 250);
    };

    // ================= ADD MEMBER =================
    const handleAddMember = () => {
        setMembers([...members, {
            name: "",
            nic: "",
            dob: "",
            relation: "",
            gender: "",
            occupation: "",
            maritalStatus: "",
            educationLevel: "",
            registerNumber: "",
            programs: [],
            disability: false,
            disabilityType: "",
            disabilityDetails: ""
        }]);
    };
    // ================= DELETE FAMILY =================
    const handleDeleteFamily = async () => {

        if (!window.confirm("Are you sure you want to delete this family?")) {
            return;
        }

        try {

            await API.delete(`/families/${family._id}`);

            alert("Family deleted successfully");

            navigate("/view-family");

        } catch (error) {
            alert("Delete failed");
        }
    };

    // ================= UPDATE =================
    const handleUpdate = async () => {
        if (saving) return;
        setSaving(true);
        try {

            const finalAddress = family.address === "Other" ? family.addressOther : family.address;

            await API.put(`/families/${family._id}`, {
                ...family, color, // 🔥 ADD THIS
                address: finalAddress, headDisabilityDetails: family.headDisability ? family.headDisabilityDetails : ""
            });

            await Promise.all(members.map(member => {

                const finalDisability = member.disabilityType === "OTHER" ? member.disabilityDetails : member.disabilityType;

                const payload = {
                    name: member.name,
                    nic: member.nic,
                    dob: member.dob,
                    relation: member.relation,
                    gender: member.gender,
                    occupation: member.occupation,
                    maritalStatus: member.maritalStatus,
                    educationLevel: member.educationLevel,
                    registerNumber: member.registerNumber,
                    programs: member.programs,
                    disabilityDetails: member.disability ? finalDisability : ""
                };

                return member._id ? API.put(`/members/${member._id}`, payload) : API.post("/members", {
                    ...payload,
                    familyId: family.familyId
                });
            }));

            // 🔥 reload fresh data from backend
            const res = await API.get(`/families/${familyId}`);
            setMembers(res.data.members || []);

            alert("Family Updated Successfully");
            setEditMode(false);

        } catch {
            alert("Update failed");
        } finally {
            setSaving(false);
        }
    };


    if (!family) return <Loader/>;

    return (<div className="bg-gray-300 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-8">
            {/* HEADER */}
            <div className="flex flex-col md:flex-row gap-3 md:justify-between items-center">
                <button
                    onClick={() => navigate("/view-family")}
                    className="bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded"
                >
                    ← Back
                </button>

                <div className="flex flex-wrap items-center gap-3">
                    <button
                        type="button"
                        onClick={printSingleFamilyQR}
                        className="bg-blue-600 hover:bg-blue-700 text-white font-medium px-4 py-2 rounded shadow flex items-center gap-2 cursor-pointer"
                        title="Print this Family QR Card on A5 (top-left)"
                    >
                        🖨️ Print Family QR (A5)
                    </button>

                    {!editMode ? (
                        <button
                            onClick={() => setEditMode(true)}
                            className="bg-yellow-500 hover:bg-yellow-600 text-white px-4 py-2 rounded"
                        >
                            Edit
                        </button>
                    ) : (
                        <button
                            disabled={saving}
                            onClick={handleUpdate}
                            className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded"
                        >
                            {saving ? "Saving..." : "Save Changes"}
                        </button>
                    )}
                    {/* DELETE BUTTON */}
                    <button
                        onClick={handleDeleteFamily}
                        className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded"
                    >
                        Delete Family
                    </button>
                </div>
            </div>

            {/* ================= FAMILY DETAILS ================= */}
            <div className="bg-gray-300 p-6 rounded-xl shadow space-y-6">

                <h2 className="text-xl font-semibold border-b pb-2">
                    Family Information
                </h2>
                {/* 🔥 QR Code Display */}
                {qrCode && (
                    <div className="my-4 flex justify-center">
                        <img
                            src={qrCode}
                            alt="Family QR Code"
                            className="w-40 h-40 border p-2 bg-white rounded"
                        />
                    </div>
                )}


                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 gap-4 md:gap-6">
                    <div className="space-y-3">

                        <h3 className="text-lg font-semibold text-gray-800">
                            Select Family Status Color
                        </h3>


                        <div className="flex items-center gap-4">

                            {[{name: "red", color: "bg-red-500"}, {
                                name: "green",
                                color: "bg-green-500"
                            }, {name: "yellow", color: "bg-yellow-400"}, {
                                name: "black",
                                color: "bg-black"
                            }].map((c) => {

                                const selected = color.includes(c.name);

                                return (<button
                                        key={c.name}
                                        type="button"
                                        disabled={!editMode}
                                        onClick={() => toggleColor(c.name)}
                                        className={`relative flex items-center justify-center
        w-12 h-12 rounded-full transition-all duration-200
        ${selected ? "ring-4 ring-blue-500" : ""}
        ${!editMode ? "opacity-50 cursor-not-allowed" : ""}
    `}
                                    >

                                    <span className={`w-10 h-10 rounded-full ${c.color}`}/>

                                    </button>);

                            })}

                        </div>

                    </div>


                    {[{label: "Family ID", key: "familyId", disabled: true}, {
                        label: "Title",
                        key: "headTitle",
                        type: "select"
                    }, {label: "Head Name", key: "headName"}, {label: "NIC", key: "nic"}, {
                        label: "Phone",
                        key: "phone"
                    }, {label: "WhatsApp", key: "whatsapp"}, {label: "Email", key: "email"}, {
                        label: "House Number",
                        key: "houseNumber"
                    }].map(field => (<div key={field.key}>
                            <label className="block font-medium mb-1">{field.label}</label>

                            {field.type === "select" ? (<select
                                    className="input"
                                    disabled={!editMode}
                                    value={family[field.key] || ""}
                                    onChange={(e) => setFamily({...family, [field.key]: e.target.value})}
                                >
                                    <option value="">Select Title</option>
                                    <option value="Mr. ">Mr.</option>
                                    <option value="Mrs. ">Mrs.</option>
                                    <option value="Miss ">Miss</option>
                                    <option value="Dr. ">Dr.</option>
                                    <option value="Al-Haj ">Al-Haj</option>
                                    <option value="Marhoom ">Marhoom</option>

                                </select>) : (<input
                                    className="input"
                                    disabled={field.disabled || !editMode}
                                    value={family[field.key] || ""}
                                    onChange={(e) => setFamily({...family, [field.key]: e.target.value.toUpperCase()})}
                                />)}

                        </div>))}

                    <div>
                        <label className="block font-medium mb-1">
                            Head Gender
                        </label>

                        <select
                            className="input"
                            disabled={!editMode}
                            value={family.headGender || ""}
                            onChange={(e) => setFamily({
                                ...family, headGender: e.target.value
                            })}
                        >
                            <option value="">Select Gender</option>
                            <option value="MALE">MALE</option>
                            <option value="FEMALE">FEMALE</option>
                        </select>
                    </div>

                    <div>
                        <label className="block font-medium mb-1 flex items-center justify-between">
                            <span>Head Date of Birth</span>
                            {family.headDateOfBirth && (
                                <span className="text-xs font-semibold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
                                    Age: {Math.max(0, Math.floor((new Date() - new Date(family.headDateOfBirth)) / (365.25 * 24 * 60 * 60 * 1000)))} yrs
                                </span>
                            )}
                        </label>

                        <input
                            type="date"
                            className="input"
                            disabled={!editMode}
                            value={family.headDateOfBirth ? family.headDateOfBirth.substring(0, 10) : ""}
                            onChange={(e) => setFamily({
                                ...family, headDateOfBirth: e.target.value
                            })}
                        />
                    </div>
                    {/* Address */}
                    <div>
                        <label className="block font-medium mb-1">Address</label>
                        <select
                            className="input"
                            disabled={!editMode}
                            value={family.address || ""}
                            onChange={(e) => setFamily({...family, address: e.target.value})}
                        >
                            <option value="">Select Address</option>
                            <option>ZAVIYA LANE, MATTAKKULIYA, COLOMBO 15</option>
                            <option>ST. MARY'S ROAD, MATTAKKULIYA, COLOMBO 15</option>
                            <option>ST. MARY'S LANE, MATTAKKULIYA, COLOMBO 15</option>
                            <option>MATTAKKULIYA CENTRE ROAD, COLOMBO 15</option>
                            <option>MATTAKKULIYA FARM ROAD, COLOMBO 15</option>
                            <option>MATTAKKULIYA CHURCH ROAD, COLOMBO 15</option>
                            <option>VYSTWYKE ROAD, MATTAKKULIYA, COLOMBO 15</option>
                            <option>KELANI GANGA MILL ROAD, MATTAKKULIYA, COLOMBO 15</option>
                            <option>FRANSEWATTE LANE, MATTAKKULIYA, COLOMBO 15</option>
                            <option>RODRIGO PLACE, MATTAKKULIYA, COLOMBO 15</option>
                            <option>CHURCH LANE, MATTAKKULIYA, COLOMBO 15</option>
                            <option>MATTAKKULIYA, COLOMBO 15</option>

                            <option>Other</option>
                        </select>

                        {editMode && family.address === "Other" && (<input
                                className="input mt-2"
                                placeholder="Enter Address"
                                value={family.addressOther || ""}
                                onChange={(e) => setFamily({...family, addressOther: e.target.value})}
                            />)}
                    </div>

                    {/* Head Occupation */}
                    <div>
                        <label className="block font-medium mb-1">
                            Head Occupation
                        </label>

                        <select
                            className="input"
                            disabled={!editMode}
                            value={family.headOccupation || ""}
                            onChange={(e) => setFamily({...family, headOccupation: e.target.value})}
                        >
                            <option value="">Select Occupation</option>
                            <option>STUDENT</option>
                            <option>LABOUR</option>
                            <option>TEACHER</option>
                            <option>USTHADH</option>
                            <option>AALIMA</option>
                            <option>HOUSEWIFE</option>
                            <option>KIDS</option>
                            <option>ELDER</option>
                            <option>SALESMAN</option>
                            <option>FOREIGN</option>
                            <option>RETIRED</option>
                            <option>ENGINEER</option>
                            <option>DOCTOR</option>
                            <option>LAWYER</option>
                            <option>GOVERNMENT</option>
                            <option>PRIVATE</option>
                            <option>SELF EMPLOYED</option>
                            <option>BUSINESS</option>
                            <option>UNEMPLOYED</option>
                        </select>
                    </div>
                    {/* Head Education Level */}
                    <div>
                        <label className="block font-medium mb-1">
                            Head Education Level
                        </label>
                        <select
                            className="input"
                            disabled={!editMode}
                            value={family.headEducationLevel || ""}
                            onChange={(e) => setFamily({...family, headEducationLevel: e.target.value})}
                        >
                            <option value="">Select Education</option>
                            <option>PRIMARY</option>
                            <option>O/L</option>
                            <option>A/L</option>
                            <option>DIPLOMA</option>
                            <option>HIGHER NATIONAL DIPLOMA</option>
                            <option>LOCAL DEGREE</option>
                            <option>FOREIGN DEGREE</option>
                            <option>MASTER OF SCIENCE</option>
                            <option>PhD</option>
                            <option>MOULAVI</option>
                            <option>HAFIL</option>
                            <option>N/A</option>
                        </select>
                    </div>
                    <div>
                        {/* Head Marital Status */}
                        <label className="block font-medium mb-1">
                            Head Marital Status
                        </label>

                        <select
                            className="input"
                            disabled={!editMode}
                            value={family.headMaritalStatus || ""}
                            onChange={(e) => setFamily({...family, headMaritalStatus: e.target.value})}
                        >
                            <option value="">Select Status</option>
                            <option>SINGLE</option>
                            <option>MARRIED</option>
                            <option>WIDOWED</option>
                            <option>DIVORCED</option>
                        </select>
                    </div>
                    {/* Manual Arrears */}
                    <div>
                        <label className="block font-medium mb-1">
                            Previous Arrears
                        </label>

                        <input
                            type="number"
                            className="input"
                            disabled={!editMode}
                            value={family.manualArrears || 0}
                            onChange={(e) => setFamily({
                                ...family, manualArrears: e.target.value
                            })}
                        />
                    </div>
                    {/* ================= HEAD DISABILITY ================= */}
                    <div className="sm:col-span-2 mt-4">

                        <label className="flex gap-2 items-center font-medium">
                            <input
                                type="checkbox"
                                disabled={!editMode}
                                checked={family.headDisability || false}
                                onChange={(e) => setFamily({
                                    ...family, headDisability: e.target.checked, headDisabilityDetails: ""
                                })}
                            />
                            Head Has Disability
                        </label>

                        {family.headDisability && (<div className="mt-3">
            <textarea
                className="input w-full"
                rows="3"
                placeholder="Enter Disability Details"
                disabled={!editMode}
                value={family.headDisabilityDetails || ""}
                onChange={(e) => setFamily({
                    ...family, headDisabilityDetails: e.target.value.toUpperCase()
                })}
            />
                            </div>)}

                    </div>

                    {/* GS Division */}
                    <div>
                        <label className="block font-medium mb-1">GS Division</label>
                        <select
                            className="input"
                            disabled={!editMode}
                            value={family.gsDivision || ""}
                            onChange={(e) => setFamily({...family, gsDivision: e.target.value})}
                        >
                            <option value="">Select</option>
                            <option>MATTAKKULIYA</option>
                            <option>MODARA</option>
                            <option>SAMMANTHRANAPURA</option>
                            <option>MADAMPITIYA</option>
                            <option>MAHAWATTA</option>
                            <option>ALUTHMAWATHA</option>
                            <option>LUNUPOKUNA</option>
                            <option>OTHER</option>
                        </select>
                    </div>

                    {/* Monthly Amount */}
                    <div>
                        <label className="block font-medium mb-1">Monthly Amount</label>
                        <input
                            type="number"
                            className="input"
                            disabled={!editMode}
                            value={family.monthlyAmount || ""}
                            onChange={(e) => setFamily({...family, monthlyAmount: e.target.value})}
                        />
                    </div>
                </div>

                {/* Widow */}
                <label className="flex gap-2 items-center mt-4">
                    <input
                        type="checkbox"
                        disabled={!editMode}
                        checked={family.widow || false}
                        onChange={(e) => setFamily({...family, widow: e.target.checked})}
                    />
                    Widow Family
                </label>
                {/* Converted */}
                <label className="flex gap-2 items-center mt-2">
                    <input
                        type="checkbox"
                        disabled={!editMode}
                        checked={family.converted || false}
                        onChange={(e) => setFamily({...family, converted: e.target.checked})}
                    />
                    Converted
                </label>

                {/* Social & Property */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6 mt-6">
                    {/* House Type */}
                    <div>
                        <label className="block font-medium mb-1">
                            House Type
                        </label>
                        <select
                            className="input"
                            disabled={!editMode}
                            value={family.houseType || ""}
                            onChange={(e) => setFamily({...family, houseType: e.target.value})}
                        >
                            <option value="">Select House Type</option>
                            <option>PERMANENT</option>
                            <option>TEMPORARY</option>
                            <option>HUT</option>
                        </select>
                    </div>

                    {/* Family Type */}
                    <div>
                        <label className="block font-medium mb-1">
                            Family Type
                        </label>
                        <select
                            className="input"
                            disabled={!editMode}
                            value={family.familyType || ""}
                            onChange={(e) => setFamily({...family, familyType: e.target.value})}
                        >
                            <option value="">Select Family Type</option>
                            <option>NUCLEAR</option>
                            <option>JOINT</option>
                            <option>SINGLE PARENT</option>
                            <option>EXTENDED</option>
                        </select>
                    </div>

                    {/* Disaster Status */}
                    <div>
                        <label className="block font-medium mb-1">
                            Disaster Status
                        </label>
                        <select
                            className="input"
                            disabled={!editMode}
                            value={family.disasterStatus || ""}
                            onChange={(e) => setFamily({...family, disasterStatus: e.target.value})}
                        >
                            <option value="">Select Disaster Status</option>
                            <option>FLOOD AFFECTED</option>
                            <option>FIRE AFFECTED</option>
                            <option>LANDSLIDE AFFECTED</option>
                            <option>NOT AFFECTED</option>
                        </select>
                    </div>

                    {/* Land Ownership */}
                    <div>
                        <label className="block font-medium mb-1">
                            Land Ownership
                        </label>
                        <select
                            className="input"
                            disabled={!editMode}
                            value={family.landOwnership || ""}
                            onChange={(e) => setFamily({...family, landOwnership: e.target.value})}
                        >
                            <option value="">Select Land Ownership</option>
                            <option>OWNED</option>
                            <option>LEASED</option>
                            <option>GOVERNMENT PROVIDED</option>
                            <option>no LAND</option>
                            <option>MOSQUE</option>
                        </select>
                    </div>

                </div>

                {/* Utilities */}
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 mt-4">
                    {Object.keys(family.utilities || {}).map(util => (
                        <label key={util} className="flex gap-2 items-center">
                            <input
                                type="checkbox"
                                disabled={!editMode}
                                checked={family.utilities[util]}
                                onChange={(e) => setFamily({
                                    ...family, utilities: {
                                        ...family.utilities, [util]: e.target.checked
                                    }
                                })}
                            />
                            {util}
                        </label>))}
                </div>
            </div>

            {/* ================= MEMBERS ================= */}
            <div className="bg-gray-300 p-6 rounded-xl shadow space-y-6">

                <div className="flex justify-between items-center">
                    <h2 className="text-xl font-semibold">
                        Family Members ({members.length})
                    </h2>

                    {editMode && (<button
                            onClick={handleAddMember}
                            className="bg-blue-600 text-white px-4 py-2 rounded"
                        >
                            + Add Member
                        </button>)}
                </div>

                {members.map((m, index) => (<div
                        key={m._id || index}
                        className="border p-4 rounded-xl space-y-4 bg-gray-300 shadow-sm"
                    >

                        {editMode && m._id && (<div className="text-right">
                                <button
                                    className="text-red-600 font-semibold"
                                    onClick={() => handleDeleteMember(m._id)}
                                >
                                    Delete Member
                                </button>
                            </div>)}

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
                                {/* Full Name */}
                                <div>
                                    <label className="block font-medium mb-1">Full Name</label>
                                    <input
                                        className="input"
                                        disabled={!editMode}
                                        value={m.name || ""}
                                        onChange={(e) => setMembers(members.map((mem, i) => i === index ? {
                                            ...mem,
                                            name: e.target.value.toUpperCase()
                                        } : mem))}
                                    />
                                </div>

                                {/* NIC */}
                                <div>
                                    <label className="block font-medium mb-1">NIC</label>
                                    <input
                                        className="input"
                                        disabled={!editMode}
                                        value={m.nic || ""}
                                        onChange={(e) => setMembers(members.map((mem, i) => i === index ? {
                                            ...mem,
                                            nic: e.target.value.toUpperCase()
                                        } : mem))}
                                    />
                                </div>

                                {/* Date of Birth */}
                                <div>
                                    <label className="block font-medium mb-1">Date of Birth</label>
                                    <input
                                        type="date"
                                        className="input"
                                        disabled={!editMode}
                                        value={m.dob ? m.dob.substring(0, 10) : ""}
                                        onChange={(e) => setMembers(members.map((mem, i) => i === index ? {
                                            ...mem,
                                            dob: e.target.value
                                        } : mem))}
                                    />
                                </div>

                                {/* Relation */}
                                <div>
                                    <label className="block font-medium mb-1">Relation</label>
                                    <select
                                        className="input"
                                        disabled={!editMode}
                                        value={m.relation || ""}
                                        onChange={(e) => setMembers(members.map((mem, i) => i === index ? {
                                            ...mem,
                                            relation: e.target.value
                                        } : mem))}
                                    >
                                        <option value="">Select Relation</option>
                                        <option>HEAD</option>
                                        <option>WIFE</option>
                                        <option>HUSBAND</option>
                                        <option>SON</option>
                                        <option>SON IN LAW</option>
                                        <option>DAUGHTER</option>
                                        <option>DAUGHTER IN LAW</option>
                                        <option>FATHER</option>
                                        <option>MOTHER</option>
                                        <option>FATHER IN LAW</option>
                                        <option>MOTHER IN LAW</option>
                                        <option>BROTHER</option>
                                        <option>SISTER</option>
                                        <option>GRANDFATHER</option>
                                        <option>GRANDMOTHER</option>
                                        <option>GRAND DAUGHTER</option>
                                        <option>GRAND SON</option>
                                        <option>BROTHER IN LAW</option>
                                        <option>SISTER IN LAW</option>
                                        <option>UNCLE</option>
                                        <option>AUNT</option>
                                        <option>COUSIN</option>
                                        <option>NEPHEW</option>
                                        <option>NIECE</option>
                                        <option>OTHER</option>
                                    </select>
                                </div>

                                {/* Occupation */}
                                <div>
                                    <label className="block font-medium mb-1">Occupation</label>
                                    <select
                                        className="input"
                                        disabled={!editMode}
                                        value={m.occupation || ""}
                                        onChange={(e) => setMembers(members.map((mem, i) => i === index ? {
                                            ...mem,
                                            occupation: e.target.value.toUpperCase()
                                        } : mem))}
                                    >
                                        <option value="">Select Occupation</option>
                                        <option>STUDENT</option>
                                        <option>LABOUR</option>
                                        <option>TEACHER</option>
                                        <option>USTHADH</option>
                                        <option>AALIMA</option>
                                        <option>HOUSEWIFE</option>
                                        <option>KIDS</option>
                                        <option>ELDER</option>
                                        <option>SALESMAN</option>
                                        <option>FOREIGN</option>
                                        <option>RETIRED</option>
                                        <option>ENGINEER</option>
                                        <option>DOCTOR</option>
                                        <option>LAWYER</option>
                                        <option>GOVERNMENT</option>
                                        <option>PRIVATE</option>
                                        <option>SELF EMPLOYED</option>
                                        <option>BUSINESS</option>
                                        <option>UNEMPLOYED</option>
                                    </select>
                                </div>

                                {/* Register Number */}
                                <div>
                                    <label className="block font-medium mb-1">Register Number</label>
                                    <input
                                        className="input"
                                        disabled={!editMode}
                                        value={m.registerNumber || ""}
                                        onChange={(e) => setMembers(members.map((mem, i) => i === index ? {
                                            ...mem, registerNumber: e.target.value.toUpperCase().toUpperCase()
                                        } : mem))}
                                    />
                                </div>

                            </div>

                            {/* Gender */}
                            <div>
                                <label className="block font-medium mb-1">Gender</label>
                                <select
                                    className="input"
                                    disabled={!editMode}
                                    value={m.gender || ""}
                                    onChange={(e) => setMembers(members.map((mem, i) => i === index ? {
                                        ...mem,
                                        gender: e.target.value
                                    } : mem))}
                                >
                                    <option value="">Select</option>
                                    <option>MALE</option>
                                    <option>FEMALE</option>
                                </select>
                            </div>

                            {/* Marital */}
                            <div>
                                <label className="block font-medium mb-1">Marital Status</label>
                                <select
                                    className="input"
                                    disabled={!editMode}
                                    value={m.maritalStatus || ""}
                                    onChange={(e) => setMembers(members.map((mem, i) => i === index ? {
                                        ...mem,
                                        maritalStatus: e.target.value
                                    } : mem))}
                                >
                                    <option value="">Select</option>
                                    <option>SINGLE</option>
                                    <option>MARRIED</option>
                                    <option>WIDOWED</option>
                                    <option>DIVORCED</option>
                                </select>
                            </div>

                            {/* Education */}
                            <div>
                                <label className="block font-medium mb-1">Education Level</label>
                                <select
                                    className="input"
                                    disabled={!editMode}
                                    value={m.educationLevel || ""}
                                    onChange={(e) => setMembers(members.map((mem, i) => i === index ? {
                                        ...mem,
                                        educationLevel: e.target.value
                                    } : mem))}
                                >
                                    <option value="">Select</option>
                                    <option>PRIMARY</option>
                                    <option>O/L</option>
                                    <option>A/L</option>
                                    <option>DIPLOMA</option>
                                    <option>HIGHER NATIONAL DIPLOMA</option>
                                    <option>LOCAL DEGREE</option>
                                    <option>FOREIGN DEGREE</option>
                                    <option>MASTER OF SCIENCE</option>
                                    <option>PhD</option>
                                    <option>MOULAVI</option>
                                    <option>HAFIL</option>
                                    <option>N/A</option>
                                </select>
                            </div>

                        </div>

                        {/* Programs */}
                        <div className="flex gap-6">
                            {["Ahadiyya", "Madrasa", "Elder"].map(program => (
                                <label key={program} className="flex items-center gap-2">
                                    <input
                                        type="checkbox"
                                        disabled={!editMode}
                                        checked={(m.programs || []).includes(program)}
                                        onChange={(e) => {
                                            const updated = e.target.checked ? [...(m.programs || []), program] : (m.programs || []).filter(p => p !== program);

                                            setMembers(members.map((mem, i) => i === index ? {
                                                ...mem,
                                                programs: updated
                                            } : mem));
                                        }}
                                    />
                                    {program}
                                </label>))}
                        </div>

                        {/* ================= MEMBER DISABILITY ================= */}
                        <div className="mt-3">

                            <label className="flex items-center gap-2 font-medium">
                                <input
                                    type="checkbox"
                                    disabled={!editMode}
                                    checked={m.disability || false}
                                    onChange={(e) => setMembers(members.map((mem, i) => i === index ? {
                                        ...mem, disability: e.target.checked, disabilityType: "", disabilityDetails: ""
                                    } : mem))}
                                />
                                Disability
                            </label>

                            {m.disability && (<div className="space-y-2 mt-2">

                                    {/* Illness Dropdown */}
                                    <select
                                        className="input"
                                        disabled={!editMode}
                                        value={m.disabilityType || ""}
                                        onChange={(e) => setMembers(members.map((mem, i) => i === index ? {
                                            ...mem, disabilityType: e.target.value, disabilityDetails: ""
                                        } : mem))}
                                    >
                                        <option value="">Select Illness</option>
                                        <option value="PHYSICAL DISABILITY">PHYSICAL DISABILITY</option>
                                        <option value="KIDNEY DISEASE">KIDNEY DISEASE</option>
                                        <option value="HEART DISEASE">HEART DISEASE</option>
                                        <option value="DIABETES">DIABETES</option>
                                        <option value="OTHER">OTHER</option>
                                    </select>

                                    {/* Custom input if OTHER */}
                                    {m.disabilityType === "OTHER" && (<textarea
                                            className="input w-full"
                                            rows="2"
                                            disabled={!editMode}
                                            placeholder="Enter Disability Details"
                                            value={m.disabilityDetails || ""}
                                            onChange={(e) => setMembers(members.map((mem, i) => i === index ? {
                                                ...mem, disabilityDetails: e.target.value.toUpperCase()
                                            } : mem))}
                                        />)}

                                    {/* If not OTHER and not empty, show read-only value */}
                                    {!editMode && m.disabilityType !== "OTHER" && m.disabilityType && (<input
                                            className="input"
                                            disabled
                                            value={m.disabilityType}
                                        />)}
                                </div>)}
                        </div>


                    </div>))}

            </div>

        </div>);
}
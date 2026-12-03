import { useState } from "react";
import { useRef,useEffect } from "react";
import API from "../services/api";
import { useNavigate } from "react-router-dom";  // ✅ ADD THIS
import { useLocation } from "react-router-dom";
import Saving from "../components/Saving";
import toast from "react-hot-toast";

const initialFamilyState = {
    familyId: "",
    headTitle: "",
    headName: "",
    headDateOfBirth: "",   // ✅ ADD THIS
    nic: "",
    phone: "",
    whatsapp: "",
    email: "",
    address: "",
    addressOther: "",
    gsDivision: "",
    monthlyAmount: "",
    headOccupation: "",
    headEducationLevel: "",
    headMaritalStatus: "",
    headDisability: false,
    headDisabilityType: "",
    headDisabilityDetails: "",
    widow: false,
    converted: false,
    houseType: "",
    familyType: "",
    disasterStatus: "",
    landOwnership: "",
    utilities: {
        electricity: false,
        water: false,
        bathroom: false,
        toilet: false
    }
};
export default function AddFamily() {


    const [family, setFamily] = useState(initialFamilyState);
    const memberSectionRef = useRef(null);
    const [members, setMembers] = useState([]);
    // 🔥 ADD THIS
    const [lastFamily, setLastFamily] = useState(null);
    const navigate = useNavigate();   // ✅ ADD THIS
    const location = useLocation();
    const [converted, setConverted] = useState(false);
    const [manualArrears, setManualArrears] = useState(0);
    const [loading, setLoading] = useState(false);
    const [color, setColor] = useState(["green"]);

    const toggleColor = (value) => {

        if (color.includes(value)) {
            setColor(color.filter(c => c !== value));
        } else {
            setColor([...color, value]);
        }

    };




    const emptyMember = {
        name: "",
        dob: "",
        nic: "",
        gender: "",
        relation: "",
        occupation: "",
        maritalStatus: "",
        educationLevel: "",
        registerNumber: "",
        programs: [],
        disability: false,
        disabilityType: "",        // ✅ ADD THIS
        disabilityDetails: "",


    };



    const [editMode, setEditMode] = useState(false);

    const [newMember, setNewMember] = useState(emptyMember);

    const addMember = () => {
        if (!newMember.name) {
            toast.error("Name required");
            return;
        }

        setMembers([...members, newMember]);
        setNewMember(emptyMember);
    };

    const removeMember = (index) => {
        setMembers(members.filter((_, i) => i !== index));
    };

    const toggleProgram = (program) => {
        const updated = newMember.programs.includes(program)
            ? newMember.programs.filter(p => p !== program)
            : [...newMember.programs, program];

        setNewMember({ ...newMember, programs: updated });
    };
// 🔥 ADD THIS FUNCTION
    const fetchLastFamily = async () => {
        try {
            const res = await API.get("/families/last");
            setLastFamily(res.data);
        } catch (error) {
            console.error(error);
        }
    };
    const hasUnsavedData =
        JSON.stringify(family) !== JSON.stringify(initialFamilyState) ||
        members.length > 0;
    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {

            // Prepare disability value
            const finalHeadDisability =
                family.headDisabilityType === "OTHER"
                    ? family.headDisabilityDetails
                    : family.headDisabilityType;

            const familyPayload = {
                ...family,

                color,

                manualArrears,

                headDateOfBirth: family.headDateOfBirth || null,

                headDisabilityDetails: family.headDisability
                    ? finalHeadDisability
                    : ""
            };

            const familyRes = await API.post("/families", familyPayload);
            const savedFamily = familyRes.data?.data || familyRes.data;

            // Save members
            for (let member of members) {

                const finalDisability =
                    member.disabilityType === "OTHER"
                        ? member.disabilityDetails
                        : member.disabilityType;

                await API.post("/members", {
                    ...member,
                    dob: member.dob || null,
                    disabilityDetails: member.disability
                        ? finalDisability
                        : "",
                    family: savedFamily._id,
                    familyId: family.familyId
                });
            }

            toast.success(
                familyRes.data?.smsSent
                    ? "Family Saved Successfully & Registration SMS Sent"
                    : "Family Saved Successfully"
            );

            await fetchLastFamily();

            // Reset form
            setFamily(initialFamilyState);
            setMembers([]);
            setNewMember(emptyMember);
            setManualArrears(0);

            window.scrollTo({ top: 0, behavior: "smooth" });

        } catch (error) {
            toast.error(error.response?.data?.message || "Error occurred");
        }
        finally {

            setLoading(false);

        }
    };
    useEffect(() => {
        const handleBeforeUnload = (e) => {
            if (!hasUnsavedData) return;

            e.preventDefault();
            e.returnValue = "";
        };

        window.addEventListener("beforeunload", handleBeforeUnload);

        return () => {
            window.removeEventListener("beforeunload", handleBeforeUnload);
        };
    }, [hasUnsavedData]);
    useEffect(() => {
        fetchLastFamily();
    }, []);
    return (

        <div className="min-h-screen bg-gray-300 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-8">
            {loading && (
                <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex flex-col items-center justify-center z-50">
                    <Saving />

                </div>
            )}

            <h1 className="text-3xl font-bold text-center">
                Add Family
            </h1>
            {lastFamily && (
                <div className="bg-blue-50 border border-blue-200 p-4 rounded-xl shadow-sm">
                    <h3 className="font-semibold text-blue-700 mb-1">
                        Last Added Family
                    </h3>
                    <p>
                        <span className="font-medium">Family ID:</span>{" "}
                        {lastFamily.familyId}
                    </p>
                    <p>
                        <span className="font-medium">Head Name:</span>{" "}
                        {lastFamily.headName}
                    </p>
                </div>
            )}

            <form onSubmit={handleSubmit} onKeyDown={(e) => {
                if (e.key === "Enter") {
                    e.preventDefault();
                }
            }} className="space-y-8">

                {/* ================= BASIC INFO ================= */}
                <div className="gray 100 p-5 sm:p-6 rounded-2xl shadow-md space-y-6 relative z-0">
                    <h2 className="text-xl font-semibold border-b pb-2">
                        Basic Information
                    </h2>

                    <div className="flex flex-col gap-4 md:grid md:grid-cols-2 md:gap-6">

                        <div className="space-y-3">

                            <h3 className="text-lg font-semibold text-gray-800">
                                Select Family Status Color
                            </h3>


                            <div className="flex items-center gap-4">

                                {[
                                    {name: "red", color: "bg-red-500"},
                                    {name: "green", color: "bg-green-500"},
                                    {name: "yellow", color: "bg-yellow-400"},
                                    {name: "black", color: "bg-black"}
                                ].map((c) => {

                                    const selected = color.includes(c.name);

                                    return (
                                        <button
                                            key={c.name}
                                            type="button"
                                            onClick={() => toggleColor(c.name)}
                                            className={`relative flex items-center justify-center
            w-12 h-12 rounded-full transition-all duration-200
            ${selected ? "ring-4 ring-blue-500 ring-offset-0" : ""}
          `}
                                        >

                                            <span className={`w-10 h-10 rounded-full ${c.color}`}/>


                                        </button>
                                    );

                                })}

                            </div>

                        </div>
                        <div>
                            <label className="block font-medium mb-1">Family ID *</label>
                            <input
                                className="input"
                                placeholder="Enter Family ID"
                                required
                                value={family.familyId}
                                onChange={(e) => setFamily({...family, familyId: e.target.value.toUpperCase()})}
                            />
                        </div>
                        <div>
                            <label className="block font-medium mb-1">Title</label>
                            <select
                                className="input"
                                value={family.headTitle}
                                onChange={(e) => setFamily({...family, headTitle: e.target.value})}
                            >
                                <option value="">Select Title</option>
                                <option value="Mr. ">Mr.</option>
                                <option value="Mrs. ">Mrs.</option>
                                <option value="Miss ">Miss</option>
                                <option value="Dr. ">Dr.</option>
                                <option value="Al-Haj ">Al-Haj</option>
                                <option value="Marhoom ">Marhoom</option>
                            </select>
                        </div>

                        <div>
                            <label className="block font-medium mb-1">Head Name</label>
                            <input
                                className="input"
                                placeholder="Enter Head Name"
                                value={family.headName}
                                onChange={(e) => setFamily({...family, headName: e.target.value.toUpperCase()})}
                            />
                        </div>

                        <div>
                            <label className="block font-medium mb-1">NIC</label>
                            <input
                                className="input"
                                placeholder="Enter NIC"
                                value={family.nic}
                                onChange={(e) => setFamily({...family, nic: e.target.value.toUpperCase()})}
                            />
                        </div>
                        <div>
                            <label className="block font-medium mb-1">
                                Head Gender
                            </label>

                            <select
                                className="input"
                                value={family.headGender || ""}
                                onChange={(e) =>
                                    setFamily({
                                        ...family,
                                        headGender: e.target.value
                                    })
                                }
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
                                value={family.headDateOfBirth ? family.headDateOfBirth.substring(0, 10) : ""}
                                onChange={(e) => setFamily({...family, headDateOfBirth: e.target.value})}
                            />
                        </div>

                        <div>
                            <label className="block font-medium mb-1">Phone</label>
                            <input
                                className="input"
                                placeholder="Enter Phone Number"
                                value={family.phone}
                                onChange={(e) => {

                                    const newPhone = e.target.value;

                                    setFamily(prev => ({
                                        ...prev,
                                        phone: newPhone,

                                        // Auto-fill WhatsApp only if empty or same as old phone
                                        whatsapp:
                                            !prev.whatsapp || prev.whatsapp === prev.phone
                                                ? newPhone
                                                : prev.whatsapp
                                    }));

                                }}
                            />
                        </div>

                        <div>
                            <label className="block font-medium mb-1">WhatsApp</label>
                            <input
                                className="input"
                                placeholder="Enter WhatsApp Number"
                                value={family.whatsapp}
                                onChange={(e) => setFamily({...family, whatsapp: e.target.value})}
                            />
                        </div>

                        <div>
                            <label className="block font-medium mb-1">Email</label>
                            <input
                                className="input"
                                placeholder="Enter Email Address"
                                value={family.email}
                                onChange={(e) => setFamily({...family, email: e.target.value.toUpperCase()})}
                            />
                        </div>
                        {/* Head Occupation */}
                        <div>
                            <label className="block font-medium mb-1">
                                Head Occupation
                            </label>
                            <select
                                className="input"
                                value={family.headOccupation}
                                onChange={(e) => setFamily({...family, headOccupation: e.target.value.toUpperCase()})}
                            >
                                <option value="">Select Occupation</option>
                                <option>STUDENT</option>
                                <option>LABOUR</option>
                                <option>HOUSEWIFE</option>
                                <option>KIDS</option>
                                <option>ELDER</option>
                                <option>TEACHER</option>
                                <option>USTHADH</option>
                                <option>AALIMA</option>
                                <option>SALESMAN</option>
                                <option>FOREIGN</option>
                                <option>RETIRED</option>
                                <option>ENGINEER</option>
                                <option>LAWYER</option>
                                <option>DOCTOR</option>
                                <option>GOVERNMENT</option>
                                <option>PRIVATE</option>
                                <option>SELF EMPLOYED</option>
                                <option>BUSINESS</option>
                                <option>UNEMPLOYED</option>
                            </select>
                        </div>

                        {/* Head Education */}
                        <div>
                            <label className="block font-medium mb-1">
                                Head Education Level
                            </label>
                            <select
                                className="input"
                                value={family.headEducationLevel}
                                onChange={(e) => setFamily({...family, headEducationLevel: e.target.value})}
                            >
                                <option value="">SELECT EDUCATION</option>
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

                        {/* Head Marital Status */}
                        <div>
                            <label className="block font-medium mb-1">
                                Head Marital Status
                            </label>
                            <select
                                className="input"
                                value={family.headMaritalStatus}
                                onChange={(e) => setFamily({...family, headMaritalStatus: e.target.value})}
                            >
                                <option value="">Select Status</option>
                                <option>SINGLE</option>
                                <option>MARRIED</option>
                                <option>WIDOWED</option>
                                <option>DIVORCED</option>
                            </select>
                        </div>
                        <div>
                            <label className="block font-medium mb-1">
                                Previous Arrears
                            </label>

                            <input
                                type="number"
                                className="input"
                                placeholder="Enter Previous Arrears Amount"
                                value={manualArrears}
                                onChange={(e) => setManualArrears(e.target.value)}
                            />
                        </div>
                        {/* ================= HEAD DISABILITY ================= */}
                        <div className="col-span-2">

                            <label className="flex gap-2 items-center font-medium">
                                <input
                                    type="checkbox"
                                    checked={family.headDisability}
                                    onChange={(e) =>
                                        setFamily({
                                            ...family,
                                            headDisability: e.target.checked,
                                            headDisabilityType: "",
                                            headDisabilityDetails: ""
                                        })
                                    }
                                />
                                Head Has Disability
                            </label>

                            {family.headDisability && (
                                <div className="space-y-3 mt-3">

                                    {/* Illness Dropdown */}
                                    <select
                                        className="input"
                                        value={family.headDisabilityType}
                                        onChange={(e) =>
                                            setFamily({
                                                ...family,
                                                headDisabilityType: e.target.value,
                                                headDisabilityDetails: ""
                                            })
                                        }
                                    >
                                        <option value="">Select Illness</option>
                                        <option value="PHYSICAL DISABILITY">PHYSICAL DISABILITY</option>
                                        <option value="KIDNEY DISEASE">KIDNEY DISEASE</option>
                                        <option value="HEART DISEASE">HEART DISEASE</option>
                                        <option value="DIABETES">DIABETES</option>
                                        <option value="OTHER">OTHER</option>
                                    </select>

                                    {/* Show textarea if OTHER selected */}
                                    {family.headDisabilityType === "OTHER" && (
                                        <textarea
                                            className="input w-full"
                                            rows="3"
                                            placeholder="Enter Disability Details"
                                            value={family.headDisabilityDetails}
                                            onChange={(e) =>
                                                setFamily({
                                                    ...family,
                                                    headDisabilityDetails: e.target.value.toUpperCase()
                                                })
                                            }
                                        />
                                    )}

                                </div>
                            )}

                        </div>
                        {/* ================= ADDRESS SECTION ================= */}
                        <div className="gray 100 col-span-1 md:col-span-2  p-4 md:p-6 rounded-xl shadow space-y-6">

                            <h2 className="text-xl font-semibold border-b pb-2">
                                Address Details
                            </h2>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">

                                {/* House Number */}
                                <div>
                                    <label className="block font-medium mb-1">
                                        House / Plot Number
                                    </label>
                                    <input
                                        className="input"
                                        placeholder="Enter House Number"
                                        value={family.houseNumber}
                                        onChange={(e) =>
                                            setFamily({...family, houseNumber: e.target.value.toUpperCase()})
                                        }
                                    />
                                </div>

                                {/* Address Dropdown */}
                                <div>
                                    <label className="block font-medium mb-1">
                                        Address / Area
                                    </label>

                                    <select
                                        className="input"
                                        value={family.address}
                                        onChange={(e) =>
                                            setFamily({...family, address: e.target.value})
                                        }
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

                                    {family.address === "Other" && (
                                        <input
                                            className="input mt-2"
                                            placeholder="Enter Address"
                                            value={family.addressOther || ""}
                                            onChange={(e) =>
                                                setFamily({...family, addressOther: e.target.value.toUpperCase()})
                                            }
                                        />
                                    )}
                                </div>

                            </div>

                        </div>

                        <div>
                            <label className="block font-medium mb-1">GS Division</label>
                            <select
                                className="input"
                                value={family.gsDivision}
                                onChange={(e) => setFamily({...family, gsDivision: e.target.value})}
                            >
                                <option value="">Select GS Division</option>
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

                        <div>
                            <label className="block font-medium mb-1">Monthly Amount</label>
                            <input
                                type="number"
                                className="input"
                                placeholder="Enter Monthly Amount"
                                value={family.monthlyAmount}
                                onChange={(e) => setFamily({...family, monthlyAmount: e.target.value.toUpperCase()})}
                            />
                        </div>

                        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 sm:gap-6 mt-4">

                            {/* Widow */}
                            <label className="flex items-center gap-2">
                                <input
                                    type="checkbox"
                                    checked={family.widow}
                                    onChange={(e) => setFamily({...family, widow: e.target.checked})}
                                />
                                Widow Family
                            </label>

                            {/* Converted */}
                            <label className="flex items-center gap-2">
                                <input
                                    type="checkbox"
                                    checked={family.converted}
                                    onChange={(e) => setFamily({...family, converted: e.target.checked})}
                                />
                                Converted
                            </label>

                        </div>

                    </div>
                </div>

                {/* ================= SOCIAL DETAILS ================= */}
                <div className="gray 100 p-6 rounded-xl shadow space-y-6">
                    <h2 className="text-xl font-semibold border-b pb-2">
                        Social & Property Details
                    </h2>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">

                        {/* House Type */}
                        <div>
                            <label className="block font-medium mb-1">House Type</label>
                            <select
                                className="input"
                                value={family.houseType}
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
                            <label className="block font-medium mb-1">Family Type</label>
                            <select
                                className="input"
                                value={family.familyType}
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
                            <label className="block font-medium mb-1">Disaster Status</label>
                            <select
                                className="input"
                                value={family.disasterStatus}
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
                            <label className="block font-medium mb-1">Land Ownership</label>
                            <select
                                className="input"
                                value={family.landOwnership}
                                onChange={(e) => setFamily({...family, landOwnership: e.target.value})}
                            >
                                <option value="">Select Land Ownership</option>
                                <option>OWNED</option>
                                <option>LEASED(RENT)</option>
                                <option>GOVERNMENT PROVIDED</option>
                                <option>NO LAND</option>
                                <option>MOSQUE</option>
                            </select>
                        </div>

                    </div>
                    <div className="border-t pt-4">
                    <h3 className="font-semibold mb-3">
                            Facilities Available
                        </h3>

                        {/* SELECT ALL CHECKBOX */}
                        <label className="flex gap-2 items-center mb-4 font-semibold">
                            <input
                                type="checkbox"
                                checked={Object.values(family.utilities).every(v => v)}
                                onChange={(e) => {
                                    const checked = e.target.checked;

                                    const updatedUtilities = Object.keys(family.utilities)
                                        .reduce((acc, key) => {
                                            acc[key] = checked;
                                            return acc;
                                        }, {});

                                    setFamily({
                                        ...family,
                                        utilities: updatedUtilities
                                    });
                                }}
                            />
                            Select All
                        </label>

                        {/* INDIVIDUAL FACILITIES */}
                        <div className="grid grid-cols-2 gap-4">
                            {Object.keys(family.utilities).map(util => (
                                <label key={util} className="flex gap-2 items-center">
                                    <input
                                        type="checkbox"
                                        checked={family.utilities[util]}
                                        onChange={(e) => setFamily({
                                            ...family,
                                            utilities: {
                                                ...family.utilities,
                                                [util]: e.target.checked
                                            }
                                        })}
                                    />
                                    <span className="capitalize">{util}</span>
                                </label>
                            ))}
                        </div>
                    </div>
                </div>

                {/* ================= MEMBER SECTION ================= */}
                <div className="bg-ash 200 p-6 rounded-xl shadow space-y-6">
                    <h2 className="text-xl font-semibold border-b pb-2">
                        Add Family Member
                    </h2>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">

                        <label className="block font-medium mb-1">
                            Full Name
                        </label>

                        <input className="input" placeholder="Full Name *"
                               value={newMember.name}
                               onChange={(e) => setNewMember({...newMember, name: e.target.value.toUpperCase()})}
                        />

                        <label className="block font-medium mb-1">
                            NIC Number
                        </label>
                        <input className="input" placeholder="NIC *"
                               value={newMember.nic}
                               onChange={(e) => setNewMember({...newMember, nic: e.target.value.toUpperCase()})}
                        />


                        <label className="block font-medium mb-1 flex items-center justify-between">
                            <span>Date of Birth</span>
                            {newMember.dob && (
                                <span className="text-xs font-semibold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
                                    Age: {Math.max(0, Math.floor((new Date() - new Date(newMember.dob)) / (365.25 * 24 * 60 * 60 * 1000)))} yrs
                                </span>
                            )}
                        </label>

                        <input
                            type="date"
                            className="input"
                            value={newMember.dob}
                            onChange={(e) => setNewMember({...newMember, dob: e.target.value})}
                        />

                        <label className="block font-medium mb-1">
                            Gender
                        </label>
                        <select className="input"
                                value={newMember.gender}
                                onChange={(e) => setNewMember({...newMember, gender: e.target.value})}
                        >
                            <option value="">Gender</option>
                            <option>MALE</option>
                            <option>FEMALE</option>
                        </select>
                        <label className="block font-medium mb-1">
                            Relation
                        </label>

                        <select
                            className="input"
                            value={newMember.relation}
                            onChange={(e) =>
                                setNewMember({
                                    ...newMember,
                                    relation: e.target.value
                                })
                            }
                        >
                            <option value="">Select Relation</option>
                            <option value="HEAD">HEAD</option>
                            <option value="WIFE">WIFE</option>
                            <option value="HUSBAND">HUSBAND</option>
                            <option value="SON">SON</option>
                            <option value="SON IN LAW">SON IN LAW</option>
                            <option value="DAUGHTER">DAUGHTER</option>
                            <option value="DAUGHTER IN LAW">DAUGHTER IN LAW</option>
                            <option value="FATHER">FATHER</option>
                            <option value="MOTHER">MOTHER</option>
                            <option value="FATHER IN LAW">FATHER IN LAW</option>
                            <option value="MOTHER IN LAW">MOTHER IN LAW</option>
                            <option value="BROTHER">BROTHER</option>
                            <option value="SISTER">SISTER</option>
                            <option value="GRANDFATHER">GRANDFATHER</option>
                            <option value="GRANDMOTHER">GRANDMOTHER</option>
                            <option value="GRAND DAUGHTER">GRAND DAUGHTER</option>
                            <option value="GRAND SON">GRAND SON</option>
                            <option value="BROTHER IN LAW">BROTHER IN LAW</option>
                            <option value="SISTER IN LAW">SISTER IN LAW</option>
                            <option value="UNCLE">UNCLE</option>
                            <option value="AUNT">AUNT</option>
                            <option value="COUSIN">COUSIN</option>
                            <option value="NEPHEW">NEPHEW</option>
                            <option value="NIECE">NIECE</option>
                            <option value="OTHER">OTHER</option>

                        </select>
                        <label className="block font-medium mb-1">
                            Occupation
                        </label>
                        <select className="input"
                                value={newMember.occupation}
                                onChange={(e) => setNewMember({...newMember, occupation: e.target.value})}
                        >
                            <option value="">Occupation</option>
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
                        <label className="block font-medium mb-1">
                        Marital Status
                        </label>
                        <select className="input"
                                value={newMember.maritalStatus}
                                onChange={(e) => setNewMember({...newMember, maritalStatus: e.target.value})}
                        >
                            <option value="">Marital Status</option>
                            <option>SINGLE</option>
                            <option>MARRIED</option>
                            <option>WIDOWED</option>
                            <option>DIVORCED</option>
                        </select>
                        <label className="block font-medium mb-1">
                            Education Level
                        </label>
                        <select className="input"
                                value={newMember.educationLevel}
                                onChange={(e) => setNewMember({...newMember, educationLevel: e.target.value})}
                        >
                            <option value="">Education Level</option>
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
                        <label className="block font-medium mb-1">
                            Register Number
                        </label>
                        <input className="input"
                               placeholder="Register Number"
                               value={newMember.registerNumber}
                               onChange={(e) => setNewMember({
                                   ...newMember,
                                   registerNumber: e.target.value.toUpperCase()
                               })}
                        />

                    </div>

                    <div className="flex flex-col sm:flex-row gap-3 sm:gap-6">
                        {["Ahadiyya", "Madrasa", "Elder"].map(program => (
                            <label key={program} className="flex gap-2 items-center">
                                <input
                                    type="checkbox"
                                    checked={newMember.programs.includes(program)}
                                    onChange={() => toggleProgram(program)}
                                />
                                {program}
                            </label>
                        ))}
                    </div>
                    {/* Disability */}
                    <label className="flex gap-2 items-center">
                        <input
                            type="checkbox"
                            checked={newMember.disability}
                            onChange={(e) =>
                                setNewMember({
                                    ...newMember,
                                    disability: e.target.checked,
                                    disabilityType: "",
                                    disabilityDetails: ""
                                })
                            }
                        />
                        Disability
                    </label>

                    {newMember.disability && (
                        <div className="space-y-3">

                            {/* Illness Dropdown */}
                            <select
                                className="input"
                                value={newMember.disabilityType}
                                onChange={(e) =>
                                    setNewMember({
                                        ...newMember,
                                        disabilityType: e.target.value,
                                        disabilityDetails: ""
                                    })
                                }
                            >
                                <option value="">Select Illness</option>
                                <option value="PHYSICAL DISABILITY">PHYSICAL DISABILITY</option>
                                <option value="KIDNEY DISEASE">KIDNEY DISEASE</option>
                                <option value="HEART DISEASE">HEART DISEASE</option>
                                <option value="DIABETES">DIABETES</option>
                                <option value="OTHER">OTHER</option>
                            </select>

                            {/* Show text field if OTHER selected */}
                            {newMember.disabilityType === "OTHER" && (
                                <textarea
                                    className="input w-full"
                                    rows="3"
                                    placeholder="Enter Disability Details"
                                    value={newMember.disabilityDetails}
                                    onChange={(e) =>
                                        setNewMember({
                                            ...newMember,
                                            disabilityDetails: e.target.value.toUpperCase()
                                        })
                                    }
                                />
                            )}

                        </div>
                    )}

                    <button type="button"
                            onClick={addMember}
                            className="bg-blue-600 text-white w-full sm:w-auto px-4 py-2 rounded-lg"
                    >
                        Add Member
                    </button>

                    {members.map((m, index) => {
                        const mAge = m.dob ? Math.max(0, Math.floor((new Date() - new Date(m.dob)) / (365.25 * 24 * 60 * 60 * 1000))) : null;
                        return (
                            <div key={index} className="bg-gray-100 p-3 rounded flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2">
                                <div className="flex flex-wrap items-center gap-2">
                                    <span className="font-semibold">{m.name}</span>
                                    <span className="text-xs bg-gray-200 px-2 py-0.5 rounded text-gray-700">{m.relation || "MEMBER"}</span>
                                    {m.dob && (
                                        <span className="text-xs bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded font-medium">
                                            DOB: {m.dob} {mAge !== null ? `(${mAge} yrs)` : ""}
                                        </span>
                                    )}
                                </div>
                                <button type="button"
                                        onClick={() => removeMember(index)}
                                        className="text-red-600 text-sm hover:underline"
                                >
                                    Remove
                                </button>
                            </div>
                        );
                    })}

                </div>

                <button type="submit"
                        className="bg-green-600 text-white w-full py-3 rounded-xl text-lg">
                    Save Family
                </button>

            </form>

        </div>

    );
}

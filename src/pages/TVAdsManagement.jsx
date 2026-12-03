import { useState, useEffect } from "react";
import api from "../services/api";
import Loader from "../components/Loader";
import {
    Tv,
    Upload,
    CheckCircle,
    Eye,
    Trash2,
    Power,
    ExternalLink,
    AlertCircle,
    Sparkles
} from "lucide-react";

export default function TVAdsManagement() {
    const [ads, setAds] = useState([]);
    const [loading, setLoading] = useState(true);

    // Form modal / state for saving a slot
    const [activeSlot, setActiveSlot] = useState(1);
    const [title, setTitle] = useState("");
    const [sponsor, setSponsor] = useState("");
    const [imageUrl, setImageUrl] = useState("");
    const [imageFile, setImageFile] = useState(null);
    const [previewUrl, setPreviewUrl] = useState("");
    const [saving, setSaving] = useState(false);
    const [successMsg, setSuccessMsg] = useState("");
    const [errorMsg, setErrorMsg] = useState("");

    const fetchAds = async () => {
        try {
            setLoading(true);
            const res = await api.get("/ads");
            setAds(res.data?.data || []);
        } catch (err) {
            console.error("Failed to load advertisements:", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAds();
    }, []);

    // Get current ad for slot
    const getSlotAd = (slotNum) => {
        return ads.find((a) => Number(a.slot) === slotNum) || null;
    };

    // When selecting a slot to edit
    const selectSlot = (slotNum) => {
        setActiveSlot(slotNum);
        setErrorMsg("");
        setSuccessMsg("");
        const existing = getSlotAd(slotNum);
        if (existing) {
            setTitle(existing.title || "");
            setSponsor(existing.sponsor || "");
            setImageUrl(existing.imageUrl || "");
            setPreviewUrl(existing.imageUrl || "");
            setImageFile(null);
        } else {
            setTitle(`Sponsor Flyer - Slot ${slotNum}`);
            setSponsor("");
            setImageUrl("");
            setPreviewUrl("");
            setImageFile(null);
        }
    };

    useEffect(() => {
        selectSlot(1);
    }, [ads]);

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setImageFile(file);
            setPreviewUrl(URL.createObjectURL(file));
        }
    };

    const handleSave = async (e) => {
        e.preventDefault();
        setErrorMsg("");
        setSuccessMsg("");

        if (!imageFile && !imageUrl) {
            setErrorMsg("Please upload an image file or enter an image URL.");
            return;
        }

        try {
            setSaving(true);
            const formData = new FormData();
            formData.append("slot", activeSlot);
            formData.append("title", title);
            formData.append("sponsor", sponsor);

            if (imageFile) {
                formData.append("image", imageFile);
            } else {
                formData.append("imageUrl", imageUrl);
            }

            const res = await api.post("/ads/slot", formData, {
                headers: { "Content-Type": "multipart/form-data" }
            });

            setSuccessMsg(res.data?.message || `Slot ${activeSlot} updated successfully!`);
            setImageFile(null);
            fetchAds();
        } catch (err) {
            setErrorMsg(err.response?.data?.message || "Failed to save advertisement.");
        } finally {
            setSaving(false);
        }
    };

    const handleToggle = async (adId) => {
        try {
            await api.patch(`/ads/${adId}/toggle`);
            fetchAds();
        } catch (err) {
            alert("Failed to toggle status");
        }
    };

    const handleDelete = async (adId, slotNum) => {
        if (!window.confirm(`Are you sure you want to remove the advertisement from Slot ${slotNum}?`)) {
            return;
        }
        try {
            await api.delete(`/ads/${adId}`);
            fetchAds();
        } catch (err) {
            alert("Failed to delete ad");
        }
    };

    if (loading && ads.length === 0) return <Loader />;

    return (
        <div className="min-h-screen bg-gray-100 p-4 sm:p-6 lg:p-8 space-y-6">
            {/* Header */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-200 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                    <div className="flex items-center gap-2">
                        <Tv className="text-emerald-600" size={26} />
                        <h1 className="text-2xl font-bold text-gray-900">
                            Large Screen TV Display & Advertisement Slots
                        </h1>
                    </div>
                    <p className="text-sm text-gray-500 mt-1">
                        Manage the 3 portrait advertisement and notice slots displayed live on the mosque wall TV screen.
                    </p>
                </div>

                <a
                    href={
                        process.env.NODE_ENV === "production"
                            ? "https://zkjm.lk/tv"
                            : "http://localhost:5173/tv"
                    }
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold px-4 py-2.5 rounded-xl shadow transition self-start md:self-auto cursor-pointer"
                >
                    <ExternalLink size={16} /> Open TV Screen (Live)
                </a>
            </div>

            {/* 3 Slots Overview Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[1, 2, 3].map((slotNum) => {
                    const slotAd = getSlotAd(slotNum);
                    const isSelected = activeSlot === slotNum;

                    return (
                        <div
                            key={slotNum}
                            onClick={() => selectSlot(slotNum)}
                            className={`bg-white rounded-2xl border-2 p-5 shadow-sm transition duration-200 cursor-pointer flex flex-col justify-between ${
                                isSelected
                                    ? "border-emerald-500 ring-4 ring-emerald-50"
                                    : "border-gray-200 hover:border-emerald-300"
                            }`}
                        >
                            <div className="flex items-center justify-between mb-3">
                                <span className="font-bold text-sm text-gray-800 flex items-center gap-1.5">
                                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
                                    Slot {slotNum} (Portrait)
                                </span>
                                {slotAd ? (
                                    <span
                                        className={`text-[11px] font-bold px-2 py-0.5 rounded-full uppercase ${
                                            slotAd.active
                                                ? "bg-green-100 text-green-700"
                                                : "bg-gray-100 text-gray-600"
                                        }`}
                                    >
                                        {slotAd.active ? "Active" : "Disabled"}
                                    </span>
                                ) : (
                                    <span className="text-[11px] font-semibold bg-amber-50 text-amber-700 px-2 py-0.5 rounded-full">
                                        Default Notice
                                    </span>
                                )}
                            </div>

                            {/* Image Preview Box (9:16 Aspect) */}
                            <div className="w-full h-56 bg-gray-50 rounded-xl border border-dashed border-gray-300 overflow-hidden flex items-center justify-center relative mb-3">
                                {slotAd?.imageUrl ? (
                                    <img
                                        src={slotAd.imageUrl}
                                        alt={slotAd.title}
                                        className="w-full h-full object-cover object-center"
                                    />
                                ) : (
                                    <div className="text-center p-4">
                                        <Upload className="mx-auto text-gray-400 mb-1" size={24} />
                                        <p className="text-xs text-gray-500 font-medium">
                                            No custom flyer uploaded
                                        </p>
                                        <p className="text-[10px] text-gray-400">
                                            Default mosque notice is showing
                                        </p>
                                    </div>
                                )}
                            </div>

                            {/* Details & Actions */}
                            <div className="space-y-1">
                                <h3 className="font-bold text-sm text-gray-900 truncate">
                                    {slotAd?.title || `Slot ${slotNum} Available`}
                                </h3>
                                <p className="text-xs text-gray-500 truncate">
                                    Sponsor: {slotAd?.sponsor || "Zaviyathul Khairiya Jumua'h Masjid"}
                                </p>
                            </div>

                            <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between text-xs font-semibold">
                                <span className={isSelected ? "text-emerald-700 font-bold" : "text-gray-500"}>
                                    {isSelected ? "● Editing This Slot" : "Click to Edit"}
                                </span>

                                {slotAd && (
                                    <div className="flex items-center gap-1">
                                        <button
                                            type="button"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                handleToggle(slotAd._id);
                                            }}
                                            title={slotAd.active ? "Deactivate" : "Activate"}
                                            className="p-1 text-gray-600 hover:text-emerald-600"
                                        >
                                            <Power size={14} />
                                        </button>
                                        <button
                                            type="button"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                handleDelete(slotAd._id, slotNum);
                                            }}
                                            title="Remove Ad"
                                            className="p-1 text-red-500 hover:text-red-700"
                                        >
                                            <Trash2 size={14} />
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Edit / Upload Panel for Selected Slot */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-200">
                <div className="flex items-center justify-between mb-4 pb-3 border-b">
                    <div>
                        <h2 className="text-lg font-bold text-gray-900">
                            Configure Slot {activeSlot} Advertisement
                        </h2>
                        <p className="text-xs text-gray-500">
                            Upload a portrait flyer (recommended aspect ratio: 9:16 or standard vertical poster 1080x1920)
                        </p>
                    </div>
                    <span className="text-xs font-bold bg-emerald-50 text-emerald-700 px-3 py-1 rounded-full border border-emerald-200">
                        Selected: Slot {activeSlot}
                    </span>
                </div>

                {errorMsg && (
                    <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-xs font-medium flex items-center gap-2">
                        <AlertCircle size={16} /> {errorMsg}
                    </div>
                )}
                {successMsg && (
                    <div className="mb-4 p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-lg text-xs font-medium flex items-center gap-2">
                        <CheckCircle size={16} /> {successMsg}
                    </div>
                )}

                <form onSubmit={handleSave} className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Left: Input fields */}
                    <div className="lg:col-span-2 space-y-4">
                        <div>
                            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wide mb-1">
                                Advertisement / Notice Title
                            </label>
                            <input
                                type="text"
                                placeholder="e.g. Halal Food Festival / Islamic Bookstore"
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                className="w-full p-2.5 border rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                                required
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wide mb-1">
                                Sponsor / Business Name (Optional)
                            </label>
                            <input
                                type="text"
                                placeholder="e.g. Al-Madina Traders Mattakkuliya"
                                value={sponsor}
                                onChange={(e) => setSponsor(e.target.value)}
                                className="w-full p-2.5 border rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wide mb-1">
                                Upload Portrait Flyer Image (From Device)
                            </label>
                            <input
                                type="file"
                                accept="image/png, image/jpeg, image/webp"
                                onChange={handleFileChange}
                                className="w-full p-2 border rounded-lg text-sm file:mr-3 file:py-1.5 file:px-3 file:rounded-md file:border-0 file:text-xs file:font-semibold file:bg-emerald-50 file:text-emerald-700 hover:file:bg-emerald-100"
                            />
                            <p className="text-[11px] text-gray-500 mt-1">
                                Supports PNG, JPG, or WebP. Portrait orientation displays best on the TV side panel.
                            </p>
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wide mb-1">
                                Or Provide Direct Image URL
                            </label>
                            <input
                                type="url"
                                placeholder="https://example.com/poster.jpg"
                                value={imageUrl}
                                onChange={(e) => {
                                    setImageUrl(e.target.value);
                                    if (!imageFile) setPreviewUrl(e.target.value);
                                }}
                                className="w-full p-2.5 border rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                            />
                        </div>

                        <div className="pt-2">
                            <button
                                type="submit"
                                disabled={saving}
                                className={`px-6 py-2.5 rounded-lg text-white font-semibold text-sm transition shadow ${
                                    saving
                                        ? "bg-gray-400 cursor-not-allowed"
                                        : "bg-emerald-600 hover:bg-emerald-700 cursor-pointer"
                                }`}
                            >
                                {saving ? "Saving & Uploading..." : `Save Advertisement to Slot ${activeSlot}`}
                            </button>
                        </div>
                    </div>

                    {/* Right: Live Preview Box */}
                    <div className="bg-gray-50 p-4 rounded-xl border flex flex-col items-center justify-center">
                        <div className="text-xs font-bold text-gray-600 mb-2 uppercase tracking-wider">
                            Live Flyer Preview
                        </div>
                        <div className="w-48 h-72 bg-white rounded-lg border-2 border-gray-300 overflow-hidden shadow-inner flex items-center justify-center relative">
                            {previewUrl ? (
                                <img
                                    src={previewUrl}
                                    alt="Preview"
                                    className="w-full h-full object-cover object-center"
                                />
                            ) : (
                                <span className="text-xs text-gray-400 italic">No image selected</span>
                            )}
                        </div>
                        <p className="text-[11px] text-gray-500 mt-2 text-center">
                            This preview shows how your flyer appears on TV Slot {activeSlot}
                        </p>
                    </div>
                </form>
            </div>
        </div>
    );
}

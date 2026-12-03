import React, { useState, useEffect } from "react";
import API from "../services/api";
import {
    X, Plus, Bell, FileText, Trash2, Edit3,
    Image as ImageIcon, Loader2, AlertCircle, CheckCircle2
} from "lucide-react";

export default function AdminPost() {
    // ================= STATES =================
    // Shared States
    const [posts, setPosts] = useState([]);
    const [editingId, setEditingId] = useState(null);
    const [loading, setLoading] = useState(false); // General loading for fetching
    const [isSubmitting, setIsSubmitting] = useState(false); // Loading for POST/PUT

    // Post Specific States
    const [title, setTitle] = useState("");
    const [content, setContent] = useState("");
    const [images, setImages] = useState([]);
    const [preview, setPreview] = useState([]);

    // Notice Specific States
    const [noticeTitle, setNoticeTitle] = useState("");
    const [noticeContent, setNoticeContent] = useState("");

    // ================= FETCH DATA =================
    const fetchPosts = async () => {
        setLoading(true);
        try {
            const res = await API.get("/posts/public");
            setPosts(res.data);
        } catch (err) {
            console.error("Fetch Error:", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPosts();
    }, []);

    // ================= MASTER RESET =================
    // This stops the "Duplication" bug by clearing EVERYTHING
    const resetAll = () => {
        setEditingId(null);
        setTitle("");
        setContent("");
        setImages([]);
        setPreview([]);
        setNoticeTitle("");
        setNoticeContent("");
        // Revoke object URLs to avoid memory leaks
        preview.forEach(url => URL.revokeObjectURL(url));
    };

    // ================= HANDLERS =================
    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure you want to delete this item?")) return;
        try {
            await API.delete(`/posts/${id}`);
            fetchPosts();
        } catch (err) {
            console.error(err);
        }
    };

    const handleEdit = (post) => {
        resetAll(); // Clear previous state first
        setEditingId(post._id);

        if (post.type === "notice") {
            setNoticeTitle(post.title);
            setNoticeContent(post.content);
        } else {
            setTitle(post.title);
            setContent(post.content);
            // If post has existing images from DB, you'd handle them here:
            if (post.images) setPreview(post.images);
        }
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handlePostSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            const formData = new FormData();
            formData.append("title", title);
            formData.append("content", content);
            formData.append("type", "post");
            images.forEach((file) => formData.append("images", file));

            if (editingId) {
                await API.put(`/posts/${editingId}`, formData);
            } else {
                await API.post("/posts", formData);
            }
            resetAll();
            fetchPosts();
        } catch (err) {
            console.error(err);
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleNoticeSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            const data = { title: noticeTitle, content: noticeContent, type: "notice" };
            if (editingId) {
                await API.put(`/posts/${editingId}`, data);
            } else {
                await API.post("/posts", data);
            }
            resetAll();
            fetchPosts();
        } catch (err) {
            console.error(err);
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleImageChange = (e) => {
        const files = Array.from(e.target.files);
        setImages((prev) => [...prev, ...files]);
        const newPreviews = files.map((file) => URL.createObjectURL(file));
        setPreview((prev) => [...prev, ...newPreviews]);
    };

    const removeImage = (index) => {
        setImages(images.filter((_, i) => i !== index));
        setPreview(preview.filter((_, i) => i !== index));
    };

    return (
        <div className="min-h-screen bg-slate-50 p-4 md:p-10">
            <div className="max-w-6xl mx-auto">

                {/* HEADER */}
                <header className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
                    <div>
                        <h1 className="text-3xl font-bold text-slate-800">Management Portal</h1>
                        <p className="text-slate-500 text-sm">Create and edit public posts or urgent notices.</p>
                    </div>
                    {editingId && (
                        <button
                            onClick={resetAll}
                            className="flex items-center gap-2 bg-red-100 text-red-600 px-4 py-2 rounded-lg font-medium hover:bg-red-200 transition"
                        >
                            <X size={18} /> Cancel Editing
                        </button>
                    )}
                </header>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">

                    {/* FORMS COLUMN */}
                    <div className="lg:col-span-5 space-y-6">

                        {/* POST FORM */}
                        <div className={`bg-white rounded-2xl shadow-sm border p-6 transition-all ${editingId && noticeTitle ? 'opacity-50 pointer-events-none' : 'opacity-100'}`}>
                            <div className="flex items-center gap-2 mb-6 text-emerald-600">
                                <FileText size={22} />
                                <h2 className="text-xl font-bold">{editingId ? "Update Post" : "New Post"}</h2>
                            </div>

                            <form onSubmit={handlePostSubmit} className="space-y-4">
                                <input
                                    value={title}
                                    onChange={(e) => setTitle(e.target.value)}
                                    placeholder="Post Heading"
                                    disabled={isSubmitting}
                                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none disabled:bg-slate-50"
                                    required
                                />
                                <textarea
                                    value={content}
                                    onChange={(e) => setContent(e.target.value)}
                                    placeholder="Write content here..."
                                    rows={4}
                                    disabled={isSubmitting}
                                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none disabled:bg-slate-50"
                                    required
                                />

                                {/* IMAGE UPLOAD AREA */}
                                <div className="relative group border-2 border-dashed border-slate-200 rounded-xl p-6 hover:border-emerald-500 transition-colors text-center">
                                    <input
                                        type="file"
                                        multiple
                                        onChange={handleImageChange}
                                        className="absolute inset-0 opacity-0 cursor-pointer"
                                        disabled={isSubmitting}
                                    />
                                    <ImageIcon className="mx-auto text-slate-400 mb-2" size={28} />
                                    <p className="text-sm text-slate-500">Tap to upload images </p>
                                </div>

                                {/* PREVIEW GRID */}
                                {preview.length > 0 && (
                                    <div className="grid grid-cols-3 gap-2 mt-4">
                                        {preview.map((src, i) => (
                                            <div key={i} className="relative aspect-square rounded-lg overflow-hidden border">
                                                <img src={src} className="w-full h-full object-cover" alt="" />
                                                <button
                                                    type="button"
                                                    onClick={() => removeImage(i)}
                                                    className="absolute top-1 right-1 bg-white/90 text-red-500 p-1 rounded-full shadow-md"
                                                >
                                                    <X size={12} />
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                )}

                                <button
                                    type="submit"
                                    disabled={isSubmitting || (editingId && noticeTitle)}
                                    className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 rounded-xl transition-all flex items-center justify-center gap-2 disabled:opacity-50 shadow-lg shadow-emerald-100"
                                >
                                    {isSubmitting ? <Loader2 className="animate-spin" /> : editingId ? <CheckCircle2 size={18}/> : <Plus size={18} />}
                                    {isSubmitting ? "Processing..." : editingId ? "Save Changes" : "Post to Feed"}
                                </button>
                            </form>
                        </div>

                        {/* NOTICE FORM */}
                        <div className={`bg-white rounded-2xl shadow-sm border p-6 transition-all ${editingId && title ? 'opacity-50 pointer-events-none' : 'opacity-100'}`}>
                            <div className="flex items-center gap-2 mb-6 text-blue-600">
                                <Bell size={22} />
                                <h2 className="text-xl font-bold">{editingId ? "Edit Notice" : "Quick Notice"}</h2>
                            </div>

                            <form onSubmit={handleNoticeSubmit} className="space-y-4">
                                <input
                                    value={noticeTitle}
                                    onChange={(e) => setNoticeTitle(e.target.value)}
                                    placeholder="Notice Header (e.g. Holiday Alert)"
                                    disabled={isSubmitting}
                                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none disabled:bg-slate-50"
                                    required
                                />
                                <textarea
                                    value={noticeContent}
                                    onChange={(e) => setNoticeContent(e.target.value)}
                                    placeholder="Notice details..."
                                    disabled={isSubmitting}
                                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none disabled:bg-slate-50"
                                    required
                                />
                                <button
                                    type="submit"
                                    disabled={isSubmitting || (editingId && title)}
                                    className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-xl transition-all flex items-center justify-center gap-2 disabled:opacity-50 shadow-lg shadow-blue-100"
                                >
                                    {isSubmitting ? <Loader2 className="animate-spin" /> : editingId ? "Update Notice" : "Post Notice"}
                                </button>
                            </form>
                        </div>
                    </div>

                    {/* LIST COLUMN */}
                    <div className="lg:col-span-7">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-xl font-bold text-slate-800">All Content</h3>
                            {loading && <Loader2 className="animate-spin text-slate-400" size={20} />}
                        </div>

                        <div className="space-y-4">
                            {posts.length === 0 && !loading && (
                                <div className="bg-white rounded-2xl p-12 text-center border border-dashed border-slate-300">
                                    <AlertCircle className="mx-auto text-slate-300 mb-2" size={40} />
                                    <p className="text-slate-400">No content available to display.</p>
                                </div>
                            )}

                            {posts.map((post) => (
                                <div key={post._id} className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow group">
                                    <div className="flex justify-between items-start">
                                        <div>
                                            <span className={`inline-block px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider mb-2 ${
                                                post.type === 'notice' ? 'bg-blue-50 text-blue-600' : 'bg-emerald-50 text-emerald-600'
                                            }`}>
                                                {post.type}
                                            </span>
                                            <h4 className="text-lg font-bold text-slate-900 group-hover:text-emerald-700 transition-colors">{post.title}</h4>
                                        </div>
                                        <div className="flex gap-1">
                                            <button
                                                onClick={() => handleEdit(post)}
                                                className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition"
                                                title="Edit"
                                            >
                                                <Edit3 size={18} />
                                            </button>
                                            <button
                                                onClick={() => handleDelete(post._id)}
                                                className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
                                                title="Delete"
                                            >
                                                <Trash2 size={18} />
                                            </button>
                                        </div>
                                    </div>

                                    <p className="text-slate-600 text-sm mt-2 line-clamp-3 whitespace-pre-wrap leading-relaxed">
                                        {post.content}
                                    </p>

                                    {post.images?.length > 0 && (
                                        <div className="flex gap-2 mt-4 overflow-x-auto pb-1 scrollbar-hide">
                                            {post.images.map((img, idx) => (
                                                <img key={idx} src={img} className="h-16 w-20 object-cover rounded-lg border flex-shrink-0 shadow-sm" alt="" />
                                            ))}
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
}
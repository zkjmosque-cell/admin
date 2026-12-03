import { useState, useContext } from "react";
import { NavLink, useNavigate, Link } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import NashaQRManagement from "../pages/NashaQRManagement";

export default function Navbar() {
    const [open, setOpen] = useState(false);

    const navigate = useNavigate();

    const { user, logout } =
        useContext(AuthContext);

    // =====================================================
    // NAVIGATION LINKS
    // =====================================================

    const navLinks = [
        // =================================================
        // DASHBOARD
        // =================================================

        {
            name: "Dashboard",
            path: "/stats",
            roles: ["ultrasuperadmin", "superadmin"],
        },

        // =================================================
        // REPORTS
        // =================================================

        {
            name: "QR Reports",
            path: "/reports",
            roles: ["ultrasuperadmin", "superadmin"],
        },

        // =================================================
        // FAMILY
        // =================================================

        {
            name: "Add Family",
            path: "/add-family",
            roles: ["ultrasuperadmin", "superadmin", "admin", "cashier"],
        },

        {
            name: "View Family",
            path: "/view-family",
            roles: ["ultrasuperadmin", "superadmin"],
        },

        {
            name: "Filter",
            path: "/family-filter",
            roles: ["ultrasuperadmin", "superadmin"],
        },

        // =================================================
        // PAYMENTS
        // =================================================

        {
            name: "Payments",
            path: "/payments",
            roles: ["ultrasuperadmin", "superadmin", "admin", "cashier"],
        },

        {
            name: "Report",
            path: "/monthly-report",
            roles: ["ultrasuperadmin", "superadmin", "admin", "cashier"],
        },

        {
            name: "Accounts",
            path: "/accounts",
            roles: ["ultrasuperadmin", "superadmin"],
        },

        // =================================================
        // ADMIN
        // =================================================

        {
            name: "Admin+",
            path: "/create-admin",
            roles: ["ultrasuperadmin", "superadmin"],
        },

        // =================================================
        // POSTS
        // =================================================

        {
            name: "Posts",
            path: "/admin-post",
            roles: ["ultrasuperadmin", "superadmin", "admin"],
        },

        {
            name: "TV Ads",
            path: "/tv-ads",
            roles: ["ultrasuperadmin", "superadmin", "admin"],
        },

        {
            name: "Profile",
            path: "/profile",
            roles: ["ultrasuperadmin", "superadmin", "admin", "cashier"],
        },

        // =================================================


        // =================================================
        // NASHA RECEIPTS
        // =================================================


        // {
        //     name: "Receipt List",
        //     path: "/nasha-receipts",
        //     roles: ["superadmin", "admin"],
        // },
        //
        // {
        //     name: "QR Print",
        //     path: "/nasha-qr",
        //     roles: ["superadmin", "admin"],
        // },
        //
        // {
        //     name: "Nasha Scanner",
        //     path: "/nasha-scanner",
        //     roles: ["superadmin", "admin"],
        // },

    ];

    // =====================================================
    // FILTER LINKS BASED ON USER ROLE
    // =====================================================

    const filteredLinks =
        navLinks.filter((link) =>
            user?.role === "ultrasuperadmin" || link.roles.includes(user?.role)
        );

    // =====================================================
    // LOGOUT
    // =====================================================

    const handleLogout = () => {
        logout();

        setOpen(false);

        navigate("/login");
    };

    // =====================================================
    // RENDER
    // =====================================================

    return (
        <header className="sticky top-0 z-50 border-b bg-white shadow-sm">

            <div className="mx-auto max-w-7xl px-4">

                <div className="flex h-12 items-center justify-between">

                    {/* ================================================= */}
                    {/* LOGO */}
                    {/* ================================================= */}

                    <Link
                        to="/dashboard"
                        className="flex shrink-0 flex-col items-start leading-none transition hover:opacity-80"
                    >
                        <span className="text-sm font-black uppercase tracking-tighter text-green-700">
                            🕌 Zaviyathul Khairiya Jumua'h Masjid
                        </span>

                        <span className="mt-0.5 text-[9px] font-bold uppercase tracking-widest text-gray-400">
                            Mattakkuliya, Colombo 15
                        </span>
                    </Link>

                    {/* ================================================= */}
                    {/* DESKTOP NAVIGATION */}
                    {/* ================================================= */}

                    <nav className="hidden items-center gap-1 text-[11px] font-bold lg:flex">

                        {filteredLinks.map(
                            (link) => (
                                <NavLink
                                    key={link.path}
                                    to={link.path}
                                    className={({ isActive }) =>
                                        `whitespace-nowrap px-1.5 py-1 uppercase tracking-tight transition duration-200 ${
                                            isActive
                                                ? "border-b border-green-600 text-green-600"
                                                : "text-gray-500 hover:text-green-600"
                                        }`
                                    }
                                >
                                    {link.name}
                                </NavLink>
                            )
                        )}

                        {/* Divider */}

                        <div className="mx-1 h-3 w-[1px] bg-gray-200" />

                        {/* Logout */}

                        <button
                            type="button"
                            onClick={handleLogout}
                            className="px-1.5 uppercase tracking-tighter text-red-500 transition hover:text-red-700"
                        >
                            Logout
                        </button>

                    </nav>

                    {/* ================================================= */}
                    {/* MOBILE MENU BUTTON */}
                    {/* ================================================= */}

                    <button
                        type="button"
                        aria-label="Toggle navigation menu"
                        aria-expanded={open}
                        className="text-xl text-gray-600 transition hover:text-green-600 lg:hidden"
                        onClick={() =>
                            setOpen((prev) => !prev)
                        }
                    >
                        {open ? "✕" : "☰"}
                    </button>

                </div>
            </div>

            {/* ========================================================= */}
            {/* MOBILE MENU */}
            {/* ========================================================= */}

            {open && (
                <div className="space-y-1 border-t bg-white px-5 py-3 shadow-lg lg:hidden">

                    {filteredLinks.map(
                        (link) => (
                            <NavLink
                                key={link.path}
                                to={link.path}
                                onClick={() =>
                                    setOpen(false)
                                }
                                className={({ isActive }) =>
                                    `block py-1.5 text-[12px] font-bold uppercase tracking-wide transition ${
                                        isActive
                                            ? "text-green-600"
                                            : "text-gray-600 hover:text-green-600"
                                    }`
                                }
                            >
                                {link.name}
                            </NavLink>
                        )
                    )}

                    {/* ================================================= */}
                    {/* MOBILE LOGOUT */}
                    {/* ================================================= */}

                    <div className="mt-2 border-t border-gray-100 pt-2">

                        <button
                            type="button"
                            onClick={handleLogout}
                            className="block w-full py-1.5 text-left text-[12px] font-bold uppercase text-red-500 hover:text-red-700"
                        >
                            Logout
                        </button>

                    </div>
                </div>
            )}
        </header>
    );
}
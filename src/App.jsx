import {
    BrowserRouter,
    Routes,
    Route,
    useLocation,
} from "react-router-dom";

import { useContext } from "react";

// =====================================================
// NASHA PAGES
// =====================================================

import NashaTickets from "./pages/NashaTickets";
import NashaReport from "./pages/NashaReport";
import NashaScanner from "./pages/NashaScanner";
import NashaQRManagement from "./pages/NashaQRManagement";
import NashaReceiptManagement
    from "./pages/NashaReceiptManagement";
import NashaQRScannerPage from "./pages/NashaQRScannerPage";




import NashaReceiptPrint
    from "./components/NashaReceiptPrint";
// =====================================================
// OTHER PAGES
// =====================================================

import AddFamily from "./pages/AddFamily";
import Payments from "./pages/Payments";
import ViewFamily from "./pages/ViewFamily";
import MonthlyReport from "./pages/MonthlyReport";
import ViewSingleFamily from "./pages/ViewSingleFamily";

import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import CreateAdmin from "./pages/CreateAdmin";
import Profile from "./pages/Profile";
import FamilyFilter from "./pages/FamilyFilter";
import Stats from "./pages/Stats";
import Accounts from "./pages/Accounts";
import OtherPaymentsReport from "./pages/OtherPaymentsReport";
import AdminPost from "./pages/AdminPost";
import Reports from "./pages/Reports";
import TVAdsManagement from "./pages/TVAdsManagement";

// =====================================================
// COMPONENTS
// =====================================================

import ProtectedRoute from "./components/ProtectedRoute";
import Footer from "./components/Footer";
import Navbar from "./components/Navbar";
import ScrollToTop from "./components/ScrollToTop";
import ScrollToTopButton from "./components/ScrollToTopButton";
import ActivityLog from "./components/ActivityLog";

// =====================================================
// CONTEXT
// =====================================================

import { AuthContext } from "./context/AuthContext";

// =====================================================
// TOAST
// =====================================================

import { Toaster } from "react-hot-toast";

// =====================================================
// APP CONTENT
// =====================================================

function AppContent() {

    const { user } = useContext(AuthContext);

    const location = useLocation();

    // =================================================
    // HIDE LAYOUT
    // =================================================

    const hideLayout =
        location.pathname === "/" ||
        location.pathname === "/login";

    return (

        <div className="min-h-screen flex flex-col">

            {/* ================================================= */}
            {/* TOASTER */}
            {/* ================================================= */}

            <Toaster
                position="top-right"
                toastOptions={{
                    duration: 3000,
                }}
            />

            {/* ================================================= */}
            {/* NAVBAR */}
            {/* ================================================= */}

            {user &&
                !hideLayout &&
                <Navbar />
            }

            {/* ================================================= */}
            {/* MAIN CONTENT */}
            {/* ================================================= */}

            <div className="flex-grow">

                {/* Scroll to top on route change */}

                <ScrollToTop />

                {/* ================================================= */}
                {/* ROUTES */}
                {/* ================================================= */}

                <Routes>

                    {/* ================================================= */}
                    {/* AUTHENTICATION */}
                    {/* ================================================= */}

                    <Route
                        path="/"
                        element={<Login />}
                    />

                    <Route
                        path="/login"
                        element={<Login />}
                    />

                    {/* ================================================= */}
                    {/* DASHBOARD */}
                    {/* ================================================= */}

                    <Route
                        path="/dashboard"
                        element={
                            <ProtectedRoute
                                roles={[
                                    "ultrasuperadmin",
                                    "superadmin",
                                    "admin",
                                    "cashier",
                                ]}
                            >
                                <Dashboard />
                            </ProtectedRoute>
                        }
                    />

                    <Route
                        path="/nasha-receipts"
                        element={<NashaReceiptManagement />}
                    />

                    <Route
                        path="/nasha-receipts/:id/print"
                        element={<NashaReceiptPrint />}
                    />

                    <Route
                        path="/stats"
                        element={
                            <ProtectedRoute
                                roles={[
                                    "superadmin",
                                ]}
                            >
                                <Stats />
                            </ProtectedRoute>
                        }
                    />

                    {/* ================================================= */}
                    {/* QR REPORTS */}
                    {/* ================================================= */}

                    <Route
                        path="/reports"
                        element={
                            <ProtectedRoute
                                roles={[
                                    "superadmin",
                                ]}
                            >
                                <Reports />
                            </ProtectedRoute>
                        }
                    />

                    <Route
                        path="/nasha-qr"
                        element={<NashaQRManagement />}
                    />

                    <Route
                        path="/nasha-scanner"
                        element={<NashaQRScannerPage />}
                    />


                    {/* ================================================= */}
                    {/* FAMILY MANAGEMENT */}
                    {/* ================================================= */}

                    <Route
                        path="/add-family"
                        element={
                            <ProtectedRoute
                                roles={[
                                    "ultrasuperadmin",
                                    "superadmin",
                                    "admin",
                                    "cashier",
                                ]}
                            >
                                <AddFamily />
                            </ProtectedRoute>
                        }
                    />

                    <Route
                        path="/view-family"
                        element={
                            <ProtectedRoute
                                roles={[
                                    "superadmin",
                                ]}
                            >
                                <ViewFamily />
                            </ProtectedRoute>
                        }
                    />

                    <Route
                        path="/view-family/:familyId"
                        element={
                            <ProtectedRoute
                                roles={[
                                    "superadmin",
                                ]}
                            >
                                <ViewSingleFamily />
                            </ProtectedRoute>
                        }
                    />

                    <Route
                        path="/family-filter"
                        element={
                            <ProtectedRoute
                                roles={[
                                    "superadmin",
                                ]}
                            >
                                <FamilyFilter />
                            </ProtectedRoute>
                        }
                    />

                    {/* ================================================= */}
                    {/* PAYMENTS */}
                    {/* ================================================= */}

                    <Route
                        path="/payments"
                        element={
                            <ProtectedRoute
                                roles={[
                                    "ultrasuperadmin",
                                    "superadmin",
                                    "admin",
                                    "cashier",
                                ]}
                            >
                                <Payments />
                            </ProtectedRoute>
                        }
                    />

                    <Route
                        path="/monthly-report"
                        element={
                            <ProtectedRoute
                                roles={[
                                    "ultrasuperadmin",
                                    "superadmin",
                                    "admin",
                                    "cashier",
                                ]}
                            >
                                <MonthlyReport />
                            </ProtectedRoute>
                        }
                    />

                    <Route
                        path="/other-payments"
                        element={
                            <ProtectedRoute
                                roles={[
                                    "superadmin",
                                ]}
                            >
                                <OtherPaymentsReport />
                            </ProtectedRoute>
                        }
                    />

                    {/* ================================================= */}
                    {/* ACCOUNTS */}
                    {/* ================================================= */}

                    <Route
                        path="/accounts"
                        element={
                            <ProtectedRoute
                                roles={[
                                    "superadmin",
                                ]}
                            >
                                <Accounts />
                            </ProtectedRoute>
                        }
                    />

                    {/* ================================================= */}
                    {/* ADMIN MANAGEMENT */}
                    {/* ================================================= */}

                    <Route
                        path="/create-admin"
                        element={
                            <ProtectedRoute
                                roles={[
                                    "ultrasuperadmin",
                                    "superadmin",
                                ]}
                            >
                                <CreateAdmin />
                            </ProtectedRoute>
                        }
                    />

                    <Route
                        path="/profile"
                        element={
                            <ProtectedRoute
                                roles={[
                                    "ultrasuperadmin",
                                    "superadmin",
                                    "admin",
                                    "cashier",
                                ]}
                            >
                                <Profile />
                            </ProtectedRoute>
                        }
                    />

                    {/* ================================================= */}
                    {/* POSTS */}
                    {/* ================================================= */}

                    <Route
                        path="/admin-post"
                        element={
                            <ProtectedRoute
                                roles={[
                                    "superadmin",
                                ]}
                            >
                                <AdminPost />
                            </ProtectedRoute>
                        }
                    />

                    <Route
                        path="/tv-ads"
                        element={
                            <ProtectedRoute
                                roles={[
                                    "superadmin",
                                    "admin",
                                ]}
                            >
                                <TVAdsManagement />
                            </ProtectedRoute>
                        }
                    />

                    {/* ================================================= */}
                    {/* ACTIVITY LOG */}
                    {/* ================================================= */}

                    <Route
                        path="/logs"
                        element={
                            <ProtectedRoute
                                roles={[
                                    "ultrasuperadmin",
                                    "superadmin",
                                    "admin",
                                    "cashier",
                                ]}
                            >
                                <ActivityLog />
                            </ProtectedRoute>
                        }
                    />

                    {/* ================================================= */}
                    {/* NASHA TICKET MANAGEMENT */}
                    {/* ================================================= */}

                    <Route
                        path="/nasha"
                        element={
                            <ProtectedRoute
                                roles={[
                                    "ultrasuperadmin",
                                    "superadmin",
                                    "admin",
                                    "cashier",
                                ]}
                            >
                                <NashaTickets />
                            </ProtectedRoute>
                        }
                    />

                    {/* ================================================= */}
                    {/* NASHA REPORT */}
                    {/* ================================================= */}

                    <Route
                        path="/nasha-report"
                        element={
                            <ProtectedRoute
                                roles={[
                                    "ultrasuperadmin",
                                    "superadmin",
                                    "admin",
                                    "cashier",
                                ]}
                            >
                                <NashaReport />
                            </ProtectedRoute>
                        }
                    />

                    {/* ================================================= */}
                    {/* NASHA QR SCANNER */}
                    {/* ================================================= */}

                    <Route
                        path="/nasha-scanner"
                        element={
                            <ProtectedRoute
                                roles={[
                                    "ultrasuperadmin",
                                    "superadmin",
                                    "admin",
                                    "cashier",
                                ]}
                            >
                                <NashaScanner />
                            </ProtectedRoute>
                        }
                    />

                </Routes>

                {/* ================================================= */}
                {/* SCROLL TO TOP BUTTON */}
                {/* ================================================= */}

                <ScrollToTopButton />

            </div>

            {/* ================================================= */}
            {/* FOOTER */}
            {/* ================================================= */}

            {user &&
                !hideLayout &&
                <Footer />
            }

        </div>
    );
}

// =====================================================
// APP
// =====================================================

function App() {

    return (

        <BrowserRouter>

            <AppContent />

        </BrowserRouter>
    );
}

// =====================================================
// EXPORT
// =====================================================

export default App;
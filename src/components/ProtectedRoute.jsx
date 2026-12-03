import { useContext } from "react";
import { Navigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";

export default function ProtectedRoute({ children, roles }) {
    const { user } = useContext(AuthContext);

    if (!user) return <Navigate to="/" />;

    // Ultra Super Admin has unrestricted access to all protected routes
    if (user.role === "ultrasuperadmin") return children;

    if (!roles.includes(user.role))
        return <Navigate to="/dashboard" />;

    return children;
}

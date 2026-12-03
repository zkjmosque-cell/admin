import { createContext, useState, useEffect } from "react";
import api, { setAccessToken } from "../services/api";
import Loader from "../components/Loader";

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    useEffect(() => {
        const token = localStorage.getItem("accessToken");

        if (token) {
            setAccessToken(token);

            api.post("/auth/refresh")
                .then(res => {
                    setAccessToken(res.data.accessToken);
                    setUser({
                        name: res.data.name,
                        email: res.data.email,
                        role: res.data.role
                    });
                })
                .catch(() => {
                    logout();
                });
        }
    }, []);

    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {

        const restoreSession = async () => {
            try {
                const { data } = await api.post("/auth/refresh");

                setAccessToken(data.accessToken);

                setUser({
                    name: data.name,
                    email: data.email,
                    role: data.role
                });

            } catch {
                setUser(null);
            } finally {
                setLoading(false);
            }
        };

        restoreSession();

    }, []);

    const login = async (email, password) => {
        try {
            const { data } = await api.post("/auth/login", {
                email,
                password
            });

            return data;

        } catch (error) {
            setUser(null);
            setAccessToken(null);
            localStorage.removeItem("accessToken");
            throw error;
        }
    };

    const verifyOTP = async (email, otp) => {
        try {
            const { data } = await api.post("/auth/verify-login-otp", {
                email,
                otp
            });

            setAccessToken(data.accessToken);
            localStorage.setItem("accessToken", data.accessToken);

            setUser({
                name: data.name,
                email: data.email,
                role: data.role
            });

            return data;

        } catch (error) {
            setUser(null);
            setAccessToken(null);
            localStorage.removeItem("accessToken");
            throw error;
        }
    };

    const setupPhone = async (email, password, phone) => {
        const { data } = await api.post("/auth/setup-phone", {
            email,
            password,
            phone
        });
        return data;
    };

    const resendOTP = async (email) => {
        const { data } = await api.post("/auth/resend-login-otp", {
            email
        });
        return data;
    };

    const forgotPasswordOTP = async (identifier) => {
        const { data } = await api.post("/auth/forgot-password", {
            email: identifier
        });
        return data;
    };

    const resetPasswordOTP = async (email, otp, newPassword) => {
        const { data } = await api.post("/auth/reset-password-otp", {
            email,
            otp,
            newPassword
        });
        return data;
    };

    const changePassword = async (currentPassword, newPassword) => {
        const { data } = await api.put("/auth/change-password", {
            currentPassword,
            newPassword
        });
        return data;
    };

    const getProfile = async () => {
        const { data } = await api.get("/auth/me");
        return data;
    };

    const logout = async () => {
        try {
            await api.post("/auth/logout");
        } catch {}

        setUser(null);
        setAccessToken(null);
        localStorage.removeItem("accessToken");
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                 <Loader />
            </div>
        );
    }

    return (
        <AuthContext.Provider
            value={{
                user,
                login,
                verifyOTP,
                setupPhone,
                resendOTP,
                forgotPasswordOTP,
                resetPasswordOTP,
                changePassword,
                getProfile,
                logout
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};

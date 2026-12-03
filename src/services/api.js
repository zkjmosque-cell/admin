import axios from "axios";

const PROD_API_URL = "https://zkjm-backend.onrender.com/api";

// =============================
// BASE URL FROM ENV (FIXED)
// =============================
const getBaseUrl = () => {
    if (process.env.NODE_ENV === "production") {
        const prodUrl =
            process.env.REACT_APP_API_URL ||
            (typeof import.meta !== "undefined" && import.meta?.env?.VITE_API_URL);

        if (prodUrl && !prodUrl.includes("localhost")) {
            return prodUrl;
        }
        return PROD_API_URL;
    }

    return (
        process.env.REACT_APP_API_URL ||
        (typeof import.meta !== "undefined" && import.meta?.env?.VITE_API_URL) ||
        "http://localhost:5000/api"
    );
};

const api = axios.create({
    baseURL: getBaseUrl(),
    withCredentials: true
});

// =============================
// ACCESS TOKEN HANDLING
// =============================
let accessToken = localStorage.getItem("accessToken");

export const setAccessToken = (token) => {
    accessToken = token;

    if (token) {
        localStorage.setItem("accessToken", token);
    } else {
        localStorage.removeItem("accessToken");
    }
};

// =============================
// REQUEST INTERCEPTOR
// =============================
api.interceptors.request.use((config) => {
    const token = accessToken || localStorage.getItem("accessToken");

    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
});

// =============================
// RESPONSE INTERCEPTOR
// =============================
api.interceptors.response.use(
    (response) => response,

    async (error) => {
        const originalRequest = error.config;

        if (!error.response) {
            console.error("Server not reachable");
            return Promise.reject(error);
        }

        if (
            error.response.status === 401 &&
            !originalRequest._retry &&
            !originalRequest.url.includes("/auth/refresh")
        ) {
            originalRequest._retry = true;

            try {
                const { data } = await api.post("/auth/refresh");

                setAccessToken(data.accessToken);

                originalRequest.headers.Authorization =
                    `Bearer ${data.accessToken}`;

                return api(originalRequest);
            } catch (err) {
                console.error("Refresh token failed");

                setAccessToken(null);
                window.location.replace("/login");
            }
        }

        return Promise.reject(error);
    }
);



export const getDailyRolePayments = async (date) => {
    const res = await api.get(`/reports/daily-role-payments?date=${date}`);
    return res.data;
};

export default api;
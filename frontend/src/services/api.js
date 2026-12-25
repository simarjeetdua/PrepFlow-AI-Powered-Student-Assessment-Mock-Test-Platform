
import axios from "axios";

// Tells AuthContext that the server no longer accepts this token.
// An answer to an older token is ignored, so a late response cannot
// end a session that has just started.
export const reportRejectedToken = (authorization) => {
    if (authorization === `Bearer ${localStorage.getItem("token")}`) {
        window.dispatchEvent(new CustomEvent("auth:unauthorized"));
    }
};

const api = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL,
    withCredentials: true,
});

// Add JWT token and handle multipart requests
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem("token");

        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }

        // Let the browser automatically set the multipart boundary.
        if (
            typeof FormData !== "undefined" &&
            config.data instanceof FormData
        ) {
            if (typeof config.headers.delete === "function") {
                config.headers.delete("Content-Type");
            } else {
                delete config.headers["Content-Type"];
                delete config.headers["content-type"];
            }
        }

        return config;
    },
    (error) => Promise.reject(error)
);

// Handle authentication errors
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {

            // Don't clear authentication automatically for
            // every endpoint returning an unauthorized response.
            const currentPath = window.location.pathname;

            // Login and registration errors should remain
            // on their respective pages.
            if (
                currentPath !== "/login" &&
                currentPath !== "/register"
            ) {
                reportRejectedToken(error.config?.headers?.Authorization);
            }
        }

        return Promise.reject(error);
    }
);

export default api;

import axios from "axios";

// Retrieve the base URL from the Vite environment variable
const SERVER_URL = `${import.meta.env.VITE_SERVER_URL}/api/user`;

const api = axios.create({
    baseURL: SERVER_URL,
    timeout: 15000,
    withCredentials: true,
});

api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem("token") || localStorage.getItem("adminToken");
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

const cleanParams = (params) => {
    return Object.fromEntries(
        Object.entries(params).filter(
            ([, value]) => value !== undefined && value !== null && value !== ""
        )
    );
};


const handleApiError = (error, fallbackMessage) => {
    console.error(fallbackMessage, error?.response?.data || error.message);
    throw error?.response?.data || { success: false, message: error.message || fallbackMessage };
};

export const createUser = async (userData) => {
    try {
        const response = await api.post("/create-user", userData);
        if (response.data?.token) {
            localStorage.setItem("token", response.data.token);
        }
        return response.data;
    } catch (error) {
        return handleApiError(error, "Error while registering user");
    }
};

export const sendRegistrationOTP = async (registrationData) => {
    try {
        const response = await api.post("/register/send-otp", registrationData);
        return response.data;
    } catch (error) {
        return handleApiError(error, "Error while sending registration code");
    }
};

export const verifyRegistrationOTP = async (verificationData) => {
    try {
        const response = await api.post("/register/verify-otp", verificationData);
        return response.data;
    } catch (error) {
        return handleApiError(error, "Error while verifying registration code");
    }
};

export const sendOTP = async (phone) => {
    try {
        const response = await api.post("/send-otp", { phone });
        return response.data;
    } catch (error) {
        return handleApiError(error, "Error While sending OTP");
    }
}

export const sendLoginEmailOTP = async (email) => {
    try {
        const response = await api.post("/login/send-otp", { email });
        return response.data;
    } catch (error) {
        return handleApiError(error, "Error while sending login verification code");
    }
};


export const loginUser = async (data) => {
    try {
        const response = await api.post("/login", data);
        if (response.data?.token) {
            localStorage.setItem("token", response.data.token);
        }
        return response.data;
    } catch (error) {
        return handleApiError(error, "Error logging in user");
    }
};

export const logoutUser = async () => {
    try {
        const response = await api.post("/logout");
        return response.data;
    } catch (error) {
        return handleApiError(error, "Error logging out");
    }
};

export const getUser = async (id) => {
    try {
        const url = id ? `/get/${id}` : "/get";
        const response = await api.get(url);
        return response.data;
    } catch (error) {
        return handleApiError(error, "Error fetching user profile");
    }
};


export const editUser = async (id, userData) => {
    try {
        let headers = {};

        const isFormData = userData instanceof FormData;
        if (isFormData) {
            headers["Content-Type"] = "multipart/form-data";
        }

        const response = await api.put(`/edit-user/${id}`, userData, { headers });
        return response.data;
    } catch (error) {
        return handleApiError(error, "Error updating user profile");
    }
};

export const updateCustomerProfile = async (profileData) => {
    try {
        const response = await api.put("/profile", profileData);
        return response.data;
    } catch (error) {
        return handleApiError(error, "Error updating customer profile");
    }
};

export const loginAdmin = async (credentials) => {
    try {
        const response = await api.post("/login-admin", credentials);
        if (response.data?.token) {
            localStorage.setItem("adminToken", response.data.token);
            localStorage.setItem("adminUser", JSON.stringify(response.data.user));
        }
        return response.data;
    } catch (error) {
        return handleApiError(error, "Error logging in admin");
    }
};

export const getAllUsers = async (filters = {}) => {
    try {
        const params = cleanParams(filters);
        const response = await api.get("/get-all", { params });
        return response.data;
    } catch (error) {
        return handleApiError(error, "Error fetching all users");
    }
};

export const toggleBlock = async (id, status) => {
    try {
        const response = await api.patch(`/toggle-block/${id}`, { status });
        return response.data;
    } catch (error) {
        return handleApiError(error, "Error toggling user block status");
    }
};

export const changeAdminPassword = async (data) => {
    try {
        const response = await api.post("/change-admin-password", data);
        return response.data;
    } catch (error) {
        return handleApiError(error, "Error changing admin password");
    }
};

export const forgetPassword = async (data) => {
    try {
        const response = await api.post("/forget-password", data);
        return response.data;
    } catch (error) {
        return handleApiError(error, "Error sending password reset request");
    }
};

export const resetPassword = async (resetToken, data) => {
    try {
        const response = await api.post(`/reset-password/${resetToken}`, data);
        return response.data;
    } catch (error) {
        return handleApiError(error, "Error resetting password");
    }
};

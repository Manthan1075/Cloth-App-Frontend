import axios from "axios";

const SERVER_URL = `${import.meta.env.VITE_SERVER_URL}/api/reviews`;

const api = axios.create({
    baseURL: SERVER_URL,
    timeout: 10000,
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


export const getProductReviews = async (productId, filters = {}) => {
    try {
        const params = cleanParams(filters);
        const response = await api.get(`/product/${productId}`, { params });
        return response.data;
    } catch (error) {
        return handleApiError(error, "Error fetching product reviews");
    }
};


export const getUserReviews = async (customerId, filters = {}) => {
    try {
        const params = cleanParams(filters);
        const response = await api.get(`/user/${customerId}`, { params });
        return response.data;
    } catch (error) {
        return handleApiError(error, "Error fetching user reviews");
    }
};

export const addReview = async (reviewData) => {
    try {
        let headers = {};
        let payload = reviewData;

        if (!(reviewData instanceof FormData)) {
            const formData = new FormData();
            formData.append("product", reviewData.product);
            formData.append("rating", reviewData.rating);
            if (reviewData.review) formData.append("review", reviewData.review);

            if (reviewData.images && reviewData.images.length) {
                reviewData.images.forEach((img) => formData.append("images", img));
            }
            payload = formData;
        }

        headers["Content-Type"] = "multipart/form-data";

        const response = await api.post("/add", payload, { headers });
        return response.data;
    } catch (error) {
        return handleApiError(error, "Error adding review");
    }
};

export const updateReview = async (id, reviewData) => {
    try {
        let headers = {};
        let payload = reviewData;

        if (reviewData instanceof FormData) {
            headers["Content-Type"] = "multipart/form-data";
        }

        const response = await api.put(`/edit/${id}`, payload, { headers });
        return response.data;
    } catch (error) {
        return handleApiError(error, "Error updating review");
    }
};

export const deleteReview = async (id) => {
    try {
        const response = await api.delete(`/delete/${id}`);
        return response.data;
    } catch (error) {
        return handleApiError(error, "Error deleting review");
    }
};

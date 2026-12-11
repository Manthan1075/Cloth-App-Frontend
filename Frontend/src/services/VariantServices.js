import axios from "axios";

const SERVER_URL = `${import.meta.env.VITE_SERVER_URL}/api/variant`;

const api = axios.create({
    baseURL: SERVER_URL,
    timeout: 150000,
    withCredentials: true,
});

api.interceptors.request.use((config) => {
    const token = localStorage.getItem("adminToken") || localStorage.getItem("token");
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
});

const handleApiError = (error, fallbackMessage) => {
    console.error(fallbackMessage, error?.response?.data || error.message);
    throw error?.response?.data || { success: false, message: error.message || fallbackMessage };
};

export const getVariantsByProduct = async (productId) => {
    try {
        const response = await api.get(`/get-product-variants/${productId}`);
        return response.data;
    } catch (error) {
        return handleApiError(error, "Error fetching variants for product");
    }
};

export const getVariantById = async (id) => {
    try {
        const response = await api.get(`/get-variant/${id}`);
        return response.data;
    } catch (error) {
        return handleApiError(error, "Error fetching variant by ID");
    }
};

export const createVariant = async (variantData) => {
    try {
        let headers = {};
        let payload = variantData;

        if (!(variantData instanceof FormData)) {
            const formData = new FormData();
            formData.append("product", variantData.product);
            formData.append("color", variantData.color);
            formData.append("size", variantData.size);
            formData.append("mrp", variantData.mrp);
            formData.append("sellingPrice", variantData.sellingPrice);
            if (variantData.currentStock !== undefined) {
                formData.append("currentStock", variantData.currentStock);
            }

            if (variantData.images && variantData.images.length) {
                variantData.images.forEach((img) => formData.append("images", img));
            }
            payload = formData;
        }

        headers["Content-Type"] = "multipart/form-data";

        const response = await api.post("/add", payload, { headers });
        return response.data;
    } catch (error) {
        return handleApiError(error, "Error creating variant");
    }
};


export const updateVariant = async (id, variantData) => {
    try {
        let headers = {};
        let payload = variantData;

        if (variantData instanceof FormData) {
            headers["Content-Type"] = "multipart/form-data";
        }

        const response = await api.put(`/edit/${id}`, payload, { headers });
        return response.data;
    } catch (error) {
        return handleApiError(error, "Error updating variant");
    }
};

export const deleteVariant = async (id) => {
    try {
        const response = await api.delete(`/delete/${id}`);
        return response.data;
    } catch (error) {
        return handleApiError(error, "Error deleting variant");
    }
};


export const toggleVariantStatus = async (id) => {
    try {
        const response = await api.patch(`/toggle-status/${id}`);
        return response.data;
    } catch (error) {
        return handleApiError(error, "Error toggling variant status");
    }
};

import axios from "axios";

const SERVER_URL = `${import.meta.env.VITE_SERVER_URL}/api/transaction`;

const api = axios.create({
  baseURL: SERVER_URL,
  timeout: 10000,
  withCredentials: true,
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("adminToken") || localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

const handleApiError = (error, fallbackMessage) => {
  console.error(fallbackMessage, error?.response?.data || error.message);
  throw error?.response?.data || { success: false, message: error.message || fallbackMessage };
};


export const purchaseStock = async (transactionData) => {
  try {
    const response = await api.post("/purchase", transactionData);
    return response.data;
  } catch (error) {
    return handleApiError(error, "Error recording stock purchase");
  }
};

export const saleStock = async (transactionData) => {
  try {
    const response = await api.post("/sale", transactionData);
    return response.data;
  } catch (error) {
    return handleApiError(error, "Error recording stock sale");
  }
};

export const returnStock = async (transactionData) => {
  try {
    const response = await api.post("/return", transactionData);
    return response.data;
  } catch (error) {
    return handleApiError(error, "Error recording returned stock");
  }
};

import axios from "axios";

const SERVER_URL = `${import.meta.env.VITE_SERVER_URL}/api/orders`;

const api = axios.create({
  baseURL: SERVER_URL,
  timeout: 10000,
  withCredentials: true,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("adminToken") || localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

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


export const createOrder = async (orderData) => {
  try {
    const response = await api.post("/", orderData);
    return response.data;
  } catch (error) {
    return handleApiError(error, "Error creating order");
  }
};

export const getCustomerOrders = async (customerId, filters = {}) => {
  try {
    const params = cleanParams(filters);
    const response = await api.get(`/customer/${customerId}`, { params });
    return response.data;
  } catch (error) {
    return handleApiError(error, "Error fetching customer orders");
  }
};

export const getOrderById = async (id) => {
  try {
    const response = await api.get(`/${id}`);
    return response.data;
  } catch (error) {
    return handleApiError(error, "Error fetching order by ID");
  }
};

export const cancelOrder = async (id, data = {}) => {
  try {
    const response = await api.patch(`/${id}/cancel`, data);
    return response.data;
  } catch (error) {
    return handleApiError(error, "Error cancelling order");
  }
};

export const requestReturn = async (id, data = {}) => {
  try {
    const response = await api.patch(`/${id}/request-return`, data);
    return response.data;
  } catch (error) {
    return handleApiError(error, "Error requesting return");
  }
};

// ==========================================
// ADMIN ORDER SERVICES
// ==========================================

export const getOrders = async (filters = {}) => {
  try {
    const params = cleanParams(filters);
    const response = await api.get("/", { params });
    return response.data;
  } catch (error) {
    return handleApiError(error, "Error fetching all orders");
  }
};

export const getOrderSummary = async () => {
  try {
    const response = await api.get("/summary");
    return response.data;
  } catch (error) {
    return handleApiError(error, "Error fetching orders summary");
  }
};

export const getAdminDashboardOverview = async () => {
  try {
    const response = await api.get("/dashboard", { timeout: 30000 });
    return response.data;
  } catch (error) {
    return handleApiError(error, "Error fetching dashboard overview");
  }
};

export const getOrderAnalytics = async () => {
  try {
    const response = await api.get("/analytics");
    return response.data;
  } catch (error) {
    return handleApiError(error, "Error fetching orders analytics");
  }
};

export const getMonthlySales = async () => {
  try {
    const response = await api.get("/monthly-sales");
    return response.data;
  } catch (error) {
    return handleApiError(error, "Error fetching monthly sales");
  }
};

export const getTopSellingProducts = async () => {
  try {
    const response = await api.get("/top-products");
    return response.data;
  } catch (error) {
    return handleApiError(error, "Error fetching top selling products");
  }
};

export const updateOrderStatus = async (id, status) => {
  try {
    const response = await api.patch(`/${id}/status`, { status });
    return response.data;
  } catch (error) {
    return handleApiError(error, "Error updating order status");
  }
};

export const approveReturn = async (id, data = {}) => {
  try {
    const response = await api.patch(`/${id}/approve-return`, data);
    return response.data;
  } catch (error) {
    return handleApiError(error, "Error approving return");
  }
};

export const rejectReturn = async (id, data = {}) => {
  try {
    const response = await api.patch(`/${id}/reject-return`, data);
    return response.data;
  } catch (error) {
    return handleApiError(error, "Error rejecting return");
  }
};

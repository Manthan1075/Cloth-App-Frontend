import axios from "axios";

const SERVER_URL = `${import.meta.env.VITE_SERVER_URL}/api/product`;

const api = axios.create({
  baseURL: SERVER_URL,
  timeout: 120000,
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

export const getProducts = async (filters = {}) => {
  try {
    const {
      search,
      category,
      material,
      color,
      minPrice,
      maxPrice,
      gender,
      isAvailable,
      page = 1,
      limit = 10,
      sort = "newest",
    } = filters;

    const params = cleanParams({
      search,
      category,
      material,
      color,
      minPrice,
      maxPrice,
      gender,
      isAvailable,
      page,
      limit,
      sort,
    });

    const response = await api.get("/get", { params });
    return response.data;
  } catch (error) {
    return handleApiError(error, "Error fetching products");
  }
};

export const getProductFilterOptions = async (filters = {}) => {
  try {
    const response = await api.get("/filters", { params: cleanParams(filters) });
    return response.data;
  } catch (error) {
    return handleApiError(error, "Error fetching product filter options");
  }
};

export const getProductById = async (id) => {
  try {
    const response = await api.get(`/get-product/${id}`);
    return response.data;
  } catch (error) {
    return handleApiError(error, "Error fetching product details");
  }
};

export const createProduct = async (productData) => {
  try {
    let headers = {};
    let payload = productData;

    if (!(productData instanceof FormData)) {
      const formData = new FormData();
      formData.append("name", productData.name);
      formData.append("category", productData.category);
      if (productData.description) formData.append("description", productData.description);
      if (productData.fabric) formData.append("fabric", productData.fabric);

      if (productData.genders) {
        if (Array.isArray(productData.genders)) {
          productData.genders.forEach(g => formData.append("genders", g));
        } else {
          formData.append("genders", productData.genders);
        }
      }

      if (productData.images && productData.images.length) {
        productData.images.forEach((img) => formData.append("images", img));
      }
      payload = formData;
    }

    headers["Content-Type"] = "multipart/form-data";

    const response = await api.post("/add", payload, { headers });
    return response.data;
  } catch (error) {
    return handleApiError(error, "Error creating product");
  }
};

export const updateProduct = async (id, updateData) => {
  try {
    const response = await api.patch(`/edit/${id}`, updateData);
    return response.data;
  } catch (error) {
    return handleApiError(error, "Error updating product");
  }
};

export const deleteProduct = async (id) => {
  try {
    const response = await api.delete(`/delete/${id}`);
    return response.data;
  } catch (error) {
    return handleApiError(error, "Error deleting product");
  }
};

export const toggleProductStatus = async (id) => {
  try {
    const response = await api.patch(`/toggle-status/${id}`);
    return response.data;
  } catch (error) {
    return handleApiError(error, "Error toggling product status");
  }
};

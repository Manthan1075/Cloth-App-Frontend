import axios from "axios";

const SERVER_URL = `${import.meta.env.VITE_SERVER_URL}/api/category`;

const api = axios.create({
  baseURL: SERVER_URL,
  timeout: 300000,
  withCredentials: true,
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


export const getCategories = async (filters = {}) => {
  try {
    let params = {};
    if (typeof filters === "string") {
      params = { search: filters };
    } else if (filters && typeof filters === "object") {
      params = cleanParams(filters);
    }
    const response = await api.get("/", { params });
    return response.data;
  } catch (error) {
    return handleApiError(error, "Error fetching categories");
  }
};


export const getCategoryTree = async () => {
  try {
    const response = await api.get("/tree");
    return response.data;
  } catch (error) {
    return handleApiError(error, "Error fetching category tree");
  }
};


export const getCategoryById = async (id) => {
  try {
    const response = await api.get(`/${id}`);
    return response.data;
  } catch (error) {
    return handleApiError(error, "Error fetching category by ID");
  }
};


export const addCategory = async (categoryData) => {
  try {
    let headers = {};
    let payload = categoryData;

    if (!(categoryData instanceof FormData)) {
      const formData = new FormData();
      formData.append("name", categoryData.name);
      if (categoryData.slug) {
        formData.append("slug", categoryData.slug);
      }
      if (categoryData.parentCategory) {
        formData.append("parentCategory", categoryData.parentCategory);
      }
      if (categoryData.image) {
        formData.append("image", categoryData.image);
      }
      payload = formData;
    }

    headers["Content-Type"] = "multipart/form-data";

    const response = await api.post("/", payload, { headers });
    return response.data;
  } catch (error) {
    return handleApiError(error, "Error adding category");
  }
};

export const editCategory = async (id, categoryData) => {
  try {
    let headers = {};
    let payload = categoryData;

    if (categoryData instanceof FormData) {
      headers["Content-Type"] = "multipart/form-data";
    }

    const response = await api.put(`/${id}`, payload, { headers });
    return response.data;
  } catch (error) {
    return handleApiError(error, "Error editing category");
  }
};

export const deleteCategory = async (id, options = {}) => {
  try {
    const response = await api.delete(`/${id}`, { data: options });
    return response.data;
  } catch (error) {
    return handleApiError(error, "Error deleting category");
  }
};

export const toggleCategoryStatus = async (id) => {
  try {
    const response = await api.patch(`/${id}/status`);
    return response.data;
  } catch (error) {
    return handleApiError(error, "Error toggling category status");
  }
};

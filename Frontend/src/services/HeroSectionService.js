import axios from "axios";

const SERVER_URL = `${import.meta.env.VITE_SERVER_URL}/api/hero-section`;

const api = axios.create({
  baseURL: SERVER_URL,
  timeout: 10000,
  withCredentials: true,
});

const handleApiError = (error, fallbackMessage) => {
  console.error(fallbackMessage, error?.response?.data || error.message);
  throw error?.response?.data || { success: false, message: error.message || fallbackMessage };
};

export const fetchHeroSection = async () => {
  try {
    const response = await api.get("/get");
    return response.data;
  } catch (error) {
    return handleApiError(error, "Error fetching hero section");
  }
};

export const getBanners = async (filters = {}) => {
  try {
    const response = await api.get("/get-banner", { params: filters });
    return response.data;
  } catch (error) {
    return handleApiError(error, "Error fetching banners list");
  }
};

export const getBannerById = async (id) => {
  try {
    const response = await api.get(`/get-banner/${id}`);
    return response.data;
  } catch (error) {
    return handleApiError(error, "Error fetching banner by ID");
  }
};

export const addBanner = async (bannerData) => {
  try {
    let headers = {};
    let payload = bannerData;

    if (!(bannerData instanceof FormData)) {
      const formData = new FormData();
      if (bannerData.title) formData.append("title", bannerData.title);
      if (bannerData.redirectUrl) formData.append("redirectUrl", bannerData.redirectUrl);
      if (bannerData.image) formData.append("image", bannerData.image);
      payload = formData;
    }

    headers["Content-Type"] = "multipart/form-data";

    const response = await api.post("/add-banner", payload, { headers });
    return response.data;
  } catch (error) {
    return handleApiError(error, "Error creating banner");
  }
};

export const editBanner = async (id, bannerData) => {
  try {
    let headers = {};
    let payload = bannerData;

    if (bannerData instanceof FormData) {
      headers["Content-Type"] = "multipart/form-data";
    }

    const response = await api.put(`/edit-banner/${id}`, payload, { headers });
    return response.data;
  } catch (error) {
    return handleApiError(error, "Error updating banner");
  }
};

export const deleteBanner = async (id) => {
  try {
    const response = await api.delete(`/delete-banner/${id}`);
    return response.data;
  } catch (error) {
    return handleApiError(error, "Error deleting banner");
  }
};

export const toggleBannerStatus = async (id) => {
  try {
    const response = await api.patch(`/toggle-banner-status/${id}`);
    return response.data;
  } catch (error) {
    return handleApiError(error, "Error toggling banner status");
  }
};

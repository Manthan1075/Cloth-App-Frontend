import axios from "axios";

const SERVER_URL = `${import.meta.env.VITE_SERVER_URL}/api/razorpay`;

const api = axios.create({
  baseURL: SERVER_URL,
  timeout: 15000,
  withCredentials: true,
});

const handleApiError = (error, fallbackMessage) => {
  console.error(fallbackMessage, error?.response?.data || error.message);
  throw (
    error?.response?.data || {
      success: false,
      message: error.message || fallbackMessage,
    }
  );
};

/**
 * Verifies the Razorpay payment signature on the backend.
 * @param {string} razorpay_order_id
 * @param {string} razorpay_payment_id
 * @param {string} razorpay_signature
 */
export const verifyRazorpayPayment = async (
  razorpay_order_id,
  razorpay_payment_id,
  razorpay_signature
) => {
  try {
    const response = await api.post("/verify-payment", {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
    });
    return response.data;
  } catch (error) {
    return handleApiError(error, "Error verifying Razorpay payment");
  }
};

/**
 * Dynamically loads the Razorpay checkout.js script.
 * Returns a promise that resolves when the script is ready.
 */
export const loadRazorpayScript = () => {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }
    const existingScript = document.querySelector('script[data-razorpay-checkout]');
    if (existingScript) {
      existingScript.addEventListener("load", () => resolve(true), { once: true });
      existingScript.addEventListener("error", () => resolve(false), { once: true });
      return;
    }
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.dataset.razorpayCheckout = "true";
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
};

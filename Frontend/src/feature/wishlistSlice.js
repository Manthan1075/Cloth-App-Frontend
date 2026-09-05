import { createSlice } from "@reduxjs/toolkit";

const loadWishlistFromStorage = () => {
  try {
    const savedWishlist = localStorage.getItem("wishlistItems");
    return savedWishlist ? JSON.parse(savedWishlist) : [];
  } catch (error) {
    console.error("Error loading wishlist from storage:", error);
    return [];
  }
};

const saveWishlistToStorage = (items) => {
  try {
    localStorage.setItem("wishlistItems", JSON.stringify(items));
  } catch (error) {
    console.error("Error saving wishlist to storage:", error);
  }
};

const getItemId = (item) => {
  if (!item) return null;
  return item._id || item.id || item.productID || item.slug;
};

const initialState = {
  items: loadWishlistFromStorage(),
  loading: false,
  error: null,
};

const wishlistSlice = createSlice({
  name: "wishlist",
  initialState,
  reducers: {
    addToWishlist: (state, action) => {
      const product = action.payload;
      const productId = getItemId(product);
      if (!productId) return;

      const exists = state.items.some(
        (item) => getItemId(item) === productId
      );
      if (!exists) {
        state.items.push(product);
        saveWishlistToStorage(state.items);
      }
    },
    removeFromWishlist: (state, action) => {
      const productId = typeof action.payload === "object" ? getItemId(action.payload) : action.payload;
      if (!productId) return;

      state.items = state.items.filter(
        (item) => getItemId(item) !== productId
      );
      saveWishlistToStorage(state.items);
    },
    toggleWishlist: (state, action) => {
      const product = action.payload;
      const productId = getItemId(product);
      if (!productId) return;

      const existingIndex = state.items.findIndex(
        (item) => getItemId(item) === productId
      );

      if (existingIndex >= 0) {
        state.items.splice(existingIndex, 1);
      } else {
        state.items.push(product);
      }
      saveWishlistToStorage(state.items);
    },
    setWishlist: (state, action) => {
      state.items = action.payload || [];
      saveWishlistToStorage(state.items);
    },
    clearWishlist: (state) => {
      state.items = [];
      saveWishlistToStorage([]);
    },
  },
});

export const {
  addToWishlist,
  removeFromWishlist,
  toggleWishlist,
  setWishlist,
  clearWishlist,
} = wishlistSlice.actions;

export default wishlistSlice.reducer;

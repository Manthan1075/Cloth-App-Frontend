import { createSlice } from "@reduxjs/toolkit";

const getItemPrice = (item) => {
  return Number(item?.sellingPrice ?? item?.finalSellingPrice ?? item?.price ?? 0);
};

const getCartItemId = (item) => {
  if (!item) return null;
  if (item.cartItemId) return item.cartItemId;
  const baseId = item._id || item.id || item.productID || item.slug || "";
  const size = item.selectedSize || "";
  const color = item.selectedColor || "";
  const variantId = item.variantId || item.selectedVariant?._id || "";
  return `${baseId}${variantId ? `_${variantId}` : ""}${size ? `_${size}` : ""}${color ? `_${color}` : ""}`;
};

const calculateTotals = (items) => {
  const totalQuantity = items.reduce((sum, item) => sum + (Number(item.quantity) || 1), 0);
  const totalAmount = items.reduce((sum, item) => {
    const price = getItemPrice(item);
    return sum + price * (Number(item.quantity) || 1);
  }, 0);
  return { totalQuantity, totalAmount };
};

const loadCartFromStorage = () => {
  try {
    const savedCart = localStorage.getItem("cartItems");
    return savedCart ? JSON.parse(savedCart) : [];
  } catch (error) {
    console.error("Error loading cart from storage:", error);
    return [];
  }
};

const saveCartToStorage = (items) => {
  try {
    localStorage.setItem("cartItems", JSON.stringify(items));
  } catch (error) {
    console.error("Error saving cart to storage:", error);
  }
};

const initialItems = loadCartFromStorage();
const initialTotals = calculateTotals(initialItems);

const initialState = {
  items: initialItems,
  totalQuantity: initialTotals.totalQuantity,
  totalAmount: initialTotals.totalAmount,
  loading: false,
  error: null,
};

const cartSlice = createSlice({
  name: "cart",
  initialState,
  reducers: {
    // Add product to cart (or increment quantity if already exists)
    addToCart: (state, action) => {
      const product = action.payload;
      const cartItemId = getCartItemId(product);
      if (!cartItemId) return;

      const addQuantity = Math.max(1, Number(product.quantity || 1));
      const existingItemIndex = state.items.findIndex(
        (item) => getCartItemId(item) === cartItemId
      );

      if (existingItemIndex >= 0) {
        state.items[existingItemIndex].quantity =
          (Number(state.items[existingItemIndex].quantity) || 1) + addQuantity;
      } else {
        state.items.push({
          ...product,
          cartItemId,
          quantity: addQuantity,
        });
      }

      const totals = calculateTotals(state.items);
      state.totalQuantity = totals.totalQuantity;
      state.totalAmount = totals.totalAmount;
      saveCartToStorage(state.items);
    },

    // Remove single item completely from cart
    removeFromCart: (state, action) => {
      const payload = action.payload;
      const targetId = typeof payload === "object" ? getCartItemId(payload) : payload;

      state.items = state.items.filter((item) => {
        return (
          getCartItemId(item) !== targetId &&
          item.cartItemId !== targetId &&
          item._id !== targetId &&
          item.id !== targetId
        );
      });

      const totals = calculateTotals(state.items);
      state.totalQuantity = totals.totalQuantity;
      state.totalAmount = totals.totalAmount;
      saveCartToStorage(state.items);
    },

    // Decrease item quantity by 1, remove if reaches 0
    decreaseQuantity: (state, action) => {
      const payload = action.payload;
      const targetId = typeof payload === "object" ? getCartItemId(payload) : payload;

      const existingItem = state.items.find(
        (item) =>
          getCartItemId(item) === targetId ||
          item.cartItemId === targetId ||
          item._id === targetId ||
          item.id === targetId
      );

      if (existingItem) {
        if (existingItem.quantity > 1) {
          existingItem.quantity -= 1;
        } else {
          state.items = state.items.filter((item) => item !== existingItem);
        }
      }

      const totals = calculateTotals(state.items);
      state.totalQuantity = totals.totalQuantity;
      state.totalAmount = totals.totalAmount;
      saveCartToStorage(state.items);
    },

    // Update item quantity to a specific number
    updateQuantity: (state, action) => {
      const { id, item, quantity } = action.payload || {};
      const targetId = id || getCartItemId(item);
      const newQty = Number(quantity);

      if (newQty <= 0) {
        state.items = state.items.filter(
          (i) =>
            getCartItemId(i) !== targetId &&
            i.cartItemId !== targetId &&
            i._id !== targetId &&
            i.id !== targetId
        );
      } else {
        const existingItem = state.items.find(
          (i) =>
            getCartItemId(i) === targetId ||
            i.cartItemId !== targetId ||
            i._id === targetId ||
            i.id === targetId
        );
        if (existingItem) {
          existingItem.quantity = newQty;
        }
      }

      const totals = calculateTotals(state.items);
      state.totalQuantity = totals.totalQuantity;
      state.totalAmount = totals.totalAmount;
      saveCartToStorage(state.items);
    },

    // Clear all items from cart
    clearCart: (state) => {
      state.items = [];
      state.totalQuantity = 0;
      state.totalAmount = 0;
      saveCartToStorage([]);
    },
  },
});

export const {
  addToCart,
  removeFromCart,
  decreaseQuantity,
  updateQuantity,
  clearCart,
} = cartSlice.actions;

export default cartSlice.reducer;

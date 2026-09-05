import { configureStore } from "@reduxjs/toolkit";
import userReducer from "../feature/userSlice";
import wishlistReducer from "../feature/wishlistSlice";
import categoryReducer from "../feature/categorySlice";
import cartReducer from "../feature/cartSlice";

export const store = configureStore({
  reducer: {
    user: userReducer,
    wishlist: wishlistReducer,
    category: categoryReducer,
    cart: cartReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false,
    }),
});

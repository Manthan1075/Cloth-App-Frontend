import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { getCategories, getCategoryTree, addCategory } from "../services/CategoryServices";

// Async thunk to fetch all categories globally
export const fetchCategories = createAsyncThunk(
  "category/fetchCategories",
  async (filters = {}, { rejectWithValue }) => {
    try {
      const response = await getCategories(filters);
      return response;
    } catch (error) {
      return rejectWithValue(
        error?.message || "Failed to fetch categories"
      );
    }
  }
);

// Async thunk to fetch hierarchical category tree
export const fetchCategoryTree = createAsyncThunk(
  "category/fetchCategoryTree",
  async (_, { rejectWithValue }) => {
    try {
      const response = await getCategoryTree();
      return response;
    } catch (error) {
      return rejectWithValue(
        error?.message || "Failed to fetch category tree"
      );
    }
  }
);

// Async thunk to create a new category and refresh categories list
export const createCategory = createAsyncThunk(
  "category/createCategory",
  async (categoryData, { dispatch, rejectWithValue }) => {
    try {
      const response = await addCategory(categoryData);
      // Re-fetch categories list to keep global store updated
      dispatch(fetchCategories());
      return response;
    } catch (error) {
      return rejectWithValue(
        error?.message || "Failed to create category"
      );
    }
  }
);

const initialState = {
  categories: [],
  categoryTree: [],
  selectedCategory: null,
  loading: false,
  error: null,
};

const categorySlice = createSlice({
  name: "category",
  initialState,
  reducers: {
    setCategories: (state, action) => {
      state.categories = action.payload || [];
    },
    setCategoryTree: (state, action) => {
      state.categoryTree = action.payload || [];
    },
    setSelectedCategory: (state, action) => {
      state.selectedCategory = action.payload;
    },
    clearSelectedCategory: (state) => {
      state.selectedCategory = null;
    },
    setCategoryLoading: (state, action) => {
      state.loading = action.payload;
    },
    setCategoryError: (state, action) => {
      state.error = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      // fetchCategories
      .addCase(fetchCategories.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCategories.fulfilled, (state, action) => {
        state.loading = false;
        const res = action.payload;
        if (Array.isArray(res)) {
          state.categories = res;
        } else if (res && Array.isArray(res.categories)) {
          state.categories = res.categories;
        } else if (res && Array.isArray(res.data)) {
          state.categories = res.data;
        } else {
          state.categories = [];
        }
      })
      .addCase(fetchCategories.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || action.error.message;
      })
      // fetchCategoryTree
      .addCase(fetchCategoryTree.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCategoryTree.fulfilled, (state, action) => {
        state.loading = false;
        const res = action.payload;
        if (Array.isArray(res)) {
          state.categoryTree = res;
        } else if (res && Array.isArray(res.categories)) {
          state.categoryTree = res.categories;
        } else if (res && Array.isArray(res.categoryTree)) {
          state.categoryTree = res.categoryTree;
        } else if (res && Array.isArray(res.tree)) {
          state.categoryTree = res.tree;
        } else if (res && Array.isArray(res.data)) {
          state.categoryTree = res.data;
        } else {
          state.categoryTree = [];
        }
      })
      .addCase(fetchCategoryTree.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || action.error.message;
      })
      // createCategory
      .addCase(createCategory.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createCategory.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(createCategory.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || action.error.message;
      });
  },
});

export const {
  setCategories,
  setCategoryTree,
  setSelectedCategory,
  clearSelectedCategory,
  setCategoryLoading,
  setCategoryError,
} = categorySlice.actions;

export default categorySlice.reducer;

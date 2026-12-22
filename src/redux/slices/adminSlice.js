
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import adminApi from "../../services/adminApi";

// Common Admin API
export const adminApiRequest = createAsyncThunk(
  "admin/apiRequest",
  async (
    {
      url,
      method = "GET",
      data = null,
      params = {},
      responseType = "json",
    },
    { rejectWithValue }
  ) => {
    try {
      const response = await adminApi({
        url,
        method,
        data,
        params,
        responseType,
      });

      // Admin login success
      if (url === "/admin/login" && response.data?.success) {
        sessionStorage.setItem("adminToken", response.data.token);
        sessionStorage.setItem(
          "adminData",
          JSON.stringify(response.data.admin)
        );
      }

      return {
        url,
        method,
        data: response.data,
      };
    } catch (error) {
      return rejectWithValue(
        error.response?.data || {
          success: false,
          message: error.message || "Something Went Wrong",
        }
      );
    }
  }
);

// Initial State
const initialState = {
  admin: JSON.parse(sessionStorage.getItem("adminData") || "null"),
  token: sessionStorage.getItem("adminToken") || null,

  data: {},
  loading: {},
  errors: {},
  success: {},
};

const adminSlice = createSlice({
  name: "admin",
  initialState,

  reducers: {
    adminLogout: (state) => {
      sessionStorage.removeItem("adminToken");
      sessionStorage.removeItem("adminData");
      sessionStorage.removeItem("adminResetEmail");

      state.admin = null;
      state.token = null;
      state.data = {};
      state.loading = {};
      state.errors = {};
      state.success = {};
    },

    clearAdminError: (state, action) => {
      delete state.errors[action.payload];
    },

    clearAdminSuccess: (state, action) => {
      delete state.success[action.payload];
    },

    clearAdminData: (state, action) => {
      delete state.data[action.payload];
    },

    setAdmin: (state, action) => {
      state.admin = action.payload;
      sessionStorage.setItem(
        "adminData",
        JSON.stringify(action.payload)
      );
    },
  },

  extraReducers: (builder) => {
    builder
      .addCase(adminApiRequest.pending, (state, action) => {
        const { url, method } = action.meta.arg;
        const key = `${method}:${url}`;

        state.loading[key] = true;
        state.errors[key] = null;
        state.success[key] = null;
      })

      .addCase(adminApiRequest.fulfilled, (state, action) => {
        const { url, method, data } = action.payload;
        const key = `${method}:${url}`;

        state.loading[key] = false;
        state.data[key] = data;
        state.success[key] = data.message || null;
        state.errors[key] = null;

        if (url === "/admin/login" && data.success) {
          state.token = data.token;
          state.admin = data.admin;
        }
      })

      .addCase(adminApiRequest.rejected, (state, action) => {
        const { url, method } = action.meta.arg;
        const key = `${method}:${url}`;

        state.loading[key] = false;
        state.errors[key] =
          action.payload?.message || "Something Went Wrong";
      });
  },
});

export const {
  adminLogout,
  clearAdminError,
  clearAdminSuccess,
  clearAdminData,
  setAdmin,
} = adminSlice.actions;

export default adminSlice.reducer;

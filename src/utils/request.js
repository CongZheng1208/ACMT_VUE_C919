import axios from "axios";
import { MessageBox, Message } from "element-ui";
import store from "@/store";
import { getToken } from "@/utils/auth";
import qs from "qs";

// create an axios instance
const service = axios.create({
  baseURL: process.env.VUE_APP_BASE_API, // url = base url + request url
  timeout: 50000, // request timeout
  headers: { "Content-Type": "application/json" },
  paramsSerializer: {
    serialize(params) {
      return qs.stringify(params, { allowDots: true });
    },
  },
});

// request interceptor
service.interceptors.request.use(
  (config) => {
    if (store.getters.token) {
      config.headers["Authorization"] = `JWT ${getToken()}`;
    }
    return config;
  },
  (error) => {
    console.log("Request error:", error);
    return Promise.reject(error);
  }
);

// response interceptor
service.interceptors.response.use(
  (response) => {
    const res = response.data;

    if (res.code !== 2000 && res.code !== 20000) {
      // Primary error message from backend
      let errorMessage = res.msg || "Request failed";

      // Append detailed errors if available
      if (res.errors) {
        const errorDetails = Array.isArray(res.errors)
          ? res.errors.join("\n")
          : JSON.stringify(res.errors);
        Message({
          message: `${errorMessage}\nDetails: ${errorDetails}`,
          type: "error",
          duration: 5000,
          showClose: true,
        });
      } else {
        Message({
          message: errorMessage,
          type: "error",
          duration: 5000,
          showClose: true,
        });
      }

      // Handle token-related errors
      if ([50008, 50012, 50014].includes(res.code)) {
        MessageBox.confirm(
          "You have been logged out. You can cancel to stay on this page or log in again.",
          "Logout Confirmation",
          {
            confirmButtonText: "Re-Login",
            cancelButtonText: "Cancel",
            type: "warning",
          }
        ).then(() => {
          store.dispatch("user/resetToken").then(() => {
            location.reload();
          });
        });
      }
      return Promise.reject(new Error(res.msg || "Error"));
    } else {
      return res;
    }
  },
  (error) => {
    let errorMessage = "Network request failed";
    let errorDetails = "";

    // 1. Handle responses with errors (4xx, 5xx)
    if (error.response) {
      const { status, data } = error.response;
      errorMessage = `Request error (${status}): ${
        data.msg || "Unknown error"
      }`;

      if (data.errors) {
        errorDetails = Array.isArray(data.errors)
          ? data.errors.join("\n")
          : JSON.stringify(data.errors);
      } else if (data.detail) {
        errorDetails = data.detail;
      }
    }
    // 2. Handle requests with no response (timeout etc.)
    else if (error.request) {
      errorMessage = "Request sent but no response received";
      errorDetails = "Please check your network connection or server status.";
    }
    // 3. Handle configuration or other errors
    else {
      errorMessage = `Request configuration error: ${error.message}`;
      errorDetails = "Please check request parameters or network settings.";
    }

    const fullMessage = errorDetails
      ? `${errorMessage}\nDetails: ${errorDetails}`
      : errorMessage;

    Message({
      message: fullMessage,
      type: "error",
      duration: 5000,
      showClose: true,
    });

    console.error("Request error details:", error);

    return Promise.reject(new Error(fullMessage));
  }
);

export default service;

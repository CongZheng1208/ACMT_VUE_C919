import router from "../router";
import axios from "axios";
import { MessageBox, Message } from "element-ui";
import store from "@/store";
import { getToken } from "@/utils/auth";
import qs from "qs";

// create an axios instance
const service = axios.create({
  baseURL: process.env.VUE_APP_BASE_API,
  timeout: 50000,
  headers: { "Content-Type": "application/json" },
  paramsSerializer: {
    serialize(params) {
      return qs.stringify(params, { allowDots: true });
    },
  },
});

// request interceptor（请求拦截器：在这里添加project_id）
service.interceptors.request.use(
  (config) => {
    // 1. 添加token（原有逻辑）
    if (store.getters.token) {
      config.headers["Authorization"] = `JWT ${getToken()}`;
    }

    const currentRoute = router.currentRoute.fullPath;
    if (
      currentRoute &&
      (currentRoute.includes("homePage") ||
        currentRoute.includes("userManagement"))
    ) {
    } else {
      // 2. 从localStorage获取project_id并添加到请求中（新增逻辑）
      const projectId = sessionStorage.getItem("project_id");
      if (projectId) {
        config.params = {
          ...config.params, // 保留原有参数
          project_id: projectId, // 新增project_id
        };
      }
    }
    return config;
  },
  (error) => {
    console.log("Request error:", error);
    return Promise.reject(error);
  }
);

// response interceptor（响应拦截器：原有逻辑不变）
service.interceptors.response.use(
  (response) => {
    const res = response.data;

    if (res.code !== 2000 && res.code !== 20000) {
      let errorMessage = res.msg || "Request failed";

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
    } else if (error.request) {
      errorMessage = "Request sent but no response received";
      errorDetails = "Please check your network connection or server status.";
    } else {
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

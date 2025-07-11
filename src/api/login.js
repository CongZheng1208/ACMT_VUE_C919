import request from "@/utils/request";
import { apiRoot } from "./index.js";

export const apiPrefix = apiRoot + "api/system/user/";

export function getCaptcha() {
  return request({
    url: "/api/captcha/",
    method: "get",
  });
}
export function login(params) {
  return request({
    url: "/api/login/",
    method: "post",
    data: params,
  });
}

export function getUserInfo() {
  return request({
    url: "/api/system/user/user_info/",
    method: "get",
  });
}

export function getSystemMenu(params) {
  return request({
    url: apiRoot + "api/system/menu/web_router/",
    method: "get",
    params,
  });
}

import request from "@/utils/request";
import { apiRoot } from "./index.js";

export const apiPrefix = apiRoot + "api/system/user/";

export function login(data) {
  return request({
    url: apiRoot + "api/login/",
    method: "post",
    data,
  });
}

export function logout() {
  return request({
    url: "/vue-element-admin/user/logout",
    method: "post",
  });
}

export function getCaptcha() {
  return request({
    url: apiRoot + "api/captcha/",
    method: "get",
  });
}

export function GetInfo(token) {
  return request({
    url: apiRoot + "api/system/user/user_info/",
    method: "get",
    token,
  });
}

export function updateUserInfo(data) {
  return request({
    url: apiRoot + "api/system/user/update_user_info/",
    method: "put",
    data: data,
  });
}

export function updatePassword(data) {
  return request({
    url: apiRoot + "api/system/user/change_password/",
    method: "put",
    data: data,
  });
}

export function getUsers(query) {
  return request({
    url: apiPrefix + `?page=${query.page}&limit=${query.limit}`,
    method: "get",
    query,
  });
}

export function addUser(obj) {
  return request({
    url: apiPrefix,
    method: "post",
    data: obj,
  });
}

export function updateUser(obj) {
  return request({
    url: apiPrefix + obj.id + "/",
    method: "put",
    data: obj,
  });
}

export function deleteUser(id) {
  return request({
    url: apiPrefix + id + "/",
    method: "delete",
    data: { id },
  });
}

export function resetToDefaultPassword(id) {
  return request({
    url: apiPrefix + id + "/reset_to_default_password/",
    method: "put",
  });
}

import request from "@/utils/request";
import { apiRoot } from "./index.js";

export const apiPrefix = apiRoot + "api/system/role/";

export function getRoles(query) {
  return request({
    url: apiPrefix + `?page=${query.page}&limit=${query.limit}`,
    method: "get",
    query,
  });
}

export function addRole(obj) {
  return request({
    url: apiPrefix,
    method: "post",
    data: obj,
  });
}

export function updateRole(obj) {
  return request({
    url: apiPrefix + obj.id + "/",
    method: "put",
    data: obj,
  });
}

export function deleteRole(id) {
  return request({
    url: apiPrefix + id + "/",
    method: "delete",
    data: { id },
  });
}

export function getRoutes() {
  return request({
    url: "/vue-element-admin/routes",
    method: "get",
  });
}

export function getRolePremission(query) {
  return request({
    url:
      apiRoot +
      `api/system/role_menu_button_permission/get_role_premission/?role=${query.role}`,
    method: "get",
    query,
    // params: query,
  });
}

export function setRolePremission(roleId, data) {
  return request({
    url:
      apiRoot +
      `api/system/role_menu_button_permission/${roleId}/set_role_premission/`,
    method: "put",
    data,
  });
}

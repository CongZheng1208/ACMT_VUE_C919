import request from "@/utils/request";
import { apiRoot } from "./index.js";

export const apiPrefix = apiRoot + "api/system/project/";

// 封装所有的API接口
export function getProjects(query) {
  // 从 query 对象中过滤出非空的属性
  const queryParams = Object.entries(query)
    .filter(([key, value]) => value !== null && value !== "")
    .map(([key, value]) => `${key}=${encodeURIComponent(value)}`)
    .join("&");

  // 构建最终的 URL
  const url = apiPrefix + (queryParams ? `?${queryParams}` : "");

  return request({
    url,
    method: "get",
    query,
  });
}

export function addProject(obj) {
  return request({
    url: apiPrefix,
    method: "post",
    data: obj,
  });
}

export function updateProject(obj) {
  return request({
    url: apiPrefix + obj.id + "/",
    method: "put",
    data: obj,
  });
}

export function deleteProject(id) {
  return request({
    url: apiPrefix + id + "/",
    method: "delete",
    data: { id },
  });
}

// 封装所有的API接口
export function generateJson(query) {
  // 从 query 对象中过滤出非空的属性
  const queryParams = Object.entries(query)
    .filter(([key, value]) => value !== null && value !== "")
    .map(([key, value]) => `${key}=${encodeURIComponent(value)}`)
    .join("&");

  // 构建最终的 URL
  const url =
    apiPrefix +
    "start_json_generation/" +
    (queryParams ? `?${queryParams}` : "");

  return request({
    url,
    method: "post",
    query,
  });
}

// 封装所有的API接口
export function checkTaskStatus(query) {
  // 从 query 对象中过滤出非空的属性
  const queryParams = Object.entries(query)
    .filter(([key, value]) => value !== null && value !== "")
    .map(([key, value]) => `${key}=${encodeURIComponent(value)}`)
    .join("&");

  // 构建最终的 URL
  const url =
    apiPrefix + "check_task_status/" + (queryParams ? `?${queryParams}` : "");

  return request({
    url,
    method: "get",
    query,
  });
}

// 封装所有的API接口
export function downloadJson(query) {
  // 从 query 对象中过滤出非空的属性
  const queryParams = Object.entries(query)
    .filter(([key, value]) => value !== null && value !== "")
    .map(([key, value]) => `${key}=${encodeURIComponent(value)}`)
    .join("&");

  // 构建最终的 URL
  const url =
    apiPrefix + "download_json/" + (queryParams ? `?${queryParams}` : "");

  return request({
    url,
    method: "get",
    query,
  });
}

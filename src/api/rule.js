import request from "@/utils/request";

import { apiRoot } from "./index.js";

export const apiPrefix = apiRoot + "api/system/rule/";

// 封装所有的API接口
export function getRules(query) {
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

export function addRule(obj) {
  return request({
    url: apiPrefix,
    method: "post",
    data: obj,
  });
}

export function updateRule(obj) {
  return request({
    url: apiPrefix + obj.id + "/",
    method: "put",
    data: obj,
  });
}

export function deleteRule(id) {
  return request({
    url: apiPrefix + id + "/",
    method: "delete",
    data: { id },
  });
}

export function getRuleRelatedModels(id) {
  return request({
    url: apiPrefix + id + "/related_models/",
    method: "get",
    data: { id },
  });
}

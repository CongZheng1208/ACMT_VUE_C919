import request from "@/utils/request";
import { apiRoot } from "./index.js";

export const apiPrefix = apiRoot + "api/system/ruletotask/";

// 封装所有的API接口
export function getRuletoTask(query) {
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

export function addRuletoTask(obj) {
  return request({
    url: apiPrefix,
    method: "post",
    data: obj,
  });
}

export function updateRuletoTask(obj) {
  return request({
    url: apiPrefix + obj.id + "/",
    method: "put",
    data: obj,
  });
}

export function taskChange(obj) {
  return request({
    url: apiPrefix + "task_change/",
    method: "get",
    data: obj,
  });
}

export function deleteRuletoTask(id) {
  return request({
    url: apiPrefix + id + "/",
    method: "delete",
    data: { id },
  });
}

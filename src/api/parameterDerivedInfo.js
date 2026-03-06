// created on 2023/07/22
// author:flylongwang
// introduce:参数获取等相关功能API封装

// import request from "@/api/Interceptor.js"; // 导入已经写好的拦截器
import request from "@/utils/request";

import { apiRoot } from "./index.js";

export const apiPrefix = apiRoot + "api/system/derived_parameter/";

// 封装所有的API接口
export function getDerivedParameter(query) {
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

export function addDerivedParameter(obj) {
  return request({
    url: apiPrefix,
    method: "post",
    data: obj,
  });
}

export function updateDerivedParameter(obj) {
  return request({
    url: apiPrefix + obj.id + "/",
    method: "put",
    data: obj,
  });
}

export function deleteDerivedParameter(id) {
  return request({
    url: apiPrefix + id + "/",
    method: "delete",
    data: { id },
  });
}


export function getDerivedParameterRelatedModels(id) {
  return request({
    url: apiPrefix + id + "/related_models/",
    method: "get",
    data: { id },
  });
}

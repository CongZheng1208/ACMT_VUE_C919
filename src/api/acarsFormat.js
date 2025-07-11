// created on 2023/09/12
// author:flylongwang
// introduce:查询数据库中的acars报文内容

import request from "@/utils/request";
import { apiRoot } from "./index.js";

export const apiPrefix = apiRoot + "api/system/acars_format/";
// import request from '@/api/Interceptor.js'// 导入已经写好的拦截器

// 封装所有的API接口
export function getAcarsFormat(query) {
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

export function addAcarsFormat(obj) {
  return request({
    url: apiPrefix,
    method: "post",
    data: obj,
  });
}

export function updateAcarsFormat(obj) {
  return request({
    url: apiPrefix + obj.id + "/",
    method: "put",
    data: obj,
  });
}

export function deleteAcarsFormat(id) {
  return request({
    url: apiPrefix + id + "/",
    method: "delete",
    data: { id },
  });
}

// created on 2023/09/12
// author:flylongwang
// introduce:查询数据库中的acars报文内容

import request from "@/utils/request";
import { apiRoot } from "./index.js";

export const apiPrefix = apiRoot + "api/system/acars/";

// 封装所有的API接口
export function getAcars(query) {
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

export function addAcars(obj) {
  return request({
    url: apiPrefix,
    method: "post",
    data: obj,
  });
}

export function updateAcars(obj) {
  return request({
    url: apiPrefix + obj.id + "/",
    method: "put",
    data: obj,
  });
}

export function deleteAcars(id) {
  return request({
    url: apiPrefix + id + "/",
    method: "delete",
    data: { id },
  });
}

// 新增：按 project_id 株连删除 Acars 及关联数据
export function bulkDeleteAcarsByProject(acars_id) {
  // 校验参数（避免空值请求）
  if (!acars_id) {
    return Promise.reject(new Error("acars_id 不能为空"));
  }
  return request({
    url: apiPrefix + "bulk_delete_by_acars_id/", // 后端接口路径
    method: "post", // 后端定义的 POST 方法
    data: { acars_id: acars_id }, // 请求体传递 acars_id
  });
}

export function getSpecialReportHex(query) {
  // 从 query 对象中过滤出非空的属性
  const queryParams = Object.entries(query)
    .filter(([key, value]) => value !== null && value !== "")
    .map(([key, value]) => `${key}=${encodeURIComponent(value)}`)
    .join("&");

  // 构建最终的 URL
  const url =
    apiPrefix + "special_report_hex/" + (queryParams ? `?${queryParams}` : "");

  return request({
    url,
    method: "get",
    query,
  });
}

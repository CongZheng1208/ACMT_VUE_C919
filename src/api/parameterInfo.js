// created on 2023/07/22
// author:flylongwang
// introduce:参数获取等相关功能API封装

import request from "@/api/Interceptor.js"; // 导入已经写好的拦截器

export const apiPrefix = "http://192.168.100.40:8000/api/system/parameter/";
import { token } from "./tempToken";

// 封装所有的API接口
export function parameterGet(query) {
  // 从 query 对象中过滤出非空的属性
  const queryParams = Object.entries(query)
    .filter(([key, value]) => value !== null && value !== "")
    .map(([key, value]) => `${key}=${encodeURIComponent(value)}`)
    .join("&");
  // 构建最终的 URL
  const url = apiPrefix + (queryParams ? `?${queryParams}` : "");
  return request({
    url: url,
    method: "get",
    headers: {
      Authorization: token,
    },
  });
}

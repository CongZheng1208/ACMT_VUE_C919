// created on 2023/07/22
// author:flylongwang
// introduce:rule的相关功能API封装

// import request from '@/api/Interceptor.js'// 导入已经写好的拦截器
// // 封装所有的API接口
// export function ruleLibrary(params) {
//   return request({
//     url: '/getInfo/ruleLibrary.php',
//     method: 'get',
//     params
//   })
// }

// export function ruleToTask(params) {
//   return request({
//     url: '/getInfo/ruletotask.php',
//     method: 'get',
//     params
//   })
// }

import request from "@/api/Interceptor.js"; // 导入已经写好的拦截器
import { token } from "./tempToken";

export const apiPrefix = "http://192.168.100.40:8000/api/system/rule/";

// 封装所有的API接口
export function rulePost(obj) {
  return request({
    url: apiPrefix,
    method: "post",
    headers: {
      Authorization: token,
    },
    data: obj,
  });
}

// 封装所有的API接口
export function ruleGet(query) {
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

// 删除指定id的rule
export function ruleDelete(id) {
  return request({
    url: apiPrefix + id + "/",
    method: "delete",
    data: { id },
    headers: {
      Authorization: token,
    },
  });
}

// 更新指定id的rule
export function updateRule(obj) {
  return request({
    url: apiPrefix + obj.id + "/",
    method: "put",
    data: obj,
    headers: {
      Authorization: token,
    },
  });
}

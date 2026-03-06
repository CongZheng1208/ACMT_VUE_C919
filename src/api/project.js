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

export function deleteProject(query) {
  // 从 query 对象中过滤出非空的属性
  const queryParams = Object.entries(query)
    .filter(([key, value]) => value !== null && value !== "")
    .map(([key, value]) => `${key}=${encodeURIComponent(value)}`)
    .join("&");

  return request({
    url: apiPrefix + query.id + "/" + (queryParams ? `?${queryParams}` : ""),
    method: "delete",
    query,
  });
}

export function deleteBackupProject(query) {
  // 从 query 对象中过滤出非空的属性
  const queryParams = Object.entries(query)
    .filter(([key, value]) => value !== null && value !== "")
    .map(([key, value]) => `${key}=${encodeURIComponent(value)}`)
    .join("&");

  return request({
    url: apiPrefix + "delete-backup/" + (queryParams ? `?${queryParams}` : ""),
    method: "delete",
    query,
  });
}

// 封装所有的API接口
export function getRoleProjects(query) {
  // 从 query 对象中过滤出非空的属性
  const queryParams = Object.entries(query)
    .filter(([key, value]) => value !== null && value !== "")
    .map(([key, value]) => `${key}=${encodeURIComponent(value)}`)
    .join("&");

  // 构建最终的 URL
  const url =
    apiPrefix + "role_projects/" + (queryParams ? `?${queryParams}` : "");

  return request({
    url,
    method: "get",
    query,
  });
}

// 封装所有的API接口
export function getProjectRoles(query) {
  // 从 query 对象中过滤出非空的属性
  const queryParams = Object.entries(query)
    .filter(([key, value]) => value !== null && value !== "")
    .map(([key, value]) => `${key}=${encodeURIComponent(value)}`)
    .join("&");

  // 构建最终的 URL
  const url =
    apiPrefix + "project_roles/" + (queryParams ? `?${queryParams}` : "");

  return request({
    url,
    method: "get",
    query,
  });
}

// 封装所有的API接口
export function getRoleManagedProjects(query) {
  // 从 query 对象中过滤出非空的属性
  const queryParams = Object.entries(query)
    .filter(([key, value]) => value !== null && value !== "")
    .map(([key, value]) => `${key}=${encodeURIComponent(value)}`)
    .join("&");

  // 构建最终的 URL
  const url =
    apiPrefix +
    "get_role_managed_projects/" +
    (queryParams ? `?${queryParams}` : "");

  return request({
    url,
    method: "get",
    query,
  });
}

// 封装所有的API接口
export function getUserOwnProjects(query) {
  // 从 query 对象中过滤出非空的属性
  const queryParams = Object.entries(query)
    .filter(([key, value]) => value !== null && value !== "")
    .map(([key, value]) => `${key}=${encodeURIComponent(value)}`)
    .join("&");

  // 构建最终的 URL
  const url =
    apiPrefix +
    "get_user_own_projects/" +
    (queryParams ? `?${queryParams}` : "");

  return request({
    url,
    method: "get",
    query,
  });
}

// 封装所有的API接口
export function updatePermission(query) {
  // 从 query 对象中过滤出非空的属性
  const queryParams = Object.entries(query)
    .filter(([key, value]) => value !== null && value !== "")
    .map(([key, value]) => `${key}=${encodeURIComponent(value)}`)
    .join("&");

  // 构建最终的 URL
  const url =
    apiPrefix +
    "update_role_project_permission/" +
    (queryParams ? `?${queryParams}` : "");

  return request({
    url,
    method: "post",
    query,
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
    method: "options",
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

// 封装所有的API接口
export function downloadInvalid(query) {
  // 从 query 对象中过滤出非空的属性
  const queryParams = Object.entries(query)
    .filter(([key, value]) => value !== null && value !== "")
    .map(([key, value]) => `${key}=${encodeURIComponent(value)}`)
    .join("&");

  // 构建最终的 URL
  const url =
    apiPrefix + "download_invalid/" + (queryParams ? `?${queryParams}` : "");

  return request({
    url,
    method: "get",
    query,
  });
}

// 封装所有的API接口
export function downloadXML(query) {
  // 从 query 对象中过滤出非空的属性
  const queryParams = Object.entries(query)
    .filter(([key, value]) => value !== null && value !== "")
    .map(([key, value]) => `${key}=${encodeURIComponent(value)}`)
    .join("&");

  // 构建最终的 URL
  const url =
    apiPrefix + "download_xml/" + (queryParams ? `?${queryParams}` : "");

  return request({
    url,
    method: "get",
    query,
  });
}

// 封装所有的API接口
export function directXmlGeneration(query) {
  // 从 query 对象中过滤出非空的属性
  const queryParams = Object.entries(query)
    .filter(([key, value]) => value !== null && value !== "")
    .map(([key, value]) => `${key}=${encodeURIComponent(value)}`)
    .join("&");

  // 构建最终的 URL
  const url =
    apiPrefix +
    "direct_xml_generation/" +
    (queryParams ? `?${queryParams}` : "");

  return request({
    url,
    method: "post",
    query,
  });
}

export function directXmlTransform(formData) {
  // 确保传入的是 FormData 对象（前端调用时需创建）
  if (!(formData instanceof FormData)) {
    throw new Error(
      "The parameter must be a FormData object, used for handling file uploads"
    );
  }

  return request({
    url: apiPrefix + "direct_xml_transform/",
    method: "post",
    data: formData, // 直接传递 FormData 对象
    // 不要手动设置 Content-Type，让浏览器自动处理
    headers: {
      "Content-Type": undefined, // 让浏览器自动处理
    },
  });
}

export function directXmlUpload(formData, query) {
  // 确保传入的是 FormData 对象（前端调用时需创建）
  if (!(formData instanceof FormData)) {
    throw new Error(
      "The parameter must be a FormData object, used for handling file uploads"
    );
  }
  // 从 query 对象中过滤出非空的属性
  const queryParams = Object.entries(query)
    .filter(([key, value]) => value !== null && value !== "")
    .map(([key, value]) => `${key}=${encodeURIComponent(value)}`)
    .join("&");

  return request({
    url:
      apiPrefix + "direct_xml_upload/" + (queryParams ? `?${queryParams}` : ""),
    method: "post",
    data: formData,
    query,
    headers: {
      "Content-Type": undefined, // 让浏览器自动处理
    },
  });
}

// 封装所有的API接口
export function cloneProject(query) {
  // 从 query 对象中过滤出非空的属性
  const queryParams = Object.entries(query)
    .filter(([key, value]) => value !== null && value !== "")
    .map(([key, value]) => `${key}=${encodeURIComponent(value)}`)
    .join("&");

  // 构建最终的 URL
  const url =
    apiPrefix + "clone_project/" + (queryParams ? `?${queryParams}` : "");

  return request({
    url,
    method: "post",
    query,
  });
}

// 封装所有的API接口
export function getCloneProgress(query) {
  // 从 query 对象中过滤出非空的属性
  const queryParams = Object.entries(query)
    .filter(([key, value]) => value !== null && value !== "")
    .map(([key, value]) => `${key}=${encodeURIComponent(value)}`)
    .join("&");

  // 构建最终的 URL
  const url =
    apiPrefix + "get_clone_progress/" + (queryParams ? `?${queryParams}` : "");

  return request({
    url,
    method: "get",
    query,
  });
}

// 封装所有的API接口
export function cancelClone(query) {
  // 从 query 对象中过滤出非空的属性
  const queryParams = Object.entries(query)
    .filter(([key, value]) => value !== null && value !== "")
    .map(([key, value]) => `${key}=${encodeURIComponent(value)}`)
    .join("&");

  // 构建最终的 URL
  const url =
    apiPrefix + "cancel_clone/" + (queryParams ? `?${queryParams}` : "");

  return request({
    url,
    method: "post",
    query,
  });
}

export function getUploadProgress(params) {
  return request({
    url: apiPrefix + "upload_progress/",
    method: "get",
    params: params,
  });
}

// ========== 新增：备份项目接口 ==========
export function backupProject(query) {
  // 从 query 对象中过滤出非空的属性
  const queryParams = Object.entries(query)
    .filter(([key, value]) => value !== null && value !== "")
    .map(([key, value]) => `${key}=${encodeURIComponent(value)}`)
    .join("&");

  // 构建最终的 URL
  const url =
    apiPrefix + "backup_project/" + (queryParams ? `?${queryParams}` : "");

  return request({
    url,
    method: "post",
    query,
  });
}

// ========== 新增：获取指定项目的备份接口 ==========
export function getBackupProject(query) {
  // 从 query 对象中过滤出非空的属性
  const queryParams = Object.entries(query)
    .filter(([key, value]) => value !== null && value !== "")
    .map(([key, value]) => `${key}=${encodeURIComponent(value)}`)
    .join("&");

  // 构建最终的 URL
  const url =
    apiPrefix + "get_backup_project/" + (queryParams ? `?${queryParams}` : "");

  return request({
    url,
    method: "get",
    query,
  });
}

// ========== 新增：项目版本回退到备份接口 ==========
export function rollbackToBackup(query) {
  // 从 query 对象中过滤出非空的属性
  const queryParams = Object.entries(query)
    .filter(([key, value]) => value !== null && value !== "")
    .map(([key, value]) => `${key}=${encodeURIComponent(value)}`)
    .join("&");

  // 构建最终的 URL
  const url =
    apiPrefix + "rollback_to_backup/" + (queryParams ? `?${queryParams}` : "");

  return request({
    url,
    method: "post",
    query,
  });
}

// ========== 新增：备份项目接口 ==========
export function retainSelectedAcars(query) {
  // 从 query 对象中过滤出非空的属性
  const queryParams = Object.entries(query)
    .filter(([key, value]) => value !== null && value !== "")
    .map(([key, value]) => `${key}=${encodeURIComponent(value)}`)
    .join("&");

  // 构建最终的 URL
  const url =
    apiPrefix +
    "retain_selected_acars/" +
    (queryParams ? `?${queryParams}` : "");

  return request({
    url,
    method: "OPTIONS",
    query,
  });
}

export function getProjectGraphData(query) {
  // 从 query 对象中过滤出非空的属性
  const queryParams = Object.entries(query)
    .filter(([key, value]) => value !== null && value !== "")
    .map(([key, value]) => `${key}=${encodeURIComponent(value)}`)
    .join("&");

  // 构建最终的 URL
  const url =
    apiPrefix + "graph_data/" + (queryParams ? `?${queryParams}` : "");

  return request({
    url,
    method: "get",
    query,
  });
}

export function compareProject(query) {
  // 从 query 对象中过滤出非空的属性
  const queryParams = Object.entries(query)
    .filter(([key, value]) => value !== null && value !== "")
    .map(([key, value]) => `${key}=${encodeURIComponent(value)}`)
    .join("&");

  // 构建最终的 URL
  const url =
    apiPrefix +
    "compare_project_json/" +
    (queryParams ? `?${queryParams}` : "");

  return request({
    url,
    method: "post",
    query,
  });
}

// ========== 新增：AI操作接口 ==========
export function promptToConfig(query) {
  // 从 query 对象中过滤出非空的属性
  const queryParams = Object.entries(query)
    .filter(([key, value]) => value !== null && value !== "")
    .map(([key, value]) => `${key}=${encodeURIComponent(value)}`)
    .join("&");

  // 构建最终的 URL
  const url =
    apiPrefix + "prompt_to_config/" + (queryParams ? `?${queryParams}` : "");

  return request({
    url,
    method: "post",
    query,
  });
}

// created on 2024/07/09
// author:flylongwang
// introduce:参数format表中参数内容
import request from "@/api/Interceptor.js"; // 导入已经写好的拦截器
// import request from "@/api/request.js";

// 封装所有的API接口
export function formatInfoGet() {
  return request({
    url: "/getFormat/getInfo.php",
    method: "get",
  });
}

export function formatInfoInsert(data) {
  return request({
    url: "/getFormat/insertInfo.php",
    method: "post",
    data,
  });
}

export function formatInfoDelete(data) {
  return request({
    url: "/getFormat/deleteInfo.php",
    method: "post",
    data,
  });
}

export function formatInfoUpdate(data) {
  return request({
    url: "/getFormat/updateInfo.php",
    method: "post",
    data,
  });
}

export function parameterInfoGet(data) {
  return request({
    url: "/getFormat/getParameterInfo.php",
    method: "post",
    data,
  });
}

export function parameterInfoUpdate(data) {
  return request({
    url: "/getFormat/updateParameterInfo.php",
    method: "post",
    data,
  });
}

export function multiParameterInfoUpdate(data) {
  return request({
    url: "/getFormat/updateMultiParameterInfo.php",
    method: "post",
    data,
  });
}

export function formatXMLGet() {
  return request({
    url: "/getFormat/getFormatXML.php",
    method: "get",
  });
}

export function formatXMLPost(data) {
  return request({
    url: "/getFormat/postFormatXML.php",
    method: "post",
    data,
  });
}

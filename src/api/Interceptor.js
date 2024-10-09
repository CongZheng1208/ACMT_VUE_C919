// created on 2023/07/22
// author:flylongwang
// introduce:API封装前置

import axios from 'axios' // 原生的axios
// 用来拦截用的
// axios.defaults.headers.post["Content-Type"] = "application/json;charset=utf-8";
// 创建一个单例
const http = axios.create({
  // baseURL: "http://localhost:8000/acmt/php/",
  baseURL: 'http://127.0.0.1:8000/',
  // baseURL:'./php',
  timeout: 5000 // 响应时间
})
// 拦截器  -请求拦截
// http.interceptors.request.use(config=>{
//   //部分接口需要token
//   let token=localStorage.getItem('token');
//   if(token){
//     config.headers.token=token;
//   }
//   return config;
// },err=>{
//   return Promise.reject(err)
// })

// 拦截器  -响应拦截
// http.interceptors.response.use(res=>{
//   if(res.data.code===2000){
//     return Promise.resolve(res.data)
//   }else{
//     return Promise.reject(res.data)
//   }
// },err=>{
//   return Promise.reject(err)
// });

// 整体导出
export default http

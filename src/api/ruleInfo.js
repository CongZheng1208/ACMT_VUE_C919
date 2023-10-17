// created on 2023/07/22
// author:flylongwang
// introduce:rule的相关功能API封装

import request from '@/api/Interceptor.js'// 导入已经写好的拦截器
// 封装所有的API接口
export function ruleLibrary(params) {
  return request({
    url: '/getInfo/ruleLibrary.php',
    method: 'get',
    params
  })
}

export function ruleToTask(params) {
  return request({
    url: '/getInfo/ruletotask.php',
    method: 'get',
    params
  })
}

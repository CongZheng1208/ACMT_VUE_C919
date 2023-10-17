// created on 2023/07/22
// author:flylongwang
// introduce:用于请求生成XML所需的所有数据

import request from '@/api/Interceptor.js'// 导入已经写好的拦截器
// 封装所有的API接口
export function parameterTo767XML(data) {
  return request({
    // 未定XML和bin，同时保留
    url: '/tobin/toPYbin.php',
    method: 'post',
    data
  })
}

export function parameterToFile(data) {
  return request({
    url: '/tobin/tobin.php',
    method: 'post',
    data
  })
}

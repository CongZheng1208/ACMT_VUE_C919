// created on 2023/07/22
// author:flylongwang
// introduce:参数获取等相关功能API封装

import request from '@/api/Interceptor.js'// 导入已经写好的拦截器

// 封装所有的API接口
export function parameterGet(data) {
  return request({
    url: '/getInfo/getInfo.php',
    method: 'post',
    data
  })
}


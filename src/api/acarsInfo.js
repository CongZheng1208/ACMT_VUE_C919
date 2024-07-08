// created on 2023/09/12
// author:flylongwang
// introduce:查询数据库中的acars报文内容

import request from '@/api/Interceptor.js'// 导入已经写好的拦截器
// 实现对数据库中的插入功能
export function acarsInfoInsert(data) {
  return request({
    url: '/getAcarsInfo/insertInfo.php',
    method: 'post',
    data
  })
}

// 实现数据库中的查询功能
export function acarsInfoSelect(data) {
  return request({
    url: '/getAcarsInfo/selectInfo.php',
    method: 'post',
    data
  })
}

// 实现数据库中的更新功能
export function acarsInfoUpdate(data) {
  return request({
    url: '/getAcarsInfo/updateInfo.php',
    method: 'post',
    data
  })
}

// 实现数据库中的删除功能
export function acarsInfoDelete(data) {
  return request({
    url: '/getAcarsInfo/deleteInfo.php',
    method: 'post',
    data
  })
}

// 实现数据库的导入功能
export function acarsImportInfo(data) {
  return request({
    url: '/getAcarsInfo/importInfo.php',
    method: 'post',
    data
  })
}

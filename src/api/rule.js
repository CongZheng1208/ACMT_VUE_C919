import request from '@/utils/request'

export const apiPrefix = 'http://127.0.0.1:8000/api/system/rule/'

export function getRules(query) {
  return request({
    url: apiPrefix + `?page=${query.page}&limit=${query.limit}`,
    method: 'get',
    query
  })
}

export function addRule(obj) {
  return request({
    url: apiPrefix,
    method: 'post',
    data: obj
  })
}

export function updateRule(obj) {
  return request({
    url: apiPrefix + obj.id + '/',
    method: 'put',
    data: obj
  })
}

export function deleteRule(id) {
  return request({
    url: apiPrefix + id + '/',
    method: 'delete',
    data: { id }
  })
}

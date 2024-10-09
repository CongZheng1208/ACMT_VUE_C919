import request from '@/utils/request'

export const apiPrefix = 'http://127.0.0.1:8000/api/system/project/'

export function getProjects(query) {
  return request({
    url: apiPrefix + `?page=${query.page}&limit=${query.limit}`,
    method: 'get',
    query
  })
}

// export function getProjects(query) {
//   return request({
//     url: apiPrefix,
//     method: "get",
//     query,
//   });
// }

export function addProject(obj) {
  return request({
    url: apiPrefix,
    method: 'post',
    data: obj
  })
}

export function updateProject(obj) {
  return request({
    url: apiPrefix + obj.id + '/',
    method: 'put',
    data: obj
  })
}

export function deleteProject(id) {
  return request({
    url: apiPrefix + id + '/',
    method: 'delete',
    data: { id }
  })
}

import request from '@/utils/request'

export const apiPrefix = 'http://127.0.0.1:8000/api/system/role/'

export function getRoles(query) {
  return request({
    url: apiPrefix + `?page=${query.page}&limit=${query.limit}`,
    method: 'get',
    query
  })
}

export function addRole(obj) {
  return request({
    url: apiPrefix,
    method: 'post',
    data: obj
  })
}

export function updateRole(obj) {
  return request({
    url: apiPrefix + obj.id + '/',
    method: 'put',
    data: obj
  })
}

export function deleteRole(id) {
  return request({
    url: apiPrefix + id + '/',
    method: 'delete',
    data: { id }
  })
}

export function getRoutes() {
  return request({
    url: '/vue-element-admin/routes',
    // url: "http://localhost:8000/api/system/menu/web_router/",
    method: 'get'
  })
}

export function getRolePremission(query) {
  return request({
    url: `http://127.0.0.1:8000/api/system/role_menu_button_permission/get_role_premission/?role=${query.role}`,
    method: 'get',
    query
    // params: query,
  })
}

export function setRolePremission(roleId, data) {
  return request({
    url: `http://127.0.0.1:8000/api/system/role_menu_button_permission/${roleId}/set_role_premission/`,
    method: 'put',
    data
  })
}

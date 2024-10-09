import request from '@/utils/request'
export const apiPrefix = 'http://127.0.0.1:8000/api/system/user/'

export function getCaptcha() {
  return request({
    url: '/api/captcha/',
    method: 'get'
  })
}
export function login(params) {
  return request({
    url: '/api/login/',
    method: 'post',
    data: params
  })
}

export function getUserInfo() {
  return request({
    url: '/api/system/user/user_info/',
    method: 'get'
  })
}

export function getSystemMenu(params) {
  return request({
    url: 'http://127.0.0.1:8000/api/system/menu/web_router/',
    method: 'get',
    params
  })
}

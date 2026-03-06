import Cookies from 'js-cookie'

/**
 * window.localStorage 浏览器永久缓存
 * @method set 设置永久缓存
 * @method get 获取永久缓存
 * @method remove 移除永久缓存
 * @method clear 移除全部永久缓存
 */

/**
 * window.sessionStorage 浏览器临时缓存
 * @method set 设置临时缓存
 * @method get 获取临时缓存
 * @method remove 移除临时缓存
 * @method clear 移除全部临时缓存
 */
const Session = {
  // 设置临时缓存
  set: function(key, val) {
    if (key === 'token') return Cookies.set(key, val)
    window.sessionStorage.setItem(key, JSON.stringify(val))
  },
  // 获取临时缓存
  get: function(key) {
    if (key === 'token') return Cookies.get(key)
    const json = window.sessionStorage.getItem(key)
    return JSON.parse(json)
  },
  // 移除临时缓存
  remove: function(key) {
    if (key === 'token') return Cookies.remove(key)
    window.sessionStorage.removeItem(key)
  },
  // 移除全部临时缓存
  clear: function() {
    Cookies.remove('token')
    window.sessionStorage.clear()
  }
}

export default Session

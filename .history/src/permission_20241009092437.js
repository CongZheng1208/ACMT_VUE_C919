import router from './router'
import store from './store'
import { Message } from 'element-ui'
import NProgress from 'nprogress' // progress bar
import 'nprogress/nprogress.css' // progress bar style
import { getToken } from '@/utils/auth' // get token from cookie
import getPageTitle from '@/utils/get-page-title'

import { getSystemMenu } from '@/api/login'
import {
  generateRoutesFromBackendData,
  insertChildrenToParent
} from '@/utils/route'
import { resetRouter } from '@/router/index'

NProgress.configure({ showSpinner: false }) // NProgress Configuration

const whiteList = ['/login', '/auth-redirect'] // no redirect whitelist

router.beforeEach(async(to, from, next) => {
  // start progress bar
  NProgress.start()

  // set page title
  document.title = getPageTitle(to.meta.title)

  const hasToken = 'admin-token'
  if (hasToken) {
    next()

    // 每次页面刷新调用，根据后端返回路由信息，生成路由表
    const res = await getSystemMenu()
    const routerConfig = generateRoutesFromBackendData(res.data)
    const backendRoutes = insertChildrenToParent(routerConfig)

    store.commit('permission/SET_ROUTES', backendRoutes)
    resetRouter(backendRoutes)

    const accessRoutes = await store.dispatch('permission/generateRoutes')
    router.addRoutes(accessRoutes)
  }
})

router.afterEach(() => {
  // finish progress bar
  NProgress.done()
})

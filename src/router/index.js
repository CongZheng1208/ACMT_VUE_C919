import Vue from 'vue'
import Router from 'vue-router'
import parametersBus from '@/views/parametersBus/index'
import derivedparameters from '@/views/derivedparameters/index'
import acmfHome from '@/views/acmf/home'
import acmfRule from '@/views/acmf/rule'
import acmfTask from '@/views/acmf/task'
import ruleEditPage from '@/views/acmf/rule/EditPage'
import taskEditPage from '@/views/acmf/task/EditPage'
import acars from '@/views/acars'
import acarsFormat from '@/views/acarsFormat'
import roleManagement from '@/views/roleManagement'
import userManagement from '@/views/userManagement'
import projectManagement from '@/views/projectManagement'

Vue.use(Router)

/* Layout */
import Layout from '@/layout'

/* Router Modules */

/**
 * Note: sub-menu only appear when route children.length >= 1
 * Detail see: https://panjiachen.github.io/vue-element-admin-site/guide/essentials/router-and-nav.html
 *
 * hidden: true                   if set true, item will not show in the sidebar(default is false)
 * alwaysShow: true               if set true, will always show the root menu
 *                                if not set alwaysShow, when item has more than one children route,
 *                                it will becomes nested mode, otherwise not show the root menu
 * redirect: noRedirect           if set noRedirect will no redirect in the breadcrumb
 * name:'router-name'             the name is used by <keep-alive> (must set!!!)
 * meta : {
    roles: ['admin','editor']    control the page roles (you can set multiple roles)
    title: 'title'               the name show in sidebar and breadcrumb (recommend set)
    icon: 'svg-name'/'el-icon-x' the icon show in the sidebar
    noCache: true                if set true, the page will no be cached(default is false)
    affix: true                  if set true, the tag will affix in the tags-view
    breadcrumb: false            if set false, the item will hidden in breadcrumb(default is true)
    activeMenu: '/example/list'  if set path, the sidebar will highlight the path you set
  }
 */

/**
 * constantRoutes
 * a base page that does not have permission requirements
 * all roles can be accessed
 */

export const constantRoutes = [
  {
    path: '/redirect',
    component: Layout,
    hidden: true,
    children: [
      {
        path: '/redirect/:path(.*)',
        component: () => import('@/views/redirect/index')
      }
    ]
  },
  {
    path: '/login',
    component: () => import('@/views/login/index'),
    hidden: true
  },
  {
    path: '/auth-redirect',
    component: () => import('@/views/login/auth-redirect'),
    hidden: true
  },
  {
    path: '/404',
    component: () => import('@/views/error-page/404'),
    hidden: true
  },
  {
    path: '/401',
    component: () => import('@/views/error-page/401'),
    hidden: true
  },
  {
    path: '/',
    component: Layout,
    redirect: '/dashboard',
    children: [
      {
        path: 'dashboard',
        component: () => import('@/views/dashboard/index'),
        name: 'Dashboard',
        meta: { title: 'Dashboard', icon: 'dashboard', affix: true }
      }
    ]
  },
  {
    path: '/parametersbus',
    component: Layout,
    children: [
      {
        path: 'index',
        component: () => import('@/views/parametersBusNew/index'),
        name: 'Bus Parameters',
        meta: { title: 'Bus Parameters', icon: 'list', noCache: true }
      }
    ]
  },
  {
    path: '/derivedparameters',
    component: Layout,
    redirect: '/profile/index',
    hidden: true,
    children: [
      {
        path: 'index',
        component: () => import('@/views/profile/index'),
        name: 'Profile',
        meta: { title: 'Profile', icon: 'user', noCache: true }
      }
    ]
  }
]
export const dynamicRoutes = [
  {
    path: '/',
    name: '/',
    component: () => import('@/views/redirect/index'),
    redirect: '/home',
    meta: {
      isKeepAlive: true
    },
    children: []
  }
]
/**
 * asyncRoutes
 * the routes that need to be dynamically loaded based on user roles
 */
export const asyncRoutes = [
  // {
  //   id: 3,
  //   parent: null,
  //   path: "/acmf",
  //   children: [
  //     {
  //       id: 4,
  //       parent: 3,
  //       path: "home",
  //       componentTest: "@/views/acmf/home",
  //       name: "Home",
  //       hidden: false,
  //       meta: {
  //         title: "Home",
  //         icon: "",
  //         noCache: false,
  //         affix: false,
  //       },
  //       component: parametersBus,
  //     },
  //     {
  //       id: 5,
  //       parent: 3,
  //       path: "rule",
  //       componentTest: "@/views/acmf/rule",
  //       name: "Rule",
  //       hidden: false,
  //       meta: {
  //         title: "Rule",
  //         icon: "",
  //         noCache: false,
  //         affix: false,
  //       },
  //       component: parametersBus,
  //     },
  //     {
  //       id: 6,
  //       parent: 3,
  //       path: "task",
  //       componentTest: "@/views/acmf/task",
  //       name: "Task",
  //       hidden: false,
  //       meta: {
  //         title: "Task",
  //         icon: "",
  //         noCache: false,
  //         affix: false,
  //       },
  //       component: parametersBus,
  //     },
  //     {
  //       id: 7,
  //       parent: 3,
  //       path: "editrule",
  //       componentTest: "@/views/acmf/rule/EditPage",
  //       name: "EditRule",
  //       hidden: false,
  //       meta: {
  //         title: "EditRule",
  //         icon: "",
  //         noCache: true,
  //         affix: false,
  //       },
  //       component: parametersBus,
  //     },
  //     {
  //       id: 8,
  //       parent: 3,
  //       path: "editTask",
  //       componentTest: "@/views/acmf/task/EditPage",
  //       name: "EditTask",
  //       hidden: false,
  //       meta: {
  //         title: "EditTask",
  //         icon: "",
  //         noCache: true,
  //         affix: false,
  //       },
  //       component: parametersBus,
  //     },
  //   ],
  //   meta: {
  //     title: "ACMF",
  //     icon: "el-icon-document",
  //     noCache: false,
  //     affix: false,
  //   },
  // },
  // {
  //   id: 9,
  //   parent: null,
  //   path: "/acars",
  //   children: [
  //     {
  //       id: 10,
  //       parent: 9,
  //       path: "acarsReport",
  //       componentTest: "@/views/acars",
  //       name: "Acars Report",
  //       hidden: false,
  //       meta: {
  //         title: "Acars Report",
  //         icon: "",
  //         noCache: false,
  //         affix: false,
  //       },
  //       component: parametersBus,
  //     },
  //     {
  //       id: 11,
  //       parent: 9,
  //       path: "acarsFormat",
  //       componentTest: "@/views/acarsFormat",
  //       name: "Acars Format",
  //       hidden: false,
  //       meta: {
  //         title: "Acars Format",
  //         icon: "",
  //         noCache: false,
  //         affix: false,
  //       },
  //       component: parametersBus,
  //     },
  //   ],
  //   meta: {
  //     title: "Acars",
  //     icon: "el-icon-reading",
  //     noCache: false,
  //     affix: false,
  //   },
  // },
  // {
  //   id: 12,
  //   parent: null,
  //   path: "/userManagement",
  //   children: [
  //     {
  //       id: 13,
  //       parent: 12,
  //       path: "roleManagement",
  //       componentTest: "@/views/roleManagement",
  //       name: "Role Management",
  //       hidden: false,
  //       meta: {
  //         title: "Role Management",
  //         icon: "",
  //         noCache: false,
  //         affix: false,
  //       },
  //       component: parametersBus,
  //     },
  //     {
  //       id: 14,
  //       parent: 12,
  //       path: "userManagement",
  //       componentTest: "@/views/userManagement",
  //       name: "User Management",
  //       hidden: false,
  //       meta: {
  //         title: "User Management",
  //         icon: "",
  //         noCache: false,
  //         affix: false,
  //       },
  //       component: parametersBus,
  //     },
  //   ],
  //   meta: {
  //     title: "Management",
  //     icon: "el-icon-setting",
  //     noCache: false,
  //     affix: false,
  //   },
  // },
  // {
  //   id: 15,
  //   parent: null,
  //   path: "/parameters",
  //   component: Layout,
  //   children: [
  //     {
  //       id: 1,
  //       parent: 15,
  //       path: "parametersbus",
  //       componentTest: "@/views/parametersBus/index",
  //       name: "Bus Parameters",
  //       hidden: false,
  //       meta: {
  //         title: "Bus Parameters",
  //         icon: "",
  //         noCache: false,
  //         affix: false,
  //       },
  //       component: parametersBus,
  //     },
  //     {
  //       id: 2,
  //       parent: 15,
  //       path: "derivedparameters",
  //       componentTest: "@/views/derivedparameters/index",
  //       name: "Derived Parameters",
  //       hidden: false,
  //       meta: {
  //         title: "Derived Parameters",
  //         icon: "",
  //         noCache: false,
  //         affix: false,
  //       },
  //       component: derivedparameters,
  //     },
  //   ],
  //   meta: {
  //     title: "Parameters",
  //     icon: "list",
  //     noCache: false,
  //     affix: false,
  //   },
  // },

  // {
  //   path: "/parameters1",
  //   component: Layout,
  //   name: "Parameters",
  //   meta: {
  //     title: "Parameters",
  //     icon: "list",
  //   },
  //   children: [
  //     {
  //       path: "parametersbus",
  //       component: parametersBus,
  //       name: "Bus Parameters",
  //       meta: { title: "Bus Parameters", noCache: true },
  //     },
  //     {
  //       path: "derivedparameters",
  //       component: derivedparameters,
  //       name: "Derived Parameters",
  //       meta: {
  //         title: "Derived Parameters",
  //         noCache: true,
  //       },
  //     },
  //   ],
  // },
  // {
  //   path: "/acmf",
  //   component: Layout,
  //   name: "ACMF",
  //   meta: {
  //     title: "ACMF",
  //     icon: "el-icon-document",
  //   },
  //   children: [
  //     {
  //       path: "home",
  //       component: () => import("@/views/acmf/home"),
  //       name: "Home",
  //       meta: { title: "Home", noCache: true },
  //     },
  //     {
  //       path: "rule",
  //       component: () => import("@/views/acmf/rule"),
  //       name: "Rule",
  //       meta: { title: "Rule", noCache: true },
  //     },
  //     {
  //       path: "task",
  //       component: () => import("@/views/acmf/task"),
  //       name: "Task",
  //       meta: { title: "Task", noCache: true },
  //     },
  //     {
  //       path: "editrule",
  //       component: () => import("@/views/acmf/rule/EditPage"),
  //       name: "EditRule",
  //       hidden: true,
  //       meta: { title: "EditRule", noCache: false, breadcrumb: false },
  //     },
  //     {
  //       path: "editTask",
  //       component: () => import("@/views/acmf/task/EditPage"),
  //       name: "EditTask",
  //       hidden: true,
  //       meta: { title: "EditTask", noCache: false, breadcrumb: false },
  //     },
  //   ],
  // },
  // {
  //   path: "/acars",
  //   component: Layout,
  //   name: "ACARS",
  //   meta: {
  //     title: "Acars",
  //     icon: "el-icon-reading",
  //   },
  //   children: [
  //     {
  //       path: "acarsReport",
  //       component: () => import("@/views/acars"),
  //       name: "Acars Report",
  //       meta: { title: "Acars Report", noCache: true },
  //     },
  //     {
  //       path: "acarsFormat",
  //       component: () => import("@/views/acarsFormat"),
  //       name: "Acars Format",
  //       meta: { title: "Acars Format", noCache: true },
  //     },
  //   ],
  // },
  // {
  //   path: "/userManagement",
  //   component: Layout,
  //   name: "Management",
  //   meta: {
  //     title: "Management",
  //     icon: "el-icon-setting",
  //   },
  //   children: [
  //     {
  //       path: "roleManagement",
  //       component: () => import("@/views/roleManagement"),
  //       name: "roleManagement",
  //       meta: { title: "Role Management", noCache: true },
  //     },
  //     {
  //       path: "userManagement",
  //       component: () => import("@/views/userManagement"),
  //       name: "userManagement",
  //       meta: { title: "User Management", noCache: true },
  //     },
  //   ],
  // },
  //   // 404 page must be placed at the end !!!
  { path: '*', redirect: '/404', hidden: true }
]

// 定义一个字典来映射组件名称与实际组件
const componentDictionary = {
  parametersBus,
  derivedparameters,
  acmfHome,
  acmfRule,
  acmfTask,
  ruleEditPage,
  taskEditPage,
  acars,
  acarsFormat,
  roleManagement,
  userManagement,
  projectManagement
  // 其他组件
}

const createRouter = () =>
  new Router({
    // mode: 'history', // require service support
    scrollBehavior: () => ({ y: 0 }),
    routes: constantRoutes
  })

// 创建一个新的变量来保存 router 对象
const router = createRouter()

// 导出重置路由函数
export function resetRouter(routes) {
  if (routes) {
    // 预加载所有使用到的组件
    routes.forEach((route) => {
      route.component = Layout
      route.children.forEach((child) => {
        if (child.componentTest) {
          child.component = componentDictionary[child.componentTest]
        }
      })
    })

    // 创建新的路由实例
    const newRouter = new Router({
      // mode: 'history', // require service support
      scrollBehavior: () => ({ y: 0 }),
      routes: routes // 使用传入的新路由配置
    })

    asyncRoutes.length = 0 // 清空数组
    asyncRoutes.push(...routes)
    console.log('clear routes is used, and asyncRoutes is:', asyncRoutes)

    // 更新现有的路由实例
    Vue.use(Router) // 使用Vue.use()来注册Router插件
    router.matcher = newRouter.matcher // 更新router的matcher，这样就更新了路由
  } else {
    const newRouter = createRouter()
    router.matcher = newRouter.matcher
  }
}

export default router

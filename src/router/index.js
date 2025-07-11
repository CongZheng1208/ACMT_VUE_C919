import Vue from "vue";
import Router from "vue-router";
// import parametersBus from "@/views/parametersBus/index";
import parametersBusNew from "@/views/parametersBusNew/index";
import derivedparameters from "@/views/derivedParametersNew/index";
import editderivedparameters from "@/views/derivedparameters/index";
import configuration from "@/views/configuration/index";
import acmfHome from "@/views/acmf/home";
import acmfRule from "@/views/acmf/rule";
import acmfTask from "@/views/acmf/task";
import ruleEditPage from "@/views/acmf/rule/EditPage";
import taskEditPage from "@/views/acmf/task/EditPageNew";
import acars from "@/views/acars";
import acarsFormat from "@/views/acarsFormat";
import roleManagement from "@/views/roleManagement";
import userManagement from "@/views/userManagement";
import projectManagement from "@/views/projectManagement";

Vue.use(Router);

/* Layout */
import Layout from "@/layout";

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
    path: "/redirect",
    component: Layout,
    hidden: true,
    children: [
      {
        path: "/redirect/:path(.*)",
        component: () => import("@/views/redirect/index"),
      },
    ],
  },
  {
    path: "/login",
    component: () => import("@/views/login/index"),
    hidden: true,
  },
  {
    path: "/auth-redirect",
    component: () => import("@/views/login/auth-redirect"),
    hidden: true,
  },
  {
    path: "/404",
    component: () => import("@/views/error-page/404"),
    hidden: true,
  },
  {
    path: "/401",
    component: () => import("@/views/error-page/401"),
    hidden: true,
  },
  {
    path: "/",
    component: Layout,
    redirect: "/login",
  },
  {
    path: "/projectManagement",
    component: Layout,
    children: [
      {
        path: "index",
        component: () => import("@/views/projectManagement/index"),
        name: "Project Management",
        meta: {
          // title: "Project Management",
          title: "Home",
          icon: "el-icon-s-grid",
          noCache: true,
        },
      },
    ],
  },
  // {
  //   path: "/userManagement",
  //   component: Layout,
  //   children: [
  //     {
  //       path: "index",
  //       component: () => import("@/views/roleManagement/index"),
  //       name: "Role Management",
  //     },
  //     {
  //       path: "index",
  //       component: () => import("@/views/userManagement/index"),
  //       name: "User Management",
  //     },
  //   ],
  //   meta: {
  //     title: "Management",
  //     icon: "el-icon-s-grid",
  //     noCache: true,
  //   },
  // },
  {
    path: "/profile",
    component: Layout,
    hidden: true,
    children: [
      {
        path: "index",
        component: () => import("@/views/profile/index"),
        name: "Profile",
        meta: { title: "Profile", icon: "user", noCache: true },
      },
    ],
  },
];
export const dynamicRoutes = [
  {
    path: "/",
    name: "/",
    component: () => import("@/views/redirect/index"),
    redirect: "/home",
    meta: {
      isKeepAlive: true,
    },
    children: [],
  },
];
/**
 * asyncRoutes
 * the routes that need to be dynamically loaded based on user roles
 */
export const asyncRoutes = [
  // 404 page must be placed at the end !!!
  { path: "*", redirect: "/404", hidden: true },
];

// 定义一个字典来映射组件名称与实际组件
const componentDictionary = {
  // parametersBus,
  parametersBusNew,
  derivedparameters,
  acmfHome,
  acmfRule,
  configuration,
  acmfTask,
  ruleEditPage,
  taskEditPage,
  acars,
  acarsFormat,
  roleManagement,
  userManagement,
  projectManagement,
  editderivedparameters,
  // 其他组件
};

const createRouter = () =>
  new Router({
    scrollBehavior: () => ({ y: 0 }),
    routes: constantRoutes,
  });

// 创建一个新的变量来保存 router 对象
const router = createRouter();

// 导航守卫
router.beforeEach((to, from, next) => {
  const currentPath = to.path;

  // 判断当前路径
  if (currentPath === "/") {
    next("/parametersBus/index"); // 根路径重定向
    return; // 确保之后的代码不再执行
  }

  // 检查页面是否是刷新
  const navigationEntries = performance.getEntriesByType("navigation");
  const isPageReload =
    navigationEntries.length > 0 && navigationEntries[0].type === "Reload";

  // 刷新时的导航逻辑
  if (isPageReload && to.path !== "/parametersBus/index") {
    next("/parametersBus/index");
    return; // 确保之后的代码不再执行
  }

  next(); // 继续导航
});

// 导出重置路由函数
export function resetRouter(routes) {
  if (routes) {
    routes.forEach((route) => {
      route.component = Layout;
      route.children.forEach((child) => {
        if (child.componentTest) {
          child.component = componentDictionary[child.componentTest];
        }
      });
    });

    const newRouter = new Router({
      scrollBehavior: () => ({ y: 0 }),
      routes: routes, // 使用传入的新路由配置
    });

    asyncRoutes.length = 0; // 清空数组
    asyncRoutes.push(...routes);

    // 更新现有的路由实例
    Vue.use(Router); // 使用Vue.use()来注册Router插件
    router.matcher = newRouter.matcher; // 更新router的matcher
  } else {
    const newRouter = createRouter();
    router.matcher = newRouter.matcher;
  }
}

export default router;

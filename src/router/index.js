import Vue from "vue";
import Router from "vue-router";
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
    path: "/homePage",
    component: Layout,
    children: [
      {
        path: "index",
        component: () => import("@/views/homePage/index"),
        name: "Home Page",
        meta: {
          title: "Home Page",
          icon: "el-icon-s-grid",
          noCache: true,
        },
      },
    ],
  },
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
  {
    path: "/operationLog",
    component: Layout,
    hidden: true,
    children: [
      {
        path: "index",
        component: () => import("@/views/operationLog/index"),
        name: "Operation Log",
        meta: { title: "OperationLog", icon: "user", noCache: true },
      },
    ],
  },
  // 新增：统一的带projectId的父路由（备用）
  {
    path: "/:projectId",
    component: Layout,
    props: true,
    hidden: true, // 不在侧边栏显示
    children: [],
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

export const asyncRoutes = [{ path: "*", redirect: "/404", hidden: true }];

// 定义组件字典
const componentDictionary = {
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
};

const createRouter = () =>
  new Router({
    scrollBehavior: () => ({ y: 0 }),
    routes: constantRoutes,
  });

const router = createRouter();

// 优化导航守卫
// 导航守卫
router.beforeEach((to, from, next) => {
  // -------------------------- 核心配置 --------------------------
  // 1. 需要projectId的页面路径（纯路径，不含projectId）
  const needProjectIdPaths = [
    '/parametersBus/index',
    '/derivedparameters/index',
    '/acmf/home',
    '/acmf/rule',
    '/acmf/task',
    '/configuration/index',
    '/acars/index',
    '/acarsFormat/index'
  ];

  // 2. 无需projectId的白名单页面
  const whiteList = [
    '/login',
    '/auth-redirect',
    '/401',
    '/404',
    '/homePage/index',
    '/profile/index',
    '/operationLog/index'
  ];

  // -------------------------- 工具函数 --------------------------
  // 提取纯路径（移除开头的projectId）
  const getPurePath = (path) => {
    // 匹配 /{数字/字符串}/{剩余路径} 格式，提取剩余路径
    const match = path.match(/^\/[^/]+(\/.*)$/);
    return match ? match[1] : path;
  };

  // 判断当前路径是否需要projectId
  const isNeedProjectId = (path) => {
    const purePath = getPurePath(path);
    return needProjectIdPaths.includes(purePath);
  };

  // 获取projectId（优先级：路由参数 > sessionStorage）
  const getProjectId = (to) => {
    return to.params.projectId || sessionStorage.getItem('project_id');
  };

  // -------------------------- 核心逻辑 --------------------------
  const currentPath = to.path;
  const projectId = getProjectId(to);
  const purePath = getPurePath(currentPath);
  const needProjectId = isNeedProjectId(currentPath);

  // 1. 白名单页面直接放行
  if (whiteList.includes(currentPath) || whiteList.includes(purePath)) {
    next();
    return;
  }

  // 2. 根路径处理
  if (currentPath === '/') {
    if (projectId) {
      // 有projectId则跳转到默认带projectId的页面
      next(`/${projectId}/parametersBus/index`);
    } else {
      // 无projectId跳转到登录页
      next('/login');
    }
    return;
  }

  // 3. 页面刷新处理
  const navigationEntries = performance.getEntriesByType('navigation');
  const isPageReload = navigationEntries.length > 0 && navigationEntries[0].type === 'Reload';

  if (isPageReload) {
    if (needProjectId) {
      if (projectId) {
        // 刷新时：需要projectId且有projectId，检查路径格式是否正确
        if (!currentPath.startsWith(`/${projectId}`)) {
          // 路径格式错误，重定向到正确格式
          next(`/${projectId}${purePath}`);
        } else {
          next();
        }
      } else {
        // 刷新时：需要projectId但无projectId，跳转到登录页
        next('/login');
      }
    } else {
      // 刷新时：不需要projectId的页面直接放行
      next();
    }
    return;
  }

  // 4. 正常导航：需要projectId的页面处理
  if (needProjectId) {
    if (projectId) {
      // 有projectId，检查路径格式
      if (to.params.projectId) {
        // 路由参数中已有projectId，直接放行
        next();
      } else {
        // 路由参数中无projectId，补充后跳转
        next(`/${projectId}${purePath}`);
      }
    } else {
      // 无projectId，跳转到登录页或首页
      next('/login');
    }
    return;
  }

  // 5. 其他情况直接放行
  next();
});

// 修复resetRouter函数
export function resetRouter(routes) {
  if (routes) {
    routes.forEach((route) => {
      route.component = Layout;

      // 处理需要projectId的路由
      if (route.needProjectId) {
        // 确保path以/:projectId开头
        if (!route.path.startsWith("/:projectId")) {
          route.path = `/:projectId/${route.path.replace(/^\//, "")}`;
        }
        route.props = true; // 开启props传参
      }

      // 处理子路由
      if (route.children && route.children.length) {
        route.children.forEach((child) => {
          if (child.componentTest) {
            child.component = componentDictionary[child.componentTest];
          }
          // 子路由如果需要projectId，也开启props
          if (child.meta?.needProjectId) {
            child.props = true;
          }
        });
      }
    });

    const newRouter = new Router({
      scrollBehavior: () => ({ y: 0 }),
      routes: [...constantRoutes, ...routes], // 合并常量路由和动态路由
    });

    asyncRoutes.length = 0;
    asyncRoutes.push(...routes);

    router.matcher = newRouter.matcher;
  } else {
    const newRouter = createRouter();
    router.matcher = newRouter.matcher;
  }
}

export default router;

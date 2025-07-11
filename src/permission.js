import router from "./router";
import store from "./store";
import NProgress from "nprogress"; // progress bar
import "nprogress/nprogress.css"; // progress bar style
import getPageTitle from "@/utils/get-page-title";

import { getSystemMenu } from "@/api/login";
import {
  generateRoutesFromBackendData,
  insertChildrenToParent,
} from "@/utils/route";
import { resetRouter } from "@/router/index";

NProgress.configure({ showSpinner: false }); // NProgress Configuration

// const whiteList = ['/login', '/auth-redirect'] // no redirect whitelist

router.beforeEach(async (to, from, next) => {
  // start progress bar
  NProgress.start();

  // set page title
  document.title = getPageTitle(to.meta.title);

  const hasToken = "admin-token";
  if (hasToken) {
    next();

    // 每次页面刷新调用，根据后端返回路由信息，生成路由表
    const res = await getSystemMenu();
    let filteredData;
    const currentRoute = router.currentRoute.fullPath;

    // 判断当前页面路由
    if (
      currentRoute &&
      (currentRoute.includes("projectManagement") ||
        currentRoute.includes("userManagement"))
    ) {
      // 如果当前路由包含 projectManagement 或 userManagement，则只返回 id 为 12、13 和 14 的对象
      filteredData = res.data.filter(
        (item) => item.id === 105 || item.id === 13 || item.id === 14
      );
    } else {
      // 否则，调用后端接口以获取所有路由
      filteredData = res.data;
      // filteredData = res.data.filter(
      //   (item) => item.id !== 12 && item.id !== 13 && item.id !== 14
      // );
    }

    const routerConfig = generateRoutesFromBackendData(filteredData);
    //const routerConfig = generateRoutesFromBackendData(res.data);
    const backendRoutes = insertChildrenToParent(routerConfig);

    store.commit("permission/SET_ROUTES", backendRoutes);
    resetRouter(backendRoutes);

    const accessRoutes = await store.dispatch("permission/generateRoutes");

    // console.log("accessRoutes", accessRoutes);
    router.addRoutes(accessRoutes);
  }
});

router.afterEach(() => {
  // finish progress bar
  NProgress.done();
});

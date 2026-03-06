import Vue from "vue";
import Cookies from "js-cookie";

import "normalize.css/normalize.css"; // a modern alternative to CSS resets

import Element from "element-ui";
import "./styles/element-variables.scss";
import "@/styles/global.scss"; // 刚才创建的全局样式文件
import enLang from "element-ui/lib/locale/lang/en"; // 如果使用中文语言包请默认支持，无需额外引入，请删除该依赖

import "@/styles/index.scss"; // global css

import App from "./App";
import store from "./store";
import router from "./router";

import "./icons"; // icon
import "./permission"; // permission control
import "./utils/error-log"; // error log

import * as filters from "./filters"; // global filters

// import { library } from "@fortawesome/fontawesome-svg-core";
// import { faHome } from "@fortawesome/free-solid-svg-icons";
// import { FontAwesomeIcon } from "@fortawesome/vue-fontawesome";

// library.add(faHome);

// Vue.component("font-awesome-icon", FontAwesomeIcon);

// vuelidate插件
import Vuelidate from "vuelidate";
Vue.use(Vuelidate);

import "@/assets/css/tailwind.css";

import axios from "axios";

// 开发环境api：127.0.0.1:80/
axios.defaults.baseURL = "http://127.0.0.1:8000";
// axios.defaults.baseURL = "http://127.0.0.1:80";

// 内网部署Linux环境api：10.11.54.52:80/
// axios.defaults.baseURL = "http://10.11.54.52:80/acmt/";
Vue.prototype.$axios = axios;

/**
 * If you don't want to use mock-server
 * you want to use MockJs for mock api
 * you can execute: mockXHR()
 *
 * Currently MockJs will be used in the production environment,
 * please remove it before going online ! ! !
 */
if (process.env.NODE_ENV === "production") {
  const { mockXHR } = require("../mock");
  mockXHR();
}

Vue.use(Element, {
  size: Cookies.get("size") || "mini", // set element-ui default size
  locale: enLang, // 如果使用中文，无需设置，请删除
});

// register global utility filters
Object.keys(filters).forEach((key) => {
  Vue.filter(key, filters[key]);
});

Vue.config.productionTip = false;

new Vue({
  el: "#app",
  router,
  beforeCreate() {
    Vue.prototype.$bus = this;
  },
  store,
  render: (h) => h(App),
  mounted: () => document.dispatchEvent(new Event("x-app-rendered")),
});

# ACMT Tools C919

# 一、项目简介

ACMT Tools 前端基于 [vue-element-admin](https://github.com/PanJiaChen/vue-element-admin) 二次开发，是 ACMT 集成应用系统的前端交互层，负责与后端 Django 服务通信，为用户提供直观、高效的操作界面，支撑 ACARS 报文生成、参数配置、用户管理等核心业务场景。

前端整体采用 Vue 生态技术栈，结合 Element UI 组件库构建页面，通过 axios 实现前后端数据交互，配合路由守卫、权限控制等机制，保障系统的安全性和易用性。

# 二、主要功能

## 2.1 核心业务功能

- ACARS Report 管理：支持 ACARS 报文的新建、编辑、预览、生成及导出操作。

- 参数管理：包含 Parameters（基础参数）、Derived Parameters（衍生参数）的配置、公式编辑、校验及维护。

- 规则与任务管理：支持 Rules（规则）、Tasks（任务）的新建、配置、执行及状态监控。

- 用户与权限管理：实现用户注册、登录、个人信息修改，角色分配及权限精细化控制（页面权限、按钮权限）。

## 2.2 系统基础功能

- 路由导航：动态侧边栏（支持多级路由）、面包屑导航、标签页（Tags-view）切换。

- 全局配置：主题切换、语言切换（预留）、屏幕全屏、回到顶部等便捷操作。

- 异常处理：401（未授权）、404（页面不存在）等错误页面，请求异常统一提示。

- 数据交互：请求拦截、响应拦截，统一处理接口请求、错误提示及 Token 验证。

## 2.3 页面展示

图 1：ACMT Tools 系统首页

图 2：参数配置与计算页面

# 三、技术栈

| 技术/工具  | 版本   | 说明                                                 |
| ---------- | ------ | ---------------------------------------------------- |
| Vue        | 2.6.10 | 前端核心框架，用于构建用户界面                       |
| Element UI | 2.7.0  | Vue 组件库，提供丰富的页面组件（表格、表单、弹窗等） |
| axios      | 1.6.7  | HTTP 请求库，用于前后端数据交互                      |
| vue-router | 3.x    | Vue 路由管理工具，实现页面跳转与路由守卫             |
| vuex       | 3.x    | Vue 状态管理工具，存储全局状态（如用户信息、权限）   |
| Mock.js    | latest | 模拟数据生成工具，用于开发环境接口模拟               |
| Docker     | latest | 容器化部署工具，用于前端项目打包与部署               |

# 四、快速开始

## 4.1 运行环境要求

- Node.js：v14+（推荐 v14.17.0）

- npm：v6+ 或 yarn：v1.22+

- Docker：latest（用于容器化运行）

- Docker Compose：latest

- 浏览器：Chrome、Firefox、Edge 最新版本（不支持 IE 浏览器）

## 4.2 本地开发环境启动

1. 确保本地已安装 Node.js、npm/yarn 及相关依赖。

2. 进入前端项目目录：
   `cd /path/to/ACMT_Tools/frontend`

3. 安装前端依赖：`# 使用 npm
   npm install

# 或使用 yarn

yarn install`注：若安装依赖失败，可尝试清除 npm 缓存后重新安装：`npm cache clean --force`

4. 启动开发服务器：
   `# 使用 npm
   npm run dev

# 或使用 yarn

yarn dev`

5. 访问前端：启动成功后，浏览器会自动打开 [http://localhost:9527](http://localhost:9527)（默认端口，可在配置文件中修改）。

## 4.3 Docker 容器启动（推荐）

1. 确保本地已安装 Docker 和 Docker Compose。

2. 进入项目根目录：
   `cd /path/to/ACMT_Tools`

3. 启动 Docker 容器（包含前端、后端、数据库）：`docker-compose -f acmt_build_docker_compose.yml up`

4. 访问前端：在浏览器中打开 [http://localhost:9527](http://localhost:9527)（端口可在 docker-compose 文件中配置）。

# 五、部署项目

前端部署支持两种方式：Docker 容器化部署（推荐）和静态文件部署（适用于 FIDAB 环境）。

## 5.1 Docker 容器化部署（Linux 服务器）

1. 环境要求：Linux 服务器架构为 x86_64（64 位 Intel/AMD 架构），已安装 Docker 和 Docker Compose。

2. 打包前端 Docker 镜像：
   `# 进入项目根目录
   cd /path/to/ACMT_Tools

# 打包前端镜像

docker save -o acmt-frontend-app.tar acmt-frontend-app:latest`

3. 转移镜像与项目文件：

   - 压缩项目根目录为 ACMT_Tools.zip。

   - 将压缩包、acmt-frontend-app.tar 及其他相关镜像（后端、数据库）复制到 Linux 服务器并解压。

4. 加载镜像并启动容器：
   `# 加载前端镜像
   docker load -i acmt-frontend-app.tar

# 启动所有容器（包含前端、后端、数据库）

docker-compose -f acmt_deployment_docker_compose.yml up -d --build`

5. 访问前端：打开浏览器访问[http://10.11.53.158:9527](http://10.11.53.158:9527)（地址和端口根据服务器配置调整）。

## 5.2 静态文件部署（FIDAB 环境）

1. 构建前端静态文件：
   `# 进入前端目录
   cd /path/to/ACMT_Tools/frontend

# 构建生产环境静态文件

npm run build:prod`构建完成后，会生成 `dist` 目录，包含所有前端静态资源（HTML、CSS、JS、图片等）。

2. 部署静态文件：将`dist` 目录下的所有文件复制到 FIDAB 环境的指定目录，配置 FIDAB 静态资源访问路径，即可通过 FIDAB 访问前端。

# 六、目录结构

```bash
frontend                          # 前端服务代码根目录
├── Dockerfile                   # 前端 Docker 构建文件（用于容器化）
├── dist                         # 前端构建输出目录（静态文件，部署用）
├── package.json                 # 项目依赖配置、脚本命令
├── vue.config.js                # Vue 项目配置（端口、代理、构建配置等）
├── .env.development             # 开发环境配置（API 地址、端口等）
├── .env.production              # 生产环境配置（API 地址、端口等）
├── src                          # 源代码目录
│   ├── main.js                  # 入口文件（初始化 Vue 实例、路由、Vuex 等）
│   ├── App.vue                  # 根组件
│   ├── router                   # 路由配置目录
│   │   ├── index.js             # 路由定义、路由守卫配置
│   │   └── permission.js        # 权限控制逻辑
│   ├── store                    # Vuex 状态管理目录
│   │   ├── index.js             # 状态管理入口
│   │   └── modules              # 模块划分（用户、权限、系统配置等）
│   ├── api                      # 接口请求目录
│   │   ├── index.js             # axios 实例配置（请求/响应拦截）
│   │   ├── acars.js             # ACARS 相关接口
│   │   ├── user.js              # 用户/角色相关接口
│   │   └── parameter.js         # 参数相关接口
│   ├── views                    # 页面组件目录（按业务模块划分）
│   │   ├── login                # 登录页面
│   │   ├── homePage             # 系统首页
│   │   ├── acars                # ACARS 报文相关页面
│   │   ├── parametersBusNew     # 基础参数页面
│   │   ├── derivedParametersNew # 衍生参数页面
│   │   ├── acmf                 # 规则、任务相关页面
│   │   ├── userManagement       # 用户管理页面
│   │   └── roleManagement       # 角色管理页面
│   ├── components               # 公共组件目录
│   │   ├── common               # 通用组件（按钮、表单、表格等）
│   │   └── business             # 业务组件（参数编辑、报文预览等）
│   ├── assets                   # 静态资源目录
│   │   ├── css                  # 样式文件
│   │   ├── img                  # 图片资源
│   │   └── icons                # 图标资源
│   ├── utils                    # 工具函数目录
│   │   ├── request.js           # 封装 axios 请求
│   │   ├── auth.js              # 权限相关工具（Token 存储、验证）
│   │   └── index.js             # 通用工具函数（格式化、校验等）
│   └── permission.js            # 全局权限控制逻辑
└── Img                          # 文档展示图片目录
    ├── MainPage.jpg             # 首页展示图
    └── CalculatePage.jpg        # 计算页面展示图
```

# 七、核心配置说明

## 7.1 环境配置（.env 文件）

前端支持多环境配置，通过 `.env.development`（开发环境）和 `.env.production`（生产环境）文件区分，核心配置如下：

```javascript
# .env.development（开发环境）
VUE_APP_BASE_API = '/api'          # 后端 API 基础路径（本地代理用）
VUE_APP_PORT = 9527                # 前端开发端口
VUE_APP_TITLE = 'ACMT Tools'       # 系统标题

# .env.production（生产环境）
VUE_APP_BASE_API = 'http://10.11.53.158:8000/api' # 后端 API 实际地址
VUE_APP_TITLE = 'ACMT Tools'       # 系统标题
```

## 7.2 路由配置（src/router/index.js）

路由配置包含常量路由（无需权限）和动态路由（需权限控制），核心说明：

- 常量路由：登录页、401、404、首页等无需权限即可访问的页面。

- 动态路由：ACARS 报文、参数管理、用户管理等需要权限验证的页面，由后端返回的权限信息动态生成。

- 路由守卫：实现登录验证、权限校验、projectId 路由参数处理（详见路由守卫配置）。

## 7.3 axios 配置（src/api/index.js）

封装 axios 实例，实现请求/响应拦截，核心功能：

- 请求拦截：添加 Token 验证、设置请求头、统一请求参数格式。

- 响应拦截：统一处理接口错误（401 未授权、500 服务器错误等）、提取响应数据。

- 基础配置：设置超时时间、基础 API 路径、请求格式（JSON）。

## 7.4 权限配置

前端权限控制基于后端返回的用户角色和权限列表，实现：

- 页面权限：未授权用户无法访问受限页面，自动跳转至登录页。

- 按钮权限：根据用户权限动态显示/隐藏页面中的操作按钮（如新增、编辑、删除）。

- 路由守卫：在路由跳转前校验用户权限，确保无权限用户无法访问受限路由。

# 八、常见问题与解决方案

## 8.1 本地开发时，接口请求失败

- 检查后端服务是否启动，API 地址是否正确（配置在 .env.development 中）。

- 检查跨域配置：确保 vue.config.js 中配置了正确的代理，解决跨域问题。

- 检查 Token 是否有效：登录后查看 localStorage 中是否有 token，若失效需重新登录。

## 8.2 页面跳转后，URL 中出现 :projectId 占位符

原因：跳转时未使用实际的 projectId 值，直接使用了路由占位符。

解决方案：跳转前从 sessionStorage 中获取 projectId，拼接完整路径：

```javascript
const projectId = sessionStorage.getItem("project_id");
this.$router.push(`/${projectId}/parametersbus/acarsFormat`);
```

## 8.3 打包后静态文件访问失败

- 检查 vue.config.js 中 publicPath 配置，生产环境需设置为正确的静态资源路径。

- 确保部署时，dist 目录下的所有文件都正确复制到服务器指定目录。

- 检查服务器 Nginx/Apache 配置，确保静态资源能够正常访问。

## 8.4 浏览器兼容性问题

系统不支持 IE 浏览器，建议使用 Chrome、Firefox、Edge 最新版本，避免出现样式错乱、功能异常等问题。

# 九、开发规范

## 9.1 代码规范

- 组件命名：使用 PascalCase 命名（如 AcarsReport.vue），公共组件前缀统一为 Common（如 CommonButton.vue）。

- 方法命名：使用 camelCase 命名（如 getUserInfo()），事件处理方法前缀为 handle（如 handleSubmit()）。

- 代码格式：使用 ESLint 规范代码格式，执行 `npm run lint` 可检查代码格式，`npm run lint -- --fix` 可自动修复。

## 9.2 接口规范

- 接口请求统一封装在 src/api 目录下，按业务模块划分文件（如 acars.js、user.js）。

- 接口命名：使用 camelCase 命名，前缀说明请求类型（如 getAcarsList()、postAcarsReport()）。

- 异常处理：所有接口请求需添加异常捕获，统一提示错误信息，避免页面崩溃。

# 十、许可证

该项目前端部分遵循[MIT 许可证](https://www.doubao.cn)。

# 十一、联系信息

如有前端相关问题，请联系开发团队：zczlzco@gmail.com

> （注：文档部分内容可能由 AI 生成）

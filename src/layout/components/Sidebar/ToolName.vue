<template>
  <div class="sidebar-logo-container"
       :class="{ 'collapse': collapse }">
    <transition name="sidebarLogoFade">
      <!-- 折叠状态：仅图标 -->
      <router-link v-if="collapse"
                   key="collapse"
                   class="sidebar-logo-link"
                   to="/homePage/index">
        <img v-if="!logo"
             src="@/assets/comac.png"
             class="sidebar-logo" />
      </router-link>
      <!-- 展开状态：图标 + 强制换行的项目名称 -->
      <router-link v-else
                   key="expand"
                   class="sidebar-logo-link"
                   to="/homePage/index">
        <img v-if="!logo"
             src="@/assets/comac.png"
             class="sidebar-logo" />
        <div class="sidebar-title-wrap">
          <span class="sidebar-title">{{ project_name }}</span>
        </div>
      </router-link>
    </transition>
  </div>
</template>
<script>
import { getProjects } from '@/api/project'
// 1. 确保导入 router 实例（路径需与你的项目实际路径一致）
import router from "@/router";

export default {
  name: 'SidebarName',
  data() {
    return {
      title: 'Parameter Config Tool',
      logo: 'https://wpimg.wallstcn.com/69a1c46c-eb1c-4b46-8bd4-e9e686ef5251.png',
      project_name: "Aircraft Condition Management Tools" // 初始值
    }
  },
  props: {
    collapse: {
      type: Boolean,
      required: true
    }
  },
  computed: {
    currentProjectId() {
      return this.$store.getters.project_id || sessionStorage.getItem('project_id');
    }
  },
  watch: {
    // 2. 监听路由变化（Vue 内置 $route，无需手动监听 router.currentRoute）
    '$route.fullPath'(newPath) {
      this.handleRouteChange(newPath); // 路由变化时执行判断逻辑
    },
    // 原有：监听 projectId 变化，更新项目名
    currentProjectId: {
      immediate: true,
      handler(newId, oldId) {
        if (newId === oldId) return;
        // 先判断当前路由，再决定是否调用接口
        this.handleRouteChange(this.$route.fullPath, newId);
      }
    }
  },
  created() {
    // 3. 初始化时执行一次路由判断（确保页面加载就生效）
    const storedProjectId = sessionStorage.getItem('project_id');
    if (storedProjectId && storedProjectId !== this.$store.getters.project_id) {
      this.$store.dispatch('user/setProject', storedProjectId);
    }
    // 页面加载时触发路由判断
    this.handleRouteChange(this.$route.fullPath, this.currentProjectId);
  },
  methods: {
    // 4. 封装路由判断逻辑（复用性更高）
    handleRouteChange(currentPath, projectId) {
      // 判断路由是否包含 "homePage" 或 "userManagement"
      const isTargetRoute = currentPath.includes("homePage") || currentPath.includes("userManagement") || currentPath.includes("profile") || currentPath.includes("operationLog");

      if (isTargetRoute) {
        // 匹配目标路由：强制设置 project_name
        this.project_name = "Aircraft Condition Management Tools";
      } else {
        // 不匹配：调用接口获取真实项目名（使用传入的 projectId 或当前的 currentProjectId）
        projectId && this.fetchProjectName(projectId);
      }
    },
    // 原有：从接口获取项目名
    async fetchProjectName(projectId) {
      try {
        const response = await getProjects({ id: projectId });
        this.project_name = response?.data?.length ? response.data[0].name : "Unknown Project";
      } catch (e) {
        this.project_name = "Load Failed";
        console.error("Fetch project name error:", e);
      }
    }
  }
}
</script>
<style lang="scss" scoped>
/* 原有样式不变，此处省略 */
.sidebarLogoFade-enter-active {
  transition: opacity 1.5s;
}

.sidebarLogoFade-enter,
.sidebarLogoFade-leave-to {
  opacity: 0;
}


.sidebar-logo-container {
  position: relative;
  width: 100%;
  height: 60px;
  display: flex !important;
  align-items: center !important;
  background: #2b2b3a;
  padding: 0 8px;
  overflow: hidden;
  margin: 0;
  padding: 0;
  border: none;

  & .sidebar-logo-link {
    display: flex !important;
    align-items: center !important;
    height: 100%;
    width: 100%;
    padding: 0 8px;
    text-decoration: none;
    margin: 0;
    border: none;

    & .sidebar-logo {
      width: 32px !important;
      height: 32px !important;
      margin-right: 8px !important;
      object-fit: contain;
      flex-shrink: 0;
    }

    & .sidebar-title-wrap {
      display: block !important;
      flex-shrink: 1;
      max-width: calc(100% - 10px) !important;
      height: auto;
      margin: 0;
      padding: 0;

      & .sidebar-title {
        display: inline !important;
        color: #bfbfbf !important;
        font-weight: 600 !important;
        font-size: 14px !important;
        font-family: Avenir, Helvetica Neue, Arial, sans-serif !important;
        line-height: 1.4 !important;
        white-space: normal !important;
        word-wrap: break-word !important;
        word-break: break-all !important;
        overflow-wrap: break-word !important;
        margin: 0 !important;
        transition: all 0.3s ease;
        padding: 0 !important;
      }

      & .sidebar-title:hover {
        color: #c8a961 !important;

      }
    }
  }

  &.collapse {
    & .sidebar-title-wrap {
      display: none !important;
    }

    & .sidebar-logo {
      margin-right: 0 !important;
    }
  }
}

* {
  &:not(.sidebar-logo-container):not(.sidebar-logo-link):not(.sidebar-logo):not(.sidebar-title-wrap):not(.sidebar-title) {
    all: unset;
    box-sizing: border-box;
  }
}
</style>

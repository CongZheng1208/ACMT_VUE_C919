<template>
  <div class="sidebar-logo-container"
       :class="{ 'collapse': collapse }">
    <transition name="sidebarLogoFade">
      <router-link v-if="collapse"
                   key="collapse"
                   class="sidebar-logo-link"
                   to="/">
        <img v-if="logo"
             src="@/assets/logo.png"
             class="sidebar-logo-collapse">
        <h1 v-else
            class="sidebar-title"> C O M A C </h1>
      </router-link>
      <router-link v-else
                   key="expand"
                   class="sidebar-logo-link"
                   to="/">
        <img v-if="logo"
             src="@/assets/logo.png"
             class="sidebar-logo">
        <h1 class="sidebar-title">C O M A C</h1>
      </router-link>
    </transition>
  </div>
</template>
<script>
export default {
  name: 'SidebarLogo',
  props: {
    collapse: {
      type: Boolean,
      required: true
    }
  },
  data() {
    return {
      title: 'Vue Element Admin',
      logo: 'https://wpimg.wallstcn.com/69a1c46c-eb1c-4b46-8bd4-e9e686ef5251.png'
    }
  }
}
</script>
<style lang="scss" scoped>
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
  height: 50px;
  line-height: 50px;
  background: #2b2b3a;
  padding-left: 6px;
  overflow: hidden;

  & .sidebar-logo-link {
    height: 100%;
    width: 100%;

    & .sidebar-logo-collapse {
      width: 32px;
      height: 22px;
      vertical-align: middle;
      margin: 12px 12px 12px 5px;
    }

    & .sidebar-logo {
      width: 32px;
      height: 22px;
      vertical-align: middle;
      margin: 12px;
    }

    & .sidebar-title {
      display: inline-block;
      margin: 0;
      color: #bfbfbf;
      font-weight: 1000;
      line-height: 50px;
      font-size: 14px;
      transition: all 0.3s ease;

      vertical-align: middle;
    }


    & .sidebar-title:hover {
      color: #c8a961;
    }
  }

  &.collapse {
    .sidebar-logo {
      margin-right: 0px;
    }
  }
}
</style>

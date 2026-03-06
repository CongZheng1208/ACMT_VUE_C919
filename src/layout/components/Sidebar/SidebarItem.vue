<template>
  <!-- 模板内容不变 -->
  <div v-if="!item.hidden">
    <template
              v-if="hasOneShowingChild(item.children, item) && (!onlyOneChild.children || onlyOneChild.noShowingChildren) && !item.alwaysShow">
      <app-link v-if="onlyOneChild.meta"
                :to="resolvePath(onlyOneChild.path)">
        <el-menu-item :index="resolvePath(onlyOneChild.path)"
                      :class="{ 'submenu-title-noDropdown': !isNest }">
          <item :icon="onlyOneChild.meta.icon || (item.meta && item.meta.icon)"
                :title="onlyOneChild.meta.title" />
        </el-menu-item>
      </app-link>
    </template>
    <el-submenu v-else
                ref="subMenu"
                :index="resolvePath(item.path)"
                popper-append-to-body>
      <template slot="title">
        <item v-if="item.meta"
              :icon="item.meta && item.meta.icon"
              :title="item.meta.title" />
      </template>
      <sidebar-item v-for="child in item.children"
                    :key="child.path"
                    :is-nest="true"
                    :item="child"
                    :base-path="resolvePath(child.path)"
                    class="nest-menu" />
    </el-submenu>
  </div>
</template>
<script>
// 脚本内容不变
import path from 'path'
import { isExternal } from '@/utils/validate'
import Item from './Item'
import AppLink from './Link'
import FixiOSBug from './FixiOSBug'

export default {
  name: 'SidebarItem',
  components: { Item, AppLink },
  mixins: [FixiOSBug],
  props: {
    item: { type: Object, required: true },
    isNest: { type: Boolean, default: false },
    basePath: { type: String, default: '' }
  },
  data() {
    this.onlyOneChild = null
    return {}
  },
  methods: {
    hasOneShowingChild(children = [], parent) {
      const showingChildren = children.filter(item => {
        if (item.hidden) return false
        this.onlyOneChild = item
        return true
      })
      if (showingChildren.length === 1) return true
      if (showingChildren.length === 0) {
        this.onlyOneChild = { ...parent, path: '', noShowingChildren: true }
        return true
      }
      return false
    },
    resolvePath(routePath) {
      if (isExternal(routePath)) return routePath
      if (isExternal(this.basePath)) return this.basePath
      return path.resolve(this.basePath, routePath)
    }
  }
}
</script>
<!-- 关键：移除 scoped，或保留 scoped 但使用 ::v-deep 加强穿透 -->
<style scoped>
/* 1. 菜单项默认样式 */
::v-deep .el-menu-item,
::v-deep .el-submenu__title {
  color: #bfbfbf !important;
  /* 文字默认颜色 */

  /* 背景默认颜色 */
  font-size: 14px;
}

/* 2. 菜单项 hover 状态 */
::v-deep .el-menu-item:hover,
::v-deep .el-submenu__title:hover {
  color: #c8a961 !important;
  /* hover 文字颜色 */

  /* hover 背景颜色 */
}

/* 3. 选中的菜单项样式 */
::v-deep .el-menu-item.is-active {
  color: #c8a961 !important;
  /* 选中文字颜色 */

  /* 选中背景颜色 */
  font-weight: bold;
}

/* 4. 子菜单展开时的标题样式 */
::v-deep .el-submenu.is-opened .el-submenu__title {
  color: #bfbfbf !important;
  /* 展开时文字颜色 */

  /* 展开时背景颜色 */
}

/* 5. 图标颜色（与文字颜色保持一致） */
::v-deep .el-menu-item i,
::v-deep .el-submenu__title i {
  color: #bfbfbf !important;
  /* 继承父元素的文字颜色 */
  margin-right: 8px;
}

/* 6. 嵌套菜单的样式调整（如果有多层菜单） */
::v-deep .nest-menu .el-menu-item {
  padding-left: 40px !important;
  /* 嵌套菜单缩进 */
}
</style>

<template>
  <div>
    <!-- 全局卡片容器：替换原有 config-page-container + el-card + main-card -->
    <div class="global-card">
      <!-- 全局卡片头部：替换原有 card-header -->
      <div class="global-card-header">
        <!-- 左侧：icon + 标题 -->
        <div class="card-header-left">
          <i class="el-icon-s-grid card-icon"></i>
          <h2 class="card-title">ROLE LIST</h2>
        </div>
        <!-- 右侧：新增角色按钮（使用全局新增按钮样式） -->
        <div class="card-header-right">
          <el-button class="btn-type-new"
                     icon="el-icon-circle-plus"
                     @click="handleAddRole">New Role</el-button>
        </div>
      </div>
      <!-- 全局卡片内容区域：替换原有 form-content -->
      <div class="global-card-body">
        <el-table :data="rolesList"
                  style="width: 100%; table-layout: fixed; z-index: 0;"
                  height="73vh">
          <el-table-column align="center"
                           fixed="left"
                           label="Role Name"
                           prop="name"
                           min-width="320">
          </el-table-column>
          <el-table-column align="center"
                           label="Role Key"
                           prop="key"
                           min-width="250">
          </el-table-column>
          <el-table-column align="center"
                           label="Update Time"
                           prop="update_datetime"
                           min-width="320">
          </el-table-column>
          <el-table-column align="center"
                           label="Create Time"
                           prop="create_datetime"
                           min-width="320">
          </el-table-column>
          <el-table-column align="center"
                           label="Modifier Name"
                           prop="modifier_name"
                           min-width="220">
          </el-table-column>
          <el-table-column align="center"
                           fixed="right"
                           min-width="700"
                           label="Operations">
            <template slot-scope="scope">
              <!-- 表格操作按钮组：使用全局表格按钮样式，统一紧凑布局 -->
              <div class="global-table-btn-group">
                <el-button size="small"
                           class="global-table-btn btn-type-primary"
                           icon="el-icon-edit"
                           @click="handleEdit(scope)">Edit</el-button>
                <el-button size="small"
                           class="global-table-btn btn-type-primary"
                           icon="el-icon-edit"
                           @click="handleProjectEdit(scope)">Permissions</el-button>
                <el-button size="small"
                           class="global-table-btn btn-type-danger"
                           icon="el-icon-delete"
                           @click="handleDelete(scope)">Delete</el-button>
              </div>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </div>
    <!-- 全局页尾：承载分页，替换原有 pageTail -->
    <div class="global-page-tail-right">
      <div class="tail-content-wrapper">
        <div class="tail-left-content">
        </div>
        <div class="tail-btn-group">
          <el-pagination background
                         layout="total, sizes, prev, pager, next, jumper"
                         :total="total"
                         :page-size="pageSize"
                         :page-sizes="[20, 50, 100]"
                         :current-page.sync="currentPage"
                         @size-change="handleSizeChange"
                         @current-change="handleCurrentChange" />
        </div>
      </div>
    </div>
    <!-- 角色新增/编辑对话框：复用全局样式，删除冗余内联样式 -->
    <el-dialog :visible.sync="dialogVisible"
               :title="dialogType === 'edit' ? 'Edit Role' : 'New Role'">
      <template slot="title">
        <div class="g-flex g-gap-8">
          <i class="el-icon-s-data card-icon"></i>
          <span class="g-text-title">{{ dialogType === 'edit' ? 'Edit Role' : 'New Role' }}</span>
        </div>
      </template>
      <el-form :model="role"
               label-width="120px"
               label-position="right">
        <el-form-item label="Name">
          <el-input v-model="role.name"
                    placeholder="Role Name" />
        </el-form-item>
        <el-form-item label="Key">
          <el-input v-model="role.key"
                    placeholder="Role Key" />
        </el-form-item>
      </el-form>
      <div class="g-flex g-flex-end g-gap-16">
        <el-button class="global-table-btn btn-type-info"
                   icon="el-icon-circle-close"
                   @click="dialogVisible = false">Cancel</el-button>
        <el-button class="global-table-btn btn-type-primary"
                   icon="el-icon-circle-check"
                   @click="confirmRole">Confirm</el-button>
      </div>
    </el-dialog>
    <!-- 角色权限配置对话框：复用全局样式 -->
    <el-dialog :visible.sync="dialogPremissionVisible"
               :title="'Configure Role Permissions'">
      <template slot="title">
        <div class="g-flex g-gap-8">
          <i class="el-icon-s-data card-icon"></i>
          <span class="g-text-title">Configure Role Permissions</span>
        </div>
      </template>
      <el-form :model="role"
               label-width="80px"
               label-position="left">
        <el-form-item label="Key">
          <el-input v-model="role.key"
                    placeholder="Role Key" />
        </el-form-item>
        <el-form-item label="Menus">
          <!-- 权限树：复用全局间距工具类，替换自定义 permission-tree 样式 -->
          <el-tree ref="tree"
                   show-checkbox
                   :data="routesData"
                   class="g-mb-20"
                   node-key="id"
                   :props="defaultProps" />
        </el-form-item>
      </el-form>
      <div class="g-flex g-flex-end g-gap-16">
        <el-button class="global-table-btn btn-type-info"
                   icon="el-icon-circle-close"
                   @click="dialogPremissionVisible = false">Cancel</el-button>
        <el-button class="global-table-btn btn-type-primary"
                   icon="el-icon-circle-check"
                   @click="confirmPremissionRole">Confirm</el-button>
      </div>
    </el-dialog>
    <!-- 项目权限配置对话框：复用全局样式 -->
    <el-dialog :visible.sync="dialogProjectVisible"
               :title="'Configure Project Permissions'"
               width="1200px">
      <template slot="title">
        <div class="g-flex g-gap-8">
          <i class="el-icon-s-data card-icon"></i>
          <span class="g-text-title">Configure Project Permissions</span>
        </div>
      </template>
      <!-- 表格容器：仅保留必要的滚动条样式，删除冗余布局样式 -->
      <div class="table-container">
        <el-table :data="projectsList"
                  style="width: 100%; table-layout: fixed;"
                  height="400px">
          <el-table-column label="Name"
                           sortable
                           :min-width="'120px'"
                           prop="name" />
          <el-table-column label="Time"
                           :min-width="'70px'"
                           prop="last_updated" />
          <el-table-column label="Permission"
                           :min-width="'70px'">
            <template slot-scope="scope">
              <el-select v-model="scope.row.permission"
                         size="small"
                         placeholder="Select permission">
                <el-option label="Unavailable"
                           value="unavailable"></el-option>
                <el-option label="Read-only"
                           value="read-only"></el-option>
                <el-option label="Write"
                           value="write"></el-option>
                <el-option label="Admin"
                           value="admin"></el-option>
              </el-select>
            </template>
          </el-table-column>
        </el-table>
      </div>
      <div class="g-flex g-flex-end g-gap-16 g-mt-10">
        <el-button class="global-table-btn btn-type-info"
                   icon="el-icon-circle-close"
                   @click="dialogProjectVisible = false">Cancel</el-button>
        <el-button class="global-table-btn btn-type-primary"
                   icon="el-icon-circle-check"
                   @click="confirmProjectRole">Confirm</el-button>
      </div>
    </el-dialog>
  </div>
</template>
<script>
import path from 'path'
import { deepClone } from '@/utils'
import { getRoles, addRole, deleteRole, updateRole, getRolePremission, setRolePremission } from '@/api/role'
import { getProjects, updateProject, getRoleProjects, updatePermission } from '@/api/project'

const defaultRole = {
  key: '',
  name: '',
  description: ''
}

export default {
  data() {
    return {
      role: Object.assign({}, defaultRole),
      routes: [],
      rawroutes: [],
      rolesList: [],
      checkList: [],
      projectsList: [],
      dialogVisible: false,
      dialogPremissionVisible: false,
      dialogProjectVisible: false,
      dialogType: 'new',
      checkStrictly: false,
      defaultProps: {
        children: 'children',
        label: 'label'
      },
      total: 0,
      pageSize: 20,
      currentPage: 1,
    }
  },
  computed: {
    routesData() {
      return this.routes
    }
  },
  created() {
    this.getRoles({
      page: 1,
      limit: 20
    })
  },
  methods: {
    fetchDataByPage() {
      this.getRoles({
        page: this.currentPage,
        limit: this.pageSize
      })
    },
    handleSizeChange(size) {
      this.pageSize = size
      this.fetchDataByPage()
    },
    handleCurrentChange(page) {
      this.currentPage = page
      this.fetchDataByPage()
    },
    async getRoles(params) {
      const res = await getRoles(params)
      this.rolesList = res.data
      this.total = res.total
    },
    generateRoutes(routes) {
      // 创建空数组用于存储转换后的路由数据
      const eltreeRoutes = []

      // 遍历原始路由数组
      routes.forEach(route => {
        // 创建新的路由对象，包含id和label属性
        const eltreeRoute = {
          id: route.id,
          label: route.name,
          isCheck: route.isCheck
        }

        if (route.isCheck) {
          this.checkList.push(route.id)
        }

        // 如果原始路由对象包含子菜单（menus），则递归生成子菜单数据并添加到eltreeRoute中
        if (route.menus && route.menus.length > 0) {
          eltreeRoute.children = this.generateRoutes(route.menus)
        }
        // 将生成的eltreeRoute添加到eltreeRoutes数组中
        eltreeRoutes.push(eltreeRoute)
      })
      // 返回转换后的Eltree格式的路由数组
      return eltreeRoutes
    },
    generateShuRoutes(routes, checkedKeys) {
      const res = []

      routes.forEach(route => {
        const node = {
          id: route.id,
          name: route.name,
          label: route.label,
          isCheck: checkedKeys.includes(route.id) // 根据节点id是否在checkedKeys中来设置isCheck属性
        }
        if ('menus' in route) {
          node.menus = this.generateShuRoutes(route.menus, checkedKeys) // 递归处理子节点
        } else {
          node.btns = route.btns
          node.columns = route.columns
        }
        res.push(node)
      })
      return res
    },
    handleAddRole() {
      this.role = Object.assign({}, defaultRole)
      this.dialogType = 'new'
      this.dialogVisible = true
    },
    handleEdit(scope) {
      this.dialogType = 'edit'
      this.dialogVisible = true
      this.checkStrictly = true
      this.role = deepClone(scope.row)
    },
    async handlePremissionEdit(scope) {
      this.role = deepClone(scope.row)
      this.checkList = []

      const data = await getRolePremission({ role: this.role.id })
      this.rawroutes = data.data
      this.routes = this.generateRoutes(this.rawroutes)
      this.dialogPremissionVisible = true

      this.setKeys(this.checkList)
    },
    async handleProjectEdit(scope) {
      this.role = deepClone(scope.row)
      this.projectsList = []

      const projects = await getRoleProjects({
        role: this.role.id
      });
      this.projectsList = projects.data.map(item => {
        // 复制 project_detail 对象并添加 permission 属性
        return {
          ...item.project_detail,
          permission: item.permission
        };
      });
      this.dialogProjectVisible = true
    },
    setKeys(checkList) {
      this.$nextTick(() => {
        if (this.$refs.tree) {
          this.$refs.tree.setCheckedKeys(checkList)
        }
      })
    },
    handleDelete({ $index, row }) {
      this.$confirm('Confirm to remove the role?', 'Warning', {
        confirmButtonText: 'Confirm',
        cancelButtonText: 'Cancel',
        type: 'warning'
      }).then(async () => {
        await deleteRole(row.id)
        this.rolesList.splice($index, 1)
        this.$message({
          type: 'success',
          message: 'Delete succed!'
        })
      })
        .catch(err => { console.error(err) })
    },
    async confirmRole() {
      const isEdit = this.dialogType === 'edit'
      if (isEdit) {
        await updateRole(this.role)
        for (let index = 0; index < this.rolesList.length; index++) {
          if (this.rolesList[index].key === this.role.key) {
            this.rolesList.splice(index, 1, Object.assign({}, this.role))
            break
          }
        }
      } else {
        const { data } = await addRole(this.role)
        this.role.key = data.key
        this.rolesList.push(this.role)
      }
      this.getRoles({
        page: this.currentPage,
        limit: this.pageSize
      })
      const { key, name } = this.role
      this.dialogVisible = false
      this.$notify({
        title: 'Success',
        dangerouslyUseHTMLString: true,
        message: `
            <div>Role Key: ${key}</div>
            <div>Role Name: ${name}</div>
          `,
        type: 'success'
      })
    },
    async confirmPremissionRole() {
      const checkedKeys = this.$refs.tree.getCheckedKeys()
      const shuroutes = this.generateShuRoutes(this.rawroutes, checkedKeys)
      await setRolePremission(this.role.id, shuroutes)
      this.dialogPremissionVisible = false
    },
    async confirmProjectRole() {
      console.log("this.projectsList:", this.projectsList);
      console.log("this.role.id:", this.role.id);

      // 存储所有请求的 Promise
      const requests = this.projectsList.map(project => {
        // 构建请求参数
        const params = {
          project_id: project.id,        // 项目ID
          role_id: this.role.id,         // 角色ID
          permission: project.permission // 权限设置
        };

        // 返回 API 请求 Promise
        return updatePermission(params);
      });

      try {
        // 并行发送所有请求并等待全部完成
        const results = await Promise.all(requests);

        // 检查所有请求是否成功
        const isAllSuccess = results.every(res => res.code === 2000);

        if (isAllSuccess) {
          this.$message.success('所有项目权限更新成功');
          this.dialogProjectVisible = false; // 关闭对话框
        } else {
          // 处理部分或全部失败的情况
          const failedCount = results.filter(res => res.code !== 2000).length;
          this.$message.error(`部分更新失败，共 ${failedCount} 个项目更新异常`);
        }
      } catch (error) {
        // 处理网络错误
        this.$message.error('网络请求出错，请重试');
        console.error('更新权限请求出错:', error);
      }
    },
    onlyOneShowingChild(children = [], parent) {
      let onlyOneChild = null
      const showingChildren = children.filter(item => !item.hidden)
      // When there is only one child route, the child route is displayed by default
      if (showingChildren.length === 1) {
        onlyOneChild = showingChildren[0]
        onlyOneChild.path = path.resolve(parent.path, onlyOneChild.path)
        return onlyOneChild
      }

      // Show parent if there are no child route to display
      if (showingChildren.length === 0) {
        onlyOneChild = { ...parent, path: '', noShowingChildren: true }
        return onlyOneChild
      }
      return false
    }
  }
}
</script>
<style lang="scss" scoped>
// 仅保留必要的局部微调样式（全局样式未覆盖的表格滚动条优化），删除所有冗余自定义样式
.table-container {
  max-height: 400px;
  overflow: hidden;
}
</style>

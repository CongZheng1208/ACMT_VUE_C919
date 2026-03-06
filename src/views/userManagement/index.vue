<template>
  <div>
    <!-- 全局卡片容器：替换原有 el-card + main-card -->
    <div class="global-card">
      <!-- 全局卡片头部：替换原有 card-header -->
      <div class="global-card-header">
        <!-- 左侧：icon + 标题 -->
        <div class="card-header-left">
          <i class="el-icon-s-grid card-icon"></i>
          <h2 class="card-title">USER LIST</h2>
        </div>
        <!-- 右侧：新增用户按钮（使用全局新增按钮样式） -->
        <div class="card-header-right">
          <el-button class="btn-type-new"
                     icon="el-icon-circle-plus"
                     @click="handleAddUser">New User</el-button>
        </div>
      </div>
      <!-- 全局卡片内容区域：替换原有 form-content -->
      <div class="global-card-body">
        <el-table :data="usersList"
                  style="width: 100%; table-layout: fixed; z-index: 0;"
                  height="73vh"
                  :default-sort="{ prop: 'id', order: 'descending' }">
          <el-table-column align="center"
                           label="User Name"
                           fixed="left"
                           prop="username"
                           sortable
                           min-width="280">
            <template slot-scope="scope"> {{ scope.row.username }} </template>
          </el-table-column>
          <el-table-column align="center"
                           label="Name"
                           prop="name"
                           sortable
                           min-width="220">
            <template slot-scope="scope"> {{ scope.row.name }} </template>
          </el-table-column>
          <el-table-column align="center"
                           label="Role"
                           min-width="280">
            <template slot-scope="scope">
              <el-tag v-for="role in scope.row.role_info"
                      :key="role.id"
                      :type="role.name === 'Manager' ? 'success' : ''"> {{ role.name }} </el-tag>
            </template>
          </el-table-column>
          <el-table-column align="center"
                           label="Gender"
                           min-width="190">
            <template slot-scope="scope"> {{ genderText(scope.row) }} </template>
          </el-table-column>
          <el-table-column align="center"
                           label="Email"
                           min-width="250">
            <template slot-scope="scope"> {{ scope.row.email }} </template>
          </el-table-column>
          <el-table-column align="center"
                           label="mobile"
                           min-width="220">
            <template slot-scope="scope"> {{ scope.row.mobile }} </template>
          </el-table-column>
          <el-table-column align="center"
                           fixed="right"
                           width="320"
                           label="Operations">
            <template slot-scope="scope">
              <!-- 表格操作按钮组：使用全局表格按钮样式 -->
              <div class="global-table-btn-group">
                <el-button size="small"
                           class="global-table-btn btn-type-primary"
                           icon="el-icon-edit"
                           @click="handleEdit(scope)">Edit</el-button>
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
    <!-- 对话框：复用全局 Element 美化样式，删除冗余内联样式 -->
    <el-dialog :visible.sync="dialogVisible"
               :title="dialogType === 'edit' ? 'Edit User' : 'New User'">
      <template slot="title">
        <div class="g-flex g-gap-8">
          <!-- 根据对话框类型显示不同图标（复用全局卡片icon样式） -->
          <i :class="dialogType === 'edit' ? 'el-icon-edit card-icon' : 'el-icon-plus card-icon'"></i>
          <!-- 标题复用全局文字样式 -->
          <span class="g-text-title"> {{ dialogType === 'edit' ? 'Edit User' : 'New User' }}</span>
        </div>
      </template>
      <el-form ref="dataForm"
               :model="user"
               :rules="formRules"
               label-width="120px">
        <el-form-item label="Account"
                      prop="username">
          <el-input v-model="user.username"
                    placeholder="Please enter username" />
        </el-form-item>
        <el-form-item v-if="dialogType === 'edit'"
                      label="Password"
                      prop="password">
          <el-button size="small"
                     class="global-table-btn btn-type-info"
                     @click="resetToDefaultPassword(user.id)">Reset Password</el-button>
        </el-form-item>
        <el-form-item v-else
                      label="Password"
                      prop="password">
          <el-input v-model="user.password"
                    type="password"
                    placeholder="Please enter your password" />
        </el-form-item>
        <el-form-item label="Name"
                      prop="name">
          <el-input v-model="user.name"
                    placeholder="Please enter your name" />
        </el-form-item>
        <el-form-item label="Role"
                      prop="role_info">
          <el-select v-model="user.role_ids"
                     :multiple="true"
                     placeholder="Please select your role">
            <el-option v-for="item in roleOptions"
                       :key="item.id"
                       :label="item.name"
                       :value="item.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="Mobile"
                      prop="mobile">
          <el-input v-model="user.mobile"
                    placeholder="Please enter your mobile number" />
        </el-form-item>
        <el-form-item label="Email"
                      prop="email">
          <el-input v-model="user.email"
                    placeholder="Please enter your email" />
        </el-form-item>
      </el-form>
      <div class="g-flex g-flex-end g-gap-16">
        <el-button class="global-table-btn btn-type-info"
                   icon="el-icon-circle-close"
                   @click="dialogVisible = false">Cancel</el-button>
        <el-button class="global-table-btn btn-type-primary"
                   icon="el-icon-circle-check"
                   @click="confirmUser">Confirm</el-button>
      </div>
    </el-dialog>
  </div>
</template>
<!-- 删除所有冗余自定义样式，仅保留空的 scoped 标签（如需局部样式可后续补充） -->
<style lang="scss" scoped>
// 所有样式已复用全局样式，此处无冗余内容，保留空标签保证组件样式隔离</style>
<script>
import path from 'path'
import { deepClone } from '@/utils'
import { getUsers, addUser, updateUser, deleteUser, resetToDefaultPassword } from '@/api/user'
import { getRoles } from '@/api/role'

const defaultUser = {
  key: '',
  name: '',
  description: '',
  email: '',
  gender: '',
  mobile: null,
  role_ids: [],
  user_permissions: [],
  username: '',
  password: '',
  confirmPassword: '',
  is_superuser: "1"
}

export default {
  data() {
    return {
      user: Object.assign({}, defaultUser),
      routes: [],
      usersList: [],
      roleOptions: [],
      genderOptions: [
        { id: 1, name: 'Male' },
        { id: 0, name: 'Famale' },
        { id: null, name: 'Unkrown' }
      ],
      dialogVisible: false,
      dialogType: 'new',
      defaultProps: {
        children: 'children',
        label: 'title'
      },
      formRules: { // 表单校验规则
        username: [
          { required: true, message: 'Please enter account name', trigger: 'blur' }
        ],
        name: [
          { required: true, message: 'Please enter name', trigger: 'blur' }
        ],
        role: [
          { required: true, message: 'Please select a role at least', trigger: 'blur' }
        ],
        password: [
          { required: true, message: 'Please enter the password', trigger: 'blur' }
        ]
      },
      total: 0,
      pageSize: 20,
      currentPage: 1
    }
  },
  computed: {
    routesData() {
      return this.routes
    },
    genderText() {
      return function (row) {
        if (row.gender === 1) {
          return 'Male'
        } else if (row.gender === 0) {
          return 'Female'
        } else {
          return 'Unknown'
        }
      }
    }
  },
  created() {
    this.getUsers({
      page: 1,
      limit: 20
    })
    this.getRoles({
      page: 1,
      limit: 20
    })
  },
  methods: {
    fetchDataByPage() {
      this.getUsers({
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

    async getUsers(params) {
      const res = await getUsers(params)
      this.usersList = res.data
      this.total = res.total
    },

    async getRoles(params) {
      const roles = await getRoles(params)
      this.roleOptions = roles.data
    },

    handleAddUser() {
      this.user = Object.assign({}, defaultUser)
      if (this.$refs.tree) {
        this.$refs.tree.setCheckedNodes([])
      }
      this.dialogType = 'new'
      this.dialogVisible = true
    },
    handleEdit(scope) {
      this.dialogType = 'edit'
      this.dialogVisible = true
      this.user = deepClone(scope.row)
    },
    handleDelete({ $index, row }) {
      this.$confirm('Confirm to remove the user?', 'Warning', {
        confirmButtonText: 'Confirm',
        cancelButtonText: 'Cancel',
        type: 'warning'
      }).then(async () => {
        await deleteUser(row.id)
        this.usersList.splice($index, 1)
        this.$message({
          type: 'success',
          message: 'Delete succed!'
        })
      })
        .catch(err => { console.error(err) })
    },

    resetToDefaultPassword(id) {
      resetToDefaultPassword(id)
      this.$message({
        type: 'success',
        message: 'Reset succed!'
      })
    },
    generateTree(routes, basePath = '/', checkedKeys) {
      const res = []

      for (const route of routes) {
        const routePath = path.resolve(basePath, route.path)

        // recursive child routes
        if (route.children) {
          route.children = this.generateTree(route.children, routePath, checkedKeys)
        }

        if (checkedKeys.includes(routePath) || (route.children && route.children.length >= 1)) {
          res.push(route)
        }
      }
      return res
    },
    async confirmUser() {
      const isEdit = this.dialogType === 'edit'

      if (isEdit) {
        await updateUser(this.user)
        for (let index = 0; index < this.usersList.length; index++) {
          if (this.usersList[index].username === this.user.username) {
            this.usersList.splice(index, 1, Object.assign({}, this.user))
            break
          }
        }
      } else {
        const { data } = await addUser(this.user)
        this.user.username = data.username
        this.usersList.push(this.user)

        // this.getUsers()
      }

      const { username, name } = this.user
      this.dialogVisible = false

      this.fetchDataByPage()
      this.$notify({
        title: 'Success',
        dangerouslyUseHTMLString: true,
        message: `
            <div>User Key: ${username}</div>
            <div>User Name: ${name}</div>
          `,
        type: 'success'
      })
    }
  }
}
</script>

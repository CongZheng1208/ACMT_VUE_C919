<template>
  <div>
    <el-row style="padding: 1vh; margin: 1vh;">
      <el-button type="primary"
                 @click="handleAddUser">New User</el-button>
    </el-row>
    <el-row style=" margin: 1vh;">
      <el-table :data="usersList"
                style="width: 100%; table-layout: fixed; z-index: 0;"
                height="80vh"
                :default-sort="{ prop: 'id', order: 'descending' }">
        <el-table-column align="center"
                         label="Id"
                         sortable
                         prop="id"
                         width="100">
          <template slot-scope="scope"> {{ scope.row.id }} </template>
        </el-table-column>
        <el-table-column align="center"
                         label="User Name"
                         prop="username"
                         sortable
                         width="180">
          <template slot-scope="scope"> {{ scope.row.username }} </template>
        </el-table-column>
        <el-table-column align="center"
                         label="Name"
                         prop="name"
                         sortable
                         width="220">
          <template slot-scope="scope"> {{ scope.row.name }} </template>
        </el-table-column>
        <el-table-column align="center"
                         label="Role"
                         width="280">
          <template slot-scope="scope">
            <el-tag v-for="role in scope.row.role_info"
                    :key="role.id"
                    :type="role.name === 'Manager' ? 'success' : ''"> {{ role.name }} </el-tag>
          </template>
        </el-table-column>
        <el-table-column align="center"
                         label="Gender"
                         width="90">
          <template slot-scope="scope"> {{ genderText(scope.row) }} </template>
        </el-table-column>
        <el-table-column align="center"
                         label="Email"
                         width="250">
          <template slot-scope="scope"> {{ scope.row.email }} </template>
        </el-table-column>
        <el-table-column align="center"
                         label="mobile"
                         width="120">
          <template slot-scope="scope"> {{ scope.row.mobile }} </template>
        </el-table-column>
        <!-- <el-table-column align="center"
                       label="Status"
                       width="120">
        <template slot-scope="scope"> {{ scope.row.status }} </template>
      </el-table-column> -->
        <el-table-column align="center"
                         fixed="right"
                         width="220"
                         label="Operations">
          <template slot-scope="scope">
            <el-button type="primary"
                       size="small"
                       @click="handleEdit(scope)">Edit</el-button>
            <el-button type="danger"
                       size="small"
                       @click="handleDelete(scope)">Delete</el-button>
          </template>
        </el-table-column> </el-table>
    </el-row>
    <el-row class="pageTail">
      <el-pagination background
                     layout="total, sizes, prev, pager, next, jumper"
                     :total="total"
                     :page-size="pageSize"
                     :page-sizes="[20, 50, 100, 200]"
                     :current-page.sync="currentPage"
                     @size-change="handleSizeChange"
                     @current-change="handleCurrentChange" />
    </el-row>
    <el-dialog :visible.sync="dialogVisible"
               :title="dialogType === 'edit' ? 'Edit User' : 'New User'">
      <el-form ref="dataForm"
               :model="user"
               :rules="formRules"
               label-width="80px">
        <el-form-item label="Account"
                      prop="username">
          <el-input v-model="user.username"
                    placeholder="Please enter username" />
        </el-form-item>
        <el-form-item v-if="dialogType === 'edit'"
                      label="Password"
                      prop="password">
          <el-button size="small"
                     @click="resetToDefaultPassword(user.id)">Reset Password</el-button>
        </el-form-item>
        <el-form-item v-else
                      label="Password"
                      prop="password">
          <el-input v-model="user.password"
                    type="password"
                    placeholder="Please enter your password" />
        </el-form-item>
        <!-- <el-form-item label="Confirm Password"
                      prop="confirmPassword">
          <el-input type="password"
                    v-model="user.confirmPassword"
                    placeholder="Please confirm your password"></el-input>
        </el-form-item> -->
        <el-form-item label="Name"
                      prop="name">
          <el-input v-model="user.name"
                    placeholder="Please enter your name" />
        </el-form-item>
        <el-form-item label="Role"
                      prop="role">
          <el-select v-model="user.role"
                     :multiple="true"
                     placeholder="Please select your role">
            <el-option v-for="item in roleOptions"
                       :key="item.id"
                       :label="item.name"
                       :value="item.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="Gender"
                      prop="gender">
          <el-select v-model="user.gender"
                     placeholder="Please select your gender">
            <el-option v-for="item in genderOptions"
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
      <div style="text-align:right;">
        <el-button type="danger"
                   @click="dialogVisible = false">Cancel</el-button>
        <el-button type="primary"
                   @click="confirmUser">Confirm</el-button>
      </div>
    </el-dialog>
  </div>
</template>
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
  role: [],
  role_info: [],
  user_permissions: [],
  username: '',
  password: '',
  confirmPassword: ''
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

      console.log('this.usersList:', this.usersList)
    },

    async getRoles(params) {
      const roles = await getRoles(params)
      this.roleOptions = roles.data

      console.log('this.roleOptions:', this.roleOptions)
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
      })
        .then(async () => {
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
<style lang="scss" scoped>
.permission-tree {
  margin-bottom: 30px;
}

.pageTail {
  display: flex;
  position: fixed;
  /* 使用 fixed 而不是 absolute */
  background-color: white;
  bottom: 0;
  /* 使框固定在底部 */
  padding: 1vh;
  /* 可以根据需要调节内边距 */
  width: 100%;
  /* 100% 宽度 */
  height: 7vh;
  /* 固定高度，可以根据需要调整 */
  z-index: 100;
  /* 确保在其他元素之上 */
  border-top: 1px solid #ddd;
  /* 上边框样式 */
  box-sizing: border-box;
  /* 确保 padding 和 border 包含在总高度内 */
}
</style>

<template>
  <div class="app-container">
    <el-row>
      <el-button type="primary"
                 @click="handleAddRole">New Role</el-button>
    </el-row>
    <el-row>
      <el-table :data="rolesList"
                style="width: 100%;margin-top:30px;  max-height: 300px; overflow-y: auto;"
                border>
        <el-table-column align="center"
                         label="Id"
                         width="100">
          <template slot-scope="scope"> {{ scope.row.id }} </template>
        </el-table-column>
        <el-table-column align="center"
                         label="Role Name"
                         width="220">
          <template slot-scope="scope"> {{ scope.row.name }} </template>
        </el-table-column>
        <el-table-column align="center"
                         label="Role Key"
                         width="150">
          <template slot-scope="scope"> {{ scope.row.key }} </template>
        </el-table-column>
        <el-table-column align="center"
                         label="Status"
                         width="120">
          <template slot-scope="scope"> {{ scope.row.status }} </template>
        </el-table-column>
        <el-table-column align="center"
                         label="Update Time"
                         width="220">
          <template slot-scope="scope"> {{ scope.row.update_datetime }} </template>
        </el-table-column>
        <el-table-column align="center"
                         label="Modifier Name"
                         width="220">
          <template slot-scope="scope"> {{ scope.row.modifier_name }} </template>
        </el-table-column>
        <el-table-column align="center"
                         fixed="right"
                         width="320"
                         label="Operations">
          <template slot-scope="scope">
            <el-button type="primary"
                       size="small"
                       @click="handleEdit(scope)">Edit</el-button>
            <el-button type="primary"
                       size="small"
                       @click="handlePremissionEdit(scope)">Config</el-button>
            <el-button type="danger"
                       size="small"
                       @click="handleDelete(scope)">Delete</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-row>
    <el-row>
      <el-pagination background
                     style="width: 100%;margin-top:30px;"
                     layout="total, sizes, prev, pager, next, jumper"
                     :total="total"
                     :page-size="pageSize"
                     :page-sizes="[20, 50, 100, 200]"
                     :current-page.sync="currentPage"
                     @size-change="handleSizeChange"
                     @current-change="handleCurrentChange" />
    </el-row>
    <el-dialog :visible.sync="dialogVisible"
               :title="dialogType === 'edit' ? 'Edit Role' : 'New Role'">
      <el-form :model="role"
               label-width="80px"
               label-position="left">
        <el-form-item label="Name">
          <el-input v-model="role.name"
                    placeholder="Role Name" />
        </el-form-item>
        <el-form-item label="Key">
          <el-input v-model="role.key"
                    placeholder="Role Key" />
        </el-form-item>
      </el-form>
      <div style="text-align:right;">
        <el-button type="danger"
                   @click="dialogVisible = false">Cancel</el-button>
        <el-button type="primary"
                   @click="confirmRole">Confirm</el-button>
      </div>
    </el-dialog>
    <el-dialog :visible.sync="dialogPremissionVisible"
               :title="'Configure Role Permissions'">
      <el-form :model="role"
               label-width="80px"
               label-position="left">
        <el-form-item label="Key">
          <el-input v-model="role.key"
                    placeholder="Role Key" />
        </el-form-item>
        <el-form-item label="Menus">
          <el-tree ref="tree"
                   show-checkbox
                   :data="routesData"
                   class="permission-tree"
                   node-key="id"
                   :props="defaultProps" />
        </el-form-item>
      </el-form>
      <div style="text-align:right;">
        <el-button type="danger"
                   @click="dialogPremissionVisible = false">Cancel</el-button>
        <el-button type="primary"
                   @click="confirmPremissionRole">Confirm</el-button>
      </div>
    </el-dialog>
  </div>
</template>
<script>
import path from 'path'
import { deepClone } from '@/utils'
import { getRoles, addRole, deleteRole, updateRole, getRolePremission, setRolePremission } from '@/api/role'
import { getRules, addRule, deleteRule, updateRule } from '@/api/rule'

const defaultRole = {
  key: '',
  name: '',
  description: '',
}

export default {

  data() {
    return {
      role: Object.assign({}, defaultRole),
      routes: [],
      rawroutes: [],
      rolesList: [],
      checkList: [],
      dialogVisible: false,
      dialogPremissionVisible: false,
      dialogType: 'new',
      checkStrictly: false,
      defaultProps: {
        children: 'children',
        label: 'label'
      },
      total: 0,
      pageSize: 20,
      currentPage: 1,
      dataForAdd: {
        aircraft_part: "24-0000-HF_RPDU_UP_1",
        condition: "[{\"condition\":\"\",\"memory\":[],\"timer\":[]}]",
        delay: 0,
        event_record: 1,
        group_info: "Default_File_Event",
        init_state: "No Value",
        log_limit: 0,
        name: "123123",
        rate: "1 Hz",
        state_filter: 0,
        trigger: "changes from False to True",
        trigger_limit: 0,
      },

      dataForAdd1: {
        aircraft_part: "1",
        condition:
          `[
          {
            condition: "(param_value_unscaled( N1_Vibration_Exceedance_LA ) OR param_value_unscaled( N1_Vibration_Exceedance_LB ) OR param_value_unscaled( N1_Vibration_Exceedance_RA ) OR param_value_unscaled( N1_Vibration_Exceedance_RB )) AND MEM == 0",
            memory: [
              {
                type: "Store in memory",
                condition: "1"
              }
            ],
            timer: [
              {
                type: "Timer1",
                condition: "Reset"
              },
              {
                type: "Timer1",
                condition: "Start"
              }
            ]
          },
          {
            condition: "(MEM == 1) AND (Timer1 > 60000)",
            memory: [
              {
                type: "Clear memory",
                condition: "1"
              }
            ],
            timer: []
          },
          {
            condition: "MEM==1",
            memory: [],
            timer: []
          }
        ]`
        ,
        delay: 0,
        event_record: null,
        group_info: "default",
        guid: "946c600e-6e81-11ef-acdc-254d13782243",
        init_state: null,
        log_limit: 0,
        modifier_name: null,
        name: "N1 Vibration Exceedance_Open",
        rate: "e16_0",
        state_filter: null,
        task_id: null,
        trigger: "change from False to True",
        trigger_limit: 0
      },
      dataForUpload: {
        id: 182,
        aircraft_part: "1",
        condition:

          `[
          {
            condition: "(param_value_unscaled( N1_Vibration_Exceedance_LA ) OR param_value_unscaled( N1_Vibration_Exceedance_LB ) OR param_value_unscaled( N1_Vibration_Exceedance_RA ) OR param_value_unscaled( N1_Vibration_Exceedance_RB )) AND MEM == 0",
            memory: [
              {
                type: "Store in memory",
                condition: "1"
              }
            ],
            timer: [
              {
                type: "Timer1",
                condition: "Reset"
              },
              {
                type: "Timer1",
                condition: "Start"
              }
            ]
          },
          {
            condition: "(MEM == 1) AND (Timer1 > 60000)",
            memory: [
              {
                type: "Clear memory",
                condition: "1"
              }
            ],
            timer: []
          },
          {
            condition: "MEM==1",
            memory: [],
            timer: []
          }
        ]`
        ,
        delay: 0,
        event_record: null,
        group_info: "default",
        guid: "946c600e-6e81-11ef-acdc-254d13782243",
        init_state: null,
        log_limit: 0,
        modifier_name: null,
        name: "N1 Vibration Exceedance_Open",
        rate: "e16_0",
        state_filter: null,
        task_id: null,
        trigger: "change from False to True",
        trigger_limit: 0
      }
    }
  },
  computed: {
    routesData() {
      return this.routes
    },
  },
  created() {
    this.getRoles({
      page: 1,
      limit: 20
    })
    this.getRules({
      page: 1,
      limit: 20
    })
    this.addRule()
    // this.updateRule()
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


    async getRules(params) {
      console.log(params)
      const res = await getRules(params)
      console.log("get:", res)
    },

    async addRule() {
      const res = await addRule(this.dataForAdd1)
      console.log("post:", res)
    },
    async updateRule() {
      const res = await updateRule(this.dataForUpload)
      console.log("put:", res)
    },
    generateRoutes(routes) {
      // 创建空数组用于存储转换后的路由数据
      let eltreeRoutes = [];

      // 遍历原始路由数组
      routes.forEach(route => {
        // 创建新的路由对象，包含id和label属性
        let eltreeRoute = {
          id: route.id,
          label: route.name,
          isCheck: route.isCheck
        };

        if (route.isCheck) {
          this.checkList.push(route.id)
        }

        // 如果原始路由对象包含子菜单（menus），则递归生成子菜单数据并添加到eltreeRoute中
        if (route.menus && route.menus.length > 0) {
          eltreeRoute.children = this.generateRoutes(route.menus);
        }
        // 将生成的eltreeRoute添加到eltreeRoutes数组中
        eltreeRoutes.push(eltreeRoute);
      });
      // 返回转换后的Eltree格式的路由数组
      return eltreeRoutes;
    },
    generateShuRoutes(routes, checkedKeys) {
      const res = []

      routes.forEach(route => {
        const node = {
          id: route.id,
          name: route.name,
          label: route.label,
          isCheck: checkedKeys.includes(route.id)  // 根据节点id是否在checkedKeys中来设置isCheck属性
        }
        if (route.hasOwnProperty('menus')) {
          node.menus = this.generateShuRoutes(route.menus, checkedKeys)  // 递归处理子节点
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

      let data = await getRolePremission({ role: this.role.id })
      this.rawroutes = data.data
      this.routes = this.generateRoutes(this.rawroutes)
      this.dialogPremissionVisible = true

      this.setKeys(this.checkList);
    },

    setKeys(checkList) {
      this.$nextTick(() => {
        if (this.$refs.tree) {
          this.$refs.tree.setCheckedKeys(checkList);
        }
      });
    },
    handleDelete({ $index, row }) {
      this.$confirm('Confirm to remove the role?', 'Warning', {
        confirmButtonText: 'Confirm',
        cancelButtonText: 'Cancel',
        type: 'warning'
      })
        .then(async () => {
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
      let shuroutes = this.generateShuRoutes(this.rawroutes, checkedKeys)
      await setRolePremission(this.role.id, shuroutes);
      this.dialogPremissionVisible = false
    },
    // reference: src/view/layout/components/Sidebar/SidebarItem.vue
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
<style lang="scss"
       scoped>
      .app-container {
        .roles-table {
          margin-top: 30px;
          height: 100vh
        }

        .permission-tree {
          margin-bottom: 30px;
        }
      }
    </style>

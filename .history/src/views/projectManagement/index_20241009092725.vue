<template>
  <div class="app-container">
    <el-row>
      <el-button type="primary"
                 @click="handleAddProject">New Project</el-button>
    </el-row>
    <el-row>
      <el-table :data="projectsList"
                style="width: 100%;margin-top:30px;  max-height: 300px; overflow-y: auto;"
                border>
        <!-- <el-table-column align="center"
                         label="Project Name"
                         width="320">
          <template slot-scope="scope"> {{ scope.row.name }} </template>
</el-table-column> --> <el-table-column align="center"
                         label="Project Name"
                         width="320">
          <template slot-scope="scope">
            <span style="cursor: pointer; color: grey; text-decoration: underline;"
                  @click="handleClick(scope.row)"> {{ scope.row.name }} </span>
          </template>
        </el-table-column>
        <!-- <el-table-column align="center"
                         label="base_name"
                         width="100">
          <template slot-scope="scope"> {{ scope.row.base_name }} </template>
        </el-table-column> -->
        <el-table-column align="center"
                         label="Created"
                         width="280">
          <template slot-scope="scope"> {{ scope.row.created }} </template>
        </el-table-column>
        <el-table-column align="center"
                         label="Last Updated"
                         width="280">
          <template slot-scope="scope"> {{ scope.row.last_updated }} </template>
        </el-table-column>
        <!-- <el-table-column align="center"
                         label="last_updater"
                         width="220">
          <template slot-scope="scope"> {{ scope.row.last_updater }} </template>
        </el-table-column>
        <el-table-column align="center"
                         label="Modifier Name"
                         width="220">
          <template slot-scope="scope"> {{ scope.row.modifier_name }} </template>
        </el-table-column>
        <el-table-column align="center"
                         label="owner"
                         width="220">
          <template slot-scope="scope"> {{ scope.row.owner }} </template>
        </el-table-column>
        <el-table-column align="center"
                         label="LSAP Part Number"
                         width="220">
          <template slot-scope="scope"> {{ scope.row.LSAP_part_number }} </template>
        </el-table-column>-->
        <el-table-column align="center"
                         label="Status"
                         width="120">
          <template slot-scope="scope"> {{ scope.row.status }} </template>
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
                       @click="handleClone(scope)">Clone</el-button>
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
               :title="dialogType === 'edit' ? 'Edit Project' : 'New Project'">
      <el-form :model="project"
               label-width="80px"
               label-position="left">
        <el-form-item label="Name">
          <el-input v-model="project.name"
                    placeholder="Project Name" />
        </el-form-item>
        <!-- <el-form-item label="Owner">
          <el-input v-model="project.owner"
                    placeholder="Owner" />
        </el-form-item>
        <el-form-item label="LSAP Part Number">
          <el-input v-model="project.LSAP_part_number"
                    placeholder="LSAP Part Number" />
        </el-form-item>
        <el-form-item label="Aircraft Model Number">
          <el-input v-model="project.aircraft_model_number"
                    placeholder="Aircraft Model Number" />
        </el-form-item> -->
      </el-form>
      <div style="text-align:right;">
        <el-button type="danger"
                   @click="dialogVisible = false">Cancel</el-button>
        <el-button type="primary"
                   @click="confirmProject">Confirm</el-button>
      </div>
    </el-dialog>
  </div>
</template>
<script>
import { deepClone } from '@/utils'
import { getProjects, addProject, deleteProject, updateProject } from '@/api/project'
import { getParameter } from '@/api/parameterInfo.js'

const defaultProject = {
  key: '',
  name: '',
  description: ''
}

export default {

  data() {
    return {
      project: Object.assign({}, defaultProject),
      routes: [],
      rawroutes: [],
      projectsList: [],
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
      dataForGet: {
        page: '',
        limit: '',
        project_id: 1,
        ordering: 'id',
        ata: '',
        guid: '',
        state: '',
        attributes: '',
        name: '',
        sample_frame: '',
        sample_rate: '',
        updated_timeout: null,
        record_rate: '',
        recording_data_group: '',
        global_guid: ''
      }
    }
  },
  created() {
    this.getProjects({
      page: 1,
      limit: 20
    })
  },
  methods: {
    fetchDataByPage() {
      this.getProjects({
        page: this.currentPage,
        limit: this.pageSize
      })
    },
    async handleClick(row) {
      // 使用 Vue Router 的方式跳转到目标页面
      // this.$router.push({ name: '目标页面名称', params: { id } });
      console.log('Clicked project:', row)

      this.dataForGet.project_id = row.id

      const res = await getParameter(this.dataForGet)
      console.log('Clicked res:', res.data)

      // 示例跳转：[这里假设目标页面为项目详情页，且使用 ID 作为参数]
      // this.$router.push(`/project/${id}`); // 根据需要替换为适当的路由路径
    },

    handleSizeChange(size) {
      this.pageSize = size
      this.fetchDataByPage()
    },
    handleCurrentChange(page) {
      this.currentPage = page
      this.fetchDataByPage()
    },

    async getProjects(params) {
      const res = await getProjects(params)
      this.projectsList = res.data
      this.total = res.total
    },
    async addProject() {
      const res = await addProject(this.dataForAdd1)
      console.log('post:', res)
    },
    async updateProject() {
      const res = await updateProject(this.dataForUpload)
      console.log('put:', res)
    },
    handleAddProject() {
      this.project = Object.assign({}, defaultProject)

      this.dialogType = 'new'
      this.dialogVisible = true
    },
    handleEdit(scope) {
      this.dialogType = 'edit'
      this.dialogVisible = true
      this.checkStrictly = true
      this.project = deepClone(scope.row)
    },
    async handleClone(scope) {
      this.$confirm('Confirm to clone the project?', 'Warning', {
        confirmButtonText: 'Confirm',
        cancelButtonText: 'Cancel',
        type: 'warning'
      }).then(async () => {
        await addProject(scope.row)
        this.projectsList.push(scope.row)

        this.getProjects({
          page: this.currentPage,
          limit: this.pageSize
        })

        this.$message({
          type: 'success',
          message: 'Clone successd!'
        })
      })
        .catch(err => { console.error(err) })
    },
    handleDelete({ $index, row }) {
      this.$confirm('Confirm to remove the project?', 'Warning', {
        confirmButtonText: 'Confirm',
        cancelButtonText: 'Cancel',
        type: 'warning'
      })
        .then(async () => {
          await deleteProject(row.id)
          this.projectsList.splice($index, 1)
          this.getProjects({
            page: this.currentPage,
            limit: this.pageSize
          })

          this.$message({
            type: 'success',
            message: 'Delete successd!'
          })
        })
        .catch(err => { console.error(err) })
    },

    async confirmProject() {
      const isEdit = this.dialogType === 'edit'
      if (isEdit) {
        await updateProject(this.project)
        for (let index = 0; index < this.projectsList.length; index++) {
          if (this.projectsList[index].key === this.project.key) {
            this.projectsList.splice(index, 1, Object.assign({}, this.project))
            break
          }
        }
      } else {
        // const { data } = await addProject(this.project)
        this.projectsList.push(this.project)
      }
      this.getProjects({
        page: this.currentPage,
        limit: this.pageSize
      })
      const { name } = this.project
      this.dialogVisible = false
      this.$notify({
        title: 'Success',
        dangerouslyUseHTMLString: true,
        message: `
            <div>Project Name: ${name}</div>
          `,
        type: 'success'
      })
    }

  }
}
</script>
<style lang="scss" scoped>
.app-container {
  .projects-table {
    margin-top: 30px;
    height: 100vh
  }

  .permission-tree {
    margin-bottom: 30px;
  }
}
</style>

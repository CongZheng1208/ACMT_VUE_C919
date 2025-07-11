<template>
  <div>
    <el-row style="margin-top: 10px; padding: 1vh;">
      <el-button type="primary"
                 style="margin-left: 10px;"
                 size="mini"
                 @click="createNewTask">New Task</el-button>
    </el-row>
    <el-row style="padding: 1vh;">
      <el-table height=80vh
                v-loading="loading"
                style="z-index: 0;"
                element-loading-text="Loading..."
                :data="totalTask">
        <el-table-column label="Name"
                         prop="task_name" />
        <el-table-column label="Type"
                         prop="task_type" />
        <!-- <el-table-column label="Type"
                         prop="task_type"
                         :filters=typeOptions
                         :filter-method="filterHandler" /> -->
        <el-table-column align="right">
          <template slot="header"
                    slot-scope="scope">
            <el-input v-model="search"
                      @input="onSearchChange"
                      size="mini"
                      placeholder="Enter keywords to search" />
          </template>
          <template slot-scope="scope">
            <el-button type="primary"
                       size="small"
                       @click="editTask(scope.$index, scope.row)">Edit</el-button>
            <el-button type="primary"
                       size="small"
                       :disabled="scope.row.task_name.includes('_copy_')"
                       @click="copyTask(scope.$index, scope.row)">Copy</el-button>
            <el-button type="danger"
                       size="small"
                       @click="deleteTasks(scope.$index, scope.row)">Delete</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-row>
    <el-row class="pageTail">
      <el-pagination background
                     layout="total, sizes, prev, pager, next, jumper"
                     :total="totalNum"
                     :page-size="pageSize"
                     :page-sizes="[20, 50, 100, 200]"
                     :current-page="currentPage"
                     @size-change="handleSizeChange"
                     @current-change="handleCurrentChange" />
    </el-row>
  </div>
</template>
<script>
// import axios from 'axios'
// import qs from 'qs'
import { taskLibrary } from '../../../api/taskInfo'
import { getTasks, addTask, updateTask, deleteTask } from '@/api/task.js'

export default {
  data() {
    return {
      // 表格中的全部信息
      totalTask: [],
      search: '',
      typeOptions: [
        {
          value: 'Parameter Recording Task',
          text: 'Parameter Recording Task'
        },
        {
          value: 'HMU Event Task',
          text: 'HMU Event Task'
        },
        {
          value: 'Parameter Association',
          text: 'Parameter Association'
        }
      ],
      totalNum: 0,
      pageSize: 100,
      currentPage: 1,
      loading: false
    }
  },
  created() {
    const storedProjectId = localStorage.getItem('project_id');
    if (storedProjectId) {
      this.$store.dispatch('user/setProject', storedProjectId);
    }
  },
  watch: {
    $route(to) {
      // 路由变化时重新处理参数
      if (to.query.currentPage || to.query.pageSize) {
        this.handleQueryParams(to.query);
      }
    }
  },
  mounted() {
    this.handleQueryParams(this.$route.query);
    this.taskLibraryInit()
    // this.handleCurrentChange(4)


    this.$bus.$on('totalTask', (data) => {
      const tmpTask = JSON.parse(JSON.stringify(this.$store.state.tasks.totalTask))
      this.totalTask = tmpTask
    })
  },
  methods: {
    handleQueryParams(query) {
      // 转换为数字并设置默认值
      this.currentPage = Number(query.currentPage) || 1;
      this.pageSize = Number(query.pageSize) || this.pageSize; // 保留原有默认值或使用路由参数
      console.log(`接收参数：currentPage=${this.currentPage}, pageSize=${this.pageSize}`);
    },
    filterHandler(value, row, column) {
      const property = column['property'];
      return row[property] === value;
    },
    createNewTask() {
      this.$router.push({
        name: 'EditTask',
        query: {
          index: -1
        }
      })
    },
    editTask(index, row) {
      // console.log("row", row)
      this.$router.push({
        name: 'EditTask',
        query: {
          index: row.id,
          // name: row.task_name
        },
        params: {
          index: 1,
          // row,
          currentPage: this.currentPage,
          pageSize: this.pageSize
        }
      })
    },
    async copyTask(index, row) {

      // 创建一个新的对象，复制原行数据
      const newRow = { ...row };

      // 提取基本名称
      const baseName = newRow.task_name; // 假设原始名称是基础名称
      let suffix = 1; // 初始后缀
      let newName = `${baseName}_copy_${suffix}`; // 初始化新名称

      let tmpObj = {
        project_id: this.$store.getters.project_id,
        //project_id: 1,
        task_name: this.search,
      };
      let allTotalTask = []

      await getTasks(tmpObj).then((res) => {
        if (res.data.length !== 0) {
          allTotalTask = JSON.parse(JSON.stringify(res.data))
        } else {
          allTotalTask = []
        }
      })

      // 检查是否存在同名项并生成唯一的名称
      while (allTotalTask.some(task => task.task_name == newName)) {
        suffix++; // 如果名称已经存在，则增加后缀数字
        newName = `${baseName}_copy_${suffix}`; // 生成新的名称
      }

      // 修改 newRow 中的 name 属性
      newRow.task_name = newName;
      newRow.id = null;
      newRow.guid = null;

      await addTask(newRow)
      await this.taskLibraryInit()
    },
    async deleteTasks(index, row) {

      this.$confirm(`Confirm to remove the task: ${row.task_name}?`, 'Warning', {
        confirmButtonText: 'Confirm',
        cancelButtonText: 'Cancel',
        type: 'warning'
      }).then(async () => {

        this.totalTask.splice(index, 1)
        this.$store.commit('tasks/taskChange', this.totalTask)

        await deleteTask(row.id)
        await this.taskLibraryInit()
        this.$message({
          type: 'success',
          message: 'Delete successd!'
        })
      }).catch(err => { console.error(err) })
    },
    // 实现从数据库初始化Task页面的功能
    taskLibraryInit() {
      let tmpObj = {
        project_id: this.$store.getters.project_id,
        page: this.currentPage,
        limit: this.pageSize,
        task_name: this.search,
        flag: true
      };

      getTasks(tmpObj).then((res) => {
        if (res.data.length !== 0) {
          this.totalTask = JSON.parse(JSON.stringify(res.data))
          this.totalNum = res.total
          this.$store.commit('tasks/taskChange', this.totalTask)
        } else {
          this.totalTask = []
          this.totalNum = 0
          this.$store.commit('tasks/taskChange', this.totalTask)
        }
      })
    },
    async handleSizeChange(val) {
      this.pageSize = val
      this.loading = true
      await this.taskLibraryInit()
      this.loading = false
    },
    async handleCurrentChange(val) {
      this.currentPage = val
      this.loading = true
      await this.taskLibraryInit()
      this.loading = false
    },
    onSearchChange() {
      console.log("is used?", this.search)
      this.currentPage = 1;
      this.taskLibraryInit()
    },
  }
}
</script>
<style scoped>
p {
  font-size: 20px;
  font-weight: 500;
  float: left;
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

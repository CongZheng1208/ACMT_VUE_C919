<template>
  <div style="height: 80vh">
    <el-row :gutter="20">
      <el-col :span="12">
        <el-row>
          <p style="font-size: 16px;font-weight: 700;">Related Task</p>
        </el-row>
        <el-row>
          <el-table max-height="550px"
                    border
                    :data="relatedTask">
            <el-table-column label="Options"
                             min-width="120px">
              <template slot-scope="scope">
                <el-button icon="el-icon-error"
                           @click="relatedToLibrary(scope.$index, scope.row)"> </el-button>
                <el-button icon="el-icon-top"
                           v-if="scope.$index != 0"
                           @click="buttonUp(scope.$index)"> </el-button>
                <el-button icon="el-icon-bottom"
                           @click="buttonDown(scope.$index)"> </el-button>
                <el-input-number v-model="scope.row.positionInput"
                                 controls-position="right"
                                 :min="0"
                                 :max="relatedTaskNum"
                                 size="mini"
                                 placeholder="Input position" />
                <el-button icon="el-icon-check"
                           @click="moveItem(scope.$index, scope.row.positionInput)"></el-button>
              </template>
            </el-table-column>
            <el-table-column label="Task Name"
                             min-width="200px"
                             prop="task_name" />
            <el-table-column label="Task Type"
                             min-width="120px"
                             prop="task_type" />
          </el-table>
          <div class="tableBottom">
            <el-pagination background
                           layout="total"
                           :total="relatedTaskNum" />
          </div>
        </el-row>
      </el-col>
      <el-col :span="12">
        <div style=" margin-right: 20px;">
          <el-row>
            <p style="font-size: 16px;font-weight: 700;">Task Library</p>
          </el-row>
          <el-row>
            <el-table max-height="550px"
                      border
                      :data="taskLibrary.filter(data => !search || data.task_name.toLowerCase().includes(search.toLowerCase()))"">
            <el-table-column label="
                      Options"
                      min-width="40px">
              <template slot-scope="scope">
                <el-button icon="el-icon-plus"
                           @click="libraryToRelated(scope.$index, scope.row)" />
              </template>
              </el-table-column>
              <el-table-column label="Task Name"
                               min-width="200px"
                               prop="task_name">
                <template slot="header"
                          slot-scope="scope">
                  <div style="display: flex; align-items: center;">
                    <span style="margin-right: 1vh;">{{ "Task Name" }}</span>
                    <el-input v-model="search"
                              size="mini"
                              placeholder="Enter keywords to search" />
                  </div>
                </template>
              </el-table-column>
              <el-table-column label="Task Type"
                               min-width="120px"
                               prop="task_type"
                               :filters=typeOptions
                               :filter-method="filterHandler" />
            </el-table>
            <div class="tableBottom">
              <el-pagination background
                             layout="total"
                             :total="taskLibraryNum" />
            </div>
          </el-row>
        </div>
      </el-col>
    </el-row>
  </div>
</template>
<script>
import { getRules, addRule, updateRule, deleteRule } from '@/api/rule.js'
import { getTasks } from '@/api/task.js'


export default {
  data() {
    return {
      taskLibrary: [],
      relatedTask: [],
      search: '',
      // relatedTaskNum: 0,
      // taskLibraryNum: 0,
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
      ]
    }
  },
  mounted() {
    this.relateTaskInit()
    this.taskLibraryInit()
  },
  created() {
    const storedProjectId = localStorage.getItem('project_id');
    if (storedProjectId) {
      this.$store.dispatch('user/setProject', storedProjectId);
    }

  },
  computed: {
    taskLibraryNum() {
      // 计算 taskLibrary 中符合搜索条件的任务数量
      return this.taskLibrary.filter(data =>
        !this.search || data.task_name.toLowerCase().includes(this.search.toLowerCase())
      ).length;
    },
    relatedTaskNum() {
      return this.relatedTask.length
    }
  },

  methods: {
    taskLibraryInit() {
      let tmpObj = {
        project_id: this.$store.getters.project_id,
      };
      getTasks(tmpObj).then((res) => {
        if (res.data.length !== 0) {
          this.taskLibrary = JSON.parse(JSON.stringify(res.data))
          // this.taskLibraryNum = res.total
        } else {
          this.taskLibrary = []
          // this.taskLibraryNum = 0

        }
      })
    },

    moveItem(currentIndex, positionInput) {
      const moveToIndex = parseInt(positionInput) - 1; // 用户输入位置减 1
      if (moveToIndex >= 0 && moveToIndex < this.relatedTask.length) {
        const itemToMove = this.relatedTask.splice(currentIndex, 1)[0];
        this.relatedTask.splice(moveToIndex, 0, itemToMove);
      } else {
        this.$message.error('Invalid position input');
      }
    },
    filterHandler(value, row, column) {
      const property = column['property'];
      return row[property] === value;
    },

    relateTaskInit() {
      let tmpObj = {
        id: this.$route.query.index,
        project_id: this.$store.getters.project_id,
        page: 1,
        limit: 100
      };
      getRules(tmpObj).then((res) => {
        if (res.data.length !== 0) {
          this.relatedTask = JSON.parse(res.data[0].task_id)
          // this.relatedTaskNum = this.relatedTask.length
          console.log("this.relatedTaskNum", this.relatedTaskNum)
        } else {
          this.relatedTask = []
          // this.relatedTaskNum = 0
        }
      })
    },

    // saveRelatedTaskInfo() {
    //   return { task_id: JSON.stringify(this.relatedTask) }
    // },

    saveRelatedTaskInfo() {
      return {
        task_id: JSON.stringify(this.relatedTask.map(task => ({
          guid: task.guid,
          task_name: task.task_name,
          task_type: task.task_type
        })))
      };
    },
    libraryToRelated(index, row) {
      // 向 relatedTask 添加元素之前检查是否已存在
      const existsInRelated = this.relatedTask.some(task => task.guid === row.guid); // 根据唯一标识符检查

      if (existsInRelated) {
        this.$message({
          message: 'The task is already in the pending transfer list.',
          type: 'warning'
        });
        return; // 如果存在，则停止执行
      }
      this.relatedTask.push(row);
      this.taskLibrary.splice(index, 1);
    },

    relatedToLibrary(index, row) {
      // 向 taskLibrary 添加元素之前检查是否已存在
      const existsInLibrary = this.taskLibrary.some(task => task.guid === row.guid); // 根据唯一标识符检查
      this.relatedTask.splice(index, 1);
      if (!existsInLibrary) {
        this.taskLibrary.push(row);
      }
    },
    // @intro: 列表中指定项后移一位
    buttonDown(index) {
      if (index < this.relatedTask.length - 1) {
        const temp = this.relatedTask[index + 1]
        this.$set(this.relatedTask, index + 1, this.relatedTask[index])
        this.$set(this.relatedTask, index, temp)
      }
    },
    // @intro: 列表中指定项前移一位
    buttonUp(index) {
      const temp = this.relatedTask[index - 1]
      this.$set(this.relatedTask, index - 1, this.relatedTask[index])
      this.$set(this.relatedTask, index, temp)
    },
  }
}
</script>
<style>
.tableBottom {
  margin-top: -1px;
  padding: 5px;
  background: #fff;
  border-top: 1.2px solid #EBEEF5;
  position: relative;
}
</style>

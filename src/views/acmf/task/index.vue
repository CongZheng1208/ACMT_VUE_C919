<template>
  <div>
    <el-row style="margin-top: 10px;">
      <el-button
        type="primary"
        style="float: right; margin-right: 10px;"
        size="mini"
        @click="createNewTask"
      >New Task</el-button>
    </el-row>
    <el-row>
      <el-table :data="totalTask">
        <el-table-column
          label="Name"
          prop="taskName"
        />
        <el-table-column
          label="Type"
          prop="taskType"
        />
        <el-table-column align="right">
          <template slot="header">
            <el-input size="mini" style="width: 200px;" placeholder="Name" />
            <el-select v-model="selectValue" size="mini" style="width: 200px;" placeholder="Type Filter">
              <el-option
                v-for="(item, index) in typeOptions"
                :key="index"
                :label="item.label"
                :value="item.value"
              />
            </el-select>
          </template>
          <template slot-scope="scope">
            <el-button
              size="mini"
              type="success"
              icon="el-icon-edit"
              @click="editTask(scope.$index, scope.row)"
            >Edit</el-button>
            <el-button
              icon="el-icon-delete"
              size="mini"
              type="danger"
              plain
              @click="deleteTask(scope.$index, scope.row)"
            >Delete</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-row>
  </div>
</template>

<script>
// import axios from 'axios'
// import qs from 'qs'
import { taskLibrary } from '../../../api/taskInfo'
export default {
  data() {
    return {
      // 表格中的全部信息
      totalTask: [],
      selectValue: '',
      tableInfo: [
        {
          name: 'APU FUEL SOV/RDIU/WRG FAULT',
          type: 'HumEventTask'
        },
        {
          name: 'TSA Relay-1 Erro',
          type: 'Parameter Recoding Task'
        },
        {
          name: 'TSA Relay-2 Erro',
          type: 'Parameter Recoding Task'
        },
        {
          name: 'TSA Relay-3 Erro',
          type: 'Parameter Recoding Task'
        },
        {
          name: 'TSA Relay-4 Erro',
          type: 'Parameter Recoding Task'
        }
      ],
      typeOptions: [
        {
          value: 'option1',
          label: 'Parameter Recording Task'
        },
        {
          value: 'option2',
          label: 'HMU Event Task'
        },
        {
          value: 'option3',
          label: 'Parameter Association'
        }
      ]
    }
  },
  watch: {
  },
  mounted() {
    this.taskLibraryInit()
    this.$bus.$on('totalTask', (data) => {
      const tmpTask = JSON.parse(JSON.stringify(this.$store.state.tasks.totalTask))
      this.totalTask = tmpTask
    })
  },
  methods: {
    createNewTask() {
      this.$router.push({
        name: 'EditTask',
        params: {
          index: -1,
          taskname: ''
        }
      })
    },
    editTask(index, row) {
      this.$router.push({
        name: 'EditTask',
        params: {
          index: index,
          taskname: row.taskName
        }
      })
    },
    deleteTask(index, row) {
      // const tmpTask = JSON.parse(JSON.stringify(this.$store.state.tasks.totalTask))
      this.totalTask.splice(index, 1)
      this.$store.commit('tasks/taskChange', this.totalTask)
      taskLibrary({ gettype: 'delete', taskname: row.taskName }).then((res) => {
        console.log(res.data)
      })
    },
    // 实现从数据库初始化Task页面的功能
    taskLibraryInit() {
      taskLibrary({ gettype: 'init' }).then((res) => {
        if (res.data !== '0 Result') {
          console.log(res.data)
          this.totalTask = JSON.parse(JSON.stringify(res.data))
          this.$store.commit('tasks/taskChange', this.totalTask)
        }
      })
    }
  }
}
</script>

<style scoped>
  p {
    font-size: 20px;
    font-weight: 500;
    float: left;
  }
</style>

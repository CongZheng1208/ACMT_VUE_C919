<!-- task编辑页面 -->
<template>
  <div>
    <el-row style="margin-top: 10px; margin-left: 2vh;">
      <!-- <el-button plain
                 type="success"
                 size="mini"
                 @click="returnToTasks">Back to tasks</el-button> -->
    </el-row>
    <el-row style="height: 80vh; width: 99%; overflow: auto">
      <el-form ref="form"
               :model="form"
               size="mini"
               label-position="top"
               label-width="200px">
        <el-row>
          <el-col :span="8">
            <el-form-item style="width: 400px; margin-left: 20px"
                          label="Name"
                          prop="task_name">
              <el-input v-model="form.task_name"
                        size="mini" />
            </el-form-item>
            <el-form-item style="width: 400px; margin-left: 20px"
                          label="Task Type"
                          prop="task_type">
              <el-select v-model="form.task_type"
                         size="mini"
                         @change="selectTaskChange">
                <el-option v-for="item in optionsTask"
                           :key="item.value"
                           :label="item.label"
                           :value="item.value" />
              </el-select>
            </el-form-item>
            <div v-show="form.task_type === 'Parameter Recording Task'">
              <el-form-item style="width: 400px;margin-left:20px;"
                            label="Execution Limit"
                            prop="execution_limit">
                <div style="display: flex; align-items: center;">
                  <el-input-number v-model="form.execution_limit"
                                   :min="0"
                                   :max="4294967295" />
                  <span style="margin-left: 5px; font-weight: bold;color: #999;">times</span>
                </div>
              </el-form-item>
              <el-form-item style="width: 400px;margin-left:20px;"
                            label="Task Record Rate"
                            prop="record_rate">
                <el-select v-model="form.record_rate">
                  <el-option v-for="item in optionsRate"
                             :key="item.value"
                             :label="item.label"
                             :value="item.value" />
                </el-select>
              </el-form-item>
              <div v-show="form.record_rate !== 'Snapshot'">
                <el-form-item style="width: 400px;margin-left:20px;"
                              label="Raletive Start"
                              prop="start_time">
                  <div style="display: flex; align-items: center;">
                    <el-input-number v-model="form.start_time"
                                     controls-position="right"
                                     :min="-60"
                                     :max="60" />
                    <span style="  margin-left: 5px; font-weight: bold;color: #999;">seconds</span>
                  </div>
                </el-form-item>
                <el-form-item style="margin-left:20px;"
                              label="Raletive Stop"
                              prop="stop_time">
                  <div style="display: flex; align-items: center;">
                    <el-input-number v-model="form.stop_time"
                                     controls-position="right"
                                     :min="-60"
                                     :max="60" />
                    <span style="  margin-left: 5px; font-weight: bold;color: #999;">seconds</span>
                  </div>
                </el-form-item>
              </div>
            </div>
            <div v-show="form.task_type === 'HMU Event Task'">
              <el-form-item style="width: 400px;margin-left:20px;"
                            label="Execution Limit"
                            prop="execution_limit">
                <div style="display: flex; align-items: center;">
                  <el-input-number v-model="form.execution_limit"
                                   :min="0"
                                   :max="4294967295" />
                  <span style="  margin-left: 5px; font-weight: bold;color: #999;">times</span>
                </div>
              </el-form-item>
              <el-form-item style="width: 400px;margin-left:20px;"
                            label="HMU Event"
                            prop="hmu_event_type">
                <el-select v-model="form.hmu_event_type">
                  <el-option v-for="item in optionsEvent"
                             :key="item.value"
                             :label="item.label"
                             :value="item.value" />
                </el-select>
              </el-form-item>
              <el-form-item v-show="form.hmu_event_type !== 'HOSTED_ANALYTIC'"
                            style="width: 700px;margin-left:20px;"
                            label="ACARS Report">
                <el-autocomplete v-model="searchAcarsReport"
                                 style="width: 40vh;"
                                 :fetch-suggestions="fetchAcarsSuggestions"
                                 placeholder="Please select the acars report"
                                 @select="selectAcarsReport"
                                 :clearable="true" />
              </el-form-item>
            </div>
          </el-col>
          <el-col :span="16">
            <div v-show="form.task_type === 'Parameter Recording Task' || form.task_type === 'Parameter Association'">
              <el-form-item label="Ordered Parameter Recording Task List">
                <el-autocomplete v-model="searchParameterQuery"
                                 style="width: 60vh;"
                                 :fetch-suggestions="fetchParameterSuggestions"
                                 placeholder="Please select the parameter"
                                 @select="selectParameter"
                                 :clearable="true" />
              </el-form-item>
              <el-form-item>
                <el-table :data="filteredParameterList"
                          height="60vh"
                          border>
                  <!-- 显示序号的列 -->
                  <el-table-column label="Index"
                                   min-width="40"
                                   align="center"
                                   :header-align="'center'">
                    <template v-slot="scope"> {{ scope.$index + 1 }} </template>
                  </el-table-column>
                  <el-table-column label="Name"
                                   min-width="200"
                                   prop="name"
                                   align="center"
                                   :header-align="'center'">
                    <template v-slot:header>
                      <div style="display: flex; align-items: center; justify-content: center;">
                        <span>{{ "Name" }}</span>
                        <div style="display: flex; align-items: center;">
                          <el-input v-model="filterName"
                                    placeholder="Filter by name"
                                    size="small"></el-input>
                        </div>
                      </div>
                    </template>
                  </el-table-column>
                  <el-table-column prop="guid"
                                   label="GUID"
                                   min-width="200"></el-table-column>
                  <el-table-column label="Options"
                                   min-width="200">
                    <template slot-scope="scope">
                      <el-row>
                        <div style="display: flex; align-items: center; justify-content: center;">
                          <el-button icon="el-icon-error"
                                     @click="removeItem(scope.$index)"></el-button>
                          <el-button icon="el-icon-top"
                                     :disabled="filterName !== '' && scope.$index == 0"
                                     @click="upItem(scope.$index)"></el-button>
                          <el-button icon="el-icon-bottom"
                                     :disabled="filterName !== ''"
                                     @click="downItem(scope.$index)"></el-button>
                          <el-input-number v-model="scope.row.positionInput"
                                           controls-position="right"
                                           :min="0"
                                           :max="filteredParameterList.length"
                                           size="mini"
                                           placeholder="Input position" />
                          <el-button icon="el-icon-check"
                                     @click="moveItem(scope.$index, scope.row.positionInput)"></el-button>
                        </div>
                      </el-row>
                    </template>
                  </el-table-column>
                </el-table>
                <el-pagination background
                               layout="total"
                               :total="filteredParameterList.length" />
              </el-form-item>
            </div>
          </el-col>
        </el-row>
      </el-form>
    </el-row>
    <el-row class="pageTail">
      <el-button size="mini"
                 type="primary"
                 plain
                 @click="submitTaskName">Save</el-button>
      <el-button size="mini"
                 type="primary"
                 plain
                 @click="returnToTasks">Cancel</el-button>
    </el-row>
    <el-dialog :title="dialogTitle"
               :visible.sync="dialogVisible">
      <div>
        <el-input-number v-model="dialogInputValue"
                         size="mini"
                         :min="1"
                         :max="4294967295"
                         placeholder="Input position" />
      </div>
      <span slot="footer"
            class="dialog-footer">
        <el-button @click="dialogVisible = false">Cancel</el-button>
        <el-button type="primary"
                   @click="savePosition">Save</el-button>
      </span>
    </el-dialog>
  </div>
</template>
<script>
import { getParameter } from '@/api/parameterDistinctInfo.js'
import { getTasks, addTask, updateTask, deleteTask, taskChange } from '@/api/task.js'
import { getAcars } from '@/api/acarsInfo.js'

export default {
  components: {
  },
  data() {
    return {
      form: {
        acars_report: '',
        execution_limit: 0,
        fault: null,
        guid: '',
        hmu_event_type: null,
        id: '',
        modifier_name: null,
        parameter: '[]',
        record_rate: null,
        start_time: 0,
        stop_time: 0,
        task_name: '',
        task_type: '',
        project: this.$store.getters.project_id
      },



      // 所有的任务种类名
      optionsTask: [
        {
          value: 'Parameter Recording Task',
          label: 'Parameter Recording Task'
        },
        {
          value: 'HMU Event Task',
          label: 'HMU Event Task'
        },
        {
          value: 'Parameter Association',
          label: 'Parameter Association'
        }
      ],

      // 所有的任务种类名
      optionsEvent: [
        {
          value: 'AMIF_OPEN_REPORT',
          label: 'AMIF_OPEN_REPORT'
        },
        {
          value: 'AMIF_CLOSE_REPORT',
          label: 'AMIF_CLOSE_REPORT'
        },
        {
          value: 'HOSTED_ANALYTIC',
          label: 'HOSTED_ANALYTIC'
        }
      ],

      optionsRate: [
        {
          value: 'Snapshot',
          label: 'Snapshot'
        },
        // {
        //   value: '1/16',
        //   label: '1/16Hz'
        // }, {
        //   value: '1/8',
        //   label: '1/8Hz'
        // }, {
        //   value: '1/4',
        //   label: '1/4Hz'
        // }, {
        //   value: '1/2',
        //   label: '1/2Hz'
        // },
        {
          value: '1',
          label: '1Hz'
        }, {
          value: '2',
          label: '2Hz'
        }, {
          value: '4',
          label: '4Hz'
        }, {
          value: '8',
          label: '8Hz'
        }, {
          value: '16',
          label: '16Hz'
        }],


      parameterList: [],
      filterName: "", // 筛选输入框的模型
      globalGUIDtoNameDict: {},
      searchParameterQuery: '',
      searchAcarsReport: '',

      dialogVisible: false, // 控制对话框的显示
      dialogInputValue: null, // 控制输入框的值
      selectedRow: null, // 选中的行
      dialogTitle: 'Set Position' // 对话框标题
    }
  },

  created() {
    const storedProjectId = localStorage.getItem('project_id');
    if (storedProjectId) {
      this.$store.dispatch('user/setProject', storedProjectId);
    }
  },
  mounted() {
    this.fetchData();
  },
  computed: {
    filteredParameterList() {
      if (!this.filterName) {
        return this.parameterList; // 如果没有过滤条件，则返回原始数据
      }
      const filter = this.filterName.toLowerCase(); // 转换为小写以进行不区分大小写的匹配
      return this.parameterList.filter(item => item.name.toLowerCase().includes(filter)); // 筛选
    }
  },
  methods: {
    async fetchData() {
      const NO_ID = -1; // 定义常量表示无有效 ID
      const projectId = this.$store.getters.project_id; // 提取项目 ID

      try {
        // 1. 获取参数并构建字典
        const parameterRes = await getParameter({ project_id: projectId });
        this.globalGUIDtoNameDict = parameterRes.data.reduce((acc, item) => {
          acc[item.global_guid] = item.parameter_name;
          return acc;
        }, {});

        console.log("parameterRes:", parameterRes)
        console.log("this.globalGUIDtoNameDict:", this.globalGUIDtoNameDict)

        // 2. 检查路由参数
        if (this.$route.params.index !== NO_ID) {
          // 2.1 获取任务数据
          const taskRes = await getTasks({
            project_id: projectId,
            id: this.$route.query.index
          });
          const taskData = taskRes.data && taskRes.data[0];
          if (!taskData) {
            console.warn("任务数据为空");
            return;
          }
          this.form = taskData;
          console.log("this.form??", this.form);

          // 2.2 处理 ACARS 报告
          const acarsGlobalGuid = this.form['acars_report'];
          this.searchAcarsReport = acarsGlobalGuid
            ? await this.getAcarsName(acarsGlobalGuid)
            : '';

          // 2.3 处理参数列表
          try {
            this.parameterList = JSON.parse(this.form['parameter']);
          } catch (error) {
            console.error("参数解析失败:", error);
            this.parameterList = [];
          }

          // // 2.4 映射 GUID
          // this.parameterList.forEach(item => {
          //   item.name = this.globalGUIDtoNameDict[item.guid];
          // });

          console.log("parameterList is", this.parameterList)
        }
      } catch (error) {
        console.error("数据获取失败:", error);
      }
    },

    async getAcarsName(globalGuid) {
      // 封装获取 ACARS 名称的逻辑，便于复用和测试
      try {
        const acarsRes = await getAcars({ global_guid: globalGuid });
        return acarsRes.data && acarsRes.data[0].name || '';
      } catch (error) {
        console.error("获取 ACARS 名称失败:", error);
        return '';
      }
    },

    savePosition() {
      if (this.selectedRow) {
        this.selectedRow.positionInput = this.dialogInputValue; // 保存输入的值回到选中的行
      }
      this.dialogVisible = false; // 关闭对话框
    },
    returnToTasks() {
      this.$router.push({
        name: 'Task',
        query: {
          currentPage: this.$route.params.currentPage,
          pageSize: this.$route.params.pageSize
        }
      })
    },
    submitTaskName() {
      const currentTaskId = this.$route.query.index;

      const isEditMode = currentTaskId !== -1;

      // 将过滤后的数组转换为JSON字符串并赋值
      this.form['parameter'] = JSON.stringify(this.parameterList.map(item => ({
        guid: item.guid,
        name: item.name,
        value: item.value
      })));

      const taskAction = isEditMode ?
        updateTask(this.form) :
        addTask(this.form);

      taskAction.then(res => {
        this.$router.push({ name: 'Task' });
      }).catch(error => {
        console.log(error);
      });
    },
    // submitTaskName() {
    //   if (this.$route.params.index === -1) {

    //     this.form['parameter'] = JSON.stringify(this.parameterList)
    //     addTask(this.form).then(function (res) {
    //       console.log('happen1', res)
    //     }).catch(function (error) {
    //       console.log(error)
    //     })
    //     this.$router.push({ name: 'Task' })

    //   } else {
    //     this.form['parameter'] = JSON.stringify(this.parameterList)
    //     updateTask(this.form).then(function (res) {
    //       console.log('happen2', res)
    //     }).catch(function (error) {
    //       console.log(error)
    //     })
    //     this.$router.push({ name: 'Task' })
    //   }
    // },
    selectTaskChange() {
      console.log(this.selectTaskName)
    },

    moveItem(currentIndex, positionInput) {
      const moveToIndex = parseInt(positionInput) - 1; // 用户输入位置减 1
      if (moveToIndex >= 0 && moveToIndex < this.parameterList.length) {
        const itemToMove = this.parameterList.splice(currentIndex, 1)[0];
        this.parameterList.splice(moveToIndex, 0, itemToMove);
      } else {
        this.$message.error('Invalid position input');
      }
    },
    async fetchAcarsSuggestions(query, callback) {
      if (query) {
        try {
          getAcars({ name: this.searchAcarsReport }).then((res) => {
            const suggestions = res.data.map(item => {
              return { value: item.name, name: item.name, guid: item.global_guid }; // 创建适合的建议格式
            });
            callback(suggestions)
          })
        } catch (error) {
          console.error('Error fetching task:', error);
          callback([]); // 出现错误时，清空建议
        }
      } else {
        callback([]); // 如果没有输入内容，则清空建议
      }
    },
    selectAcarsReport(item) {
      // 当选择了某个建议时的处理逻辑
      this.searchAcarsReport = item.value; // 更新输入框的值
      this.form['acars_report'] = item.guid
    },



    async fetchParameterSuggestions(query, callback) {
      if (query) {
        try {
          getParameter({ parameter_name: this.searchParameterQuery, project_id: this.$store.getters.project_id }).then((res) => {
            console.log(res.data)
            const suggestions = res.data.map(item => {
              return { value: item.parameter_name, name: item.parameter_name, guid: item.global_guid, show_guid: item.guid, type: item.task_type }; // 创建适合的建议格式
            });
            callback(suggestions)
          })
        } catch (error) {
          console.error('Error fetching task:', error);
          callback([]); // 出现错误时，清空建议
        }
      } else {
        callback([]); // 如果没有输入内容，则清空建议
      }
    },


    selectParameter(item) {
      // 检查 item 是否已经在 parameterList 中，假设通过 guid 属性来判断唯一性
      const exists = this.parameterList.some(param => param.guid == item.guid);

      if (exists) {
        this.$message({
          message: 'The parameterL is already in the list.',
          type: 'warning'
        });
        return; // 如果存在，则停止执行后续操作
      }

      // 当选择了某个建议时的处理逻辑
      this.searchParameterQuery = item.value; // 更新输入框的值
      this.parameterList.push(item); // 将选中的项添加到列表中
    },

    // @intro: 删除列表中指定项
    removeItem(index) {
      this.parameterList.splice(index, 1)
    },
    // @intro: 列表中指定项后移一位
    downItem(index) {
      if (index < this.parameterList.length - 1) {
        const temp = this.parameterList[index + 1]
        this.$set(this.parameterList, index + 1, this.parameterList[index])
        this.$set(this.parameterList, index, temp)
      }
    },
    // @intro: 列表中指定项前移一位
    upItem(index) {
      const temp = this.parameterList[index - 1]
      this.$set(this.parameterList, index - 1, this.parameterList[index])
      this.$set(this.parameterList, index, temp)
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

span {
  display: inline-block;
  width: 200px;
  text-align: right;
  margin-right: 10px;
}

.el-row {
  margin-bottom: 10px;
}

.el-input,
.el-select {
  min-width: 300px;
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

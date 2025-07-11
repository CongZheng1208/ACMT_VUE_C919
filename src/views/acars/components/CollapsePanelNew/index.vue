<template>
  <div>
    <div class="list-item">
      <i style="cursor: pointer; display: inline-block;"
         :class="['fas', isCollapsed ? 'el-icon-arrow-right' : 'el-icon-arrow-down']"
         @click="selectAcarsInfo()">{{ title
        }}</i>
    </div>
    <div v-if="!isCollapsed"
         class="collapse-content">
      <el-row>
        <el-form :model="form"
                 label-position="top"
                 label-width="180px">
          <el-row>
            <el-col :span="10"
                    style="width:60vh">
              <el-form-item label="Name">
                <el-input v-model="form.name"
                          placeholder="Please enter the name"></el-input>
              </el-form-item>
              <el-form-item label="Enable Report">
                <el-switch v-model="form.enable_report"></el-switch>
              </el-form-item>
              <el-form-item label="Prefix">
                <el-input v-model="form.prefix"
                          placeholder="Please enter the prefix"></el-input>
              </el-form-item>
              <el-form-item label="Report ID">
                <el-input v-model="form.report_id"
                          placeholder="Please enter the report id"></el-input>
              </el-form-item>
              <el-form-item label="Exceedance Report">
                <el-switch v-model="form.exceedance_report"></el-switch>
              </el-form-item>
              <div v-if="form.exceedance_report">
                <el-form-item label="Input Parameter Name">
                  <el-autocomplete v-model="searchQuery"
                                   style="width: 40vh;"
                                   :fetch-suggestions="fetchSuggestions"
                                   placeholder="Please enter the exceedance_parameter"
                                   @select="selectParameter"
                                   :clearable="true" />
                </el-form-item>
                <el-form-item label="Engine Location">
                  <el-select v-model="form.engine_location"
                             placeholder="Please select the engine location">
                    <el-option label="Left"
                               value="Left"></el-option>
                    <el-option label="Right"
                               value="Right"></el-option>
                  </el-select>
                </el-form-item>
                <el-form-item label="Trigger ID">
                  <el-input v-model="form.trigger_id"
                            placeholder="Please enter the trigger id"></el-input>
                </el-form-item>
              </div>
            </el-col>
            <el-col :span="14">
              <div style="margin-left:6vh;">
                <el-form-item label="Header Parameter Recording Task">
                  <el-autocomplete v-model="searchHeadTaskQuery"
                                   style="width: 40vh;"
                                   :fetch-suggestions="fetchHeadTaskSuggestions"
                                   placeholder="Please select the header task"
                                   @select="selectHeadTask"
                                   :clearable="true" />
                </el-form-item>
                <el-form-item label="Ordered Parameter Recording Task List">
                  <el-autocomplete v-model="searchTaskQuery"
                                   style="width: 40vh;"
                                   :fetch-suggestions="fetchTaskSuggestions"
                                   placeholder="Please select the task"
                                   @select="selectTask"
                                   :clearable="true" />
                </el-form-item>
                <el-form-item v-if="taskList.length === 0">
                  <label>{{ labelTaskList }}</label>
                </el-form-item>
                <div v-else>
                  <el-table :data="taskList"
                            height="450"
                            border
                            style=" background-color: #ffffff;">
                    <el-table-column label="Options"
                                     min-width="100">
                      <template #default="{ $index }">
                        <el-button type="danger"
                                   icon="el-icon-error"
                                   @click="removeItem($index)"
                                   size="mini"> </el-button>
                        <el-button v-if="$index !== 0"
                                   icon="el-icon-top"
                                   @click="upItem($index)"
                                   size="mini"> </el-button>
                        <el-button icon="el-icon-bottom"
                                   @click="downItem($index)"
                                   size="mini"> </el-button>
                      </template>
                    </el-table-column>
                    <el-table-column prop="name"
                                     sortable
                                     label="Task Name"
                                     min-width="200">
                    </el-table-column>
                    <el-table-column prop="occurrence"
                                     label="Use"
                                     min-width="60">
                      <template #default="{ row }">
                        <el-select v-model="row.occurrence"
                                   placeholder="Select Position">
                          <el-option label="First"
                                     value=0></el-option>
                          <el-option label="Last"
                                     value=-1></el-option>
                        </el-select>
                      </template>
                    </el-table-column>
                  </el-table>
                  <div class="tableBottom">
                    <el-pagination background
                                   layout="total"
                                   :total="taskList.length" />
                  </div>
                </div>
                <div style="margin-top: 2vh;">
                  <el-button type="primary"
                             @click="saveACARS">SAVE</el-button>
                  <el-button @click="toggleCollapse">CANCEL</el-button>
                  <el-button type="danger"
                             @click="deleteAcarsInfo">DELETE</el-button>
                </div>
              </div>
            </el-col>
          </el-row>
        </el-form>
      </el-row>
    </div>
  </div>
</template>
<script>
import { getParameter } from '@/api/parameterDistinctInfo.js'
import { getTasks } from '@/api/task.js'
import { required, minLength, between } from 'vuelidate/lib/validators'
import { addAcars, getAcars, updateAcars, deleteAcars } from '../../../../api/acarsInfo.js'


export default {
  data() {
    return {

      isCollapsed: true,

      labelTaskList: 'No ordered parameter recording tasks',
      taskList: [],
      form: {
        enable_report: false,
        engine_location: "",
        exceedance_parameter: "",
        exceedance_report: false,
        global_guid: "",
        header_task: "",
        id: "",
        modifier_name: null,
        name: "",
        prefix: "",
        project: "",
        record_task: "",
        report_id: "",
        trigger_id: "0"
      },
      searchQuery: '',
      searchTaskQuery: '',
      searchHeadTaskQuery: '',
      // acarsNames: []
    }
  },
  created() {
    const storedProjectId = localStorage.getItem('project_id');
    if (storedProjectId) {
      this.$store.dispatch('user/setProject', storedProjectId);
    }

    // getAcars({
    // }).then((res) => {
    //   this.acarsNames = res.data.map(item => item.name);
    // })
  },
  methods: {

    // 对每一个acars报文进行查询
    selectAcarsInfo() {
      // 新建报文时不做查询功能
      if (this.name == '') {
        this.toggleCollapse()
        this.$v.$reset()
        return
      }

      this.toggleCollapse()
      let tmpObj = {
        name: this.title,
        project_id: this.$store.getters.project_id,
        // project_id: 1,
        page: 1,
        limit: 100
      };
      getAcars(tmpObj).then((res) => {
        let tmpData = {}

        console.log("tmpData", tmpData)
        if (res.data && res.data.length > 0) {
          if (res.data.length > 1) {
            tmpData = res.data.find(item => item.name === this.title);
            // 如果没找到匹配的对象，使用第一个
            if (!tmpData) {
              console.warn(`未找到name为 "${this.title}" 的对象，使用第一个对象`);
              tmpData = res.data[0];
            }
          } else {
            // 只有一个对象，直接使用
            tmpData = res.data[0];
          }

          this.form = tmpData;
        } else {
          this.form = {};
        }

        this.form['enable_report'] = this.form['enable_report'] == 1 ? true : false
        this.form['exceedance_report'] = this.form['exceedance_report'] == 1 ? true : false
        this.form['header_task'] = this.form['header_task'] == "" ? "" : JSON.parse(this.form['header_task'])
        this.form['exceedance_parameter'] = this.form['exceedance_parameter'] == "" ? "" : JSON.parse(this.form['exceedance_parameter'])
        this.taskList = JSON.parse(tmpData['record_task'])

        this.searchQuery = this.form['exceedance_parameter'].value
        this.searchHeadTaskQuery = this.form['header_task'].name
      })
    },
    saveACARS() {
      const validationResult = this.validateData(this.form);
      if (validationResult) {
        // 按钮变灰
        this.$bus.$emit('alreadyCreate', false)
        this.form['enable_report'] = this.form['enable_report'] ? 1 : 0;
        this.form['exceedance_report'] = this.form['exceedance_report'] ? 1 : 0;

        this.form['header_task'] = this.form['header_task'] ? JSON.stringify(this.form['header_task']) : ""
        this.form['exceedance_parameter'] = this.form['exceedance_parameter'] ? JSON.stringify(this.form['exceedance_parameter']) : ""
        this.form['record_task'] = this.taskList ? JSON.stringify(this.taskList) : ""
        this.form['project'] = this.$store.getters.project_id

        // 查重逻辑 - 区分新增和修改场景
        // let isDuplicate = false;
        // const currentName = this.form['name'];

        // if (this.title === "New ACARS Report") {
        //   // 新增场景：直接检查整个列表
        //   isDuplicate = this.acarsNames && this.acarsNames.includes(currentName);
        // } else {
        //   // 修改场景：排除当前记录后检查
        //   const currentIndex = this.acarsNames.indexOf(currentName);
        //   if (currentIndex !== -1) {
        //     // 创建一个不包含当前记录名称的临时列表
        //     const tempNames = [...this.acarsNames];
        //     tempNames.splice(currentIndex, 1);
        //     isDuplicate = tempNames.includes(currentName);
        //   }
        // }

        // if (isDuplicate) {
        //   this.$message.warning('The name already exists, please choose another name');
        //   this.$bus.$emit('alreadyCreate', true); // 恢复按钮状态
        //   return;
        // }

        // 继续保存逻辑
        if (this.title === "New ACARS Report") {
          addAcars(this.form).then((result) => {
            // this.toggleCollapse()
            this.$bus.$emit('refreshAcars', true)
          })
        } else {
          updateAcars(this.form).then((result) => {
            this.toggleCollapse()
            // this.$bus.$emit('refreshAcars', true)
          })
        }

        this.form = {
          enable_report: false,
          engine_location: "",
          exceedance_parameter: "",
          exceedance_report: false,
          global_guid: "",
          header_task: "",
          id: "",
          modifier_name: null,
          name: "",
          prefix: "",
          project: "",
          record_task: "",
          report_id: "",
          trigger_id: "0"
        }
      }
    },


    validateData(data) {
      const isInteger = (value) => {
        return Number.isInteger(Number(value)) && value !== '';
      };

      if (!data.name) {
        this.$message.error("Name must be a non-empty string.");
        return false;
      }

      if (!isInteger(data.report_id)) {
        this.$message.error("Report ID must be a non-empty integer.");
        return false;
      }

      if (data.exceedance_report === 1) {
        if (!isInteger(data.trigger_id)) {
          this.$message.error("Trigger ID must be a non-empty integer when exceedance report is 1.");
          return false;
        }
      }

      return true; // 所有检查通过
    },
    deleteAcarsInfo() {
      // 删除时如果是新建应该让按钮复原
      if (this.title == 'New ACARS Report') {
        this.$bus.$emit('refreshAcars', true)
      } else {

        this.$confirm(`Confirm to remove the task: ${this.form['name']}?`, 'Warning', {
          confirmButtonText: 'Confirm',
          cancelButtonText: 'Cancel',
          type: 'warning'
        }).then(async () => {

          deleteAcars(this.form['id'].toString()).then((result) => {
            this.$bus.$emit('refreshAcars', 'refresh')
          })
          this.$message({
            type: 'success',
            message: 'Delete successd!'
          })
        }).catch(err => { console.error(err) })
      }
    },

    async fetchSuggestions(query, callback) {
      if (query) {
        try {
          getParameter({ parameter_name: this.searchQuery, project_id: this.$store.getters.project_id }).then((res) => {
            const suggestions = res.data.map(item => {
              return { value: item.parameter_name, guid: item.global_guid }; // 创建适合的建议格式
            });
            callback(suggestions)
          })
        } catch (error) {
          console.error('Error fetching parameters:', error);
          callback([]); // 出现错误时，清空建议
        }
      } else {
        callback([]); // 如果没有输入内容，则清空建议
      }
    },
    selectParameter(item) {
      // 当选择了某个建议时的处理逻辑
      this.searchQuery = item.value; // 更新输入框的值
      this.form['exceedance_parameter'] = item
    },
    async fetchHeadTaskSuggestions(query, callback) {
      if (query) {
        try {
          getTasks({ task_name: this.searchHeadTaskQuery }).then((res) => {
            const suggestions = res.data.map(item => {
              return { value: item.task_name, name: item.task_name, guid: item.guid, occurrence: item.task_position };  // 创建适合的建议格式
            });
            callback(suggestions)
          })
        } catch (error) {
          console.error('Error fetching head task:', error);
          callback([]); // 出现错误时，清空建议
        }
      } else {
        callback([]); // 如果没有输入内容，则清空建议
      }
    },
    selectHeadTask(item) {
      // 当选择了某个建议时的处理逻辑
      this.searchHeadTaskQuery = item.value; // 更新输入框的值
      this.form['header_task'] = item
    },

    async fetchTaskSuggestions(query, callback) {
      if (query) {
        try {
          getTasks({ task_name: this.searchTaskQuery }).then((res) => {

            const suggestions = res.data.map(item => {
              return { value: item.task_name, name: item.task_name, guid: item.guid, occurrence: item.task_position }; // 创建适合的建议格式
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
    selectTask(item) {
      // 检查 item 是否已在 taskList 中
      const exists = this.taskList.some(task => task.guid === item.guid); // 假设使用 guid 来唯一识别任务

      if (exists) {
        this.$message({
          message: 'This task has already been selected, please do not add it again.',
          type: 'warning'
        });
        return; // 如果存在，则停止执行后续操作
      }

      // 当选择了某个建议时的处理逻辑
      this.searchTaskQuery = item.value; // 更新输入框的值
      this.taskList.push(item); // 将选中的任务添加到列表中
    },

    // @intro: 删除列表中指定项
    removeItem(index) {
      this.taskList.splice(index, 1)
    },
    // @intro: 列表中指定项后移一位
    downItem(index) {
      if (index < this.taskList.length - 1) {
        const temp = this.taskList[index + 1]
        this.$set(this.taskList, index + 1, this.taskList[index])
        this.$set(this.taskList, index, temp)
      }
    },
    // @intro: 列表中指定项前移一位
    upItem(index) {
      const temp = this.taskList[index - 1]
      this.$set(this.taskList, index - 1, this.taskList[index])
      this.$set(this.taskList, index, temp)
    },
    filterOptionsTaskL() {
      this.filteredOptionsTaskL = this.optionsTaskL.filter(option =>
        option.toLowerCase().includes(this.headerTaskL.toLowerCase())
      )
    },

    filterOptionsTask() {
      this.filteredOptionsTask = this.optionsTask.filter(option =>
        option.toLowerCase().includes(this.headerTask.toLowerCase())
      )
    },


    toggleCollapse() {
      this.isCollapsed = !this.isCollapsed
    }
  },
  validations: {
    name: {
      required,
      minLength: minLength(4)
    },
    prefix: {
      required,
      minLength: minLength(4)
    },
    reportID: {
      required
    },
    engineLocation: {
      required
    },
    excParameter: {
      required
    },
    triggerID: {
      required
    },

    validationGroupExecOff: ['name', 'prefix', 'reportID']

  },

  props: {
    title: {
      type: String,
      required: true
    }
  }
}
</script>
<style scoped>
.el-header {
  background-color: #f8f8f8;
  text-align: center;
  padding: 20px;
}

.task-item {
  margin: 0 5px 10px 5px;
  /* 上右下左 */
}

.list-item {
  background-color: #e7e7e7;
  padding: 10px;
  margin-bottom: 5px;
  text-align: left;
  font-size: 16px;
  align-items: center;
}

.collapse-content {
  background-color: #f8f8f8;
  padding: 10px;
  border-radius: 1%;
  /* 将按钮变为圆形 */
  border: 1.2px solid #EBEEF5;
}

.form__label {
  text-align: right;
}

.form-group {
  max-height: 200px;
  /* 设置最大高度 */
  overflow-y: auto;


  margin-top: 2px;
  margin-bottom: 2px;

  .form__input {
    width: 200px;
    border: 2px solid;
  }

  .form__input:focus {
    border-color: #000000;
    outline: none;
    border: 2px solid;
  }
}

.form-group-error {
  color: #ff0000;

  .form__input {
    width: 200px;
    border-width: 0.5px;
    border-color: #ff0000;
    border: 2px solid;
  }

  .form__input:focus {
    border-width: 0.5px;
    outline-color: #ff0000;
    border-color: #ff0000;
    border: 2px solid;
  }
}

.autocomplete {
  /* margin: auto; */
  /* margin: auto; */
  position: relative;
  width: 200px;
}

.autocomplete-results {
  background-color: #ffffff;
  border: 1px solid #ccc;
  max-height: 300px;
  overflow-y: auto;
  list-style-type: lower-alpha;
  padding: 0;
  margin: 0;
  position: absolute;
  width: 200px;
  box-sizing: border-box;
  z-index: 1;

}

.autocomplete-results li {
  border-bottom: 1px solid #ccc;
}

.autocomplete-results li:last-child {
  border-bottom: none;
}

.autocomplete-results li:hover {
  background-color: #eee;
}

.el-icon-delete {
  border-radius: 10%;
  /* 将按钮变为圆形 */
  border: 10px;
  background-color: transparent;
  /* 将按钮背景设置为黑白色调 */
  color: black;
  /* 将按钮文本颜色设置为黑色 */
  transition: transform 0.3s;
  /* 添加过渡效果动画，可以根据需要调整时间 */
  float: right;
}

.el-icon-delete:hover {
  transform: scale(1.1);
  /* 在悬停时将按钮放大1.1倍，以创建动画效果 */
}

.tableBottom {
  margin-top: -1px;
  padding: 5px;
  background: #fff;
  border: 1.2px solid #EBEEF5;
  position: relative;
}
</style>

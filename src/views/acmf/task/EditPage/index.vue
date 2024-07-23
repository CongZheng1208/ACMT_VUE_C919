<!-- task编辑页面 -->
<template>
  <div>
    <el-col>
      <el-row style="margin-top: 10px">
        <el-button
          plain
          type="success"
          size="mini"
          style="float: right"
          @click="returnToTasks"
          >Back to tasks</el-button
        >
      </el-row>
      <el-row style="height: 70vh; overflow: auto">
        <el-col :span="12">
          <div>
            <el-row>
              <el-form
                ref="nameForm"
                :model="nameForm"
                :rules="rules"
                size="mini"
                label-width="100px"
              >
                <el-row>
                  <el-form-item
                    style="width: 400px; margin-left: 200px"
                    label="Name"
                    prop="inputTaskName"
                  >
                    <el-input v-model="nameForm.inputTaskName" size="mini" />
                  </el-form-item>
                </el-row>
                <el-row>
                  <el-form-item
                    style="width: 400px; margin-left: 200px"
                    label="Task Type"
                    prop="selectTaskName"
                  >
                    <el-select
                      v-model="nameForm.selectTaskName"
                      size="mini"
                      @change="selectTaskChange"
                    >
                      <el-option
                        v-for="item in optionsTask"
                        :key="item.value"
                        :label="item.label"
                        :value="item.value"
                      />
                    </el-select>
                  </el-form-item>
                </el-row>
              </el-form>
            </el-row>
            <el-row>
              <div
                v-show="nameForm.selectTaskName === 'Parameter Recording Task'"
              >
                <RecordingTask ref="task1" />
              </div>
              <div v-show="nameForm.selectTaskName === 'HMU Event Task'">
                <EventTask />
              </div>
              <div v-show="nameForm.selectTaskName === 'Parameter Association'">
                <AssociationTask />
              </div>
            </el-row>
          </div>
        </el-col>
        <el-col :span="12">
          <div
            v-show="
              nameForm.selectTaskName === 'Parameter Recording Task' ||
              nameForm.selectTaskName === 'Parameter Association'
            "
          >
            <TaskSelectTable ref="taskTable" />
          </div>
        </el-col>
      </el-row>
    </el-col>
    <el-col>
      <div style="bottom: 0px">
        <el-button size="mini" type="primary" plain @click="submitTaskName"
          >Save</el-button
        >
        <el-button size="mini" type="primary" plain @click="returnToTasks"
          >Cancel</el-button
        >
      </div>
    </el-col>
  </div>
</template>

<script>
import RecordingTask from "@/views/acmf/task/components/RecordingTask";
import EventTask from "@/views/acmf/task/components/EventTask";
import AssociationTask from "@/views/acmf/task/components/AssociationTask";
import TaskSelectTable from "@/views/acmf/task/components/TaskSelectTable";
// import axios from 'axios'
// import qs from 'qs'
import { taskLibrary } from "@/api/taskInfo";
import { ruleToTask } from "@/api/ruleInfo";

export default {
  components: {
    RecordingTask,
    AssociationTask,
    EventTask,
    TaskSelectTable,
  },
  data() {
    const taskNameCheck = (rule, value, callback) => {
      const tmp = JSON.parse(JSON.stringify(this.$store.state.tasks.totalTask));
      if (this.triggerIndex === -1) {
        for (let i = 0; i < tmp.length; i++) {
          if (value === tmp[i].taskName) {
            return callback(new Error("Task Name Used"));
          }
        }
      }
      if (!value) {
        return callback(new Error("Task Name Required"));
      } else {
        callback();
      }
    };
    return {
      nameForm: {
        inputTaskName: this.$store.state.test,
        selectTaskName: "",
        recordingTaskData: {},
        tableTaskData: {},
      },
      rules: {
        inputTaskName: [{ validator: taskNameCheck, trigger: "blur" }],
      },
      // 所有的任务种类名
      optionsTask: [
        {
          value: "Parameter Recording Task",
          label: "Parameter Recording Task",
        },
        {
          value: "HMU Event Task",
          label: "HMU Event Task",
        },
        {
          value: "Parameter Association",
          label: "Parameter Association",
        },
      ],
      totalTask: [],
      triggerIndex: -1,
      taskNamePre: "",
      test: this.$store.state.test,
    };
  },
  watch: {
    $route: {
      handler(newVal, oldVal) {
        if (newVal.params.index !== undefined) {
          this.taskInitial();
        }

        if (newVal.params.taskname !== undefined) {
          this.taskNamePre = newVal.params.taskname;
        }
        console.log("wahdajdha", this.taskNamePre);
      },
    },
  },

  mounted() {
    this.taskInitial();
    this.$bus.$on("recordingTask", (data) => {
      this.nameForm["recordingTaskData"]["content"] = data;
    });
    this.$bus.$on("taskSelectTable", (data) => {
      this.nameForm["tableTaskData"]["parameter"] = data;
    });
  },
  methods: {
    returnToTasks() {
      this.$router.push({ name: "Task" });
    },
    selectTaskChange() {
      console.log(this.selectTaskName);
    },
    submitTaskName() {
      const tmpTask = JSON.parse(
        JSON.stringify(this.$store.state.tasks.totalTask)
      );
      this.totalTask = tmpTask;
      this.$refs.task1.recordingTaskSend();
      this.$refs.taskTable.tableTaskSend();
      this.nameForm["recordingTaskData"] = JSON.parse(
        JSON.stringify(this.nameForm["recordingTaskData"])
      );
      this.$refs["nameForm"].validate((valid) => {
        if (valid) {
          const tmp = {
            taskName: this.nameForm["inputTaskName"],
            taskType: this.nameForm["selectTaskName"],
          };
          let taskItem = {};
          taskItem = Object.assign(tmp, this.nameForm["recordingTaskData"]);
          taskItem = Object.assign(taskItem, this.nameForm["tableTaskData"]);
          if (this.triggerIndex === -1) {
            // this.totalTask.unshift(taskItem);
            this.totalTask.push(taskItem);
            this.$store.commit("tasks/taskChange", this.totalTask);
            this.$bus.$emit("totalTask", taskItem);
            this.$router.push({ name: "Task" });
            // ///将数据存入数据库中
            const taskData = {
              taskname: taskItem["taskName"],
              tasktype: taskItem["taskType"],
              executionlimit: taskItem["content"]["limitTimes"],
              recorddata: taskItem["content"]["recordRate"],
              starttime: taskItem["content"]["relativeStart"],
              stoptime: taskItem["content"]["relativeStop"],
              parameter: JSON.stringify(taskItem["parameter"]),
              gettype: "save",
            };
            taskLibrary(taskData)
              .then(function (res) {
                console.log("happen", res);
              })
              .catch(function (error) {
                console.log(error);
              });
          } else {
            this.totalTask[this.triggerIndex] = taskItem;
            this.$store.commit("tasks/taskChange", this.totalTask);
            this.$bus.$emit("totalTask", this.totalTask);
            this.$router.push({ name: "Task" });
            console.log("hengheng", this.taskNamePre);
            // ///更新数据库
            const taskData = {
              taskname: taskItem["taskName"],
              tasktype: taskItem["taskType"],
              executionlimit: taskItem["content"]["limitTimes"],
              recorddata: taskItem["content"]["recordRate"],
              starttime: taskItem["content"]["relativeStart"],
              stoptime: taskItem["content"]["relativeStop"],
              parameter: JSON.stringify(taskItem["parameter"]),
              gettype: "update",
              tasknamepre: this.taskNamePre,
            };
            taskLibrary(taskData)
              .then(function (res) {
                console.log("happen2", res);
              })
              .catch(function (error) {
                console.log(error);
              });

            const taskChange = {
              taskname: taskItem["taskName"],
              prename: this.taskNamePre,
              gettype: "taskChange",
            };
            ruleToTask(taskChange)
              .then(function (res) {
                console.log(res);
              })
              .catch(function (error) {
                console.log(error);
              });
          }
        } else {
          console.log("error submit!!");
          return false;
        }
      });
    },
    taskInitial() {
      const data = this.$route.params.index;
      this.triggerIndex = data;
      if (data === -1) {
        this.nameForm["inputTaskName"] = "";
        this.nameForm["selectTaskName"] = "";
        this.$refs.task1.recordingTaskForm = {
          inputLimitNum: 0,
          selectRate: "1",
          inputStart: 0,
          inputStop: 0,
        };
        this.$refs.taskTable.tableData = [];
      } else {
        const tmp = JSON.parse(
          JSON.stringify(this.$store.state.tasks.totalTask)
        );
        console.log("257", tmp);
        this.nameForm["inputTaskName"] = tmp[this.triggerIndex]["taskName"];
        this.nameForm["selectTaskName"] = tmp[this.triggerIndex]["taskType"];
        this.$refs.task1.recordingTaskForm = {
          inputLimitNum: tmp[this.triggerIndex]["executionLimit"],
          selectRate: tmp[this.triggerIndex]["recordData"],
          inputStart: tmp[this.triggerIndex]["startTime"],
          inputStop: tmp[this.triggerIndex]["stopTime"],
        };
        const tmpLength = tmp[this.triggerIndex]["parameter"].length;
        let tmpArrar = [];
        const tmpArrarTotal = [];
        for (let i = 0; i < tmpLength; i++) {
          tmpArrar = this.$store.state.parameters.checkParameter.filter(
            (item) => {
              return (
                item.Guid.indexOf(
                  tmp[this.triggerIndex]["parameter"][i]["guid"]
                ) > -1
              );
            }
          );
          tmpArrarTotal.push(tmpArrar[0]);
        }
        this.$refs.taskTable.tableData = tmpArrarTotal;
      }
    },
  },
};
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
</style>

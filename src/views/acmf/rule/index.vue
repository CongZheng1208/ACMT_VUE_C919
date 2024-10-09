<template>
  <div style="margin-top: 10px">
    <el-row>
      <el-button
        type="primary"
        style="float: right; margin-right: 10px"
        @click="createNewRule"
        >NewRule</el-button
      >
      <!-- <el-button
        type="primary"
        style="float: right; margin-right: 10px"
        @click="exportXML"
        >exportXML</el-button
      > -->
    </el-row>
    <el-row>
      <el-table :data="totalRule">
        <el-table-column label="Name" prop="name" />
        <!--        <el-table-column
          label="Priority"
          prop="priority"
          sortable
        ></el-table-column>-->
        <el-table-column align="right">
          <template slot="header">
            <el-row>
              <el-input size="mini" style="width: 400px" placeholder="Name" />
            </el-row>
          </template>
          <template slot-scope="scope">
            <el-button
              type="success"
              icon="el-icon-edit"
              @click="editRule(scope.$index, scope.row)"
              >Edit</el-button
            >
            <el-button
              icon="el-icon-delete"
              type="danger"
              plain
              @click="deleteRule(scope.$index, scope.row)"
              >Delete</el-button
            >
          </template>
        </el-table-column>
      </el-table>
    </el-row>
  </div>
</template>

<script>
// import qs from "qs";
// import axios from "axios";
// import { mapState } from "vuex";
import { ruleLibrary, ruleToTask } from "@/api/ruleInfo.js";
import { taskLibrary } from "@/api/taskInfo.js";
import { clickExportFile } from "@/xml/exportXML";
import {
  reformParameter,
  parseContentInfo,
  strParseXml,
} from "../../../utils/xmlParse.js";
import builder from "xmlbuilder";
import { ruleGet } from "../../../../api/ruleInfo";

export default {
  data() {
    return {
      tableInfo: [],
      totalRule: [],
      // 控制三个子页面的初始化操作
      rulePropertyInit: 0,
      ruleConditionsInit: 0,
      ruleTaskInit: 0,
    };
  },
  // 映射vuex
  computed: {
    // ...mapState([
    //   'rulePropertyInit',
    //   'ruleConditionsInit',
    //   'ruleTaskInit'
    //   ])
  },
  mounted() {
    console.log("hhahaa");
    ruleGet({}).then((res) => {
      console.log(res);
    });
    console.time("ruleIndex");
    this.ruleLibraryInit();
    this.taskLibraryInit();
    this.$bus.$on("totalRule", (data) => {
      this.$router.push({ name: "Rule" });
      Promise.all([this.ruleLibraryInit()]).then(() => {});
    });
    console.timeEnd("ruleIndex");
  },
  methods: {
    // 将rules和tasks相对应
    ruleMapTask(str) {
      const ruleMapTaskArray = this.$store.state.rule.ruletotask;
      for (const map of ruleMapTaskArray) {
        if (map["rulename"] === str) {
          return JSON.parse(map["taskname"]);
        }
      }
    },
    exportXML() {
      // 每次点击时进行重组
      const tmpStr = reformParameter();
      this.$store.commit("parameters/reformedParameter", tmpStr);
      const acmf = builder.create("acmf");
      // 加载所需rule和task列表
      const ruleArray = this.$store.state.rules.totalRule;
      const taskArray = this.$store.state.tasks.totalTask;
      // 组装rules部分内容
      const rules = acmf.ele("Rules");
      // 相关的章节号？目前未知
      // let aircraftPart = rule.ele("AircraftPart")
      // aircraftPart.att("ATAChapter", 0)
      // aircraftPart.att("ATASubsection", 0)
      // 处理单个rule的情况
      console.log(ruleArray);
      for (const eachRule of ruleArray) {
        const rule = rules.ele("Rule");
        for (const ruleKey of Object.keys(eachRule)) {
          // name
          if (ruleKey === "name") {
            rule.att("Name", eachRule[ruleKey]);
          }
          // ConditionEvaluation
          if (ruleKey === "trigger") {
            if (eachRule[ruleKey] === "change from False to True") {
              rule.att("ConditionEvaluation", "risingEdge");
            }
            if (eachRule[ruleKey] === "change from True to False") {
              rule.att("ConditionEvaluation", "fallingEdge");
            }
            if (eachRule[ruleKey] === "changevalues") {
              rule.att("ConditionEvaluation", "changevalues");
            }
          }
          // CyclesToSteadyState
          if (ruleKey === "cycles") {
            rule.att("CyclesToSteadyState", eachRule[ruleKey]);
          }
          // Rate
          if (ruleKey === "rate") {
            rule.att("Rate", eachRule[ruleKey]);
          }
          // DataGroup
          if (ruleKey === "group") {
            rule.att("DataGroup", eachRule[ruleKey]);
          }
          // EventLogLimit
          if (ruleKey === "logLimit") {
            rule.att("EventLogLimit", eachRule[ruleKey]);
          }
          // StartDelay
          if (ruleKey === "delay") {
            rule.att("StartDelay", eachRule[ruleKey]);
          }
          // SuppressEventRecording
          if (ruleKey === "recordCheck") {
            rule.att("SuppressEventRecording", eachRule[ruleKey]);
          }
          // TriggerLimit
          if (ruleKey === "triggerLimit") {
            rule.att("TriggerLimit", eachRule[ruleKey]);
          }
          // Condition组织
          if (ruleKey === "conditions") {
            // 每个condition
            const mainBody = rule.ele("MainBody");
            for (let i = 0; i < eachRule["conditions"].length; i++) {
              if (i === 0) {
                for (const conditionType of Object.keys(
                  eachRule["conditions"][i]
                )) {
                  // 主代码框中字符串处理
                  if (conditionType === "computeBox") {
                    const checkStr = eachRule["conditions"][i][conditionType];
                    const resultArray = parseContentInfo(checkStr);
                    const resultObject = strParseXml(resultArray);
                    const tmpResultObject = this.parseNestedStructure(
                      resultObject,
                      "Main"
                    );
                    // resultObject = {
                    //   MainBody: tmpResultObject
                    // }

                    mainBody.ele(tmpResultObject);
                    const exprString = {
                      exprString: eachRule["conditions"][i][conditionType],
                    };
                    mainBody.ele(exprString);
                  }
                  // MeM模块处理
                  if (conditionType === "memoryBox") {
                    // const memObject = {};
                    const memOps = mainBody.ele("MemOps");

                    for (const memory of eachRule["conditions"][i][
                      conditionType
                    ]) {
                      let memoryObject = {};
                      if (!isNaN(memory["content"])) {
                        const floatVal = parseFloat(memory["content"]);
                        // const intVal = parseInt(memory['content']);
                        let memNumObj = {};
                        memoryObject = {};
                        if (floatVal % 1 === 0) {
                          memNumObj = {
                            ConstantInt: memory["content"],
                          };
                        } else {
                          memNumObj = {
                            ConstantFloat: memory["content"],
                          };
                        }
                        if (memory["type"] === "Store in memory") {
                          memoryObject = {
                            "@Function": "ms",
                            Expression: memNumObj,
                          };
                          memoryObject = {
                            MemOp: memoryObject,
                          };
                        }
                        if (memory["type"] === "Add to memory") {
                          memoryObject = {
                            "@Function": "mp",
                            Expression: memNumObj,
                          };
                          memoryObject = {
                            MemOp: memoryObject,
                          };
                        }
                        if (memory["type"] === "Subtract from memory") {
                          memoryObject = {
                            "@Function": "mm",
                            Expression: memNumObj,
                          };
                          memoryObject = {
                            MemOp: memoryObject,
                          };
                        }
                        if (memory["type"] === "Clear memory") {
                          memoryObject = {
                            "@Function": "mc",
                          };
                          memoryObject = {
                            MemOp: memoryObject,
                          };
                        }
                      } else {
                        const memoryStr = memory["content"];
                        const memoryArray = parseContentInfo(memoryStr);
                        memoryObject = strParseXml(memoryArray);
                        if (memory["type"] === "Store in memory") {
                          memoryObject = {
                            "@Function": "ms",
                            Expression: this.parseNestedStructure(
                              memoryObject,
                              "Mem"
                            ),
                          };
                          memoryObject = {
                            MemOp: memoryObject,
                          };
                        }
                        if (memory["type"] === "Add to memory") {
                          memoryObject = {
                            "@Function": "mp",
                            Expression: this.parseNestedStructure(
                              memoryObject,
                              "Mem"
                            ),
                          };
                          memoryObject = {
                            MemOp: memoryObject,
                          };
                        }
                        if (memory["type"] === "Subtract from memory") {
                          memoryObject = {
                            "@Function": "mm",
                            Expression: this.parseNestedStructure(
                              memoryObject,
                              "Mem"
                            ),
                          };
                          memoryObject = {
                            MemOp: memoryObject,
                          };
                        }
                        if (memory["type"] === "Clear memory") {
                          memoryObject = {
                            "@Function": "mc",
                          };
                          memoryObject = {
                            MemOp: memoryObject,
                          };
                        }
                      }
                      memOps.ele(memoryObject);
                    }
                  }
                  // Timer模块处理
                  if (conditionType === "timeBox") {
                    const timer = mainBody.ele("Timers");
                    for (const time of eachRule["conditions"][i][
                      conditionType
                    ]) {
                      const timerObj = {
                        timer: {
                          "@Function": time["timeTodo"],
                          "@SelectedTimer": time["timeType"],
                        },
                      };
                      timer.ele(timerObj);
                    }
                  }
                }
              }
            }
          }
        }
        // 陈列与该Rule相关联的Task
        for (const ruleToTask of this.$store.state.rules.ruletotask) {
          if (ruleToTask["rulename"] === eachRule["name"]) {
            const ruleMap = rule.ele("Tasks");
            const ruleMapArray = JSON.parse(ruleToTask["taskname"]);
            for (const task of ruleMapArray) {
              const ruleMapObj = {
                task: task,
              };
              ruleMap.ele(ruleMapObj);
            }
          }
        }
        // const alternates = rule.ele("Alternates");
        for (let i = 1; i < eachRule["conditions"].length; i++) {
          const alternate = rule.ele("Alternate");

          for (const conditionType of Object.keys(eachRule["conditions"][i])) {
            // 主代码框中字符串处理
            if (conditionType === "computeBox") {
              const checkStr = eachRule["conditions"][i][conditionType];
              const resultArray = parseContentInfo(checkStr);
              const resultObject = strParseXml(resultArray);
              const tmpResultObject = this.parseNestedStructure(
                resultObject,
                "Main"
              );

              alternate.ele(tmpResultObject);
              const exprString = {
                exprString: eachRule["conditions"][i][conditionType],
              };
              alternate.ele(exprString);
            }
            // MeM模块处理
            if (conditionType === "memoryBox") {
              // const memObject = {};
              const memOps = alternate.ele("MemOps");

              for (const memory of eachRule["conditions"][i][conditionType]) {
                let memoryObject = {};
                if (!isNaN(memory["content"])) {
                  const floatVal = parseFloat(memory["content"]);
                  // const intVal = parseInt(memory['content'])
                  let memNumObj = {};
                  memoryObject = {};
                  if (floatVal % 1 === 0) {
                    memNumObj = {
                      ConstantInt: memory["content"],
                    };
                  } else {
                    memNumObj = {
                      ConstantFloat: memory["content"],
                    };
                  }
                  if (memory["type"] === "Store in memory") {
                    memoryObject = {
                      "@Function": "ms",
                      Expression: memNumObj,
                    };
                    memoryObject = {
                      MemOp: memoryObject,
                    };
                  }
                  if (memory["type"] === "Add to memory") {
                    memoryObject = {
                      "@Function": "mp",
                      Expression: memNumObj,
                    };
                    memoryObject = {
                      MemOp: memoryObject,
                    };
                  }
                  if (memory["type"] === "Subtract from memory") {
                    memoryObject = {
                      "@Function": "mm",
                      Expression: memNumObj,
                    };
                    memoryObject = {
                      MemOp: memoryObject,
                    };
                  }
                  if (memory["type"] === "Clear memory") {
                    memoryObject = {
                      "@Function": "mc",
                    };
                    memoryObject = {
                      MemOp: memoryObject,
                    };
                  }
                } else {
                  const memoryStr = memory["content"];
                  const memoryArray = parseContentInfo(memoryStr);
                  memoryObject = strParseXml(memoryArray);

                  if (memory["type"] === "Store in memory") {
                    memoryObject = {
                      "@Function": "ms",
                      Expression: this.parseNestedStructure(
                        memoryObject,
                        "Mem"
                      ),
                    };
                    memoryObject = {
                      MemOp: memoryObject,
                    };
                  }

                  if (memory["type"] === "Add to memory") {
                    memoryObject = {
                      "@Function": "mp",
                      Expression: this.parseNestedStructure(
                        memoryObject,
                        "Mem"
                      ),
                    };
                    memoryObject = {
                      MemOp: memoryObject,
                    };
                  }

                  if (memory["type"] === "Subtract from memory") {
                    memoryObject = {
                      "@Function": "mm",
                      Expression: this.parseNestedStructure(
                        memoryObject,
                        "Mem"
                      ),
                    };
                    memoryObject = {
                      MemOp: memoryObject,
                    };
                  }

                  if (memory["type"] === "Clear memory") {
                    memoryObject = {
                      "@Function": "mc",
                    };
                    memoryObject = {
                      MemOp: memoryObject,
                    };
                  }
                }
                memOps.ele(memoryObject);
              }
            }
            // Timer模块处理
            if (conditionType === "timeBox") {
              const timer = rule.ele("Timers");
              for (const time of eachRule["conditions"][i][conditionType]) {
                const timerObj = {
                  timer: {
                    "@Function": time["timeTodo"],
                    "@SelectedTimer": time["timeType"],
                  },
                };
                timer.ele(timerObj);
              }
            }
          }
        }
      }

      // 开始对Task功能进行封装
      const tasks = acmf.ele("Tasks");
      for (const eachtask of taskArray) {
        if (eachtask["taskType"] === "Parameter Recording Task") {
          let task = {
            "@ExecLimit": eachtask["executionLimit"],
            "@Name": eachtask["taskName"],
            RecordRate: eachtask["recordData"],
            StartRel: eachtask["startTime"],
            StopRel: eachtask["stopTime"],
          };
          task = { ParameterRecordingTask: task };
          const recordTask = tasks.ele(task).ele("Parameters");
          for (const parameter of eachtask["parameter"]) {
            const parameterObj = {};
            parameterObj["parameter"] = {
              "@ExternalID": parameter["guid"],
              "@Name": parameter["name"],
            };
            recordTask.ele(parameterObj);
          }
        }
        if (eachtask["taskType"] === "HMU Event Task") {
          let task = {
            "@ExecLimit": eachtask["executionLimit"],
            "@Name": eachtask["taskName"],
            RecordRate: eachtask["recordData"],
            StartRel: eachtask["startTime"],
            StopRel: eachtask["stopTime"],
          };
          task = { HmuEventTask: task };
          const recordTask = tasks.ele(task).ele("Parameters");
          for (const parameter of eachtask["parameter"]) {
            const parameterObj = {};
            parameterObj["parameter"] = {
              "@ExternalID": parameter["guid"],
              "@Name": parameter["name"],
            };
            recordTask.ele(parameterObj);
          }
        }

        if (eachtask["taskType"] === "Parameter Association") {
          let task = {
            "@ExecLimit": eachtask["executionLimit"],
            "@Name": eachtask["taskName"],
            RecordRate: eachtask["recordData"],
            StartRel: eachtask["startTime"],
            StopRel: eachtask["stopTime"],
          };
          task = { ParameterAssociation: task };
          const recordTask = tasks.ele(task).ele("Parameters");
          for (const parameter of eachtask["parameter"]) {
            const parameterObj = {};
            parameterObj["parameter"] = {
              "@ExternalID": parameter["guid"],
              "@Name": parameter["name"],
            };
            recordTask.ele(parameterObj);
          }
        }
      }
      const xml = acmf.end({ pretty: true });
      clickExportFile(xml);
    },

    // intro: 实现递归生成firstExpression和secondExpression
    parseNestedStructure(obj, type) {
      let newObj = {};
      let newLeftObj = {};
      let newRightObj = {};

      // @intro: 参数函数数组
      const event_function_array = [
        "event_current_state",
        "event_current_state_time",
        "event_previous_state",
        "event_previous_state_time",
      ];

      // @intro: 前端事件函数名和xml对应名的映射
      const event_function_map = {
        event_current_state: "current_state",
        event_current_state_time: "current_state_time",
        event_previous_state: "previous_state",
        event_previous_state_time: "previous_state_time",
      };

      // @intro: 前端参数名和xml对应名的映射
      const parameter_function_map = {
        param_value_scaled: "value_scaled",
        param_is_valid: "validity_valid",
        param_is_updated: "validity_updated",
        param_is_acquired: "validity_acquired",
        param_is_derived: "validity_derived",
        param_value_unscaled: "value",
        param_validity_unmasked: "validity",
        param_raw: "raw",
      };

      // @intro: 事件函数数组
      const parameter_function_array = [
        "param_value_scaled",
        "param_is_valid",
        "param_is_updated",
        "param_is_acquired",
        "param_is_derived",
        "param_value_unscaled",
        "param_validity_unmasked",
        "param_raw",
      ];

      // define a object to map the operators
      const operatorMap = {
        ">=": "GREATERTHANEQUALTO",
        "<=": "LESSTHANEQUALTO",
        "<": "LESSTHAN",
        ">": "GREATERTHAN",
        "!=": "NOTEQUALTO",
        "==": "EQUALTO",
        AND: "AND",
        XOR: "XOR",
        OR: "OR",
      };

      // 针对对象的左分支处理
      if (typeof obj["FirstExpression"] === "object") {
        newLeftObj = this.parseNestedStructure(obj["FirstExpression"], type);
      } else {
        if (typeof obj["FirstExpression"] === "string") {
          if (!isNaN(obj["FirstExpression"])) {
            const floatVal = parseFloat(obj["FirstExpression"]);
            // const intVal = parseInt(obj['FirstExpression'])
            if (floatVal % 1 === 0) {
              newLeftObj = {
                ConstantInt: obj["FirstExpression"],
              };
            } else {
              newLeftObj = {
                ConstantFloat: obj["FirstExpression"],
              };
            }
          }
          if (
            obj["FirstExpression"] === "True" ||
            obj["FirstExpression"] === "False"
          ) {
            newLeftObj = { ConstantBoolean: obj["FirstExpression"] };
          } else if (obj["FirstExpression"] === "MEM") {
            newLeftObj = { MemFunc: "" };
          } else if (
            obj["FirstExpression"] === "Timer1" ||
            obj["FirstExpression"] === "Timer2"
          ) {
            const timerObj = {
              "@SelectedTimer": obj["FirstExpression"],
            };
            newLeftObj["Timer"] = timerObj;
          } else {
            const functionStr = obj["FirstExpression"].split("-")[0];
            const parameterStr = obj["FirstExpression"].split("-")[1];
            // 如果是参数类型的话
            if (parameter_function_array.includes(functionStr)) {
              const tmpArray = this.$store.state.parameters.contentInfo;
              let guidStr = "";
              for (let i = 0; i < tmpArray.length; i++) {
                if (tmpArray[i]["value"] === parameterStr) {
                  guidStr = tmpArray[i]["Guid"];
                }
              }
              newLeftObj = {
                Parameter: {
                  "@ExternalID": guidStr,
                  "@Function": parameter_function_map[functionStr],
                  "@Name": parameterStr,
                },
              };
            }

            // 如果是事件类型的话
            if (event_function_array.includes(functionStr)) {
              // const tmpArray = this.$store.state.rules.totalRule;
              // const guidStr = "";
              newLeftObj = {
                Event: {
                  "@EventFunction": event_function_map[functionStr],
                  "@Name": parameterStr,
                },
              };
            }
          }
        }
      }
      // 针对对象的右分支处理
      if (typeof obj["SecondExpression"] === "object") {
        newRightObj = this.parseNestedStructure(obj["SecondExpression"], type);
      } else {
        if (typeof obj["SecondExpression"] === "string") {
          if (!isNaN(obj["SecondExpression"])) {
            const floatVal = parseFloat(obj["SecondExpression"]);
            // const intVal = parseInt(obj['SecondExpression']);
            if (floatVal % 1 === 0) {
              newRightObj = {
                ConstantInt: obj["SecondExpression"],
              };
            } else {
              newRightObj = {
                ConstantFloat: obj["SecondExpression"],
              };
            }
          } else {
            if (
              obj["SecondExpression"] === "True" ||
              obj["SecondExpression"] === "False"
            ) {
              newRightObj = { ConstantBoolean: obj["SecondExpression"] };
            } else if (obj["SecondExpression"] === "MEM") {
              newRightObj = { MemFunc: "" };
            } else if (
              obj["SecondExpression"] === "Timer1" ||
              obj["SecondExpression"] === "Timer2"
            ) {
              const timerObj = {
                "@SelectedTimer": obj["SecondExpression"],
              };
              newRightObj["Timer"] = timerObj;
            } else {
              const functionStr = obj["SecondExpression"].split("-")[0];
              const parameterStr = obj["SecondExpression"].split("-")[1];

              // 如果是参数类型的话
              if (parameter_function_array.includes(functionStr)) {
                const tmpArray = this.$store.state.parameters.contentInfo;
                let guidStr = "";
                for (let i = 0; i < tmpArray.length; i++) {
                  if (tmpArray[i]["value"] === parameterStr) {
                    guidStr = tmpArray[i]["Guid"];
                  }
                }
                newRightObj = {
                  Parameter: {
                    "@ExternalID": guidStr,
                    "@Function": parameter_function_map[functionStr],
                    "@Name": parameterStr,
                  },
                };
              }
              // 如果是事件类型的话
              if (event_function_array.includes(functionStr)) {
                // const tmpArray = this.$store.state.rules.totalRule;
                // const guidStr = ""
                newRightObj = {
                  Event: {
                    "@EventFunction": event_function_map[functionStr],
                    "@Name": parameterStr,
                  },
                };
              }
            }
          }
        }
      }
      if (type === "Main") {
        newObj["MainBody"] = {
          FirstExpression: newLeftObj,
          Operator: operatorMap[obj["Operator"]],
          SecondExpression: newRightObj,
        };
      }
      if (type === "Mem") {
        newObj = {
          FirstExpression: newLeftObj,
          Operator: operatorMap[obj["Operator"]],
          SecondExpression: newRightObj,
        };
      }
      return newObj;
    },
    // 将所有的Rules导出为一个合适的XML
    // exportXML(){
    //   //设定dom格式
    //   let acmfXML = document.implementation.createDocument("", "", null)
    //   //@最大根节点：acmf
    //   let acmf = acmfXML.createElement("acmf");
    //   let rules = acmfXML.createElement("Rules");
    //   let ruleArray = this.$store.state.totalRule
    //   let taskArray = this.$store.state.totalTask
    //   //处理Rule页面的xml组成
    //   for(let eachRule of ruleArray)
    //   {
    //     let tasks = acmfXML.createElement("Tasks");
    //     let rule = acmfXML.createElement("Rule");
    //     //todo:需要一个函数来进行语义判断
    //     let mainBody = acmfXML.createElement("MainBody");
    //     let firstExpression = acmfXML.createElement("FirstExpression");
    //     let operator = acmfXML.createElement("Operator");
    //     let secondExpression = acmfXML.createElement("SecondExpression");
    //     let exportString = acmfXML.createElement("exportString");
    //     let ruleString = "";
    //     let tmpArray = [];
    //     for(let ruleKey of Object.keys(eachRule))
    //     {

    //       if(ruleKey!="conditions" && ruleKey!="saveRuleSpan")
    //       {
    //         rule.setAttribute(ruleKey, eachRule[ruleKey])
    //         if(ruleKey == "name"){
    //           tmpArray = this.ruleMapTask(eachRule[ruleKey])
    //         }
    //       }
    //       else
    //       {
    //         if(ruleKey=="conditions")
    //         {
    //           let judgeIndex = 0
    //           for(let eachParameter of eachRule[ruleKey])
    //           {
    //             let parameter = acmfXML.createElement("Parameter");
    //             ruleString = ruleString + " " + eachParameter['value'] + " ";
    //             if(eachParameter['type'])
    //             {
    //               parameter.setAttribute("ExternalID", eachParameter['guid'])
    //               parameter.setAttribute("Name", eachParameter['value'])
    //               if(judgeIndex == 0)
    //               {
    //                 firstExpression.appendChild(parameter)
    //                 judgeIndex++
    //               }
    //               else
    //                 secondExpression.appendChild(parameter)
    //             }
    //             else
    //             {
    //               operator.textContent = eachParameter['value']
    //             }
    //           }
    //         }
    //       }
    //     }
    //     mainBody.appendChild(firstExpression)
    //     mainBody.appendChild(operator)
    //     mainBody.appendChild(secondExpression)
    //     exportString.textContent = ruleString
    //     rule.appendChild(exportString)
    //     rule.appendChild(mainBody)
    //     rules.appendChild(rule)
    //     for(let taskName of tmpArray)
    //     {
    //       let task = acmfXML.createElement("Task");
    //       task.textContent = taskName
    //       tasks.appendChild(task)
    //     }
    //     rules.appendChild(tasks)
    //   }
    //   //处理Task页面的xml组成
    //   let tasks = acmfXML.createElement("Tasks");
    //   for(let eachTask of taskArray)
    //   {
    //     let tmpTask = acmfXML.createElement("Task")
    //     let task = acmfXML.createElement(eachTask['taskType'].replace(/\s*/g,""));
    //     let parameters = acmfXML.createElement("Parameters");
    //     for(let eachTaskKey of Object.keys(eachTask))
    //     {
    //       if(eachTaskKey == "taskType")
    //       {
    //         //
    //       }
    //       else
    //       {
    //         if(eachTaskKey != "parameter")
    //         {
    //           task.setAttribute(eachTaskKey, eachTask[eachTaskKey])
    //         }
    //         else
    //         {
    //           for(let parameterText of eachTask[eachTaskKey])
    //           {
    //             let parameter = acmfXML.createElement("Parameter");
    //             parameter.setAttribute("ExternalID", parameterText)
    //             parameters.appendChild(parameter)
    //           }
    //         }
    //       }
    //     }
    //     task.appendChild(parameters)
    //     tasks.appendChild(task)
    //   }
    //   acmf.appendChild(rules)
    //   acmf.appendChild(tasks)
    //   let res = xmlToString(acmf)
    //   clickExportFile(res)
    // },

    // 创建一个新的Rule
    createNewRule() {
      this.$store.commit("rules/rulePageShow", 0);
      const tmpInit = {
        name: "",
        group: "default",
        rate: "Snapshot",
        delay: 0,
        cycles: 0,
        triggerLimit: 0,
        logLimit: 0,
        trigger: "changevalues",
        part: "",
        recordCheck: false,
        conditions: [],
        spannum: [],
      };
      this.$store.commit("rules/ruleJudge", 1);
      this.$router.push({
        path: "/acmf/editrule",
        query: {
          index: -1,
          info: tmpInit,
        },
      });
    },
    // 以已有的Rule为基础进行页面刷新
    editRule(index, row) {
      this.$store.commit("rules/rulePageShow", 0);
      this.$store.commit("rules/ruleJudge", 0);
      this.$router.push({
        path: "/acmf/editrule",
        query: {
          index: index,
          info: row,
        },
      });
    },
    deleteRule(index, row) {
      this.totalRule.splice(index, 1);
      this.$store.commit("rules/ruleChange1", this.totalRule);
      ruleLibrary({ gettype: "delete", name: row.name }).then((res) => {});
      ruleToTask({ gettype: "delete", name: row.name }).then((res) => {});
    },
    ruleLibraryInit() {
      return new Promise((resolve, reject) => {
        ruleLibrary({ gettype: "init" }).then((res) => {
          if (res.data !== "0 Result") {
            this.totalRule = JSON.parse(JSON.stringify(res.data));
            this.$store.commit("rules/ruleChange1", this.totalRule);
          } else {
            return;
          }
        });
        ruleToTask({ gettype: "init" }).then((res) => {
          if (res.data !== "0 Result") {
            const tmp = JSON.parse(JSON.stringify(res.data));
            this.$store.commit("rules/ruletotask", tmp);
          } else {
            return;
          }
        });
      });
    },
    // 实现从数据库初始化Task页面的功能
    taskLibraryInit() {
      taskLibrary({ gettype: "init" }).then((res) => {
        if (res.data !== "0 Result") {
          this.totalTask = JSON.parse(JSON.stringify(res.data));
          this.$store.commit("tasks/taskChange", this.totalTask);
        }
      });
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
</style>

<template>
  <div>
    <div style="margin-top: 10px">
      <el-row>
        <el-button
          type="primary"
          style="float: right; margin-right: 10px"
          @click="exportXML"
          >exportXML</el-button
        >
        <el-button
          size="mini"
          type="primary"
          style="float: right; margin-right: 10px"
          @click="handleUpload"
          >importXML
        </el-button>
        <input
          style="display: none"
          ref="upLoadXmlInput"
          type="file"
          accept=".xml"
          @change="handleClick"
        />
      </el-row>
      <el-row style="margin-top: 20px" :gutter="20">
        <el-col :span="12">
          <el-card
            style="margin-left: 10px; height: calc(100vh - 180px)"
            class="box-card"
          >
            <div slot="header" class="clearfix">
              <span>rules</span>
              <el-button
                icon="el-icon-edit-outline"
                style="float: right; padding: 3px 0"
                type="text"
                @click="goToRule"
                >ruleEditor</el-button
              >
            </div>
            <div style="margin-top: ">
              <el-table :data="ruleShowData" style="width: 100%">
                <el-table-column prop="data"> </el-table-column>
              </el-table>
            </div>
          </el-card>
        </el-col>
        <el-col :span="12">
          <el-card
            style="margin-right: 10px; height: calc(100vh - 180px)"
            class="box-card"
          >
            <div slot="header" class="clearfix">
              <span>tasks</span>
              <el-button
                icon="el-icon-edit-outline"
                style="float: right; padding: 3px 0"
                type="text"
                @click="goToTask"
                >taskEditor</el-button
              >
            </div>
            <div style="margin-top: ">
              <el-table :data="taskShowData" style="width: 100%">
                <el-table-column prop="data"> </el-table-column>
              </el-table>
            </div>
          </el-card>
        </el-col>
      </el-row>
    </div>
  </div>
</template>

<script>
import { ruleLibrary, ruleToTask } from "@/api/ruleInfo.js";
import { taskLibrary } from "@/api/taskInfo.js";
import {
  reformParameter,
  parseContentInfo,
  strParseXml,
} from "../../../utils/xmlParse.js";

import X2JS from "x2js";

import { clickExportFile } from "@/xml/exportXML";
import builder from "xmlbuilder";

export default {
  name: "ComponentName",
  data() {
    return {
      ruleData: [],
      taskData: [],
      ruleShowData: [],
      taskShowData: [],
    };
  },
  methods: {
    /**
     * @description:通过按钮触发上传input动作
     * @author:flylongwang
     */
    handleUpload() {
      this.$refs["upLoadXmlInput"].click();
      console.log("data128128");
    },

    /**
     * @description:上传input获取所需要解析的文件后进行的动作
     * @author:flylongwang
     */
    handleClick(e) {
      const files = e.target.files;
      const rawFile = files[0]; // only use files[0]
      if (!rawFile) return;
      this.upload(rawFile);
    },

    /**
     * @description:获得文件后，对文件进行处理
     * @author:flylongwang
     */
    upload(rawFile) {
      this.$refs["upLoadXmlInput"].value = null;
      const reader = new FileReader();
      let xmlContent = {};
      reader.readAsArrayBuffer(rawFile);
      reader.onload = (e) => {
        const data = e.target.result;
        const decoder = new TextDecoder();
        const str = decoder.decode(data);
        const x2js = new X2JS();
        xmlContent = x2js.xml2js(str);
        console.log("xmlContent", xmlContent);
        xmlContent = this.organizeData(xmlContent);
        let ruleContent = {};
        let taskContent = {};
        let mapContent = {};
      };
    },

    /**
     * @description:对xml数据进行整理后以便传入后端
     * @author:flylongwang
     */
    organizeData(xmlContent) {
      let ruleContent = {};
      let ruleContents = [];
      let taskContent = {};
      let taskContents = {};

      // 当只有一条rule时将其转换为数组
      if (typeof xmlContent["acmf"]["Rules"]["Rule"] == "object") {
        xmlContent["acmf"]["Rules"]["Rule"] = [
          xmlContent["acmf"]["Rules"]["Rule"],
        ];
      }
      // 对Rule表进行重置
      for (let eachContent of xmlContent["acmf"]["Rules"]["Rule"][0]) {
        ruleContent["name"] = eachContent["_Name"];
        ruleContent["group"] = eachContent["_DataGroup"];
        ruleContent["rate"] = eachContent["_Rate"];
        ruleContent["delay"] = eachContent["_StartDelay"];
        ruleContent["cycles"] = eachContent["_CyclesToSteadyState"];
        ruleContent["triggerLimit"] = eachContent["_TriggerLimit"];
        ruleContent["logLimit"] = eachContent["_EventLogLimit"];
        ruleContent["trigger"] = eachContent["_ConditionEvaluation"];
        ruleContent["recordCheck"] = eachContent["_SuppressEventRecording"];
        ruleContent["initialState"] = eachContent["_InitialState"];
        ruleContent["part"] = "";

        // 记录rule中的MainBody部分内容
        let conditionsObject = {};
        let conditionsArray = [];

        conditionsObject = this.mainBodyFormat(eachContent["MainBody"]);
        conditionsArray.push(conditionsObject);
        if (typeof eachContent["Alternates"]["Alternate"] == "object") {
          eachContent["Alternates"]["Alternate"] = [
            eachContent["Alternates"]["Alternate"],
          ];
        }

        for (let alternate of eachContent["Alternates"]["Alternate"][0]) {
          console.log("alternate", alternate);
          conditionsObject = this.mainBodyFormat(alternate);
          conditionsArray.push(conditionsObject);
        }
        ruleContents["conditions"] = conditionsArray;
      }

      // 对Task表中的HmuEventTask进行重置
      if (typeof xmlContent["acmf"]["Tasks"]["HmuEventTask"] == "object") {
        xmlContent["acmf"]["Tasks"]["HmuEventTask"] = [
          xmlContent["acmf"]["Tasks"]["HmuEventTask"],
        ];
      }
      for (let eachContent of xmlContent["acmf"]["Tasks"]["HmuEventTask"]) {
        taskContent["taskname"] = eachContent["_Name"];
        taskContent["tasktype"] = "HMU Event Task";
        taskContent["executionlimit"] = "";
        taskContent["recorddata"] = "";
        taskContent["starttime"] = "";
        taskContent["stoptime"] = "";
        taskContent["parameter"] = "";
        taskContents.push(taskContent);
      }

      // 对Task表中的ParameterAssociation进行重置

      if (
        typeof xmlContent["acmf"]["Tasks"]["ParameterAssociation"] == "object"
      ) {
        xmlContent["acmf"]["Tasks"]["ParameterAssociation"] = [
          xmlContent["acmf"]["Tasks"]["ParameterAssociation"],
        ];

        for (let eachContent of xmlContent["acmf"]["Tasks"][
          "ParameterAssociation"
        ]) {
          taskContent["taskname"] = eachContent["_Name"];
          taskContent["tasktype"] = "Parameter Association";
          taskContent["executionlimit"] = "";
          taskContent["recorddata"] = "";
          taskContent["starttime"] = "";
          taskContent["stoptime"] = "";
          taskContent["parameter"] = "";
          taskContents.push(taskContent);
        }
      }

      // 对Task表中的ParameterRecordingTask进行重置
      if (
        typeof xmlContent["acmf"]["Tasks"]["ParameterRecordingTask"] == "object"
      ) {
        xmlContent["acmf"]["Tasks"]["ParameterRecordingTask"] = [
          xmlContent["acmf"]["Tasks"]["ParameterRecordingTask"],
        ];

        for (let eachContent of xmlContent["acmf"]["Tasks"][
          "ParameterRecordingTask"
        ]) {
          taskContent["taskname"] = eachContent["_Name"];
          taskContent["tasktype"] = "Parameter Recording Task";
          taskContent["executionlimit"] = "";
          taskContent["recorddata"] = "";
          taskContent["starttime"] = "";
          taskContent["stoptime"] = "";
          taskContent["parameter"] = "";
          taskContents.push(taskContent);
        }
      }
    },

    /**
     * @description:对xml数据中的condition量进行整理提取
     * @author:flylongwang
     */
    mainBodyFormat(conditions) {
      console.log("conditions", conditions);
      let formatedStringArray = [];
      let formatedStringObject = {};

      // 获取computeBox中的值
      let computeBox = conditions["exprString"];

      // 处理Timers中的值
      let timersBox = [];
      let timersSaveObject = {};

      if (conditions["Timers"] != "") {
        let timers = conditions["Timers"]["Timer"];

        if (typeof timers == "object") {
          timers = [timers];
        }

        for (let timer of timers) {
          timersSaveObject["timerType"] = timer["_SelectedTimer"];
          timersSaveObject["timeTodo"] = timer["_Function"];
          timersBox.push(timersSaveObject);
        }
      }

      // 处理mem中的字符串
      let memorysBox = [];
      let memorysSaveObject = {};

      if (conditions["MemOps"] != "") {
        let memorys = conditions["MemOps"]["MemOp"];

        if (typeof memorys == "object") {
          memorys = [memorys];
        }
        {
          let memDict = {
            ms: "Store in memory",
            mp: "Add to memory",
            mm: "Subtract from memory",
            mc: "Clear memory",
          };

          for (let memory of memorys) {
            memorysSaveObject["type"] = memDict[memory["_Function"]];
            if (Object.keys(memory).includes("Expression")) {
              memorysSaveObject["content"] = this.expressionGenerate(
                memory["Expression"]
              );

              console.log("conditions314", memorysSaveObject["content"]);
            } else {
              memorysSaveObject["content"] = [];
            }

            memorysBox.push(memorysSaveObject);
          }
        }
      }

      formatedStringObject["computeBox"] = computeBox;
      console.log("309happen", formatedStringObject);
    },

    /**
     * @description:对xml数据的expression进行解析
     * @author:flylongwang
     */
    expressionGenerate(object) {
      console.log("object30", object);
      // 定义函数名与前端名的映射函数
      const functionMap = {
        value_scaled: "param_value_scaled",
        validity_valid: "param_is_valid",
        validity_updated: "param_is_updated",
        validity_acquired: "param_is_acquired",
        validity_derived: "param_is_derived",
        value: "param_value_unscaled",
        validity: "param_validity_unmasked",
        raw: "param_raw",
      };

      // 实现对对象的解析
      if (Object.keys(object).includes("MainBody")) {
        const strLeft = this.expressionGenerate(
          object["MainBody"]["FirstExpression"]
        );
        const strRight = this.expressionGenerate(
          object["MainBody"]["SecondExpression"]
        );
        const operator = object["MainBody"]["Operator"];
        return "(" + strLeft + " " + operator + " " + strRight + ")";
      } else {
        if (Object.keys(object).includes("Parameter")) {
          return functionMap[object["_Function"]] + "(" + object["_Name"] + ")";
        } else {
          if (Object.keys(object).includes("MemFunc")) {
            return "MEM";
          } else {
            return object[Object.keys(object)];
          }
        }
      }
    },

    /**
     * @description: 跳转到rule界面
     * @author:flylongwang
     */
    goToRule() {
      this.$router.push({ name: "Rule" });
    },

    /**
     * @description: 跳转到task界面
     * @author:flylongwang
     */
    goToTask() {
      this.$router.push({ name: "Task" });
    },

    /**
     * @description: 导出xml
     * @author:flylongwang
     */
    exportXML() {
      // 比较函数，根据字符串首字母的大小写排序,用于生成标签属性
      function compareStrings(a, b) {
        // 将字符串转换为小写比较
        const lowerA = a.toLowerCase();
        const lowerB = b.toLowerCase();
        // 使用 localeCompare 方法进行比较
        return lowerA.localeCompare(lowerB);
      }

      // 每次点击时进行重组
      const tmpStr = reformParameter();
      this.$store.commit("parameters/reformedParameter", tmpStr);
      const acmf = builder.create("acmf");
      // 加载所需rule和task列表
      const ruleArray = this.$store.state.rules.totalRule;
      const taskArray = this.$store.state.tasks.totalTask;
      // 组装rules部分内容
      const rules = acmf.ele("Rules");

      // 处理单个rule的情况

      const sortedArray = [
        "trigger",
        "cycles",
        "group",
        "logLimit",
        "initialState",
        "name",
        "rate",
        "delay",
        "recordCheck",
        "triggerLimit",
        "conditions",
      ];

      for (const eachRule of ruleArray) {
        const rule = rules.ele("Rule");
        // 相关的章节号？目前未知
        let aircraftPart = rule.ele("AircraftPart");
        aircraftPart.att("ATAChapter", "73");
        aircraftPart.att("ATASubsection", "0");

        for (const ruleKey of sortedArray) {
          // name
          console.log("RULE126", ruleKey);

          if (ruleKey == "name") {
            rule.att("Name", eachRule[ruleKey]);
          }
          // ConditionEvaluation
          if (ruleKey == "trigger") {
            if (eachRule[ruleKey] == "change from False to True") {
              rule.att("ConditionEvaluation", "risingEdge");
            }
            if (eachRule[ruleKey] == "change from True to False") {
              rule.att("ConditionEvaluation", "fallingEdge");
            }
            if (eachRule[ruleKey] == "changevalues") {
              rule.att("ConditionEvaluation", "changevalues");
            }
          }
          // CyclesToSteadyState
          if (ruleKey == "cycles") {
            rule.att("CyclesToSteadyState", eachRule[ruleKey]);
          }
          // CyclesToSteadyState
          if (ruleKey == "initialState") {
            rule.att("InitialState", eachRule["initialState"]);
          }

          // Rate
          if (ruleKey == "rate") {
            rule.att("Rate", eachRule[ruleKey]);
          }
          // DataGroup
          if (ruleKey == "group") {
            rule.att("DataGroup", "Default_File_Event");
          }
          // EventLogLimit
          if (ruleKey == "logLimit") {
            rule.att("EventLogLimit", eachRule[ruleKey]);
          }
          // StartDelay
          if (ruleKey == "delay") {
            rule.att(
              "StartDelay",
              parseFloat(eachRule[ruleKey].toString()).toFixed(1)
            );
          }
          // SuppressEventRecording
          if (ruleKey == "recordCheck") {
            rule.att("SuppressEventRecording", eachRule[ruleKey]);
          }
          // TriggerLimit
          if (ruleKey == "triggerLimit") {
            rule.att("TriggerLimit", eachRule[ruleKey]);
          }
          // Condition组织
          if (ruleKey == "conditions") {
            // 每个condition
            const mainBody = rule.ele("MainBody");
            for (let i = 0; i < eachRule["conditions"].length; i++) {
              if (i == 0) {
                for (const conditionType of Object.keys(
                  eachRule["conditions"][i]
                )) {
                  // 主代码框中字符串处理
                  if (conditionType == "computeBox") {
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
                  if (conditionType == "memoryBox") {
                    const memObject = {};
                    const memOps = mainBody.ele("MemOps");

                    for (const memory of eachRule["conditions"][i][
                      conditionType
                    ]) {
                      let memoryObject = {};
                      if (!isNaN(memory["content"])) {
                        const floatVal = parseFloat(memory["content"]);
                        const intVal = parseInt(memory["content"]);
                        let memNumObj = {};
                        memoryObject = {};

                        if (/^\d+$/.test(memory["content"])) {
                          memNumObj = {
                            ConstantInt: memory["content"],
                          };
                        } else {
                          memNumObj = {
                            ConstantFloat: memory["content"],
                          };
                        }

                        if (memory["type"] == "Store in memory") {
                          memoryObject = {
                            "@Function": "ms",
                            Expression: memNumObj,
                          };
                          memoryObject = {
                            MemOp: memoryObject,
                          };
                        }

                        if (memory["type"] == "Add to memory") {
                          memoryObject = {
                            "@Function": "mp",
                            Expression: memNumObj,
                          };
                          memoryObject = {
                            MemOp: memoryObject,
                          };
                        }

                        if (memory["type"] == "Subtract from memory") {
                          memoryObject = {
                            "@Function": "mm",
                            Expression: memNumObj,
                          };
                          memoryObject = {
                            MemOp: memoryObject,
                          };
                        }

                        if (memory["type"] == "Clear memory") {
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

                        if (memory["type"] == "Store in memory") {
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

                        if (memory["type"] == "Add to memory") {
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

                        if (memory["type"] == "Subtract from memory") {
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

                        if (memory["type"] == "Clear memory") {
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

                  if (conditionType == "timeBox") {
                    const timer = mainBody.ele("Timers");
                    for (const time of eachRule["conditions"][i][
                      conditionType
                    ]) {
                      let tmpTimeTodo = time["timeTodo"].toLowerCase();
                      let tmpTimeType = time["timeType"].toLowerCase();
                      const timerObj = {
                        Timer: {
                          "@Function": tmpTimeTodo,
                          "@SelectedTimer": tmpTimeType,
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
          if (ruleToTask["rulename"] == eachRule["name"]) {
            const ruleMap = rule.ele("Tasks");
            const ruleMapArray = JSON.parse(ruleToTask["taskname"]);
            for (const task of ruleMapArray) {
              const ruleMapObj = {
                Task: task,
              };
              ruleMap.ele(ruleMapObj);
            }
          }
        }
        const alternates = rule.ele("Alternates");
        for (let i = 1; i < eachRule["conditions"].length; i++) {
          let alternate = alternates.ele("Alternate");
          for (const conditionType of Object.keys(eachRule["conditions"][i])) {
            // 主代码框中字符串处理
            if (conditionType == "computeBox") {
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
            console.log("370", eachRule["conditions"][i]);
            if (conditionType == "memoryBox") {
              const memObject = {};
              const memOps = alternate.ele("MemOps");

              for (const memory of eachRule["conditions"][i][conditionType]) {
                let memoryObject = {};
                if (!isNaN(memory["content"])) {
                  const floatVal = parseFloat(memory["content"]);
                  const intVal = parseInt(memory["content"]);
                  let memNumObj = {};
                  memoryObject = {};
                  if (/^\d+$/.test(memory["content"])) {
                    memNumObj = {
                      ConstantInt: memory["content"],
                    };
                  } else {
                    memNumObj = {
                      ConstantFloat: memory["content"],
                    };
                  }

                  if (memory["type"] == "Store in memory") {
                    memoryObject = {
                      "@Function": "ms",
                      Expression: memNumObj,
                    };
                    memoryObject = {
                      MemOp: memoryObject,
                    };
                  }

                  if (memory["type"] == "Add to memory") {
                    memoryObject = {
                      "@Function": "mp",
                      Expression: memNumObj,
                    };
                    memoryObject = {
                      MemOp: memoryObject,
                    };
                  }

                  if (memory["type"] == "Subtract from memory") {
                    memoryObject = {
                      "@Function": "mm",
                      Expression: memNumObj,
                    };
                    memoryObject = {
                      MemOp: memoryObject,
                    };
                  }

                  if (memory["type"] == "Clear memory") {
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

                  if (memory["type"] == "Store in memory") {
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

                  if (memory["type"] == "Add to memory") {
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

                  if (memory["type"] == "Subtract from memory") {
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

                  if (memory["type"] == "Clear memory") {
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
            if (conditionType == "timeBox") {
              const timer = alternate.ele("Timers");
              for (const time of eachRule["conditions"][i][conditionType]) {
                let tmpTimeTodo = time["timeTodo"];
                let tmpTimeType = time["timeType"];

                const timerObj = {
                  Timer: {
                    "@Function": tmpTimeTodo,
                    "@SelectedTimer": tmpTimeType,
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
        // if (eachtask["taskType"] == "Parameter Recording Task") {
        //   let task = {
        //     "@ExecLimit": eachtask["executionLimit"],
        //     "@Name": eachtask["taskName"],
        //     RecordRate: eachtask["recordData"],
        //     StartRel: eachtask["startTime"],
        //     StopRel: eachtask["stopTime"],
        //   };
        //   task = { ParameterRecordingTask: task };
        //   const recordTask = tasks.ele(task).ele("Parameters");
        //   for (const parameter of eachtask["parameter"]) {
        //     const parameterObj = {};
        //     parameterObj["parameter"] = {
        //       "@ExternalID": parameter["guid"],
        //       "@Name": parameter["name"],
        //     };
        //     recordTask.ele(parameterObj);
        //   }
        // }

        if (eachtask["taskType"] == "Parameter Recording Task") {
          let task = {
            "@ExecLimit": "0",
            "@Name": eachtask["taskName"],
            RecordRate: "e0",
            StartRel: "0.0",
            StopRel: "0.0",
          };
          task = { ParameterRecordingTask: task };
          tasks.ele(task);
        }

        // if (eachtask["taskType"] == "HMU Event Task") {
        //   let task = {
        //     "@ExecLimit": eachtask["executionLimit"],
        //     "@Name": eachtask["taskName"],
        //     RecordRate: eachtask["recordData"],
        //     StartRel: eachtask["startTime"],
        //     StopRel: eachtask["stopTime"],
        //   };
        //   task = { HmuEventTask: task };
        //   const recordTask = tasks.ele(task).ele("Parameters");
        //   for (const parameter of eachtask["parameter"]) {
        //     const parameterObj = {};
        //     parameterObj["parameter"] = {
        //       "@ExternalID": parameter["guid"],
        //       "@Name": parameter["name"],
        //     };
        //     recordTask.ele(parameterObj);
        //   }
        // }

        if (eachtask["taskType"] == "HMU Event Task") {
          let task = {
            "@ExecLimit": "0",
            "@Name": eachtask["taskName"],
            HmuEventID: 220,
            Metadatas: {
              Metadata: "Landing_Report",
            },
          };
          task = { HmuEventTask: task };
          tasks.ele(task);
        }

        if (eachtask["taskType"] == "Parameter Association") {
          let task = {
            "@ExecLimit": "0",
            "@Name": eachtask["taskName"],
            RecordRate: "e0",
            StartRel: "0.0",
            StopRel: "0.0",
          };
          task = { ParameterAssociation: task };
          tasks.ele(task);
        }
      }
      const xml = acmf.end({ pretty: true });
      clickExportFile(xml);
    },

    /**
     * @description: 实现递归生成firstExpression和secondExpression
     * @author:flylongwang
     */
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
            const intVal = parseInt(obj["FirstExpression"]);
            if (obj["FirstExpression"].indexOf(".") == -1) {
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
            obj["FirstExpression"] == "True" ||
            obj["FirstExpression"] == "False"
          ) {
            newLeftObj = { ConstantBool: obj["FirstExpression"].toLowerCase() };
          } else if (obj["FirstExpression"] == "MEM") {
            newLeftObj = { MemFunc: "" };
          } else if (
            obj["FirstExpression"] == "Timer1" ||
            obj["FirstExpression"] == "Timer2"
          ) {
            let tmpName = obj["FirstExpression"].toLowerCase();
            const timerObj = {
              "@SelectedTimer": tmpName,
            };
            console.log("timerObj", timerObj);
            newLeftObj["Timer"] = timerObj;
          } else {
            const functionStr = obj["FirstExpression"].split("-")[0];
            const parameterStr = obj["FirstExpression"].split("-")[1];
            // 如果是参数类型的话
            if (parameter_function_array.includes(functionStr)) {
              const tmpArray = this.$store.state.parameters.contentInfo;
              let guidStr = "";
              for (let i = 0; i < tmpArray.length; i++) {
                if (tmpArray[i]["value"] == parameterStr) {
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
              let eventName = this.getRuleName(parameterStr);
              console.log("eventName", eventName);
              const guidStr = "";
              newLeftObj = {
                Event: {
                  "@EventFunction": event_function_map[functionStr],
                  "@Name": eventName,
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
            const intVal = parseInt(obj["SecondExpression"]);
            if (obj["SecondExpression"].toString().indexOf(".") == -1) {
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
              obj["SecondExpression"] == "True" ||
              obj["SecondExpression"] == "False"
            ) {
              newRightObj = {
                ConstantBool: obj["SecondExpression"].toLowerCase(),
              };
            } else if (obj["SecondExpression"] == "MEM") {
              newRightObj = { MemFunc: "" };
            } else if (
              obj["SecondExpression"] == "Timer1" ||
              obj["SecondExpression"] == "Timer2"
            ) {
              let tmpName = obj["SecondExpression"].toLowerCase();
              const timerObj = {
                "@SelectedTimer": tmpName,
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
                  if (tmpArray[i]["value"] == parameterStr) {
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
                let eventName = this.getRuleName(parameterStr);
                console.log("eventName", eventName);

                const guidStr = "";
                newRightObj = {
                  Event: {
                    "@EventFunction": event_function_map[functionStr],
                    "@Name": eventName,
                  },
                };
              }
            }
          }
        }
      }
      if (type == "Main") {
        newObj["MainBody"] = {
          FirstExpression: newLeftObj,
          Operator: operatorMap[obj["Operator"]],
          SecondExpression: newRightObj,
        };
      }
      if (type == "Mem") {
        newObj = {
          FirstExpression: newLeftObj,
          Operator: operatorMap[obj["Operator"]],
          SecondExpression: newRightObj,
        };
      }
      return newObj;
    },

    /**
     * @description:获取需要的rule名
     * @author:flylongwang
     */
    getRuleName(ruleFakeName) {
      const tmpArray = this.$store.state.rules.totalRule;
      console.log("tmpArray", tmpArray);
      console.log("tmpArray", ruleFakeName);

      for (let eachRule of tmpArray) {
        if (eachRule["name"].replace(/\s+/g, "") == ruleFakeName) {
          return eachRule["name"];
        }
      }
    },

    /**
     * @description: 完成首页的表格数据获取
     * @author:flylongwang
     */
    summaryPageInfo() {
      this.ruleData = [];
      this.taskData = [];

      // 访问后端获得当前数据库存储的所有rule部分所有的内容
      ruleLibrary({ gettype: "init" }).then((ruleRes) => {
        if (ruleRes.data != "0 Result") {
          this.ruleData = JSON.parse(JSON.stringify(ruleRes.data));
          this.$store.commit("rules/ruleChange1", this.ruleData);
        }

        // 访问后端获得当前数据库存储的所有task部分所有的内容
        taskLibrary({ gettype: "init" }).then((taskRes) => {
          if (taskRes.data != "0 Result") {
            this.taskData = JSON.parse(JSON.stringify(taskRes.data));
            this.$store.commit("tasks/taskChange", this.taskData);
          }
          ruleToTask({ gettype: "init" }).then((res) => {
            if (res.data != "0 Result") {
              const tmp = JSON.parse(JSON.stringify(res.data));
              this.$store.commit("rules/ruletotask", tmp);
            }

            this.summaryPageInit();
          });
        });
      });
    },
    /**
     * @description: 完成首页的表格页面初始化
     * @author:flylongwang
     */
    summaryPageInit() {
      this.ruleShowData = [];
      this.taskShowData = [];
      // 组装rule表所需数据
      for (let i = 0; i < this.ruleData.length; i++) {
        let tmpObj = {
          data: this.ruleData[i]["name"],
        };
        this.ruleShowData.push(tmpObj);
      }

      // 组装task表所需数据
      for (let i = 0; i < this.taskData.length; i++) {
        let tmpObj = {
          data: this.taskData[i]["taskName"],
        };

        this.taskShowData.push(tmpObj);
      }
      // 渲染页面
      console.log("this.ruleShowData", this.ruleShowData);
      console.log("this.taskShowData", this.taskShowData);
      console.log("this.ruleShowData", this.ruleData);
      console.log("this.taskShowData", this.taskData);
    },
  },
  mounted() {
    // 获取首页数据
    this.summaryPageInfo();
  },
};
</script>

<style scoped></style>

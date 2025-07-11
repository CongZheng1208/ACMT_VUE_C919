<template>
  <div>
    <el-row style="margin-top: 10px; padding: 1vh;">
      <el-button type="primary"
                 style="margin-left: 10px;"
                 @click="createNewRule">NewRule</el-button>
    </el-row>
    <el-row style="padding: 1vh;">
      <el-table height=80vh
                v-loading="loading"
                element-loading-text="Loading..."
                style="z-index: 0;"
                :data="totalRule">
        <el-table-column label="Name"
                         sortable
                         prop="name" />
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
                       @click="editRule(scope.$index, scope.row)">Edit</el-button>
            <el-button type="primary"
                       size="small"
                       :disabled="scope.row.name.includes('_copy_')"
                       @click="copyRule(scope.$index, scope.row)">Copy</el-button>
            <el-button type="danger"
                       size="small"
                       @click="deleteRules(scope.$index, scope.row)">Delete</el-button>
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
                     :current-page.sync="currentPage"
                     @size-change="handleSizeChange"
                     @current-change="handleCurrentChange" />
    </el-row>
  </div>
</template>
<script>
import { clickExportFile } from '@/xml/exportXML'
import {
  reformParameter,
  parseContentInfo,
  strParseXml
} from '../../../utils/xmlParse.js'
import builder from 'xmlbuilder'

import { getParameter } from '@/api/parameterInfo'
import { getRules, addRule, updateRule, deleteRule } from '@/api/rule.js'
import { getTasks, addTask, updateTask, deleteTask } from '@/api/task.js'

export default {
  data() {
    return {
      search: "",
      totalRule: [],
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
  mounted() {
    getRules({
      project_id: this.$store.getters.project_id,
      page: this.currentPage,
      limit: this.pageSize,
      task_name: this.search,
    }).then((res) => {
      this.totalRule = res.data
      this.totalNum = res.total
      if (this.$store.getters.parameters.length == 0) this.getParameters()
    })
  },
  methods: {

    // 实现从数据库初始化Task页面的功能
    ruleLibraryInit() {
      let tmpObj = {
        project_id: this.$store.getters.project_id,
        page: this.currentPage,
        limit: this.pageSize,
        name: this.search,
      };

      getRules(tmpObj).then((res) => {
        if (res.data.length !== 0) {
          this.totalRule = res.data
          this.totalNum = res.total
        } else {
          this.totalRule = []
          this.totalNum = 0
        }
      })
    },
    getParameters() {
      getParameter({}).then((res) => {
        const parameterMap = res.data.map((each) => {
          return { Name: each.parameter_name, Guid: each.guid }
        })
        this.$store.dispatch('parametersNew/getParameters', parameterMap)
      })
    },

    // 将对象数组转换为哈希表
    turnToHashMap(array) {
      return array.reduce((acc, obj) => {
        acc[obj.guid] = obj.parameter_name
        return acc
      }, {})
    },

    // 将rules和tasks相对应
    ruleMapTask(str) {
      const ruleMapTaskArray = this.$store.state.rule.ruletotask
      for (const map of ruleMapTaskArray) {
        if (map['rulename'] === str) {
          return JSON.parse(map['taskname'])
        }
      }
    },
    async copyRule(index, row) {

      // 创建一个新的对象，复制原行数据
      const newRow = { ...row };

      // 提取基本名称
      const baseName = newRow.name; // 假设原始名称是基础名称
      let suffix = 1; // 初始后缀
      let newName = `${baseName}_copy_${suffix}`; // 初始化新名称

      let tmpObj = {
        project_id: this.$store.getters.project_id,
        //project_id: 1,
        name: this.search,
      };
      let allTotalRule = []

      await getRules(tmpObj).then((res) => {
        if (res.data.length !== 0) {
          allTotalRule = JSON.parse(JSON.stringify(res.data))
        } else {
          allTotalRule = []
        }
      })

      // 检查是否存在同名项并生成唯一的名称
      while (allTotalRule.some(rule => rule.name == newName)) {
        suffix++; // 如果名称已经存在，则增加后缀数字
        newName = `${baseName}_copy_${suffix}`; // 生成新的名称
      }

      // 修改 newRow 中的 name 属性
      newRow.name = newName;
      newRow.id = null;
      newRow.guid = null;

      await addRule(newRow)
      await this.ruleLibraryInit()
    },
    exportXML() {
      // 每次点击时进行重组
      const tmpStr = reformParameter()
      this.$store.commit('parameters/reformedParameter', tmpStr)
      const acmf = builder.create('acmf')
      // 加载所需rule和task列表
      const ruleArray = this.$store.state.rules.totalRule
      const taskArray = this.$store.state.tasks.totalTask
      // 组装rules部分内容
      const rules = acmf.ele('Rules')
      // 相关的章节号？目前未知
      // let aircraftPart = rule.ele("AircraftPart")
      // aircraftPart.att("ATAChapter", 0)
      // aircraftPart.att("ATASubsection", 0)
      // 处理单个rule的情况
      console.log(ruleArray)
      for (const eachRule of ruleArray) {
        const rule = rules.ele('Rule')
        for (const ruleKey of Object.keys(eachRule)) {
          // name
          if (ruleKey === 'name') {
            rule.att('Name', eachRule[ruleKey])
          }
          // ConditionEvaluation
          if (ruleKey === 'trigger') {
            if (eachRule[ruleKey] === 'change from False to True') {
              rule.att('ConditionEvaluation', 'risingEdge')
            }
            if (eachRule[ruleKey] === 'change from True to False') {
              rule.att('ConditionEvaluation', 'fallingEdge')
            }
            if (eachRule[ruleKey] === 'changevalues') {
              rule.att('ConditionEvaluation', 'changevalues')
            }
          }
          // CyclesToSteadyState
          if (ruleKey === 'cycles') {
            rule.att('CyclesToSteadyState', eachRule[ruleKey])
          }
          // Rate
          if (ruleKey === 'rate') {
            rule.att('Rate', eachRule[ruleKey])
          }
          // DataGroup
          if (ruleKey === 'group') {
            rule.att('DataGroup', eachRule[ruleKey])
          }
          // EventLogLimit
          if (ruleKey === 'logLimit') {
            rule.att('EventLogLimit', eachRule[ruleKey])
          }
          // StartDelay
          if (ruleKey === 'delay') {
            rule.att('StartDelay', eachRule[ruleKey])
          }
          // SuppressEventRecording
          if (ruleKey === 'recordCheck') {
            rule.att('SuppressEventRecording', eachRule[ruleKey])
          }
          // TriggerLimit
          if (ruleKey === 'triggerLimit') {
            rule.att('TriggerLimit', eachRule[ruleKey])
          }
          // Condition组织
          if (ruleKey === 'conditions') {
            // 每个condition
            const mainBody = rule.ele('MainBody')
            for (let i = 0; i < eachRule['conditions'].length; i++) {
              if (i === 0) {
                for (const conditionType of Object.keys(
                  eachRule['conditions'][i]
                )) {
                  // 主代码框中字符串处理
                  if (conditionType === 'computeBox') {
                    const checkStr = eachRule['conditions'][i][conditionType]
                    const resultArray = parseContentInfo(checkStr)
                    const resultObject = strParseXml(resultArray)
                    const tmpResultObject = this.parseNestedStructure(
                      resultObject,
                      'Main'
                    )
                    // resultObject = {
                    //   MainBody: tmpResultObject
                    // }

                    mainBody.ele(tmpResultObject)
                    const exprString = {
                      exprString: eachRule['conditions'][i][conditionType]
                    }
                    mainBody.ele(exprString)
                  }
                  // MeM模块处理
                  if (conditionType === 'memoryBox') {
                    // const memObject = {};
                    const memOps = mainBody.ele('MemOps')

                    for (const memory of eachRule['conditions'][i][
                      conditionType
                    ]) {
                      let memoryObject = {}
                      if (!isNaN(memory['content'])) {
                        const floatVal = parseFloat(memory['content'])
                        // const intVal = parseInt(memory['content']);
                        let memNumObj = {}
                        memoryObject = {}
                        if (floatVal % 1 === 0) {
                          memNumObj = {
                            ConstantInt: memory['content']
                          }
                        } else {
                          memNumObj = {
                            ConstantFloat: memory['content']
                          }
                        }
                        if (memory['type'] === 'ms') {
                          memoryObject = {
                            '@Function': 'ms',
                            Expression: memNumObj
                          }
                          memoryObject = {
                            MemOp: memoryObject
                          }
                        }
                        if (memory['type'] === 'mp') {
                          memoryObject = {
                            '@Function': 'mp',
                            Expression: memNumObj
                          }
                          memoryObject = {
                            MemOp: memoryObject
                          }
                        }
                        if (memory['type'] === 'mm') {
                          memoryObject = {
                            '@Function': 'mm',
                            Expression: memNumObj
                          }
                          memoryObject = {
                            MemOp: memoryObject
                          }
                        }
                        if (memory['type'] === 'mc') {
                          memoryObject = {
                            '@Function': 'mc'
                          }
                          memoryObject = {
                            MemOp: memoryObject
                          }
                        }
                      } else {
                        const memoryStr = memory['content']
                        const memoryArray = parseContentInfo(memoryStr)
                        memoryObject = strParseXml(memoryArray)
                        if (memory['type'] === 'ms') {
                          memoryObject = {
                            '@Function': 'ms',
                            Expression: this.parseNestedStructure(
                              memoryObject,
                              'Mem'
                            )
                          }
                          memoryObject = {
                            MemOp: memoryObject
                          }
                        }
                        if (memory['type'] === 'mp') {
                          memoryObject = {
                            '@Function': 'mp',
                            Expression: this.parseNestedStructure(
                              memoryObject,
                              'Mem'
                            )
                          }
                          memoryObject = {
                            MemOp: memoryObject
                          }
                        }
                        if (memory['type'] === 'mm') {
                          memoryObject = {
                            '@Function': 'mm',
                            Expression: this.parseNestedStructure(
                              memoryObject,
                              'Mem'
                            )
                          }
                          memoryObject = {
                            MemOp: memoryObject
                          }
                        }
                        if (memory['type'] === 'mc') {
                          memoryObject = {
                            '@Function': 'mc'
                          }
                          memoryObject = {
                            MemOp: memoryObject
                          }
                        }
                      }
                      memOps.ele(memoryObject)
                    }
                  }
                  // Timer模块处理
                  if (conditionType === 'timeBox') {
                    const timer = mainBody.ele('Timers')
                    for (const time of eachRule['conditions'][i][
                      conditionType
                    ]) {
                      const timerObj = {
                        timer: {
                          '@Function': time['timeTodo'],
                          '@SelectedTimer': time['timeType']
                        }
                      }
                      timer.ele(timerObj)
                    }
                  }
                }
              }
            }
          }
        }
        // 陈列与该Rule相关联的Task
        for (const ruleToTask of this.$store.state.rules.ruletotask) {
          if (ruleToTask['rulename'] === eachRule['name']) {
            const ruleMap = rule.ele('Tasks')
            const ruleMapArray = JSON.parse(ruleToTask['taskname'])
            for (const task of ruleMapArray) {
              const ruleMapObj = {
                task: task
              }
              ruleMap.ele(ruleMapObj)
            }
          }
        }
        // const alternates = rule.ele("Alternates");
        for (let i = 1; i < eachRule['conditions'].length; i++) {
          const alternate = rule.ele('Alternate')

          for (const conditionType of Object.keys(eachRule['conditions'][i])) {
            // 主代码框中字符串处理
            if (conditionType === 'computeBox') {
              const checkStr = eachRule['conditions'][i][conditionType]
              const resultArray = parseContentInfo(checkStr)
              const resultObject = strParseXml(resultArray)
              const tmpResultObject = this.parseNestedStructure(
                resultObject,
                'Main'
              )

              alternate.ele(tmpResultObject)
              const exprString = {
                exprString: eachRule['conditions'][i][conditionType]
              }
              alternate.ele(exprString)
            }
            // MeM模块处理
            if (conditionType === 'memoryBox') {
              // const memObject = {};
              const memOps = alternate.ele('MemOps')

              for (const memory of eachRule['conditions'][i][conditionType]) {
                let memoryObject = {}
                if (!isNaN(memory['content'])) {
                  const floatVal = parseFloat(memory['content'])
                  // const intVal = parseInt(memory['content'])
                  let memNumObj = {}
                  memoryObject = {}
                  if (floatVal % 1 === 0) {
                    memNumObj = {
                      ConstantInt: memory['content']
                    }
                  } else {
                    memNumObj = {
                      ConstantFloat: memory['content']
                    }
                  }
                  if (memory['type'] === 'ms') {
                    memoryObject = {
                      '@Function': 'ms',
                      Expression: memNumObj
                    }
                    memoryObject = {
                      MemOp: memoryObject
                    }
                  }
                  if (memory['type'] === 'mp') {
                    memoryObject = {
                      '@Function': 'mp',
                      Expression: memNumObj
                    }
                    memoryObject = {
                      MemOp: memoryObject
                    }
                  }
                  if (memory['type'] === 'mm') {
                    memoryObject = {
                      '@Function': 'mm',
                      Expression: memNumObj
                    }
                    memoryObject = {
                      MemOp: memoryObject
                    }
                  }
                  if (memory['type'] === 'mc') {
                    memoryObject = {
                      '@Function': 'mc'
                    }
                    memoryObject = {
                      MemOp: memoryObject
                    }
                  }
                } else {
                  const memoryStr = memory['content']
                  const memoryArray = parseContentInfo(memoryStr)
                  memoryObject = strParseXml(memoryArray)

                  if (memory['type'] === 'ms') {
                    memoryObject = {
                      '@Function': 'ms',
                      Expression: this.parseNestedStructure(
                        memoryObject,
                        'Mem'
                      )
                    }
                    memoryObject = {
                      MemOp: memoryObject
                    }
                  }

                  if (memory['type'] === 'mp') {
                    memoryObject = {
                      '@Function': 'mp',
                      Expression: this.parseNestedStructure(
                        memoryObject,
                        'Mem'
                      )
                    }
                    memoryObject = {
                      MemOp: memoryObject
                    }
                  }

                  if (memory['type'] === 'mm') {
                    memoryObject = {
                      '@Function': 'mm',
                      Expression: this.parseNestedStructure(
                        memoryObject,
                        'Mem'
                      )
                    }
                    memoryObject = {
                      MemOp: memoryObject
                    }
                  }

                  if (memory['type'] === 'mc') {
                    memoryObject = {
                      '@Function': 'mc'
                    }
                    memoryObject = {
                      MemOp: memoryObject
                    }
                  }
                }
                memOps.ele(memoryObject)
              }
            }
            // Timer模块处理
            if (conditionType === 'timeBox') {
              const timer = rule.ele('Timers')
              for (const time of eachRule['conditions'][i][conditionType]) {
                const timerObj = {
                  timer: {
                    '@Function': time['timeTodo'],
                    '@SelectedTimer': time['timeType']
                  }
                }
                timer.ele(timerObj)
              }
            }
          }
        }
      }

      // 开始对Task功能进行封装
      const tasks = acmf.ele('Tasks')
      for (const eachtask of taskArray) {
        if (eachtask['taskType'] === 'Parameter Recording Task') {
          let task = {
            '@ExecLimit': eachtask['executionLimit'],
            '@Name': eachtask['taskName'],
            RecordRate: eachtask['recordData'],
            StartRel: eachtask['startTime'],
            StopRel: eachtask['stopTime']
          }
          task = { ParameterRecordingTask: task }
          const recordTask = tasks.ele(task).ele('Parameters')
          for (const parameter of eachtask['parameter']) {
            const parameterObj = {}
            parameterObj['parameter'] = {
              '@ExternalID': parameter['guid'],
              '@Name': parameter['name']
            }
            recordTask.ele(parameterObj)
          }
        }
        if (eachtask['taskType'] === 'HMU Event Task') {
          let task = {
            '@ExecLimit': eachtask['executionLimit'],
            '@Name': eachtask['taskName'],
            RecordRate: eachtask['recordData'],
            StartRel: eachtask['startTime'],
            StopRel: eachtask['stopTime']
          }
          task = { HmuEventTask: task }
          const recordTask = tasks.ele(task).ele('Parameters')
          for (const parameter of eachtask['parameter']) {
            const parameterObj = {}
            parameterObj['parameter'] = {
              '@ExternalID': parameter['guid'],
              '@Name': parameter['name']
            }
            recordTask.ele(parameterObj)
          }
        }

        if (eachtask['taskType'] === 'Parameter Association') {
          let task = {
            '@ExecLimit': eachtask['executionLimit'],
            '@Name': eachtask['taskName'],
            RecordRate: eachtask['recordData'],
            StartRel: eachtask['startTime'],
            StopRel: eachtask['stopTime']
          }
          task = { ParameterAssociation: task }
          const recordTask = tasks.ele(task).ele('Parameters')
          for (const parameter of eachtask['parameter']) {
            const parameterObj = {}
            parameterObj['parameter'] = {
              '@ExternalID': parameter['guid'],
              '@Name': parameter['name']
            }
            recordTask.ele(parameterObj)
          }
        }
      }
      const xml = acmf.end({ pretty: true })
      clickExportFile(xml)
    },

    // intro: 实现递归生成firstExpression和secondExpression
    parseNestedStructure(obj, type) {
      let newObj = {}
      let newLeftObj = {}
      let newRightObj = {}

      // @intro: 参数函数数组
      const event_function_array = [
        'event_current_state',
        'event_current_state_time',
        'event_previous_state',
        'event_previous_state_time'
      ]

      // @intro: 前端事件函数名和xml对应名的映射
      const event_function_map = {
        event_current_state: 'current_state',
        event_current_state_time: 'current_state_time',
        event_previous_state: 'previous_state',
        event_previous_state_time: 'previous_state_time'
      }

      // @intro: 前端参数名和xml对应名的映射
      const parameter_function_map = {
        param_value_scaled: 'value_scaled',
        param_is_valid: 'validity_valid',
        param_is_updated: 'validity_updated',
        param_is_acquired: 'validity_acquired',
        param_is_derived: 'validity_derived',
        param_value_unscaled: 'value',
        param_validity_unmasked: 'validity',
        param_raw: 'raw'
      }

      // @intro: 事件函数数组
      const parameter_function_array = [
        'param_value_scaled',
        'param_is_valid',
        'param_is_updated',
        'param_is_acquired',
        'param_is_derived',
        'param_value_unscaled',
        'param_validity_unmasked',
        'param_raw'
      ]

      // define a object to map the operators
      const operatorMap = {
        '>=': 'GREATERTHANEQUALTO',
        '<=': 'LESSTHANEQUALTO',
        '<': 'LESSTHAN',
        '>': 'GREATERTHAN',
        '!=': 'NOTEQUALTO',
        '==': 'EQUALTO',
        AND: 'AND',
        XOR: 'XOR',
        OR: 'OR'
      }

      // 针对对象的左分支处理
      if (typeof obj['FirstExpression'] === 'object') {
        newLeftObj = this.parseNestedStructure(obj['FirstExpression'], type)
      } else {
        if (typeof obj['FirstExpression'] === 'string') {
          if (!isNaN(obj['FirstExpression'])) {
            const floatVal = parseFloat(obj['FirstExpression'])
            // const intVal = parseInt(obj['FirstExpression'])
            if (floatVal % 1 === 0) {
              newLeftObj = {
                ConstantInt: obj['FirstExpression']
              }
            } else {
              newLeftObj = {
                ConstantFloat: obj['FirstExpression']
              }
            }
          }
          if (
            obj['FirstExpression'] === 'True' ||
            obj['FirstExpression'] === 'False'
          ) {
            newLeftObj = { ConstantBoolean: obj['FirstExpression'] }
          } else if (obj['FirstExpression'] === 'MEM') {
            newLeftObj = { MemFunc: '' }
          } else if (
            obj['FirstExpression'] === 'Timer1' ||
            obj['FirstExpression'] === 'Timer2'
          ) {
            const timerObj = {
              '@SelectedTimer': obj['FirstExpression']
            }
            newLeftObj['Timer'] = timerObj
          } else {
            const functionStr = obj['FirstExpression'].split('-')[0]
            const parameterStr = obj['FirstExpression'].split('-')[1]
            // 如果是参数类型的话
            if (parameter_function_array.includes(functionStr)) {
              const tmpArray = this.$store.state.parameters.contentInfo
              let guidStr = ''
              for (let i = 0; i < tmpArray.length; i++) {
                if (tmpArray[i]['value'] === parameterStr) {
                  guidStr = tmpArray[i]['Guid']
                }
              }
              newLeftObj = {
                Parameter: {
                  '@ExternalID': guidStr,
                  '@Function': parameter_function_map[functionStr],
                  '@Name': parameterStr
                }
              }
            }
            // 如果是事件类型的话
            if (event_function_array.includes(functionStr)) {
              // const tmpArray = this.$store.state.rules.totalRule;
              // const guidStr = "";
              newLeftObj = {
                Event: {
                  '@EventFunction': event_function_map[functionStr],
                  '@Name': parameterStr
                }
              }
            }
          }
        }
      }
      // 针对对象的右分支处理
      if (typeof obj['SecondExpression'] === 'object') {
        newRightObj = this.parseNestedStructure(obj['SecondExpression'], type)
      } else {
        if (typeof obj['SecondExpression'] === 'string') {
          if (!isNaN(obj['SecondExpression'])) {
            const floatVal = parseFloat(obj['SecondExpression'])
            // const intVal = parseInt(obj['SecondExpression']);
            if (floatVal % 1 === 0) {
              newRightObj = {
                ConstantInt: obj['SecondExpression']
              }
            } else {
              newRightObj = {
                ConstantFloat: obj['SecondExpression']
              }
            }
          } else {
            if (
              obj['SecondExpression'] === 'True' ||
              obj['SecondExpression'] === 'False'
            ) {
              newRightObj = { ConstantBoolean: obj['SecondExpression'] }
            } else if (obj['SecondExpression'] === 'MEM') {
              newRightObj = { MemFunc: '' }
            } else if (
              obj['SecondExpression'] === 'Timer1' ||
              obj['SecondExpression'] === 'Timer2'
            ) {
              const timerObj = {
                '@SelectedTimer': obj['SecondExpression']
              }
              newRightObj['Timer'] = timerObj
            } else {
              const functionStr = obj['SecondExpression'].split('-')[0]
              const parameterStr = obj['SecondExpression'].split('-')[1]

              // 如果是参数类型的话
              if (parameter_function_array.includes(functionStr)) {
                const tmpArray = this.$store.state.parameters.contentInfo
                let guidStr = ''
                for (let i = 0; i < tmpArray.length; i++) {
                  if (tmpArray[i]['value'] === parameterStr) {
                    guidStr = tmpArray[i]['Guid']
                  }
                }
                newRightObj = {
                  Parameter: {
                    '@ExternalID': guidStr,
                    '@Function': parameter_function_map[functionStr],
                    '@Name': parameterStr
                  }
                }
              }
              // 如果是事件类型的话
              if (event_function_array.includes(functionStr)) {
                // const tmpArray = this.$store.state.rules.totalRule;
                // const guidStr = ""
                newRightObj = {
                  Event: {
                    '@EventFunction': event_function_map[functionStr],
                    '@Name': parameterStr
                  }
                }
              }
            }
          }
        }
      }
      if (type === 'Main') {
        newObj['MainBody'] = {
          FirstExpression: newLeftObj,
          Operator: operatorMap[obj['Operator']],
          SecondExpression: newRightObj
        }
      }
      if (type === 'Mem') {
        newObj = {
          FirstExpression: newLeftObj,
          Operator: operatorMap[obj['Operator']],
          SecondExpression: newRightObj
        }
      }
      return newObj
    },

    // 创建一个新的Rule
    createNewRule() {
      // this.$store.commit("rules/ruleJudge", 1);
      this.$router.push({
        path: '/acmf/editrule',
        query: {
          index: -1
        }
      })
    },
    // 以已有的Rule为基础进行页面刷新
    editRule(index, row) {
      this.$router.push({
        path: '/acmf/editrule',
        query: {
          index: row.id,
          // name: row.name
        }
      })
    },
    deleteRules(index, row) {
      this.$confirm(`Confirm to remove the rule: ${row.name}?`, 'Warning', {
        confirmButtonText: 'Confirm',
        cancelButtonText: 'Cancel',
        type: 'warning'
      }).then(async () => {
        await deleteRule(row.id)
        this.ruleLibraryInit()
        this.$message({
          type: 'success',
          message: 'Delete successd!'
        })
      }).catch(err => { console.error(err) })
    },
    async handleSizeChange(val) {
      this.pageSize = val
      this.loading = true
      this.ruleLibraryInit()
      this.loading = false
    },
    async handleCurrentChange(val) {
      this.currentPage = val
      this.loading = true
      this.ruleLibraryInit()
      this.loading = false
    },
    onSearchChange() {
      this.currentPage = 1;
      this.ruleLibraryInit()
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

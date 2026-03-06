<template>
  <div>
    <!-- 全局主卡片：包裹整个页面内容，统一风格 -->
    <div class="global-card g-mb-20">
      <!-- 卡片头部：标题 + 预留导入导出操作按钮 -->
      <div class="global-card-header">
        <div class="card-header-left">
          <i class="el-icon-menu card-icon"></i>
          <h2 class="card-title">RULE & TASK SUMMARY</h2>
        </div>
        <div class="card-header-right g-flex g-gap-8">
          <!-- 预留XML导入按钮（保持原有方法，样式统一） -->
          <el-button class="global-btn-add"
                     size="mini"
                     icon="el-icon-upload2"
                     @click="handleUpload"
                     v-show="false"> Import XML </el-button>
          <!-- 预留XML导出按钮（样式统一） -->
          <el-button class="global-btn-add"
                     size="mini"
                     icon="el-icon-download"
                     @click="exportXML"
                     v-show="false"> Export XML </el-button>
          <!-- 隐藏的文件上传输入框（保留原有功能） -->
          <input ref="upLoadXmlInput"
                 class="g-hidden"
                 type="file"
                 accept=".xml"
                 @change="handleClick">
        </div>
      </div>
      <!-- 卡片内容区域：左右两栏布局（Rules + Tasks） -->
      <div class="global-card-body g-flex"
           style="gap: 16px; width: 100%;">
        <!-- 左侧：Rules 列表 - 严格50%宽度，分摊间距（16px/2=8px） -->
        <div class="summary-col g-radius-8 g-bg-bg-container g-shadow"
             style="flex: 0 0 calc(50% - 8px); height: calc(78vh - 40px);">
          <!-- 修改：包裹 icon 和 标题 到一个 div 中 -->
          <div class="col-header g-flex-between g-pa-16 g-border-b g-border-lighter">
            <div class="g-mx-10 g-my-10 g-flex g-align-center g-gap-8"> <!-- 新增包裹容器，添加横向对齐和间距 -->
              <!-- <i class="el-icon-s-grid"></i> -->
              <span class="g-text-subtitle">Rules</span>
            </div>
            <div class="g-mx-10 g-my-10 g-flex g-align-center g-gap-8">
              <el-button class="global-operation-btn primary"
                         size="small"
                         icon="el-icon-edit-outline"
                         type="text"
                         @click="goToRule"> </el-button>
            </div>
          </div>
          <div class="col-content">
            <el-table v-loading="loadingRule"
                      element-loading-text="Loading Rules..."
                      :data="ruleShowData"
                      style="width: 100%"
                      height="70vh"> <!-- 统一添加border和stripe，与右侧表格样式一致 -->
              <el-table-column prop="data"
                               label="Rule Name"
                               min-width="200px" />
            </el-table>
          </div>
        </div>
        <!-- 右侧：Tasks 列表 - 严格50%宽度，分摊间距（16px/2=8px） -->
        <div class="summary-col g-radius-8 g-bg-bg-container g-shadow"
             style="flex: 0 0 calc(50% - 8px); height: calc(78vh - 40px);">
          <!-- 修改：包裹 icon 和 标题 到一个 div 中 -->
          <div class="col-header g-flex-between g-pa-16 g-border-b g-border-lighter">
            <div class="g-mx-10  g-flex g-align-center"> <!-- 新增包裹容器，添加横向对齐和间距 -->
              <!-- <i class="el-icon-s-grid"></i> -->
              <span class="g-text-subtitle">Tasks</span>
            </div>
            <div class="g-mx-10 g-my-10 g-flex g-align-center g-gap-8">
              <el-button class="global-operation-btn primary  "
                         icon="el-icon-edit-outline"
                         type="text"
                         @click="goToTask"></el-button>
            </div>
          </div>
          <div class="col-content g-h-calc">
            <el-table v-loading="loadingTask"
                      element-loading-text="Loading Tasks..."
                      :data="taskShowData"
                      style="width: 100%"
                      height="70vh">
              <el-table-column prop="data"
                               label="Task Name"
                               min-width="200px" />
            </el-table>
          </div>
        </div>
      </div>
    </div>
    <!-- 全局分页组件：左右独立分页，适配全局页尾样式 -->
    <div class="global-page-tail g-flex-between">
      <div class="pagination-left">
        <el-pagination background
                       layout="total, sizes, prev, jumper, next"
                       :total="totalNumRule"
                       :page-size="pageSizeRule"
                       :page-sizes="[20, 50, 100]"
                       :current-page.sync="currentPageRule"
                       @size-change="handleSizeChangeRule"
                       @current-change="handleCurrentChangeRule" />
      </div>
      <div class="pagination-right">
        <el-pagination background
                       layout="total, sizes, prev, jumper, next"
                       :total="totalNumTask"
                       :page-size="pageSizeTask"
                       :page-sizes="[20, 50, 100]"
                       :current-page.sync="currentPageTask"
                       @size-change="handleSizeChangeTask"
                       @current-change="handleCurrentChangeTask" />
      </div>
    </div>
  </div>
</template>
<script>
import { getRules } from '@/api/rule.js'
import { getTasks } from '@/api/task.js'
import X2JS from 'x2js'
import builder from 'xmlbuilder'

export default {
  name: 'RuleTaskSummary',
  data() {
    return {
      ruleData: [],
      taskData: [],
      ruleShowData: [],
      taskShowData: [],

      totalNumRule: 0,
      pageSizeRule: 20,
      currentPageRule: 1,
      loadingRule: false,

      totalNumTask: 0,
      pageSizeTask: 20,
      currentPageTask: 1,
      loadingTask: false
    }
  },
  created() {
    const storedProjectId = sessionStorage.getItem('project_id');
    if (storedProjectId) {
      this.$store.dispatch('user/setProject', storedProjectId);
    }
  },
  mounted() {
    // 获取首页数据
    this.summaryPageInfo()
  },
  methods: {
    /**
     * @description:通过按钮触发上传input动作
     * @author:flylongwang
     */
    handleUpload() {
      this.$refs['upLoadXmlInput'].click()
    },

    /**
     * @description:上传input获取所需要解析的文件后进行的动作
     * @author:flylongwang
     */
    handleClick(e) {
      const files = e.target.files
      const rawFile = files[0] // only use files[0]
      if (!rawFile) return
      this.upload(rawFile)
    },

    /**
     * @description:获得文件后，对文件进行处理
     * @author:flylongwang
     */
    upload(rawFile) {
      this.$refs['upLoadXmlInput'].value = null
      const reader = new FileReader()
      let xmlContent = {}
      reader.readAsArrayBuffer(rawFile)
      reader.onload = (e) => {
        const data = e.target.result
        const decoder = new TextDecoder()
        const str = decoder.decode(data)
        const x2js = new X2JS()
        xmlContent = x2js.xml2js(str)
        console.log('xmlContent', xmlContent)
        xmlContent = this.organizeData(xmlContent)
      }
    },

    /**
     * @description:对xml数据进行整理后以便传入后端
     * @author:flylongwang
     */
    organizeData(xmlContent) {
      const ruleContent = {}
      const ruleContents = []
      const taskContent = {}
      const taskContents = []

      // 当只有一条rule时将其转换为数组
      if (typeof xmlContent['acmf']['Rules']['Rule'] === 'object') {
        xmlContent['acmf']['Rules']['Rule'] = [
          xmlContent['acmf']['Rules']['Rule']
        ]
      }
      // 对Rule表进行重置
      for (const eachContent of xmlContent['acmf']['Rules']['Rule'][0]) {
        ruleContent['name'] = eachContent['_Name']
        ruleContent['group'] = eachContent['_DataGroup']
        ruleContent['rate'] = eachContent['_Rate']
        ruleContent['delay'] = eachContent['_StartDelay']
        ruleContent['cycles'] = eachContent['_CyclesToSteadyState']
        ruleContent['triggerLimit'] = eachContent['_TriggerLimit']
        ruleContent['logLimit'] = eachContent['_EventLogLimit']
        ruleContent['trigger'] = eachContent['_ConditionEvaluation']
        ruleContent['recordCheck'] = eachContent['_SuppressEventRecording']
        ruleContent['initialState'] = eachContent['_InitialState']
        ruleContent['part'] = ''

        // 记录rule中的MainBody部分内容
        let conditionsObject = {}
        const conditionsArray = []

        conditionsObject = this.mainBodyFormat(eachContent['MainBody'])
        conditionsArray.push(conditionsObject)
        if (typeof eachContent['Alternates']['Alternate'] === 'object') {
          eachContent['Alternates']['Alternate'] = [
            eachContent['Alternates']['Alternate']
          ]
        }

        for (const alternate of eachContent['Alternates']['Alternate'][0]) {
          console.log('alternate', alternate)
          conditionsObject = this.mainBodyFormat(alternate)
          conditionsArray.push(conditionsObject)
        }
        ruleContents['conditions'] = conditionsArray
      }

      // 对Task表中的HmuEventTask进行重置
      if (typeof xmlContent['acmf']['Tasks']['HmuEventTask'] === 'object') {
        xmlContent['acmf']['Tasks']['HmuEventTask'] = [
          xmlContent['acmf']['Tasks']['HmuEventTask']
        ]
      }
      for (const eachContent of xmlContent['acmf']['Tasks']['HmuEventTask']) {
        taskContent['taskname'] = eachContent['_Name']
        taskContent['tasktype'] = 'HMU Event Task'
        taskContent['executionlimit'] = ''
        taskContent['recorddata'] = ''
        taskContent['starttime'] = ''
        taskContent['stoptime'] = ''
        taskContent['parameter'] = ''
        taskContents.push(taskContent)
      }

      // 对Task表中的ParameterAssociation进行重置
      if (
        typeof xmlContent['acmf']['Tasks']['ParameterAssociation'] === 'object'
      ) {
        xmlContent['acmf']['Tasks']['ParameterAssociation'] = [
          xmlContent['acmf']['Tasks']['ParameterAssociation']
        ]

        for (const eachContent of xmlContent['acmf']['Tasks'][
          'ParameterAssociation'
        ]) {
          taskContent['taskname'] = eachContent['_Name']
          taskContent['tasktype'] = 'Parameter Association'
          taskContent['executionlimit'] = ''
          taskContent['recorddata'] = ''
          taskContent['starttime'] = ''
          taskContent['stoptime'] = ''
          taskContent['parameter'] = ''
          taskContents.push(taskContent)
        }
      }

      // 对Task表中的ParameterRecordingTask进行重置
      if (
        typeof xmlContent['acmf']['Tasks']['ParameterRecordingTask'] === 'object'
      ) {
        xmlContent['acmf']['Tasks']['ParameterRecordingTask'] = [
          xmlContent['acmf']['Tasks']['ParameterRecordingTask']
        ]

        for (const eachContent of xmlContent['acmf']['Tasks'][
          'ParameterRecordingTask'
        ]) {
          taskContent['taskname'] = eachContent['_Name']
          taskContent['tasktype'] = 'Parameter Recording Task'
          taskContent['executionlimit'] = ''
          taskContent['recorddata'] = ''
          taskContent['starttime'] = ''
          taskContent['stoptime'] = ''
          taskContent['parameter'] = ''
          taskContents.push(taskContent)
        }
      }
    },

    /**
     * @description:对xml数据中的condition量进行整理提取
     * @author:flylongwang
     */
    mainBodyFormat(conditions) {
      console.log('conditions', conditions)
      const formatedStringArray = []
      const formatedStringObject = {}

      // 获取computeBox中的值
      const computeBox = conditions['exprString']

      // 处理Timers中的值
      const timersBox = []
      const timersSaveObject = {}

      if (conditions['Timers'] != '') {
        let timers = conditions['Timers']['Timer']

        if (typeof timers === 'object') {
          timers = [timers]
        }

        for (const timer of timers) {
          timersSaveObject['timerType'] = timer['_SelectedTimer']
          timersSaveObject['timeTodo'] = timer['_Function']
          timersBox.push(timersSaveObject)
        }
      }

      // 处理mem中的字符串
      const memorysBox = []
      const memorysSaveObject = {}

      if (conditions['MemOps'] != '') {
        let memorys = conditions['MemOps']['MemOp']

        if (typeof memorys === 'object') {
          memorys = [memorys]
        }
        {
          const memDict = {
            ms: 'ms',
            mp: 'mp',
            mm: 'mm',
            mc: 'mc'
          }

          for (const memory of memorys) {
            memorysSaveObject['type'] = memDict[memory['_Function']]
            if (Object.keys(memory).includes('Expression')) {
              memorysSaveObject['content'] = this.expressionGenerate(
                memory['Expression']
              )
              console.log('conditions314', memorysSaveObject['content'])
            } else {
              memorysSaveObject['content'] = []
            }

            memorysBox.push(memorysSaveObject)
          }
        }
      }

      formatedStringObject['computeBox'] = computeBox
      console.log('309happen', formatedStringObject)
    },

    /**
     * @description:对xml数据的expression进行解析
     * @author:flylongwang
     */
    expressionGenerate(object) {
      console.log('object30', object)
      // 定义函数名与前端名的映射函数
      const functionMap = {
        value_scaled: 'param_value_scaled',
        validity_valid: 'param_is_valid',
        validity_updated: 'param_is_updated',
        validity_acquired: 'param_is_acquired',
        validity_derived: 'param_is_derived',
        value: 'param_value_unscaled',
        validity: 'param_validity_unmasked',
        raw: 'param_raw'
      }

      // 实现对对象的解析
      if (Object.keys(object).includes('MainBody')) {
        const strLeft = this.expressionGenerate(
          object['MainBody']['FirstExpression']
        )
        const strRight = this.expressionGenerate(
          object['MainBody']['SecondExpression']
        )
        const operator = object['MainBody']['Operator']
        return '(' + strLeft + ' ' + operator + ' ' + strRight + ')'
      } else {
        if (Object.keys(object).includes('Parameter')) {
          return functionMap[object['_Function']] + '(' + object['_Name'] + ')'
        } else {
          if (Object.keys(object).includes('MemFunc')) {
            return 'MEM'
          } else {
            return object[Object.keys(object)]
          }
        }
      }
    },

    /**
     * @description: 跳转到rule界面
     * @author:flylongwang
     */
    goToRule() {
      this.$router.push({ name: 'Rule' })
    },

    /**
     * @description: 跳转到task界面
     * @author:flylongwang
     */
    goToTask() {
      this.$router.push({ name: 'Task' })
    },

    /**
     * @description: 实现递归生成firstExpression和secondExpression
     * @author:flylongwang
     */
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
            const intVal = parseInt(obj['FirstExpression'])
            if (obj['FirstExpression'].indexOf('.') == -1) {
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
            obj['FirstExpression'] == 'True' ||
            obj['FirstExpression'] == 'False'
          ) {
            newLeftObj = { ConstantBool: obj['FirstExpression'].toLowerCase() }
          } else if (obj['FirstExpression'] == 'MEM') {
            newLeftObj = { MemFunc: '' }
          } else if (
            obj['FirstExpression'] == 'Timer1' ||
            obj['FirstExpression'] == 'Timer2'
          ) {
            const tmpName = obj['FirstExpression'].toLowerCase()
            const timerObj = {
              '@SelectedTimer': tmpName
            }
            console.log('timerObj', timerObj)
            newLeftObj['Timer'] = timerObj
          } else {
            const functionStr = obj['FirstExpression'].split('-')[0]
            const parameterStr = obj['FirstExpression'].split('-')[1]
            // 如果是参数类型的话
            if (parameter_function_array.includes(functionStr)) {
              const tmpArray = this.$store.state.parameters.contentInfo
              let guidStr = ''
              for (let i = 0; i < tmpArray.length; i++) {
                if (tmpArray[i]['value'] == parameterStr) {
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
              const eventName = this.getRuleName(parameterStr)
              console.log('eventName', eventName)
              const guidStr = ''
              newLeftObj = {
                Event: {
                  '@EventFunction': event_function_map[functionStr],
                  '@Name': eventName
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
            const intVal = parseInt(obj['SecondExpression'])
            if (obj['SecondExpression'].toString().indexOf('.') == -1) {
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
              obj['SecondExpression'] == 'True' ||
              obj['SecondExpression'] == 'False'
            ) {
              newRightObj = {
                ConstantBool: obj['SecondExpression'].toLowerCase()
              }
            } else if (obj['SecondExpression'] == 'MEM') {
              newRightObj = { MemFunc: '' }
            } else if (
              obj['SecondExpression'] == 'Timer1' ||
              obj['SecondExpression'] == 'Timer2'
            ) {
              const tmpName = obj['SecondExpression'].toLowerCase()
              const timerObj = {
                '@SelectedTimer': tmpName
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
                  if (tmpArray[i]['value'] == parameterStr) {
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
                const eventName = this.getRuleName(parameterStr)
                console.log('eventName', eventName)

                const guidStr = ''
                newRightObj = {
                  Event: {
                    '@EventFunction': event_function_map[functionStr],
                    '@Name': eventName
                  }
                }
              }
            }
          }
        }
      }
      if (type == 'Main') {
        newObj['MainBody'] = {
          FirstExpression: newLeftObj,
          Operator: operatorMap[obj['Operator']],
          SecondExpression: newRightObj
        }
      }
      if (type == 'Mem') {
        newObj = {
          FirstExpression: newLeftObj,
          Operator: operatorMap[obj['Operator']],
          SecondExpression: newRightObj
        }
      }
      return newObj
    },

    /**
     * @description:获取需要的rule名
     * @author:flylongwang
     */
    getRuleName(ruleFakeName) {
      const tmpArray = this.$store.state.rules.totalRule
      console.log('tmpArray', tmpArray)
      console.log('tmpArray', ruleFakeName)

      for (const eachRule of tmpArray) {
        if (eachRule['name'].replace(/\s+/g, '') == ruleFakeName) {
          return eachRule['name']
        }
      }
    },

    /**
     * @description: 完成首页的表格数据获取
     * @author:flylongwang
     */
    summaryPageInfo() {
      this.ruleData = []
      this.taskData = []

      // 加载中状态开启
      this.loadingRule = true
      this.loadingTask = true

      // 访问后端获得当前数据库存储的所有rule部分所有的内容
      getRules({
        project_id: this.$store.getters.project_id,
        page: this.currentPageRule,
        limit: this.pageSizeRule
      }).then((ruleRes) => {
        this.loadingRule = false // 关闭rule加载状态
        if (ruleRes.data != '0 Result') {
          this.ruleData = JSON.parse(JSON.stringify(ruleRes.data))
          this.$store.commit('rules/ruleChange1', this.ruleData)
          this.totalNumRule = ruleRes.total
        }

        // 获取Task数据
        let tmpObj = {
          project_id: this.$store.getters.project_id,
          page: this.currentPageTask,
          limit: this.pageSizeTask
        };
        getTasks(tmpObj).then((taskRes) => {
          this.loadingTask = false // 关闭task加载状态
          if (taskRes.data.length != 0) {
            this.taskData = JSON.parse(JSON.stringify(taskRes.data))
            this.$store.commit('tasks/taskChange', this.taskData)
            this.totalNumTask = taskRes.total
          }
          this.summaryPageInit()
        }).catch(() => {
          this.loadingTask = false // 异常时关闭加载状态
        })
      }).catch(() => {
        this.loadingRule = false // 异常时关闭加载状态
      })
    },

    /**
     * @description: 完成首页的表格页面初始化
     * @author:flylongwang
     */
    summaryPageInit() {
      this.ruleShowData = []
      this.taskShowData = []
      // 组装rule表所需数据
      for (let i = 0; i < this.ruleData.length; i++) {
        const tmpObj = {
          data: this.ruleData[i]['name']
        }
        this.ruleShowData.push(tmpObj)
      }
      // 组装task表所需数据
      for (let i = 0; i < this.taskData.length; i++) {
        const tmpObj = {
          data: this.taskData[i]['task_name']
        }
        this.taskShowData.push(tmpObj)
      }
    },

    async handleSizeChangeRule(val) {
      this.pageSizeRule = val
      await this.summaryPageInfo()
    },

    async handleSizeChangeTask(val) {
      this.pageSizeTask = val
      await this.summaryPageInfo()
    },

    async handleCurrentChangeRule(val) {
      this.currentPageRule = val
      await this.summaryPageInfo()
    },

    async handleCurrentChangeTask(val) {
      this.currentPageTask = val
      await this.summaryPageInfo()
    },

    /**
     * @description: 导出XML（预留方法，保持接口完整）
     * @author:flylongwang
     */
    exportXML() {
      console.log('Export XML triggered')
      // 后续可补充导出逻辑
    }
  }
}
</script>
<style scoped lang="scss">
// 隐藏上传输入框
.g-hidden {
  display: none !important;
}

// 全局变量复用（对齐全局样式）
$--color-bg-container: #ffffff;
$--border-color-lighter: rgba(75, 95, 193, 0.1);
$--shadow: 0 4px 12px rgba(75, 95, 193, 0.08);

// 左右两栏布局样式
.summary-col {
  display: flex;
  flex-direction: column;
  height: calc(70vh - 40px);
  overflow: hidden;
  box-shadow: $--shadow;
  border: 1px solid $--border-color-lighter;

  .col-header {
    flex-shrink: 0;
  }

  .col-content {
    flex: 1;
    padding: 0vh 2vh;
  }
}



// 分页布局优化
.pagination-left,
.pagination-right {
  ::v-deep .el-pagination {
    .el-pager li {
      color: #2c3e50;

      &.is-active {
        background-color: #2c3e50;
        color: #fff;
      }
    }
  }
}

// 响应式适配：小屏幕下上下布局替代左右布局
@media (max-width: 768px) {
  .global-card-body {
    flex-direction: column !important;
  }

  .summary-col {
    height: calc(35vh - 40px) !important;
    margin-bottom: 16px;
  }

  .global-page-tail {
    flex-direction: column !important;
    gap: 16px !important;
    padding: 16px 12px !important;
  }

  .pagination-left,
  .pagination-right {
    width: 100% !important;

    ::v-deep .el-pagination {
      justify-content: center !important;
    }
  }
}
</style>

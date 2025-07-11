<!--
@author: flylongwang
@intro: condition2.0
-->
<template>
  <div>
    <el-row :gutter="20">
      <el-col :span="16">
        <el-tabs type="border-card"
                 style="height: 80vh; overflow: auto;">
          <el-tab-pane label="Formula Editor">
            <el-row v-for="(item, index) in editIndex"
                    :key="index"
                    style="margin-top: 10px">
              <el-col :span="2">
                <el-row>
                  <span v-if="index == 0">IF</span>
                  <span v-if="index != 0">ELSE IF</span>
                </el-row>
              </el-col>
              <el-col :span="22">
                <EditBox ref="editBox"
                         :index="index"
                         :selected-data="$store.getters.parameters"
                         :content="contentInfo[index]"
                         @passIndex="handleIndex"
                         :cursor-position-changed="updateCursorPosition" />
              </el-col>
            </el-row>
            <el-row style="margin-top: 10px">
              <el-col :push="2"
                      :span="14">
                <el-button style="width: 90px"
                           type="info"
                           icon="el-icon-plus"
                           size="mini"
                           @click="addElseCompute()" />
                <el-button style="width: 90px"
                           type="info"
                           icon="el-icon-minus"
                           size="mini"
                           @click="removeElseCompute()" />
              </el-col>
            </el-row>
          </el-tab-pane>
        </el-tabs>
      </el-col>
      <el-col :span="8">
        <el-tabs type="border-card"
                 style="margin-right: 20px; height: 80vh; overflow: auto;">
          <el-tab-pane label="Building Blocks">
            <div>
              <el-row>
                <el-col>
                  <el-button v-for="(operator, index) in operator[0]"
                             :key="index"
                             plain
                             :type="operator.type"
                             style="width: 65px"
                             size="mini"
                             @click="addContent(operator.name)">{{ operator.name }}</el-button>
                </el-col>
              </el-row>
              <el-row>
                <el-col>
                  <el-button v-for="(operator, index) in operator[1]"
                             :key="index"
                             style="width: 65px"
                             :type="operator.type"
                             plain
                             size="mini"
                             @click="addContent(operator.name)">{{ operator.name }}</el-button>
                </el-col>
              </el-row>
              <el-row>
                <el-col>
                  <el-button v-for="(operator, index) in operator[2]"
                             :key="index"
                             style="width: 65px"
                             :type="operator.type"
                             size="mini"
                             plain
                             @click="addContent(operator.name)">{{ operator.name }}</el-button>
                </el-col>
              </el-row>
              <el-row>
                <el-col>
                  <el-button v-for="(operator, index) in operator[3]"
                             :key="index"
                             style="width: 65px"
                             :type="operator.type"
                             size="mini"
                             plain
                             @click="addContent(operator.name)">{{ operator.name }}</el-button>
                </el-col>
              </el-row>
              <el-row>
                <el-col>
                  <el-button v-for="(operator, index) in operator[4]"
                             :key="index"
                             style="width: 65px"
                             :type="operator.type"
                             size="mini"
                             plain
                             @click="addContent(operator.name)">{{ operator.name }}</el-button>
                </el-col>
              </el-row>
              <el-row>
                <el-col>
                  <el-button v-for="(operator, index) in operator[5]"
                             :key="index"
                             style="width: 65px"
                             :type="operator.type"
                             size="mini"
                             plain
                             @click="addContent(operator.name)">{{ operator.name }}</el-button>
                </el-col>
              </el-row>
              <el-row style="margin-top: 10px">
                <el-col :span="12">
                  <p>
                    <b>Input Parameter Name</b>
                  </p>
                  <el-select v-model="selectedGuid"
                             size="small"
                             filterable
                             clearable
                             remote
                             :remote-method="parameterSearch"
                             reserve-keyword
                             placeholder="parameter name"
                             :loading="select1Loading">
                    <el-option v-for="item in parameterOptions"
                               :key="item.Guid"
                               :value="item.Name"
                               :label="item.Name" />
                  </el-select>
                </el-col>
                <el-col :span="12">
                  <p>
                    <b>Parameter Decoding</b>
                  </p>
                  <el-select v-model="functionSelect"
                             size="small"
                             filterable
                             remote
                             reserve-keyword
                             :loading="select2Loading">
                    <el-option v-for="item in functionOptions"
                               :key="item.id"
                               :value="item.value"
                               :label="item.label" />
                  </el-select>
                </el-col>
              </el-row>
              <el-row style="margin-top: 10px">
                <el-button type="primary"
                           size="mini"
                           @click="addFromSelect">Input</el-button>
              </el-row>
              <!-- 处理event -->
              <el-row style="margin-top: 10px">
                <el-col :span="12">
                  <p>
                    <b>Input Event Name</b>
                  </p>
                  <el-select v-model="eventNameSelect"
                             size="small"
                             filterable
                             remote
                             :remote-method="eventSearch"
                             reserve-keyword
                             placeholder="Event name"
                             :loading="select1Loading">
                    <el-option v-for="item in eventOptions"
                               :key="item.Guid"
                               :value="item.Name"
                               :label="item.Name" />
                  </el-select>
                  <!-- <el-select v-model="eventNameSelect"
                         size="small"
                         filterable>
                <el-option v-for="item in $store.state.rules.totalRule"
                           :key="item.name"
                           :value="item.name"
                           :label="item.name" />
              </el-select> -->
                </el-col>
                <el-col :span="12">
                  <p>
                    <b>Event Decoding</b>
                  </p>
                  <el-select v-model="eventFunctionSelect"
                             size="small"
                             class="custom-dropdown"
                             filterable>
                    <el-option v-for="item in eventFunctionOptions"
                               :key="item.label"
                               :value="item.value"
                               :label="item.label" />
                  </el-select>
                </el-col>
              </el-row>
              <el-row style="margin-top: 10px">
                <el-button type="primary"
                           size="mini"
                           @click="addEventFromSelect">Input</el-button>
              </el-row>
            </div>
          </el-tab-pane>
        </el-tabs>
      </el-col>
    </el-row>
  </div>
</template>
<script>
import { getParameter } from '@/api/parameterDistinctInfo.js'
import { getRules } from '@/api/rule.js'

import EditBox from '../EditBox'
export default {
  components: {
    EditBox
  },
  props: {
    content: {
      type: Array,
      required: true
    }
  },
  data() {
    return {
      formData: {
        condition: '',
        memory: [],
        timer: [],
        parameters: []
      },

      // 定义一个参数变量值来截取搜索到的参数，减轻渲染负担
      parameterOptions: [],
      eventOptions: [],
      select1Loading: false,
      select2Loading: false,
      saveJson: [],
      functionSelect: '',
      dataSelect: {},
      contentInfo: [],
      editIndex: [{}],
      elseComputeIndex: [],
      functionOptions: [
        {
          label: 'Scaled Value',
          value: 'param_value_scaled'
        },
        {
          label: 'Is_Valid ?',
          value: 'param_is_valid'
        },
        {
          label: 'Is_Updated ?',
          value: 'param_is_updated'
        },
        {
          label: 'Is_Acquired',
          value: 'param_is_acquired'
        },
        {
          label: 'Is_Derived',
          value: 'param_is_derived'
        },
        {
          label: 'Unscaled Value',
          value: 'param_value_unscaled'
        },
        {
          label: 'Unmasked Validity',
          value: 'param_validity_unmasked'
        },
        {
          label: 'Raw Value & Validity',
          value: 'param_raw'
        }
      ],
      operator: [
        [
          {
            name: ' MEM ',
            type: 'primary',
            icon: ''
          },
          {
            name: ' Timer1 ',
            type: '',
            icon: 'el-icon-star-off'
          },
          {
            name: ' Timer2 ',
            type: '',
            icon: 'el-icon-star-off'
          },
          {
            name: ' < ',
            type: 'primary',
            icon: ''
          },
          {
            name: ' <= ',
            type: 'primary',
            icon: ''
          }
        ],
        [
          {
            name: ' AND ',
            type: 'primary',
            icon: ''
          },
          {
            name: ' (',
            type: '',
            icon: ''
          },
          {
            name: ') ',
            type: '',
            icon: ''
          },
          {
            name: ' > ',
            type: 'primary',
            icon: ''
          },
          {
            name: ' >= ',
            type: 'primary',
            icon: ''
          }
        ],
        [
          {
            name: ' OR ',
            type: 'primary',
            icon: ''
          },
          {
            name: ' 7 ',
            type: '',
            icon: ''
          },
          {
            name: ' 8 ',
            type: '',
            icon: ''
          },
          {
            name: ' 9 ',
            type: '',
            icon: ''
          },
          {
            name: ' != ',
            type: 'primary',
            icon: ''
          }
        ],
        [
          {
            name: ' XOR ',
            type: 'primary',
            icon: ''
          },
          {
            name: ' 4 ',
            type: '',
            icon: ''
          },
          {
            name: ' 5 ',
            type: '',
            icon: ''
          },
          {
            name: ' 6 ',
            type: '',
            icon: ''
          },
          {
            name: ' == ',
            type: 'primary',
            icon: ''
          }
        ],
        [
          {
            name: ' True ',
            type: 'primary',
            icon: ''
          },
          {
            name: ' 1 ',
            type: '',
            icon: ''
          },
          {
            name: ' 2 ',
            type: '',
            icon: ''
          },
          {
            name: ' 3 ',
            type: '',
            icon: ''
          },
        ],
        [
          {
            name: ' False ',
            type: 'primary',
            icon: ''
          },
          {
            name: ' 0 ',
            type: '',
            icon: ''
          },
          {
            name: '.',
            type: '',
            icon: ''
          },
          {
            name: ' \' ',
            type: '',
            icon: ''
          },
        ]
      ],
      eventFunctionOptions: [
        {
          label: 'Current State',
          value: 'event_current_state'
        },
        {
          label: 'Current State Elapsed Time',
          value: 'event_current_state_time'
        },
        {
          label: 'Previous State',
          value: 'event_previous_state'
        },
        {
          label: 'Previous State Elapsed Time',
          value: 'event_previous_state_time'
        }
      ],
      eventFunctionSelect: '',
      eventNameSelect: '',
      cursorPosition: '0',
      index1: -1,
      index2: -1,
      // 记录所有选择过的参数和事件
      selectedData: [],
      selectedConditionName: "",
      selectedGuid: null,
      allParameterOptions: []
    }
  },
  created() {
    const storedProjectId = localStorage.getItem('project_id');
    if (storedProjectId) {
      this.$store.dispatch('user/setProject', storedProjectId);
    }
  },
  watch: {
    content(newValue, oldValue) {
      this.contentInfo = newValue
      console.log("this.contentInfo", this.contentInfo)
      if (newValue.length != 0) {
        this.selectedData = newValue[0].parameters
      } else {
        this.selectedData = []
      }
      this.editIndex = [{}]
      for (let i = 0; i < newValue.length - 1; i++) {
        this.$set(this.editIndex, this.editIndex.length, {})
      }
    },
    deep: true
  },
  mounted() {
    this.conditions = this.contentInfo
    getParameter({ project_id: this.$store.getters.project_id }).then((res) => {
      console.log("parameterDistinctInfo:", res)
      this.allParameterOptions = res.data.map((each) => ({
        Name: each.parameter_name,
        Guid: each.guid
      }))
    })
  },
  computed: {
    // 计算属性用于获取对应的 Name
    selectedParameterName() {
      const selectedItem = this.allParameterOptions.find(item => item.Guid === this.selectedGuid);
      return selectedItem ? selectedItem.Name : '';
    },
  },

  methods: {
    addMemory() {
      this.formData.memory.push({ type: '', condition: '' });
    },
    removeMemory(index) {
      this.formData.memory.splice(index, 1);
    },
    addTimer() {
      this.formData.timer.push({ type: '', condition: '' });
    },
    removeTimer(index) {
      this.formData.timer.splice(index, 1);
    },

    saveSelected(item) {
      this.selectedData.push(item)
    },

    updateCursorPosition(position) {
      const textArea = this.$refs.editBox[this.index1].$el.querySelector('textarea');
      this.cursorPosition = textArea.selectionStart;
      console.log("Current cursor position:", this.cursorPosition);  // Optional logging
    },

    handleIndex(index1, index2) {
      this.index1 = index1
      this.index2 = index2
      this.cursorPosition = this.$refs['editBox'][this.index1].computeStr.length
      // console.log(index1)
      // console.log(index2)
      // console.log(this.cursorPosition)
    },

    /** *
     * @description:el-select搜索优化，减轻负担
     * @author:flylongwang
     */
    parameterSearch(query) {
      if (query !== '') {
        this.loading = true
        getParameter({ parameter_name: query, project_id: this.$store.getters.project_id }).then((res) => {
          this.loading = false
          this.parameterOptions = res.data.map((each) => ({
            Name: each.parameter_name,
            Guid: each.global_guid
          }))
        })
      } else {
        this.parameterOptions = []
      }
    },

    /** *
   * @description:el-select搜索优化，减轻负担
   * @author:flylongwang
   */
    eventSearch(query) {
      if (query !== '') {
        this.loading = true
        getRules({ name: query, project_id: this.$store.getters.project_id }).then((res) => {
          this.loading = false
          this.eventOptions = res.data.map((each) => ({
            Name: each.name,
            Guid: each.guid
          }))
          console.log("this.eventOptions", this.eventOptions)
        })
      } else {
        this.eventOptions = []
      }
    },

    // @intro: 保存所有代码
    saveConditionInfo() {
      const conditionArray = []
      for (let i = 0; i < this.editIndex.length; i++) {
        conditionArray.push(this.$refs.editBox[i].generateComputeStr())
      }
      return { condition: JSON.stringify(conditionArray) }
    },

    // @intro: 增加else代码块
    addElseCompute() {
      this.editIndex.push({})
    },
    removeElseCompute() {
      if (this.editIndex.length > 1) this.editIndex.pop()
    },

    // @intro: 放事件函数
    addEventFromSelect() {
      if (this.eventNameSelect && this.eventFunctionSelect) {
        const str =
          this.eventFunctionSelect + '(' + this.eventNameSelect + ')'
        if (this.index2 == "-1") {
          console.log("this.$refs['editBox'][this.index1]", this.$refs['editBox'][this.index1])
          const textArea = this.$refs['editBox'][this.index1].$el.querySelector('textarea')
          // this.$refs.editBox[this.index1].$el.querySelector('textarea')

          const cursorPos = textArea.selectionStart // 获取光标位置

          this.$refs['editBox'][this.index1].computeStr =
            this.$refs['editBox'][this.index1].computeStr.slice(0, cursorPos) +
            str +
            this.$refs['editBox'][this.index1].computeStr.slice(cursorPos)
        } else {
          this.$refs['editBox'][this.index1].addInfo(this.index2, str)
        }

        // this.insertTextAtCursor(str)
        // this.$refs['ifIndex'].validateChildData(str)
      }
    },
    addFromSelect() {
      if (this.selectedGuid && this.functionSelect) {

        this.selectedConditionName = this.functionSelect + '(' + this.selectedParameterName + ')'
        const str = this.functionSelect + '(' + this.selectedGuid + ')'

        if (this.index2 == "-1") {
          const textArea = this.$refs['editBox'][this.index1].$el.querySelector('textarea')
          // this.$refs.editBox[this.index1].$el.querySelector('textarea')
          const cursorPos = textArea.selectionStart // 获取光标位置

          this.$refs['editBox'][this.index1].computeStr =
            this.$refs['editBox'][this.index1].computeStr.slice(0, cursorPos) +
            str +
            this.$refs['editBox'][this.index1].computeStr.slice(cursorPos)
        } else {
          this.$refs['editBox'][this.index1].addInfo(this.index2, str)
        }
      }
    },
    addContent(data) {
      // console.log("this.index1??", this.index1);
      // console.log("this.index2??", this.index2);

      // 检查 index2 的值是否为 "-1"
      if (this.index2 == "-1") {
        const textArea = this.$refs.editBox[this.index1].$el.querySelector('textarea');
        // let cursorPos = textArea.selectionStart; // 获取光标位置
        // this.cursorPosition = textArea.selectionStart;
        console.log("光标位置", this.cursorPosition);

        // 更新 computeStr 以插入新内容
        this.$refs['editBox'][this.index1].computeStr =
          this.$refs['editBox'][this.index1].computeStr.slice(0, this.cursorPosition) +
          data +
          this.$refs['editBox'][this.index1].computeStr.slice(this.cursorPosition);
        this.cursorPosition = this.cursorPosition + data.length

        console.log("光标新位置", this.cursorPosition);
      } else {
        this.$refs['editBox'][this.index1].addInfo(this.index2, data);
      }
    }
  }
}
</script>
<style scoped>
.suspendiv {
  width: 100px;
  height: 100px;
  display: none;
  position: absolute;
  border: 1px solid #cccccc;
}

.autoWidth {
  min-width: 120px;
  text-align: start;
}

.t4div-button {
  width: 100%;
  height: 100%;
}

/* input */
.inputTag {
  margin-top: 10px;
  font-size: 12px;
  border: 1px solid #004ea2;
  box-shadow: none;
  outline: none;
  background-color: #ffffff;
  border-color: #004ea2;
  padding: 0;
  vertical-align: top;
  height: 32px;
  color: #07600f;
  line-height: 32px;
  border-radius: 0.18rem;
}

.tagspantype {
  height: 24px;
  line-height: 22px;
  max-width: 99%;
  position: relative;
  display: inline-block;
  padding-left: 8px;
  color: #000000;
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
  opacity: 1;
  vertical-align: middle;
  overflow: hidden;
  transition: 0.25s linear;
  border-radius: 1rem;
}

.tagspandrag {
  height: 22px;
  line-height: 22px;
  max-width: 99%;
  position: relative;
  display: inline-block;
  padding-left: 8px;
  color: #004ea2;
  font-weight: 700;
  font-size: 12px;
  cursor: pointer;
  opacity: 1;
  vertical-align: middle;
  overflow: hidden;
  transition: 0.25s linear;
}

.tagspaninsert {
  padding-top: 2px;
  padding-bottom: 2px;
  margin-left: 3px;
  display: inline;
  color: #000000;
  width: auto;
  font-weight: 700;
  font-size: 14px;
  cursor: text;
  opacity: 1;
  vertical-align: auto;
  overflow: hidden;
  transition: 0.25s linear;
  outline: none;
}

.spanclose {
  padding: 0 10px 5px 0;
  opacity: 1;
  -webkit-filter: none;
  filter: none;
}

.el-button {
  width: 7rem;
  text-align: center;
  margin-right: -4px;
  margin-bottom: 4px;
}

.el-button:focus {
  background-color: #409eff;
  color: #ffffff;
}

.el-button:hover {
  background-color: #409eff;
  color: #ffffff;
}

/* 外层div */
.arrbox {
  width: 300px;
  box-sizing: border-box;
  background-color: white;
  border: 1px solid #dcdee2;
  border-radius: 4px;
  font-size: 12px;
  text-align: left;
  padding-left: 5px;
  word-wrap: break-word;
  overflow: hidden;
}

/* 标签 */
.spanbox {
  display: inline-block;
  font-size: 14px;
  margin: 3px 0px 3px 5px;
  background-color: #8cc4ff;
  border: 1px solid #e8eaec;
  border-radius: 3px;
}

.spanclose:after {
  content: "x";
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  line-height: 27px;
}

/* el-container 的设置  */
.sort-list-container {
  width: 100%;
  height: 100%;
  /* 高度设置为100%才能让el-main出现垂直滚动条 */
  padding-bottom: 10px;
  overflow-x: hidden;
}

.sort-list-main {
  background-color: rgba(0, 0, 0, 0);
  width: 100%;
  height: auto;
  overflow-x: hidden;
}

.custom-dropdown .el-select-dropdown {
  max-height: 200px;
  /* 设置下拉框的最大高度 */
}
</style>

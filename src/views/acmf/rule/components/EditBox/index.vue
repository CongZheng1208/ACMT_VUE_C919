<template>
  <div>
    <el-row>
      <el-col :span="16">
        <el-row>
          <el-input v-model="computeStr"
                    type="textarea"
                    placeholder="please define the rule"
                    :autosize="{ minRows: 3 }"
                    @focus="setFocusedIndex()"
                    @blur="blurFocusedIndex()" />
        </el-row>
        <el-row v-if="!$v.validateRule.conditionParametersCheck">
          <el-row>
            <span style="color: red">Invalid input</span>
          </el-row>
        </el-row>
        <el-row v-if="!$v.validateRule.nearOperatorString">
          <el-row>
            <span style="color: red">Invalid operator input</span>
          </el-row>
        </el-row>
        <el-row v-if="!$v.validateRule.nearParameterString">
          <el-row>
            <span style="color: red">Invalid parameters input</span>
          </el-row>
        </el-row>
      </el-col>
      <el-col :push="1"
              :span="6">
        <el-row>
          <el-button style="width: 5vw"
                     type="info"
                     icon="el-icon-plus"
                     size="mini"
                     @click="addTimer()">Timer</el-button>
          <el-button style="width: 5vw"
                     type="info"
                     icon="el-icon-minus"
                     size="mini"
                     @click="removeTimer()">Timer</el-button>
        </el-row>
        <el-row style="margin-top: 10px">
          <el-button style="width: 5vw"
                     type="info"
                     icon="el-icon-plus"
                     size="mini"
                     @click="addMemory()">Mem</el-button>
          <el-button style="width: 5vw"
                     type="info"
                     icon="el-icon-minus"
                     size="mini"
                     @click="removeMemory()">Mem</el-button>
        </el-row>
      </el-col>
    </el-row>
    <el-row>
      <Memory v-for="(item, index1) in memoryIndex"
              :key="index1"
              ref="memory_Index"
              :index="index1"
              :content="contentMemory[index1]"
              @passIndex="passIndex" />
    </el-row>
    <el-row>
      <Timer v-for="(item, index1) in timerIndex"
             :key="index1"
             ref="timer_Index"
             :index="index1"
             :content="contentTimer[index1]" />
    </el-row>
  </div>
</template>
<script>
import PopoverSel from '../PopoverSel'
import Memory from '../EditBox/Memory/index.vue'
import Timer from '../EditBox/Timer/index.vue'
import AdvancedCalculator from '@/views/acmf/rule/components/AdvancedCalculator'
import { getParameter } from '@/api/parameterDistinctInfo.js'
import { getRules } from '@/api/rule.js'

import {
  conditionBracketCheck,
  conditionParametersCheck,
  nearOperatorString,
  nearParameterString
} from '../../../../../utils/ruleValidator.js'
import { conditionBracketSuggest } from '../../../../../utils/ruleSuggestions.js'

export default {
  components: {
    PopoverSel,
    Memory,
    Timer,
    AdvancedCalculator
  },
  directives: {
    clickOutside: {
      // 初始化指令
      bind(el, binding, vnode) {
        function documentHandler(e) {
          // 这里判断点击的元素是否是本身，是本身，则返回
          if (el.contains(e.target)) {
            return false
          }
          // 判断指令中是否绑定了函数
          if (binding.expression) {
            // 如果绑定了函数 则调用那个函数，此处binding.value就是handleClose方法
            binding.value(e)
            // this.showOff()
          }
        }
        // 给当前元素绑定个私有变量，方便在unbind中可以解除事件监听
        el.__vueClickOutside__ = documentHandler
        document.addEventListener('click', documentHandler)
      },
      update() { },
      unbind(el, binding) {
        // 解除事件监听
        document.removeEventListener('click', el.__vueClickOutside__)
        delete el.__vueClickOutside__
      }
    }
  },
  props: {
    index: {
      type: Number,
      required: true,
      default: -1
    },
    selectedData: {
      type: Array,
      required: true
    },
    content: {
      type: Object,
      required: false,
      default: function () {
        return {}
      }
    }
  },
  created() {
    const storedProjectId = localStorage.getItem('project_id');
    if (storedProjectId) {
      this.$store.dispatch('user/setProject', storedProjectId);
    }
  },
  data() {
    return {
      memoryIndex: [],
      timerIndex: [],
      showStyle: 0,
      activeNames: ['1'],
      saveInfo: {},
      validateRule: '',
      bracketSuggestions: '',
      computeStr: ' ',
      contentMemory: [],
      contentTimer: [],
      allParameterOptions: [],
      parametersLoaded: false, // 状态标志
    }
  },
  watch: {
    async content(newValue, oldValue) {
      this.computeStr = await this.replaceParGuid(newValue['condition'])
      this.contentMemory = newValue['memory']
      this.contentTimer = newValue['timer']
      console.log('newValue', newValue)
      // for (let i = 0; i < newValue['memory'].length; i++) {
      //   this.$set(this.memoryIndex, this.memoryIndex.length, {})
      // }
      for (let i = 0; i < newValue['timer'].length; i++) {
        this.$set(this.timerIndex, this.timerIndex.length, {})
      }
    }
  },
  validations: {
    validateRule: {
      // required,
      // 括号匹配
      conditionBracketCheck,
      // 参数匹配
      conditionParametersCheck,
      nearOperatorString,
      nearParameterString
    }
  },
  async mounted() {
    await this.loadParameters();

    console.log("this.content is:", this.content)

    if (this.content) {
      this.computeStr = this.content['condition']
        ? await this.replaceParGuid(this.content['condition'])
        : ''
      this.contentMemory = this.content['memory'] ? this.content['memory'] : []
      this.contentTimer = this.content['timer'] ? this.content['timer'] : []
      console.log("this.contentMemory:", this.contentMemory)
      console.log("this.memoryIndex:", this.memoryIndex)
      console.log("this.contentTimer:", this.contentTimer)
      console.log("this.timerIndex:", this.timerIndex)

      if (this.content['memory']) {
        for (let i = 0; i < this.content['memory'].length; i++) {
          this.$set(this.memoryIndex, this.memoryIndex.length, {})
        }
      }
      if (this.content['timer']) {
        for (let i = 0; i < this.content['timer'].length; i++) {
          this.$set(this.timerIndex, this.timerIndex.length, {})
        }
      }
    }
  },
  methods: {
    async loadParameters() {
      if (!this.parametersLoaded) { // 检查是否已经加载
        try {
          // 获取参数
          const resParams = await getParameter({ project_id: this.$store.getters.project_id });
          const parameters = resParams.data.map((each) => ({
            Name: each.parameter_name,
            Guid: each.global_guid,
          }));

          // 获取规则
          const resRules = await getRules({ project_id: this.$store.getters.project_id });
          const rules = resRules.data.map((each) => ({
            Name: each.name, // 假设规则中有类似的字段
            Guid: each.guid,  // 假设规则中有类似的字段
          }));

          // 合并参数和规则
          this.allParameterOptions = [...parameters, ...rules];
          this.parametersLoaded = true; // 更新状态标志
        } catch (error) {
          console.error('Error loading parameters and rules:', error); // 错误处理
        }
      }
    },
    // 键入数据
    addInfo(index, str) {
      const textArea =
        this.$refs.memory_Index[index].$el.querySelector('textarea')
      const cursorPos = textArea.selectionStart // 获取光标位置
      this.$refs.memory_Index[index].computeStr =
        this.$refs.memory_Index[index].computeStr.slice(0, cursorPos) +
        str +
        this.$refs.memory_Index[index].computeStr.slice(cursorPos)
    },

    passIndex(index) {
      if (index == -1) {
        this.$emit('passIndex', -1, -1)
      } else this.$emit('passIndex', this.index, index)
    },
    blurFocusedIndex() {
      // this.$emit("passIndex", -1, -1);
    },

    setFocusedIndex() {
      this.$emit('passIndex', this.index, -1)
    },

    // @intro: 实现校验效果
    validateChildData(Data) {
      // 将输入框的值赋予变量
      this.computeStr = Data
      this.bracketSuggestions = conditionBracketSuggest(Data)
      this.validateRule = Data
      this.$v.validateRule.$touch()
      if (this.$v.$invalid) this.showStyle = 2
      else this.showStyle = 1
    },

    replaceSuggestion() {
      this.$refs.popOverSel.inputInitial(this.bracketSuggestions)
    },

    replaceString(data) {
      this.$refs.popOverSel.inputInitial(data)
    },

    // @intro: 点击框外颜色变化
    clickOutsideShow() {
      if (this.showStyle !== 2) this.showStyle = 0
    },

    // @intro: 初始化editbox中的内容
    editBoxInitial(info) {
      // 清空原来有的内容
      for (let i = 0; i < this.memoryIndex.length; i++) {
        this.removeMemory()
      }
      for (let i = 0; i < this.timerIndex.length; i++) {
        this.removeTimer()
      }
      // 记录time和memory的长度
      let memoryLength = 0
      let timeLength = 0
      console.log(info)
      if (info !== undefined) {
        if (Object.keys(info).includes('memoryBox')) {
          memoryLength = info['memoryBox'].length
        }
        if (Object.keys(info).includes('timeBox')) {
          timeLength = info['timeBox'].length
        }

        // 按照长度增加相应模块内容
        for (let i = 0; i < memoryLength; i++) {
          this.addMemory()
          this.$nextTick(() => {
            this.$refs['memory_Index'][i].memoryBoxInitial(
              info['memoryBox'][i]
            )
          })
        }
        for (let i = 0; i < timeLength; i++) {
          this.addTimer()
          this.$nextTick(() => {
            this.$refs['timer_Index'][i].timerInitial(info['timeBox'][i])
          })
        }
        this.$refs['popOverSel'].inputInitial(info['computeBox'])
      }
    },

    // 替换参数名为参数的 GUID
    replaceParName(data) {
      this.allParameterOptions.forEach((param) => {
        // 只有当 param.Name 非空时，才创建正则表达式并进行替换
        if (param.Name) {  // 检查 Name 是否非空
          const regex = new RegExp(param.Name, 'g'); // 创建全局匹配正则表达式
          data = data.replace(regex, 'b' + param.Guid + 'b');
        }
      });
      return data; // 返回替换后的数据
    },
    replaceParGuid(data) {
      // 数据替换逻辑
      this.allParameterOptions.forEach((param) => {
        // 检查 param.Name 是否为非空字符串
        if (param.Name) {  // 只有当 param.Name 非空时，才进行替换
          // console.log("param.Name:", param.Name)
          const regex = new RegExp('b' + param.Guid + 'b', 'g'); // 创建全局匹配正则表达式
          data = data.replace(regex, param.Name);
        } else {
          console.log("param.Name fucking is:", param)
        }
      });
      return data; // 返回替换后的数据
    },
    addMemory() {
      this.memoryIndex.push({})
      this.contentMemory.push({})
    },
    // @intro: 减少memory模块
    removeMemory() {
      this.memoryIndex.pop({})
      this.contentMemory.pop({})
    },
    // @intro: 增加Timer模块
    addTimer() {
      this.timerIndex.push({})
      this.contentTimer.push({})
    },
    // @intro: 减少Timer模块
    removeTimer() {
      this.timerIndex.pop({})
      this.contentTimer.pop({})
    },
    // @intro: 点IF框获取该框中Span的焦点
    focusSpan() {
      this.$refs.popOverSel.focusCompute()
      // this.$refs.popOverSel.inputFocus("")
      if (this.showStyle !== 2) this.showStyle = 1
      // this.inputDiv=''
    },
    // @intro: 随机数生成
    getRandomString(len) {
      const _charStr =
        'abacdefghjklmnopqrstuvwxyzABCDEFGHJKLMNOPQRSTUVWXYZ0123456789'
      const min = 0
      const max = _charStr.length - 1
      let _str = '' // 定义随机字符串 变量
      // 判断是否指定长度，否则默认长度为15
      len = len || 15
      // 循环生成字符串
      for (var i = 0, index; i < len; i++) {
        index = (function (randomIndexFunc, i) {
          return randomIndexFunc(min, max, i, randomIndexFunc)
        })(function (min, max, i, _self) {
          let indexTemp = Math.floor(Math.random() * (max - min + 1) + min)
          const numStart = _charStr.length - 10
          if (i === 0 && indexTemp >= numStart) {
            indexTemp = _self(min, max, i, _self)
          }
          return indexTemp
        }, i)
        _str += _charStr[index]
      }
      return _str
    },
    generateComputeStr() {
      let condition = ''
      const memory = []
      const timer = []
      let parameters = []
      // parameters = this.selectedData
      condition = this.replaceParName(this.computeStr)
      console.log("this.memoryIndex:", this.memoryIndex)

      for (let i = 0; i < this.memoryIndex.length; i++) {
        const memory_each = {
          type: this.$refs.memory_Index[i].memoryType,
          condition: this.replaceParName(this.$refs.memory_Index[i].computeStr)
        }
        memory.push(memory_each)
      }

      for (let i = 0; i < this.timerIndex.length; i++) {
        const timer_each = {
          type: this.$refs.timer_Index[i].timerTypeLeft,
          condition:
            this.$refs.timer_Index[i].timerTypeRight +
            '(' +
            this.$refs.timer_Index[i].timerTypeLeft +
            ')'
        }
        timer.push(timer_each)
      }

      console.log("generateComputeStr", condition)
      return { condition, memory, timer, parameters }
    }
  }
}
</script>
<style scoped>
/* 外层div */
.content-arrbox {
  width: auto;
  height: 15vh;
  box-sizing: border-box;
  background-color: white;
  border: 2px solid #dcdee2;
  border-radius: 4px;
  font-size: 12px;
  text-align: left;
  word-wrap: break-word;
  overflow: auto;
}

.content-arrbox-active {
  width: auto;
  height: 15vh;
  box-sizing: border-box;
  background-color: white;
  border: 2px solid #00aaff;
  border-radius: 4px;
  font-size: 12px;
  text-align: left;
  word-wrap: break-word;
  overflow: auto;
}

.content-arrbox-fail {
  width: auto;
  height: 15vh;
  box-sizing: border-box;
  background-color: white;
  border: 2px solid #ff3b00;
  border-radius: 4px;
  font-size: 12px;
  text-align: left;
  word-wrap: break-word;
  overflow: auto;
}
</style>

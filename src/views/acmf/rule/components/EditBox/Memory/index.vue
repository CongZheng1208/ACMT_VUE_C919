<template>
  <div>
    <el-row style="margin-top: 10px">
      <el-col style="min-height: 10px"
              :span="15">
        <el-row v-show="memoryType !== 'mc'">
          <el-input v-model="computeStr"
                    type="textarea"
                    placeholder="please define the memory options"
                    :autosize="{ minRows: 2 }"
                    @focus="setFocusedIndex()" />
          <!-- <el-row v-if="!$v.validateMemoryRule.required">
            <span style="color: red">Field is required</span>
          </el-row>
          <el-row v-if="!$v.validateMemoryRule.conditionBracketCheck">
            <el-row>
              <span style="color: red">Brackets don't match</span>
            </el-row>
            <el-row>
              <div>
                <el-col :span="4">
                  <span style="color: black">Suggestion:</span>
                </el-col>
                <el-col :span="20">
                  <el-link underline
                           style="color: black; word-break: break-all"
                           @click="replaceSuggestion()">{{ bracketSuggestions }}</el-link>
                </el-col>
              </div>
            </el-row>
          </el-row>
          <el-row v-if="!$v.validateMemoryRule.memoryParametersCheck">
            <el-row>
              <span style="color: red">Invalid input</span>
            </el-row>
          </el-row>
          <el-row v-if="!$v.validateMemoryRule.nearOperatorString">
            <el-row>
              <span style="color: red">Invalid operator input</span>
            </el-row>
          </el-row>
          <el-row v-if="!$v.validateMemoryRule.nearParameterString">
            <el-row>
              <span style="color: red">Invalid parameters input</span>
            </el-row>
          </el-row> -->
        </el-row>
      </el-col>
      <el-col :push="2"
              :span="4">
        <el-select v-model="memoryType"
                   style="width: 180px"
                   size="small"
                   @change="handleMemoryTypeChange"
                   placeholder="Memory Function">
          <el-option v-for="item in optionsMemory"
                     :key="item.value"
                     :label="item.label"
                     :value="item.value" />
        </el-select>
      </el-col>
    </el-row>
  </div>
</template>
<script>
import PopoverSel from '../../PopoverSel'
import {
  conditionBracketCheck,
  memoryParametersCheck,
  nearOperatorString,
  nearParameterString
} from '../../../../../../utils/ruleValidator.js'
import { conditionBracketSuggest } from '../../../../../../utils/ruleSuggestions.js'
import { getParameter } from '@/api/parameterDistinctInfo.js'
import { getRules } from '@/api/rule.js'
import { required, minLength, between } from 'vuelidate/lib/validators'

export default {
  components: {
    PopoverSel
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
      required: true,
      type: Number
    },
    content: {
      required: true,
      type: Object,
      default: function () {
        return {}
      }
    }
  },
  data() {
    return {
      validateMemoryRule: '',
      memoryIndex: [{}],
      timerIndex: [{}],
      isShowFirst: 0,
      activeNames: ['1'],
      computeStr: ' ',
      memoryType: '',
      showStyle: 0,
      allParameterOptions: [],
      optionsMemory: [
        {
          value: 'mc',
          label: 'memoryClear'
        },
        {
          value: 'ms',
          label: 'memoryStore'
        },
        {
          value: 'mp',
          label: 'memoryAdd'
        },
        {
          value: 'mm',
          label: 'memorySubtract'
        }
      ]
    }
  },
  computed: {
    contentBox() {
      return {
        'content-arrbox': this.showStyle == 0,
        'content-arrbox-active': this.showStyle == 1,
        'content-arrbox-fail': this.showStyle == 2
      }
    }
  },

  watch: {
    content(newValue, oldValue) {
      this.memoryType = newValue.type
      this.computeStr = newValue.condition
        ? this.replaceParGuid(newValue.condition)
        : ''
    },
    deep: true
  },
  async mounted() {
    await this.loadParameters();
    if (this.content.condition != undefined) {
      this.memoryType = this.content.type
      this.computeStr = this.content.condition
        ? this.replaceParGuid(this.content.condition)
        : ''
    }
  },
  validations: {
    validateMemoryRule: {
      required,
      // 括号匹配
      conditionBracketCheck,
      // 参数匹配
      memoryParametersCheck,
      nearOperatorString,
      nearParameterString
    }
  },
  methods: {
    handleMemoryTypeChange(newValue) {
      console.log('Selected Memory Type:', newValue);
      this.computeStr = ""
      // 在这里执行您希望的逻辑
    },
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
    setFocusedIndex() {
      this.$emit('passIndex', this.index)
    },
    // @intro: 实现校验效果

    valideteChildData(Data) {
      console.log('Data', Data)
      this.bracketSuggestions = conditionBracketSuggest(Data)
      this.validateMemoryRule = Data
      this.$v.validateMemoryRule.$touch()
      if (this.$v.$invalid) this.showStyle = 2
      else this.showStyle = 1
    },
    // @intro: 点击框外颜色变化
    clickOutsideShow() {
      this.isShowFirst = 0
    },

    // @intro: Memory初始化
    memoryBoxInitial(info) {
      this.memoryType = info['type']
      this.$refs['popOverSel'].inputInitial(info['content'])
    },

    // @intro: Memory中信息保存
    saveMemoryBox() {
      return this.$refs.popOverSel.saveComputeBox()
    },

    // @intro: 点IF框获取该框中Span的焦点
    focusSpan() {
      this.$refs.popOverSel.focusCompute()
      // this.$refs.popOverSel.inputFocus("")
      this.isShowFirst = 1
      // this.inputDiv=''
    },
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
          if (i == 0 && indexTemp >= numStart) {
            indexTemp = _self(min, max, i, _self)
          }
          return indexTemp
        }, i)
        _str += _charStr[index]
      }
      return _str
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

    // // 将参数Guid替换为参数的Name
    // replaceParGuid(data) {
    //   console.log('wakuwaku', data)
    //   this.$store.getters.parameters.forEach((param) => {
    //     const regex = new RegExp(param.Guid, 'g') // 创建全局匹配正则表达式
    //     data = data.replace(regex, param.Name)
    //   })
    //   return data
    // }
  }
}
</script>
<style scoped>
/* 外层div */
.content-arrbox {
  /* height: auto; */
  width: 30vw;
  height: 10vh;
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
  /* height: auto; */
  width: 30vw;
  height: 10vh;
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
  /* height: auto; */
  width: 30vw;
  height: 10vh;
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

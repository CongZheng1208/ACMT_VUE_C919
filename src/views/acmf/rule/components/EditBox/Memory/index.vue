<template>
  <!-- 修复1：优化容器点击事件，添加ref标识，确保事件冒泡正常 -->
  <div ref="memoryContainer"
       class="memory-container"
       @click.stop="handleContainerClick">
    <el-row style="margin-top: 10px">
      <el-col style="min-height: 10px"
              :span="15">
        <!-- 修复2：改用v-if替代v-show，避免DOM渲染异常；添加ref标识textarea -->
        <el-row v-if="memoryType !== 'mc'">
          <el-input ref="memoryTextarea"
                    v-model="computeStr"
                    type="textarea"
                    placeholder="please define the memory options"
                    :autosize="{ minRows: 2 }"
                    @focus="handleTextareaFocus"
                    @blur="handleTextareaBlur"
                    @input="handleTextInput"
                    :class="{ 'textarea-active': isTextareaFocused }" />
        </el-row>
      </el-col>
      <el-col :push="2"
              :span="4">
        <el-select v-model="memoryType"
                   style="width: 180px"
                   size="small"
                   @change="handleMemoryTypeChange"
                   @click.stop="handleSelectClick"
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
import {
  conditionBracketCheck,
  memoryParametersCheck,
  nearOperatorString,
  nearParameterString
} from '../../../../../../utils/ruleValidator.js'
import { conditionBracketSuggest } from '../../../../../../utils/ruleSuggestions.js'
import { required, minLength, between } from 'vuelidate/lib/validators'

export default {
  directives: {
    clickOutside: {
      bind(el, binding, vnode) {
        function documentHandler(e) {
          if (el.contains(e.target)) {
            return false
          }
          if (binding.expression) {
            binding.value(e)
          }
        }
        el.__vueClickOutside__ = documentHandler
        document.addEventListener('click', documentHandler)
      },
      update() { },
      unbind(el, binding) {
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
      computeStr: '',
      memoryType: '',
      showStyle: 0,
      // 修复4：新增焦点状态标识
      isTextareaFocused: false,
      optionsMemory: [
        { value: 'mc', label: 'memoryClear' },
        { value: 'ms', label: 'memoryStore' },
        { value: 'mp', label: 'memoryAdd' },
        { value: 'mm', label: 'memorySubtract' }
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
    content: {
      handler(newValue, oldValue) {
        this.memoryType = newValue.type || ''
        this.computeStr = newValue.condition || ''
        // 修复5：当memoryType变化时，确保DOM更新后再处理焦点
        this.$nextTick(() => {
          this.ensureTextareaAccessibility()
        })
      },
      deep: true,
      immediate: true
    },
    // 修复6：监听memoryType变化，同步处理输入框状态
    memoryType(newVal) {
      this.$nextTick(() => {
        this.ensureTextareaAccessibility()
        if (newVal === 'mc') {
          this.computeStr = '' // mc类型清空输入
        }
      })
    }
  },
  async mounted() {
    if (this.content) {
      this.memoryType = this.content.type || ''
      this.computeStr = this.content.condition || ''
    }
    // 修复7：挂载完成后确保输入框可访问
    this.$nextTick(() => {
      this.ensureTextareaAccessibility()
    })
  },
  beforeUnmount() {
    // 修复8：清理事件监听，避免内存泄漏
    if (this.$el.__vueClickOutside__) {
      document.removeEventListener('click', this.$el.__vueClickOutside__)
    }
  },
  validations: {
    validateMemoryRule: {
      required,
      conditionBracketCheck,
      memoryParametersCheck,
      nearOperatorString,
      nearParameterString
    }
  },
  methods: {
    // 修复9：核心方法 - 确保textarea可访问并处理焦点
    ensureTextareaAccessibility() {
      if (this.memoryType !== 'mc') {
        const textarea = this.$refs.memoryTextarea?.$el.querySelector('textarea')
        if (textarea) {
          // 确保输入框可编辑
          textarea.removeAttribute('disabled')
          textarea.removeAttribute('readonly')
        }
      }
    },

    // 修复10：处理容器点击 - 精准聚焦textarea
    handleContainerClick() {
      if (this.memoryType !== 'mc') {
        this.$nextTick(() => {
          const textarea = this.$refs.memoryTextarea?.$el.querySelector('textarea')
          if (textarea && !this.isTextareaFocused) {
            textarea.focus() // 主动聚焦
            this.handleTextareaFocus() // 触发聚焦逻辑
          }
        })
      }
    },

    // 修复11：处理textarea聚焦
    handleTextareaFocus() {
      this.isTextareaFocused = true
      this.showStyle = 1 // 激活样式
      this.isShowFirst = 1
      // 向父组件派发索引事件
      this.$emit('passIndex', this.index)
    },

    // 修复12：处理textarea失焦
    handleTextareaBlur() {
      this.isTextareaFocused = false
      if (this.showStyle !== 2) {
        this.showStyle = 0 // 恢复默认样式
      }
      this.isShowFirst = 0
    },

    // 修复13：处理输入事件 - 同步派发父组件
    handleTextInput() {
      this.$emit('input', {
        index: this.index,
        value: this.computeStr,
        type: this.memoryType
      })
    },

    // 修复14：处理下拉选择点击 - 阻止冒泡
    handleSelectClick() {
      // 仅阻止冒泡，不做其他操作
    },

    // 修复15：处理内存类型变化
    handleMemoryTypeChange(newValue) {
      console.log('Selected Memory Type:', newValue)
      this.memoryType = newValue
      if (newValue === 'mc') {
        this.computeStr = ""
      }
      // 派发类型变化事件
      this.$emit('typeChange', this.index, newValue)
    },

    clickOutsideShow() {
      this.isShowFirst = 0
      if (this.showStyle !== 2) {
        this.showStyle = 0
      }
    },

    memoryBoxInitial(info) {
      this.memoryType = info['type'] || ''
      this.computeStr = info['content'] || ''
      // 初始化时确保输入框可用
      this.$nextTick(() => {
        this.ensureTextareaAccessibility()
      })
    },

    saveMemoryBox() {
      return {
        type: this.memoryType,
        condition: this.computeStr
      }
    },

    focusSpan() {
      this.handleContainerClick() // 复用聚焦逻辑
    }
  }
}
</script>
<style scoped>
/* 修复16：优化容器样式，提升点击体验 */
.memory-container {
  cursor: text;
  padding: 8px;
  border-radius: 6px;
  transition: all 0.2s ease;
  margin-bottom: 8px;
}

.memory-container:hover {
  background-color: #f8f9fa;
  border: 1px solid #e6e6e6;
}

/* 修复17：优化textarea样式 */
:deep(.el-textarea__inner) {
  transition: all 0.2s ease;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
}

/* 激活状态样式 */
:deep(.textarea-active .el-textarea__inner) {
  border-color: #00aaff !important;
  box-shadow: 0 0 0 2px rgba(0, 170, 255, 0.2) !important;
  outline: none;
}

/* 修复18：优化下拉选择器样式 */
:deep(.el-select .el-input__inner) {
  border-radius: 4px;
}

.content-arrbox {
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

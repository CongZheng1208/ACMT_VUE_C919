<template>
  <div ref="editBoxRoot"
       class="edit-box-root">
    <el-row>
      <el-col :span="16">
        <el-row>
          <!-- 主输入框 -->
          <el-input ref="mainTextarea"
                    v-model="computeStr"
                    type="textarea"
                    placeholder="please define the rule"
                    :autosize="{ minRows: 5 }"
                    :class="{ 'input-red-border': hasInvalidPrefix }"
                    style="margin-top: 1vh;"
                    @input="checkInvalidPrefix"
                    @click.native="handleMainTextareaClick"
                    @focus.native="handleMainTextareaFocus" />
        </el-row>
        <!-- 校验提示 -->
        <el-row v-if="hasInvalidPrefix">
          <span style="color: red">A derived parameter or rule have been deleted here, which need to be
            re-selected</span>
        </el-row>
        <el-row v-if="!$v.validateRule.conditionParametersCheck">
          <span style="color: red">Invalid input</span>
        </el-row>
        <el-row v-if="!$v.validateRule.nearOperatorString">
          <span style="color: red">Invalid operator input</span>
        </el-row>
        <el-row v-if="!$v.validateRule.nearParameterString">
          <span style="color: red">Invalid parameters input</span>
        </el-row>
      </el-col>
      <el-col :push="1"
              :span="6">
        <!-- 操作按钮 -->
        <el-row>
          <el-button style="width: 5vw"
                     type="info"
                     icon="el-icon-plus"
                     class="global-table-btn btn-type-primary"
                     size="mini"
                     @click="addTimer()">Timer</el-button>
          <el-button style="width: 5vw"
                     type="info"
                     class="global-table-btn btn-type-danger"
                     icon="el-icon-minus"
                     size="mini"
                     @click="removeTimer()">Timer</el-button>
        </el-row>
        <el-row style="margin-top: 10px">
          <el-button style="width: 5vw"
                     type="info"
                     class="global-table-btn btn-type-primary"
                     icon="el-icon-plus"
                     size="mini"
                     @click="addMemory()">Mem</el-button>
          <el-button style="width: 5vw"
                     type="info"
                     icon="el-icon-minus"
                     class="global-table-btn btn-type-danger"
                     size="mini"
                     @click="removeMemory()">Mem</el-button>
        </el-row>
      </el-col>
    </el-row>
    <!-- Memory输入框区域：修复ref访问问题 -->
    <el-row v-for="(item, index1) in memoryIndex"
            :key="'memory-' + index1"
            class="memory-container">
      <el-col style="min-height: 10px; margin-top: 10px"
              :span="15">
        <!-- 移除v-if，改为v-show避免DOM销毁 -->
        <el-row v-show="contentMemory[index1].type !== 'mc'">
          <el-input :ref="`memoryTextarea_${index1}`"
                    v-model="contentMemory[index1].condition"
                    type="textarea"
                    placeholder="please define the memory options"
                    :autosize="{ minRows: 2 }"
                    :class="{ 'textarea-active': activeFocusType === 'memory' && activeFocusIndex === index1 }"
                    @click.native="(e) => handleMemoryTextareaClick(e, index1)"
                    @focus.native="(e) => handleMemoryTextareaFocus(e, index1)"
                    @blur.native="(e) => handleMemoryTextareaBlur(e, index1)" />
        </el-row>
      </el-col>
      <el-col :push="2"
              :span="4">
        <el-select v-model="contentMemory[index1].type"
                   style="width: 180px"
                   size="small"
                   @change="handleMemoryTypeChange(index1, $event)"
                   placeholder="Memory Function">
          <el-option v-for="opt in optionsMemory"
                     :key="'memory-option-' + opt.value"
                     :label="opt.label"
                     :value="opt.value" />
        </el-select>
      </el-col>
    </el-row>
    <!-- Timer区域：修复数据双向绑定 -->
    <el-row v-for="(item, index1) in timerIndex"
            :key="'timer-' + index1"
            style="margin-top: 10px">
      <el-col :span="4">
        <el-select v-model="contentTimer[index1].timerTypeLeft"
                   style="width: 100px"
                   size="small"
                   placeholder="Type"
                   @change="syncTimerData">
          <el-option v-for="item in optionsTimerLeft"
                     :key="'timer-left-' + item.value"
                     :label="item.label"
                     :value="item.value" />
        </el-select>
      </el-col>
      <el-col :span="13">
        <el-select v-model="contentTimer[index1].timerTypeRight"
                   style="width: 180px; margin-right: -5px"
                   size="small"
                   placeholder="Function"
                   @change="syncTimerData">
          <el-option v-for="item in optionsTimerRight"
                     :key="'timer-right-' + item.value"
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
  conditionParametersCheck,
  memoryParametersCheck,
  nearOperatorString,
  nearParameterString
} from '@/utils/ruleValidator.js'
import { conditionBracketSuggest } from '@/utils/ruleSuggestions.js'
import { required } from 'vuelidate/lib/validators'

export default {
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
      default: () => ({})
    }
  },
  created() {
    console.log(`【子组件 EditBox ${this.index}】created钩子执行`);
    const storedProjectId = sessionStorage.getItem('project_id');
    if (storedProjectId) {
      this.$store.dispatch('user/setProject', storedProjectId);
    }
  },
  data() {
    return {
      hasInvalidPrefix: false,
      invalidPrefixes: ['rule_', 'derived_'],
      validateRule: '',
      validateMemoryRule: '',
      bracketSuggestions: '',
      computeStr: '',
      memoryIndex: [],
      timerIndex: [],
      contentTimer: [],
      contentMemory: [],
      optionsMemory: [
        { value: 'mc', label: 'memoryClear' },
        { value: 'ms', label: 'memoryStore' },
        { value: 'mp', label: 'memoryAdd' },
        { value: 'mm', label: 'memorySubtract' }
      ],
      optionsTimerLeft: [
        { value: 'Timer1', label: 'Timer1' },
        { value: 'Timer2', label: 'Timer2' }
      ],
      optionsTimerRight: [
        { value: 'Start', label: 'start' },
        { value: 'Stop', label: 'stop' },
        { value: 'Reset', label: 'reset' }
      ],
      activeFocusType: null,
      activeFocusIndex: -1,
      allParameterOptions: [],
      showStyle: 0,
      activeNames: ['1'],
      saveInfo: {}
    }
  },
  watch: {
    content: {
      handler(newValue) {
        console.log(`【子组件 EditBox ${this.index}】content监听触发`, {
          newValue,
          timerFromProps: newValue.timer || [],
          timerLength: (newValue.timer || []).length
        });

        this.computeStr = newValue.condition || ''
        this.contentMemory = (newValue.memory || []).map(item => ({
          type: item.type || '',
          condition: item.condition || '',
          showStyle: 0
        }));

        // 处理Timer数据
        this.contentTimer = (newValue.timer || []).map(item => {
          let timerTypeLeft = item.type || '';
          let timerTypeRight = '';
          if (item.condition) {
            timerTypeRight = item.condition.match(/^[^(]+/)?.[0] || '';
          }
          return { timerTypeLeft, timerTypeRight };
        });

        // 同步索引数组
        this.memoryIndex = Array(this.contentMemory.length).fill({});
        this.timerIndex = Array(this.contentTimer.length).fill({});

        console.log(`【子组件 EditBox ${this.index}】content初始化完成`, {
          computeStr: this.computeStr,
          memoryLength: this.contentMemory.length,
          timerLength: this.contentTimer.length,
          timerIndexLength: this.timerIndex.length,
          contentTimer: this.contentTimer
        });

        this.checkInvalidPrefix();
      },
      immediate: true,
      deep: true
    },

    computeStr: {
      handler(newVal) {
        console.log(`【子组件 EditBox ${this.index}】computeStr更新`, {
          newValue: newVal.substring(0, 100) + (newVal.length > 100 ? '...' : '')
        });
        this.checkInvalidPrefix();
        this.$emit('input', newVal);
        // 同步父组件数据
        this.syncParentData();
      },
      deep: true
    },

    activeFocusType(newVal) {
      console.log(`【子组件 EditBox ${this.index}】焦点状态变更`, {
        activeFocusType: newVal,
        activeFocusIndex: this.activeFocusIndex
      });
    },

    // 监听timer数据变化，同步到父组件
    contentTimer: {
      handler() {
        this.syncTimerData();
      },
      deep: true
    },

    // 监听memory数据变化，同步到父组件
    contentMemory: {
      handler() {
        this.syncParentData();
      },
      deep: true
    }
  },
  validations: {
    validateRule: {
      conditionBracketCheck,
      conditionParametersCheck,
      nearOperatorString,
      nearParameterString
    },
    validateMemoryRule: {
      required,
      conditionBracketCheck,
      memoryParametersCheck,
      nearOperatorString,
      nearParameterString
    }
  },
  mounted() {
    console.log(`【子组件 EditBox ${this.index}】mounted钩子执行`, {
      mainTextareaExists: !!this.$refs.mainTextarea,
      mainTextareaEl: this.$refs.mainTextarea?.$el
    });
  },
  methods: {
    // 同步所有数据到父组件
    syncParentData() {
      const data = this.generateComputeStr();
      this.$emit('update:content', {
        ...this.content,
        condition: data.condition,
        memory: data.memory,
        timer: data.timer
      });
    },

    // 单独同步timer数据到父组件
    syncTimerData() {
      const timer = this.contentTimer.map(item => ({
        type: item.timerTypeLeft || '',
        condition: `${item.timerTypeRight || ''}(${item.timerTypeLeft || ''})`
      }));
      this.$emit('update:content', {
        ...this.content,
        timer: timer
      });
    },

    handleMainTextareaClick(e) {
      console.log(`【子组件 EditBox ${this.index}】主输入框点击`, {
        targetTag: e.target.tagName,
        isTextarea: e.target.tagName === 'TEXTAREA'
      });

      if (e.target.tagName === 'TEXTAREA') {
        this.activeFocusType = 'main';
        this.activeFocusIndex = -1;

        this.$emit('focus', this.index);
        this.$emit('passIndex', this.index, -1);

        if (this.showStyle !== 2) this.showStyle = 1;
      }
    },

    handleMainTextareaFocus(e) {
      console.log(`【子组件 EditBox ${this.index}】主输入框聚焦`, {
        targetTag: e.target.tagName,
        isTextarea: e.target.tagName === 'TEXTAREA'
      });

      if (e.target.tagName === 'TEXTAREA') {
        this.activeFocusType = 'main';
        this.activeFocusIndex = -1;
      }
    },

    handleMemoryTextareaClick(e, index) {
      console.log(`【子组件 EditBox ${this.index}】Memory输入框${index}点击`, {
        targetTag: e.target.tagName,
        isTextarea: e.target.tagName === 'TEXTAREA'
      });

      if (e.target.tagName === 'TEXTAREA') {
        e.stopPropagation();

        // 修复：使用$nextTick确保DOM已渲染
        this.$nextTick(() => {
          const memoryTextarea = this.$refs[`memoryTextarea_${index}`]?.$el?.querySelector('textarea');
          console.log(`【子组件 EditBox ${this.index}】准备聚焦Memory输入框${index}`, {
            memoryTextareaExists: !!memoryTextarea
          });

          if (memoryTextarea) {
            const mainTextarea = this.$refs.mainTextarea?.$el?.querySelector('textarea');
            if (mainTextarea) {
              mainTextarea.blur();
            }
            memoryTextarea.focus({ preventScroll: true });
            console.log(`【子组件 EditBox ${this.index}】Memory输入框${index}聚焦完成`);
          }
        });
      }
    },

    handleMemoryTextareaFocus(e, index) {
      console.log(`【子组件 EditBox ${this.index}】Memory输入框${index}聚焦`, {
        targetTag: e.target.tagName,
        isTextarea: e.target.tagName === 'TEXTAREA'
      });

      if (e.target.tagName === 'TEXTAREA') {
        e.stopPropagation();

        this.activeFocusType = 'memory';
        this.activeFocusIndex = index;

        this.$emit('passIndex', this.index, index);

        this.contentMemory.forEach((item, i) => {
          this.$set(item, 'showStyle', i === index ? 1 : 0);
        });

        console.log(`【子组件 EditBox ${this.index}】Memory输入框${index}焦点状态已更新`);
      }
    },

    handleMemoryTextareaBlur(e, index) {
      console.log(`【子组件 EditBox ${this.index}】Memory输入框${index}失焦`, {
        currentActiveFocusType: this.activeFocusType,
        currentActiveFocusIndex: this.activeFocusIndex,
        isCurrentActive: this.activeFocusType === 'memory' && this.activeFocusIndex === index
      });

      if (this.activeFocusType === 'memory' && this.activeFocusIndex === index) {
        this.activeFocusType = null;
        this.activeFocusIndex = -1;
        this.$set(this.contentMemory[index], 'showStyle', 0);
      }
    },

    checkInvalidPrefix() {
      if (!this.computeStr) {
        this.hasInvalidPrefix = false;
        return;
      }
      const prefixRegex = new RegExp(`(${this.invalidPrefixes.join('|')})\\w+`, 'i');
      this.hasInvalidPrefix = prefixRegex.test(this.computeStr);
      console.log(`【子组件 EditBox ${this.index}】无效前缀检查`, {
        computeStr: this.computeStr,
        hasInvalidPrefix: this.hasInvalidPrefix
      });
    },

    addMemory() {
      console.log(`【子组件 EditBox ${this.index}】addMemory执行`, {
        beforeLength: this.memoryIndex.length
      });

      this.memoryIndex.push({});
      this.contentMemory.push({
        type: '',
        condition: '',
        showStyle: 0
      });

      // 同步到父组件
      this.syncParentData();

      console.log(`【子组件 EditBox ${this.index}】addMemory完成`, {
        afterLength: this.memoryIndex.length,
        contentMemoryLength: this.contentMemory.length
      });
    },

    removeMemory() {
      console.log(`【子组件 EditBox ${this.index}】removeMemory执行`, {
        beforeLength: this.memoryIndex.length
      });

      if (this.memoryIndex.length > 0) {
        this.memoryIndex.pop();
        this.contentMemory.pop();

        // 同步到父组件
        this.syncParentData();

        console.log(`【子组件 EditBox ${this.index}】removeMemory完成`, {
          afterLength: this.memoryIndex.length
        });
      } else {
        console.log(`【子组件 EditBox ${this.index}】removeMemory：无项可删`);
      }
    },

    handleMemoryTypeChange(index, newValue) {
      console.log(`【子组件 EditBox ${this.index}】handleMemoryTypeChange执行`, {
        index,
        newValue,
        currentMemory: this.contentMemory[index]
      });

      this.$set(this.contentMemory[index], 'type', newValue);

      if (newValue === 'mc') {
        this.$set(this.contentMemory[index], 'condition', '');
      }

      this.validateMemoryRule = this.contentMemory[index].condition;
      this.$v.validateMemoryRule.$touch();
      if (this.$v.validateMemoryRule.$invalid) {
        this.$set(this.contentMemory[index], 'showStyle', 2);
      }

      // 同步到父组件
      this.syncParentData();
    },

    addTimer() {
      console.log(`【子组件 EditBox ${this.index}】addTimer执行`, {
        beforeLength: this.timerIndex.length
      });

      this.timerIndex.push({});
      this.contentTimer.push({
        timerTypeLeft: '',
        timerTypeRight: ''
      });

      // 同步到父组件
      this.syncTimerData();

      console.log(`【子组件 EditBox ${this.index}】addTimer完成`, {
        afterLength: this.timerIndex.length,
        contentTimerLength: this.contentTimer.length,
        contentTimer: this.contentTimer
      });
    },

    removeTimer() {
      console.log(`【子组件 EditBox ${this.index}】removeTimer执行`, {
        beforeLength: this.timerIndex.length
      });

      if (this.timerIndex.length > 0) {
        this.timerIndex.pop();
        this.contentTimer.pop();

        // 同步到父组件
        this.syncTimerData();

        console.log(`【子组件 EditBox ${this.index}】removeTimer完成`, {
          afterLength: this.timerIndex.length
        });
      }
    },

    addInfo(index, str) {
      console.log(`【子组件 EditBox ${this.index}】addInfo执行`, {
        index,
        str,
        memoryTextareaExists: !!this.$refs[`memoryTextarea_${index}`]
      });

      // 修复：先检查ref是否存在
      const memoryTextareaRef = this.$refs[`memoryTextarea_${index}`];
      if (!memoryTextareaRef) {
        console.error(`【子组件 EditBox ${this.index}】addInfo失败：ref不存在`, { index });
        return;
      }

      const memoryTextarea = memoryTextareaRef.$el?.querySelector('textarea');
      if (!memoryTextarea) {
        console.error(`【子组件 EditBox ${this.index}】addInfo失败：textarea不存在`);
        return;
      }

      const cursorPos = memoryTextarea.selectionStart;
      this.contentMemory[index].condition = [
        this.contentMemory[index].condition.slice(0, cursorPos),
        str,
        this.contentMemory[index].condition.slice(cursorPos)
      ].join('');

      // 同步到父组件
      this.syncParentData();

      console.log(`【子组件 EditBox ${this.index}】addInfo完成`, {
        newCondition: this.contentMemory[index].condition
      });
    },

    passIndex(index) {
      console.log(`【子组件 EditBox ${this.index}】passIndex执行`, { index });
      this.$emit('passIndex', index === -1 ? -1 : this.index, index);
    },

    validateChildData(Data) {
      console.log(`【子组件 EditBox ${this.index}】validateChildData执行`, { Data });
      this.computeStr = Data;
      this.bracketSuggestions = conditionBracketSuggest(Data);
      this.validateRule = Data;
      this.$v.validateRule.$touch();
      this.showStyle = this.$v.$invalid ? 2 : 1;
    },

    replaceSuggestion() {
      console.log(`【子组件 EditBox ${this.index}】replaceSuggestion执行`);
      this.$refs.popOverSel?.inputInitial(this.bracketSuggestions);
    },

    replaceString(data) {
      console.log(`【子组件 EditBox ${this.index}】replaceString执行`, { data });
      this.$refs.popOverSel?.inputInitial(data);
    },

    clickOutsideShow() {
      console.log(`【子组件 EditBox ${this.index}】clickOutsideShow执行`, {
        currentShowStyle: this.showStyle
      });
      if (this.showStyle !== 2) this.showStyle = 0;
    },

    editBoxInitial(info) {
      console.log(`【子组件 EditBox ${this.index}】editBoxInitial执行`, { info });

      // 清空现有数据
      this.memoryIndex.forEach(() => this.removeMemory());
      this.timerIndex.forEach(() => this.removeTimer());

      if (!info) return;

      // 初始化Memory
      const memoryLength = info.memoryBox?.length || 0;
      for (let i = 0; i < memoryLength; i++) {
        this.addMemory();
        this.$nextTick(() => {
          this.contentMemory[i] = {
            type: info.memoryBox[i].type || '',
            condition: info.memoryBox[i].content || '',
            showStyle: 0
          };
        });
      }

      // 初始化Timer
      const timeLength = info.timeBox?.length || 0;
      for (let i = 0; i < timeLength; i++) {
        this.addTimer();
        this.$nextTick(() => {
          this.contentTimer[i] = {
            timerTypeLeft: info.timeBox[i].timeType || '',
            timerTypeRight: info.timeBox[i].timeTodo || ''
          };
        });
      }

      // 初始化主输入框
      this.$refs.popOverSel?.inputInitial(info.computeBox);

      console.log(`【子组件 EditBox ${this.index}】editBoxInitial完成`, {
        memoryLength,
        timeLength
      });
    },

    focusSpan() {
      console.log(`【子组件 EditBox ${this.index}】focusSpan执行`, {
        activeFocusType: this.activeFocusType
      });

      if (this.activeFocusType !== 'memory') {
        this.$refs.popOverSel?.focusCompute();
        if (this.showStyle !== 2) this.showStyle = 1;
      }
    },

    getRandomString(len = 15) {
      const charStr = 'abacdefghjklmnopqrstuvwxyzABCDEFGHJKLMNOPQRSTUVWXYZ0123456789';
      let str = '';
      for (let i = 0; i < len; i++) {
        const randomIndex = Math.floor(Math.random() * charStr.length);
        str += charStr[randomIndex];
      }
      return str;
    },

    generateComputeStr() {
      console.log(`【子组件 EditBox ${this.index}】generateComputeStr执行`, {
        computeStr: this.computeStr,
        memoryLength: this.contentMemory.length,
        timerLength: this.contentTimer.length,
        contentTimer: this.contentTimer
      });

      // 收集数据
      const condition = this.computeStr || '';
      const memory = this.contentMemory.map(item => ({
        type: item.type,
        condition: item.condition || ''
      }));
      // 适配Timer数据格式
      const timer = this.contentTimer.map(item => ({
        type: item.timerTypeLeft || '',
        condition: `${item.timerTypeRight || ''}(${item.timerTypeLeft || ''})`
      }));

      console.log(`【子组件 EditBox ${this.index}】generateComputeStr结果`, {
        condition,
        memoryLength: memory.length,
        timerLength: timer.length,
        timerData: timer
      });

      return { condition, memory, timer, parameters: [] };
    },

    /**
     * 核心方法：插入文本到激活的输入框
     */
    insertText(text) {
      console.log(`【子组件 EditBox ${this.index}】insertText执行`, {
        text,
        activeFocusType: this.activeFocusType,
        activeFocusIndex: this.activeFocusIndex,
        isMemoryActive: this.activeFocusType === 'memory' && this.activeFocusIndex >= 0
      });

      // 根据当前焦点状态插入文本
      if (this.activeFocusType === 'main') {
        const textarea = this.$refs.mainTextarea?.$el?.querySelector('textarea');
        console.log(`【子组件 EditBox ${this.index}】插入到主输入框`, {
          textareaExists: !!textarea,
          cursorPos: textarea?.selectionStart
        });

        if (!textarea) {
          console.error(`【子组件 EditBox ${this.index}】主输入框textarea不存在`);
          return;
        }

        const cursorPos = textarea.selectionStart || 0;
        this.computeStr = [
          this.computeStr.slice(0, cursorPos),
          text,
          this.computeStr.slice(cursorPos)
        ].join('');

        this.$nextTick(() => {
          textarea.focus();
          textarea.selectionStart = textarea.selectionEnd = cursorPos + text.length;
          console.log(`【子组件 EditBox ${this.index}】主输入框插入完成`, {
            newCursorPos: cursorPos + text.length,
            newComputeStr: this.computeStr.substring(0, 100) + (this.computeStr.length > 100 ? '...' : '')
          });
        });
      } else if (this.activeFocusType === 'memory' && this.activeFocusIndex >= 0) {
        // 插入到Memory输入框
        // 修复：增加多层可选链保护
        const memoryTextareaRef = this.$refs[`memoryTextarea_${this.activeFocusIndex}`];
        const memoryTextarea = memoryTextareaRef?.$el?.querySelector('textarea');

        console.log(`【子组件 EditBox ${this.index}】插入到Memory输入框${this.activeFocusIndex}`, {
          memoryTextareaRefExists: !!memoryTextareaRef,
          memoryTextareaExists: !!memoryTextarea,
          currentCondition: this.contentMemory[this.activeFocusIndex]?.condition,
          cursorPos: memoryTextarea?.selectionStart
        });

        if (memoryTextarea) {
          const cursorPos = memoryTextarea.selectionStart || 0;
          this.$set(this.contentMemory[this.activeFocusIndex], 'condition', [
            this.contentMemory[this.activeFocusIndex].condition.slice(0, cursorPos),
            text,
            this.contentMemory[this.activeFocusIndex].condition.slice(cursorPos)
          ].join(''));

          // 保持光标位置
          this.$nextTick(() => {
            memoryTextarea.focus();
            memoryTextarea.selectionStart = memoryTextarea.selectionEnd = cursorPos + text.length;
            console.log(`【子组件 EditBox ${this.index}】Memory输入框插入完成`, {
              newCursorPos: cursorPos + text.length,
              newCondition: this.contentMemory[this.activeFocusIndex].condition
            });
          });

          // 同步到父组件
          this.syncParentData();
        } else {
          console.error(`【子组件 EditBox ${this.index}】Memory输入框${this.activeFocusIndex}的textarea不存在`, {
            refs: this.$refs,
            memoryTextareaRef: memoryTextareaRef
          });
        }
      } else {
        console.warn(`【子组件 EditBox ${this.index}】无激活的输入框可插入`, {
          activeFocusType: this.activeFocusType,
          activeFocusIndex: this.activeFocusIndex
        });
        // 降级处理：插入到主输入框
        const textarea = this.$refs.mainTextarea?.$el?.querySelector('textarea');
        if (textarea) {
          const cursorPos = textarea.selectionStart || 0;
          this.computeStr = [
            this.computeStr.slice(0, cursorPos),
            text,
            this.computeStr.slice(cursorPos)
          ].join('');
        }
      }
    },

    memoryBoxInitial(index, info) {
      console.log(`【子组件 EditBox ${this.index}】memoryBoxInitial执行`, { index, info });
      this.$set(this.contentMemory[index], 'type', info.type || '');
      this.$set(this.contentMemory[index], 'condition', info.content || '');

      // 同步到父组件
      this.syncParentData();
    }
  }
}
</script>
<style scoped>
/* 根容器 */
.edit-box-root {
  position: relative;
  z-index: 1;
}

/* 主输入框样式 */
.input-red-border {
  border: 1px solid #f56c6c !important;
}

.input-red-border:focus {
  border-color: #f56c6c !important;
  box-shadow: 0 0 0 2px rgba(87, 7, 157, 0.2) !important;
}

:deep(.el-textarea__inner) {
  transition: border-color 0.2s;
}

/* Memory容器样式 */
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

/* 激活的Memory输入框样式 */
:deep(.textarea-active .el-textarea__inner) {
  border-color: #00aaff !important;
  box-shadow: 0 0 0 2px rgba(0, 170, 255, 0.2) !important;
  outline: none;
}

/* 下拉框样式 */
:deep(.el-select .el-input__inner) {
  border-radius: 4px;
}
</style>

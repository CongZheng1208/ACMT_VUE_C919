<!-- src/components/FormulaEditor.vue -->
<template>
  <div ref="formulaEditorRef"
       class="formula-editor"
       contenteditable="true"
       :placeholder="placeholder"
       @input="handleInput"
       @blur="handleBlur"
       @click="handleClick"></div>
</template>
<script>
export default {
  name: 'FormulaEditor',
  props: {
    // 绑定的公式值（双向绑定用）
    value: {
      type: String,
      default: ''
    },
    // 占位符提示
    placeholder: {
      type: String,
      default: '输入公式...'
    },
    // 编辑框宽度
    width: {
      type: String,
      default: '500px'
    },
    // 编辑框最小高度（对应原textarea的rows）
    minHeight: {
      type: String,
      default: '80px'
    }
  },
  data() {
    return {
      // 缓存当前编辑框的纯文本内容
      currentText: this.value
    };
  },
  watch: {
    // 监听父组件传入的value变化，同步到编辑框
    value(newVal) {
      if (newVal !== this.currentText) {
        this.currentText = newVal || '';
        this.highlightFormula(this.currentText);
      }
    }
  },
  mounted() {
    // 初始化高亮
    this.highlightFormula(this.currentText);
  },
  methods: {
    // 核心：修正后的公式片段高亮处理函数（移除过度转义）
    highlightFormula(content) {
      const editor = this.$refs.formulaEditorRef;
      if (!editor) return;

      // 步骤1：直接使用原始内容（不进行全局HTML转义，避免破坏<span>标签）
      // 注意：如果需要防止XSS，可只对用户输入的「函数内部内容」转义，此处简化为直接使用
      let highlightedContent = content || '';

      // 步骤2：定义各类公式片段的正则和样式（按「匹配优先级从高到低」排序）
      const formulaRules = [
        // 1. 函数块（param_/event_开头+括号内容）- 蓝色背景
        {
          regex: /(param|event)_\w+\([^)]+\)/g,
          className: 'formula-block function-block'
        },
        // 2. 逻辑运算符（AND/OR）- 绿色背景
        {
          regex: /\b(AND|OR)\b/g,
          className: 'formula-block operator-logic-block'
        },
        // 3. 比较运算符（==/!=/>/</>=/<=）- 橙色背景
        {
          regex: /(==|!=|>=|<=|>|<)/g,
          className: 'formula-block operator-compare-block'
        },
        // 4. 数字常量 - 灰色背景
        {
          regex: /\d+/g,
          className: 'formula-block constant-block'
        }
      ];

      // 步骤3：遍历规则，替换成带样式的span（此时<span>标签不会被转义）
      formulaRules.forEach(rule => {
        highlightedContent = highlightedContent.replace(rule.regex, (match) => {
          // 直接返回未转义的<span>标签，浏览器可正常解析
          return `<span class="${rule.className}">${match}</span>`;
        });
      });

      // 步骤4：替换编辑框内容（保留光标位置）
      const selection = window.getSelection();
      let savedRange = null;
      if (selection.rangeCount > 0) {
        savedRange = selection.getRangeAt(0);
      }

      // 给innerHTML赋值（不是innerText），让浏览器解析HTML标签
      editor.innerHTML = highlightedContent;

      // 恢复光标位置
      if (savedRange && editor.childNodes.length > 0) {
        selection.removeAllRanges();
        // 简单恢复：光标定位到内容末尾（如需精准恢复，可优化Range逻辑）
        savedRange.setStart(editor, editor.childNodes.length);
        savedRange.setEnd(editor, editor.childNodes.length);
        selection.addRange(savedRange);
      }
    },

    // 输入事件：同步纯文本内容到父组件
    handleInput() {
      const editor = this.$refs.formulaEditorRef;
      if (!editor) return;

      // 步骤1：获取纯文本内容（去除所有HTML标签，只保留文字，用于双向绑定和后续业务逻辑）
      this.currentText = editor.innerText.trim() || '';

      // 步骤2：触发双向绑定更新（Vue2 双向绑定规范）
      this.$emit('input', this.currentText);

      // 步骤3：实时高亮（用纯文本重新生成带样式的HTML）
      this.highlightFormula(this.currentText);
    },

    // 失去焦点：触发父组件回调，传递光标信息和当前值
    handleBlur(e) {
      this.currentText = this.$refs.formulaEditorRef.innerText.trim() || '';
      this.$emit('input', this.currentText);
      // 传递原生事件和当前编辑框实例（供父组件存储光标信息）
      this.$emit('blur', e, this.$refs.formulaEditorRef);
    },

    // 点击编辑框：触发父组件回调（供父组件存储编辑索引）
    handleClick() {
      this.$emit('click');
    }
  }
};
</script>
<style scoped>
/* 公式编辑框样式（适配Element UI input textarea风格） */
.formula-editor {
  width: v-bind(width);
  min-height: v-bind(minHeight);
  padding: 12px 16px;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  outline: none;
  font-size: 14px;
  line-height: 2;
  white-space: pre-wrap;
  word-break: break-all;
  box-sizing: border-box;
}

/* 占位符样式 */
.formula-editor:empty:before {
  content: attr(placeholder);
  color: #c0c4cc;
  pointer-events: none;
}

/* 聚焦样式（Element UI 主题风格） */
.formula-editor:focus {
  border-color: #409eff;
  box-shadow: 0 0 0 2px rgba(64, 158, 255, 0.2);
}

/* 公式块通用样式 */
.formula-block {
  padding: 2px 6px;
  margin: 0 2px;
  border-radius: 3px;
  color: #fff;
  font-weight: 500;
  white-space: nowrap;
}

/* 各类公式块专属颜色 */
.function-block {
  background-color: #409eff;
}

.operator-logic-block {
  background-color: #67c23a;
}

.operator-compare-block {
  background-color: #e6a23c;
}

.constant-block {
  background-color: #909399;
}
</style>

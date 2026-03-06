<!-- src/components/SimpleFormulaEditor.vue -->
<template>
  <!-- 核心：contenteditable="true"，直接绑定ref -->
  <div ref="editor"
       class="formula-editor"
       contenteditable="true"
       placeholder="输入公式..."></div>
</template>
<script>
export default {
  name: 'SimpleFormulaEditor',
  props: {
    value: {
      type: String,
      default: ''
    }
  },
  watch: {
    // 监听value变化，强制更新高亮
    value(newVal) {
      if (newVal) {
        this.renderHighlight(newVal);
      }
    },
    immediate: true
  },
  mounted() {
    // 初始化渲染
    this.renderHighlight(this.value);
    // 绑定输入事件（实时更新）
    this.$refs.editor.addEventListener('input', this.handleInput);
  },
  beforeDestroy() {
    // 移除事件监听，防止内存泄漏
    this.$refs.editor.removeEventListener('input', this.handleInput);
  },
  methods: {
    // 核心：纯文本 → 带样式HTML，直接赋值给innerHTML
    renderHighlight(text) {
      const editor = this.$refs.editor;
      if (!editor || !text) {
        editor.innerHTML = '';
        return;
      }

      // 1. 定义正则规则（和之前一致，无转义）
      let html = text
        // 函数块：蓝色
        .replace(/(param|event)_\w+\([^)]+\)/g, '<span class="func">$&</span>')
        // 逻辑运算符：绿色
        .replace(/\b(AND|OR)\b/g, '<span class="logic">$&</span>')
        // 比较运算符：橙色
        .replace(/(==|!=|>=|<=|>|<)/g, '<span class="compare">$&</span>')
        // 数字：灰色
        .replace(/\d+/g, '<span class="num">$&</span>');

      // 2. 直接赋值给innerHTML（关键！让浏览器解析HTML标签）
      editor.innerHTML = html;
    },

    // 输入事件：获取纯文本，传递给父组件
    handleInput() {
      const editor = this.$refs.editor;
      const pureText = editor.innerText.trim();
      // 触发双向绑定
      this.$emit('input', pureText);
      // 输入后重新渲染高亮（关键！输入新内容后更新样式）
      this.renderHighlight(pureText);
    }
  }
};
</script>
<style scoped>
.formula-editor {
  width: 500px;
  min-height: 80px;
  padding: 12px 16px;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  outline: none;
  font-size: 14px;
  line-height: 2;
  white-space: pre-wrap;
}

.formula-editor:empty:before {
  content: attr(placeholder);
  color: #c0c4cc;
  pointer-events: none;
}

.formula-editor:focus {
  border-color: #409eff;
  box-shadow: 0 0 0 2px rgba(64, 158, 255, 0.2);
}

/* 公式块样式（简化类名，确保生效） */
.func {
  background: #409eff;
  color: #fff;
  padding: 2px 6px;
  margin: 0 2px;
  border-radius: 3px;
  white-space: nowrap;
}

.logic {
  background: #67c23a;
  color: #fff;
  padding: 2px 6px;
  margin: 0 2px;
  border-radius: 3px;
  white-space: nowrap;
}

.compare {
  background: #e6a23c;
  color: #fff;
  padding: 2px 6px;
  margin: 0 2px;
  border-radius: 3px;
  white-space: nowrap;
}

.num {
  background: #909399;
  color: #fff;
  padding: 2px 6px;
  margin: 0 2px;
  border-radius: 3px;
  white-space: nowrap;
}
</style>

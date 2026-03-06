<!-- src/components/FormulaDisplay.vue -->
<template>
  <div class="formula-display-wrapper"
       :style="{ width, minHeight }">
    <!-- 切换原文按钮 - 右上方定位 -->
    <button class="toggle-original-btn"
            @click="toggleOriginalView"> {{ isShowOriginal ? '展示公式块' : '查看原文' }} </button>
    <!-- 公式块展示视图（默认） -->
    <textarea v-if="isShowOriginal"
              class="original-formula-input"
              v-model="originalFormulaValue"
              placeholder="原公式内容..."
              @change="handleOriginalInputChange"></textarea>
    <div v-else
         class="formula-display-container">
      <!-- 遍历解析后的公式片段，逐个渲染为块 -->
      <div v-for="(fragment, index) in formulaFragments"
           :key="index"
           :class="`formula-block ${fragment.className}`"
           :title="fragment.content">
        <!-- 函数块专属：添加编辑小按钮 -->
        <template v-if="fragment.className === 'function-block'">
          <span class="function-content">{{ fragment.content }}</span>
          <button class="function-edit-btn"
                  @click.stop="openFunctionEdit(fragment, index)"> ✎ </button>
        </template>
        <!-- 非函数块：直接显示内容 -->
        <span v-else>{{ fragment.content }}</span>
      </div>
      <!-- 空状态提示 -->
      <div v-if="!formulaFragments.length && !value"
           class="empty-tip"> {{ placeholder }} </div>
    </div>
    <!-- 原公式输入框视图（切换后显示） -->
    <!-- 函数编辑弹窗 -->
    <div class="function-edit-modal"
         v-if="isFunctionEditVisible">
      <div class="modal-content">
        <h3 class="modal-title">编辑函数</h3>
        <div class="modal-form-item">
          <label class="form-label">函数类型：</label>
          <select class="form-select"
                  v-model="currentEditFunction.type">
            <option value="param">param（参数）</option>
            <option value="event">event（事件）</option>
          </select>
        </div>
        <div class="modal-form-item">
          <label class="form-label">函数名称：</label>
          <input class="form-input"
                 v-model="currentEditFunction.name"
                 placeholder="请输入函数名称（如value_scaled）" />
        </div>
        <div class="modal-form-item">
          <label class="form-label">函数参数：</label>
          <input class="form-input"
                 v-model="currentEditFunction.param"
                 placeholder="请输入函数参数（如Local_Channel_in_Control_RA）" />
        </div>
        <div class="modal-btn-group">
          <button class="modal-btn confirm-btn"
                  @click="confirmFunctionEdit">确认修改</button>
          <button class="modal-btn cancel-btn"
                  @click="closeFunctionEdit">取消</button>
        </div>
      </div>
    </div>
  </div>
</template>
<script>
export default {
  name: 'FormulaDisplay',
  props: {
    // 绑定的纯文本公式值（双向绑定）
    value: {
      type: String,
      default: ''
    },
    // 占位符提示（无内容时显示）
    placeholder: {
      type: String,
      default: '暂无公式内容'
    },
    // 容器宽度：默认800px（保持宽布局）
    width: {
      type: String,
      default: '800px'
    },
    // 容器最小高度
    minHeight: {
      type: String,
      default: '80px'
    }
  },
  data() {
    return {
      // 切换原文/公式块视图的状态
      isShowOriginal: true,
      // 原公式输入框的值（双向绑定中转）
      originalFormulaValue: this.value,
      // 函数编辑弹窗相关状态
      isFunctionEditVisible: false,
      // 当前编辑的函数信息
      currentEditFunction: {
        type: 'param',
        name: '',
        param: '',
        originalContent: '',
        index: -1
      }
    };
  },
  watch: {
    // 监听父组件传入的value变化，同步更新输入框和视图
    value(newVal) {
      this.originalFormulaValue = newVal || '';
    },
    // 监听视图切换，同步输入框值
    isShowOriginal(newVal) {
      if (newVal) {
        this.originalFormulaValue = this.value || '';
      }
    }
  },
  computed: {
    // 核心：解析纯文本公式，拆分出不同类型的片段数组
    formulaFragments() {
      const rawContent = this.value.trim();
      if (!rawContent) return [];

      // 1. 定义公式规则（按「匹配优先级从高到低」排序，避免拆分错乱）
      const formulaRules = [
        {
          name: 'function',
          regex: /(param|event)_\w+\([^)]+\)/g, // 函数块
          className: 'function-block'
        },
        {
          name: 'logicOperator',
          regex: /\b(AND|OR)\b/g, // 逻辑运算符（AND/OR）
          className: 'operator-logic-block'
        },
        {
          name: 'compareOperator',
          regex: /(==|!=|>=|<=|>|<)/g, // 比较运算符
          className: 'operator-compare-block'
        },
        {
          name: 'constant',
          regex: /\d+/g, // 数字常量
          className: 'constant-block'
        }
      ];

      // 2. 标记所有匹配的片段（记录内容、类型、起始位置）
      const matchedFragments = [];
      formulaRules.forEach(rule => {
        let match;
        // 用正则exec循环匹配，获取每个片段的起始位置
        while ((match = rule.regex.exec(rawContent)) !== null) {
          matchedFragments.push({
            content: match[0],
            className: rule.className,
            startIndex: match.index,
            length: match[0].length
          });
        }
      });

      // 3. 按起始位置排序（保证渲染顺序和原文一致）
      matchedFragments.sort((a, b) => a.startIndex - b.startIndex);

      // 4. 拆分出「匹配片段」和「普通文本片段」（如空格、未匹配的辅助字符）
      const finalFragments = [];
      let lastEndIndex = 0;

      matchedFragments.forEach(fragment => {
        const { startIndex, content, className } = fragment;

        // 先添加「普通文本片段」（上一个片段结束到当前片段开始之间的内容）
        if (startIndex > lastEndIndex) {
          const normalText = rawContent.slice(lastEndIndex, startIndex).trim();
          if (normalText) {
            finalFragments.push({
              content: normalText,
              className: 'normal-text-block'
            });
          }
          // 处理空格（可选：保留必要空格，保证块之间的间距）
          const spaces = rawContent.slice(lastEndIndex, startIndex).replace(/[^\s]/g, '');
          if (spaces) {
            finalFragments.push({
              content: spaces,
              className: 'space-block'
            });
          }
        }

        // 添加「匹配片段」（带样式的公式块）
        finalFragments.push({
          content,
          className
        });

        // 更新最后结束位置
        lastEndIndex = startIndex + fragment.length;
      });

      // 5. 添加末尾剩余的普通文本
      if (lastEndIndex < rawContent.length) {
        const remainingText = rawContent.slice(lastEndIndex).trim();
        if (remainingText) {
          finalFragments.push({
            content: remainingText,
            className: 'normal-text-block'
          });
        }
      }

      return finalFragments;
    }
  },
  methods: {
    // 切换原文/公式块视图
    toggleOriginalView() {
      this.isShowOriginal = !this.isShowOriginal;
      // 切换回公式块视图时，同步输入框的修改到父组件
      if (!this.isShowOriginal && this.originalFormulaValue !== this.value) {
        this.handleOriginalInputChange();
      }
    },

    // 原公式输入框内容变化，同步到父组件
    handleOriginalInputChange() {
      this.$emit('input', this.originalFormulaValue.trim());
    },

    // 打开函数编辑弹窗
    openFunctionEdit(fragment, index) {
      const { content } = fragment;
      // 解析原有函数内容（格式：param_name(paramContent) 或 event_name(paramContent)）
      const functionMatch = content.match(/(param|event)_(\w+)\(([^)]+)\)/);
      if (functionMatch) {
        const [, type, name, param] = functionMatch;
        this.currentEditFunction = {
          type,
          name,
          param,
          originalContent: content,
          index
        };
      } else {
        // 解析失败时，初始化默认值
        this.currentEditFunction = {
          type: 'param',
          name: '',
          param: '',
          originalContent: content,
          index
        };
      }
      // 显示弹窗
      this.isFunctionEditVisible = true;
    },

    // 确认修改函数
    confirmFunctionEdit() {
      const { type, name, param } = this.currentEditFunction;
      // 校验必填项
      if (!name.trim() || !param.trim()) {
        alert('函数名称和参数不能为空！');
        return;
      }
      // 拼接新的函数内容
      const newFunctionContent = `${type}_${name.trim()}(${param.trim()})`;
      // 获取原公式内容，替换原有函数内容
      let newFormulaValue = this.value || '';
      newFormulaValue = newFormulaValue.replace(this.currentEditFunction.originalContent, newFunctionContent);
      // 更新输入框值和父组件值
      this.originalFormulaValue = newFormulaValue;
      this.handleOriginalInputChange();
      // 关闭弹窗
      this.closeFunctionEdit();
    },

    // 关闭函数编辑弹窗（取消修改）
    closeFunctionEdit() {
      this.isFunctionEditVisible = false;
      // 重置当前编辑的函数信息
      this.currentEditFunction = {
        type: 'param',
        name: '',
        param: '',
        originalContent: '',
        index: -1
      };
    }
  }
};
</script>
<style scoped>
/* 外层包装器：相对定位，用于承载右上角切换按钮 */
.formula-display-wrapper {
  position: relative;
  width: v-bind(width);
  min-height: v-bind(minHeight);
  box-sizing: border-box;
}

/* 切换原文按钮 - 右上角定位，样式统一高端 */
.toggle-original-btn {
  position: absolute;
  top: 8px;
  right: 8px;
  padding: 4px 12px;
  border: none;
  border-radius: 6px;
  background-color: #e8f0fe;
  color: #2c3e50;
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease-in-out;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
  z-index: 10;
}

.toggle-original-btn:hover {
  background-color: #d7e3fc;
  transform: translateY(-1px);
  box-shadow: 0 2px 5px rgba(0, 0, 0, 0.06);
}

/* 公式块展示容器（保持原有优化样式） */
.formula-display-container {
  width: 100%;
  min-height: v-bind(minHeight);
  padding: 16px 20px;
  border: 1px solid #eaecef;
  border-radius: 12px;
  font-size: 14px;
  line-height: 2.8;
  white-space: pre-wrap;
  word-break: break-all;
  box-sizing: border-box;
  background-color: #fafbfc;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
  margin-top: 4px;
  /* 给右上角按钮预留空间，避免遮挡 */
}

/* 空状态提示 */
.empty-tip {
  color: #94a3b8;
  font-size: 14px;
  flex: 1;
  font-weight: 400;
}

/* 公式块通用样式 */
.formula-block {
  padding: 4px 12px;
  border-radius: 8px;
  font-weight: 500;
  white-space: nowrap;
  display: inline-flex;
  align-items: center;
  letter-spacing: 0.5px;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.05);
  transition: all 0.2s ease-in-out;
  color: #2c3e50;
  position: relative;
}

/* 基础hover效果（非函数块） */
.formula-block:not(.function-block):hover {
  transform: translateY(-1px);
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.07);
}

/* 各类公式块专属样式 */
/* 函数块 - 浅靛蓝 #e8f0fe，添加内部布局适配编辑按钮 */
.function-block {
  background-color: #e8f0fe;
  color: #2c3e50;
  border: 2px solid transparent;
  cursor: pointer;
  /* 内部布局：内容左对齐，编辑按钮右对齐 */
  display: inline-flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  padding-right: 8px;
  /* 给编辑按钮预留空间 */
}

/* 函数块内容（避免被编辑按钮挤压） */
.function-content {
  flex: 1;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* 函数块编辑小按钮 */
.function-edit-btn {
  width: 20px;
  height: 20px;
  border: none;
  border-radius: 4px;
  background-color: rgba(44, 62, 80, 0.1);
  color: #2c3e50;
  font-size: 10px;
  display: inline-flex;
  justify-content: center;
  align-items: center;
  cursor: pointer;
  transition: all 0.2s ease-in-out;
  flex-shrink: 0;
  /* 不收缩，保持固定大小 */
}

.function-edit-btn:hover {
  background-color: rgba(44, 62, 80, 0.2);
  color: #1a2533;
}

/* 函数块专属hover样式 */
.function-block:hover {
  background-color: #d7e3fc;
  border-color: #2c3e50;
  transform: scale(1.02);
  box-shadow: 0 3px 8px rgba(44, 62, 80, 0.12);
  color: #1a2533;
}

/* 逻辑运算符 - 浅苔藓绿 #eaf6f0 */
.operator-logic-block {
  background-color: #eaf6f0;
  color: #4a6f5d;
}

/* 比较运算符 - 浅琥珀棕 #fef3e6（圆形保留） */
.operator-compare-block {
  background-color: #fef3e6;
  color: #c87941;
  width: 32px;
  height: 32px;
  padding: 0;
  border-radius: 50%;
  justify-content: center;
  align-items: center;
  font-size: 13px;
}

/* 常量块 - 浅中性灰 #f5f7f9 */
.constant-block {
  background-color: #f5f7f9;
  color: #7f8c8d;
}

/* 普通文本 - 透明背景 */
.normal-text-block {
  background-color: transparent;
  color: #2c3e50;
  padding: 0 4px;
  box-shadow: none;
}

/* 空格块 - 透明占位 */
.space-block {
  background-color: transparent;
  color: transparent;
  padding: 0;
  box-shadow: none;
}

/* 原公式输入框样式（适配整体高端风格） */
.original-formula-input {
  width: 100%;
  min-height: v-bind(minHeight);
  padding: 16px 20px;
  padding-right: 80px;
  /* 给右上角切换按钮预留空间，避免遮挡输入内容 */
  border: 1px solid #eaecef;
  border-radius: 12px;
  font-size: 14px;
  line-height: 1.8;
  color: #2c3e50;
  background-color: #fafbfc;
  box-sizing: border-box;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
  resize: vertical;
  /* 允许垂直拉伸，提升易用性 */
  outline: none;
}

.original-formula-input:focus {
  border-color: #2c3e50;
  background-color: #ffffff;
  box-shadow: 0 0 0 2px rgba(44, 62, 80, 0.1);
}

/* 函数编辑弹窗样式（全屏蒙层，高端柔和） */
.function-edit-modal {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  background-color: rgba(0, 0, 0, 0.15);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 100;
  backdrop-filter: blur(2px);
  /* 毛玻璃效果，提升高级感 */
}

.modal-content {
  width: 400px;
  padding: 24px;
  border-radius: 12px;
  background-color: #ffffff;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
  box-sizing: border-box;
}

.modal-title {
  margin: 0 0 20px 0;
  font-size: 16px;
  color: #2c3e50;
  font-weight: 600;
  text-align: center;
}

.modal-form-item {
  margin-bottom: 16px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.form-label {
  font-size: 13px;
  color: #2c3e50;
  font-weight: 500;
}

.form-select,
.form-input {
  padding: 8px 12px;
  border: 1px solid #eaecef;
  border-radius: 8px;
  font-size: 14px;
  color: #2c3e50;
  outline: none;
  box-sizing: border-box;
}

.form-select:focus,
.form-input:focus {
  border-color: #2c3e50;
  box-shadow: 0 0 0 2px rgba(44, 62, 80, 0.1);
}

.modal-btn-group {
  margin-top: 20px;
  display: flex;
  justify-content: space-between;
  gap: 12px;
}

.modal-btn {
  padding: 8px 0;
  width: 48%;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease-in-out;
}

.confirm-btn {
  background-color: #e8f0fe;
  color: #2c3e50;
}

.confirm-btn:hover {
  background-color: #d7e3fc;
  box-shadow: 0 2px 5px rgba(0, 0, 0, 0.06);
}

.cancel-btn {
  background-color: #f5f7f9;
  color: #7f8c8d;
}

.cancel-btn:hover {
  background-color: #e9ecef;
  box-shadow: 0 2px 5px rgba(0, 0, 0, 0.06);
}
</style>

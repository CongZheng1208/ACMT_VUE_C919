<template>
  <div style="height: 100%; overflow-y: auto;">
    <el-row>
      <!-- 标题区域：新增折叠按钮 -->
      <el-row class="title-row">
        <div class="title-container">
          <div class="title-wrapper">
            <h4 class="g-text-subtitle section-title">
              <i class="el-icon-s-tools section-icon"></i> Building Blocks
            </h4>
            <!-- 折叠/展开按钮 -->
            <el-button icon="el-icon-arrow-down"
                       size="mini"
                       class="collapse-btn"
                       @click="toggleCollapse"
                       :style="{ transform: isCollapsed ? 'rotate(-180deg)' : 'rotate(0)' }">
            </el-button>
          </div>
        </div>
      </el-row>
      <!-- 可折叠区域：数值处理选择器 + 操作符按钮 -->
      <div v-show="!isCollapsed"
           class="collapsible-content">
        <!-- 数值处理选择器区域 -->
        <div class="operator-buttons-container">
          <!-- 比较运算符行 -->
          <el-row class="operator-row g-mb-6">
            <div class="btn-group">
              <span class="btn-group-label">Comparison Operators</span>
              <el-button v-for="operator in compareOperators"
                         :key="operator.name"
                         size="mini"
                         class="global-calc-btn operator"
                         @click="addContent(operator.value)"> {{ operator.name }} </el-button>
            </div>
          </el-row>
          <!-- 逻辑运算符行 -->
          <el-row class="operator-row g-mb-6">
            <div class="btn-group">
              <span class="btn-group-label">Logical Operators</span>
              <el-button v-for="operator in logicOperators"
                         :key="operator.name"
                         size="mini"
                         class="global-calc-btn constant"
                         @click="addContent(operator.value)"> {{ operator.name }} </el-button>
            </div>
          </el-row>
        </div>
        <el-divider class="operator-divider"></el-divider>
      </div>
      <!-- 非折叠区域：参数选择 + 规则选择（始终显示） -->
      <!-- 参数选择区域 -->
      <div class="parameter-select-group g-mb-16">
        <h4 class="g-text-subtitle operator-group-title">
          <i class="el-icon-s-data section-icon"></i> Parameter Selection
        </h4>
        <el-row class="g-mt-8 g-flex"
                :gutter="12">
          <el-col :span="8"
                  class="param-select-col">
            <label class="param-label g-text-tail-regular"> Parameter Decoding </label>
            <el-select v-model="functionSelect"
                       size="small"
                       filterable
                       placeholder="Select"
                       :loading="false"
                       class="g-w-100 param-select">
              <el-option v-for="item in functionOptions"
                         :key="item.id"
                         :value="item.value"
                         :label="item.label" />
            </el-select>
          </el-col>
          <el-col :span="14"
                  class="param-select-col">
            <label class="param-label g-text-tail-regular"> Input Parameter Name </label>
            <el-select v-model="parameterSelect"
                       size="small"
                       filterable
                       remote
                       :remote-method="parameterSearch"
                       reserve-keyword
                       placeholder="Parameter name"
                       :loading="loading"
                       class="g-w-100 param-select">
              <el-option v-for="item in parameterOptions"
                         :key="item.Guid"
                         :value="item.Name"
                         :label="item.Name" />
            </el-select>
          </el-col>
        </el-row>
        <el-row class="g-mt-8 g-flex">
          <el-button class="global-table-btn btn-type-primary"
                     size="mini"
                     icon="el-icon-folder-add"
                     @click="addFromSelect">
            <i class="el-icon-input"></i> Input Parameter </el-button>
        </el-row>
      </div>
      <el-divider class="operator-divider"></el-divider>
      <!-- 规则选择区域 -->
      <div class="event-select-group">
        <h4 class="g-text-subtitle operator-group-title">
          <i class="el-icon-s-tools section-icon"></i> Rule Selection
        </h4>
        <el-row class="g-mt-8 g-flex"
                :gutter="12">
          <el-col :span="10"
                  class="param-select-col">
            <label class="param-label g-text-tail-regular"> Rule Decoding </label>
            <el-select v-model="eventFunctionSelect"
                       size="small"
                       class="custom-dropdown g-w-100 param-select"
                       filterable>
              <el-option v-for="item in eventFunctionOptions"
                         :key="item.label"
                         :value="item.value"
                         :label="item.label" />
            </el-select>
          </el-col>
          <el-col :span="14"
                  class="param-select-col">
            <label class="param-label g-text-tail-regular"> Input Rule Name </label>
            <el-select v-model="eventNameSelect"
                       size="small"
                       filterable
                       remote
                       :remote-method="eventSearch"
                       reserve-keyword
                       placeholder="Rule name"
                       :loading="select1Loading"
                       class="g-w-100 param-select">
              <el-option v-for="item in eventOptions"
                         :key="item.Guid"
                         :value="item.Name"
                         :label="item.Name" />
            </el-select>
          </el-col>
        </el-row>
        <el-row class="btn-row g-mt-8 g-flex g-justify-start">
          <el-button class="global-table-btn btn-type-primary"
                     size="mini"
                     icon="el-icon-folder-add"
                     @click="addEventFromSelect">
            <i class="el-icon-input"></i> Input Rule </el-button>
        </el-row>
      </div>
    </el-row>
  </div>
</template>
<style scoped>
/* 原有样式保持不变 */
.calculation-module-container {
  margin-right: 20px;
  background-color: #fcfbff !important;
  padding: 16px;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(75, 95, 193, 0.05);
}

.calculation-tabs {
  --el-tabs-border-color: rgba(139, 136, 255, 0.08) !important;
  --el-tabs-header-text-color: #6b7edf !important;
  --el-tabs-active-color: #6b7edf !important;
}

.calculation-content {
  padding: 16px;
  background-color: #fcfbff !important;
  border-radius: 8px;
}

.title-row {
  margin-bottom: 16px;
}

.title-container {
  width: 100%;
}

.title-wrapper {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.section-title {
  margin: 0;
  padding-bottom: 8px;
  border-bottom: 1px solid rgba(139, 136, 255, 0.08);
  color: #333;
  flex: 1;
}

.collapse-btn {
  border: none !important;
  background: transparent !important;
  color: #6b7edf !important;
  cursor: pointer;
  transition: transform 0.3s ease;
  padding: 4px !important;
  margin-left: 8px;
}

.collapse-btn:hover {
  color: #4859b8 !important;
}

.section-icon {
  margin-right: 8px;
  font-size: 14px;
  color: #6b7edf;
  vertical-align: middle;
}

.collapsible-content {
  transition: all 0.3s ease;
}

.number-handler-row {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

.number-select {
  flex: 1;
  min-width: 120px;
  max-width: 150px;
  border-radius: 4px;
}

.operator-buttons-container {
  margin-bottom: 20px;
  padding: 16px;
  background-color: rgba(252, 251, 255, 0.8);
  border-radius: 8px;
  border: 1px solid rgba(139, 136, 255, 0.08);
}

.operator-row {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 12px !important;
}

.btn-group,
.function-btn-group {
  width: 100%;
}

.function-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.inline-switch {
  flex-shrink: 0;
  --el-switch-on-color: #6b7edf;
  --el-switch-off-color: #c0b7ff;
}

.btn-group-label {
  display: block;
  margin-bottom: 8px;
  font-size: 12px;
  font-weight: 500;
  color: #6b7edf;
  padding-left: 4px;
}

.function-btn-group {
  padding-bottom: 8px;
  border-bottom: 1px solid rgba(139, 136, 255, 0.08);
  margin-bottom: 8px;
}

:deep(.btn-group .el-button),
:deep(.function-btn-group .el-button) {
  margin: 4px !important;
}

:deep(.global-calc-btn) {
  min-width: 60px;
  height: 32px;
  white-space: nowrap;
}

:deep(.global-calc-btn) {
  border-radius: 6px !important;
  margin: 5px !important;
  padding: 0 16px !important;
  font-size: 12px !important;
  font-weight: 500 !important;
  border: 1px solid transparent !important;
  transition: all 0.3s cubic-bezier(0.2, 0.8, 0.2, 1) 0.3s !important;
  cursor: pointer;
  box-sizing: border-box !important;
  display: inline-flex !important;
  align-items: center !important;
  justify-content: center !important;
  flex: 1;
  min-width: 60px;
  white-space: nowrap;
}

:deep(.global-calc-btn.operator) {
  color: #ffffff !important;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.1) !important;
  background: linear-gradient(135deg, #4859b8, #5a6ed8) !important;
  border-color: rgba(90, 110, 216, 0.5) !important;
  box-shadow: 0 2px 8px rgba(72, 89, 184, 0.2),
    0 1px 4px rgba(72, 89, 184, 0.1) !important;
}

:deep(.global-calc-btn.operator:hover),
:deep(.global-calc-btn.operator:focus) {
  background: linear-gradient(135deg, #5263c2, #667be0) !important;
  border-color: rgba(90, 110, 216, 0.7) !important;
  box-shadow: 0 3px 10px rgba(72, 89, 184, 0.3),
    0 2px 6px rgba(72, 89, 184, 0.2) !important;
  transform: translateY(-1px);
}

:deep(.global-calc-btn.constant) {
  color: #4a4e69 !important;
  background: linear-gradient(135deg, #fcfbff, #f5f3ff) !important;
  border-color: rgba(192, 183, 255, 0.6) !important;
  box-shadow: 0 2px 6px rgba(139, 136, 255, 0.08),
    0 1px 3px rgba(139, 136, 255, 0.05) !important;
}

:deep(.global-calc-btn.constant:hover),
:deep(.global-calc-btn.constant:focus) {
  background: linear-gradient(135deg, #faf8ff, #fcfbff) !important;
  border-color: rgba(167, 156, 255, 0.7) !important;
  box-shadow: 0 3px 8px rgba(139, 136, 255, 0.12),
    0 2px 4px rgba(139, 136, 255, 0.08) !important;
  transform: translateY(-1px);
}

:deep(.global-calc-btn.function) {
  color: #ffffff !important;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.1) !important;
  background: linear-gradient(135deg, #9a2e48, #b03a58) !important;
  border-color: rgba(176, 58, 88, 0.5) !important;
  box-shadow: 0 2px 8px rgba(154, 46, 72, 0.2),
    0 1px 4px rgba(154, 46, 72, 0.1) !important;
}

:deep(.global-calc-btn.function:hover),
:deep(.global-calc-btn.function:focus) {
  background: linear-gradient(135deg, #a83552, #bc4262) !important;
  border-color: rgba(176, 58, 88, 0.7) !important;
  box-shadow: 0 3px 10px rgba(154, 46, 72, 0.3),
    0 2px 6px rgba(154, 46, 72, 0.2) !important;
  transform: translateY(-1px);
}

:deep(.global-calc-btn.function1) {
  color: #ffffff !important;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.1) !important;
  background: linear-gradient(135deg, #2d9596, #3bb7b9) !important;
  border-color: rgba(59, 183, 185, 0.5) !important;
  box-shadow: 0 2px 8px rgba(45, 149, 150, 0.2),
    0 1px 4px rgba(45, 149, 150, 0.1) !important;
}

:deep(.global-calc-btn.function1:hover),
:deep(.global-calc-btn.function1:focus) {
  background: linear-gradient(135deg, #35a5a6, #42c4c6) !important;
  border-color: rgba(59, 183, 185, 0.7) !important;
  box-shadow: 0 3px 10px rgba(45, 149, 150, 0.3),
    0 2px 6px rgba(45, 149, 150, 0.2) !important;
  transform: translateY(-1px);
}

:deep(.global-calc-btn.el-button--mini) {
  height: 28px !important;
  padding: 0 8px !important;
  font-size: 11px !important;
}

.operator-divider {
  margin: 20px 0;
  background-color: rgba(139, 136, 255, 0.08);
}

.param-select-row {
  display: flex;
  gap: 16px;
  flex-wrap: wrap;
}

.param-select-col {
  min-width: 200px;
}

.param-title {
  margin: 0 0 8px 0;
  font-weight: 500;
  color: #333;
}

.param-select {
  width: 100% !important;
  border-radius: 4px;
}

.btn-row {
  margin-bottom: 16px;
}

.custom-dropdown :deep(.el-select-dropdown) {
  max-height: 200px;
}

.g-mb-6 {
  margin-bottom: 6px !important;
}

.g-mb-16 {
  margin-bottom: 16px !important;
}

.g-mt-8 {
  margin-top: 8px !important;
}

.g-mt-16 {
  margin-top: 16px !important;
}

.g-flex {
  display: flex !important;
}

.g-justify-start {
  justify-content: flex-start !important;
}

.g-w-100 {
  width: 100% !important;
}

.g-text-subtitle {
  font-size: 15px;
  font-weight: 500;
  color: #303133;
}

@media (max-width: 768px) {
  .number-select {
    max-width: 100%;
    min-width: 100px;
  }

  :deep(.global-calc-btn) {
    min-width: 45px;
    padding: 0 4px;
    font-size: 11px;
  }

  .operator-buttons-container {
    padding: 12px;
  }

  .function-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }

  .title-wrapper {
    flex-direction: row;
    align-items: center;
  }
}
</style>
<script>
import { getParameter } from '@/api/parameterDistinctInfo.js'
import { getRules } from '@/api/rule.js'

export default {
  data() {
    return {
      // 新增：折叠状态控制（默认展开）
      isCollapsed: false,

      // 函数按钮（酒红色样式）
      functionOperators: [
        { name: 'asin', value: 'asin_', needUnit: true },
        { name: 'acos', value: 'acos_', needUnit: true },
        { name: 'atan', value: 'atan_', needUnit: true },
        { name: 'ln', value: 'ln', needUnit: false },
        { name: 'sqrt', value: 'sqrt', needUnit: false },
        { name: 'sin', value: 'sin_', needUnit: true },
        { name: 'cos', value: 'cos_', needUnit: true },
        { name: 'tan', value: 'tan_', needUnit: true }
      ],

      // 逻辑运算符（常量样式）
      logicOperators: [
        { name: ' MEM ', value: ' MEM ' },
        { name: ' Timer1 ', value: ' Timer1 ' },
        { name: ' Timer2 ', value: ' Timer2 ' },
        { name: ' True ', value: ' True ' },
        { name: ' False ', value: ' False ' },
        { name: ' (', value: ' (' },
        { name: ') ', value: ') ' },
        { name: '.', value: '.' },
        { name: '\'', value: '\'' }
      ],

      // 比较运算符（常量样式）
      compareOperators: [
        { name: ' < ', value: ' < ' },
        { name: ' <= ', value: ' <=' },
        { name: ' > ', value: ' > ' },
        { name: ' >= ', value: ' >= ' },
        { name: ' != ', value: ' != ' },
        { name: ' == ', value: ' == ' },
        { name: ' AND ', value: ' AND ' },
        { name: ' OR ', value: ' OR ' },
        { name: ' XOR ', value: ' XOR ' }
      ],

      // 算术运算符 + 常量符号 合并
      arithmeticOperators: [
        { name: '+', value: ' + ', type: 'operator' },
        { name: '-', value: ' - ', type: 'operator' },
        { name: '×', value: ' * ', type: 'operator' },
        { name: 'concat', value: ' || ', type: 'operator' },
        { name: '^', value: ' ^ ', type: 'operator' },
        { name: 'mod', value: '%', type: 'operator' },
      ],

      isActive: true,
      parameterSelect: '',

      optionsCeil: [
        { value: 'ceil_0()', label: '1' },
        { value: 'ceil_1()', label: '0.1' },
        { value: 'ceil_2()', label: '0.01' },
        { value: 'ceil_3()', label: '0.001' }
      ],
      valueCeil: '',

      optionsRound: [
        { value: 'round_0()', label: '1' },
        { value: 'round_1()', label: '0.1' },
        { value: 'round_2()', label: '0.01' },
        { value: 'round_3()', label: '0.001' }
      ],
      valueRound: '',

      optionsFloor: [
        { value: 'floor_0()', label: '1' },
        { value: 'floor_1()', label: '0.1' },
        { value: 'floor_2()', label: '0.01' },
        { value: 'floor_3()', label: '0.001' }
      ],
      valueFloor: '',
      functionSelect: '',

      options: [],
      parameterOptions: [],
      functionOptions: [
        { label: 'Scaled Value', value: 'param_value_scaled' },
        { label: 'Is_Valid ?', value: 'param_is_valid' },
        { label: 'Is_Updated ?', value: 'param_is_updated' },
        { label: 'Is_Acquired', value: 'param_is_acquired' },
        { label: 'Is_Derived', value: 'param_is_derived' },
        { label: 'Unscaled Value', value: 'param_value_unscaled' },
        { label: 'Unmasked Validity', value: 'param_validity_unmasked' },
        { label: 'Raw Value & Validity', value: 'param_raw' }
      ],
      eventFunctionOptions: [
        { label: 'Current State', value: 'event_current_state' },
        { label: 'Current State Elapsed Time', value: 'event_current_state_elapsed_time' },
        { label: 'Current State Triggered Time', value: 'event_current_state_time' },
        { label: 'Previous State', value: 'event_previous_state' },
        { label: 'Previous State Elapsed Time', value: 'event_previous_state_elapsed_time' },
        { label: 'Previous State Triggered Time', value: 'event_previous_state_time' }
      ],
      eventFunctionSelect: '',
      eventNameSelect: '',
      eventOptions: [],
      select1Loading: false,
      select2Loading: false,

      list: [],
      loading: false,
      parameterTotalSelect: [],
      selectedGuid: null,
      selectedName: null
    }
  },
  computed: {
    selectedValue() {
      return this.isActive ? 'rad' : 'deg';
    },
    // 从rule模块获取当前编辑状态
    calculationState() {
      return {
        blur: this.$store.state.rules.calculationBlur,
        index: this.$store.state.rules.calculationIndex,
        type: this.$store.state.rules.calculationType
      };
    }
  },
  watch: {
    // 监听calculationState变化，保持选中状态
    calculationState: {
      handler(newVal) {
        if (newVal.blur) {
          this.$nextTick(() => {
            const textarea = document.getElementById(newVal.blur.id) || newVal.blur;
            if (textarea) {
              // 恢复光标位置
              textarea.selectionStart = newVal.blur.selectionStart || 0;
              textarea.selectionEnd = newVal.blur.selectionEnd || 0;
            }
          });
        }
      },
      deep: true
    }
  },
  created() {
    const storedProjectId = sessionStorage.getItem('project_id');
    if (storedProjectId) {
      this.$store.dispatch('user/setProject', storedProjectId);
    }
  },
  mounted() {
    // 初始化参数列表
    if (this.$store.state.rules.ruleRelations && this.$store.state.rules.ruleRelations.param_relations) {
      this.list = this.$store.state.rules.ruleRelations.param_relations.map(item => {
        return { value: `${item.parameter_name}`, label: `${item.parameter_name}` }
      });
    }
  },
  methods: {
    // 折叠/展开切换
    toggleCollapse() {
      this.isCollapsed = !this.isCollapsed;
    },

    handleSelectChange(value) {
      this.insertContent(value);
    },

    // 参数搜索
    parameterSearch(query) {
      if (query !== '') {
        this.loading = true;
        getParameter({
          parameter_name: query,
          project_id: this.$store.getters.project_id
        }).then((res) => {
          this.loading = false;
          this.parameterOptions = res.data.map((each) => ({
            Name: each.parameter_name,
            Guid: each.global_guid || each.guid
          }));
        }).catch(() => {
          this.loading = false;
          this.parameterOptions = [];
        });
      } else {
        this.parameterOptions = [];
      }
    },

    insertContent(content) {
      const { blur } = this.calculationState;

      if (!blur) {
        this.$message.warning('请先点击要插入内容的输入框，再选择Blocks内容');
        return;
      }

      // 确保content是字符串，清理多余引号
      const cleanContent = String(content).replace(/^['"]|['"]$/g, '');

      // 增强：传递完整的光标位置信息，而不仅仅是内容
      this.$bus.$emit('conditional', {
        content: cleanContent,
        cursor: {
          start: blur.selectionStart || 0,
          end: blur.selectionEnd || 0,
          id: blur.id,
          value: blur.value || ''
        }
      });
    },

    // 运算符插入
    addContent(data) {
      this.insertContent(data);
    },

    // 参数插入
    addFromSelect() {
      if (this.parameterSelect && this.functionSelect) {
        const str = `${this.functionSelect}(${this.parameterSelect})`;
        this.insertContent(str);
      } else {
        this.$message.warning('请先选择参数名称和参数解码方式');
      }
    },

    // 规则插入
    addEventFromSelect() {
      if (this.eventNameSelect && this.eventFunctionSelect) {
        const str = `${this.eventFunctionSelect}(${this.eventNameSelect})`;
        this.insertContent(str);
      } else {
        this.$message.warning('请先选择规则名称和规则解码方式');
      }
    },

    // 规则搜索
    eventSearch(query) {
      if (query !== '') {
        this.select1Loading = true;
        getRules({
          name: query,
          project_id: this.$store.getters.project_id
        }).then((res) => {
          this.select1Loading = false;
          const ruleData = res.code === 2000 ? res.data : res;
          this.eventOptions = ruleData.map((each) => ({
            Name: each.name,
            Guid: each.guid
          }));
        }).catch(() => {
          this.select1Loading = false;
          this.eventOptions = [];
        });
      } else {
        this.eventOptions = [];
      }
    }
  }
}
</script>

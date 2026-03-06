<template>
  <div class="global-subcard">
    <!-- 全局卡片头部：保留原有结构，贴合全局样式 -->
    <div class="global-card-header">
      <div class="card-header-left">
        <i class="el-icon-s-grid card-icon"></i>
        <h2 class="card-title">PROPERTY</h2>
      </div>
    </div>
    <!-- 全局卡片内容区域：优化表单容器布局 -->
    <div class="global-card-body">
      <!-- 表单外层包裹：增加内边距和圆角，提升精致感 -->
      <div class="property-form-container">
        <el-form ref="ruleForm"
                 :model="parameterForm"
                 size="mini"
                 label-position="top"
                 label-width="100%"
                 :rules="formRules"
                 class="property-el-form"> <!-- 两列布局容器：使用flex实现，自动换行 -->
          <div class="property-form-two-col">
            <!-- 第一列表单项 -->
            <el-form-item label="Parameter Name"
                          prop="parameter_name"
                          class="property-form-item"
                          label-class-name="property-form-label">
              <!-- 增加icon + 标签文本容器 -->
              <div class="property-form-item-content">
                <i class="el-icon-user-solid property-form-icon"></i>
                <el-input v-model="parameterForm.parameter_name"
                          class="property-input"
                          placeholder="Enter parameter name" />
              </div>
            </el-form-item>
            <el-form-item label="Calculation Rate"
                          prop="calculation_rate"
                          class="property-form-item"
                          label-class-name="property-form-label">
              <div class="property-form-item-content">
                <i class="el-icon-timer property-form-icon"></i>
                <el-select v-model="parameterForm.calculation_rate"
                           class="property-select"
                           placeholder="Select calculation rate">
                  <el-option v-for="item in optionsRate.slice(1, 5)"
                             :key="item.value"
                             :label="item.label"
                             :value="item.value" />
                </el-select>
                <span class="rule-unit-text">Hz</span>
              </div>
            </el-form-item>
            <el-form-item label="Calculation Frame Offset"
                          prop="calculation_frame_offset"
                          class="property-form-item"
                          label-class-name="property-form-label">
              <div class="property-form-item-content">
                <i class="el-icon-position property-form-icon"></i>
                <el-input-number v-model="parameterForm.calculation_frame_offset"
                                 controls-position="right"
                                 class="property-input-number" />
              </div>
            </el-form-item>
            <el-form-item label="Record Rate"
                          prop="record_rate"
                          class="property-form-item"
                          label-class-name="property-form-label">
              <div class="property-form-item-content">
                <i class="el-icon-data-line property-form-icon"></i>
                <el-select v-model="parameterForm.record_rate"
                           class="property-select"
                           placeholder="Select record rate">
                  <el-option v-for="item in optionsRate.slice(0, 5)"
                             :key="item.value"
                             :label="item.label"
                             :value="item.value" />
                </el-select>
                <span class="rule-unit-text">Hz</span>
              </div>
            </el-form-item>
            <el-form-item label="Recording Data Group"
                          prop="recording_data_group"
                          class="property-form-item"
                          label-class-name="property-form-label">
              <div class="property-form-item-content">
                <i class="el-icon-folder-opened property-form-icon"></i>
                <el-select v-model="parameterForm.recording_data_group"
                           class="property-select-long"
                           placeholder="Select recording data group">
                  <el-option v-for="item in optionsRate.slice(6, 8)"
                             :key="item.value"
                             :label="item.label"
                             :value="item.label" />
                </el-select>
              </div>
            </el-form-item>
            <el-form-item label="Parameter Encoding"
                          prop="encoding"
                          class="property-form-item"
                          label-class-name="property-form-label">
              <div class="property-form-item-content">
                <i class="el-icon-lock property-form-icon"></i>
                <el-select v-model="parameterForm.encoding"
                           @change="pageShowChange()"
                           class="property-select-long"
                           placeholder="Select parameter encoding">
                  <el-option v-for="item in optionsRate1"
                             :key="item.value"
                             :label="item.label"
                             :value="item.label" />
                </el-select>
              </div>
            </el-form-item>
            <!-- 条件显示表单项（Min/Max） -->
            <el-form-item v-if="showType != 'NU'"
                          label="Minimum Value"
                          prop="min"
                          class="property-form-item"
                          label-class-name="property-form-label">
              <div class="property-form-item-content">
                <i class="el-icon-minus property-form-icon"></i>
                <el-input-number v-model="parameterForm.min"
                                 @change="handleDisplayChange"
                                 class="property-input property-input-number" />
              </div>
            </el-form-item>
            <el-form-item v-if="showType != 'NU'"
                          label="Maximum Value"
                          prop="max"
                          class="property-form-item"
                          label-class-name="property-form-label">
              <div class="property-form-item-content">
                <i class="el-icon-plus property-form-icon"></i>
                <el-input-number v-model="parameterForm.max"
                                 @change="handleDisplayChange"
                                 class="property-input property-input-number" />
              </div>
            </el-form-item>
            <!-- 嵌套条件表单项（displayValues相关）- 跨两列展示 -->
            <el-form-item label="Number of Bits"
                          prop="number_of_bits"
                          class="property-form-item"
                          label-class-name="property-form-label">
              <div class="property-form-item-content">
                <i class="el-icon-s-data property-form-icon"></i>
                <el-input-number v-model="parameterForm.number_of_bits"
                                 controls-position="right"
                                 class="property-input-number" />
              </div>
            </el-form-item>
            <el-form-item label="Units"
                          prop="Units"
                          class="property-form-item"
                          label-class-name="property-form-label">
              <div class="property-form-item-content">
                <i class="el-icon-tickets property-form-icon"></i>
                <el-input v-model="parameterForm.units"
                          class="property-input"
                          placeholder="Enter unit (e.g. m/s, °C)" />
              </div>
            </el-form-item>
            <el-form-item label="Steady State Filter"
                          prop="steady_state_filter"
                          class="property-form-item"
                          label-class-name="property-form-label">
              <div class="property-form-item-content">
                <i class="el-icon-open property-form-icon"></i>
                <el-checkbox v-model="parameterForm.steady_state_filter"
                             class="property-checkbox" />
              </div>
            </el-form-item>
            <el-form-item label="Value Scaling"
                          prop="value_scaling"
                          class="property-form-item"
                          label-class-name="property-form-label">
              <div class="property-form-item-content">
                <i class="el-icon-open property-form-icon"></i>
                <el-checkbox v-model="parameterForm.value_scaling"
                             class="property-checkbox" />
              </div>
            </el-form-item>
            <div v-if="showType == 'DDDNU'"
                 class="property-form-item property-form-col-span">
              <el-form-item label="Display Value Translation"
                            prop="display_values"
                            label-class-name="property-form-label">
                <div class="property-form-item-content">
                  <i class="el-icon-open property-form-icon"></i>
                  <el-checkbox v-model="parameterForm.display_values"
                               class="property-checkbox"> Translate parameter values for display </el-checkbox>
                </div>
              </el-form-item>
              <div v-if="parameterForm.display_values == true"
                   class="property-nested-inner">
                <div class="property-form-two-col">
                  <el-form-item label="Translate Before"
                                prop="translate_before"
                                class="property-form-item"
                                label-class-name="property-form-label">
                    <div class="property-form-item-content">
                      <i class="el-icon-arrow-left property-form-icon"></i>
                      <el-select v-model="parameterForm.translate_before"
                                 @change="translateShow"
                                 class="property-select"
                                 placeholder="Select original value">
                        <el-option v-for="item in optionsDisplay"
                                   :key="item.value"
                                   :label="item.label"
                                   :value="item.value" />
                      </el-select>
                    </div>
                  </el-form-item>
                  <el-form-item label="Translate After"
                                prop="translate_after"
                                class="property-form-item"
                                label-class-name="property-form-label">
                    <div class="property-form-item-content">
                      <i class="el-icon-arrow-right property-form-icon"></i>
                      <div class="property-input-button-group">
                        <el-input v-model="parameterForm.translate_after"
                                  class="property-input"
                                  placeholder="Enter translated value" />
                        <el-button @click="translateAfterChange"
                                   class="global-btn-add el-button--mini">change</el-button>
                      </div>
                    </div>
                  </el-form-item>
                </div>
              </div>
            </div>
          </div>
        </el-form>
      </div>
    </div>
  </div>
</template>
<script>
import { optionsArray } from './property.js'
import { checkSpecialChars } from '@/utils/validator.js'
import { getDerivedParameter, getDerivedParameterRelatedModels } from '@/api/parameterDerivedInfo.js';

export default {
  props: {
    content: {
      type: Object,
      default: () => ({}) // 工厂函数返回默认空对象，避免引用类型污染
    }
  },
  data() {
    const checkSpecialCharsRule = (rule, value, callback) => {
      const errorMessage = checkSpecialChars(value);
      if (errorMessage) {
        callback(new Error(errorMessage));
      } else {
        callback();
      }
    }

    return {
      parameterForm: {
        parameter_name: '',
        calculation_rate: '',
        calculation_frame_offset: '',
        record_rate: '',
        recording_data_group: '',
        encoding: '',
        min: '',
        max: '',
        display_values: '',
        number_of_bits: '',
        units: '',
        steady_state_filter: '',
        value_scaling: '',
        translate_before: '',
        translate_after: ''
      },
      showType: 'DDDNU',
      optionsRate: [
        { value: 'Do Not Record', label: 'Do Not Record' },
        { value: '1', label: '1' },
        { value: '2', label: '2' },
        { value: '4', label: '4' },
        { value: '8', label: '8' },
        { value: '16', label: '16' },
        { value: 'Default_File_Recorded', label: 'Default_File_Recorded' },
        { value: 'Non_Recorded_Internal_Parameters', label: 'Non_Recorded_Internal_Parameters' }
      ],
      formRules: {
        calculation_rate: [{ required: true, message: 'Calculation Rate cannot be empty', trigger: 'change' }],
        calculation_frame_offset: [{ required: true, message: 'Calculation Frame Offset cannot be empty', trigger: 'blur' }],
        record_rate: [{ required: true, message: 'Record Rate cannot be empty', trigger: 'change' }],
        recording_data_group: [{ required: true, message: 'Recording Data Group cannot be empty', trigger: 'change' }],
        encoding: [{ required: true, message: 'Parameter Encoding cannot be empty', trigger: 'change' }],
        min: [
          { required: true, message: 'Minimum Value cannot be empty', trigger: 'blur' },
          {
            validator: (rule, value, callback) => {
              if (value && isNaN(Number(value))) {
                callback(new Error('Please enter a valid number'));
              } else {
                callback();
              }
            }, trigger: 'blur'
          }
        ],
        max: [
          { required: true, message: 'Maximum Value cannot be empty', trigger: 'blur' },
          {
            validator: (rule, value, callback) => {
              if (value && isNaN(Number(value))) {
                callback(new Error('Please enter a valid number'));
              } else {
                callback();
              }
            }, trigger: 'blur'
          }
        ],
        number_of_bits: [
          { required: true, message: 'Number of Bits cannot be empty', trigger: 'blur' },
          { type: 'number', message: 'Please enter a valid number', trigger: 'blur' }
        ],
        units: [{ required: true, message: 'Units cannot be empty', trigger: 'blur' }],
      },
      optionsRate1: optionsArray,
      optionsDisplay: [
        { value: 0, label: '0', displayValue: '' }
      ]
    }
  },

  async created() {
    const rowId = this.$route.query.id;
    console.log("rowDataString in property:", rowId)

    if (rowId == "-1") {
      this.parameterForm = {
        parameter_name: 'Derived Parameter 1',
        calculation_rate: '1',
        calculation_frame_offset: 0,
        record_rate: 1,
        recording_data_group: 'Default_File_Recorded',
        encoding: '',
        min: '',
        max: '',
        display_values: false,
        number_of_bits: '',
        units: '',
        steady_state_filter: false,
        value_scaling: false,
        translate_before: '',
        translate_after: ''
      }
      console.log("this.parameterForm!!>>>>>>", this.parameterForm)
    } else {
      try {
        // 增加异常捕获，提升代码健壮性
        const result = await getDerivedParameter({
          project_id: this.$store.getters.project_id,
          id: this.$route.query.id
        })

        const resultRelatedModels = await getDerivedParameterRelatedModels(this.$route.query.id)

        this.parameterForm = {
          parameter_name: result.data[0]['parameter_name'],
          calculation_rate: result.data[0]['calculation_rate'],
          calculation_frame_offset: result.data[0]['calculation_frame_offset'],
          record_rate: result.data[0]['record_rate'] || 1,
          recording_data_group: result.data[0]['recording_data_group'] || 'Default_File_Recorded',
          encoding: result.data[0]['encoding'],
          min: result.data[0]['min'],
          max: result.data[0]['max'],
          display_values: (result.data[0]['display_values'] === 'true'),
          number_of_bits: result.data[0]['number_of_bits'],
          units: result.data[0]['units'],
          steady_state_filter: (result.data[0]['steady_state_filter'] === 'true'),
          value_scaling: (result.data[0]['value_scaling'] === 'true'),
          translate_before: result.data[0]['translate_before'],
          translate_after: result.data[0]['translate_after'],
          related_tasks: resultRelatedModels.data['related_tasks'],
          related_acars: resultRelatedModels.data['related_acars']
        };
      } catch (error) {
        console.error("获取Property数据失败：", error)
      }
    }
  },

  watch: {
    parameterForm: {
      handler(newValue) {
        this.$store.dispatch('derivedParameters/updateParameterForm', newValue);
      },
      deep: true,
      immediate: true
    },
  },

  methods: {
    pageShowChange() {
      for (const each of this.optionsRate1) {
        if (this.parameterForm.encoding === each['value']) {
          console.log(each['type'])
          this.showType = each['type']
          return
        }
      }
    },

    handleDisplayChange() {
      this.optionsDisplay = []
      this.parameterForm.translate_before = ''

      if (
        this.parameterForm.max >= this.parameterForm.min &&
        this.parameterForm.display_values === true
      ) {
        // 优化循环逻辑，避免冗余JSON操作
        for (let i = Number(this.parameterForm.min); i <= Number(this.parameterForm.max); i++) {
          this.optionsDisplay.push({
            value: i,
            label: String(i),
            displayValue: ''
          })
        }
      }
    },

    translateShow(value) {
      this.parameterForm.translate_after = ''
      const targetOption = this.optionsDisplay.find(each => each.value === value)
      if (targetOption) {
        this.parameterForm.translate_after = targetOption.displayValue
      }
    },

    translateAfterChange() {
      const targetOption = this.optionsDisplay.find(each => each.value === this.parameterForm.translate_before)
      if (targetOption) {
        targetOption.displayValue = this.parameterForm.translate_after
      }
      console.log(this.optionsDisplay)
    }
  }
}
</script>
<style scoped>
/* 全局样式复用 + 表单专属样式优化 */
.property-form-container {
  width: 100%;
  height: 100%;
  padding: 16px 100px;
  border-radius: 8px;
  background-color: rgba(255, 255, 255, 0.5);
}

/* 表单整体样式 */
.property-el-form {
  width: 100%;
}

/* 核心：两列布局容器 */
.property-form-two-col {
  display: flex;
  flex-wrap: wrap;
  gap: 24px 32px;
  /* 上下间距24px（增大需求），左右间距32px，贴合精致感 */
  justify-content: flex-start;
}

/* 表单项样式：两列平分，增大上下间距 */
.property-form-item {
  margin-bottom: 0 !important;
  /* 取消默认间距，使用flex gap控制 */
  width: calc(50% - 16px);
  /* 平分宽度，减去左右gap的一半 */
  transition: all 0.3s ease;
}

/* 跨两列表单项（嵌套内容专用） */
.property-form-col-span {
  width: 100% !important;
  margin-bottom: 8px !important;
}

/* label样式优化：居上+加粗+主题色 */
.property-form-label {
  font-size: 14px !important;
  font-weight: 600 !important;
  color: #4B5FC1 !important;
  /* 全局主色，提升辨识度 */
  margin-bottom: 8px !important;
  /* label与输入框间距 */
  display: flex;
  align-items: center;
  gap: 4px;
}

/* 表单项内容容器（icon + 输入组件） */
.property-form-item-content {
  display: flex;
  align-items: center;
  gap: 12px;
  /* icon与输入组件间距 */
  width: 100%;
}

/* 表单icon样式：统一大小+主题色 */
.property-form-icon {
  font-size: 16px;
  color: #4B5FC1;
  /* 全局主色，贴合主题 */
  width: 20px;
  text-align: center;
  /* 保证icon对齐整齐 */
  text-shadow: 0 1px 2px rgba(75, 95, 193, 0.1);
}

/* 输入框/选择框统一样式 */
.property-input {
  width: 70% !important;
  /* 适应两列布局，占满表单项宽度 */
  max-width: 380px;
  /* 限制最大宽度，避免大屏下过长 */
  border-radius: 6px !important;
  /* 全局统一圆角 */
  border-color: rgba(75, 95, 193, 0.2) !important;
  /* 贴合蓝紫主题边框 */
  transition: all 0.3s ease;
}

.property-select {
  width: 30% !important;
  /* 适应两列布局，占满表单项宽度 */
  max-width: 380px;
  /* 限制最大宽度，避免大屏下过长 */
  border-radius: 6px !important;
  /* 全局统一圆角 */
  border-color: rgba(75, 95, 193, 0.2) !important;
  /* 贴合蓝紫主题边框 */
  transition: all 0.3s ease;
}

.property-select-long {
  width: 80% !important;
  /* 适应两列布局，占满表单项宽度 */
  max-width: 380px;
  /* 限制最大宽度，避免大屏下过长 */
  border-radius: 6px !important;
  /* 全局统一圆角 */
  border-color: rgba(75, 95, 193, 0.2) !important;
  /* 贴合蓝紫主题边框 */
  transition: all 0.3s ease;
}

/* 单位文本样式优化（贴合全局样式，替代内联style） */
.rule-unit-text {
  font-weight: 500;
  color: #606266;
  /* 替代浅灰色，提升可读性 */
  font-size: 13px;
  white-space: nowrap;
}

/* 数字输入框样式 */
.property-input-number {
  border-radius: 6px !important;
  border-color: rgba(75, 95, 193, 0.2) !important;
  transition: all 0.3s ease;
  width: 30% !important;
  max-width: 380px;
}

/* 复选框样式优化 */
.property-checkbox {
  font-size: 13px !important;
  color: var(--color-text-regular) !important;
  transition: all 0.3s ease;
  width: 100%;
}

/* 嵌套容器样式（提升层次感） */
.property-nested-container {
  margin-top: 8px;
  padding: 16px;
  border: 1px solid rgba(75, 95, 193, 0.2);
  border-radius: 8px;
  background-color: rgba(75, 95, 193, 0.02);
}

.property-nested-inner {
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px dashed rgba(75, 95, 193, 0.3);
}

/* 输入框+按钮组布局 */
.property-input-button-group {
  display: flex;
  align-items: center;
  gap: 12px;
  /* 全局间距风格，避免按钮紧贴输入框 */
  width: 100%;
  max-width: 380px;
}

/* 空提示文本样式（贴合全局文字样式） */
.empty-tip {
  color: var(--color-text-regular);
  font-size: 13px;
  font-weight: 400;
  margin-left: 4px;
}

/* 聚焦状态样式（贴合蓝紫主题，提升交互反馈） */
::v-deep .property-input:focus-within .el-input__inner,
::v-deep .property-select:focus-within .el-input__inner,
::v-deep .property-input-number:focus-within .el-input__inner {
  border-color: #4B5FC1 !important;
  /* 全局主色 */
  box-shadow: 0 0 0 2px rgba(75, 95, 193, 0.1) !important;
  /* 柔和聚焦阴影 */
  outline: none;
}

/* 下拉框选项悬浮样式 */
::v-deep .el-select-dropdown__item:hover {
  background-color: rgba(75, 95, 193, 0.05) !important;
  color: #4B5FC1 !important;
}

/* 复选框激活样式 */
::v-deep .property-checkbox .el-checkbox__input.is-checked .el-checkbox__inner {
  background-color: #4B5FC1 !important;
  border-color: #4B5FC1 !important;
}

/* 表单校验错误样式优化（贴合蓝紫主题，替代默认红色） */
::v-deep .el-form-item__error {
  color: #c44444 !important;
  /* 保留错误提示色，保证辨识度 */
  font-size: 12px;
  margin-top: 4px;
  margin-left: 32px;
  /* 对齐输入组件（避开icon宽度） */
}

::v-deep .el-form-item.is-error .el-input__inner,
::v-deep .el-form-item.is-error .el-input-number__inner {
  border-color: #c44444 !important;
  box-shadow: 0 0 0 2px rgba(196, 68, 68, 0.1) !important;
}

/* 响应式适配：小屏下改为单列布局 */
@media (max-width: 768px) {
  .property-form-item {
    width: 100% !important;
  }

  .property-form-two-col {
    gap: 24px 0;
  }
}
</style>

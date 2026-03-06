<template>
  <div class="global-subcard">
    <!-- 全局卡片头部：保留原有结构，贴合全局样式 -->
    <div class="global-card-header">
      <div class="card-header-left">
        <i class="el-icon-s-grid card-icon"></i>
        <h2 class="card-title">PROPERTY</h2> <!-- 优化标题，更贴合页面功能 -->
      </div>
    </div>
    <!-- 全局卡片内容区域：优化表单容器布局 -->
    <div class="global-card-body">
      <!-- 表单外层包裹：增加内边距和圆角，提升精致感 -->
      <div class="rule-form-container">
        <el-form ref="ruleForm"
                 :model="ruleForm"
                 size="mini"
                 label-position="top"
                 label-width="100%"
                 :rules="rules"
                 class="rule-el-form">
          <!-- 核心：两列布局容器 -->
          <div class="rule-form-two-col">
            <!-- 第一列表单项 -->
            <el-form-item label="Rule Name"
                          prop="name"
                          class="rule-form-item"
                          label-class-name="rule-form-label">
              <div class="rule-form-item-content">
                <i class="el-icon-document property-form-icon"></i>
                <el-input v-model="ruleForm.name"
                          class="rule-input"
                          placeholder="Enter rule name" />
              </div>
            </el-form-item>
            <el-form-item label="Event Transmission Group"
                          prop="group_info"
                          class="rule-form-item"
                          label-class-name="rule-form-label">
              <div class="rule-form-item-content">
                <i class="el-icon-folder-opened property-form-icon"></i>
                <el-select v-model="ruleForm.group_info"
                           class="rule-select"
                           placeholder="Select event transmission group">
                  <el-option label="Default_File_Event"
                             value="Default_File_Event" />
                  <el-option label="ACARS_ACMF_Event_File"
                             value="ACARS_ACMF_Event_File" />
                </el-select>
              </div>
            </el-form-item>
            <el-form-item label="Rule Evaluation Rate"
                          prop="rate"
                          class="rule-form-item"
                          label-class-name="rule-form-label">
              <div class="rule-form-item-content">
                <i class="el-icon-timer property-form-icon"></i>
                <div class="rule-input-unit-group">
                  <el-select v-model="ruleForm.rate"
                             class="rule-select">
                    <el-option v-for="item in optionsRate"
                               :key="item.value"
                               :label="item.label"
                               :value="item.value" />
                  </el-select>
                  <span class="rule-unit-text">Hz</span>
                </div>
              </div>
            </el-form-item>
            <el-form-item label="Delay After Startup"
                          prop="delay"
                          class="rule-form-item"
                          label-class-name="rule-form-label">
              <div class="rule-form-item-content">
                <i class="el-icon-time property-form-icon"></i>
                <div class="rule-input-unit-group">
                  <el-input-number v-model="ruleForm.delay"
                                   controls-position="right"
                                   :min="-60"
                                   :max="60"
                                   class="rule-input-number" />
                  <span class="rule-unit-text">seconds</span>
                </div>
              </div>
            </el-form-item>
            <el-form-item label="Trigger When"
                          prop="trigger"
                          class="rule-form-item"
                          label-class-name="rule-form-label">
              <div class="rule-form-item-content">
                <i class="el-icon-switch-button property-form-icon"></i>
                <el-select v-model="ruleForm.trigger"
                           class="rule-select"
                           placeholder="Select trigger condition">
                  <el-option label="change values"
                             value="WhenChange" />
                  <el-option label="change from False to True"
                             value="change from False to True" />
                  <el-option label="change from True to False"
                             value="change from True to False" />
                </el-select>
              </div>
            </el-form-item>
            <el-form-item label="Initial Condition State"
                          prop="init_state"
                          class="rule-form-item"
                          label-class-name="rule-form-label">
              <div class="rule-form-item-content">
                <i class="el-icon-circle-check property-form-icon"></i>
                <el-select v-model="ruleForm.init_state"
                           class="rule-select"
                           placeholder="Select initial condition state">
                  <el-option label="No Value"
                             value="NoValue" />
                  <el-option label="false"
                             value="false" />
                  <el-option label="true"
                             value="true" />
                </el-select>
              </div>
            </el-form-item>
            <el-form-item label="Steady State Filter"
                          prop="state_filter"
                          class="rule-form-item"
                          label-class-name="rule-form-label">
              <div class="rule-form-item-content">
                <i class="el-icon-folder-add property-form-icon"></i>
                <div class="rule-input-unit-group">
                  <el-input-number v-model="ruleForm.state_filter"
                                   controls-position="right"
                                   :min="-60"
                                   :max="60"
                                   class="rule-input-number" />
                  <span class="rule-unit-text">cycles</span>
                </div>
              </div>
            </el-form-item>
            <el-form-item label="Event Trigger Limit"
                          prop="trigger_limit"
                          class="rule-form-item"
                          label-class-name="rule-form-label">
              <div class="rule-form-item-content">
                <i class="el-icon-odometer property-form-icon"></i>
                <div class="rule-input-unit-group">
                  <el-input-number v-model="ruleForm.trigger_limit"
                                   controls-position="right"
                                   :min="-60"
                                   :max="60"
                                   class="rule-input-number" />
                  <span class="rule-unit-text">times</span>
                </div>
              </div>
            </el-form-item>
            <el-form-item label="Event Log Limit"
                          prop="log_limit"
                          class="rule-form-item"
                          label-class-name="rule-form-label">
              <div class="rule-form-item-content">
                <i class="el-icon-position property-form-icon"></i>
                <div class="rule-input-unit-group">
                  <el-input-number v-model="ruleForm.log_limit"
                                   controls-position="right"
                                   :min="-60"
                                   :max="60"
                                   class="rule-input-number" />
                  <span class="rule-unit-text">times</span>
                </div>
              </div>
            </el-form-item>
            <el-form-item label="Associated Aircraft Part"
                          prop="aircraft_part"
                          class="rule-form-item"
                          label-class-name="rule-form-label">
              <div class="rule-form-item-content">
                <i class="el-icon-map-location property-form-icon"></i>
                <el-select v-model="ruleForm.aircraft_part"
                           class="rule-select"
                           placeholder="Select associated aircraft part">
                  <el-option label="21-0000-HF_IASC"
                             value="21-0000-HF_IASC" />
                  <el-option label="24-0000-HF_RPDU_UP_1"
                             value="24-0000-HF_RPDU_UP_1" />
                  <el-option label="27-0000-HF_FSECU"
                             value="27-0000-HF_FSECU" />
                </el-select>
              </div>
            </el-form-item>
            <el-form-item label="Suppress Event Eecording"
                          prop="event_record"
                          class="rule-form-item rule-form-item-last"
                          label-class-name="rule-form-label">
              <div class="rule-form-item-content">
                <i class="el-icon-lock property-form-icon"></i>
                <el-checkbox v-model="ruleForm.event_record"
                             class="rule-checkbox" />
              </div>
            </el-form-item>
          </div>
        </el-form>
      </div>
    </div>
  </div>
</template>
<script>
export default {
  props: {
    content: {
      type: Object,
      required: true,
      default: () => ({}) // 优化：使用工厂函数避免引用类型污染
    }
  },
  data() {
    const ruleNameCheck = (rule, value, callback) => {
      if (!value) {
        // 如果没有值，直接返回错误
        return callback(new Error('Rule Name Required'));
      }
      callback();
    }

    return {
      ruleForm: {
        name: '',
        group_info: 'Default_File_Event',
        rate: '1',
        delay: 0,
        trigger: 'changes from False to True',
        init_state: '',
        state_filter: 0,
        trigger_limit: 0,
        log_limit: 0,
        aircraft_part: '',
        event_record: false
      },
      pageInit: 0,
      rules: {
        name: [{ validator: ruleNameCheck, trigger: 'blur' }]
      },
      optionsRate: [
        { value: 1, label: '1' },
        { value: 2, label: '2' },
        { value: 4, label: '4' },
        { value: 8, label: '8' },
        { value: 16, label: '16' },
        { value: 32, label: '32' },
        { value: 'One time only', label: 'One time only' }
      ],
      judgeContinue: 0
    }
  },
  watch: {
    content: {
      handler(newValue) {
        this.ruleForm = { ...newValue }; // 优化：浅拷贝避免直接修改props
      },
      deep: true // 深度监听对象的内部属性变化
    }
  },
  mounted() {
    // this.rulePropertyInitial();
  },
  computed: {
    selectedRateLabel() {
      // 查找对应的 label
      const selectedOption = this.optionsRate.find(option => option.value == this.ruleForm.rate);
      return selectedOption ? selectedOption.label : '未选择';
    }
  },
  methods: {
    formattedRate(rate) {
      // 去掉结尾的 'Hz'
      return rate.replace(/Hz$/, '');  // 使用正则表达式来替换
    },
    // 保存Properly数据(同时满足验证功能)
    saveRuleProperty() {
      this.ruleForm.event_record = this.ruleForm.event_record ? 1 : 0; // 优化：三元表达式更简洁
      return { ...this.ruleForm }; // 优化：返回拷贝对象，避免外部修改内部状态
    },
    // // 对property页面初始化
    rulePropertyInitial() {
      this.ruleForm = { ...this.content }; // 优化：浅拷贝
    }
  }
}
</script>
<style scoped>
/* 全局样式复用 + 规则表单专属样式优化 */
.rule-form-container {
  width: 100%;
  height: 100%;
  padding: 16px 100px;
  border-radius: 8px;
  background-color: rgba(255, 255, 255, 0.5);
}

/* 表单整体样式 */
.rule-el-form {
  width: 100%;
}

/* 核心：两列布局容器 */
.rule-form-two-col {
  display: flex;
  flex-wrap: wrap;
  gap: 24px 32px;
  /* 上下间距24px（增大需求），左右间距32px */
  justify-content: flex-start;
}

/* 表单项样式：两列平分，增大上下间距 */
.rule-form-item {
  margin-bottom: 0 !important;
  /* 取消默认间距，使用flex gap控制 */
  width: calc(50% - 16px);
  /* 平分宽度，减去左右gap的一半 */
  transition: all 0.3s ease;
}

/* 最后一项跨列（可选，提升布局合理性） */
.rule-form-item-last {
  width: 100% !important;
  margin-top: 8px !important;
}

/* label样式优化：居上+加粗+主题色 */
.rule-form-label {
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
.rule-form-item-content {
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
.rule-input,
.rule-select {
  width: 50% !important;
  /* 适应两列布局，占满表单项宽度 */
  max-width: 380px;
  /* 限制最大宽度，避免大屏下过长 */
  border-radius: 6px !important;
  /* 全局统一圆角 */
  border-color: rgba(75, 95, 193, 0.2) !important;
  /* 贴合蓝紫主题边框 */
  transition: all 0.3s ease;
}

/* 数字输入框样式 */
.rule-input-number {
  border-radius: 6px !important;
  border-color: rgba(75, 95, 193, 0.2) !important;
  transition: all 0.3s ease;
  width: 40% !important;
  max-width: 380px;
}

/* 复选框样式优化 */
.rule-checkbox {
  font-size: 13px !important;
  color: var(--color-text-regular) !important;
  transition: all 0.3s ease;
  width: 100%;
  max-width: 380px;
}

/* 输入框+单位组布局（统一样式，替代内联style） */
.rule-input-unit-group {
  display: flex;
  align-items: center;
  gap: 8px;
  /* 统一单位与输入组件间距 */
  width: 100%;
  max-width: 380px;
}

/* 单位文本样式优化（贴合全局样式，替代内联style） */
.rule-unit-text {
  font-weight: 500;
  color: #606266;
  /* 替代浅灰色，提升可读性 */
  font-size: 13px;
  white-space: nowrap;
}

/* 聚焦状态样式（贴合蓝紫主题，提升交互反馈） */
::v-deep .rule-input:focus-within .el-input__inner,
::v-deep .rule-select:focus-within .el-input__inner,
::v-deep .rule-input-number:focus-within .el-input__inner {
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
::v-deep .rule-checkbox .el-checkbox__input.is-checked .el-checkbox__inner {
  background-color: #4B5FC1 !important;
  border-color: #4B5FC1 !important;
}

/* 表单校验错误样式优化（贴合蓝紫主题） */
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
  .rule-form-item {
    width: 100% !important;
  }

  .rule-form-two-col {
    gap: 24px 0;
  }
}
</style>

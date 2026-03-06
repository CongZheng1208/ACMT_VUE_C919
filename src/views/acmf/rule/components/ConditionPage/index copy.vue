<template>
  <div class="global-subcard">
    <!-- 全局卡片头部 -->
    <div class="global-card-header">
      <div class="card-header-left">
        <i class="el-icon-s-grid card-icon"></i>
        <h2 class="card-title">CONDITION</h2>
      </div>
    </div>
    <!-- 全局卡片内容区域 -->
    <div class="global-card-body">
      <el-row :gutter="24">
        <el-col :span="16"
                class="section-title-col">
          <!-- Condition区域容器 - 添加loading状态 -->
          <div class="condition-container"
               v-loading="pageLoading"
               element-loading-text="Loading conditions..."
               element-loading-background="rgba(255, 255, 255, 0.8)"
               element-loading-spinner="el-icon-loading">
            <el-form :model="conditionalForm"
                     :rules="rules"
                     ref="conditionalForm"
                     label-width="120px"
                     class="conditional-form">
              <!-- 统一的条件列表（合并IF和ELSE IF） -->
              <div v-for="(conditionItem, index) in conditionalForm.conditions"
                   :key="index"
                   class="condition-item-container"
                   :data-index="index">
                <el-collapse v-model="collapseNames[index]"
                             class="collapse-container">
                  <el-collapse-item :name="`condition-${index}`"
                                    class="collapse-item">
                    <template slot="title">
                      <div class="collapse-title-wrapper">
                        <!-- 左侧：icon + 标题 -->
                        <div class="collapse-title-left">
                          <i class="el-icon-s-order section-icon" />
                          <!-- 动态显示IF/ELSE IF标题 -->
                          <span class="collapse-title"> {{ index === 0 ? 'IF' : `ELSE IF ${index}` }} </span>
                        </div>
                        <!-- 右侧：按钮组 + 折叠箭头 -->
                        <div class="collapse-title-right">
                          <div class="action-btn-group">
                            <!-- Add Memory按钮 -->
                            <el-tooltip effect="dark"
                                        content="Add Memory"
                                        placement="top"
                                        :delay="100">
                              <el-button icon="el-icon-plus"
                                         @click.stop="addMemory(index)"
                                         class="btn-circle crystal-btn btn-edit"
                                         :disabled="operationLoading" />
                            </el-tooltip>
                            <!-- Add Timer按钮 -->
                            <el-tooltip effect="dark"
                                        content="Add Timer"
                                        placement="top"
                                        :delay="100">
                              <el-button icon="el-icon-plus"
                                         @click.stop="addTimer(index)"
                                         class="btn-circle crystal-btn btn-edit"
                                         :disabled="operationLoading" />
                            </el-tooltip>
                          </div>
                        </div>
                      </div>
                    </template>
                    <!-- 条件输入框 -->
                    <div class="condition-list-container">
                      <div class="list-header">
                        <div class="list-title-wrapper">
                          <i class="el-icon-s-data list-icon memory-icon"></i>
                          <span class="list-title">Condition</span>
                        </div>
                      </div>
                      <el-form-item :prop="`conditions[${index}].condition`"
                                    class="form-item-custom">
                        <el-input :id="`conditionalText_${index}`"
                                  v-model="conditionItem.condition"
                                  type="textarea"
                                  :rows="5"
                                  @focus="handleInputFocus"
                                  @click="handleInputClick"
                                  @input="handleInputUpdate"
                                  @blur="standardBlur"
                                  class="form-textarea"
                                  :disabled="operationLoading" />
                      </el-form-item>
                    </div>
                    <!-- Memory列表（优化样式） -->
                    <div v-if="conditionItem.memory && conditionItem.memory.length > 0"
                         class="memory-list-container">
                      <div class="list-header">
                        <!-- 添加Memory图标 -->
                        <div class="list-title-wrapper">
                          <i class="el-icon-camera-solid list-icon memory-icon"></i>
                          <span class="list-title">Memory</span>
                        </div>
                        <!-- 批量删除按钮 -->
                        <el-button icon="el-icon-minus"
                                   size="mini"
                                   @click.stop="clearAllMemory(index)"
                                   class="batch-delete-btn"
                                   type="text"
                                   :disabled="operationLoading">Clear All</el-button>
                      </div>
                      <!-- Memory项（优化样式） -->
                      <div v-for="(memory, idx) in conditionItem.memory"
                           :key="memory.key"
                           class="memory-item">
                        <el-form-item class="memory-form-item">
                          <div class="item-content-wrapper enhanced-item">
                            <!-- 浅蓝色圆角背景 -->
                            <div class="item-content-inner">
                              <!-- 删除按钮 - 右上角红色圆形 -->
                              <div class="item-delete-btn-wrapper">
                                <el-tooltip effect="dark"
                                            content="Delete this Memory"
                                            placement="top"
                                            :delay="100">
                                  <el-button icon="el-icon-minus"
                                             size="mini"
                                             @click.stop="deleteSingleMemory(index, idx)"
                                             class="item-delete-btn"
                                             :disabled="operationLoading" />
                                </el-tooltip>
                              </div>
                              <el-col :span="12"
                                      class="memory-textarea-col">
                                <el-row v-show="memory.type !== 'mc'">
                                  <el-input :ref="`memoryTextarea_${index}_${idx}`"
                                            v-model="memory.condition"
                                            type="textarea"
                                            placeholder="please define the memory options"
                                            :autosize="{ minRows: 3 }"
                                            class="form-textarea enhanced-textarea"
                                            :disabled="operationLoading" />
                                </el-row>
                              </el-col>
                              <el-col :span="2"
                                      class="memory-select-col">
                                <el-select v-model="memory.type"
                                           style="width: 180px"
                                           size="small"
                                           placeholder="Memory Function"
                                           class="enhanced-select"
                                           :disabled="operationLoading">
                                  <el-option v-for="opt in optionsMemory"
                                             :key="`memory-option-${index}-${idx}-${opt.value}`"
                                             :label="opt.label"
                                             :value="opt.value" />
                                </el-select>
                              </el-col>
                            </div>
                          </div>
                        </el-form-item>
                      </div>
                    </div>
                    <!-- Timer列表（优化样式） -->
                    <div v-if="conditionItem.timer && conditionItem.timer.length > 0"
                         class="timer-list-container">
                      <div class="list-header">
                        <!-- 添加Timer图标 -->
                        <div class="list-title-wrapper">
                          <i class="el-icon-time list-icon timer-icon"></i>
                          <span class="list-title">Timer</span>
                        </div>
                        <!-- 批量删除按钮 -->
                        <el-button icon="el-icon-minus"
                                   size="mini"
                                   @click.stop="clearAllTimer(index)"
                                   class="batch-delete-btn"
                                   type="text"
                                   :disabled="operationLoading">Clear All</el-button>
                      </div>
                      <!-- Timer项（优化样式） -->
                      <div v-for="(timer, idx) in conditionItem.timer"
                           :key="timer.key"
                           class="timer-item">
                        <el-form-item class="timer-form-item">
                          <div class="item-content-wrapper enhanced-item">
                            <!-- 浅蓝色圆角背景 -->
                            <div class="item-content-inner">
                              <!-- 删除按钮 - 右上角红色圆形 -->
                              <div class="item-delete-btn-wrapper">
                                <el-tooltip effect="dark"
                                            content="Delete this Timer"
                                            placement="top"
                                            :delay="100">
                                  <el-button icon="el-icon-minus"
                                             size="mini"
                                             @click.stop="deleteSingleTimer(index, idx)"
                                             class="item-delete-btn"
                                             :disabled="operationLoading" />
                                </el-tooltip>
                              </div>
                              <el-col :span="8"
                                      class="timer-select-col">
                                <el-select v-model="timer.type"
                                           size="small"
                                           placeholder="Type"
                                           class="form-select enhanced-select"
                                           :disabled="operationLoading">
                                  <el-option v-for="item in optionsTimerLeft"
                                             :key="`timer-option-${index}-${idx}-${item.value}`"
                                             :label="item.label"
                                             :value="item.value" />
                                </el-select>
                              </el-col>
                              <el-col :span="13"
                                      class="timer-function-col">
                                <el-select v-model="timer.condition"
                                           size="small"
                                           placeholder="Function"
                                           class="form-select enhanced-select"
                                           :disabled="operationLoading">
                                  <el-option v-for="item in optionsTimerRight"
                                             :key="`timer-option-${index}-${idx}-${item.value}`"
                                             :label="item.label"
                                             :value="item.value" />
                                </el-select>
                              </el-col>
                            </div>
                          </div>
                        </el-form-item>
                      </div>
                    </div>
                  </el-collapse-item>
                </el-collapse>
              </div>
              <!-- 条件操作按钮 -->
              <el-form-item class="form-item-custom">
                <el-row class="condition-btn-row">
                  <el-col :span="12">
                    <el-button class="global-table-btn btn-type-primary"
                               icon="el-icon-plus"
                               @click="addCondition"
                               :loading="operationLoading">Add Condition</el-button>
                    <el-button class="global-table-btn btn-type-danger"
                               icon="el-icon-minus"
                               @click="removeCondition"
                               :loading="operationLoading">Delete Last Condition</el-button>
                  </el-col>
                </el-row>
              </el-form-item>
            </el-form>
          </div>
          <!-- Related区域容器 -->
          <div class="related-sections-container">
            <!-- Related Bus Parameter -->
            <div class="related-section-card">
              <h4 class="related-section-title">
                <i class="el-icon-data-line section-icon"></i> Related Bus Parameter
              </h4>
              <div class="related-items-scroll">
                <div class="related-items g-flex g-flex-wrap g-gap-8">
                  <el-tag v-for="(parameter, index) in param_relations"
                          :key="index"
                          class="related-tag"> {{ parameter.parameter_name }} </el-tag>
                  <p v-if="!param_relations || param_relations.length === 0"
                     class="empty-text"> No related parameter </p>
                </div>
              </div>
            </div>
            <!-- Related Derived Parameter -->
            <div class="related-section-card">
              <h4 class="related-section-title">
                <i class="el-icon-s-data section-icon"></i> Related Derived Parameter
              </h4>
              <div class="related-items-scroll">
                <div class="related-items g-flex g-flex-wrap g-gap-8">
                  <el-tag v-for="(derived, index) in derived_relations"
                          :key="index"
                          class="related-tag"> {{ derived.derived_name }} </el-tag>
                  <p v-if="!derived_relations || derived_relations.length === 0"
                     class="empty-text"> No related derived parameter </p>
                </div>
              </div>
            </div>
            <!-- Related Rule -->
            <div class="related-section-card">
              <h4 class="related-section-title">
                <i class="el-icon-s-tools section-icon"></i> Related Rule
              </h4>
              <div class="related-items-scroll">
                <div class="related-items g-flex g-flex-wrap g-gap-8">
                  <el-tag v-for="(rule, index) in rule_relations"
                          :key="index"
                          class="related-tag"> {{ rule.target_name }} </el-tag>
                  <p v-if="!rule_relations || rule_relations.length === 0"
                     class="empty-text"> No related rule </p>
                </div>
              </div>
            </div>
          </div>
        </el-col>
        <el-col :span="8">
          <div class="blocks-container g-radius-8">
            <Blocks />
          </div>
        </el-col>
      </el-row>
    </div>
  </div>
</template>
<style scoped>
/* 基础变量定义（仅保留非颜色变量） */
:root {
  --border-radius-circle: 50%;
  --transition-crystal: all 0.3s cubic-bezier(0.2, 0.8, 0.2, 1);
  --shadow-xs: 0 1px 2px rgba(0, 0, 0, 0.1);
}

/* ========== 核心样式调整 ========== */
/* Condition区域固定高度和滚动 */
.condition-container {
  height: 55vh;
  overflow-y: auto;
  margin-bottom: 20px;
  /* padding-right: 8px; */
}

/* 单个条件项容器 */
.condition-item-container {
  margin-bottom: 16px;
}

/* ========== 优化：Memory/Timer列表样式 ========== */
/* 移除整体灰色背景，优化间距 */
.condition-list-container,
.memory-list-container,
.timer-list-container {
  margin-left: 20px;
  margin-top: 12px;
  margin-bottom: 12px;
  padding: 0;
  background-color: transparent;
  border: none;
  border-radius: 0;
}

/* 列表头部（标题+图标+批量删除） */
.list-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
  padding-bottom: 4px;
  border-bottom: 1px solid rgb(233, 236, 239);
}

/* 标题+图标容器 */
.list-title-wrapper {
  display: flex;
  align-items: center;
  gap: 6px;
}

/* 列表图标样式 */
.list-icon {
  font-size: 16px;
  color: rgb(90, 110, 216);
}

.timer-icon,
.memory-icon {
  color: rgb(66, 153, 225);
}

.list-title {
  font-size: 14px;
  font-weight: 600;
  color: rgb(74, 78, 105);
}

/* 不显眼的批量删除按钮 */
.batch-delete-btn {
  font-size: 11px;
  color: rgb(107, 114, 128);
  padding: 0;
  margin-right: 10px;
  height: auto;
}

/* ========== 优化：Memory/Timer项样式 ========== */
/* 单个item容器 */
.enhanced-item {
  display: flex;
  align-items: center;
  width: 100%;
  margin-bottom: 8px;
  /* 减小间距 */
}

/* 浅蓝色圆角背景容器 */
.item-content-inner {
  position: relative;
  /* 为删除按钮定位做准备 */
  display: flex;
  align-items: center;
  width: 90%;
  padding: 8px;
  background-color: rgb(252, 251, 255);
  border: 1px solid rgb(229, 222, 242);
  border-radius: 9px;
  transition: all 0.2s ease;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
}

.item-content-inner:hover {
  background-color: rgb(251, 249, 255);
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.08);
}

/* 删除按钮容器 - 右上角定位 */
.item-delete-btn-wrapper {
  position: absolute;
  top: -10px;
  right: -10px;
  z-index: 10;
}

/* 红色圆形删除按钮样式 */
.item-delete-btn {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  padding: 0;
  margin: 0;
  background-color: rgb(255, 77, 79);
  color: white;
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 2px 4px rgba(255, 77, 79, 0.2);
  transition: all 0.2s ease;
}

.item-delete-btn:hover {
  background-color: rgb(255, 120, 117);
  color: white;
  transform: scale(1.1);
  box-shadow: 0 3px 6px rgba(255, 77, 79, 0.3);
}

.item-delete-btn:disabled {
  background-color: rgb(255, 204, 199);
  cursor: not-allowed;
  transform: none;
  box-shadow: none;
}

/* Memory/Timer项间距优化 - 减少memory项间距 */
.memory-item {
  /* margin-bottom: 6px; */
  /* 大幅减少memory项间距 */
}

.timer-item {
  /* margin-bottom: 16px; */
  /* timer项保持原有间距 */
}

.memory-form-item,
.timer-form-item {
  margin-bottom: 0;
  width: 100%;
}

/* ========== 优化：文本域样式 ========== */
/* 增强的文本域样式 */
.enhanced-textarea {
  font-size: 16px;
  /* padding: 10px 12px; */
  line-height: 1.5;
}

.enhanced-textarea:focus {
  border-color: rgb(122, 167, 207);
  box-shadow: 0 0 0 2px rgba(122, 167, 207, 0.2);
}

/* 基础文本域也应用相同样式 */
.form-textarea {
  width: 95%;
  margin-bottom: 2vh;
  padding: 10px 12px;
  font-size: 16px;
  transition: all 0.3s ease;
}

.form-textarea:focus {
  border-color: rgb(122, 167, 207);
  box-shadow: 0 0 0 2px rgba(122, 167, 207, 0.2);
}

/* 增强的下拉选择框 */
.enhanced-select {}

.enhanced-select:focus {
  /* border-color: rgb(122, 167, 207); */
  box-shadow: 0 0 0 2px rgba(122, 167, 207, 0.15);
}

/* ========== 原有样式优化 ========== */
/* Related区域横向排列 + 三等分宽度 */
.related-sections-container {
  display: flex;
  gap: 16px;
  overflow-x: auto;
  margin-bottom: 8px;
  width: 100%;
  scrollbar-width: none;
}

/* Related卡片样式 - 添加hover阴影效果 */
.related-section-card {
  margin-top: 2px;
  flex: 0 0 calc(33.333% - 10.666px);
  height: 150px;
  padding: 12px;
  background-color: rgb(252, 251, 255);
  border-radius: 8px;
  border: 1px solid rgb(240, 237, 255);
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  transition: all 0.3s ease;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.02);
}

/* Related卡片hover效果 */
.related-section-card:hover {
  box-shadow: 0 8px 16px rgba(0, 0, 0, 0.08);
  transform: translateY(-2px);
  border-color: rgb(224, 217, 255);
}

/* 响应式适配：小屏幕调整 */
@media (max-width: 992px) {
  .related-section-card {
    flex: 0 0 calc(50% - 8px);
  }
}

@media (max-width: 768px) {
  .related-section-card {
    flex: 0 0 100%;
    height: 180px;
  }

  .memory-list-container,
  .timer-list-container {
    margin-left: 0;
  }

  .condition-container {
    height: 60vh;
  }

  :deep(.btn-circle) {
    width: 18px;
    height: 18px;
  }

  .condition-btn-row {
    flex-direction: column;
    gap: 8px;
  }

  .condition-btn-row .el-col {
    width: 100%;
  }

  /* 移动端优化文本域 */
  .form-textarea,
  .enhanced-textarea {
    font-size: 13px;
    border-radius: 8px;
  }

  /* 移动端弱化hover效果 */
  .related-section-card:hover {
    box-shadow: 0 4px 8px rgba(0, 0, 0, 0.05);
    transform: translateY(-1px);
  }

  /* 移动端调整删除按钮大小 */
  .item-delete-btn {
    width: 20px;
    height: 20px;
  }

  .item-delete-btn-wrapper {
    top: -8px;
    right: -8px;
  }

  /* 移动端memory项间距进一步减小 */
  .memory-item {
    margin-bottom: 4px;
  }
}

/* Related内容滚动容器 */
.related-items-scroll {
  flex: 1;
  overflow-y: auto;
}

/* Related标签容器 */
.related-items {
  min-height: 58px;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
}

/* 基础表单样式 */
.conditional-form {
  background-color: rgb(255, 255, 255);
  border-radius: 8px;
  /* padding: 16px; */
}

.section-icon {
  margin-left: 8px;
  font-size: 14px;
  color: rgb(107, 126, 223);
}

/* 折叠面板样式 - 修改背景为指定渐变并添加阴影 */
.collapse-container {
  margin-bottom: 8px;
  border: none;
}

.collapse-item {
  background: linear-gradient(90deg, rgba(248, 249, 250, 0.8), rgba(226, 221, 255, 0.3)) !important;
  border: 1px solid rgb(240, 237, 255) !important;
  margin-bottom: 12px !important;
  border-radius: 12px !important;
  overflow: hidden !important;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08) !important;
  transition: all 0.3s ease;
}

/* 折叠头部样式 - 修复背景色问题 */
.collapse-item .el-collapse-item__header {
  background: linear-gradient(90deg, rgba(248, 249, 250, 0.8), rgba(226, 221, 255, 0.3)) !important;
  /* 应用渐变背景 */
  border-bottom: 1px solid rgba(224, 217, 255, 0.3) !important;
  padding: 12px 16px !important;
  font-weight: 500 !important;
  display: flex !important;
  justify-content: space-between !important;
  align-items: center !important;
  cursor: pointer;
}

/* 修复折叠框右侧按钮背景色 */
.collapse-title-wrapper {
  background: linear-gradient(90deg, rgba(248, 249, 250, 0.8), rgba(226, 221, 255, 0.3)) !important;
  /* 移除白色背景 */
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
  position: relative;
  z-index: 1;
}

/* 折叠箭头位置调整 */
:deep(.collapse-item .el-collapse-item__header .el-collapse-item__arrow) {
  order: 1;
  margin-left: 8px;
  margin-right: 0;
  color: rgb(90, 110, 216);
  background: transparent !important;
  /* 确保箭头背景透明 */
}

/* 修复折叠框内按钮背景色 */
:deep(.collapse-item .btn-circle) {
  background: rgba(255, 255, 255, 0.7) !important;
  /* 半透明白色，融入渐变背景 */
  backdrop-filter: blur(2px);
}

:deep(.collapse-item .btn-circle:hover) {
  background: rgba(255, 255, 255, 0.9) !important;
}

.collapse-item .el-collapse-item__content {
  padding: 16px !important;
  background: rgba(255, 255, 255, 0.9) !important;
  border-radius: 0 0 12px 12px !important;
}

.collapse-title-left {
  display: flex;
  align-items: center;
  flex: 1;
}

.collapse-title-right {
  display: flex;
  align-items: center;
  justify-content: flex-end;
}

/* 优化折叠标题样式（IF/ELSE IF） */
.collapse-title {
  margin-left: 8px;
  font-size: 15px;
  color: rgb(27, 39, 116);
  font-weight: 600;
}

/* 操作按钮组样式 */
.action-btn-group {
  display: flex;
  gap: 8px;
  width: 10vh;
  align-items: center;
  margin-right: 12px;
}

/* 圆形按钮样式 */
:deep(.btn-circle) {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  border-color: rgba(192, 183, 255, 0.5);
  color: rgb(74, 78, 105);
  transition: var(--transition-crystal);
}

:deep(.btn-edit) {
  color: rgb(90, 110, 216);
}

/* 表单项样式 */
.form-item-custom {
  /* margin-top: 16px;
  margin-bottom: 16px; */
}

.form-item-custom .el-form-item__label {
  color: rgb(74, 78, 105);
  font-weight: 500;
  font-size: 14px;
}

/* 下拉选择框样式 */
.form-select {
  /* border-radius: 8px; */
  /* border: 1px solid rgb(201, 216, 230); */
  transition: all 0.3s ease;
}

.form-select:focus {
  /* border-color: rgb(122, 167, 207); */
  box-shadow: 0 0 0 2px rgba(122, 167, 207, 0.15);
}

/* Blocks组件容器 */
.blocks-container {
  height: 100%;
  padding: 16px;
  background-color: rgb(252, 251, 255) !important;
  border: 1px solid rgba(139, 136, 255, 0.08);
  box-shadow: 0 1px 4px rgba(75, 95, 193, 0.03);
}

/* 空状态文本 */
.empty-text {
  margin: 0;
  color: rgb(145, 142, 168);
  font-size: 13px;
}
</style>
<script>
import { checkCompute, checkBracket } from '@/utils/validator.js'
import { getParameter } from '@/api/parameterDistinctInfo.js'
import { parseJsonUntilObject } from '@/utils/json-parser.js'
import { getRules, updateRule } from '@/api/rule.js';
import Blocks from '../Blocks';

export default {
  components: {
    Blocks,
  },
  data() {
    return {
      // Loading状态管理
      pageLoading: true,
      operationLoading: false,
      saveLoading: false,

      // 合并后的折叠状态
      collapseNames: [],
      // 统一的条件表单结构（适配rule的数据格式）
      conditionalForm: {
        conditions: []
      },
      param_relations: [],
      derived_relations: [],
      rule_relations: [],
      paramDetails: [],
      derivedDetails: [],
      ruleDetails: [],
      nameToPlaceholder: {
        param: {},
        derived: {},
        rule: {}
      },
      rules: {
        required: [
          { required: true, message: 'This field is required', trigger: ['blur', 'change'] }
        ],
        'conditions[].condition': [
          { required: true, message: 'Condition is required', trigger: ['blur', 'change'] },
          { validator: this.checkBracketRule, trigger: ['blur', 'change'] },
          { validator: this.checkComputeRule, trigger: ['blur', 'change'] }
        ]
      },
      optionsTimerLeft: [
        { value: 'Timer1', label: 'Timer1' },
        { value: 'Timer2', label: 'Timer2' }
      ],
      optionsTimerRight: [
        { value: 'Start', label: 'start' },
        { value: 'Stop', label: 'stop' },
        { value: 'Reset', label: 'reset' }
      ],
      optionsMemory: [
        { value: 'mc', label: 'Memory Clear' },
        { value: 'ms', label: 'Memory Store' },
        { value: 'mp', label: 'Memory Add' },
        { value: 'mm', label: 'Memory Subtract' },
      ]
    }
  },
  async created() {
    try {
      this.pageLoading = true;
      const storedProjectId = sessionStorage.getItem('project_id');
      if (storedProjectId) {
        this.$store.dispatch('user/setProject', storedProjectId);
        await Promise.all([
          this.fetchParameterDetails(),
          this.fetchDerivedParameterDetails(),
          this.fetchRuleDetails()
        ]);
      }

      const rowId = this.$route.query.index;
      console.log("rowId is", rowId)

      if (rowId == "-1") {
        this.addCondition();
      } else {
        console.log("start to get rule details with id:", rowId)
        const result = await getRules({
          project_id: this.$store.getters.project_id,
          id: rowId
        });

        console.log("result is:", result)

        if (result && result.code === 2000 && result.data && result.data.length > 0) {
          const rowData = result.data[0];
          let parsedConditions = [];
          if (rowData.condition_new && rowData.condition_new !== "{}" && rowData.condition_new !== "[]") {
            try {
              parsedConditions = JSON.parse(rowData.condition_new);
            } catch (e) {
              console.error('解析condition_new失败:', e);
              parsedConditions = parseJsonUntilObject(rowData.condition_new) || [];
            }
          }

          this.conditionalForm.conditions = Array.isArray(parsedConditions) ? parsedConditions : [];
          this.conditionalForm.conditions = this.conditionalForm.conditions.map(item => ({
            condition: item.condition || '',
            memory: item.memory || [],
            timer: item.timer || [],
            parameters: item.parameters || [],
            ...item,
            memory: (item.memory || []).map(m => ({ ...m, key: Date.now() + Math.random() })),
            timer: (item.timer || []).map(t => ({ ...t, key: Date.now() + Math.random() }))
          }));

          this.collapseNames = this.conditionalForm.conditions.map((_, idx) => `condition-${idx}`);
          this.param_relations = rowData.parameter_relations || [];
          this.derived_relations = rowData.derived_parameter_relations || [];
          this.rule_relations = rowData.rule_relations || [];
          this.initPlaceholderMapsFromRelations();

          const placeholderMap = {
            ...this.param_relations.reduce((map, item) => {
              map[item.sort_order] = item.parameter_name;
              return map;
            }, {}),
            ...this.derived_relations.reduce((map, item) => {
              map[item.sort_order] = item.derived_name || item.parameter_name;
              return map;
            }, {}),
            ...this.rule_relations.reduce((map, item) => {
              map[item.sort_order] = item.target_name;
              return map;
            }, {})
          };

          const replacePlaceholders = (str) => {
            if (!str) return '';
            return str.replace(
              /(param|derived|rule)_\d+/g,
              (match) => placeholderMap[match] || match
            );
          };

          this.conditionalForm.conditions = this.conditionalForm.conditions.map(conditionItem => {
            conditionItem.condition = replacePlaceholders(conditionItem.condition);
            if (conditionItem.memory && conditionItem.memory.length > 0) {
              conditionItem.memory = conditionItem.memory.map(memory => ({
                ...memory,
                condition: replacePlaceholders(memory.condition)
              }));
            }
            if (conditionItem.timer && conditionItem.timer.length > 0) {
              conditionItem.timer = conditionItem.timer.map(timer => ({
                ...timer,
                condition: replacePlaceholders(timer.condition)
              }));
            }
            return conditionItem;
          });

          const formWithPlaceholder = this.reverseConvertToPlaceholder(this.conditionalForm);
          this.$store.dispatch('rules/clearRuleConditions');
          this.$store.dispatch('rules/updateRuleConditions', formWithPlaceholder);

          const relationsData = {
            param_relations: this.param_relations,
            derived_relations: this.derived_relations,
            rule_relations: this.rule_relations
          };
          this.$store.dispatch('rules/updateRuleRelations', relationsData);
        } else {
          this.addCondition();
        }
      }
    } catch (error) {
      console.error('页面初始化失败:', error);
      this.$message.error('页面加载失败，请刷新重试');
    } finally {
      this.pageLoading = false;
    }
  },
  mounted() {
    this.$bus.$on('conditional', (payload) => {
      this.operationLoading = true;
      try {
        let data = typeof payload === 'string' ? payload : payload.content;
        let cursorInfo = typeof payload === 'object' ? payload.cursor : null;

        let textarea = null;
        const blurState = this.$store.state.rules.calculationBlur || {};

        if (cursorInfo && cursorInfo.id) {
          textarea = document.getElementById(cursorInfo.id);
        } else if (blurState.tagName === 'TEXTAREA') {
          textarea = blurState;
        } else if (blurState.selectionStart !== undefined && blurState.id) {
          textarea = document.getElementById(blurState.id) || this.getActiveTextarea();
        } else {
          textarea = this.getActiveTextarea();
        }

        if (!textarea) {
          this.$message.warning('请先点击要插入内容的输入框，再选择Blocks内容');
          return;
        }

        let startPos = cursorInfo?.start ?? textarea.selectionStart;
        let endPos = cursorInfo?.end ?? textarea.selectionEnd;

        let calculationIndex = this.$store.state.rules.calculationIndex;
        let calculationType = this.$store.state.rules.calculationType;

        if (calculationIndex === -100 || calculationIndex === null || calculationIndex === undefined) {
          if (textarea?.id?.includes('conditionalText_')) {
            const match = textarea.id.match(/conditionalText_(\d+)/);
            calculationIndex = match ? parseInt(match[1]) : 0;
            calculationType = 'condition';
          } else {
            calculationIndex = 0;
            calculationType = 'condition';
          }
        }

        let updateSuccess = false;

        try {
          const cleanData = data.replace(/^['"]|['"]$/g, '');

          if (typeof calculationIndex === 'number' && calculationIndex >= 0) {
            if (calculationIndex >= this.conditionalForm.conditions.length) {
              this.$message.warning('条件项不存在，请刷新页面');
              return;
            }
            const conditionItem = this.conditionalForm.conditions[calculationIndex];
            if (!conditionItem) {
              this.$message.warning('请先选择有效的条件输入框');
              return;
            }

            const targetValue = conditionItem.condition || '';
            const newValue =
              targetValue.substring(0, startPos) +
              cleanData +
              targetValue.substring(endPos);

            this.$set(conditionItem, 'condition', newValue);
            updateSuccess = true;
          } else {
            this.$message.warning('无法识别的输入框位置，请重新点击输入框后再试');
            return;
          }

          if (updateSuccess) {
            this.$nextTick(() => {
              const updatedTextarea = textarea?.id ? document.getElementById(textarea.id) : textarea;
              if (updatedTextarea) {
                const newCursorPos = startPos + cleanData.length;
                const maxPos = updatedTextarea.value.length;
                const finalCursorPos = Math.min(newCursorPos, maxPos);

                updatedTextarea.focus();
                updatedTextarea.selectionStart = finalCursorPos;
                updatedTextarea.selectionEnd = finalCursorPos;

                this.$store.commit('rules/calculationBlur', {
                  ...updatedTextarea,
                  id: updatedTextarea?.id || '',
                  selectionStart: updatedTextarea?.selectionStart || 0,
                  selectionEnd: updatedTextarea?.selectionEnd || 0,
                  value: updatedTextarea?.value || '',
                  tagName: updatedTextarea?.tagName || 'TEXTAREA'
                });

                this.$store.commit('rules/calculationIndex', calculationIndex);
                this.$store.commit('rules/calculationType', calculationType);

                this.maintainRelations(this.extractUsedItemsFromConditions(this.conditionalForm));
              }
            });
          }

        } catch (error) {
          console.error('插入内容失败:', error);
          this.$message.error('插入内容失败，请重试');
        }
      } catch (error) {
        console.error('Blocks插入操作失败:', error);
        this.$message.error('操作失败，请重试');
      } finally {
        this.operationLoading = false;
      }
    });
  },
  watch: {
    'conditionalForm.conditions': {
      async handler(newValue) {
        this.operationLoading = true;
        try {
          const usedItems = this.extractUsedItemsFromConditions(this.conditionalForm);
          if (usedItems.length == 0) {
            this.param_relations = [];
            this.derived_relations = [];
            this.rule_relations = [];

            const formWithPlaceholder = this.reverseConvertToPlaceholder(this.conditionalForm);
            this.$store.dispatch('rules/updateRuleConditions', formWithPlaceholder);
            const relationsData = {
              param_relations: this.param_relations,
              derived_relations: this.derived_relations,
              rule_relations: this.rule_relations
            };
            this.$store.dispatch('rules/updateRuleRelations', relationsData);
            return;
          }

          await this.maintainRelations(usedItems);
          this.cleanUnusedRelations(usedItems);

          this.$store.dispatch('rules/clearRuleConditions');
          const formWithPlaceholder = this.reverseConvertToPlaceholder(this.conditionalForm);
          this.$store.dispatch('rules/updateRuleConditions', formWithPlaceholder);
          const relationsData = {
            param_relations: this.param_relations,
            derived_relations: this.derived_relations,
            rule_relations: this.rule_relations
          };
          this.$store.dispatch('rules/updateRuleRelations', relationsData);
        } catch (error) {
          console.error('条件变更处理失败:', error);
        } finally {
          this.operationLoading = false;
        }
      },
      deep: true,
      immediate: true
    }
  },
  methods: {
    async saveRuleConditions() {
      this.saveLoading = true;
      try {
        const formWithPlaceholder = this.reverseConvertToPlaceholder(this.conditionalForm);
        const conditionStr = JSON.stringify(formWithPlaceholder.conditions);

        await updateRule({
          project_id: this.$store.getters.project_id,
          id: this.$route.query.index,
          condition_new: conditionStr,
          parameter_relations: this.param_relations,
          derived_parameter_relations: this.derived_relations,
          rule_relations: this.rule_relations
        });

        this.$message.success('规则条件保存成功');
      } catch (error) {
        console.error('保存规则条件失败:', error);
        this.$message.error('保存规则条件失败，请手动保存');
      } finally {
        this.saveLoading = false;
      }
    },

    saveConditionInfo() {
      const nameToPlaceholderMap = {
        ...this.param_relations.reduce((map, item) => {
          map[item.parameter_name] = item.sort_order;
          return map;
        }, {}),
        ...this.derived_relations.reduce((map, item) => {
          const derivedName = item.derived_name || item.parameter_name;
          map[derivedName] = item.sort_order;
          return map;
        }, {}),
        ...this.rule_relations.reduce((map, item) => {
          map[item.target_name] = item.sort_order;
          return map;
        }, {})
      };

      const reverseReplace = (condition) => {
        if (!condition) return '';
        return condition.replace(
          /(\w+)\(([^)]+)\)/g,
          (match, functionName, param) => {
            const cleanParam = param.trim();
            if (nameToPlaceholderMap[cleanParam]) {
              return `${functionName}(${nameToPlaceholderMap[cleanParam]})`;
            }
            return `${functionName}(${cleanParam.replace(
              /(\b\w+\b)/g,
              word => nameToPlaceholderMap[word] || word
            )})`;
          }
        );
      };

      const conditionArray = [];
      const usedPlaceholders = new Set();

      this.conditionalForm.conditions.forEach((conditionItem, index) => {
        const reversedCondition = reverseReplace(conditionItem.condition);
        reversedCondition.match(/(param|derived|rule)_\d+/g)?.forEach(placeholder => {
          usedPlaceholders.add(placeholder);
        });

        const reversedMemory = (conditionItem.memory || []).map(mem => {
          const reversedMemCondition = reverseReplace(mem.condition);
          reversedMemCondition.match(/(param|derived|rule)_\d+/g)?.forEach(placeholder => {
            usedPlaceholders.add(placeholder);
          });
          return {
            type: mem.type || '',
            condition: reversedMemCondition,
            key: mem.key
          };
        });

        const reversedTimer = (conditionItem.timer || []).map(timer => {
          const reversedTimerCondition = reverseReplace(timer.condition);
          reversedTimerCondition.match(/(param|derived|rule)_\d+/g)?.forEach(placeholder => {
            usedPlaceholders.add(placeholder);
          });
          return {
            type: timer.type || '',
            condition: reversedTimerCondition,
            key: timer.key
          };
        });

        conditionArray.push({
          condition: reversedCondition,
          memory: reversedMemory,
          timer: reversedTimer,
          parameters: conditionItem.parameters || []
        });
      });

      const usedParameters = this.param_relations.filter(
        item => usedPlaceholders.has(item.sort_order)
      );
      const usedDerivedParameters = this.derived_relations.filter(
        item => usedPlaceholders.has(item.sort_order)
      );
      const usedRules = this.rule_relations.filter(
        item => usedPlaceholders.has(item.sort_order)
      );

      const submitData = {
        condition_new: JSON.stringify(conditionArray),
        parameter_relations: usedParameters,
        derived_parameter_relations: usedDerivedParameters,
        rule_relations: usedRules
      };

      console.log("ConditionPage 保存的数据：", submitData);
      return submitData;
    },
    getActiveTextarea() {
      const activeElement = document.activeElement;

      if (activeElement && activeElement.tagName === 'TEXTAREA') {
        return activeElement;
      }

      const conditionalTextareas = document.querySelectorAll('[id^="conditionalText_"]');
      for (const ta of conditionalTextareas) {
        if (ta === document.activeElement || ta === this.$store.state.rules.calculationBlur) {
          return ta;
        }
      }

      return null;
    },
    handleInputFocus(e) {
      if (!e || !e.target) return;

      this.$store.commit('rules/calculationBlur', {
        ...e.target,
        id: e.target.id || '',
        selectionStart: e.target.selectionStart || 0,
        selectionEnd: e.target.selectionEnd || 0,
        value: e.target.value || '',
        tagName: e.target.tagName || 'TEXTAREA'
      });

      setTimeout(() => {
        if (!e || !e.target) return;
        const target = e.target;

        this.$store.commit('rules/calculationBlur', {
          ...target,
          id: target.id || '',
          selectionStart: target.selectionStart || 0,
          selectionEnd: target.selectionEnd || 0,
          value: target.value || '',
          tagName: target.tagName || 'TEXTAREA'
        });

        let calcIndex = 0;
        if (target?.id?.includes('conditionalText_')) {
          const match = target.id.match(/conditionalText_(\d+)/);
          calcIndex = match ? parseInt(match[1]) : 0;
        }
        this.$store.commit('rules/calculationIndex', calcIndex);
        this.$store.commit('rules/calculationType', 'condition');
      }, 10);
    },
    handleInputClick(e) {
      if (!e || !e.target) return;

      this.$store.commit('rules/calculationBlur', {
        ...e.target,
        id: e.target.id || '',
        selectionStart: e.target.selectionStart || 0,
        selectionEnd: e.target.selectionEnd || 0,
        value: e.target.value || '',
        tagName: e.target.tagName || 'TEXTAREA'
      });

      setTimeout(() => {
        if (!e || !e.target) return;
        const target = e.target;
        let calcIndex = 0;
        let calcType = 'condition';

        if (target?.id?.includes('conditionalText_')) {
          const match = target.id.match(/conditionalText_(\d+)/);
          calcIndex = match ? parseInt(match[1]) : 0;
        }

        this.$store.commit('rules/calculationIndex', calcIndex);
        this.$store.commit('rules/calculationType', calcType);
        this.$store.commit('rules/calculationBlur', {
          ...target,
          id: target.id || '',
          selectionStart: target.selectionStart || 0,
          selectionEnd: target.selectionEnd || 0,
          value: target.value || '',
          tagName: target.tagName || 'TEXTAREA'
        });
      }, 10);
    },
    handleInputUpdate(e) {
      this.$store.commit('rules/calculationBlur', {
        ...e.target,
        id: e.target.id,
        selectionStart: e.target.selectionStart,
        selectionEnd: e.target.selectionEnd,
        value: e.target.value
      });
    },
    standardBlur(e) {
      this.$store.commit('rules/calculationBlur', {
        ...e.target,
        id: e.target.id,
        selectionStart: e.target.selectionStart,
        selectionEnd: e.target.selectionEnd,
        value: e.target.value,
        tagName: e.target.tagName
      });
    },
    reverseConvertToPlaceholder(form) {
      const formCopy = JSON.parse(JSON.stringify(form));
      const nameToPlaceholder = {
        ...this.nameToPlaceholder.param,
        ...this.nameToPlaceholder.derived,
        ...this.nameToPlaceholder.rule
      };

      const convertSingleCondition = (condition) => {
        if (!condition) return '';
        return condition.replace(
          /(\w+)\(([^)]+)\)/g,
          (match, functionType, name) => {
            const cleanName = name.trim();
            const placeholder = nameToPlaceholder[cleanName] || cleanName;
            return `${functionType}(${placeholder})`;
          }
        );
      };

      if (formCopy.conditions && formCopy.conditions.length > 0) {
        formCopy.conditions = formCopy.conditions.map(conditionItem => {
          conditionItem.condition = convertSingleCondition(conditionItem.condition);
          if (conditionItem.memory && conditionItem.memory.length > 0) {
            conditionItem.memory = conditionItem.memory.map(memory => ({
              ...memory,
              condition: convertSingleCondition(memory.condition)
            }));
          }
          if (conditionItem.timer && conditionItem.timer.length > 0) {
            conditionItem.timer = conditionItem.timer.map(timer => ({
              ...timer,
              condition: convertSingleCondition(timer.condition)
            }));
          }
          return conditionItem;
        });
      }

      return formCopy;
    },
    initPlaceholderMapsFromRelations() {
      this.param_relations.forEach(item => {
        this.nameToPlaceholder.param[item.parameter_name] = item.sort_order;
      });

      this.derived_relations.forEach(item => {
        const derivedName = item.derived_name || item.parameter_name;
        this.nameToPlaceholder.derived[derivedName] = item.sort_order;
      });

      this.rule_relations.forEach(item => {
        this.nameToPlaceholder.rule[item.target_name] = item.sort_order;
      });
    },
    initPlaceholderMaps() {
      this.nameToPlaceholder = {
        param: {},
        derived: {},
        rule: {}
      };
    },
    async fetchParameterDetails() {
      try {
        const res = await getParameter({ project_id: this.$store.getters.project_id });
        this.paramDetails = res.data.map(param => ({
          id: param.id,
          parameter_name: param.parameter_name,
          type: param.type,
          isDerived: param.type == 'derived'
        }));
      } catch (err) {
        this.$message.error('获取参数信息失败，请刷新页面');
      }
    },
    async fetchDerivedParameterDetails() {
      try {
        const res = await getParameter({
          project_id: this.$store.getters.project_id,
          type: 'derived'
        });
        this.derivedDetails = res.data.map(param => ({
          id: param.id,
          derived_name: param.parameter_name,
          type: param.type
        }));
      } catch (err) {
        this.$message.error('获取派生参数信息失败，请刷新页面');
      }
    },
    async fetchRuleDetails() {
      try {
        const res = await getRules({ project_id: this.$store.getters.project_id });
        if (res.code === 2000 && res.data) {
          this.ruleDetails = res.data.map(rule => ({
            id: rule.id,
            rule_name: rule.name,
            guid: rule.guid
          }));
        }
      } catch (err) {
        this.$message.error('获取规则信息失败，请刷新页面');
      }
    },
    extractUsedItemsFromConditions(conditionForm) {
      const usedItems = [];
      const funcReg = /(\w+)\(([^)]+)\)/g;

      if (conditionForm.conditions && conditionForm.conditions.length > 0) {
        conditionForm.conditions.forEach((conditionItem, conditionIdx) => {
          if (conditionItem.condition) {
            let match;
            while ((match = funcReg.exec(conditionItem.condition)) !== null) {
              const [, functionType, name] = match;
              if (name.trim()) {
                usedItems.push({
                  functionType,
                  name: name.trim(),
                  source: `condition_${conditionIdx}`
                });
              }
            }
          }

          if (conditionItem.memory && conditionItem.memory.length > 0) {
            conditionItem.memory.forEach((memory, memIdx) => {
              if (memory.condition) {
                let match;
                while ((match = funcReg.exec(memory.condition)) !== null) {
                  const [, functionType, name] = match;
                  if (name.trim()) {
                    usedItems.push({
                      functionType,
                      name: name.trim(),
                      source: `condition_${conditionIdx}_memory_${memIdx}`
                    });
                  }
                }
              }
            });
          }

          if (conditionItem.timer && conditionItem.timer.length > 0) {
            conditionItem.timer.forEach((timer, timerIdx) => {
              if (timer.condition) {
                let match;
                while ((match = funcReg.exec(timer.condition)) !== null) {
                  const [, functionType, name] = match;
                  if (name.trim()) {
                    usedItems.push({
                      functionType,
                      name: name.trim(),
                      source: `condition_${conditionIdx}_timer_${timerIdx}`
                    });
                  }
                }
              }
            });
          }
        });
      }

      return Array.from(new Map(
        usedItems.map(item => [`${item.name}`, item])
      ).values());
    },
    async maintainRelations(usedItems) {
      this.operationLoading = true;
      try {
        for (const item of usedItems) {
          const { functionType, name } = item;
          let relationType = '';
          let detail = null;

          if (functionType.startsWith('param_')) {
            detail = this.paramDetails.find(param => param.parameter_name === name);
            if (!detail) {
              detail = this.derivedDetails.find(derived => derived.derived_name === name);
              if (detail) {
                relationType = 'derived';
              } else {
                this.$message.warning(`未找到参数「${name}」，请检查名称`);
                continue;
              }
            } else {
              relationType = detail.isDerived ? 'derived' : 'param';
            }
          } else if (functionType.startsWith('event_')) {
            detail = this.ruleDetails.find(rule => rule.rule_name === name);
            if (!detail) {
              this.$message.warning(`未找到规则「${name}」，请检查名称`);
              continue;
            }
            relationType = 'rule';
          } else {
            continue;
          }

          if (!detail) {
            console.warn(`未找到详情数据: ${name}`);
            continue;
          }

          let sortOrder = this.nameToPlaceholder[relationType][name];
          if (!sortOrder) {
            const maxOrder = this.getMaxPlaceholderOrder(relationType);
            sortOrder = `${relationType}_${maxOrder + 1}`;
            this.nameToPlaceholder[relationType][name] = sortOrder;
          }

          this.updateSingleRelation(relationType, functionType, name, sortOrder, detail);
        }
      } catch (error) {
        console.error('维护关联关系失败:', error);
      } finally {
        this.operationLoading = false;
      }
    },
    getMaxPlaceholderOrder(relationType) {
      let maxOrder = 0;
      const relationArray = this[`${relationType}_relations`];

      relationArray.forEach(item => {
        const match = item.sort_order.match(new RegExp(`^${relationType}_(\\d+)$`));
        if (match) {
          maxOrder = Math.max(maxOrder, Number(match[1]));
        }
      });
      return maxOrder;
    },
    updateSingleRelation(relationType, functionType, name, sortOrder, detail) {
      const relationArray = this[`${relationType}_relations`] || [];

      const fieldMap = {
        param: {
          idKey: 'parameter_id',
          nameKey: 'parameter_name',
          relationKey: 'parameter_relations'
        },
        derived: {
          idKey: 'related_derived_id',
          nameKey: 'derived_name',
          relationKey: 'derived_parameter_relations'
        },
        rule: {
          idKey: 'target_rule_id',
          nameKey: 'target_name',
          relationKey: 'rule_relations'
        }
      };

      const { idKey, nameKey } = fieldMap[relationType];

      const existingIndex = relationArray.findIndex(
        item => item[idKey] == detail.id
      );

      const relationItem = {
        id: null,
        function_type: functionType,
        sort_order: sortOrder,
        [idKey]: detail.id,
        [nameKey]: name
      };

      if (relationType === 'rule') {
        relationItem.target_guid = detail.guid;
      }

      if (existingIndex > -1) {
        relationArray.splice(existingIndex, 1, relationItem);
      } else {
        relationArray.push(relationItem);
      }

      this[`${relationType}_relations`] = [...relationArray];
    },
    cleanUnusedRelations(usedItems) {
      const usedKeys = new Set();

      usedItems.forEach(item => {
        const { functionType, name } = item;
        let detail = null;
        let relationType = '';

        if (functionType.startsWith('param_')) {
          detail = this.paramDetails.find(param => param.parameter_name === name);
          if (detail) {
            relationType = detail.isDerived ? 'derived' : 'param';
          } else {
            detail = this.derivedDetails.find(derived => derived.derived_name === name);
            if (detail) {
              relationType = 'derived';
            } else {
              return;
            }
          }
        } else if (functionType.startsWith('event_')) {
          detail = this.ruleDetails.find(rule => rule.rule_name === name);
          if (detail) {
            relationType = 'rule';
          } else {
            return;
          }
        }

        const idKeyMap = {
          param: 'parameter_id',
          derived: 'related_derived_id',
          rule: 'target_rule_id'
        };
        const idKey = idKeyMap[relationType];
        if (idKey && detail) {
          usedKeys.add(`${relationType}_${detail.id}`);
        }
      });

      ['param', 'derived', 'rule'].forEach(relationType => {
        const relationArray = this[`${relationType}_relations`] || [];
        const idKeyMap = {
          param: 'parameter_id',
          derived: 'related_derived_id',
          rule: 'target_rule_id'
        };
        const idKey = idKeyMap[relationType];

        const filtered = relationArray.filter(item => {
          const key = `${relationType}_${item[idKey]}`;
          return usedKeys.has(key);
        });

        this[`${relationType}_relations`] = filtered;
      });
    },
    checkComputeRule(rule, value, callback) {
      const errorMessage = checkCompute(value);
      if (errorMessage) {
        callback(new Error(errorMessage));
      } else {
        callback();
      }
    },
    checkBracketRule(rule, value, callback) {
      const errorMessage = checkBracket(value);
      if (errorMessage) {
        callback(new Error(errorMessage));
      } else {
        callback();
      }
    },
    async addCondition() {
      this.operationLoading = true;
      try {
        const newCondition = {
          condition: "",
          memory: [],
          timer: [],
          parameters: []
        };
        this.conditionalForm.conditions.push(newCondition);
        this.collapseNames.push(`condition-${this.conditionalForm.conditions.length - 1}`);
      } catch (error) {
        console.error('添加条件失败:', error);
        this.$message.error('添加条件失败，请重试');
      } finally {
        this.operationLoading = false;
      }
    },
    async removeCondition() {
      this.operationLoading = true;
      try {
        if (this.conditionalForm.conditions.length > 1) {
          this.conditionalForm.conditions.pop();
          this.collapseNames.pop();
        } else {
          this.$message.warning('至少保留一个条件项');
        }
      } catch (error) {
        console.error('删除条件失败:', error);
        this.$message.error('删除条件失败，请重试');
      } finally {
        this.operationLoading = false;
      }
    },
    async addMemory(conditionIndex) {
      this.operationLoading = true;
      try {
        const conditionItem = this.conditionalForm.conditions[conditionIndex];
        if (!conditionItem) return;

        if (!conditionItem.memory) {
          this.$set(conditionItem, 'memory', []);
        }

        conditionItem.memory.push({
          type: '',
          condition: '',
          key: Date.now() + Math.random()
        });
        this.$forceUpdate();
      } catch (error) {
        console.error('添加Memory失败:', error);
        this.$message.error('添加Memory失败，请重试');
      } finally {
        this.operationLoading = false;
      }
    },
    async deleteSingleMemory(conditionIndex, memoryIndex) {
      this.operationLoading = true;
      try {
        if (conditionIndex < 0 || conditionIndex >= this.conditionalForm.conditions.length) {
          console.warn('无效的条件索引:', conditionIndex);
          return;
        }

        const conditionItem = this.conditionalForm.conditions[conditionIndex];
        if (conditionItem && conditionItem.memory && memoryIndex >= 0 && memoryIndex < conditionItem.memory.length) {
          conditionItem.memory.splice(memoryIndex, 1);
          this.$forceUpdate();
        }
      } catch (error) {
        console.error('删除Memory失败:', error);
        this.$message.error('删除Memory失败，请重试');
      } finally {
        this.operationLoading = false;
      }
    },
    async deleteSingleTimer(conditionIndex, timerIndex) {
      this.operationLoading = true;
      try {
        if (conditionIndex < 0 || conditionIndex >= this.conditionalForm.conditions.length) {
          console.warn('无效的条件索引:', conditionIndex);
          return;
        }

        const conditionItem = this.conditionalForm.conditions[conditionIndex];
        if (conditionItem && conditionItem.timer && timerIndex >= 0 && timerIndex < conditionItem.timer.length) {
          conditionItem.timer.splice(timerIndex, 1);
          this.$forceUpdate();
        }
      } catch (error) {
        console.error('删除Timer失败:', error);
        this.$message.error('删除Timer失败，请重试');
      } finally {
        this.operationLoading = false;
      }
    },
    async clearAllMemory(conditionIndex) {
      this.operationLoading = true;
      try {
        const conditionItem = this.conditionalForm.conditions[conditionIndex];
        if (conditionItem) {
          this.$set(conditionItem, 'memory', []);
        }
      } catch (error) {
        console.error('清空Memory失败:', error);
        this.$message.error('清空Memory失败，请重试');
      } finally {
        this.operationLoading = false;
      }
    },
    async addTimer(conditionIndex) {
      this.operationLoading = true;
      try {
        const conditionItem = this.conditionalForm.conditions[conditionIndex];
        if (!conditionItem) return;

        if (!conditionItem.timer) {
          this.$set(conditionItem, 'timer', []);
        }

        conditionItem.timer.push({
          type: '',
          condition: '',
          key: Date.now() + Math.random()
        });
        this.$forceUpdate();
      } catch (error) {
        console.error('添加Timer失败:', error);
        this.$message.error('添加Timer失败，请重试');
      } finally {
        this.operationLoading = false;
      }
    },
    async clearAllTimer(conditionIndex) {
      this.operationLoading = true;
      try {
        const conditionItem = this.conditionalForm.conditions[conditionIndex];
        if (conditionItem) {
          this.$set(conditionItem, 'timer', []);
        }
      } catch (error) {
        console.error('清空Timer失败:', error);
        this.$message.error('清空Timer失败，请重试');
      } finally {
        this.operationLoading = false;
      }
    }
  }
};
</script>

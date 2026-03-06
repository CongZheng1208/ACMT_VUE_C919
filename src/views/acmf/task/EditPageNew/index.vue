<template>
  <!-- 顶部返回按钮区域：包裹在全局卡片内 -->
  <div>
    <div class="global-card"
         style="margin-bottom: 16px;">
      <div class="global-card-header">
        <div class="card-header-left">
          <i class="el-icon-s-operation card-icon"></i>
          <h2 class="card-title">TASK DETAILS</h2>
        </div>
      </div>
      <div class="global-card-body task-core-content">
        <el-form ref="form"
                 :model="form"
                 size="mini"
                 label-position="top"
                 label-width="100%"
                 class="task-el-form">
          <el-row> <!-- 采用 Element 栅格 gutter，替代手动间距 -->
            <!-- 左侧表单区域：占 8 列，包裹在卡片内提升层次感 -->
            <el-col :span="6">
              <!-- 基础表单项 -->
              <el-form-item label="Task Name"
                            prop="task_name"
                            class="task-form-item"
                            label-class-name="task-form-label">
                <div class="task-form-item-content">
                  <i class="el-icon-document property-form-icon"></i>
                  <el-input v-model="form.task_name"
                            size="mini"
                            class="task-input"
                            placeholder="Enter task name" />
                </div>
              </el-form-item>
              <el-form-item label="Task Type"
                            prop="task_type"
                            class="task-form-item"
                            label-class-name="task-form-label">
                <div class="task-form-item-content">
                  <i class="el-icon-menu property-form-icon"></i>
                  <el-select v-model="form.task_type"
                             size="mini"
                             @change="selectTaskChange"
                             class="task-select"
                             placeholder="Select task type">
                    <el-option v-for="item in optionsTask"
                               :key="item.value"
                               :label="item.label"
                               :value="item.value" />
                  </el-select>
                </div>
              </el-form-item>
              <!-- Parameter Recording Task 专属内容 -->
              <div v-show="form.task_type === 'Parameter Recording Task'"
                   class="task-type-content">
                <el-form-item label="Execution Limit"
                              prop="execution_limit"
                              class="task-form-item"
                              label-class-name="task-form-label">
                  <div class="task-form-item-content">
                    <i class="el-icon-time property-form-icon"></i>
                    <div class="task-input-unit-group">
                      <el-input-number v-model="form.execution_limit"
                                       :min="0"
                                       :max="4294967295"
                                       class="task-input-number" />
                      <span class="task-unit-text">times</span>
                    </div>
                  </div>
                </el-form-item>
                <el-form-item label="Task Record Rate"
                              prop="record_rate"
                              class="task-form-item"
                              label-class-name="task-form-label">
                  <div class="task-form-item-content">
                    <i class="el-icon-timer property-form-icon"></i>
                    <el-select v-model="form.record_rate"
                               class="task-select"
                               placeholder="Select record rate">
                      <el-option v-for="item in optionsRate"
                                 :key="item.value"
                                 :label="item.label"
                                 :value="item.value" />
                    </el-select>
                  </div>
                </el-form-item>
                <div v-show="form.record_rate !== 'Snapshot'"
                     class="task-sub-content">
                  <el-form-item label="Relative Start"
                                prop="start_time"
                                class="task-form-item"
                                label-class-name="task-form-label">
                    <div class="task-form-item-content">
                      <i class="el-icon-video-play property-form-icon"></i>
                      <div class="task-input-unit-group">
                        <el-input-number v-model="form.start_time"
                                         controls-position="right"
                                         :min="-60"
                                         :max="60"
                                         class="task-input-number" />
                        <span class="task-unit-text">seconds</span>
                      </div>
                    </div>
                  </el-form-item>
                  <el-form-item label="Relative Stop"
                                prop="stop_time"
                                class="task-form-item"
                                label-class-name="task-form-label">
                    <div class="task-form-item-content">
                      <i class="el-icon-video-pause property-form-icon"></i>
                      <div class="task-input-unit-group">
                        <el-input-number v-model="form.stop_time"
                                         controls-position="right"
                                         :min="-60"
                                         :max="60"
                                         class="task-input-number" />
                        <span class="task-unit-text">seconds</span>
                      </div>
                    </div>
                  </el-form-item>
                </div>
              </div>
              <!-- HMU Event Task 专属内容 -->
              <div v-show="form.task_type === 'HMU Event Task'"
                   class="task-type-content">
                <el-form-item label="Execution Limit"
                              prop="execution_limit"
                              class="task-form-item"
                              label-class-name="task-form-label">
                  <div class="task-form-item-content">
                    <i class="el-icon-time property-form-icon"></i>
                    <div class="task-input-unit-group">
                      <el-input-number v-model="form.execution_limit"
                                       :min="0"
                                       :max="4294967295"
                                       class="task-input-number" />
                      <span class="task-unit-text">times</span>
                    </div>
                  </div>
                </el-form-item>
                <el-form-item label="HMU Event"
                              prop="hmu_event_type"
                              class="task-form-item"
                              label-class-name="task-form-label">
                  <div class="task-form-item-content">
                    <i class="el-icon-bell property-form-icon"></i>
                    <el-select v-model="form.hmu_event_type"
                               class="task-select"
                               placeholder="Select HMU event">
                      <el-option v-for="item in optionsEvent"
                                 :key="item.value"
                                 :label="item.label"
                                 :value="item.value" />
                    </el-select>
                  </div>
                </el-form-item>
                <el-form-item v-show="form.hmu_event_type !== 'HOSTED_ANALYTIC'"
                              label="ACARS Report"
                              class="task-form-item"
                              label-class-name="task-form-label">
                  <div class="task-form-item-content">
                    <i class="el-icon-reading property-form-icon"></i>
                    <el-autocomplete v-model="searchAcarsReport"
                                     class="task-autocomplete"
                                     :fetch-suggestions="fetchAcarsSuggestions"
                                     placeholder="Please select the acars report"
                                     @select="selectAcarsReport"
                                     :clearable="true" />
                  </div>
                </el-form-item>
              </div>
            </el-col>
            <!-- 右侧拖拽卡片区域：占 18 列，包裹在卡片内 -->
            <el-col :span="18">
              <div v-show="form.task_type === 'Parameter Recording Task'"
                   class="task-right-table-container global-subcard"
                   style="height: 100%;">
                <!-- 核心修改1：调整header布局为两端对齐，输入框居右且Icon嵌入内部 -->
                <div class="global-card-header task-table-header"
                     style="padding: 8px 20px;">
                  <div class="card-header-left task-table-header-left">
                    <i class="el-icon-s-grid card-icon"></i>
                    <h3 class="card-title"
                        style="font-size: 16px;">Ordered Task List</h3>
                    <div class="task-stats"> Total: {{ filteredParameterList.length }} </div>
                  </div>
                  <!-- 输入框移到右侧，Icon嵌入输入框内部 -->
                  <div class="task-table-header-right">
                    <el-autocomplete v-model="searchParameterQuery"
                                     class="task-autocomplete task-parameter-autocomplete"
                                     :fetch-suggestions="fetchParameterSuggestions"
                                     placeholder="Please select the parameter"
                                     @select="selectParameter"
                                     style="width: 450px !important;"
                                     :clearable="true">
                      <!-- Icon嵌入输入框内部 -->
                      <template #prefix>
                        <i class="el-icon-circle-plus-outline property-form-icon input-prefix-icon"></i>
                      </template>
                    </el-autocomplete>
                  </div>
                </div>
                <div class="global-card-body task-right-table-content">
                  <!-- 替换表格为拖拽卡片容器 -->
                  <el-form-item class="task-table-item">
                    <!-- 空状态提示 -->
                    <div v-if="filteredParameterList.length === 0"
                         class="empty-task-tip">
                      <span class="g-text-tail-regular">No parameters added yet</span>
                    </div>
                    <!-- 拖拽容器：固定70vh高度，超出滚动 -->
                    <div v-else
                         class="task-drag-wrapper"
                         @dragover="handleDragOver"
                         @drop="handleDrop">
                      <!-- 名称筛选输入框 -->
                      <!-- <div class="task-filter-wrapper">
                        <el-input v-model="filterName"
                                  placeholder="Filter by name"
                                  size="small"
                                  class="task-table-filter-input">
                          <template #prefix>
                            <i class="el-icon-search property-form-icon input-prefix-icon"></i>
                          </template>
                        </el-input>
                      </div> -->
                      <!-- 拖拽卡片列表 -->
                      <!-- 拖拽卡片列表 -->
                      <div v-for="(param, index) in filteredParameterList"
                           :key="param.guid || index"
                           class="task-card"
                           :draggable="true"
                           @dragstart="handleDragStart(index)"
                           @dragend="handleDragEnd"
                           :class="{
                            'task-card-dragging': draggingIndex === index,
                            'task-card-highlighted': highlightedIndex === index
                          }">
                        <!-- 排序序号 -->
                        <div class="task-card-sort"
                             v-if="!param.showPositionInput">
                          <i
                             :class="param.type === 'parameter' ? 'el-icon-menu drag-handle' : 'el-icon-s-data drag-handle'"></i>
                          <!-- 点击排序序号触发显示位置调整区域 -->
                          <span class="sort-order-text"
                                @click="togglePositionInput(index)"
                                :class="{ 'sort-order-clickable': true }"> {{ index + 1 }} </span>
                        </div>
                        <!-- 位置输入框 - 条件显示 + 动画效果 -->
                        <div class="task-card-position"
                             v-if="param.showPositionInput"
                             :class="{ 'position-input-visible': param.showPositionInput }">
                          <el-input-number v-model="param.positionInput"
                                           controls-position="right"
                                           :min="1"
                                           :max="filteredParameterList.length"
                                           size="mini"
                                           placeholder="Pos"
                                           class="task-position-input" />
                          <el-button icon="el-icon-check"
                                     class="global-operation-btn primary position-confirm-btn"
                                     @click="moveItem(index, param.positionInput)"></el-button>
                        </div>
                        <!-- 参数名称 -->
                        <div class="task-card-name"> {{ param.name }} </div>
                        <!-- Format类型 -->
                        <div class="task-card-format"> {{ param.format_type || '-' }} </div>
                        <!-- 操作按钮 -->
                        <div class="task-card-actions">
                          <!-- up按钮：第一行时禁用 -->
                          <el-button icon="el-icon-top"
                                     class="global-operation-btn primary"
                                     small
                                     @click="upItem(index)"
                                     size="mini"
                                     :disabled="index === 0">
                          </el-button>
                          <!-- down按钮：最后一行时禁用 -->
                          <el-button icon="el-icon-bottom"
                                     class="global-operation-btn primary"
                                     @click="downItem(index)"
                                     size="mini"
                                     :disabled="index === filteredParameterList.length - 1">
                          </el-button>
                          <el-button class="global-operation-btn danger"
                                     small
                                     icon="el-icon-delete"
                                     @click="removeItem(index)"
                                     size="mini">
                          </el-button>
                        </div>
                      </div>
                      <!-- 底部统计 -->
                      <!-- <div class="task-stats"> Total parameters: {{ filteredParameterList.length }} </div> -->
                    </div>
                  </el-form-item>
                </div>
              </div>
            </el-col>
          </el-row>
        </el-form>
      </div>
    </div>
    <div class="global-page-tail-right">
      <div class="tail-content-wrapper">
        <div class="tail-left-content">
        </div>
        <div class="tail-btn-group">
          <el-button size="mini"
                     type="primary"
                     icon="el-icon-circle-check"
                     @click="submitTaskName"
                     class="global-btn-add">Save</el-button>
          <el-button size="mini"
                     type="info"
                     icon="el-icon-circle-close"
                     @click="returnToTasks"
                     class="global-btn-cancel">Cancel</el-button>
        </div>
      </div>
    </div>
    <!-- 弹窗：优化样式，贴合全局主题 -->
    <el-dialog :title="dialogTitle"
               :visible.sync="dialogVisible"
               size="mini"
               class="task-dialog">
      <div class="task-dialog-content">
        <div class="task-form-item-content">
          <i class="el-icon-position property-form-icon"></i>
          <el-input-number v-model="dialogInputValue"
                           size="mini"
                           :min="1"
                           :max="4294967295"
                           placeholder="Input position"
                           class="task-input-number" />
        </div>
      </div>
      <span slot="footer"
            class="dialog-footer">
        <el-button @click="dialogVisible = false"
                   class="task-dialog-btn">Cancel</el-button>
        <el-button type="primary"
                   @click="savePosition"
                   class="task-dialog-btn">Save</el-button>
      </span>
    </el-dialog>
  </div>
</template>
<style scoped>
/* 页面全局样式 */
.task-edit-page {
  padding: 16px 20px;
  box-sizing: border-box;
  min-height: 93vh;
  background-color: rgba(245, 247, 250, 0.8);
}

/* 核心内容区域布局 */
.task-core-content {
  height: 100%;
  padding: 2vh;
  overflow: hidden;
}

.task-el-form {
  height: 100%;
  width: 100%;
}

/* 左侧表单区域 */
.task-form-item {
  margin-bottom: 20px !important;
  width: 100%;
  max-width: 450px;
}

.task-form-label {
  font-size: 14px !important;
  font-weight: 600 !important;
  color: #4B5FC1 !important;
  margin-bottom: 8px !important;
  display: flex;
  align-items: center;
  gap: 4px;
}

/* 表单icon样式：统一大小+主题色 */
.property-form-icon {
  font-size: 16px;
  color: #4B5FC1;
  width: 20px;
  text-align: center;
  text-shadow: 0 1px 2px rgba(75, 95, 193, 0.1);
}

.task-form-item-content {
  display: flex;
  align-items: center;
  width: 100%;
}

/* 输入组件统一样式 */
.task-input,
.task-select,
.task-input-number,
.task-autocomplete {
  width: 100% !important;
  /* max-width: 20vh; */
  border-radius: 6px !important;
  border-color: rgba(75, 95, 193, 0.2) !important;
  transition: all 0.3s ease;
}

.task-parameter-autocomplete {
  width: 100% !important;
  /* 占父容器80%宽度 */
  max-width: 800px !important;
  /* 限制最大宽度，防止过宽 */
}

/* 单位组样式 */
.task-input-unit-group {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  max-width: 380px;
}

.task-unit-text {
  font-weight: 500;
  color: #606266;
  font-size: 13px;
  white-space: nowrap;
}

/* 任务类型专属内容间距 */
.task-type-content {
  margin-top: 8px;
  padding-top: 16px;
  border-top: 1px dashed rgba(75, 95, 193, 0.3);
}

.task-sub-content {
  margin-top: 8px;
  padding-left: 12px;
  border-left: 2px solid rgba(75, 95, 193, 0.2);
}

/* 表格相关样式 - 替换为拖拽卡片样式 */
.task-table-item {
  margin-bottom: 0 !important;
}

/* 空任务提示 */
.empty-task-tip {
  padding: 20px;
  background-color: rgba(248, 249, 250, 0.8);
  border-radius: 6px;
  text-align: center;
  margin-top: 8px;
  height: 70vh;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #666;
}

/* 拖拽容器样式 - 固定70vh高度，强制滚动 */
.task-drag-wrapper {
  width: 100%;
  height: 70vh !important;
  /* 强制固定70vh高度 */
  max-height: 70vh !important;
  overflow-y: auto !important;
  /* 超出部分滚动 */
  overflow-x: hidden !important;
  box-sizing: border-box;
  padding: 8px;
  border-radius: 6px;
  border: 1px solid rgba(75, 95, 193, 0.1);
  background-color: rgba(248, 249, 250, 0.5);
  flex-shrink: 0;
  /* 防止flex布局压缩高度 */
}

/* 筛选输入框容器 */
.task-filter-wrapper {
  margin-bottom: 12px;
  padding: 0 4px;
}

/* 任务卡片样式 */
.task-card {
  display: flex;
  align-items: center;
  padding: 12px 16px;
  margin-bottom: 8px;
  background-color: #fff;
  border-radius: 6px;
  box-shadow: 0 2px 4px rgba(75, 95, 193, 0.1);
  transition: all 0.3s ease;
  cursor: grab;
  border-left: 3px solid transparent;
}

.task-card:hover {
  box-shadow: 0 4px 8px rgba(75, 95, 193, 0.15);
  border-left-color: #4B5FC1;
}

/* 拖拽中的卡片样式 */
.task-card-dragging {
  opacity: 0.8;
  cursor: grabbing;
  box-shadow: 0 4px 12px rgba(75, 95, 193, 0.2);
  transform: scale(1.01);
  background-color: #f8f9ff;
}

/* 拖拽/调整位置后的高亮样式 */
.task-card-highlighted {
  background-color: #f0f2ff;
  /* 淡蓝色背景 */
  border-left-color: #4B5FC1;
  /* 主题色边框 */
  box-shadow: 0 4px 12px rgba(75, 95, 193, 0.2);
  animation: highlightPulse 2s ease-out;
}

/* 高亮动画 */
@keyframes highlightPulse {
  0% {
    background-color: #e6ecff;
    box-shadow: 0 4px 12px rgba(75, 95, 193, 0.3);
  }

  50% {
    background-color: #f0f2ff;
    box-shadow: 0 4px 12px rgba(75, 95, 193, 0.2);
  }

  100% {
    background-color: #fff;
    box-shadow: 0 2px 4px rgba(75, 95, 193, 0.1);
  }
}

/* 排序序号区域 */
.task-card-sort {
  display: flex;
  align-items: center;
  width: 80px;
  justify-content: center;
  color: #4B5FC1;
  font-weight: 500;
}

/* 拖拽手柄图标 */
.drag-handle {
  margin-right: 6px;
  cursor: grab;
  color: #7882c4;
}

/* 参数名称区域 */
.task-card-name {
  flex: 1;
  padding: 0 16px;
  font-size: 14px;
  color: #333;
  font-weight: 500;
  min-width: 180px;
}

/* Format类型区域 */
/* .task-card-format {
  width: 150px;
  text-align: center;
  color: #666;
  font-size: 13px;
} */

.task-card-format {
  width: 180px;
  text-align: center;
  color: #606266;
  font-size: 13px;
  background-color: #f5f7fa;
  padding: 4px 8px;
  border-radius: 4px;
}

/* Type类型区域 */
.task-card-type {
  width: 80px;
  text-align: center;
  color: #666;
  font-size: 13px;
}

/* 位置输入框区域 */
.task-card-position {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 140px;
  padding: 0 8px;
}

.position-confirm-btn {
  padding: 0;
  width: 28px;
  height: 28px;
  display: flex;
  align-items: center;
  justify-content: center;
}

/* 操作按钮区域 */
.task-card-actions {
  display: flex;
  gap: 8px;
  padding-left: 8px;
}

/* 排序值文本样式 */
.sort-order-text {
  color: #4B5FC1;
  font-weight: 500;
  font-size: 14px;
}

/* 任务统计信息 */
.task-stats {
  /* padding: 12px 16px; */
  text-align: right;
  color: #666;
  font-size: 13px;
  border-top: 1px solid rgba(75, 95, 193, 0.1);

}

/* 表格筛选输入框 */
.task-table-filter-input {
  width: 180px !important;
  border-radius: 6px !important;
}

/* 位置输入框 */
.task-position-input {
  width: 80px !important;
}

/* 核心修改1：表格header布局样式 - 两端对齐 */
.task-table-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
  box-sizing: border-box;
}

.task-table-header-left {
  display: flex;
  align-items: center;
  gap: 8px;
}

.task-table-header-right {
  flex-shrink: 0;
  /* 防止输入框被挤压 */
}

/* 核心修改1：输入框内部Icon样式 */
::v-deep .input-prefix-icon {
  margin: 8px;
  font-size: 14px;
  color: #4B5FC1;
}

/* 按钮样式优化 */
.rounded-button {
  border-radius: 50%;
  width: 24px;
  height: 24px;
  padding: 0;
  display: flex;
  justify-content: center;
  align-items: center;
  transition: all 0.2s ease;
}

.task-table-btn:hover {
  transform: scale(1.05);
  box-shadow: 0 2px 4px rgba(75, 95, 193, 0.2);
}

.task-operate-btn {
  margin-right: 16px;
  border-radius: 6px !important;
}

/* 底部操作栏优化：沿用全局卡片，去除 fixed 带来的遮挡问题 */
.pageTail {
  display: flex;
  align-items: center;
  background-color: white;
  padding: 8px 20px;
  border-radius: 8px;
  height: auto;
  border: 1px solid rgba(75, 95, 193, 0.1);
  box-sizing: border-box;
  position: relative;
  z-index: 10;
  margin-bottom: 16px;
}

/* 弹窗样式优化 */
.task-dialog {
  --el-dialog-header-text-color: #4B5FC1;
  --el-dialog-border-color: rgba(75, 95, 193, 0.2);
}

.task-dialog-content {
  padding: 8px 0;
}

.task-dialog-btn {
  border-radius: 6px !important;
}

/* 聚焦状态样式 */
::v-deep .task-input:focus-within .el-input__inner,
::v-deep .task-select:focus-within .el-input__inner,
::v-deep .task-input-number:focus-within .el-input__inner,
::v-deep .task-autocomplete:focus-within .el-input__inner {
  border-color: #4B5FC1 !important;
  box-shadow: 0 0 0 2px rgba(75, 95, 193, 0.1) !important;
  outline: none;
}

/* 下拉框选项悬浮样式 */
::v-deep .el-select-dropdown__item:hover {
  background-color: rgba(75, 95, 193, 0.05) !important;
  color: #4B5FC1 !important;
}

/* 响应式适配 */
@media (max-width: 1200px) {
  .task-form-item {
    max-width: 100%;
  }

  .task-parameter-autocomplete {
    max-width: 100% !important;
  }

  /* 响应式调整拖拽卡片布局 */
  .task-card {
    flex-wrap: wrap;
  }

  .task-card-sort {
    width: 100%;
    margin-bottom: 8px;
    justify-content: flex-start;
  }

  .task-card-name {
    width: 100%;
    padding: 0 0 8px 0;
    min-width: auto;
  }

  .task-card-format {
    width: 48%;
    text-align: left;
    padding: 0 0 8px 0;
  }

  .task-card-type {
    width: 48%;
    text-align: right;
    padding: 0 0 8px 0;
  }

  .task-card-position {
    width: 100%;
    padding: 0 0 8px 0;
  }

  .task-card-actions {
    width: 100%;
    justify-content: flex-end;
  }
}

@media (max-width: 768px) {
  .task-edit-page {
    padding: 8px 12px;
  }

  .task-table-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }

  /* 小屏幕下依然保持70vh高度 */
  .task-drag-wrapper {
    height: 70vh !important;
    max-height: 70vh !important;
    min-height: 280px;
    /* 最小高度保障 */
  }

  .empty-task-tip {
    height: 70vh !important;
    min-height: 280px;
  }
}

/* ===== 排序序号点击样式 ===== */
.sort-order-clickable {
  cursor: pointer;
  position: relative;
}

.sort-order-clickable:hover {
  color: #4B5FC1;
  text-decoration: underline;
}

/* 添加上小箭头提示可点击 */
.sort-order-clickable::after {
  content: '';
  display: inline-block;
  width: 0;
  height: 0;
  margin-left: 4px;
  border-left: 3px solid transparent;
  border-right: 3px solid transparent;
  border-top: 3px solid #7882c4;
  vertical-align: middle;
  transition: all 0.2s ease;
}

.sort-order-clickable:hover::after {
  border-top-color: #4B5FC1;
}

/* ===== 位置输入框动画样式 ===== */
.task-card-position {
  /* 原有样式保留，新增以下 */
  display: none;
  /* 默认隐藏 */
  opacity: 0;
  transform: translateX(10px);
  transition: all 0.2s ease;
  /* 提升层级 */
  z-index: 10;
  background-color: #fff;
  padding: 4px 8px;
  border-radius: 4px;
  box-shadow: 0 2px 8px rgba(75, 95, 193, 0.1);
}

/* 显示状态 */
.position-input-visible {
  display: flex !important;
  opacity: 1;
  transform: translateX(0);
}

/* ===== 优化卡片布局，释放更多空间 ===== */
.task-card {
  /* 原有样式保留，新增 */
  position: relative;
}

.task-card-name {
  flex: 1;
  /* 占满剩余空间 */
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  min-width: unset;
  /* 移除最小宽度限制 */
}

.task-card-format {
  flex-shrink: 0;
  /* 不被挤压 */
  width: auto;
  /* 自适应宽度 */
  padding: 0 12px;
}

/* 响应式适配调整 */
@media (max-width: 1200px) {
  .position-input-visible {
    width: 100%;
    margin-top: 8px;
    justify-content: flex-start;
  }
}
</style>
<script>
import { getParameter } from '@/api/parameterDistinctInfo.js'
import { getTasks, addTask, updateTask, deleteTask, taskChange } from '@/api/task.js'
import { getAcars } from '@/api/acarsInfo.js'
import { getAcarsFormat } from '@/api/acarsFormat'

export default {
  components: {},
  data() {
    return {
      form: {
        acars_report: {},
        execution_limit: 0,
        fault: null,
        guid: '',
        hmu_event_type: null,
        id: '',
        modifier_name: null,
        parameter: [],
        record_rate: null,
        start_time: 0,
        stop_time: 0,
        task_name: '',
        task_type: '',
        project: this.$store.getters.project_id
      },

      // 所有的任务种类名
      optionsTask: [
        { value: 'Parameter Recording Task', label: 'Parameter Recording Task' },
        { value: 'HMU Event Task', label: 'HMU Event Task' }
      ],

      optionsEvent: [
        { value: 'AMIF_OPEN_REPORT', label: 'AMIF_OPEN_REPORT' },
        { value: 'AMIF_CLOSE_REPORT', label: 'AMIF_CLOSE_REPORT' },
        { value: 'HOSTED_ANALYTIC', label: 'HOSTED_ANALYTIC' }
      ],

      optionsRate: [
        { value: 'Snapshot', label: 'Snapshot' },
        { value: '1', label: '1Hz' },
        { value: '2', label: '2Hz' },
        { value: '4', label: '4Hz' },
        { value: '8', label: '8Hz' },
        { value: '16', label: '16Hz' }
      ],

      parameterList: [],
      filterName: "", // 筛选输入框的模型
      FormattoNameDict: {},
      formatTypeDict: {},
      searchParameterQuery: '',
      searchAcarsReport: '',

      dialogVisible: false, // 控制对话框的显示
      dialogInputValue: null, // 控制输入框的值
      selectedRow: null, // 选中的行
      dialogTitle: 'Set Position', // 对话框标题

      // 新增：拖拽相关状态
      draggingIndex: -1, // 当前拖拽的索引
      dragSourceIndex: -1, // 拖拽源索引
      highlightedIndex: -1 // 高亮显示的索引（操作过的parameter）
    }
  },

  created() {
    const storedProjectId = sessionStorage.getItem('project_id');
    if (storedProjectId) {
      this.$store.dispatch('user/setProject', storedProjectId);
    }
  },

  mounted() {
    this.fetchData();
  },

  computed: {
    filteredParameterList() {
      if (!this.filterName) {
        return this.parameterList;
      }
      const filter = this.filterName.toLowerCase();
      return this.parameterList.filter(item => item.name.toLowerCase().includes(filter));
    }
  },

  // 关键：监听 parameterList 的变化，自动更新 order
  watch: {
    parameterList: {
      deep: true, // 深度监听数组内对象的变化
      handler() {
        this.updateOrder(); // 触发排序逻辑
      }
    }
  },

  methods: {
    // 核心方法：重新计算所有对象的 order（从1开始递增）
    updateOrder() {
      this.parameterList.forEach((item, index) => {
        item.order = index + 1; // order 从1开始
      });
    },


    async getAcarsName(globalGuid) {
      try {
        const acarsRes = await getAcars({ global_guid: globalGuid });
        return acarsRes.data && acarsRes.data[0].name || '';
      } catch (error) {
        console.error("获取 ACARS 名称失败:", error);
        return '';
      }
    },

    savePosition() {
      if (this.selectedRow) {
        this.selectedRow.positionInput = this.dialogInputValue;
      }
      this.dialogVisible = false;
    },

    returnToTasks() {
      this.$router.push({
        name: 'Task',
        query: {
          currentPage: this.$route.params.currentPage,
          pageSize: this.$route.params.pageSize
        }
      })
    },

    submitTaskName() {
      const currentTaskId = this.$route.query.index;
      const isEditMode = currentTaskId !== -1;

      this.form['parameters'] = this.parameterList

      const taskAction = isEditMode ?
        updateTask(this.form) :
        addTask(this.form);

      taskAction.then(res => {
        this.$router.push({ name: 'Task' });
      }).catch(error => {
        console.log(error);
      });
    },

    selectTaskChange() {
      console.log(this.selectTaskName)
    },
    // 新增：切换位置输入框显示/隐藏
    togglePositionInput(index) {
      // 先关闭所有其他参数的位置输入框
      this.parameterList.forEach((param, i) => {
        if (i !== index) {
          param.showPositionInput = false;
        }
      });
      // 切换当前参数的输入框状态
      this.parameterList[index].showPositionInput = !this.parameterList[index].showPositionInput;
      // 如果是显示状态，自动填充当前排序值到输入框
      if (this.parameterList[index].showPositionInput) {
        this.parameterList[index].positionInput = index + 1;
      }
    },

    // 修改：selectParameter 方法 - 添加showPositionInput初始化
    selectParameter(item) {
      const exists = this.parameterList.some(param => param.guid == item.guid);
      if (exists) {
        this.$message({
          message: 'The parameter is already in the list.',
          type: 'warning'
        });
        return;
      }
      this.searchParameterQuery = item.value;
      // 新增 showPositionInput 字段，默认隐藏
      this.parameterList.push({
        ...item,
        showPositionInput: false // 默认隐藏位置输入框
      });

      this.$message({
        message: `The parameter "${item.name}" is successfully added to the list.`,
        type: 'success'
      });
    },

    // 修改：fetchData 方法 - 初始化参数列表时添加showPositionInput
    async fetchData() {
      const NO_ID = -1;
      const projectId = this.$store.getters.project_id;

      try {
        const formatRes = await getAcarsFormat({});

        const parameterRes = await getParameter({ project_id: projectId });

        if (this.$route.params.index !== NO_ID) {
          const taskRes = await getTasks({
            project_id: projectId,
            id: this.$route.query.index
          });
          const taskData = taskRes.data && taskRes.data[0];
          if (!taskData) {
            console.warn("任务数据为空");
            return;
          }
          this.form = taskData;

          // 处理 ACARS 报告
          this.searchAcarsReport = this.form['acars_report'] && this.form['acars_report']["value"] || '';

          // 处理参数列表（加载后触发排序）
          try {
            // 初始化时添加showPositionInput字段
            this.parameterList = (this.form['parameters'] || []).map(param => ({
              ...param,
              showPositionInput: false, // 默认隐藏
              positionInput: '' // 初始化位置输入框
            }));
            this.updateOrder(); // 初始化时手动触发一次排序
          } catch (error) {
            console.error("参数解析失败:", error);
            this.parameterList = [];
          }

          console.log("parameterList is", this.parameterList)
        }
      } catch (error) {
        console.error("数据获取失败:", error);
      }
    },

    // 修改：moveItem 方法 - 完成后关闭输入框
    moveItem(currentIndex, positionInput) {
      const moveToIndex = parseInt(positionInput) - 1;
      if (moveToIndex >= 0 && moveToIndex < this.parameterList.length) {
        const itemToMove = this.parameterList.splice(currentIndex, 1)[0];
        this.parameterList.splice(moveToIndex, 0, itemToMove);

        // 设置高亮显示，提示用户操作的参数
        this.highlightedIndex = moveToIndex;
        // 3秒后自动取消高亮
        setTimeout(() => {
          this.highlightedIndex = -1;
        }, 2000);

        // 关闭位置输入框
        itemToMove.showPositionInput = false;

      } else {
        this.$message.error('Invalid position input');
      }
    },



    async fetchAcarsSuggestions(query, callback) {
      if (query) {
        try {
          getAcars({ name: this.searchAcarsReport }).then((res) => {
            const suggestions = res.data.map(item => ({
              id: item.id,
              value: item.name,
              name: item.name,
              guid: item.global_guid
            }));
            callback(suggestions)
          })
        } catch (error) {
          console.error('Error fetching task:', error);
          callback([]);
        }
      } else {
        callback([]);
      }
    },

    selectAcarsReport(item) {
      this.searchAcarsReport = item.value;
      this.form['acars_report'] = item
    },

    async fetchParameterSuggestions(query, callback) {
      if (query) {
        try {
          getParameter({
            parameter_name: this.searchParameterQuery,
            project_id: this.$store.getters.project_id
          }).then((res) => {
            const suggestions = res.data.map(item => ({
              value: item.parameter_name,
              parameter_id: item.id,
              name: item.parameter_name,
              guid: item.global_guid,
              type: item.type,
              format_type: item.format_type,
              order: 0, // 初始化 order 为 0（添加后会被 updateOrder 覆盖）
              positionInput: '' // 初始化位置输入框
            }));
            // console.log("suggestions:", suggestions)
            callback(suggestions)
          })
        } catch (error) {
          console.error('Error fetching task:', error);
          callback([]);
        }
      } else {
        callback([]);
      }
    },



    // 删除元素后自动触发排序（watch 会监听到变化）
    removeItem(index) {
      this.parameterList.splice(index, 1); // 删除后 watch 触发 updateOrder
      // 清除高亮
      this.highlightedIndex = -1;
    },

    // 下移后自动触发排序
    downItem(index) {
      if (index < this.parameterList.length - 1) {
        const temp = this.parameterList[index + 1];
        this.$set(this.parameterList, index + 1, this.parameterList[index]);
        this.$set(this.parameterList, index, temp);

        // 设置高亮显示，提示用户操作的参数
        this.highlightedIndex = index + 1;
        // 3秒后自动取消高亮
        setTimeout(() => {
          this.highlightedIndex = -1;
        }, 2000);
      }
    },

    // 上移后自动触发排序
    upItem(index) {
      if (index > 0) { // 修复：防止 index 为 0 时越界
        const temp = this.parameterList[index - 1];
        this.$set(this.parameterList, index - 1, this.parameterList[index]);
        this.$set(this.parameterList, index, temp);

        // 设置高亮显示，提示用户操作的参数
        this.highlightedIndex = index - 1;
        // 3秒后自动取消高亮
        setTimeout(() => {
          this.highlightedIndex = -1;
        }, 2000);
      }
    },

    // ===== 新增：拖拽相关方法 =====
    // 开始拖拽
    handleDragStart(index) {
      this.draggingIndex = index;
      this.dragSourceIndex = index;
      // 设置拖拽数据（可选）
      event.dataTransfer.setData('text/plain', index);
      // 设置拖拽效果
      event.dataTransfer.effectAllowed = 'move';
    },

    // 拖拽结束
    handleDragEnd() {
      this.draggingIndex = -1;
    },

    // 拖拽经过容器
    handleDragOver(event) {
      // 阻止默认行为，允许drop
      event.preventDefault();
      event.dataTransfer.dropEffect = 'move';
    },

    // 放置拖拽元素
    handleDrop(event) {
      event.preventDefault();

      // 获取目标元素
      const targetElement = event.target.closest('.task-card');
      if (!targetElement) return;

      // 获取目标索引
      const targetIndex = Array.from(targetElement.parentElement.children).indexOf(targetElement);
      // 排除筛选输入框和统计行
      if (targetElement.classList.contains('task-filter-wrapper') ||
        targetElement.classList.contains('task-stats')) {
        return;
      }

      // 如果拖拽源和目标相同，不处理
      if (this.dragSourceIndex === targetIndex) {
        this.draggingIndex = -1;
        this.dragSourceIndex = -1;
        return;
      }

      // 执行拖拽排序
      const draggedItem = this.parameterList[this.dragSourceIndex];
      // 删除源位置的项
      this.parameterList.splice(this.dragSourceIndex, 1);
      // 插入到目标位置
      this.parameterList.splice(targetIndex, 0, draggedItem);

      // 设置高亮显示，提示用户拖拽的参数
      this.highlightedIndex = targetIndex;
      // 3秒后自动取消高亮
      setTimeout(() => {
        this.highlightedIndex = -1;
      }, 2000);

      // 重置拖拽状态
      this.draggingIndex = -1;
      this.dragSourceIndex = -1;
    }
  }
}
</script>

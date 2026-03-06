<template>
  <div class="collapse-panel-wrapper">
    <!-- 折叠头部：整行可点击，提升交互便捷性 -->
    <div class="collapse-header g-flex g-flex-between g-align-center"
         @click="selectAcarsInfo()">
      <div class="header-left g-flex g-align-center">
        <!-- 折叠/展开图标：带过渡动画，贴合全局色调 -->
        <i class="collapse-icon"
           :class="[isCollapsed ? 'el-icon-arrow-right' : 'el-icon-arrow-down']"></i>
        <!-- 标题：复用全局文字样式，提升层级 -->
        <span class="header-title g-text-title">{{ title }}</span>
      </div>
    </div>
    <!-- 折叠内容：带过渡动画，贴合全局卡片质感 -->
    <div class="collapse-content-wrapper"
         v-show="!isCollapsed">
      <div class="collapse-content global-card-body">
        <el-form :model="form"
                 label-position="top"
                 label-width="180px"
                 class="g-w-100">
          <el-row class="g-flex g-gap-24"> <!-- 加大左右列间距，更舒展 -->
            <el-col :span="6"
                    class="form-col-left">
              <el-form-item class="form-item">
                <template #label>
                  <span class="form-label-with-icon">
                    <i class="el-icon-user form-label-icon"></i> Name </span>
                </template>
                <el-input v-model="form.name"
                          placeholder="Please enter the name"
                          class="g-w-300"></el-input>
              </el-form-item>
              <el-form-item class="form-item">
                <template #label>
                  <span class="form-label-with-icon">
                    <i class="el-icon-open form-label-icon"></i> Enable Report </span>
                </template>
                <el-switch v-model="form.enable_report"
                           active-color="#5A6ED0"
                           inactive-color="#b0b8d4"></el-switch>
              </el-form-item>
              <el-form-item class="form-item">
                <template #label>
                  <span class="form-label-with-icon">
                    <i class="el-icon-document form-label-icon"></i> Prefix </span>
                </template>
                <el-input v-model="form.prefix"
                          placeholder="Please enter the prefix"
                          class="g-w-300"></el-input>
              </el-form-item>
              <el-form-item class="form-item">
                <template #label>
                  <span class="form-label-with-icon">
                    <i class="el-icon-tickets form-label-icon"></i> Report ID </span>
                </template>
                <el-select v-model="form.report_id"
                           placeholder="Please select the report id"
                           clearable
                           class="g-w-300">
                  <el-option v-for="id in reportIdOptions"
                             :key="id"
                             :label="id.toString()"
                             :value="id.toString()">
                  </el-option>
                </el-select>
              </el-form-item>
              <el-form-item class="form-item">
                <template #label>
                  <span class="form-label-with-icon">
                    <i class="el-icon-open form-label-icon"></i> Exceedance Report </span>
                </template>
                <el-switch v-model="form.exceedance_report"
                           active-color="#5A6ED0"
                           inactive-color="#b0b8d4"></el-switch>
              </el-form-item>
              <!-- 超出报告相关表单 -->
              <div v-if="form.exceedance_report"
                   class="exceedance-form g-mt-10">
                <el-form-item class="form-item">
                  <template #label>
                    <span class="form-label-with-icon">
                      <i class="el-icon-search form-label-icon"></i> Input Parameter Name </span>
                  </template>
                  <el-autocomplete v-model="searchQuery"
                                   class="g-w-300"
                                   :fetch-suggestions="fetchSuggestions"
                                   placeholder="Please enter the exceedance_parameter"
                                   @select="selectParameter"
                                   :clearable="true" />
                </el-form-item>
                <el-form-item class="form-item">
                  <template #label>
                    <span class="form-label-with-icon">
                      <i class="el-icon-location form-label-icon"></i> Engine Location </span>
                  </template>
                  <el-select v-model="form.engine_location"
                             placeholder="Please select the engine location"
                             class="g-w-300">
                    <el-option label="Left"
                               value="Left"></el-option>
                    <el-option label="Right"
                               value="Right"></el-option>
                  </el-select>
                </el-form-item>
                <el-form-item class="form-item">
                  <template #label>
                    <span class="form-label-with-icon">
                      <i class="el-icon-key form-label-icon"></i> Trigger ID </span>
                  </template>
                  <el-input v-model="form.trigger_id"
                            placeholder="Please enter the trigger id"
                            class="g-w-300"></el-input>
                </el-form-item>
              </div>
            </el-col>
            <!-- 右侧表单区域：垂直列布局，两个el-card上下排列 -->
            <el-col :span="18"
                    class="form-col-right">
              <!-- 核心修复：明确垂直布局，补充缺失的样式定义，覆盖全局margin冲突 -->
              <div class="right-form-wrapper g-flex g-flex-column-custom g-gap-24 g-w-100">
                <!-- 第一个el-card：Header Parameter Recording Task（上下居上） -->
                <el-card class="header-task-card g-w-100 card-custom">
                  <template #header>
                    <div class="card-header g-flex g-align-center g-justify-between g-gap-8">
                      <!-- 左侧标题区域 -->
                      <div class="card-title-wrapper g-flex g-align-center g-gap-8">
                        <i class="el-icon-menu card-icon"></i>
                        <span class="card-title g-text-title">Header Task</span>
                        <!-- 新增：展示当前选中的Header Task信息 -->
                        <div v-if="form.header_task && form.header_task.name"
                             class="header-task-info">
                          <span class="info-label">Current:</span>
                          <span class="info-value">{{ form.header_task.name }}</span>
                          <!-- 新增删除按钮 -->
                          <el-button icon="el-icon-close"
                                     class="header-task-clear-btn"
                                     size="mini"
                                     @click="clearHeaderTask"></el-button>
                        </div>
                      </div>
                      <!-- 右侧：将el-autocomplete移到header的这个位置 -->
                      <el-autocomplete v-model="searchHeadTaskQuery"
                                       class="g-w-300"
                                       :fetch-suggestions="fetchHeadTaskSuggestions"
                                       placeholder="Please select the header task"
                                       @select="selectHeadTask"
                                       :clearable="true">
                        <!-- 输入框前置Icon -->
                        <template #prefix>
                          <i class="el-icon-search input-prefix-icon"></i>
                        </template>
                      </el-autocomplete>
                    </div>
                  </template>
                  <!-- 移除原有card-body和el-form-item部分 -->
                </el-card>
                <el-card class="task-list-card global-card g-w-100 card-custom"
                         style="flex: 1;">
                  <template #header>
                    <div class="card-header g-flex g-align-center g-justify-between g-gap-8">
                      <div class="card-title-wrapper g-flex g-align-center g-gap-8">
                        <i class="el-icon-s-grid card-icon"></i>
                        <span class="card-title g-text-title">Ordered Task List</span>
                        <div class="task-stats"> Total: {{ taskList.length }} </div>
                      </div>
                      <!-- 核心修改2：给输入框添加Icon -->
                      <el-autocomplete v-model="searchTaskQuery"
                                       class="g-w-300"
                                       :fetch-suggestions="fetchTaskSuggestions"
                                       placeholder="Please select a task to add to the task list"
                                       @select="selectTask"
                                       :clearable="true">
                        <!-- 新增：输入框前置Icon -->
                        <template #prefix>
                          <i class="el-icon-search input-prefix-icon"></i>
                        </template>
                      </el-autocomplete>
                    </div>
                  </template>
                  <div class="card-body g-h-100 g-flex g-flex-column-custom">
                    <!-- 空任务提示 -->
                    <el-form-item v-if="taskList.length === 0"
                                  class="empty-task-tip">
                      <span class="g-text-tail-regular">{{ labelTaskList }}</span>
                    </el-form-item>
                    <!-- 核心修改：替换表格为拖拽卡片容器 -->
                    <div v-else
                         class="task-drag-wrapper g-mt-10 flex-grow-1"
                         @dragover="handleDragOver"
                         @drop="handleDrop">
                      <!-- 拖拽卡片列表 -->
                      <div v-for="(task, index) in taskList"
                           :key="task.guid || index"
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
                             v-if="!task.showPositionInput">
                          <i class="el-icon-menu drag-handle"></i>
                          <!-- 点击排序序号触发显示搜索框+确认框 -->
                          <span class="sort-order-text sort-order-clickable"
                                @click="togglePositionInput(index)"> {{ task.sort_order }} </span>
                        </div>
                        <div class="task-card-position"
                             v-if="task.showPositionInput"
                             :class="{ 'position-input-visible': task.showPositionInput }">
                          <el-input-number v-model="task.positionInput"
                                           controls-position="right"
                                           :min="1"
                                           :max="taskList.length"
                                           size="mini"
                                           placeholder="Pos"
                                           class="task-position-input" />
                          <el-button icon="el-icon-check"
                                     class="global-operation-btn primary position-confirm-btn"
                                     @click="moveItem(index, task.positionInput)"></el-button>
                        </div>
                        <!-- 任务名称 -->
                        <div class="task-card-name"> {{ task.name }} </div>
                        <!-- Use选择器 -->
                        <div class="task-card-occurrence">
                          <el-select v-model="task.occurrence"
                                     placeholder="Select Position"
                                     class="g-w-100">
                            <el-option label="First"
                                       value="0"></el-option>
                            <el-option label="Last"
                                       value="-1"></el-option>
                          </el-select>
                        </div>
                        <!-- 新增：点击排序号弹出的搜索框+确认框区域 -->
                        <!-- 操作按钮区域 -->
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
                                     :disabled="index === taskList.length - 1">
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
                    </div>
                  </div>
                </el-card>
                <!-- 底部操作按钮：固定在右侧区域最下方 -->
                <div class="form-footer-btn-group g-flex-end g-gap-16 g-w-100"
                     style="margin-top: 0;">
                  <el-button type="primary"
                             icon="el-icon-circle-check"
                             class="global-table-btn btn-type-primary"
                             @click="saveACARS">Save</el-button>
                  <el-button icon="el-icon-circle-close"
                             type="info"
                             class="global-table-btn btn-type-info"
                             @click="toggleCollapse">Cancel</el-button>
                  <el-button type="danger"
                             icon="el-icon-delete"
                             class="global-table-btn btn-type-danger"
                             @click="deleteAcarsInfo">Delete</el-button>
                </div>
              </div>
            </el-col>
          </el-row>
        </el-form>
      </div>
    </div>
  </div>
</template>
<style scoped>
/* 折叠面板外层容器：统一间距 */
.collapse-panel-wrapper {
  margin-bottom: 12px;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(75, 95, 193, 0.3);
}

/* 折叠头部：贴合全局渐变风格，整行可点击 */
.collapse-header {
  background: linear-gradient(90deg, rgba(248, 249, 250, 0.9), rgba(226, 221, 255, 0.5));
  padding: 16px 20px;
  border-bottom: 1px solid rgba(139, 136, 255, 0.1);
  cursor: pointer;
  transition: all 0.3s ease;
  border-radius: 8px 8px 0 0;
}

.collapse-header:hover {
  background: linear-gradient(90deg, rgba(248, 249, 250, 1), rgba(226, 221, 255, 0.7));
  box-shadow: 0 2px 8px rgba(75, 95, 193, 0.1);
}

/* 折叠图标：带旋转过渡，贴合全局主色 */
.collapse-icon {
  font-size: 18px;
  color: #5A6ED0;
  margin-right: 12px;
  transition: transform 0.3s ease;
  transform: rotate(0deg);
}

.collapse-icon.el-icon-arrow-down {
  transform: rotate(90deg);
}

/* 折叠内容外层：带过渡动画，提升交互流畅度 */
.collapse-content-wrapper {
  background-color: var(--color-bg-container, #ffffff);
  border-radius: 0 0 8px 8px;
  box-shadow: 0 4px 16px rgba(75, 95, 193, 0.08);
  overflow: hidden;
  transition: all 0.3s cubic-bezier(0.2, 0.8, 0.2, 1);
}

/* 折叠内容：复用全局卡片内边距，优化布局 */
.collapse-content {
  padding: 24px;
  overflow: hidden;
}

/* 左侧表单列：固定高度，overflow自动 */
.form-col-left {
  display: flex;
  flex-direction: column;
  height: 100%;
  overflow-y: auto;
  padding-right: 10px;
}

/* 右侧表单列：100%高度，强制垂直布局 */
.form-col-right {
  height: 100%;
  padding-left: 10px;
  box-sizing: border-box;
}

/* 核心修复1：补充垂直布局类（全局缺失g-flex-column，这里自定义） */
.g-flex-column-custom {
  flex-direction: column !important;
}

/* 右侧容器：强化垂直布局，确保高度继承 */
.right-form-wrapper {
  height: 100%;
  box-sizing: border-box;
}

/* 表单项：统一间距，提升整洁度 */
.form-item {
  margin-bottom: 16px !important;
}

.form-item .el-form-item__label {
  color: var(--color-text-primary, #333);
  font-weight: 500;
  margin-bottom: 8px;
}

/* 新增：左侧表单带Icon的标题样式 - 统一Icon颜色和间距 */
.form-label-with-icon {
  display: inline-flex;
  align-items: center;
  color: var(--color-text-primary, #333);
  font-weight: 500;
}

.form-label-icon {
  color: #5A6ED0;
  margin-right: 8px;
  font-size: 14px;
}

/* 超出报告表单：优化间距 */
.exceedance-form {
  padding-top: 8px;
  border-top: 1px solid rgba(75, 95, 193, 0.1);
}

/* 核心修复2：覆盖全局.global-card的margin冲突（全局margin:2vh会挤压布局） */
.card-custom {
  margin-bottom: 1vh;
}

/* 右侧两个el-card：统一样式，贴合全局主题 */
.header-task-card,
.task-list-card {
  border: none !important;
  box-shadow: 0 4px 12px rgba(75, 95, 193, 0.15) !important;
  overflow: hidden;
  margin: 1vh;
}

/* el-card头部：贴合全局渐变风格，优化布局 */
.card-header {
  padding: 0 !important;
  background: transparent !important;
  border-bottom: none !important;
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
}

/* 新增：标题容器，确保标题不被挤压 */
.card-title-wrapper {
  display: flex;
  align-items: center;
  flex-shrink: 0;
}

/* 新增：Header Task信息展示样式 */
.header-task-info {
  margin-left: 12px;
  padding: 4px 12px;
  background-color: rgba(90, 110, 208, 0.1);
  border-radius: 16px;
  font-size: 13px;
}

.info-label {
  color: #666;
  margin-right: 4px;
  font-weight: 400;
}

.info-value {
  color: #5A6ED0;
  font-weight: 500;
}

/* el-card图标：贴合全局主色，优化尺寸 */
.card-icon {
  font-size: 18px;
  color: #5A6ED0;
  text-shadow: 0 1px 2px rgba(75, 95, 193, 0.1);
}

/* el-card内容区域：优化内边距，避免拥挤 */
.card-body {
  box-sizing: border-box;
}

/* 空任务提示：优化样式，贴合全局文字风格 */
.empty-task-tip {
  padding: 20px;
  background-color: rgba(248, 249, 250, 0.8);
  border-radius: 6px;
  text-align: center;
  margin-top: 8px;
  height: 70vh;
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
}

/* 核心修改：拖拽容器样式 - 固定70v h高度，强制滚动 */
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

/* 新增：Header Task清空按钮样式 */
.header-task-clear-btn {
  margin-left: 8px;
  padding: 0;
  width: 20px;
  height: 20px;
  font-size: 12px;
  color: #999;
  background: transparent !important;
  border: none !important;
}

.header-task-clear-btn:hover {
  color: #f56c6c;
  background: transparent !important;
}

/* 响应式适配 */
@media (max-width: 1200px) {
  .header-task-clear-btn {
    margin-left: 4px;
    width: 18px;
    height: 18px;
  }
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
  position: relative;
}

.task-card:hover {
  box-shadow: 0 4px 8px rgba(75, 95, 193, 0.15);
  border-left-color: #5A6ED0;
}

/* 拖拽中的卡片样式 */
.task-card-dragging {
  opacity: 0.8;
  cursor: grabbing;
  box-shadow: 0 4px 12px rgba(75, 95, 193, 0.2);
  transform: scale(1.01);
  background-color: #f8f9ff;
}

/* 新增：拖拽/调整位置后的高亮样式 */
.task-card-highlighted {
  background-color: #f0f2ff;
  /* 淡蓝色背景 */
  border-left-color: #5A6ED0;
  /* 主题色边框 */
  box-shadow: 0 4px 12px rgba(90, 110, 208, 0.2);
  animation: highlightPulse 2s ease-out;
}

/* 高亮动画 */
@keyframes highlightPulse {
  0% {
    background-color: #e6ecff;
    box-shadow: 0 4px 12px rgba(90, 110, 208, 0.3);
  }

  50% {
    background-color: #f0f2ff;
    box-shadow: 0 4px 12px rgba(90, 110, 208, 0.2);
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
  color: #5A6ED0;
  font-weight: 500;
}

/* 拖拽手柄图标 */
.drag-handle {
  margin-right: 6px;
  cursor: grab;
  color: #8890cc;
}

/* 排序序号点击样式 */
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
  border-top-color: #5A6ED0;
}

/* 任务名称区域 */
.task-card-name {
  flex: 1;
  padding: 0 16px;
  font-size: 14px;
  color: #333;
  font-weight: 500;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* Use选择器区域 */
.task-card-occurrence {
  width: 150px;
  padding: 0 8px;
  flex-shrink: 0;
}

/* 位置输入框区域 - 默认隐藏 */
.task-card-position {
  display: none;
  align-items: center;
  gap: 8px;
  width: 140px;
  padding: 0 8px;
  opacity: 0;
  transform: translateX(10px);
  transition: all 0.2s ease;
  z-index: 10;
  background-color: #fff;
  padding: 4px 8px;
  border-radius: 4px;
  box-shadow: 0 2px 8px rgba(75, 95, 193, 0.1);
  flex-shrink: 0;
}

/* 显示状态 */
.position-input-visible {
  display: flex !important;
  opacity: 1;
  transform: translateX(0);
}

.position-confirm-btn {
  padding: 0;
  width: 28px;
  height: 28px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.task-position-input {
  width: 80px !important;
}

/* 操作按钮区域 */
.task-card-actions {
  display: flex;
  gap: 8px;
  padding-left: 8px;
  flex-shrink: 0;
}

/* 排序值文本样式 */
.sort-order-text {
  color: #5A6ED0;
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
  /* margin-top: 8px; */
}

/* 核心修改2：输入框前置Icon样式 */
.input-prefix-icon {
  color: #5A6ED0;
  font-size: 14px;
  margin: 6px;
}

.global-btn-direction {
  background: linear-gradient(135deg, rgba(75, 95, 193, 0.9), rgba(90, 110, 208, 0.8));
  border: 1px solid rgba(255, 255, 255, 0.2) !important;
  color: #ffffff !important;
  border-radius: 1px !important;
  width: 20px !important;
  height: 20px !important;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 2px 8px rgba(75, 95, 193, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.4);
  transition: all 0.3s ease;
}

.global-btn-direction:hover,
.global-btn-direction:focus {
  background: linear-gradient(135deg, rgba(90, 110, 208, 1), rgba(100, 120, 218, 0.9));
  box-shadow: 0 4px 12px rgba(75, 95, 193, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.5);
  transform: translateY(-1px);
  border-color: rgba(255, 255, 255, 0.3) !important;
}

.global-btn-direction.is-disabled {
  background: linear-gradient(135deg, rgba(75, 95, 193, 0.4), rgba(90, 110, 208, 0.3));
  box-shadow: none;
  transform: none;
  cursor: not-allowed;
}

/* 表单底部按钮组：固定在右侧最下方，贴合全局按钮风格 */
.form-footer-btn-group {
  padding-top: 16px;
  border-top: 1px solid rgba(75, 95, 193, 0.1);
}

/* 自定义工具类：补充全局样式 */
.g-w-150 {
  width: 150px !important;
}

.g-h-100 {
  height: 100% !important;
}

.flex-grow-1 {
  flex: 1 !important;
}

/* 新增：justify-between工具类 */
.g-justify-between {
  justify-content: space-between !important;
}

/* 响应式适配：小屏优化 */
@media (max-width: 1200px) {
  .collapse-content {
    height: auto !important;
    overflow: auto;
  }

  .el-row {
    flex-direction: column !important;
  }

  .form-col-left,
  .form-col-right {
    width: 100% !important;
    height: auto !important;
    padding: 0 !important;
  }

  .form-col-right {
    margin-top: 24px;
    padding-top: 24px;
    border-top: 1px solid rgba(75, 95, 193, 0.1);
  }

  .task-list-card {
    flex: none !important;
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
  }

  .task-card-occurrence {
    width: 100%;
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

  /* 响应式调整Header Task信息展示 */
  .header-task-info {
    margin-left: 8px;
    margin-top: 4px;
    padding: 2px 8px;
    font-size: 12px;
  }
}

@media (max-width: 768px) {
  .task-drag-wrapper {
    min-height: 200px;
  }

  .empty-task-tip {
    min-height: 200px;
  }
}
</style>
<script>
import { getDerivedParameter } from '@/api/parameterDerivedInfo.js'
import { getTasks } from '@/api/task.js'
import { required, minLength, between } from 'vuelidate/lib/validators'
import { addAcars, getAcars, updateAcars, deleteAcars, bulkDeleteAcarsByProject } from '@/api/acarsInfo.js'

export default {
  data() {
    return {
      isCollapsed: true,
      labelTaskList: 'No ordered parameter recording tasks',
      taskList: [],
      reportIdOptions: [101, 102, 103, 104, 105, 106, 107, 201, 202, 301, 401],
      form: {
        enable_report: false,
        engine_location: "",
        exceedance_parameter: "",
        exceedance_report: false,
        global_guid: "",
        header_task: "",
        id: "",
        trace: "",
        modifier_name: null,
        name: "",
        prefix: "",
        project: "",
        record_task: "",
        report_id: "",
        trigger_id: "0"
      },
      searchQuery: '',
      searchTaskQuery: '',
      searchHeadTaskQuery: '',
      // 新增：拖拽相关状态
      draggingIndex: -1, // 当前拖拽的索引
      dragSourceIndex: -1, // 拖拽源索引
      highlightedIndex: -1 // 高亮显示的索引（操作过的task）
    }
  },
  created() {
    const storedProjectId = sessionStorage.getItem('project_id');
    if (storedProjectId) {
      this.$store.dispatch('user/setProject', storedProjectId);
    }
  },
  methods: {
    // 新增：切换位置输入框显示/隐藏
    togglePositionInput(index) {
      // 先关闭所有其他任务的位置输入框
      this.taskList.forEach((task, i) => {
        if (i !== index) {
          task.showPositionInput = false;
        }
      });
      // 切换当前任务的输入框状态
      this.taskList[index].showPositionInput = !this.taskList[index].showPositionInput;
      // 如果是显示状态，自动填充当前排序值到输入框
      if (this.taskList[index].showPositionInput) {
        this.taskList[index].positionInput = this.taskList[index].sort_order;
      }
    },

    // 新增：移动任务到指定位置
    moveItem(currentIndex, positionInput) {
      const moveToIndex = parseInt(positionInput) - 1;
      if (moveToIndex >= 0 && moveToIndex < this.taskList.length && moveToIndex !== currentIndex) {
        const itemToMove = this.taskList.splice(currentIndex, 1)[0];
        this.taskList.splice(moveToIndex, 0, itemToMove);
        this.updateTaskSortOrder();

        // 设置高亮反馈
        this.highlightedIndex = moveToIndex;
        setTimeout(() => this.highlightedIndex = -1, 2000);

        // 关闭位置输入框
        itemToMove.showPositionInput = false;
      } else {
        this.$message.error('Invalid position input');
      }
    },

    // 更新所有任务的排序值
    updateTaskSortOrder() {
      this.taskList.forEach((task, index) => {
        this.$set(task, 'sort_order', index + 1); // 排序值从1开始
      });
    },

    // 对每一个acars报文进行查询
    selectAcarsInfo() {
      // 新建报文时不做查询功能
      if (this.name == '') {
        this.toggleCollapse()
        this.$v.$reset()
        return
      }

      this.toggleCollapse()
      let tmpObj = {
        name: this.title,
        project_id: this.$store.getters.project_id,
        page: 1,
        limit: 100
      };
      getAcars(tmpObj).then((res) => {
        let tmpData = {}
        if (res.data && res.data.length > 0) {
          if (res.data.length > 1) {
            tmpData = res.data.find(item => item.name === this.title);
            // 如果没找到匹配的对象，使用第一个
            if (!tmpData) {
              console.warn(`未找到name为 "${this.title}" 的对象，使用第一个对象`);
              tmpData = res.data[0];
            }
          } else {
            // 只有一个对象，直接使用
            tmpData = res.data[0];
          }
          this.form = tmpData;
        } else {
          this.form = {};
        }

        this.form['enable_report'] = this.form['enable_report'] == 1 ? true : false
        this.form['exceedance_report'] = this.form['exceedance_report'] == 1 ? true : false
        this.form['header_task'] = this.form['header_task'] == {} ? {} : this.form['header_task']
        this.form['exceedance_parameter'] = this.form['exceedance_parameter'] == {} ? {} : this.form['exceedance_parameter']

        // 处理任务列表，解析sort_order字段
        if (tmpData['record_task'] && Array.isArray(tmpData['record_task'])) {
          this.taskList = tmpData['record_task'].map(task => {
            // 确保每个任务都有sort_order字段，没有则默认1
            return {
              ...task,
              sort_order: task.sort_order || 1,
              occurrence: task.occurrence !== undefined ? String(task.occurrence) : "0", // 转为字符串
              showPositionInput: false, // 默认隐藏位置输入框
              positionInput: '' // 初始化位置输入框
            };
          });
          // 确保排序值连续
          this.updateTaskSortOrder();
        } else {
          this.taskList = [];
        }

        this.searchHeadTaskQuery = this.form['header_task'].name || ''
        // 当exceedance_parameter存在且不为空对象时，才获取value，否则设为空
        this.searchQuery = (this.form['exceedance_parameter'] && Object.keys(this.form['exceedance_parameter']).length > 0)
          ? this.form['exceedance_parameter'].value
          : '';
      })
    },

    saveACARS() {
      const validationResult = this.validateData(this.form);
      if (validationResult) {
        // 按钮变灰
        this.$bus.$emit('alreadyCreate', false)
        this.form['enable_report'] = this.form['enable_report'] ? 1 : 0;
        this.form['exceedance_report'] = this.form['exceedance_report'] ? 1 : 0;

        this.form['header_task'] = this.form['header_task'] ? this.form['header_task'] : {}
        this.form['exceedance_parameter'] = this.form['exceedance_parameter'] ? this.form['exceedance_parameter'] : {}

        // 更新排序值并赋值给record_task
        this.updateTaskSortOrder();
        this.form['record_task'] = this.taskList ? this.taskList : [];

        this.form['project'] = this.$store.getters.project_id

        // 继续保存逻辑
        if (this.title === "New ACARS Report") {
          addAcars(this.form).then((result) => {
            this.$bus.$emit('refreshAcars', true)
          })
        } else {
          updateAcars(this.form).then((result) => {
            this.toggleCollapse()
          })
        }

        this.form = {
          enable_report: false,
          engine_location: "",
          exceedance_parameter: {},
          exceedance_report: false,
          global_guid: "",
          header_task: {},
          id: "",
          modifier_name: null,
          name: "",
          prefix: "",
          project: "",
          record_task: [],
          report_id: "",
          trigger_id: "0"
        };
        this.taskList = [];
      }
    },

    validateData(data) {
      const isInteger = (value) => {
        return Number.isInteger(Number(value)) && value !== '';
      };

      if (!data.name) {
        this.$message.error("Name must be a non-empty string.");
        return false;
      }

      if (!isInteger(data.report_id)) {
        this.$message.error("Report ID must be a non-empty integer.");
        return false;
      }

      if (data.exceedance_report === 1) {
        if (!isInteger(data.trigger_id)) {
          this.$message.error("Trigger ID must be a non-empty integer when exceedance report is 1.");
          return false;
        }
      }

      return true; // 所有检查通过
    },

    deleteAcarsInfo() {
      // 删除时如果是新建应该让按钮复原
      if (this.title == 'New ACARS Report') {
        this.$bus.$emit('refreshAcars', true)
      } else {
        this.$confirm(`Confirm to remove the task: ${this.form['name']}?`, 'Warning', {
          confirmButtonText: 'Confirm',
          cancelButtonText: 'Cancel',
          type: 'warning'
        }).then(async () => {
          deleteAcars(this.form['id'].toString()).then((result) => {
            this.$bus.$emit('refreshAcars', 'refresh')
          })
          this.$message({
            type: 'success',
            message: 'Delete successd!'
          })
        }).catch(err => { console.error(err) })
      }
    },

    deleteAcarsAll() {
      // 删除时如果是新建应该让按钮复原
      if (this.title == 'New ACARS Report') {
        this.$bus.$emit('refreshAcars', true)
      } else {
        this.$confirm(`Confirm to remove the task: ${this.form['name']}?`, 'Warning', {
          confirmButtonText: 'Confirm',
          cancelButtonText: 'Cancel',
          type: 'warning'
        }).then(async () => {
          bulkDeleteAcarsByProject(this.form['id'].toString()).then((result) => {
            this.$bus.$emit('refreshAcars', 'refresh')
          })
          this.$message({
            type: 'success',
            message: 'Delete All successd!'
          })
        }).catch(err => { console.error(err) })
      }
    },

    // 新增：清空Header Task
    clearHeaderTask() {
      this.form.header_task = {};
      this.searchHeadTaskQuery = '';
      this.$message.success('Header Task cleared successfully');
    },
    async fetchSuggestions(query, callback) {
      if (query) {
        try {
          getDerivedParameter({ parameter_name: this.searchQuery, project_id: this.$store.getters.project_id }).then((res) => {
            const suggestions = res.data.map(item => {
              return { id: item.id, value: item.parameter_name, guid: item.global_guid }; // 创建适合的建议格式
            });
            callback(suggestions)
          })
        } catch (error) {
          console.error('Error fetching parameters:', error);
          callback([]); // 出现错误时，清空建议
        }
      } else {
        callback([]); // 如果没有输入内容，则清空建议
      }
    },

    selectParameter(item) {
      // 检查 item 是否已在 taskList 中
      const exists = this.taskList.some(task => task.guid === item.guid); // 假设使用 guid 来唯一识别任务

      if (exists) {
        this.$message({
          message: 'This task has already been selected, please do not add it again.',
          type: 'warning'
        });
        return; // 如果存在，则停止执行后续操作
      }

      // 当选择了某个建议时的处理逻辑
      this.searchQuery = item.value; // 更新输入框的值
      this.form['exceedance_parameter'] = item
    },

    async fetchHeadTaskSuggestions(query, callback) {
      if (query) {
        try {
          getTasks({ task_name: this.searchHeadTaskQuery }).then((res) => {
            const suggestions = res.data.map(item => {
              return { id: item.id, value: item.task_name, name: item.task_name, guid: item.guid, occurrence: null };
            });
            callback(suggestions)
          })
        } catch (error) {
          console.error('Error fetching head task:', error);
          callback([]); // 出现错误时，清空建议
        }
      } else {
        callback([]); // 如果没有输入内容，则清空建议
      }
    },

    selectHeadTask(item) {
      // 当选择了某个建议时的处理逻辑
      this.searchHeadTaskQuery = item.value; // 更新输入框的值
      this.form['header_task'] = item
    },

    async fetchTaskSuggestions(query, callback) {
      if (query) {
        try {
          getTasks({ task_name: this.searchTaskQuery }).then((res) => {
            const suggestions = res.data.map(item => {
              return {
                id: item.id,
                value: item.task_name,
                name: item.task_name,
                guid: item.guid,
                occurrence: "0", // 改为字符串类型，默认显示First
                sort_order: this.taskList.length + 1, // 新增：默认排序值为列表最后一位
                showPositionInput: false, // 默认隐藏位置输入框
                positionInput: '' // 初始化位置输入框
              };
            });
            callback(suggestions)
          })
        } catch (error) {
          console.error('Error fetching task:', error);
          callback([]); // 出现错误时，清空建议
        }
      } else {
        callback([]); // 如果没有输入内容，则清空建议
      }
    },

    selectTask(item) {
      // 检查 item 是否已在 taskList 中
      const exists = this.taskList.some(task => task.guid === item.guid); // 假设使用 guid 来唯一识别任务

      if (exists) {
        this.$message({
          message: 'This task has already been selected, please do not add it again.',
          type: 'warning'
        });
        return; // 如果存在，则停止执行后续操作
      }

      // 当选择了某个建议时的处理逻辑
      this.searchTaskQuery = item.value; // 更新输入框的值
      this.taskList.push(item); // 将选中的任务添加到列表中
      // 更新排序值
      this.updateTaskSortOrder();
    },

    // @intro: 删除列表中指定项
    removeItem(index) {
      this.taskList.splice(index, 1);
      // 删除后更新排序值
      this.updateTaskSortOrder();
      // 清除高亮
      this.highlightedIndex = -1;
    },

    // @intro: 列表中指定项后移一位
    downItem(index) {
      if (index < this.taskList.length - 1) {
        const temp = this.taskList[index + 1];
        this.$set(this.taskList, index + 1, this.taskList[index]);
        this.$set(this.taskList, index, temp);
        // 移动后更新排序值
        this.updateTaskSortOrder();

        // 设置高亮显示，提示用户操作的任务
        this.highlightedIndex = index + 1;
        // 3秒后自动取消高亮
        setTimeout(() => {
          this.highlightedIndex = -1;
        }, 2000);
      }
    },

    // @intro: 列表中指定项前移一位
    upItem(index) {
      if (index > 0) {
        const temp = this.taskList[index - 1];
        this.$set(this.taskList, index - 1, this.taskList[index]);
        this.$set(this.taskList, index, temp);
        // 移动后更新排序值
        this.updateTaskSortOrder();

        // 设置高亮显示，提示用户操作的任务
        this.highlightedIndex = index - 1;
        // 3秒后自动取消高亮
        setTimeout(() => {
          this.highlightedIndex = -1;
        }, 2000);
      }
    },

    toggleCollapse() {
      this.isCollapsed = !this.isCollapsed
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

      // 如果拖拽源和目标相同，不处理
      if (this.dragSourceIndex === targetIndex) {
        this.draggingIndex = -1;
        this.dragSourceIndex = -1;
        return;
      }

      // 执行拖拽排序
      const draggedItem = this.taskList[this.dragSourceIndex];
      // 删除源位置的项
      this.taskList.splice(this.dragSourceIndex, 1);
      // 插入到目标位置
      this.taskList.splice(targetIndex, 0, draggedItem);

      // 更新排序值
      this.updateTaskSortOrder();

      // 设置高亮显示，提示用户拖拽的任务
      this.highlightedIndex = targetIndex;
      // 3秒后自动取消高亮
      setTimeout(() => {
        this.highlightedIndex = -1;
      }, 2000);

      // 重置拖拽状态
      this.draggingIndex = -1;
      this.dragSourceIndex = -1;
    }
  },
  validations: {
    name: {
      required,
      minLength: minLength(4)
    },
    prefix: {
      required,
      minLength: minLength(4)
    },
    reportID: {
      required
    },
    engineLocation: {
      required
    },
    excParameter: {
      required
    },
    triggerID: {
      required
    },
    validationGroupExecOff: ['name', 'prefix', 'reportID']
  },
  props: {
    title: {
      type: String,
      required: true
    }
  }
}
</script>

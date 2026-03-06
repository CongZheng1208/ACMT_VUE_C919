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
                    <!-- 核心修改1：表格外层容器 - 固定40vh高度，明确滚动区域 -->
                    <div v-else
                         class="task-table-wrapper g-mt-10 flex-grow-1">
                      <el-table :data="taskList"
                                class="task-table">
                        <el-table-column label="Sort Order"
                                         prop="sort_order"
                                         min-width="80"
                                         align="center">
                          <template #default="{ row }">
                            <span class="sort-order-text">{{ row.sort_order }}</span>
                          </template>
                        </el-table-column>
                        <el-table-column label="Options"
                                         min-width="120">
                          <template #default="{ $index }">
                            <div class="table-btn-group g-flex g-flex-center g-gap-8">
                              <!-- up按钮：第一行时禁用 -->
                              <el-button icon="el-icon-top"
                                         class="global-operation-btn primary"
                                         small
                                         @click="upItem($index)"
                                         size="mini"
                                         :disabled="$index === 0"> <!-- 关键：添加禁用条件 -->
                              </el-button>
                              <!-- down按钮：最后一行时禁用 -->
                              <el-button icon="el-icon-bottom"
                                         class="global-operation-btn primary"
                                         @click="downItem($index)"
                                         size="mini"
                                         :disabled="$index === taskList.length - 1"> <!-- 关键：添加禁用条件 -->
                              </el-button>
                              <el-button class="global-operation-btn danger"
                                         small
                                         icon="el-icon-delete"
                                         @click="removeItem($index)"
                                         size="mini">
                              </el-button>
                            </div>
                          </template>
                        </el-table-column>
                        <el-table-column prop="name"
                                         label="Task Name"
                                         min-width="200">
                        </el-table-column>
                        <el-table-column prop="occurrence"
                                         label="Use"
                                         min-width="120">
                          <template #default="{ row }">
                            <el-select v-model="row.occurrence"
                                       placeholder="Select Position"
                                       class="g-w-150">
                              <el-option label="First"
                                         value=0></el-option>
                              <el-option label="Last"
                                         value=-1></el-option>
                            </el-select>
                          </template>
                        </el-table-column>
                      </el-table>
                      <!-- 表格底部分页：复用全局页尾样式 -->
                      <el-pagination background
                                     layout="total"
                                     :total="taskList.length" />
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
  /* overflow: hidden; */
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

  /* 初始状态：右箭头（无需旋转） */
  transform: rotate(0deg);

}

/* 展开状态（下箭头）：顺时针旋转90度 */
.collapse-icon.el-icon-arrow-down {
  transform: rotate(90deg);
}

/* 折叠状态（右箭头）：保持初始0度（可省略，仅作清晰标注） */
.collapse-icon.el-icon-arrow-right {
  transform: rotate(0deg);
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
  /* 覆盖你原有代码中的1vh margin，避免挤压右侧布局 */
}

/* 右侧两个el-card：统一样式，贴合全局主题 */
.header-task-card,
.task-list-card {
  border: none !important;
  box-shadow: 0 4px 12px rgba(75, 95, 193, 0.15) !important;
  overflow: hidden;
  margin: 1vh;
  /* 上下保留少量间距，左右无间距，不破坏布局 */
}

/* el-card头部：贴合全局渐变风格，优化布局 */
.card-header {
  padding: 0 !important;
  background: transparent !important;
  border-bottom: none !important;
  /* 新增：标题和输入框两端对齐 */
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
  height: 50vh;
  /* 空提示也匹配表格高度 */
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
}

/* 核心修改1：表格外层容器 - 固定40vh高度 */
.task-table-wrapper {
  width: 100%;
  height: 50vh;
  /* 固定40vh高度 */
  overflow: hidden;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  border-radius: 6px;
  border: 1px solid rgba(75, 95, 193, 0.1);
}

/* 核心修改1：表格样式 - 占满容器高度，配置内部滚动 */
.task-table {
  flex: 1;
  overflow-y: auto;
  /* 超出垂直滚动 */
  --el-table-header-text-color: var(--color-text-primary);
  --el-table-row-hover-bg-color: rgba(75, 95, 193, 0.05);
  --el-table-scrollbar-thumb-color: rgba(75, 95, 193, 0.3);
  --el-table-scrollbar-track-color: rgba(75, 95, 193, 0.05);
  margin: 0 !important;
}

/* 新增：排序值文本样式 */
.sort-order-text {
  color: #5A6ED0;
  font-weight: 500;
  font-size: 14px;
}

/* 核心修改2：输入框前置Icon样式 */
.input-prefix-icon {
  color: #5A6ED0;
  font-size: 14px;
  margin: 6px;
}

/* 可选优化：表格分页固定在底部，不随内容滚动 */
.task-table-wrapper .el-pagination {
  padding: 12px 16px;
  background-color: rgba(248, 249, 250, 0.8);
  border-top: 1px solid rgba(75, 95, 193, 0.1);
  text-align: right;
  margin: 0 !important;
}

/* 响应式适配：小屏下调整固定高度，避免溢出 */
@media (max-width: 1200px) {
  .task-table-wrapper {
    height: 280px;
    /* 小屏降级为固定像素，避免vh适配问题 */
  }

  .empty-task-tip {
    height: 280px;
  }
}

@media (max-width: 768px) {
  .task-table-wrapper {
    height: 200px;
  }

  .empty-task-tip {
    height: 200px;
  }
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

  &:hover,
  &:focus {
    background: linear-gradient(135deg, rgba(90, 110, 208, 1), rgba(100, 120, 218, 0.9));
    box-shadow: 0 4px 12px rgba(75, 95, 193, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.5);
    transform: translateY(-1px);
    border-color: rgba(255, 255, 255, 0.3) !important;
  }

  &.is-disabled {
    background: linear-gradient(135deg, rgba(75, 95, 193, 0.4), rgba(90, 110, 208, 0.3));
    box-shadow: none;
    transform: none;
    cursor: not-allowed;
  }
}

/* 表格底部：去除默认间距，贴合全局页尾样式 */
.table-bottom {
  margin-top: 0 !important;
  border-radius: 0 0 6px 6px;
  padding: 8px 16px !important;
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
  /* flex: 1 !important; */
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
    }
  },
  created() {
    const storedProjectId = sessionStorage.getItem('project_id');
    if (storedProjectId) {
      this.$store.dispatch('user/setProject', storedProjectId);
    }
  },
  methods: {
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
              sort_order: task.sort_order || 1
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
                occurrence: 0,
                sort_order: this.taskList.length + 1 // 新增：默认排序值为列表最后一位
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
    },

    // @intro: 列表中指定项后移一位
    downItem(index) {
      if (index < this.taskList.length - 1) {
        const temp = this.taskList[index + 1];
        this.$set(this.taskList, index + 1, this.taskList[index]);
        this.$set(this.taskList, index, temp);
        // 移动后更新排序值
        this.updateTaskSortOrder();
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
      }
    },

    toggleCollapse() {
      this.isCollapsed = !this.isCollapsed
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

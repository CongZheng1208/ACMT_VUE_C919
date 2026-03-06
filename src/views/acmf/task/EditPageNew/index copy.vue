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
                    <i class="el-icon-number property-form-icon"></i>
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
                    <i class="el-icon-mail property-form-icon"></i>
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
            <!-- 右侧表格区域：占 16 列，包裹在卡片内 -->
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
                  <!-- 表格区域 -->
                  <el-form-item class="task-table-item">
                    <el-table :data="filteredParameterList"
                              height="63vh"
                              class="task-parameter-table">
                      <!-- 序号列 -->
                      <el-table-column label="Index"
                                       min-width="40"
                                       align="center"
                                       :header-align="'center'">
                        <template v-slot="scope"> {{ scope.$index + 1 }} </template>
                      </el-table-column>
                      <!-- 名称列（带筛选） -->
                      <el-table-column label="Name"
                                       min-width="200"
                                       prop="name"
                                       :header-align="'center'">
                        <template v-slot:header>
                          <div class="task-table-header-filter">
                            <span>Name</span>
                            <el-input v-model="filterName"
                                      placeholder="Filter by name"
                                      size="small"
                                      class="task-table-filter-input">
                              <template #prefix>
                                <i class="el-icon-search property-form-icon input-prefix-icon"></i>
                              </template></el-input>
                          </div>
                        </template>
                      </el-table-column>
                      <el-table-column prop="format_type"
                                       label="Format"
                                       min-width="60"
                                       align="center">
                      </el-table-column>
                      <el-table-column prop="type"
                                       label="Type"
                                       min-width="60"
                                       align="center">
                      </el-table-column>
                      <!-- 操作列 -->
                      <el-table-column label="Options"
                                       min-width="180"
                                       align="center">
                        <template slot-scope="scope">
                          <div class="task-table-operation-group">
                            <el-input-number v-model="scope.row.positionInput"
                                             controls-position="right"
                                             :min="0"
                                             style="margin-right: 8px;"
                                             :max="filteredParameterList.length"
                                             size="mini"
                                             placeholder="Pos"
                                             class="task-position-input" />
                            <el-button icon="el-icon-check"
                                       class="global-operation-btn primary"
                                       @click="moveItem(scope.$index, scope.row.positionInput)"></el-button>
                            <!-- 核心修改2：up按钮添加禁用条件 - 第一行禁用 -->
                            <el-button icon="el-icon-top"
                                       class="global-operation-btn primary"
                                       :disabled="scope.$index === 0"
                                       @click="upItem(scope.$index)"></el-button>
                            <!-- 核心修改2：down按钮添加禁用条件 - 最后一行禁用 -->
                            <el-button icon="el-icon-bottom"
                                       class="global-operation-btn primary"
                                       :disabled="scope.$index === filteredParameterList.length - 1"
                                       @click="downItem(scope.$index)"></el-button>
                            <el-button icon="el-icon-delete"
                                       class="global-operation-btn danger"
                                       @click="removeItem(scope.$index)"></el-button>
                          </div>
                        </template>
                      </el-table-column>
                    </el-table>
                    <!-- 分页 -->
                    <el-pagination background
                                   layout="total"
                                   :total="filteredParameterList.length"
                                   class="task-table-pagination" />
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
  width: 90%;
}

/* 输入组件统一样式 */
.task-input,
.task-select,
.task-input-number,
.task-autocomplete {
  /* width: 100% !important; */
  max-width: 980px;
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

/* 表格相关样式 */
.task-table-item {
  margin-bottom: 0 !important;
}

.task-table-header-filter {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 16px;
  width: 100%;
}

.task-table-filter-input {
  width: 180px !important;
  border-radius: 6px !important;
}

.task-parameter-table {
  width: 100%;
  border-radius: 6px !important;
  overflow: hidden;
}

.task-table-operation-group {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
}

.task-position-input {
  width: 80px !important;
}

.task-table-pagination {
  margin-top: 12px;
  text-align: right;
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

/* 表格行悬浮样式 */
::v-deep .task-parameter-table .el-table__row:hover {
  background-color: rgba(75, 95, 193, 0.03) !important;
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


/* 响应式适配 */
@media (max-width: 1200px) {
  .task-form-item {
    max-width: 100%;
  }

  .task-parameter-autocomplete {
    max-width: 100% !important;
  }
}

@media (max-width: 768px) {
  .task-edit-page {
    padding: 8px 12px;
  }

  .task-table-header-filter {
    flex-direction: column;
    gap: 8px;
  }

  .task-table-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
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
      dialogTitle: 'Set Position' // 对话框标题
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
            this.parameterList = this.form['parameters'] || [];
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

    // 移动元素后自动触发排序（watch 会监听到变化）
    moveItem(currentIndex, positionInput) {
      const moveToIndex = parseInt(positionInput) - 1;
      if (moveToIndex >= 0 && moveToIndex < this.parameterList.length) {
        const itemToMove = this.parameterList.splice(currentIndex, 1)[0];
        this.parameterList.splice(moveToIndex, 0, itemToMove);
        // 无需手动调用 updateOrder，watch 会自动触发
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
              order: 0 // 初始化 order 为 0（添加后会被 updateOrder 覆盖）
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

    // 添加元素后自动触发排序（watch 会监听到变化）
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
      this.parameterList.push(item); // 添加后 watch 触发 updateOrder

      // 核心修改：使用模板字符串插入参数name
      this.$message({
        message: `The parameter "${item.name}" is successfully added to the list.`,
        type: 'success'
      });
    },

    // 删除元素后自动触发排序（watch 会监听到变化）
    removeItem(index) {
      this.parameterList.splice(index, 1); // 删除后 watch 触发 updateOrder
    },

    // 下移后自动触发排序
    downItem(index) {
      if (index < this.parameterList.length - 1) {
        const temp = this.parameterList[index + 1];
        this.$set(this.parameterList, index + 1, this.parameterList[index]);
        this.$set(this.parameterList, index, temp);
        // watch 会触发 updateOrder
      }
    },

    // 上移后自动触发排序
    upItem(index) {
      if (index > 0) { // 修复：防止 index 为 0 时越界
        const temp = this.parameterList[index - 1];
        this.$set(this.parameterList, index - 1, this.parameterList[index]);
        this.$set(this.parameterList, index, temp);
        // watch 会触发 updateOrder
      }
    },
  }
}
</script>

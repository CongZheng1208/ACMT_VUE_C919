<template>
  <div>
    <!-- 全局卡片容器：统一与其他页面风格，包裹操作栏和表格 -->
    <div class="global-card g-mb-20">
      <!-- 卡片头部：顶部操作栏，统一布局风格 -->
      <div class="global-card-header">
        <div class="card-header-left">
          <!-- icon：自动加大，带轻微阴影 -->
          <i class="el-icon-s-grid card-icon"></i>
          <h2 class="card-title">TASKS</h2>
        </div>
        <div class="card-header-right g-flex g-gap-8">
          <!-- 下载按钮：统一全局信息按钮样式 -->
          <el-button class="global-btn-crystal"
                     icon="el-icon-download"
                     circle
                     @click="handleDownload" />
          <!-- 新增任务按钮：统一全局主按钮样式 -->
          <el-button class="btn-type-new"
                     @click="createNewTask"> <i class="el-icon-circle-plus"></i> New Task </el-button>
        </div>
      </div>
      <!-- 表格区域：优化布局，移除冗余内联样式 -->
      <div class="global-card-body g-pa-4">
        <el-table v-loading="loading"
                  element-loading-text="Loading..."
                  element-loading-spinner="el-icon-loading"
                  element-loading-background="rgba(255, 255, 255, 0.8)"
                  :data="totalTask"
                  style="width: 100%; z-index: 0;"
                  height="73vh">
          <el-table-column label="Name"
                           prop="task_name"
                           min-width="200px" />
          <el-table-column label="Type"
                           prop="task_type"
                           min-width="180px" />
          <el-table-column label="Operation"
                           align="center"
                           min-width="360px">
            <template slot="header"
                      slot-scope="scope">
              <!-- 修复点1：添加slot-scope，通过事件而非v-model绑定 -->
              <el-input :value="search"
                        @input="handleSearchInput"
                        size="mini"
                        placeholder="Enter keywords to search"
                        clearable
                        @clear="handleSearchClear"><template #prefix>
                  <i class="el-icon-search property-form-icon input-prefix-icon"></i>
                </template></el-input>
            </template>
            <template slot-scope="scope">
              <el-button class="global-table-btn btn-type-primary"
                         size="small"
                         icon="el-icon-edit"
                         @click="editTask(scope.$index, scope.row)"> Edit </el-button>
              <el-button class="global-table-btn btn-type-primary"
                         size="small"
                         icon="el-icon-copy-document"
                         :disabled="scope.row.task_name.includes('_copy_')"
                         @click="copyTask(scope.$index, scope.row)"> Copy </el-button>
              <el-button class="global-table-btn btn-type-info"
                         size="small"
                         icon="el-icon-message"
                         @click="handleView(scope.$index, scope.row)"> Info </el-button>
              <el-button class="global-table-btn btn-type-danger"
                         size="small"
                         icon="el-icon-delete"
                         @click="deleteTasks(scope.$index, scope.row)"> Delete </el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </div>
    <!-- 关联信息弹窗：优化布局，移除内联样式，统一风格 -->
    <el-dialog title="Related Information"
               :visible.sync="relatedInfoVisible"
               width="900px"
               :close-on-click-modal="false"
               class="related-dialog">
      <div class="dialog-title-content">{{ relateTitle }}</div>
      <!-- 3. 关联ACARS记录 -->
      <div class="related-section">
        <h4>[ACARS Report] be related as Parameter Recording Task</h4>
        <div class="related-items">
          <el-tag v-for="(item, index) in relatedData.related_acars_records"
                  :key="index"
                  type="success"> {{ item.acars.value }} </el-tag>
          <p v-if="isEmptyArray(relatedData.related_acars_records, 'acars', 'value')"> No related ACARS records </p>
        </div>
      </div>
      <!-- 4. 关联规则 -->
      <div class="related-section">
        <h4>[Rule] be related as Task</h4>
        <div class="related-items">
          <el-tag v-for="(item, index) in relatedData.related_rules"
                  :key="index"
                  type="warning"> {{ item.rule.name }} </el-tag>
          <p v-if="isEmptyArray(relatedData.related_rules, 'rule', 'name')"> No related Rules </p>
        </div>
      </div>
      <!-- 5. HMU关联ACARS -->
      <div class="related-section">
        <h4>[ACARS Report] related (HMU)</h4>
        <div class="related-items">
          <el-tag v-if="relatedData.acars_report_detail && relatedData.acars_report_detail.value"
                  type="success"> {{ relatedData.acars_report_detail.value }} </el-tag>
          <p v-else> No related ACARS Report </p>
        </div>
      </div>
      <div slot="footer"
           class="g-flex-end">
        <el-button class="global-table-btn btn-type-info"
                   icon="el-icon-circle-close"
                   @click="relatedInfoVisible = false">Close</el-button>
      </div>
    </el-dialog>
    <!-- 删除确认弹窗：优化布局，复用关联区域样式 -->
    <el-dialog title="Warning"
               :visible.sync="deleteVisible"
               width="900px"
               :close-on-click-modal="false"
               class="related-dialog">
      <div class="dialog-title-content">Confirm to remove the task: "{{ currentTask.task_name }}"?</div>
      <!-- 3. 关联ACARS记录 -->
      <div class="related-section">
        <h4>[ACARS Report] be related as Parameter Recording Task</h4>
        <div class="related-items">
          <el-tag v-for="(item, index) in relatedData.related_acars_records"
                  :key="index"
                  type="success"> {{ item.acars.value }} </el-tag>
          <p v-if="isEmptyArray(relatedData.related_acars_records, 'acars', 'value')"> No related ACARS records </p>
        </div>
      </div>
      <!-- 4. 关联规则 -->
      <div class="related-section">
        <h4>[Rule] be related as Task</h4>
        <div class="related-items">
          <el-tag v-for="(item, index) in relatedData.related_rules"
                  :key="index"
                  type="warning"> {{ item.rule.name }} </el-tag>
          <p v-if="isEmptyArray(relatedData.related_rules, 'rule', 'name')"> No related Rules </p>
        </div>
      </div>
      <!-- 5. HMU关联ACARS -->
      <div class="related-section">
        <h4>[ACARS Report] related (HMU)</h4>
        <div class="related-items">
          <el-tag v-if="relatedData.acars_report_detail && relatedData.acars_report_detail.value"
                  type="success"> {{ relatedData.acars_report_detail.value }} </el-tag>
          <p v-else> No related ACARS Report </p>
        </div>
      </div>
      <div slot="footer"
           class="g-flex-end">
        <el-button class="global-table-btn btn-type-info"
                   icon="el-icon-circle-close"
                   @click="deleteVisible = false">Close</el-button>
        <el-button class="global-table-btn btn-type-danger"
                   icon="el-icon-delete"
                   @click="executeDelete">Confirm Delete</el-button>
      </div>
    </el-dialog>
    <!-- 分页：优化固定底部布局，统一全局样式 -->
    <div class="global-page-tail-right">
      <div class="tail-content-wrapper">
        <div class="tail-left-content">
        </div>
        <div class="tail-btn-group">
          <el-pagination background
                         layout="total, sizes, prev, pager, next, jumper"
                         :total="totalNum"
                         :page-size="pageSize"
                         :page-sizes="[20, 50, 100]"
                         :current-page="currentPage"
                         @size-change="handleSizeChange"
                         @current-change="handleCurrentChange" />
        </div>
      </div>
    </div>
  </div>
</template>
<script>
import { handleDownloadModule } from '@/utils/downloadUtil';
import { getTasks, addTask, deleteTask, getTaskRelatedModels } from '@/api/task.js'

export default {
  data() {
    return {
      // 表格中的全部信息
      totalTask: [],
      search: '',
      typeOptions: [
        {
          value: 'Parameter Recording Task',
          text: 'Parameter Recording Task'
        },
        {
          value: 'HMU Event Task',
          text: 'HMU Event Task'
        },
        // {
        //   value: 'Parameter Association',
        //   text: 'Parameter Association'
        // }
      ],
      totalNum: 0,
      pageSize: 100,
      currentPage: 1,
      loading: false, // loading状态变量
      relateTitle: "Related Information",
      relatedInfoVisible: false,
      deleteVisible: false,
      currentTask: {},
      currentTaskIndex: null, // 新增：修复未定义变量报错
      // 存储关联数据
      relatedData: {
        acars_report_detail: {},
        related_parameters: [],
        related_derived_parameters: [],
        related_acars_records: [],
        related_rules: []
      }
    }
  },
  created() {
    const storedProjectId = sessionStorage.getItem('project_id');
    if (storedProjectId) {
      this.$store.dispatch('user/setProject', storedProjectId);
    }
  },
  watch: {
    $route(to) {
      // 路由变化时重新处理参数
      if (to.query.currentPage || to.query.pageSize) {
        this.handleQueryParams(to.query);
      }
    }
  },
  mounted() {
    this.handleQueryParams(this.$route.query);
    this.taskLibraryInit()

    this.$bus.$on('totalTask', (data) => {
      const tmpTask = JSON.parse(JSON.stringify(this.$store.state.tasks.totalTask))
      this.totalTask = tmpTask
    })
  },
  methods: {
    // 上传按钮回调：显示未完善提示
    handleUpload() {
      this.$message({
        message: 'Not yet perfected',
        type: 'warning',
        duration: 2000
      });
    },

    isEmptyArray(arr, nestedKey, propKey) {
      // 数组不存在或长度为0
      if (!arr || arr.length === 0) return true;
      // 检查数组中所有项的嵌套属性是否都无效
      return arr.every(item => {
        const nestedObj = item[nestedKey];
        return !nestedObj || !nestedObj[propKey];
      });
    },

    handleDownload() {
      // 调用工具函数，注入Vue实例的方法
      handleDownloadModule({
        projectId: this.$store.getters.project_id,
        module: 'tasks',
        showLoading: this.$loading,
        showMessage: this.$message
      });
    },

    handleQueryParams(query) {
      // 转换为数字并设置默认值
      this.currentPage = Number(query.currentPage) || 1;
      this.pageSize = Number(query.pageSize) || this.pageSize;
      console.log(`接收参数：currentPage=${this.currentPage}, pageSize=${this.pageSize}`);
    },

    filterHandler(value, row, column) {
      const property = column['property'];
      return row[property] === value;
    },

    createNewTask() {
      this.$router.push({
        name: 'EditTask',
        query: {
          index: -1
        }
      })
    },

    editTask(index, row) {
      this.$router.push({
        name: 'EditTask',
        query: {
          index: row.id,
        },
        params: {
          index: 1,
          currentPage: this.currentPage,
          pageSize: this.pageSize
        }
      })
    },

    async copyTask(index, row) {
      try {
        this.loading = true; // 复制时显示loading
        const newRow = { ...row };
        const baseName = newRow.task_name;
        let suffix = 1;
        let newName = `${baseName}_copy_${suffix}`;

        // 获取所有任务用于检查名称唯一性
        let tmpObj = { project_id: this.$store.getters.project_id };
        let allTotalTask = [];
        const res = await getTasks(tmpObj);
        allTotalTask = res.data || [];

        // 生成唯一名称
        while (allTotalTask.some(task => task.task_name === newName)) {
          suffix++;
          newName = `${baseName}_copy_${suffix}`;
        }

        // 关键修改：添加原任务ID（用于后端复制关系表）
        newRow.original_task_id = row.id;
        newRow.task_name = newName;
        newRow.id = null;
        newRow.guid = null;

        // 调用新增接口
        await addTask(newRow);
        this.$message.success('Copy task success!');
        await this.taskLibraryInit(); // 刷新数据
      } catch (error) {
        console.error('复制任务失败：', error);
        this.$message.error('Failed to copy task!');
      } finally {
        this.loading = false; // 无论成败都关闭loading
      }
    },

    async handleView(index, row) {
      try {
        // 调用接口，传入row.id获取关联数据
        const response = await getTaskRelatedModels(row.id);

        this.relateTitle = row.task_name

        // 存储接口返回的关联数据
        this.relatedData = {
          related_parameters: response.data.related_parameters || [],
          related_derived_parameters: response.data.related_derived_parameters || [],
          related_acars_records: response.data.related_acars_records || [],
          related_rules: response.data.related_rules || [],
          acars_report_detail: response.data.acars_report_detail || {}
        };

        // 打开弹窗
        this.relatedInfoVisible = true;
      } catch (error) {
        console.error("获取关联信息失败:", error);
        this.$message.error("Failed to load related information");
      }
    },

    async deleteTasks(index, row) {
      this.currentTaskIndex = index; // 赋值：修复未定义变量报错
      this.currentTask = row;
      this.deleteVisible = true;

      // 提前加载关联数据，用于删除弹窗展示
      try {
        const response = await getTaskRelatedModels(row.id);
        this.relatedData = {
          related_parameters: response.data.related_parameters || [],
          related_derived_parameters: response.data.related_derived_parameters || [],
          related_acars_records: response.data.related_acars_records || [],
          related_rules: response.data.related_rules || [],
          acars_report_detail: response.data.acars_report_detail || {}
        };
      } catch (error) {
        console.error("获取删除关联信息失败:", error);
      }
    },

    // 执行实际删除操作（提取为单独方法便于复用）
    async executeDelete() {
      if (!this.currentTask || this.currentTaskIndex === null) return;

      try {
        this.loading = true; // 删除时显示loading
        // 从本地列表移除
        this.totalTask.splice(this.currentTaskIndex, 1);
        this.$store.commit('tasks/taskChange', this.totalTask);

        // 调用接口删除
        await deleteTask(this.currentTask.id);
        await this.taskLibraryInit();

        this.$message({
          type: 'success',
          message: 'Delete successful!'
        });

        // 关闭对话框
        this.deleteVisible = false;
      } catch (err) {
        console.error('Delete failed:', err);
        this.$message.error('Delete failed');
      } finally {
        this.loading = false; // 关闭loading
      }
    },

    // 实现从数据库初始化Task页面的功能（核心：完善loading控制）
    async taskLibraryInit() {
      try {
        this.loading = true; // 开始请求，显示loading
        let tmpObj = {
          project_id: this.$store.getters.project_id,
          page: this.currentPage,
          limit: this.pageSize,
          task_name: this.search,
          flag: true
        };

        const res = await getTasks(tmpObj); // 改用await更易控制流程
        if (res.data.length !== 0) {
          this.totalTask = JSON.parse(JSON.stringify(res.data))
          this.totalNum = res.total
          this.$store.commit('tasks/taskChange', this.totalTask)
        } else {
          this.totalTask = []
          this.totalNum = 0
          this.$store.commit('tasks/taskChange', this.totalTask)
        }
      } catch (error) {
        console.error('获取任务数据失败：', error);
        this.$message.error('Failed to load task data!');
        this.totalTask = [];
        this.totalNum = 0;
      } finally {
        this.loading = false; // 无论成功/失败，最终关闭loading
      }
    },

    async handleSizeChange(val) {
      this.pageSize = val
      this.currentPage = 1; // 切换页大小时重置页码为第一页
      await this.taskLibraryInit(); // 直接调用带loading的初始化方法
    },

    async handleCurrentChange(val) {
      this.currentPage = val
      await this.taskLibraryInit(); // 直接调用带loading的初始化方法
    },

    // 修复点2：新增搜索输入处理方法
    handleSearchInput(val) {
      this.search = val;
      this.onSearchChange();
    },

    // 修复点3：新增搜索框清空处理方法
    handleSearchClear() {
      this.search = '';
      this.onSearchChange();
    },

    onSearchChange() {
      console.log("搜索关键词：", this.search)
      this.currentPage = 1;
      this.taskLibraryInit()
    },
  }
}
</script>
<style scoped lang="scss">
// 移除冗余样式，统一布局风格，无@extend
// 分页样式优化
.pageTail {
  ::v-deep .el-pagination {
    .el-pager li {
      color: #2c3e50;

      &.is-active {
        background-color: #2c3e50;
        color: #fff;
      }
    }

    .el-pagination__sizes .el-input .el-input__inner {
      color: #2c3e50;
    }
  }
}

// 表格操作按钮间距优化
::v-deep .el-table .el-button {
  margin: 0 4px;
}

// 弹窗整体样式优化
.related-dialog {
  ::v-deep .el-dialog__body {
    padding: 24px;
    max-height: 600px;
    overflow-y: auto;
    box-sizing: border-box;
  }

  ::v-deep .el-dialog__footer {
    padding: 16px 24px;
    text-align: center;
  }
}

// 关联信息区域样式（复用原有功能，优化布局）
.dialog-title-content {
  font-size: 14px;
  color: #333;
  margin-bottom: 16px;
  padding-bottom: 8px;
  border-bottom: 1px solid #f0f0f0;
}

.related-section {
  width: 100%;
  padding: 16px;
  background-color: #fafafa;
  border-radius: 8px;
  box-sizing: border-box;
  margin-bottom: 16px;

  h4 {
    margin: 0 0 12px 0;
    color: #333;
    font-size: 14px;
    font-weight: 600;
  }

  .related-items {
    min-height: 40px;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;

    p {
      margin: 0;
      color: #999;
      font-size: 13px;
      float: none; // 移除冗余浮动
    }
  }
}

// 优化loading样式
::v-deep .el-loading-mask {
  z-index: 2000; // 确保loading层级高于表格
}

::v-deep .el-loading-text {
  font-size: 14px;
  color: #666;
}

// 响应式适配：小屏幕优化
@media (max-width: 768px) {
  .pageTail {
    padding: 12px 8px;
  }

  ::v-deep .el-pagination {
    font-size: 12px;
  }

  ::v-deep .el-table .el-button {
    padding: 6px 8px;
    font-size: 12px;
  }

  .related-dialog {
    ::v-deep .el-dialog {
      width: 95% !important;
    }
  }
}
</style>

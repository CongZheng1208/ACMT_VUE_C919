<template>
  <div>
    <el-row :gutter="20">
      <!-- RELATED TASKS 区域 -->
      <el-col :span="12">
        <div class="global-subcard-left">
          <div class="global-card-header">
            <div class="card-header-left">
              <i class="el-icon-s-grid card-icon"></i>
              <h2 class="card-title">RELATED TASKS</h2>
              <div class="task-stats"> Total: {{ relatedTaskNum }} </div>
            </div>
          </div>
          <div class="global-card-body">
            <!-- 替换表格为拖拽容器 -->
            <div class="task-drag-container"
                 @dragover="handleDragOver"
                 @drop="handleDrop('related')"
                 :style="{ height: '72vh' }">
              <!-- 空状态提示 -->
              <div v-if="relatedTask.length === 0"
                   class="empty-task-tip">
                <span>No related tasks yet</span>
                <p>Drag tasks from Task Library to add</p>
              </div>
              <!-- 关联任务拖拽卡片列表 -->
              <!-- 关联任务拖拽卡片列表 -->
              <div v-for="(task, index) in relatedTask"
                   :key="task.guid || index"
                   class="task-card"
                   :draggable="true"
                   @dragstart="handleDragStart('related', index)"
                   @dragend="handleDragEnd"
                   :class="{
                    'task-card-dragging': draggingState.source === 'related' && draggingState.index === index,
                    'task-card-highlighted': highlightedIndex === index
                  }">
                <!-- 排序序号 + 拖拽手柄 -->
                <div class="task-card-sort"
                     v-if="!task.showPositionInput">
                  <i class="el-icon-menu drag-handle"></i>
                  <!-- 点击排序序号触发显示位置调整区域 -->
                  <span class="sort-order-text"
                        @click="togglePositionInput(index)"
                        :class="{ 'sort-order-clickable': true }"> {{ task.sort_order }} </span>
                </div>
                <div class="task-card-position"
                     v-if="task.showPositionInput"
                     :class="{ 'position-input-visible': task.showPositionInput }">
                  <el-input-number v-model="task.positionInput"
                                   controls-position="right"
                                   :min="1"
                                   :max="relatedTaskNum"
                                   size="mini"
                                   placeholder="Pos"
                                   class="task-position-input" />
                  <el-button icon="el-icon-check"
                             class="global-operation-btn primary position-confirm-btn"
                             @click="moveItem(index, task.positionInput)"></el-button>
                </div>
                <!-- 任务名称 -->
                <el-tooltip effect="dark"
                            :content="task.task_name"
                            placement="top"
                            :enterable="true"
                            :delay="100">
                  <div class="task-card-name"> {{ task.task_name }} </div>
                </el-tooltip>
                <!-- 任务类型 -->
                <div class="task-card-type"> {{ task.task_type }} </div>
                <!-- 位置调整 - 条件显示 + 动画效果 -->
                <!-- 操作按钮 -->
                <div class="task-card-actions">
                  <el-button icon="el-icon-top"
                             class="global-operation-btn primary"
                             size="mini"
                             @click="buttonUp(index)"
                             :disabled="index === 0"></el-button>
                  <el-button icon="el-icon-bottom"
                             class="global-operation-btn primary"
                             size="mini"
                             @click="buttonDown(index)"
                             :disabled="index === relatedTaskNum - 1"></el-button>
                  <el-button icon="el-icon-delete"
                             class="global-operation-btn danger"
                             size="mini"
                             @click="relatedToLibrary(index, task)"></el-button>
                </div>
              </div>
              <!-- 底部统计 -->
            </div>
          </div>
        </div>
      </el-col>
      <!-- TASK LIBRARY 区域 -->
      <!-- TASK LIBRARY 区域 -->
      <el-col :span="12">
        <div class="global-subcard-right">
          <div class="global-card-header">
            <div class="card-header-left">
              <i class="el-icon-s-grid card-icon"></i>
              <h2 class="card-title">TASK LIBRARY</h2>
              <div class="task-stats"> Total: {{ filteredTaskLibrary.length }} </div>
            </div>
            <!-- 搜索筛选栏移到header右侧 -->
            <div class="card-header-right">
              <div class="library-search-wrapper">
                <el-input v-model="search"
                          size="mini"
                          placeholder="Enter keywords to search"
                          prefix-icon="el-icon-search" />
                <!-- 任务类型筛选 -->
                <el-select v-model="selectedTypeFilter"
                           size="mini"
                           placeholder="Filter by task type"
                           clearable
                           @change="filterByType"
                           class="type-filter-select">
                  <el-option v-for="option in typeOptions"
                             :key="option.value"
                             :label="option.text"
                             :value="option.value" />
                </el-select>
              </div>
            </div>
          </div>
          <div class="global-card-body">
            <!-- 移除原有搜索筛选栏 -->
            <!-- 任务库拖拽容器 -->
            <div class="task-drag-container library-container"
                 @dragover="handleDragOver"
                 @drop="handleDrop('library')"
                 :style="{ height: '72vh' }">
              <!-- 空状态提示 -->
              <div v-if="filteredTaskLibrary.length === 0"
                   class="empty-task-tip">
                <span>No tasks found</span>
                <p>Try adjusting your search or filter criteria</p>
              </div>
              <!-- 任务库拖拽卡片列表 - 添加禁用状态判断 -->
              <div v-for="(task, index) in filteredTaskLibrary"
                   :key="task.guid || index"
                   class="task-card library-card"
                   :draggable="!isTaskInRelated(task)"
                   @dragstart="handleDragStart('library', index)"
                   @dragend="handleDragEnd"
                   :class="{
                    'task-card-dragging': draggingState.source === 'library' && draggingState.index === index,
                    'task-card-disabled': isTaskInRelated(task)
                  }"> <!-- 添加按钮 - 已关联则禁用 -->
                <div class="task-card-add-btn">
                  <el-button icon="el-icon-plus"
                             class="global-operation-btn primary"
                             size="mini"
                             @click="libraryToRelated(index, task)"
                             :disabled="isTaskInRelated(task)" /> <i class="el-icon-s-data drag-handle library-handle"
                     :class="{ 'disabled-handle': isTaskInRelated(task) }"></i>
                </div>
                <el-tooltip effect="dark"
                            :content="task.task_name"
                            placement="top"
                            :enterable="true"
                            :delay="100">
                  <div class="task-card-name"> {{ task.task_name }} </div>
                </el-tooltip>
                <!-- 任务类型 -->
                <div class="task-card-type"> {{ task.task_type }} </div>
              </div>
              <!-- 底部统计 -->
            </div>
          </div>
        </div>
      </el-col>
    </el-row>
  </div>
</template>
<script>
import { getRules, addRule, updateRule, deleteRule } from '@/api/rule.js'
import { getTasks } from '@/api/task.js'

export default {
  data() {
    return {
      taskLibrary: [],
      relatedTask: [],
      search: '',
      selectedTypeFilter: '', // 任务类型筛选值
      typeOptions: [
        {
          value: 'Parameter Recording Task',
          text: 'Parameter Recording Task'
        },
        {
          value: 'HMU Event Task',
          text: 'HMU Event Task'
        }
      ],
      // 拖拽状态管理
      draggingState: {
        source: '', // 'related' 或 'library'
        index: -1,
        item: null
      },
      highlightedIndex: -1 // 高亮索引（用于操作反馈）
    }
  },
  mounted() {
    this.relateTaskInit()
    this.taskLibraryInit()
  },
  created() {
    const storedProjectId = sessionStorage.getItem('project_id');
    if (storedProjectId) {
      this.$store.dispatch('user/setProject', storedProjectId);
    }
  },
  computed: {
    // 原始任务库数量
    taskLibraryNum() {
      return this.taskLibrary.length;
    },
    // 关联任务数量
    relatedTaskNum() {
      return this.relatedTask.length
    },
    // 筛选后的任务库列表
    filteredTaskLibrary() {
      let filtered = [...this.taskLibrary];

      // 搜索筛选
      if (this.search) {
        const searchLower = this.search.toLowerCase();
        filtered = filtered.filter(task =>
          task.task_name.toLowerCase().includes(searchLower)
        );
      }

      // 类型筛选
      if (this.selectedTypeFilter) {
        filtered = filtered.filter(task =>
          task.task_type === this.selectedTypeFilter
        );
      }

      return filtered;
    }
  },
  methods: {
    // 初始化任务库
    taskLibraryInit() {
      let tmpObj = {
        project_id: this.$store.getters.project_id,
      };
      getTasks(tmpObj).then((res) => {
        if (res.data.length !== 0) {
          this.taskLibrary = JSON.parse(JSON.stringify(res.data))
        } else {
          this.taskLibrary = []
        }
      })
    },
    isTaskInRelated(task) {
      return this.relatedTask.some(t => t.guid === task.guid);
    },


    // 新增：切换位置输入框显示/隐藏
    togglePositionInput(index) {
      // 先关闭所有其他任务的位置输入框
      this.relatedTask.forEach((task, i) => {
        if (i !== index) {
          task.showPositionInput = false;
        }
      });
      // 切换当前任务的位置输入框状态
      this.relatedTask[index].showPositionInput = !this.relatedTask[index].showPositionInput;
      // 如果是显示状态，自动填充当前排序值到输入框
      if (this.relatedTask[index].showPositionInput) {
        this.relatedTask[index].positionInput = this.relatedTask[index].sort_order;
      }
    },

    // 修改：初始化关联任务 - 添加showPositionInput字段
    relateTaskInit() {
      let tmpObj = {
        id: this.$route.query.index,
        project_id: this.$store.getters.project_id,
        page: 1,
        limit: 100
      };
      getRules(tmpObj).then((res) => {
        if (res.data.length !== 0) {
          this.relatedTask = res.data[0].tasks.map((task, index) => ({
            ...task,
            sort_order: task.sort_order !== undefined ? task.sort_order : index + 1,
            positionInput: '',
            showPositionInput: false // 新增：默认隐藏位置输入框
          }));
          this.relatedTask.sort((a, b) => a.sort_order - b.sort_order);
        } else {
          this.relatedTask = []
        }
      })
    },

    // 修改：从库添加到关联任务 - 初始化showPositionInput
    libraryToRelated(index, row) {
      // 检查是否已存在
      const existsInRelated = this.relatedTask.some(task => task.guid === row.guid);
      if (existsInRelated) {
        this.$message.warning('The task is already in the related list.');
        return;
      }

      // 添加新任务
      this.relatedTask.push({
        ...row,
        sort_order: this.relatedTask.length + 1,
        positionInput: '',
        showPositionInput: false // 新增：默认隐藏
      });

      this.updateSortOrders();
    },

    // 修改：moveItem方法 - 完成后关闭输入框
    moveItem(currentIndex, positionInput) {
      const moveToIndex = parseInt(positionInput) - 1;
      if (moveToIndex >= 0 && moveToIndex < this.relatedTask.length && moveToIndex !== currentIndex) {
        const itemToMove = this.relatedTask.splice(currentIndex, 1)[0];
        this.relatedTask.splice(moveToIndex, 0, itemToMove);
        this.updateSortOrders();
        // 设置高亮反馈
        this.highlightedIndex = moveToIndex;
        setTimeout(() => this.highlightedIndex = -1, 2000);

        // 关闭位置输入框
        this.relatedTask[moveToIndex].showPositionInput = false;
      } else {
        this.$message.error('Invalid position input');
      }
    },
    // 类型筛选处理
    filterByType() {
      // 由computed属性自动处理筛选，无需额外逻辑
    },


    // 保存关联任务信息
    saveRelatedTaskInfo() {
      return {
        tasks: this.relatedTask.map(task => ({
          id: task.id,
          guid: task.guid,
          task_name: task.task_name,
          task_type: task.task_type,
          sort_order: task.sort_order
        }))
      };
    },



    // 从关联任务移除到库
    relatedToLibrary(index, row) {
      // 从关联任务中移除
      this.relatedTask.splice(index, 1);

      // 更新剩余任务的排序值
      this.updateSortOrders();

      // 检查是否已在库中，不在则添加
      const existsInLibrary = this.taskLibrary.some(task => task.guid === row.guid);
      if (!existsInLibrary) {
        this.taskLibrary.push(row);
      }

      this.highlightedIndex = -1; // 清除高亮
    },

    // 下移
    buttonDown(index) {
      if (index < this.relatedTask.length - 1) {
        const nextItem = this.relatedTask.splice(index + 1, 1)[0];
        this.relatedTask.splice(index, 0, nextItem);
        this.updateSortOrders();

        // 设置高亮反馈
        this.highlightedIndex = index + 1;
        setTimeout(() => this.highlightedIndex = -1, 2000);
      }
    },

    // 上移
    buttonUp(index) {
      if (index > 0) {
        const currentItem = this.relatedTask.splice(index, 1)[0];
        this.relatedTask.splice(index - 1, 0, currentItem);
        this.updateSortOrders();

        // 设置高亮反馈
        this.highlightedIndex = index - 1;
        setTimeout(() => this.highlightedIndex = -1, 2000);
      }
    },

    // 更新所有任务的排序值
    updateSortOrders() {
      this.relatedTask.forEach((task, index) => {
        task.sort_order = index + 1;
      });
    },

    // ===== 拖拽核心方法 =====
    // 开始拖拽
    handleDragStart(source, index) {
      // 存储拖拽源信息
      this.draggingState = {
        source,
        index,
        item: source === 'related'
          ? this.relatedTask[index]
          : this.filteredTaskLibrary[index]
      };

      // 设置拖拽数据
      event.dataTransfer.setData('text/plain', JSON.stringify({
        source,
        index,
        guid: this.draggingState.item.guid
      }));

      // 设置拖拽效果
      event.dataTransfer.effectAllowed = 'move';
    },

    // 拖拽结束
    handleDragEnd() {
      // 重置拖拽状态
      this.draggingState = {
        source: '',
        index: -1,
        item: null
      };
    },

    // 拖拽经过容器
    handleDragOver(event) {
      // 阻止默认行为，允许drop
      event.preventDefault();
      event.dataTransfer.dropEffect = 'move';
    },

    // 放置拖拽元素
    handleDrop(target) {
      event.preventDefault();

      // 获取拖拽数据
      const dragData = JSON.parse(event.dataTransfer.getData('text/plain'));
      const { source, index: dragIndex, guid } = dragData;
      const dragItem = this.draggingState.item;

      // 1. 同列表内拖拽排序（仅关联任务列表支持）
      if (source === target && target === 'related') {
        // 获取目标位置
        const targetElement = event.target.closest('.task-card');
        if (!targetElement) return;

        const targetIndex = Array.from(targetElement.parentElement.children).findIndex(
          el => el === targetElement && el.classList.contains('task-card')
        );

        if (targetIndex !== -1 && targetIndex !== dragIndex) {
          // 执行同列表排序
          const itemToMove = this.relatedTask.splice(dragIndex, 1)[0];
          this.relatedTask.splice(targetIndex, 0, itemToMove);
          this.updateSortOrders();

          // 高亮反馈
          this.highlightedIndex = targetIndex;
          setTimeout(() => this.highlightedIndex = -1, 2000);
        }
      }

      // 2. 跨列表拖拽
      else if (source !== target) {
        // 从任务库拖到关联列表
        if (source === 'library' && target === 'related') {
          this.libraryToRelated(dragIndex, dragItem);
        }
        // 从关联列表拖回任务库
        else if (source === 'related' && target === 'library') {
          this.relatedToLibrary(dragIndex, dragItem);
        }
      }
    }
  }
}
</script>
<style scoped>
/* 表格底部样式保留 */
.tableBottom {
  margin-top: -1px;
  padding: 5px;
  background: #fff;
  border-top: 1.2px solid #EBEEF5;
  position: relative;
}

.rounded-button {
  border-radius: 50%;
  width: 20px;
  height: 20px;
  padding: 0;
  display: flex;
  justify-content: center;
  align-items: center;
}

/* ===== 拖拽容器样式 ===== */
.task-drag-container {
  width: 100%;
  overflow-y: auto;
  overflow-x: hidden;
  box-sizing: border-box;
  padding: 8px;
  border-radius: 6px;
  border: 1px solid #EBEEF5;
  background-color: #f8f9fa;
}

/* 任务库容器调整 */
.library-container {
  background-color: #fafbfc;
}

/* 空状态提示 */
.empty-task-tip {
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: #909399;
  padding: 20px;
  text-align: center;
}

.empty-task-tip p {
  margin-top: 8px;
  font-size: 12px;
  color: #c0c4cc;
}

/* ===== 任务卡片样式 ===== */
.task-card {
  display: flex;
  align-items: center;
  padding: 12px 16px;
  margin-bottom: 8px;
  background-color: #fff;
  border-radius: 6px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
  transition: all 0.3s ease;
  cursor: grab;
  border-left: 3px solid transparent;
}

.task-card:hover {
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
  border-left-color: #409EFF;
}

/* 拖拽中的卡片样式 */
.task-card-dragging {
  opacity: 0.8;
  cursor: grabbing;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  transform: scale(1.01);
  background-color: #f0f9ff;
}

/* 操作后的高亮样式 */
.task-card-highlighted {
  background-color: #e6f7ff;
  border-left-color: #1890ff;
  animation: highlightPulse 2s ease-out;
}

@keyframes highlightPulse {
  0% {
    background-color: #bae7ff;
  }

  50% {
    background-color: #e6f7ff;
  }

  100% {
    background-color: #fff;
  }
}

/* 任务库卡片样式调整 */
.library-card {
  border-left-color: #baa4e2;
}

.library-card:hover {
  border-left-color: #8741c0;
}

/* ===== 卡片内部布局 ===== */
/* 排序/添加按钮区域 */
.task-card-sort,
.task-card-add-btn {
  display: flex;
  align-items: center;
  width: 80px;
  justify-content: center;
  color: #409EFF;
}

/* 拖拽手柄 */
.drag-handle {
  margin-right: 6px;
  cursor: grab;
  color: #909399;
}

.library-handle {
  margin-left: 8px;
  color: #baa4e2;
}

/* 排序序号文本 */
.sort-order-text {
  font-weight: 500;
  color: #409EFF;
}

/* 任务名称 */
.task-card-name {
  flex: 1;
  padding: 0 16px;
  font-size: 14px;
  color: #303133;
  font-weight: 500;
  min-width: 120px;
}

/* 任务类型 */
.task-card-type {
  width: 180px;
  text-align: center;
  color: #606266;
  font-size: 13px;
  background-color: #f5f7fa;
  padding: 4px 8px;
  border-radius: 4px;
}

/* 位置调整区域 */
.task-card-position {
  /* display: flex; */
  align-items: center;
  gap: 8px;
  /* width: 180px; */
  padding: 0 8px;
}

.task-position-input {
  width: 80px !important;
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

/* 任务统计信息 */
.task-stats {
  padding: 12px 16px;
  text-align: right;
  color: #909399;
  font-size: 13px;
  border-top: 1px solid #EBEEF5;
  /* margin-top: 8px; */
}

/* ===== 任务库搜索筛选区域 ===== */
.library-search-wrapper {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 12px;
  padding: 0 8px;
}

.type-filter-select {
  width: 200px;
}

/* ===== 响应式适配 ===== */
@media (max-width: 1200px) {
  .task-card {
    flex-wrap: wrap;
  }

  .task-card-sort,
  .task-card-add-btn {
    width: 100%;
    margin-bottom: 8px;
    justify-content: flex-start;
  }

  .task-card-name {
    width: 100%;
    padding: 0 0 8px 0;
    min-width: auto;
  }

  .task-card-type {
    width: 100%;
    text-align: left;
    padding: 0 0 8px 0;
    margin-bottom: 8px;
  }

  .task-card-position {
    width: 100%;
    padding: 0 0 8px 0;
  }

  .task-card-actions {
    width: 100%;
    justify-content: flex-end;
  }

  .library-search-wrapper {
    flex-direction: column;
    gap: 8px;
  }

  .type-filter-select {
    width: 100%;
  }
}

@media (max-width: 768px) {
  .task-drag-container {
    height: 50vh !important;
  }

  .library-container {
    height: calc(50vh - 40px) !important;
  }
}

/* ===== Header布局样式 ===== */
.global-card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 16px;
}

.card-header-left {
  display: flex;
  align-items: center;
  gap: 8px;
}

.card-header-right {
  flex-shrink: 0;
  /* 防止被挤压 */
}

/* ===== 禁用状态样式 ===== */
.task-card-disabled {
  background-color: #f5f5f5;
  cursor: not-allowed;
  opacity: 0.7;
  border-left-color: #ccc !important;
}

.task-card-disabled:hover {
  box-shadow: none !important;
  border-left-color: #ccc !important;
}

.disabled-handle {
  color: #ccc !important;
  cursor: not-allowed !important;
}

/* ===== 搜索筛选栏样式调整 ===== */
.library-search-wrapper {
  display: flex;
  align-items: center;
  gap: 8px;
  /* 缩小间距适配header */
  margin-bottom: 0 !important;
  /* 移除原有底部间距 */
  padding: 0 !important;
}

.type-filter-select {
  width: 180px !important;
  /* 缩小宽度适配header */
}

/* ===== 响应式适配 ===== */
@media (max-width: 1200px) {
  .global-card-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }

  .library-search-wrapper {
    width: 100%;
    flex-direction: column;
    gap: 8px;
  }

  .type-filter-select {
    width: 100% !important;
  }
}

/* ===== 排序序号点击样式 ===== */
.sort-order-clickable {
  cursor: pointer;
  position: relative;
}

.sort-order-clickable:hover {
  color: #1890ff;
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
  border-top: 3px solid #909399;
  vertical-align: middle;
  transition: all 0.2s ease;
}

.sort-order-clickable:hover::after {
  border-top-color: #1890ff;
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
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

/* 显示状态 */
.position-input-visible {
  display: flex !important;
  opacity: 1;
  transform: translateX(0);
}

/* ===== 调整卡片布局，优化空间 ===== */
.task-card {
  /* 原有样式保留，新增 */
  position: relative;
  flex-wrap: nowrap;
  /* 非响应式下不换行 */
}

.task-card-name {
  flex: 1;
  /* 占满剩余空间 */
  min-width: unset;
  /* 移除最小宽度限制 */
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.task-card-type {
  width: auto;
  /* 自适应宽度 */
  padding: 4px 12px;
  margin: 0 8px;
  flex-shrink: 0;
  /* 不被挤压 */
}

.task-card-actions {
  flex-shrink: 0;
  /* 操作按钮不被挤压 */
}

/* 响应式适配调整 */
@media (max-width: 1200px) {
  .task-card {
    flex-wrap: wrap;
  }

  .task-card-position {
    width: 100%;
    margin-top: 8px;
    justify-content: flex-start;
  }
}
</style>

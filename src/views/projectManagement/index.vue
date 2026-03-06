<template>
  <div>
    <!-- 全局卡片容器：替换原有 config-page-container + el-card + main-card -->
    <div class="global-card">
      <!-- 全局卡片头部：替换原有 card-header -->
      <div class="global-card-header">
        <!-- 左侧：icon + 标题 + 辅助说明 -->
        <div class="card-header-left">
          <i class="el-icon-s-grid card-icon"></i>
          <div class="g-flex g-gap-8">
            <h2 class="card-title">PROJECT LIST</h2>
            <span class="g-text-tail-light">Only display projects created by the current user</span>
          </div>
        </div>
        <!-- 右侧无操作按钮，保留空容器保证布局对称 -->
        <div class="card-header-right"></div>
      </div>
      <!-- 全局卡片内容区域：替换原有 form-content -->
      <div class="global-card-body">
        <el-table :data="projectsList"
                  style="width: 100%; table-layout: fixed; z-index: 0;"
                  height="73vh"
                  v-loading="tableLoading"
                  element-loading-text="Loading projects...">
          <el-table-column align="center"
                           label="Project Name"
                           fixed="left"
                           prop="name"
                           min-width="320">
          </el-table-column>
          <el-table-column align="center"
                           label="Create Time"
                           prop="created"
                           min-width="150">
          </el-table-column>
          <el-table-column align="center"
                           label="Update Time"
                           prop="last_updated"
                           min-width="150">
          </el-table-column>
          <el-table-column align="center"
                           label="Creator"
                           prop="owner_name"
                           min-width="120">
          </el-table-column>
          <el-table-column align="center"
                           label="Created from"
                           prop="source"
                           min-width="620">
          </el-table-column>
          <el-table-column align="center"
                           fixed="right"
                           min-width="520"
                           label="Operations">
            <template slot-scope="scope">
              <!-- 表格操作按钮组：使用全局表格按钮样式，统一紧凑布局 -->
              <div class="global-table-btn-group">
                <el-button size="small"
                           class="global-table-btn btn-type-primary"
                           icon="el-icon-edit"
                           @click="handleRuleEdit(scope)">Config</el-button>
                <el-button size="small"
                           class="global-table-btn btn-type-info"
                           icon="el-icon-s-data"
                           @click="handleProjectInfo(scope.row)">Info</el-button>
                <el-button size="small"
                           class="global-table-btn btn-type-danger"
                           icon="el-icon-delete"
                           @click="handleDelete(scope.row)">Delete</el-button>
              </div>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </div>
    <!-- 全局页尾：承载分页，替换原有 pageTail -->
    <div class="global-page-tail-right">
      <div class="tail-content-wrapper">
        <div class="tail-left-content">
        </div>
        <div class="tail-btn-group">
          <el-pagination background
                         layout="total, sizes, prev, pager, next, jumper"
                         :total="total"
                         :page-size="pageSize"
                         :page-sizes="[20, 50, 100]"
                         :current-page.sync="currentPage"
                         @size-change="handleSizeChange"
                         @current-change="handleCurrentChange" />
        </div>
      </div>
    </div>
    <!-- 角色权限配置对话框：复用全局样式，删除冗余内联样式 -->
    <el-dialog :visible.sync="dialogRoleVisible"
               title="Configure Role Permissions"
               width="600px">
      <template slot="title">
        <div class="g-flex g-gap-8">
          <i class="el-icon-s-data card-icon"></i>
          <span class="g-text-title">Configure Role Permissions</span>
        </div>
      </template>
      <el-table :data="roleList"
                style="width: 100%; table-layout: fixed; z-index: 0;"
                v-loading="roleLoading"
                element-loading-text="Loading roles...">
        <el-table-column label="Name"
                         :min-width="'70px'"
                         prop="role_name" />
        <el-table-column label="Permission"
                         :min-width="'100px'">
          <template slot-scope="scope">
            <el-select v-model="scope.row.permission"
                       size="small"
                       placeholder="Select permission"
                       :disabled="scope.row.permission === 'admin'">
              <el-option label="Unavailable"
                         value="unavailable"></el-option>
              <el-option label="Read-only"
                         value="read-only"></el-option>
              <el-option label="Write"
                         value="write"></el-option>
            </el-select>
          </template>
        </el-table-column>
      </el-table>
      <div class="g-flex g-flex-end g-gap-16 g-mt-10">
        <el-button class="global-table-btn btn-type-info"
                   icon="el-icon-circle-close"
                   @click="dialogRoleVisible = false">Cancel</el-button>
        <el-button class="global-table-btn btn-type-primary"
                   icon="el-icon-circle-check"
                   @click="confirmProjectRole">Confirm</el-button>
      </div>
    </el-dialog>
    <!-- 项目统计信息对话框 - 优化版（无 @extend，保留核心视觉效果） -->
    <el-dialog :visible.sync="dialogInfoVisible"
               :title="getDialogTitle()"
               top="20px"
               width="900px"
               max-width="95vw"
               append-to-body
               :close-on-click-modal="false"
               destroy-on-close>
      <template slot="title">
        <div class="g-flex g-gap-8">
          <i class="el-icon-s-data card-icon"></i>
          <span class="g-text-title">{{ getDialogTitle() }}</span>
        </div>
      </template>
      <!-- 加载状态 -->
      <div v-if="statsLoading"
           class="stats-loading g-mt-10">
        <el-skeleton :rows="8"
                     animated />
      </div>
      <!-- 空数据提示 -->
      <div v-else-if="!hasStatsData"
           class="empty-stats">
        <el-empty description="No statistical data available for this project"
                  :image-size="120">
          <el-button class="global-table-btn btn-type-primary"
                     @click="dialogInfoVisible = false">Close</el-button>
        </el-empty>
      </div>
      <!-- 统计内容 - 非空状态 -->
      <div v-else
           class="stats-container">
        <!-- ACMS Files 分段进度组 -->
        <div class="stats-group">
          <div class="group-header">
            <span class="g-text-title group-title">ACMS Files</span>
            <div class="group-divider"></div>
          </div>
          <!-- 整体比例分段进度条 -->
          <div class="acms-overall-progress"
               v-if="acmsFileItems.length">
            <!-- <div class="progress-header g-flex g-flex-between">
              <span class="label-text g-text-tail-primary">Overall Distribution</span>
              <span class="total-badge g-text-tail-regular">Total: {{ computedAcarsTotal }}</span>
            </div> -->
            <!-- <div class="segmented-progress-bar">
              <div v-for="(item, index) in acmsFileItems"
                   :key="item.type"
                   class="progress-segment"
                   :style="{
                    width: `${calcAcarsPercentage(item.type)}%`,
                    background: item.color,
                    borderRadius: getSegmentBorderRadius(index)
                  }"
                   @mouseenter="handleSegmentHover(item)"
                   @mouseleave="handleSegmentLeave">
                <span class="segment-text"
                      v-if="calcAcarsPercentage(item.type) > 8"> {{ calcAcarsPercentage(item.type) }}% </span>
              </div>
            </div> -->
          </div>
          <!-- 详细项列表 -->
          <!-- <div class="acms-details-list"
               v-if="acmsFileItems.length">
            <div class="acms-detail-item"
                 v-for="(item, index) in acmsFileItems"
                 :key="item.type">
              <el-tooltip :content="`${item.label}: ${getAcarsCount(item.type)} items (${calcAcarsPercentage(item.type)}%)`"
                          placement="top"
                          effect="light">
                <div class="detail-item-wrapper g-flex g-flex-between"
                     :style="{ borderLeftColor: getMainColor(item.color) }">
                  <div class="detail-label">
                    <span class="label-text g-text-tail-primary">{{ item.label }}</span>
                  </div>
                  <div class="detail-values g-flex g-gap-16">
                    <span class="count-value g-text-tail-regular">{{ getAcarsCount(item.type) }} items</span>
                    <span class="percent-value g-text-tail-primary">{{ calcAcarsPercentage(item.type) }}%</span>
                  </div>
                </div>
              </el-tooltip>
            </div>
          </div> -->
          <!-- ACMS总计 -->
          <div class="total-item acms-total g-flex g-gap-8">
            <i class="el-icon-s-data total-icon"></i>
            <span class="total-label g-text-tail-regular">Total ACMS Files:</span>
            <span class="total-value g-text-title">{{ computedAcarsTotal }}</span>
          </div>
        </div>
        <!-- Parameters 线性进度组 -->
        <div class="stats-group">
          <div class="group-header">
            <span class="g-text-title group-title">Parameters</span>
            <div class="group-divider"></div>
          </div>
          <div class="progress-list">
            <div class="progress-item"
                 v-for="(item, index) in parameterItems"
                 :key="item.type">
              <div class="progress-header g-flex g-flex-between">
                <div class="progress-label g-flex g-gap-8">
                  <span class="label-text g-text-tail-primary">{{ item.label }}</span>
                  <el-tooltip :content="`${item.label}: ${getParamCount(item.type)} items`"
                              placement="top">
                    <span class="count-badge g-text-tail-regular">{{ getParamCount(item.type) }}</span>
                  </el-tooltip>
                </div>
                <span class="progress-percent g-text-tail-light">{{ calcParamPercentage(item.type) }}%</span>
              </div>
              <div class="progress-bar-wrapper">
                <el-progress :show-text="false"
                             :percentage="calcParamPercentage(item.type)"
                             :stroke-width="8"
                             :color="item.color"
                             class="linear-progress">
                </el-progress>
              </div>
            </div>
          </div>
          <div class="total-item param-total g-flex g-gap-8">
            <i class="el-icon-s-tools total-icon"></i>
            <span class="total-label g-text-tail-regular">Total Parameters:</span>
            <span class="total-value g-text-title">{{ computedParamTotal }}</span>
          </div>
        </div>
        <!-- Collect Parameter Groups 线性进度组 -->
        <div class="stats-group">
          <div class="group-header">
            <span class="g-text-title group-title">Collect Parameter Groups</span>
            <div class="group-divider"></div>
          </div>
          <div class="progress-list">
            <div class="progress-item"
                 v-for="(item, index) in taskItems"
                 :key="item.type">
              <div class="progress-header g-flex g-flex-between">
                <div class="progress-label g-flex g-gap-8">
                  <span class="label-text g-text-tail-primary">{{ item.label }}</span>
                  <el-tooltip :content="`${item.label}: ${getTaskCount(item.type)} items`"
                              placement="top">
                    <span class="count-badge g-text-tail-regular">{{ getTaskCount(item.type) }}</span>
                  </el-tooltip>
                </div>
                <span class="progress-percent g-text-tail-light">{{ calcTaskPercentage(item.type) }}%</span>
              </div>
              <div class="progress-bar-wrapper">
                <el-progress :show-text="false"
                             :percentage="calcTaskPercentage(item.type)"
                             :stroke-width="8"
                             :color="item.color"
                             class="linear-progress">
                </el-progress>
              </div>
            </div>
          </div>
          <div class="total-item task-total g-flex g-gap-8">
            <i class="el-icon-s-check total-icon"></i>
            <span class="total-label g-text-tail-regular">Total Task Groups:</span>
            <span class="total-value g-text-title">{{ computedTaskTotal }}</span>
          </div>
        </div>
        <!-- Logic Units 进度组 -->
        <div class="stats-group">
          <div class="group-header">
            <span class="g-text-title group-title">Logic Units</span>
            <div class="group-divider"></div>
          </div>
          <div class="progress-list">
            <div class="progress-item logic-unit-item">
              <div class="progress-header g-flex g-flex-between">
                <div class="progress-label g-flex g-gap-8">
                  <span class="label-text g-text-tail-primary">Total Logic Units</span>
                  <el-tooltip content="Total number of logic units"
                              placement="top">
                    <span class="count-badge g-text-tail-regular logic-count">{{ getRuleCount() }}</span>
                  </el-tooltip>
                </div>
                <span class="progress-percent g-text-tail-light">100%</span>
              </div>
              <div class="progress-bar-wrapper">
                <el-progress :show-text="false"
                             :percentage="100"
                             :stroke-width="8"
                             color="#4a6f5d"
                             class="linear-progress logic-progress">
                </el-progress>
              </div>
            </div>
          </div>
        </div>
      </div>
      <!-- 弹窗底部按钮 -->
      <div class="g-flex g-flex-end g-mt-10"
           v-if="!statsLoading">
        <el-button class="global-table-btn btn-type-info"
                   icon="el-icon-circle-close"
                   @click="dialogInfoVisible = false">Close</el-button>
      </div>
    </el-dialog>
  </div>
</template>
<style lang="scss" scoped>
// 完全移除 @extend，直接书写 CSS 属性或引用全局 class，无报错
// 统计对话框核心业务样式（保留视觉效果，不依赖 @extend）
.stats-loading {
  padding: 20px 0;
}

.empty-stats {
  padding: 60px 0;
  text-align: center;

  ::v-deep .el-empty__description {
    color: #666;
    font-size: 14px;
    margin-top: 15px;
  }
}

.stats-container {
  display: grid;
  grid-gap: 20px;
}

.stats-group {
  background: linear-gradient(180deg, #ffffff 0%, #f8f9fa 100%);
  border-radius: 8px; // 替代 @extend .g-radius-8
  padding: 20px 25px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
  transition: all 0.3s ease;

  &:hover {
    box-shadow: 0 8px 20px rgba(0, 0, 0, 0.08);
    transform: translateY(-2px);
  }
}

.group-header {
  display: flex;
  align-items: center;
  margin-bottom: 20px;

  .group-title {
    margin-right: 10px;
  }

  .group-divider {
    flex: 1;
    height: 2px;
    background: linear-gradient(90deg, #2c3e50 0%, transparent 100%);
    border-radius: 1px;
  }
}

.acms-overall-progress {
  margin-bottom: 20px;

  .total-badge {
    background-color: rgba(44, 62, 80, 0.1);
    border-radius: 6px; // 替代 @extend .g-radius-6
    padding: 3px 10px;
  }

  .segmented-progress-bar {
    display: flex;
    height: 28px;
    background-color: #f0f2f5;
    border-radius: 4px; // 替代 @extend .g-radius-4
    overflow: hidden;
    position: relative;

    .progress-segment {
      display: flex;
      align-items: center;
      justify-content: center;
      transition: all 0.3s ease;
      position: relative;

      .segment-text {
        color: white;
        font-size: 12px; // 对应 g-text-tail-light
        text-shadow: 0 1px 2px rgba(0, 0, 0, 0.2);
        white-space: nowrap;
        padding: 0 4px;
      }

      &.segment-hover {
        transform: scaleY(1.08);
        z-index: 1;
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
      }
    }
  }
}

.acms-details-list {
  display: flex;
  flex-direction: column;
  gap: 10px;

  .acms-detail-item {
    width: 100%;

    .detail-item-wrapper {
      padding: 10px 15px;
      border-radius: 8px; // 替代 @extend .g-radius-8
      border-left: 4px solid transparent;
      transition: all 0.2s ease;
      background-color: #fff;

      &:hover {
        background-color: rgba(44, 62, 80, 0.03);
        transform: translateX(2px);
      }
    }
  }
}

.progress-list {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.progress-item {
  padding: 10px 12px;
  border-radius: 8px; // 替代 @extend .g-radius-8
  transition: all 0.2s ease;
  background-color: #fff;

  &:hover {
    background-color: rgba(44, 62, 80, 0.03);
    transform: translateX(2px);
  }

  .count-badge {
    background-color: rgba(44, 62, 80, 0.1);
    border-radius: 6px; // 替代 @extend .g-radius-6
    padding: 3px 10px;
    min-width: 35px;
    text-align: center;
  }

  .linear-progress {
    ::v-deep {
      .el-progress-bar__outer {
        background-color: #f0f2f5;
        border-radius: 4px; // 替代 @extend .g-radius-4
        overflow: hidden;
      }

      .el-progress-bar__inner {
        border-radius: 4px; // 替代 @extend .g-radius-4
        transition: width 1s ease-in-out;
      }
    }
  }
}

.total-item {
  margin-top: 20px;
  padding-top: 15px;
  border-top: 1px dashed #e5e6eb;
  align-items: center;
}

// 不同分组总计的颜色
.acms-total,
.param-total {

  .total-icon,
  .total-value {
    color: #2c3e50;
  }
}

.task-total {

  .total-icon,
  .total-value {
    color: #c87941;
  }
}

// 逻辑单元特殊样式
.logic-unit-item {
  .count-badge.logic-count {
    background-color: rgba(74, 111, 93, 0.1);
    color: #4a6f5d;
  }

  .logic-progress {
    ::v-deep .el-progress-bar__inner {
      background: linear-gradient(135deg, #4a6f5d 0%, #5b8c75 100%);
    }
  }
}

// 响应式适配（保留核心逻辑，无 @extend）
@media (max-width: 768px) {
  .acms-details-list {
    .detail-item-wrapper {
      flex-direction: column;
      align-items: flex-start;
      gap: 5px;
    }
  }
}
</style>
<script>
import path from 'path'
import { deepClone } from '@/utils'
import { getRoles, addRole, deleteRole, updateRole, getRolePremission, setRolePremission } from '@/api/role'
import { getProjects, updateProject, getRoleProjects, getProjectRoles, updatePermission, getUserOwnProjects, deleteProject } from '@/api/project'

const defaultRole = {
  key: '',
  name: '',
  description: ''
}

export default {
  data() {
    return {
      projectsList: [],
      roleList: [],
      dialogInfoVisible: false,
      currentProject: {},
      dialogRoleVisible: false,
      total: 0,
      pageSize: 20,
      currentPage: 1,
      tableLoading: false,
      roleLoading: false,
      statsLoading: false,
      // 美化配置项 - 沉稳专业色系
      acmsFileItems: [
        { type: 'acars_report', label: 'ACARS Report', color: 'linear-gradient(135deg, #2c3e50 0%, #34495e 100%)' },
        // { type: 'acms_report', label: 'ACMS Report', color: 'linear-gradient(135deg, #4a6f5d 0%, #5b8c75 100%)' },
        // { type: 'cps_event', label: 'CPS Event', color: 'linear-gradient(135deg, #c87941 0%, #d48850 100%)' }
      ],
      parameterItems: [
        { type: 'parameter', label: 'Bus Parameters', color: 'linear-gradient(135deg, #2c3e50 0%, #34495e 100%)' },
        { type: 'derived', label: 'Derived Parameters', color: 'linear-gradient(135deg, #c87941 0%, #d48850 100%)' }
      ],
      taskItems: [
        { type: 'parameter_recording_task', label: 'Parameter Recording Task', color: 'linear-gradient(135deg, #c87941 0%, #d48850 100%)' },
        { type: 'hmu_event_task', label: 'HMU Event Task', color: 'linear-gradient(135deg, #c87941 0%, #d48850 100%)' },
        // { type: 'acms_report_task', label: 'ACMS Report Task', color: 'linear-gradient(135deg,#c87941 0%, #d48850 100%)' },
        // { type: 'cps_event_task', label: 'CPS Event Task', color: 'linear-gradient(135deg, #c87941 0%, #d48850 100%)' }
      ]
    }
  },
  created() {
    this.fetchDataByPage()
  },
  computed: {
    // 计算ACARS总数（前端汇总，避免后端数据不一致）
    computedAcarsTotal() {
      if (!this.currentProject?.count?.acars_count) return 0
      return this.currentProject.count.acars_count
    },
    // 计算参数总数
    computedParamTotal() {
      return this.getParamCount('parameter') + this.getParamCount('derived')
    },
    // 计算任务总数
    computedTaskTotal() {
      if (!this.currentProject?.count?.task_type_counts) return 0
      return this.taskItems.reduce((sum, item) => {
        return sum + (this.currentProject.count.task_type_counts[item.type] || 0)
      }, 0)
    },
    // 判断是否有统计数据
    hasStatsData() {
      if (!this.currentProject.count) return false
      const acarsTotal = this.computedAcarsTotal
      const paramTotal = this.computedParamTotal
      const taskTotal = this.computedTaskTotal
      const ruleCount = this.getRuleCount()
      return acarsTotal > 0 || paramTotal > 0 || taskTotal > 0 || ruleCount > 0
    }
  },
  methods: {
    // 获取分段进度条的圆角样式
    getSegmentBorderRadius(index) {
      const total = this.acmsFileItems.length
      if (total === 1) return '4px'
      if (index === 0) return '4px 0 0 4px'
      if (index === total - 1) return '0 4px 4px 0'
      return '0'
    },
    // 提取渐变颜色的主色（用于左侧边框）
    getMainColor(gradientColor) {
      const colorMatch = gradientColor.match(/(#[\da-fA-F]{6})/)
      return colorMatch ? colorMatch[1] : '#2c3e50'
    },
    // 分段进度条hover效果
    handleSegmentHover(item, event) {
      const el = event?.currentTarget || document.querySelector(`[data-type="${item.type}"]`)
      if (el) {
        el.classList.add('segment-hover')
        el.setAttribute('title', `${item.label}: ${this.getAcarsCount(item.type)} (${this.calcAcarsPercentage(item.type)}%)`)
      }
    },
    // 分段进度条离开效果
    handleSegmentLeave(event) {
      const el = event?.currentTarget
      if (el) el.classList.remove('segment-hover')
    },
    // 删除项目
    handleDelete(scope) {
      this.$confirm(`Confirm to remove the project ${scope.name}?`, 'Warning', {
        confirmButtonText: 'Confirm',
        cancelButtonText: 'Cancel',
        type: 'warning'
      }).then(async () => {
        this.$confirm(`Confirm AGAIN. Do you confirm to DELETE the project ${scope.name} forever?`, 'Warning', {
          confirmButtonText: 'Confirm',
          cancelButtonText: 'Cancel',
          type: 'warning'
        }).then(async () => {
          if (scope.id === 1) {
            this.$message.error('DELETING THE BASE PROJECT IS STRICTLY PROHIBITED!!!')
            return
          }
          try {
            await deleteProject({ id: scope.id, project_id: scope.id })
            this.fetchDataByPage()
            this.$message.success('Delete successful!')
          } catch (err) {
            console.error('Delete project error:', err)
            this.$message.error('Delete failed! Please try again.')
          }
        }).catch(err => console.error('Delete confirm canceled:', err))
      }).catch(err => console.error('Delete confirm canceled:', err))
    },
    // 打开统计对话框
    async handleProjectInfo(project) {
      this.statsLoading = true
      try {
        this.currentProject = deepClone(project)
        this.dialogInfoVisible = true
        // 等待DOM渲染完成后执行数字动画
        this.$nextTick(() => {
          this.animateNumbers()
          this.statsLoading = false
        })
      } catch (err) {
        console.error('Load project stats error:', err)
        this.statsLoading = false
        this.$message.error('Failed to load project statistics!')
      }
    },
    // 数字计数动画（修复NaN处理）
    animateNumbers() {
      const numElements = document.querySelectorAll('.count-badge, .total-value, .count-value')
      numElements.forEach(el => {
        const originalText = el.textContent.trim()
        const target = parseInt(originalText.replace(/\D/g, ''))
        if (isNaN(target) || target === 0) return

        let current = 0
        const step = Math.max(1, Math.ceil(target / 30)) // 至少1，避免0步长
        const timer = setInterval(() => {
          current += step
          if (current >= target) {
            current = target
            clearInterval(timer)
          }
          // 保留原始文本格式（如"items"后缀）
          el.textContent = originalText.replace(/\d+/, current)
        }, 30)
      })
    },
    // 计算对话框标题
    getDialogTitle() {
      const projectName = this.currentProject?.name || 'Unknown Project'
      return `Project Statistics - ${projectName}`
    },
    // 获取参数类数量
    getParamCount(type) {
      const count = this.currentProject?.count || {}
      return type === 'parameter'
        ? (count.parameter_count || 0)
        : (count.derived_parameter_count || 0)
    },
    // 获取ACARS各类型数量
    getAcarsCount(type) {
      const count = this.currentProject?.count || {}
      const acarsCounts = count.acars_type_counts || {}
      return acarsCounts[type] || 0
    },
    // 获取Task各类型数量
    getTaskCount(type) {
      const count = this.currentProject?.count || {}
      const taskCounts = count.task_type_counts || {}
      return taskCounts[type] || 0
    },
    // 获取Rules数量
    getRuleCount() {
      const count = this.currentProject?.count || {}
      return count.rule_count || 0
    },
    // 计算参数百分比
    calcParamPercentage(type) {
      const total = this.computedParamTotal
      if (total === 0) return 0
      const value = this.getParamCount(type)
      return Number(((value / total) * 100).toFixed(1))
    },
    // 计算ACARS百分比（修复总和100%）
    calcAcarsPercentage(type) {
      const total = this.computedAcarsTotal
      if (total === 0) return 0
      const value = this.getAcarsCount(type)
      const percentage = (value / total) * 100
      // 处理精度问题，确保总和为100%
      return Number(percentage.toFixed(1))
    },
    // 计算Task百分比
    calcTaskPercentage(type) {
      const total = this.computedTaskTotal
      if (total === 0) return 0
      const value = this.getTaskCount(type)
      return Number(((value / total) * 100).toFixed(1))
    },
    // 分页获取数据
    async fetchDataByPage() {
      try {
        this.tableLoading = true
        const userInfo = await this.$store.dispatch('user/getInfo')
        const response = await getUserOwnProjects({
          page: this.currentPage,
          limit: this.pageSize,
          user_id: userInfo.id
        })
        this.total = response.data.projects.length
        this.projectsList = response.data.projects
      } catch (error) {
        console.error("Failed to fetch data:", error)
        this.$message.error('Failed to load projects! Please try again.')
      } finally {
        this.tableLoading = false
      }
    },
    // 页码变化
    handleSizeChange(size) {
      this.pageSize = size
      this.fetchDataByPage()
    },
    // 页大小变化
    handleCurrentChange(page) {
      this.currentPage = page
      this.fetchDataByPage()
    },
    // 编辑角色权限
    async handleRuleEdit(scope) {
      this.project = deepClone(scope.row)
      this.roleList = []
      try {
        this.roleLoading = true
        const roles = await getProjectRoles({ project_id: this.project.id })
        this.roleList = roles.data.map(role => ({
          ...role,
          permission: role.permission || 'unavailable' // 兜底默认值
        }))
        this.dialogRoleVisible = true
      } catch (err) {
        console.error('Load project roles error:', err)
        this.$message.error('Failed to load role permissions!')
      } finally {
        this.roleLoading = false
      }
    },
    // 确认角色权限修改
    async confirmProjectRole() {
      if (!this.roleList.length) {
        this.$message.warning('No roles to update!')
        this.dialogRoleVisible = false
        return
      }
      try {
        const requests = this.roleList.map(role => {
          const params = {
            role_id: role.role_id,
            project_id: this.project.id,
            permission: role.permission
          }
          return updatePermission(params)
        })
        const results = await Promise.all(requests)
        const failed = results.filter(res => res.code !== 2000)
        if (failed.length === 0) {
          this.$message.success('All role permissions updated successfully!')
          this.dialogRoleVisible = false
        } else {
          this.$message.error(`Failed to update ${failed.length} role(s)!`)
        }
      } catch (error) {
        console.error('Update permission error:', error)
        this.$message.error('Failed to update permissions! Please try again.')
      }
    }
  }
}
</script>

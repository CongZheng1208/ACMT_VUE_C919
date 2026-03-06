<template>
  <div class="page-root"
       v-loading="pageLoading"
       element-loading-text="Loading project data..."
       element-loading-spinner="el-icon-loading"
       element-loading-background="rgba(255, 255, 255, 0.8)"
       element-loading-svg="/static/loading.svg"
       element-loading-svg-view-box="0 0 100 100">
    <div class="project-management-container">
      <!-- 顶部操作栏 -->
      <el-row class="header-row"
              :gutter="16">
        <el-col :xs="24"
                :sm="20"
                :md="22"
                :lg="22">
          <el-button type="primary"
                     icon="el-icon-circle-plus"
                     @click="handleAddProject"
                     class="btn-type-new"
                     :loading="false"> New Project </el-button>
        </el-col>
        <el-col :xs="24"
                :sm="4"
                :md="2"
                :lg="2">
          <div class="header-actions">
            <!-- 新增：对比项目按钮 -->
            <el-tooltip effect="dark"
                        content="Compare Project JSON"
                        placement="top"
                        :enterable="true"
                        :delay="100">
              <el-button icon="el-icon-rank"
                         @click="openCompareDialog()"
                         :disabled="!hasUploadPermission || projectsList.length < 2"
                         class="global-btn-crystal compare-btn"
                         :title="!hasUploadPermission ? 'You do not have permission to perform this action' : (projectsList.length < 2 ? 'At least two projects are required' : '')" />
            </el-tooltip>
            <el-tooltip effect="dark"
                        content="Transform XML to JSON"
                        placement="top"
                        :enterable="true"
                        :delay="100">
              <el-button icon="el-icon-refresh"
                         @click="openTransformDialog(project)"
                         :disabled="!hasUploadPermission"
                         class="global-btn-crystal"
                         :title="!hasUploadPermission ? 'You do not have permission to perform this action' : ''" />
            </el-tooltip>
          </div>
        </el-col>
      </el-row>
      <!-- 项目列表区域 -->
      <el-row class="project-list-container">
        <el-collapse v-model="activeNames"
                     class="project-collapse"
                     accordion>
          <el-collapse-item v-for="(project, index) in projectsList"
                            :key="project.id"
                            :name="project.id.toString()"
                            class="project-card"
                            :class="`permission-${project.permission}`">
            <!-- 折叠面板标题（重构布局，按钮分组） -->
            <template slot="title">
              <div class="project-card-header">
                <!-- 左侧：编辑按钮 + 项目名称（核心信息前置） -->
                <div class="header-main">
                  <div class="project-name-wrapper">
                    <i class="el-icon-s-promotion"
                       style="margin-right: 6px;  color: #4B5FC1" />
                    <span v-if="!editingProjectIds.includes(project.id)"
                          class="project-name"> {{ project.name }} </span>
                    <el-input v-else
                              v-model="project.name"
                              placeholder="Edit Project Name"
                              @blur="handleNameBlur(project.id)"
                              class="project-name-input"
                              maxlength="50"
                              show-word-limit
                              @keyup.enter="handleNameBlur(project.id)"
                              @click.stop /> <el-tag
                            :type="project.status === 'modified' ? 'success' : (project.status === 'unmodified' ? 'info' : '')">
                      {{ project.status || '—' }} </el-tag>
                  </div>
                </div>
                <!-- 右侧：功能按钮组（分组排布，优雅不杂乱） -->
                <div class="project-actions">
                  <!-- 分组1：特殊操作（SLAY ACARS + 查看图谱） -->
                  <div class="action-group group-special">
                    <el-tooltip class="item"
                                effect="dark"
                                content="View Relationship Graph"
                                placement="top">
                      <el-button type="text"
                                 icon="el-icon-share"
                                 @click.stop="openGraphDialog(project)"
                                 :disabled="!hasUploadPermission"
                                 class="btn-circle crystal-btn btn-clone" />
                    </el-tooltip>
                  </div>
                  <!-- 分组2：基础操作（克隆/备份/回滚） -->
                  <div class="action-group group-basic">
                    <el-tooltip effect="dark"
                                content="Edit Name"
                                placement="top"
                                :delay="100">
                      <el-button icon="el-icon-edit"
                                 @click.stop="handleEditName(project.id)"
                                 class="btn-circle crystal-btn btn-edit" /> </el-tooltip>
                    <el-tooltip effect="dark"
                                content="Clone Project"
                                placement="top"
                                :delay="100">
                      <el-button type="text"
                                 icon="el-icon-copy-document"
                                 @click.stop="handleClone(project)"
                                 class="btn-circle crystal-btn btn-clone" /> </el-tooltip>
                    <el-tooltip effect="dark"
                                content="Backup Baseline"
                                placement="top"
                                :delay="100">
                      <el-button type="text"
                                 icon="el-icon-document-copy"
                                 @click.stop="handleBackup(project)"
                                 class="btn-circle crystal-btn btn-clone" /> </el-tooltip>
                    <el-tooltip effect="dark"
                                content="Rollback to Baseline"
                                placement="top"
                                :delay="100">
                      <el-button type="text"
                                 icon="el-icon-refresh-left"
                                 @click.stop="openBackupListDialog(project)"
                                 class="btn-circle crystal-btn btn-clone" /> </el-tooltip>
                  </div>
                  <!-- 分组3：下载操作（JSON/XML） -->
                  <div class="action-group group-download">
                    <el-tooltip effect="dark"
                                content="Download JSON File"
                                placement="top"
                                :delay="100">
                      <el-button type="text"
                                 icon="el-icon-download"
                                 @click.stop="handleGenerate(project)"
                                 :disabled="!hasUploadPermission"
                                 class="btn-circle crystal-btn btn-download-json" /> </el-tooltip>
                    <el-tooltip effect="dark"
                                content="Download XML File"
                                placement="top"
                                :delay="100">
                      <el-button type="text"
                                 icon="el-icon-download"
                                 @click.stop="handleDownload(project)"
                                 class="btn-circle crystal-btn btn-download-xml" /> </el-tooltip>
                  </div>
                  <!-- 分组4：危险操作（删除，单独分隔强调） -->
                  <div class="action-group group-danger">
                    <el-tooltip effect="dark"
                                content="Delete Project (Cannot be undone)"
                                placement="top"
                                :delay="100">
                      <el-button type="text"
                                 icon="el-icon-delete"
                                 :disabled="project.id == 1"
                                 @click.stop="handleDelete(project)"
                                 class="btn-circle crystal-btn btn-delete" /> </el-tooltip>
                    <el-tooltip effect="dark"
                                content="Retain Selected ACARS"
                                placement="top"
                                :delay="100">
                      <el-button type="text"
                                 disabled
                                 icon="el-icon-delete-solid"
                                 @click.stop="openAcarsSelectDialog(project)"
                                 class="btn-circle crystal-btn btn-clone" /> </el-tooltip>
                  </div>
                </div>
              </div>
            </template>
            <!-- 项目详情区域（重构布局：左侧新增ECharts展示count数据） -->
            <div class="project-card-body">
              <el-row :gutter="32"
                      class="project-info-row">
                <el-col :xs="24"
                        :sm="12"
                        :md="8"
                        class="info-section info-meta">
                  <div class="group-title"> <i class="el-icon-s-home"
                       style="margin-right: 6px;" /> Basic Project Information </div>
                  <div class="info-item meta-item">
                    <i class="el-icon-key meta-icon"></i>
                    <strong>Permission:</strong>
                    <span class="permission-tag"
                          :style="{
                            backgroundColor: project.permission === 'admin'
                              ? '#E6F4EA'  // 浅绿色背景
                              : project.permission === 'write'
                                ? '#E6F0FF'  // 浅蓝色背景
                                : '#F5F5F5', // 浅灰色背景（read-only及其他）
                            color: project.permission === 'admin'
                              ? '#0A6E3F'  // 深绿色文字
                              : project.permission === 'write'
                                ? '#0A4DA2'  // 深蓝色文字
                                : '#444444'  // 深灰色文字
                          }"> {{ project.permission }} </span>
                  </div>
                  <div class="info-item meta-item">
                    <i class="el-icon-folder-opened meta-icon"></i>
                    <strong>Current Baseline:</strong><el-tag type="success"> {{ project.details || '—' }}</el-tag>
                  </div>
                  <div class="info-item meta-item">
                    <i class="el-icon-price-tag meta-icon"></i>
                    <strong>Software Part Number:</strong>{{ project.swPartNumber_2 }}
                  </div>
                  <div class="info-item meta-item">
                    <i class="el-icon-user meta-icon"></i>
                    <strong>Created by:</strong> {{ project.owner_name || '—' }}
                  </div>
                  <div class="info-item meta-item">
                    <i class="el-icon-date meta-icon"></i>
                    <strong>Created at:</strong> {{ project.created || '—' }}
                  </div>
                  <div class="info-item meta-item">
                    <i class="el-icon-folder-opened meta-icon"></i>
                    <strong>Created from:</strong> {{ project.source || '—' }}
                  </div>
                </el-col>
                <el-col :xs="24"
                        :sm="8"
                        :md="4"
                        class="info-section info-category">
                  <div class="group-title">
                    <i class="el-icon-s-grid"
                       style="margin-right: 6px;" />ACMS Files
                  </div>
                  <div class="info-item">Configuration</div>
                  <div class="info-item">{{ project.count.parameter_count }} Parameters</div>
                  <div class="info-item"> {{ project.count.derived_parameter_count }} Derived Parameters</div>
                  <div class="info-item">{{ project.count.task_count }} Task</div>
                  <div class="info-item">{{ project.count.rule_count }} Rule</div>
                  <div class="info-item">{{ project.count.acars_count }} ACARS Reports </div>
                </el-col>
                <el-col :xs="24"
                        :sm="4"
                        :md="8"
                        class="info-section  info-category">
                  <!-- 图表区域单独布局，增加留白 -->
                  <div class="group-title">
                    <i class="el-icon-s-marketing"
                       style="margin-right: 6px;" /> Request Statistics
                  </div>
                  <div class="chart-wrapper">
                    <div ref="requestChartRef"
                         :data-project-id="project.id"
                         class="request-chart-container"></div>
                  </div>
                </el-col>
                <!-- 权限+进入按钮+图表列（重构布局，避免拥挤） -->
                <el-col :xs="24"
                        :sm="4"
                        :md="4"
                        class="info-section info-permission">
                  <el-button type="primary"
                             size="mini"
                             icon="el-icon-s-promotion"
                             @click="handleClick(project)"
                             class="btn-enter"
                             :loading="false"> E N T E R </el-button>
                </el-col>
              </el-row>
            </div>
          </el-collapse-item>
        </el-collapse>
      </el-row>
      <!-- 新增：ACARS选择对话框 -->
      <el-dialog title="Select ACARS to Retain"
                 :visible.sync="acarsDialogVisible"
                 width="600px"
                 center
                 class="dialog-common acars-select-dialog"
                 append-to-body
                 :close-on-press-escape="false">
        <div v-loading="acarsLoading"
             class="acars-list-container">
          <el-checkbox-group v-model="selectedAcarsIds"
                             class="acars-checkbox-group">
            <el-checkbox v-for="acars in acarsList"
                         :key="acars.id"
                         :label="acars.id"
                         class="acars-checkbox-item"> {{ acars.name || `ACARS_${acars.id}` }} </el-checkbox>
          </el-checkbox-group>
        </div>
        <div slot="footer"
             class="dialog-footer">
          <el-button type="text"
                     class="global-table-btn btn-type-info"
                     @click="acarsDialogVisible = false"> Cancel </el-button>
          <el-button type="primary"
                     class="global-table-btn btn-type-primary"
                     @click="confirmRetainAcars"
                     :disabled="selectedAcarsIds.length === 0"> Confirm Retain </el-button>
        </div>
      </el-dialog>
      <!-- 通用状态对话框 -->
      <el-dialog :title="statusTitle"
                 :visible.sync="statusDialogVisible"
                 :close-on-click-modal="false"
                 :show-close="false"
                 width="800px"
                 center
                 class="dialog-common status-dialog"
                 append-to-body>
        <div v-if="['processing', 'RUNNING', 'running'].includes(status)"
             class="loading-container">
          <!-- 替换为本地 gif 动图，删除原有 el-icon 相关代码 -->
          <img src="@/assets/loading1.gif"
               alt="Loading"
               class="loading-gif" />
        </div>
        <div class="progress-wrapper">
          <el-progress :percentage="statusProgress"
                       :status="status == 'failed' ? 'exception' : (status == 'completed' ? 'success' : undefined)"
                       :stroke-width="8"
                       class="progress-bar"
                       stroke-radius="4px"
                       :show-text="true" />
          <p class="progress-text"
             :class="status">
            <el-icon :size="16"
                     class="text-icon">
              <i class="el-icon-date"
                 v-if="['processing', 'RUNNING', 'running'].includes(status)" />
              <i class="el-icon-date"
                 v-if="['completed', 'SUCCESS', 'success'].includes(status)" />
              <i class="el-icon-date"
                 v-if="['failed', 'FAILURE'].includes(status)" />
            </el-icon> {{ statusMessage }}
          </p>
        </div>
        <!-- 校验失败提示区域 -->
        <div v-if="['SUCCESS', 'success'].includes(status) && validationSummary.total_invalid_count > 0"
             class="validation-warning-wrapper">
          <div v-if="validationSummary.bus_invalid_count > 0"
               class="warning-item">
            <el-icon class="warning-icon">
              <Warning />
            </el-icon>
            <span class="warning-text"> {{ validationSummary.bus_invalid_count }} Bus parameters do not comply with bit
              rules </span>
            <div class="action-buttons">
              <el-button type="text"
                         icon="el-icon-download"
                         class="btn-text download-btn"
                         @click="downloadInvalidJson('bus', currentProjectId)"> View Details </el-button>
              <el-button type="text"
                         icon="el-icon-right"
                         class="btn-text jump-btn"
                         @click="jumpToParameterPage('bus', currentProjectId)"> To Bus Page </el-button>
            </div>
          </div>
          <div v-if="validationSummary.derived_invalid_count > 0"
               class="warning-item">
            <el-icon class="warning-icon">
              <Warning />
            </el-icon>
            <span class="warning-text"> {{ validationSummary.derived_invalid_count }} Derived parameters do not comply
              with bit rules </span>
            <div class="action-buttons">
              <el-button type="text"
                         icon="el-icon-download"
                         class="btn-text download-btn"
                         @click="downloadInvalidJson('derived', currentProjectId)"> View Details </el-button>
              <el-button type="text"
                         icon="el-icon-right"
                         class="btn-text jump-btn"
                         @click="jumpToParameterPage('derived', currentProjectId)"> To Bus Page </el-button>
            </div>
          </div>
        </div>
        <div slot="footer"
             v-if="['completed', 'failed', 'SUCCESS', 'success', 'FAILURE'].includes(status)">
          <el-button type="primary"
                     @click="closeStatusDialog"
                     icon="el-icon-circle-close"
                     class="global-table-btn btn-type-info">
            {{ ['completed', 'success', 'SUCCESS'].includes(status) ? 'Done' : 'Close' }} </el-button>
        </div>
      </el-dialog>
      <el-dialog :visible.sync="graphDialogVisible"
                 width="90vw"
                 height="90vh"
                 :close-on-click-modal="false"
                 destroy-on-close
                 top="50px"
                 class="graph-dialog dialog-common">
        <template slot="title">
          <div style="display: flex; align-items: center; justify-content: space-between;">
            <div>
              <i class="el-icon-share"
                 style="margin-right: 8px; color: $gray-700;"></i>
              <span style="font-weight: bold; font-size: 20px; color: $gray-800;">
                {{ currentGraphProjectName || "Project Relationship Graph" }} </span>
            </div>
          </div>
        </template>
        <!-- 主体区域 -->
        <div v-loading="loadingGraph"
             element-loading-text="Loading graph data..."
             element-loading-spinner="el-icon-loading"
             element-loading-background="rgba(255, 255, 255, 0.8)"
             style="width: 100%; height: 70vh; position: relative; overflow: hidden; z-index: 1; border: 1px solid $gray-200; border-radius: $border-radius-md; background-color: $gray-50;">
          <!-- 图谱容器 -->
          <div ref="graphContainer"
               style="width: 100%; height: 100%; position: absolute; left: 0; top: 0; z-index: 2;"></div>
          <!-- 图例（优化：贴合莫兰迪配色，替换硬色） -->
          <div class="graph-legend">
            <div class="legend-title">Legend</div>
            <div class="legend-item">
              <span class="legend-dot dot-parameter"></span>
              <span class="legend-text">Parameter</span>
            </div>
            <div class="legend-item">
              <span class="legend-dot dot-derived"></span>
              <span class="legend-text">Derived Parameter</span>
            </div>
            <div class="legend-item">
              <span class="legend-dot dot-collect"></span>
              <span class="legend-text">Task</span>
            </div>
            <div class="legend-item">
              <span class="legend-dot dot-logic"></span>
              <span class="legend-text">Rule</span>
            </div>
            <div class="legend-item">
              <span class="legend-dot dot-acars"></span>
              <span class="legend-text">ACARS Report</span>
            </div>
          </div>
          <!-- 优化后的 graphStats 统计区域（贴合全局样式） -->
          <div v-if="graphStats"
               class="graph-stats">
            <span class="stats-title">Total Stats：</span>
            <span class="stats-item">Parameter: <strong
                      class="stats-value value-parameter">{{ graphStats.totalParams }}</strong></span>
            <span class="stats-item">Derived Parameter: <strong
                      class="stats-value value-derived">{{ graphStats.totalDerived }}</strong></span>
            <span class="stats-item">Task: <strong
                      class="stats-value value-collect">{{ graphStats.totalTasks }}</strong></span>
            <span class="stats-item">Rule: <strong
                      class="stats-value value-logic">{{ graphStats.totalRules }}</strong></span>
            <span class="stats-item">ACARS Report: <strong
                      class="stats-value value-acars">{{ graphStats.totalAcars }}</strong></span>
          </div>
          <!-- 优化后的文字提示区域（贴合全局样式） -->
          <div class="graph-tip">
            <span class="tip-title">Display Rule：</span> All displayed nodes are overview nodes scaled down according to
            the actual node ratio. <span class="tip-highlight">(Parameter/Derived Parameter/Task: 50:1 | Rule/ACARS
              Report: 10:1)</span>
          </div>
        </div>
        <!-- 底部按钮区（优化：贴合全局按钮样式） -->
        <template #footer>
          <el-button @click="resetGraph"
                     class="global-table-btn btn-type-primary"
                     icon="el-icon-refresh"> Reset View </el-button>
          <el-button type="info"
                     class="global-table-btn btn-type-info"
                     icon="el-icon-circle-close"
                     @click="graphDialogVisible = false"> Close </el-button>
        </template>
      </el-dialog>
      <!-- 新建/编辑项目对话框 -->
      <el-dialog :visible.sync="dialogVisible"
                 width="90vh"
                 :title="dialogType == 'edit' ? 'Edit Project' : 'New Project'"
                 class="dialog-common project-dialog"
                 append-to-body
                 :close-on-press-escape="false">
        <el-form :model="project"
                 label-width="120px"
                 label-position="left"
                 class="project-form">
          <!-- 新建项目标签页 -->
          <el-tabs v-model="newProjectTab"
                   type="border-card"
                   v-if="dialogType === 'new'"
                   class="project-tabs">
            <el-tab-pane label="Create by Name"
                         name="byName">
              <el-form-item label="Project Name"
                            prop="name">
                <el-input v-model="project.name"
                          placeholder="Enter project name"
                          class="form-input"
                          size="medium"
                          maxlength="50"
                          show-word-limit />
              </el-form-item>
              <div class="form-hint"> This will create a new empty project based on the default template. </div>
            </el-tab-pane>
            <el-tab-pane label="Create from XML"
                         name="byXml">
              <el-form-item label="XML File">
                <el-upload action=""
                           :auto-upload="false"
                           :on-change="handleNewProjectFileChange"
                           :show-file-list="false"
                           accept=".xml"
                           drag
                           ref="newProjectUploader"
                           class="uploader-modern">
                  <i class="el-icon-upload uploader-icon"></i>
                  <div class="el-upload__text"> Drop XML file here, or <em>click to upload</em> </div>
                  <div slot="tip"
                       class="el-upload__tip"> Maximum file size 100MB </div>
                </el-upload>
                <div v-if="newProjectFile"
                     class="selected-file">
                  <el-icon class="meta-icon"><i class="el-icon-folder"></i></el-icon>
                  <span class="file-name">{{ newProjectFile.name }}</span>
                  <el-button type="text"
                             size="mini"
                             @click="clearNewProjectFile"
                             class="btn-text btn-remove-file"> Remove </el-button>
                </div>
              </el-form-item>
              <div class="form-hint"> This will create a new project and import data from the uploaded XML file. </div>
            </el-tab-pane>
          </el-tabs>
          <!-- 编辑项目：仅显示名称输入 -->
          <div v-else>
            <el-form-item label="Name"
                          prop="name">
              <el-input v-model="project.name"
                        placeholder="Project Name"
                        class="form-input"
                        size="medium"
                        maxlength="50"
                        show-word-limit />
            </el-form-item>
          </div>
        </el-form>
        <div class="dialog-footer">
          <el-button type="text"
                     icon="el-icon-circle-close"
                     class="global-table-btn btn-type-info"
                     @click="dialogVisible = false"> Cancel </el-button>
          <el-button type="primary"
                     icon="el-icon-circle-check"
                     class="global-table-btn btn-type-primary"
                     @click="confirmProject"> {{ dialogType == 'edit' ? 'Confirm' : 'Create Project' }} </el-button>
        </div>
      </el-dialog>
      <!-- XML转JSON对话框 -->
      <el-dialog title="Transform XML File to JSON File"
                 :visible.sync="transformDialogVisible"
                 :close-on-click-modal="false"
                 width="800px"
                 class="dialog-common transform-dialog"
                 append-to-body
                 :close-on-press-escape="false">
        <div class="upload-container">
          <p class="upload-hint">Please upload the XML file for transformation:</p>
          <el-upload class="uploader-xml uploader-modern"
                     action=""
                     :auto-upload="false"
                     :on-change="handleFileChange"
                     :show-file-list="false"
                     accept=".xml"
                     drag
                     ref="transformUpload">
            <i class="el-icon-upload uploader-icon"></i>
            <div class="el-upload__text"> Drop XML file here, or <em> click to upload</em> </div>
            <div slot="tip"
                 class="el-upload__tip"> Maximum file size 100MB </div>
          </el-upload>
          <div v-if="selectedFile"
               class="selected-file">
            <el-icon class="meta-icon"><i class="el-icon-folder"></i></el-icon>
            <span class="file-name">{{ selectedFile.name }}</span>
            <el-button type="text"
                       size="mini"
                       @click="clearSelectedFile"
                       class="btn-text btn-remove-file"> Remove </el-button>
          </div>
        </div>
        <template #footer>
          <el-button icon="el-icon-circle-close"
                     @click="transformDialogVisible = false"
                     class="global-table-btn btn-type-info"> Cancel</el-button>
          <el-button @click="confirmTransform"
                     icon="el-icon-circle-check"
                     :disabled="!selectedFile"
                     class="global-table-btn btn-type-primary"> Confirm </el-button>
        </template>
      </el-dialog>
      <!-- 新增自定义备份确认弹窗（放到组件的template中） -->
      <!-- 新增自定义备份确认弹窗（放到组件的template中） -->
      <el-dialog title="Backup Project"
                 :visible.sync="backupDialogVisible"
                 width="800px"
                 style="padding: 5vh">
        <el-form :model="backupForm"
                 :rules="backupRules"
                 ref="backupFormRef"
                 label-width="200px">
          <el-form-item label="Project Name"
                        prop="sourceProjectName">
            <el-input v-model="backupForm.sourceProjectName"
                      width="20vh"
                      disabled />
          </el-form-item>
          <el-form-item label="Baseline Name"
                        prop="backupProjectName">
            <el-input v-model="backupForm.backupProjectName"
                      placeholder="Enter custom backup project name (optional)"
                      maxlength="100"
                      show-word-limit />
            <div style="font-size: 12px; color: #999; margin-top: 4px;"> Tip: Leave blank to use default name
              (original_name_backup_YYYYMMDDHHMMSS) </div>
          </el-form-item>
        </el-form>
        <el-table :data="backupList"
                  highlight-current-row
                  class="backup-table">
          <!-- <el-table-column prop="id"
                           label="Backup ID"
                           width="120"
                           align="center" /> -->
          <el-table-column prop="name"
                           label="Backed-up Baseline Name"
                           min-width="300"
                           align="center">
            <template slot-scope="scope">
              <span class="backup-name-text">{{ scope.row.name }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="created"
                           sortable
                           label="Create Time"
                           width="200"
                           align="center" />
        </el-table>
        <template #footer>
          <el-button class="global-table-btn btn-type-info"
                     icon="el-icon-circle-close"
                     @click="backupDialogVisible = false">Cancel</el-button>
          <el-button type="primary"
                     icon="el-icon-circle-check"
                     class="global-table-btn btn-type-primary"
                     @click="confirmBackup"
                     :loading="backupLoading"> Confirm Backup </el-button>
        </template>
      </el-dialog>
      <!-- 新增：备份列表对话框 -->
      <el-dialog title="Backed-up Baseline List"
                 :visible.sync="backupListDialogVisible"
                 width="120vh"
                 class="dialog-common backup-list-dialog"
                 append-to-body
                 :close-on-press-escape="false">
        <!-- 备份列表加载状态 -->
        <div v-loading="backupListLoading"
             class="backup-list-loading">
          <el-table :data="backupList"
                    highlight-current-row
                    class="backup-table">
            <!-- <el-table-column prop="id"
                             label="Backup ID"
                             min-width="120"
                             align="center" /> -->
            <el-table-column prop="name"
                             label="Backed-up Baseline Name"
                             min-width="200"
                             align="center">
              <template slot-scope="scope">
                <span class="backup-name-text">{{ scope.row.name }}</span>
              </template>
            </el-table-column>
            <el-table-column prop="created"
                             label="Create Time"
                             sortable
                             min-width="100"
                             align="center" />
            <el-table-column label="Operation"
                             min-width="250"
                             align="center">
              <template slot-scope="scope">
                <el-button icon="el-icon-refresh-left"
                           @click="handleSpecifiedRollback(currentProjectForBackup, scope.row)"
                           class="global-table-btn btn-type-primary"> Rollback </el-button>
                <!-- 新增：单行对比按钮 -->
                <el-button icon="el-icon-rank"
                           @click="openCompareWithSingleBackup(scope.row)"
                           class="global-table-btn btn-type-info"> Compare </el-button>
                <el-button icon="el-icon-delete"
                           @click="handleDeleteBackup(scope.row)"
                           class="global-table-btn btn-type-danger"
                           :disabled="scope.row.id === currentProjectForBackup.id"> Delete </el-button>
              </template>
            </el-table-column>
          </el-table>
          <!-- 无备份提示 -->
          <div v-if="!backupListLoading && backupList.length === 0"
               class="no-backup-tip">
            <el-icon class="meta-icon"><i class="el-icon-folder"></i></el-icon>
            <p>No backup records found for this project, please create a backup first.</p>
          </div>
        </div>
        <div slot="footer"
             class="dialog-footer">
          <el-button type="primary"
                     icon="el-icon-circle-close"
                     @click="backupListDialogVisible = false"
                     class="global-table-btn btn-type-info"> Close </el-button>
        </div>
      </el-dialog>
      <!-- 新增：项目对比对话框 -->
      <el-dialog title="Compare Differences between Projects"
                 :visible.sync="compareDialogVisible"
                 width="95vw"
                 height="70vh"
                 top="20px"
                 class="dialog-common compare-dialog"
                 append-to-body
                 :close-on-press-escape="false"
                 :close-on-click-modal="false">
        <!-- 选择项目区域 -->
        <div class="compare-selection-container">
          <el-form :model="compareForm"
                   class="compare-form">
            <el-row :gutter="20"
                    class="selection-row">
              <el-col :xs="24"
                      :sm="8">
                <el-form-item label="Base Project"
                              class="selection-item">
                  <el-select v-model="compareForm.baselineProjectId"
                             placeholder="Select base project"
                             filterable
                             clearable
                             class="project-select"
                             @change="validateCompareForm">
                    <!-- 动态渲染下拉选项：普通模式显示projectsList，备份模式显示源项目+备份列表 -->
                    <el-option v-for="item in compareSourceOptions"
                               :key="item.id"
                               :label="`${item.name}`"
                               :value="item.id" />
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :xs="24"
                      :sm="8">
                <el-form-item label="Comparison Project"
                              class="selection-item">
                  <el-select v-model="compareForm.comparisonProjectId"
                             placeholder="Select comparison project"
                             filterable
                             clearable
                             class="project-select"
                             @change="validateCompareForm">
                    <el-option v-for="item in compareSourceOptions"
                               :key="item.id"
                               :label="`${item.name}`"
                               :value="item.id"
                               :disabled="item.id === compareForm.baselineProjectId" />
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :xs="24"
                      :sm="8">
                <el-form-item label="Operations"
                              class="selection-item">
                  <div style="width: 100%">
                    <el-button class="global-table-btn btn-type-primary"
                               icon="el-icon-search"
                               @click="handleCompareProjects"
                               :disabled="!compareFormValid || compareLoading"
                               :loading="compareLoading"> Compare </el-button>
                    <el-button class="global-table-btn btn-type-info"
                               icon="el-icon-refresh"
                               @click="resetCompareForm"> Reset </el-button>
                  </div>
                </el-form-item>
              </el-col>
            </el-row>
          </el-form>
        </div>
        <!-- 加载状态/空状态占位 -->
        <div v-if="!compareResult || compareLoading"
             class="compare-loading-container">
          <img v-if="compareLoading"
               src="@/assets/loading2.gif"
               alt="Loading"
               class="loading-gif" />
          <img v-else
               src="@/assets/loading1.png"
               class="loading-png" />
          <p class="loading-text">
            {{ compareLoading ? 'Please wait. Comparing projects...(About 20 seconds)' : 'Please select two projects and click Compare' }}
          </p>
        </div>
        <!-- 对比结果区域 -->
        <div v-else
             class="compare-result-container">
          <!-- 对比摘要 - 可折叠 -->
          <div class="compare-summary">
            <el-collapse v-model="summaryCollapse"
                         class="summary-collapse">
              <el-collapse-item name="1">
                <template slot="title">
                  <div class="summary-collapse-header">
                    <i class="el-icon-menu"></i>
                    <span>Comparison Summary</span>
                  </div>
                </template>
                <!-- 合并后的统计区域 -->
                <el-card class="summary-card">
                  <el-row :gutter="24"
                          class="merged-stats-container">
                    <!-- 右侧相似度展示 -->
                    <el-col :xs="24"
                            :sm="8">
                      <div class="similarity-card"
                           :style="{ background: getSimilarityGradient(compareResult.summary.similarity_score) }">
                        <div class="similarity-label">Similarity Score</div>
                        <div class="similarity-value"
                             :style="{ color: getSimilarityTextColor(compareResult.summary.similarity_score) }">
                          {{ compareResult.summary.similarity_score }} </div>
                        <div class="similarity-description">
                          {{ getSimilarityDescription(compareResult.summary.similarity_score) }} </div>
                      </div>
                    </el-col>
                    <el-col :xs="24"
                            :sm="16">
                      <!-- 改为1行4列布局 -->
                      <div class="basic-stats-grid-four">
                        <!-- 1. Common Blocks 卡片（合并 Common Tags 统计） -->
                        <div class="stat-card-four">
                          <span class="stat-label">Common Blocks</span>
                          <span class="stat-value">{{ compareResult.summary.common_blocks }}</span>
                          <!-- 合并 Common Tags 统计 - 浅灰色加粗样式 -->
                          <div class="tag-stats-inside-four">
                            <div class="tag-stat-header-four">Common Tags</div>
                            <div class="tag-count-items-four">
                              <div v-for="(count, tag) in compareResult.summary.tag_statistics.common"
                                   :key="tag"
                                   class="count-item-four">
                                <span class="tag-name-four">{{ tag }}</span>
                                <span class="count-value-four">{{ count }}</span>
                              </div>
                              <div v-if="Object.keys(compareResult.summary.tag_statistics.common).length === 0"
                                   class="empty-count-four">No items</div>
                            </div>
                          </div>
                        </div>
                        <!-- 2. Only in Baseline 卡片（合并 Only in Baseline Tags 统计） -->
                        <div class="stat-card-four">
                          <span class="stat-label">Only in Base</span>
                          <span class="stat-value text-warning">{{ compareResult.summary.only_in_project1 }}</span>
                          <!-- 合并 Only in Baseline Tags 统计 - 浅灰色加粗样式 -->
                          <div class="tag-stats-inside-four">
                            <div class="tag-stat-header-four">Tags Distribution</div>
                            <div class="tag-count-items-four">
                              <div v-for="(count, tag) in compareResult.summary.tag_statistics.only_in_project1"
                                   :key="tag"
                                   class="count-item-four">
                                <span class="tag-name-four">{{ tag }}</span>
                                <span class="count-value-four">{{ count }}</span>
                              </div>
                              <div v-if="Object.keys(compareResult.summary.tag_statistics.only_in_project1).length === 0"
                                   class="empty-count-four">No items</div>
                            </div>
                          </div>
                        </div>
                        <!-- 3. Only in Comparison 卡片（合并 Only in Comparison Tags 统计） -->
                        <div class="stat-card-four">
                          <span class="stat-label">Only in Comparison</span>
                          <span class="stat-value text-info">{{ compareResult.summary.only_in_project2 }}</span>
                          <!-- 合并 Only in Comparison Tags 统计 - 浅灰色加粗样式 -->
                          <div class="tag-stats-inside-four">
                            <div class="tag-stat-header-four">Tags Distribution</div>
                            <div class="tag-count-items-four">
                              <div v-for="(count, tag) in compareResult.summary.tag_statistics.only_in_project2"
                                   :key="tag"
                                   class="count-item-four">
                                <span class="tag-name-four">{{ tag }}</span>
                                <span class="count-value-four">{{ count }}</span>
                              </div>
                              <div v-if="Object.keys(compareResult.summary.tag_statistics.only_in_project2).length === 0"
                                   class="empty-count-four">No items</div>
                            </div>
                          </div>
                        </div>
                        <!-- 4. Content Differences 卡片（合并 Content Differences Tags 统计） -->
                        <div class="stat-card-four">
                          <span class="stat-label">Content Differences</span>
                          <span class="stat-value text-danger">{{ compareResult.summary.different_content }}</span>
                          <!-- 合并 Content Differences Tags 统计 - 浅灰色加粗样式 -->
                          <div class="tag-stats-inside-four">
                            <div class="tag-stat-header-four">Tags Distribution</div>
                            <div class="tag-count-items-four">
                              <div v-for="(count, tag) in compareResult.summary.tag_statistics.different_content"
                                   :key="tag"
                                   class="count-item-four">
                                <span class="tag-name-four">{{ tag }}</span>
                                <span class="count-value-four">{{ count }}</span>
                              </div>
                              <div v-if="Object.keys(compareResult.summary.tag_statistics.different_content).length === 0"
                                   class="empty-count-four">No items</div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </el-col>
                  </el-row>
                </el-card>
              </el-collapse-item>
            </el-collapse>
          </div>
          <!-- 对比详情标签页 -->
          <el-tabs v-model="activeCompareTab"
                   type="border-card"
                   class="compare-tabs custom-tabs">
            <!-- 仅在基准项目中存在 -->
            <el-tab-pane label="Only in Base Project"
                         name="onlyInBaseline">
              <div v-if="compareResult.comparison.only_in_file1.length === 0"
                   class="empty-state">
                <el-icon class="empty-icon"><i class="el-icon-check" /></el-icon>
                <p>No items found only in base project</p>
              </div>
              <el-table v-else
                        :data="formatTagAndName(compareResult.comparison.only_in_file1)"
                        class="compare-table"
                        height="50vh">
                <el-table-column prop="tag"
                                 label="Tag"
                                 min-width="120">
                  <template slot-scope="scope">
                    <el-tag :type="getTagType(scope.row.tag)"
                            size="mini">{{ scope.row.tag }}</el-tag>
                  </template>
                </el-table-column>
                <el-table-column prop="name"
                                 label="Name"
                                 min-width="280">
                  <template slot-scope="scope">
                    <div class="name-item">{{ scope.row.name }}</div>
                  </template>
                </el-table-column>
              </el-table>
            </el-tab-pane>
            <!-- 仅在对比项目中存在 -->
            <el-tab-pane label="Only in Comparison Project"
                         name="onlyInComparison">
              <div v-if="compareResult.comparison.only_in_file2.length === 0"
                   class="empty-state">
                <el-icon class="empty-icon"><i class="el-icon-check" /></el-icon>
                <p>No items found only in comparison project</p>
              </div>
              <el-table v-else
                        :data="formatTagAndName(compareResult.comparison.only_in_file2)"
                        class="compare-table"
                        height="50vh">
                <el-table-column prop="tag"
                                 label="Tag"
                                 min-width="120">
                  <template slot-scope="scope">
                    <el-tag :type="getTagType(scope.row.tag)"
                            size="mini">{{ scope.row.tag }}</el-tag>
                  </template>
                </el-table-column>
                <el-table-column prop="name"
                                 label="Name"
                                 min-width="280">
                  <template slot-scope="scope">
                    <div class="name-item">{{ scope.row.name }}</div>
                  </template>
                </el-table-column>
              </el-table>
            </el-tab-pane>
            <!-- 内容差异 -->
            <el-tab-pane label="Content Differences"
                         name="contentDifferences">
              <div v-if="compareResult.comparison.different_content.length === 0"
                   class="empty-state">
                <el-icon class="empty-icon"><i class="el-icon-check" /></el-icon>
                <p>No content differences found between projects</p>
              </div>
              <div v-else
                   class="diff-content-list"
                   style="height: 50vh; overflow: auto;">
                <el-collapse v-model="activeDiffItems"
                             accordion
                             class="diff-collapse">
                  <el-collapse-item v-for="(diff, index) in compareResult.comparison.different_content"
                                    :key="diff.unique_key"
                                    :name="diff.unique_key">
                    <template slot="title">
                      <div class="diff-item-title">
                        <span class="diff-index">{{ index + 1 }}.</span>
                        <el-tag :type="getTagType(getTagFromUniqueKey(diff.unique_key))"
                                size="mini"
                                class="diff-tag"> {{ getTagFromUniqueKey(diff.unique_key) }} </el-tag>
                        <span class="diff-name">{{ getNameFromUniqueKey(diff.unique_key) }}</span>
                        <el-tag type="danger"
                                size="mini"> {{ diff.diff_details.length }} differences </el-tag>
                      </div>
                    </template>
                    <div class="diff-item-content">
                      <!-- 原始内容对比 -->
                      <el-row :gutter="20"
                              class="original-content-row">
                        <el-col :xs="24"
                                :sm="12">
                          <div class="content-card baseline-card">
                            <div class="content-header">Base Project ({{ compareResult.project1.name }})</div>
                            <pre class="content-pre">{{ JSON.stringify(diff.file1_original, null, 2) }}</pre>
                          </div>
                        </el-col>
                        <el-col :xs="24"
                                :sm="12">
                          <div class="content-card comparison-card">
                            <div class="content-header">Comparison Project ({{ compareResult.project2.name }})</div>
                            <pre class="content-pre">{{ JSON.stringify(diff.file2_original, null, 2) }}</pre>
                          </div>
                        </el-col>
                      </el-row>
                      <!-- 具体差异详情 -->
                      <div class="diff-details">
                        <div class="diff-details-header">
                          <el-icon class="diff-icon"><i class="el-icon-warning-outline" /></el-icon>
                          <span>Detailed Differences</span>
                        </div>
                        <el-table :data="diff.diff_details"
                                  class="diff-details-table"
                                  height="300px">
                          <el-table-column prop="diff_type"
                                           label="Difference Type"
                                           width="150">
                            <template slot-scope="scope">
                              <el-tag :type="getDiffTypeTagType(scope.row.diff_type)"
                                      size="mini"> {{ scope.row.diff_type }} </el-tag>
                            </template>
                          </el-table-column>
                          <el-table-column prop="path"
                                           label="Difference Path"
                                           min-width="200">
                            <template slot-scope="scope">
                              <code class="path-code">{{ scope.row.path }}</code>
                            </template>
                          </el-table-column>
                          <!-- 拆分后的数值展示列 -->
                          <el-table-column label="Base Value"
                                           min-width="150">
                            <template slot-scope="scope">
                              <div class="value-cell">
                                <!-- 数据类型不同/值不一致 -->
                                <template
                                          v-if="['Different Data Types', 'Different Data Values'].includes(scope.row.diff_type)">
                                  <span v-if="scope.row.file1_value"
                                        class="value-text">{{ scope.row.file1_value }}</span>
                                  <span v-else
                                        class="empty-value">-</span>
                                </template>
                                <!-- 仅存在于Baseline -->
                                <template v-else-if="scope.row.diff_type === 'Present Only in Base'">
                                  <span class="value-text">{{ scope.row.value }}</span>
                                </template>
                                <!-- 仅存在于Comparison -->
                                <template v-else-if="scope.row.diff_type === 'Present Only in Comparison'">
                                  <span class="empty-value">-</span>
                                </template>
                                <!-- 其他情况 -->
                                <template v-else>
                                  <span class="empty-value">-</span>
                                </template>
                              </div>
                            </template>
                          </el-table-column>
                          <el-table-column label="Comparison Value"
                                           min-width="150">
                            <template slot-scope="scope">
                              <div class="value-cell">
                                <!-- 数据类型不同/值不一致 -->
                                <template
                                          v-if="['Different Data Types', 'Different Data Values'].includes(scope.row.diff_type)">
                                  <span v-if="scope.row.file2_value"
                                        class="value-text">{{ scope.row.file2_value }}</span>
                                  <span v-else
                                        class="empty-value">-</span>
                                </template>
                                <!-- 仅存在于Baseline -->
                                <template v-else-if="scope.row.diff_type === 'Present Only in Base'">
                                  <span class="empty-value">-</span>
                                </template>
                                <!-- 仅存在于Comparison -->
                                <template v-else-if="scope.row.diff_type === 'Present Only in Comparison'">
                                  <span class="value-text">{{ scope.row.value }}</span>
                                </template>
                                <!-- 其他情况 -->
                                <template v-else>
                                  <span class="empty-value">-</span>
                                </template>
                              </div>
                            </template>
                          </el-table-column>
                        </el-table>
                      </div>
                    </div>
                  </el-collapse-item>
                </el-collapse>
              </div>
            </el-tab-pane>
          </el-tabs>
        </div>
        <div slot="footer"
             class="dialog-footer">
          <el-button icon="el-icon-circle-close"
                     @click="closeCompareDialog"
                     class="global-table-btn btn-type-info"> Close </el-button>
          <el-button v-if="compareResult"
                     icon="el-icon-download"
                     @click="exportCompareResult"
                     class="global-table-btn btn-type-primary"> Export Results </el-button>
        </div>
      </el-dialog>
    </div>
  </div>
</template>
<style lang="scss" scoped>
// ========== 核心配色系统：保留你的高端莫兰迪灰蓝调，优化渐变参数 ==========
$primary-color: #4B5FC1; // 高级石墨蓝灰（主色，沉稳不张扬）
$success-color: #5A6D46; // 暗橄榄绿（成功态，低饱和不刺眼）
$warning-color: #705A38; // 暗茶棕色（警告态，温润高级）
$danger-color: #683E42; // 暗酒红色（危险态，克制不突兀）
$neutral-color: #465369; // 中性石板蓝灰（辅助色，呼应主色）
// 深色渐变配色（按钮专用）
$dark-gradient-start: #1a2538;
$dark-gradient-end: #2A3856;
$dark-gradient-hover-start: #0F1A2B;
$dark-gradient-hover-end: #1A2538;

// 灰阶系统：印刷级细腻梯度（无偏色，提升高级感）
$gray-50: #FAFBFC; // 页面背景（极浅，呼吸感）
$gray-100: #F5F7F9; // 悬浮背景/卡片内背景
$gray-200: #E8EBF0; // 边框/分割线（极浅，不突兀）
$gray-300: #D4D9E2; // 次要图标/禁用态
$gray-400: #9DA4B0; // 次要文本
$gray-500: #6C7482; // 常规文本
$gray-600: #4A5260; // 主要文本
$gray-700: #333A48; // 标题文本
$gray-800: #22203e; // 深文本/按钮文字

// 图谱配色（优化：莫兰迪低饱和，贴合整体风格，替换原有硬色）
$graph-parameter: lighten($primary-color, 10%); // 浅石墨蓝（参数）
$graph-derived: lighten($danger-color, 20%); // 浅酒红（派生参数）
$graph-collect: lighten($success-color, 15%); // 浅橄榄绿（采集组）
$graph-logic: lighten($warning-color, 15%); // 浅茶棕（逻辑单元）
$graph-acars: darken($warning-color, 5%); // 深茶棕（ACARS报告）

// 视觉参数：高端设计规范（克制不张扬）
$border-radius-sm: 8px; // 小圆角（按钮/输入框）
$border-radius-md: 12px; // 中圆角（卡片/对话框）
$border-radius-lg: 16px; // 大圆角（容器，柔和高级）
$border-radius-circle: 20px; // 圆形按钮（晶莹剔透核心）
$shadow-xs: 0 1px 3px rgba(0, 0, 0, 0.01); // 极轻阴影（默认态）
$shadow-sm: 0 2px 6px rgba(0, 0, 0, 0.03); // 轻阴影（hover基础态）
$shadow-md: 0 4px 16px rgba(42, 56, 86, 0.08); // 中阴影（hover强化态，呼应主色）
$shadow-crystal: 0 0 12px rgba(255, 255, 255, 0.8), 0 2px 8px rgba(42, 56, 86, 0.1); // 水晶按钮阴影
$transition-base: all 0.4s cubic-bezier(0.25, 0.1, 0.25, 1); // 缓动动效（流畅不生硬）
$transition-crystal: all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275); // 水晶按钮专属过渡（更灵动）
$transition-light: all 0.2s ease-in-out; // 轻量过渡（流光、提示等）
$spacing-xs: 8px;
$spacing-md: 24px;
$spacing-lg: 32px;
$spacing-xl: 48px;

// ========== 全局样式重置（提升国际化兼容性） ==========
* {
  // margin: 0;
  // padding: 0;
  box-sizing: border-box;
  -webkit-font-smoothing: antialiased; // 抗锯齿，文字更清晰
  -moz-osx-font-smoothing: grayscale; // 兼容Firefox，提升渲染质量
}

// ========== 全局容器 ==========
.project-management-container {
  padding: 16px;
  min-height: 88vh;
  font-family: 'SF Pro Display', 'Inter', 'Helvetica Neue', 'Roboto', Arial, sans-serif;
  color: $gray-700;
  letter-spacing: -0.15px;
  line-height: 1.6;
  // background-color: $gray-50; // 页面背景统一，提升整体质感
}

.compare-dialog {
  --el-dialog-body-padding: 20px;
  display: flex;
  flex-direction: column;
  position: fixed !important;
  top: 4vh !important;
  margin-top: 0 !important;
  transform: none !important;
}

.compare-dialog .el-dialog__body {
  flex: 1;
  overflow: auto;
  padding: var(--el-dialog-body-padding);
}

/* 加载状态样式 */
.compare-loading-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: calc(70vh - 180px);
  text-align: center;
}

.loading-gif {
  width: 40vh;
  height: 40vh;
  margin-bottom: 20px;
}

.loading-png {
  width: 60vh;
  height: 40vh;
  margin-bottom: 20px;
}

.loading-text {
  color: var(--el-text-color-secondary);
  font-size: 14px;
}

/* 对比摘要 - 可折叠样式 */
.compare-summary {
  // margin-bottom: 20px;
}

.summary-collapse {
  --el-collapse-header-height: 48px;
  --el-collapse-border-color: var(--el-border-color-lighter);
}

.summary-collapse-header {
  font-size: 16px;
  font-weight: 600;
  color: var(--el-text-color-primary);
  display: flex;
  align-items: center;
  gap: 8px;
}

.summary-card {
  border: none;
  box-shadow: none;
}

/* 合并统计区域样式 */
.merged-stats-container {
  background: #f8f9fa;
  border-radius: 12px;
  padding: 20px;
}


.stat-label {
  font-size: 14px;
  color: var(--el-text-color-secondary);
  margin-bottom: 8px;
  display: block;
}

/* Tag统计行样式 */
.tag-stats-row {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 12px;
  background: white;
  border-radius: 8px;
  padding: 16px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.tag-stat-column {
  padding: 8px;
}

.tag-stat-header {
  font-size: 12px;
  font-weight: 600;
  color: var(--el-text-color-secondary);
  margin-bottom: 8px;
  padding-bottom: 4px;
  border-bottom: 1px solid var(--el-border-color-lighter);
}

.tag-count-items {
  display: flex;
  flex-direction: column;
  gap: 6px;
  max-height: 100px;
  overflow-y: auto;
}

.count-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 13px;
}

.tag-name {
  font-weight: 500;
  color: var(--el-text-color-primary);
}

.count-value {
  font-weight: 600;
  color: var(--el-color-primary);
}

.empty-count {
  font-size: 12px;
  color: var(--el-text-color-placeholder);
  text-align: center;
  padding: 8px 0;
}

/* 相似度卡片样式 */
.similarity-card {
  height: 100%;
  border-radius: 12px;
  padding: 30px 20px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
  position: relative;
  overflow: hidden;
}

.similarity-card::after {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(255, 255, 255, 0.1);
  z-index: 1;
}

.similarity-label {
  font-size: 16px;
  color: white;
  font-weight: 500;
  margin-bottom: 10px;
  z-index: 2;
}

.similarity-value {
  font-size: 72px;
  font-weight: 800;
  margin: 10px 0;
  text-shadow: 0 2px 10px rgba(0, 0, 0, 0.2);
  z-index: 2;
  line-height: 1;
}

.similarity-description {
  font-size: 14px;
  color: white;
  font-weight: 500;
  z-index: 2;
  background: rgba(0, 0, 0, 0.1);
  padding: 6px 16px;
  border-radius: 20px;
}

/* 自定义标签页样式 - 淡紫色主题 + 圆角阴影 + 无边框 */
.custom-tabs {
  /* 移除所有颜色/边框相关变量，仅保留尺寸变量 */
  --el-tabs-header-height: 48px;
  /* 新增阴影变量，方便统一调整 */
  --tab-shadow: 0 2px 8px rgba(147, 112, 219, 0.1);
  --tab-hover-shadow: 0 4px 12px rgba(147, 112, 219, 0.15);
}

/* 标签头容器 - 移除边框/背景，增加间距 */
.custom-tabs .el-tabs__header {
  margin-bottom: 20px;
  /* 移除底部边框 */
  border-bottom: none !important;
  /* 移除默认灰色背景 */
  background: transparent !important;
}

/* 标签项基础样式 - 圆角+阴影+无边框 */
.custom-tabs .el-tabs__item {
  height: var(--el-tabs-header-height);
  line-height: var(--el-tabs-header-height);
  padding: 0 24px;
  /* 加大内边距，圆角更舒展 */
  font-size: 14px;
  font-weight: 500;
  transition: all 0.3s ease;
  color: #6e6a86;
  /* 默认灰紫色文字 */

  /* 核心：圆角+阴影+无边框 */
  border: none !important;
  border-radius: 8px 8px 0 0 !important;
  /* 仅顶部圆角，贴合标签栏样式 */
  margin-right: 8px;
  /* 标签之间增加间距，避免阴影重叠 */
  box-shadow: var(--tab-shadow);
  /* 基础轻微阴影 */
  background: #ffffff !important;
  /* 纯白背景，替代灰色 */
}

/* 标签悬浮态 - 加深阴影+文字变色 */
.custom-tabs .el-tabs__item:hover {
  color: #a79cff;
  /* 浅淡紫hover文字 */
  box-shadow: var(--tab-hover-shadow);
  /* 悬浮时阴影加深 */
  transform: translateY(-1px);
  /* 轻微上移，增强交互感 */
}

/* 标签激活态 - 突出样式 */
.custom-tabs .el-tabs__item.is-active {
  color: #9370db !important;
  /* 淡紫色主色 */
  font-weight: 600;
  /* 激活态阴影更明显，区分层级 */
  box-shadow: 0 4px 12px rgba(147, 112, 219, 0.2);
  /* 激活态背景微透紫，增强识别 */
  background: linear-gradient(135deg, #faf8ff, #f5f3ff) !important;
}

/* 激活条样式 - 适配圆角，更精致 */
.custom-tabs .el-tabs__active-bar {
  height: 3px;
  background-color: #9370db;
  /* 淡紫色主色 */
  border-radius: 3px;
  /* 激活条圆角，和高度匹配 */
  /* 调整激活条位置，贴合标签底部 */
  bottom: 0;
}

/* 可选优化：激活标签hover效果 */
.custom-tabs .el-tabs__item.is-active:hover {
  color: #805ad5 !important;
  /* 稍深的淡紫色 */
  box-shadow: 0 6px 16px rgba(147, 112, 219, 0.25);
}

/* 移除标签页默认的所有边框/背景干扰 */
.custom-tabs .el-tabs__nav-wrap,
.custom-tabs .el-tabs__nav {
  border: none !important;
  background: transparent !important;
}

/* 响应式适配：小屏幕下缩小间距和圆角 */


/* 1行4列布局样式 */
.basic-stats-grid-four {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  /* 1行4列 */
  gap: 12px;
  width: 100%;
}

/* 四列布局的统计卡片样式 - 固定高度 */
.stat-card-four {
  background: white;
  border-radius: 8px;
  padding: 16px 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-start;
  text-align: center;
  height: 220px;
  /* 固定高度 */
  box-sizing: border-box;
}

/* 卡片标题 */
.stat-label {
  font-size: 13px;
  color: var(--el-text-color-secondary);
  margin-bottom: 8px;
  display: block;
  font-weight: 500;
}

/* 卡片数值 */
/* 基础统计数值样式 */
.stat-value {
  font-size: 24px;
  font-weight: 700;
  color: #303133;
  /* 替换原var(--el-text-color-primary)的默认主文本色 */
  margin-bottom: 12px;
  line-height: 1;
}

/* 警告色（黄色）子样式 - 通用UI警告黄 #e6a23c */
.stat-value.text-warning {
  color: #e6a23c !important;
}

/* 信息色（蓝色）子样式 - 通用UI信息蓝 #409eff */
.stat-value.text-info {
  color: #409eff !important;
}

/* 危险色（红色）子样式 - 通用UI危险红 #f56c6c */
.stat-value.text-danger {
  color: #f56c6c !important;
}

/* 可选扩展：成功色（绿色）- 通用UI成功绿 #67c23a */
.stat-value.text-success {
  color: #67c23a !important;
}

/* 可选：hover 轻微高亮效果（对应色值浅一度），提升交互体验 */
.stat-value.text-warning:hover {
  color: #ebb563 !important;
}

.stat-value.text-info:hover {
  color: #66b1ff !important;
}

.stat-value.text-danger:hover {
  color: #f78989 !important;
}

.stat-value.text-success:hover {
  color: #85ce61 !important;
}

/* 卡片内Tag统计区域 - 浅灰色加粗样式 */
.tag-stats-inside-four {
  width: 100%;
  margin-top: auto;
  /* 推到底部 */
  padding-top: 8px;
  border-top: 1px solid #e5e7eb;
  /* 浅灰色分隔线 */
}

/* Tag统计标题 - 浅灰色加粗 */
.tag-stat-header-four {
  font-size: 11px;
  font-weight: 700;
  /* 加粗 */
  color: #6b7280;
  /* 浅灰色 */
  margin-bottom: 6px;
  text-align: left;
  width: 100%;
}

/* Tag统计列表 - 可滚动 */
.tag-count-items-four {
  display: flex;
  flex-direction: column;
  gap: 5px;
  max-height: 90px;
  /* 固定滚动区域高度 */
  overflow-y: auto;
  /* 垂直滚动 */
  width: 100%;
  padding-right: 4px;
}

/* 滚动条样式优化 */
.tag-count-items-four::-webkit-scrollbar {
  width: 4px;
}

.tag-count-items-four::-webkit-scrollbar-thumb {
  background-color: #d1d5db;
  /* 浅灰色滚动条 */
  border-radius: 2px;
}

/* Tag统计项 - 浅灰色加粗 */
.count-item-four {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 12px;
  padding: 3px 0;
  width: 100%;
}

/* Tag名称 - 浅灰色加粗 */
.tag-name-four {
  font-weight: 600;
  /* 加粗 */
  color: #4b5563;
  /* 浅灰色 */
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 160px;
  text-align: left;
}

/* Tag数值 - 浅灰色加粗 */
.count-value-four {
  font-weight: 700;
  /* 加粗 */
  color: #374151;
  /* 深一点的浅灰色 */
  min-width: 20px;
  text-align: right;
}

/* 空状态 - 浅灰色 */
.empty-count-four {
  font-size: 11px;
  color: #9ca3af;
  /* 浅灰色 */
  text-align: center;
  padding: 8px 0;
  font-weight: 500;
}


/* 表格固定高度样式 */
.compare-table {
  --el-table-header-text-color: var(--el-text-color-primary);
  --el-table-row-hover-bg-color: var(--el-fill-color-light);
}

/* Tag和Name列样式 */
.name-item {
  word-break: break-all;
  line-height: 1.4;
}

/* 折叠框标题样式优化 */
.diff-item-title {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.diff-tag {
  margin-right: 4px;
}

.diff-name {
  flex: 1;
  font-weight: 500;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* 差异内容列表滚动样式 */
.diff-content-list {
  padding-right: 8px;
}

.diff-content-list::-webkit-scrollbar {
  width: 6px;
}

.diff-content-list::-webkit-scrollbar-thumb {
  background-color: var(--el-scrollbar-thumb-color);
  border-radius: 3px;
}

/* 数值展示样式 */
.value-comparison {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.value-item {
  display: flex;
  align-items: center;
  gap: 8px;
}

.value-label {
  font-size: 12px;
  color: var(--el-text-color-secondary);
  min-width: 70px;
}

.single-value {
  display: flex;
  align-items: center;
  gap: 8px;
}

.value-text {
  word-break: break-all;
}

.empty-value {
  color: var(--el-text-color-placeholder);
  font-style: italic;
}

/* 项目对比对话框其他样式 */
.compare-selection-container {
  margin-bottom: 20px;
  // padding-bottom: 20px;
  border-bottom: 1px solid var(--el-border-color);
}

.selection-row {
  margin-bottom: 16px;
}

.selection-item {
  margin-bottom: 0;
}

.project-select {
  width: 100%;
}

.empty-state {
  text-align: center;
  padding: 40px 0;
  color: var(--el-text-color-secondary);
}

.empty-icon {
  font-size: 48px;
  margin-bottom: 16px;
  color: var(--el-color-success);
}

.diff-content-list {
  --el-collapse-header-padding: 12px 16px;
  --el-collapse-content-padding: 16px;
}

.diff-item-content {
  margin-top: 16px;
}

.original-content-row {
  margin-bottom: 20px;
}

.content-card {
  border: 1px solid var(--el-border-color);
  border-radius: 4px;
  overflow: hidden;
  height: 300px;
  display: flex;
  flex-direction: column;
}

.baseline-card .content-header {
  background-color: var(--el-color-warning-light-8);
  color: var(--el-color-warning);
}

.comparison-card .content-header {
  background-color: var(--el-color-info-light-8);
  color: var(--el-color-info);
}

.content-header {
  padding: 8px 12px;
  font-weight: bold;
  font-size: 12px;
  border-bottom: 1px solid var(--el-border-color);
}

.content-pre {
  flex: 1;
  padding: 12px;
  margin: 0;
  overflow: auto;
  font-size: 12px;
  line-height: 1.4;
  background-color: var(--el-fill-color-blank);
}

.diff-details {
  border: 1px solid var(--el-border-color);
  border-radius: 4px;
  overflow: hidden;
}

.diff-details-header {
  padding: 8px 12px;
  background-color: var(--el-color-danger-light-9);
  color: var(--el-color-danger);
  font-weight: bold;
  font-size: 12px;
  display: flex;
  align-items: center;
  gap: 8px;
}

.diff-icon {
  font-size: 16px;
}

.diff-details-table {
  --el-table-header-text-color: var(--el-text-color-primary);
  --el-table-row-hover-bg-color: var(--el-fill-color-light);
  font-size: 12px;
}

.path-code {
  font-family: var(--el-font-family-code);
  color: var(--el-color-danger);
}

// ========== 顶部栏（保留，优化兼容性） ==========
.header-row {
  margin-bottom: 16px;
  align-items: center;

  .header-actions {
    display: flex;
    align-items: center;
    justify-content: flex-end;
  }
}

// ========== 项目列表容器（优化滚动条+背景） ==========
.project-list-container {
  height: calc(100vh - 160px);
  overflow-y: auto;
  padding: 0 $spacing-xs;

  // 极简高级滚动条（几乎隐形，hover时显现）
  &::-webkit-scrollbar {
    width: 6px;
    height: 6px;
  }

  &::-webkit-scrollbar-track {
    background: transparent;
  }

  &::-webkit-scrollbar-thumb {
    background: rgba($gray-300, 0.5);
    border-radius: $border-radius-sm;
    opacity: 0;
    transition: $transition-base;

    &:hover {
      background: $gray-400;
      opacity: 1;
    }
  }

  &:hover::-webkit-scrollbar-thumb {
    opacity: 1;
  }
}

// ========== 折叠面板（核心重构：统一渐变背景，去除左侧条） ==========
.project-collapse {
  --el-collapse-border-color: transparent;
  --el-collapse-header-text-color: transparent;
  --el-collapse-header-font-size: 0;
  --el-collapse-content-padding: 0;
  --el-collapse-header-padding: 0;
  --el-collapse-item-transition: $transition-base;

  .project-card {
    margin-bottom: $spacing-md;
    border-radius: $border-radius-lg;
    overflow: hidden;
    // 要求的统一渐变色背景（折叠/展开均生效）
    background: linear-gradient(90deg, rgba(248, 249, 250, 0.8), rgba(226, 221, 255, 0.3));
    // 多层细腻阴影（高端卡片核心）
    box-shadow: $shadow-xs, 0 0 3px 3px rgba($gray-200, 0.7);
    transition: $transition-base;
    position: relative;
    // 磨砂玻璃质感（现代高端UI常用）
    backdrop-filter: blur(4px);
    border: 1px solid transparent;

    // 权限区分：保留轻微样式，去除左侧条
    &.permission-read-only {
      border-color: rgba($gray-200, 0.3);
    }

    &.permission-write {
      border-color: rgba($primary-color, 0.05);
    }

    &.permission-admin {
      border-color: rgba($success-color, 0.05);
    }

    // Hover效果：自然上浮+阴影递进（去除左侧条强化）
    &:hover {
      box-shadow: $shadow-md, 0 0 0 1px rgba($gray-200, 0.2);
      transform: translateY(-2px);
      border-color: rgba($gray-200, 0.5);
      z-index: 10;
    }
  }
}

// ========== 卡片头部（重构布局：整洁有序，留白优雅） ==========
.project-card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: $spacing-md;
  width: 100%;
  // background: linear-gradient(90deg, rgba(248, 249, 250, 0.8), rgba(226, 221, 255, 0.3));
  box-sizing: border-box;
  position: relative;

  // 左侧主信息（编辑按钮+项目名称）
  .header-main {
    display: flex;
    align-items: center;
    gap: 16px;
    flex: 1;
  }

  .project-name-wrapper {
    flex: 1;
  }

  .project-name {
    font-size: 18px;
    font-weight: 800;
    color: $gray-800;
    line-height: 1.5;
    margin-right: 1vh;
    transition: $transition-base;
    letter-spacing: 0.2px;

    &:hover {
      color: $primary-color;
      text-shadow: 0 0 8px rgba($primary-color, 0.1);
    }
  }

  .project-name-input {
    margin-right: 1vh;
    --el-input-border-radius: $border-radius-md;
    --el-input-text-color: $gray-700;
    max-width: 600px;
    font-size: 15px;

    transition: $transition-base;
    // 磨砂玻璃+内阴影（高端输入框样式）

    backdrop-filter: blur(4px);
    box-shadow: inset 0 1px 3px rgba(0, 0, 0, 0.02);

    &:hover {
      box-shadow: inset 0 1px 3px rgba(0, 0, 0, 0.03), 0 2px 8px rgba($primary-color, 0.05);

    }

    &:focus {
      box-shadow: inset 0 1px 3px rgba(0, 0, 0, 0.03), 0 0 0 3px rgba($primary-color, 0.08);
      outline: none; // 优化：去除默认外轮廓，更整洁
    }
  }
}

// ========== 功能按钮组（分组排布，优雅不杂乱：优化响应式，避免小屏拥挤） ==========
.project-actions {
  display: flex;
  align-items: center;
  gap: 16px;
  flex-wrap: nowrap;

  // 按钮分组容器
  .action-group {
    display: flex;
    align-items: center;
    gap: $spacing-xs;

    // 分组之间的细腻分隔线（优化：渐变更柔和）
    &:not(:last-child) {
      &::after {
        content: "";
        margin-left: 16px;
        width: 1px;
        height: 24px;
        background: linear-gradient(180deg, transparent, rgba($gray-300, 0.4), transparent);
        border-radius: 1px;
      }
    }
  }

  // 响应式优化：平板端缩小间距，避免拥挤
  @media (max-width: 1024px) {
    gap: $spacing-xs;

    .action-group {
      gap: 4px;

      &::after {
        margin-left: $spacing-xs;
      }
    }
  }
}

// ========== 核心：圆形深色渐变按钮（带hover交互特效，晶莹质感） ==========
// 先定义各类型按钮的颜色变量（方便维护）
// 主色调：以 #4B5FC1 为基础，深化色调，打造深色晶莹感（保持不变）
$primary-color: #4B5FC1; // 核心主色（深蓝紫）
$primary-color-dark: #3A4A9C; // 主色加深（更暗，用于渐变和hover）
$primary-color-darker: #2D3A7F; // 主色更深（用于强化层次感）
$primary-color-light: #5A6FD8; // 主色提亮（用于晶莹高光，提升通透感）

// 调整：warning 改为更高贵的深褐色（深胡桃褐，摒弃琥珀黄，更显质感）
$warning-color: #8B5A2B; // 深褐主色（胡桃褐，高贵沉稳）
$warning-color-dark: #6D451F; // 深褐加深（暗胡桃，用于渐变底层）
$warning-color-light: #A67346; // 深褐提亮（浅胡桃，用于高光和发光阴影）

// 中性色（深化为深灰色，避免浅灰显脏，提升晶莹质感）（保持不变）
$neutral-color: #7A7A7A;
$neutral-color-dark: #636363;
$neutral-color-light: #8F8F8F;

// 调整：success 改为更高贵的褐绿色（墨玉褐绿，摒弃纯绿，更显高级）
$success-color: #274d30; // 褐绿主色（墨玉绿，高贵雅致）
$success-color-dark: #2B5235; // 褐绿加深（暗墨玉，用于渐变底层）
$success-color-light: #5A8A66; // 褐绿提亮（浅墨玉，用于高光和发光阴影）

// 调整：danger 改为更高贵的酒红色（深赤霞珠红，摒弃正红，更显质感）
$danger-color: #9C2727; // 酒红主色（赤霞珠红，高贵浓郁）
$danger-color-dark: #7A1E1E; // 酒红加深（暗赤霞珠，用于渐变底层）
$danger-color-light: #B93F3F; // 酒红提亮（浅赤霞珠，用于高光和发光阴影）

$gray-300: #E0E0E0;
$gray-400: #7A7A7A; // 禁用态渐变深化，匹配整体深色风格
$gray-500: #636363;
$border-radius-circle: 50%; // 修正：原用15px，改为50%更通用（适配不同尺寸按钮）
$transition-crystal: all 0.3s ease; // 晶莹交互过渡，保持顺滑
$shadow-xs: 0 1px 2px rgba(0, 0, 0, 0.1);

// 核心调整1：边框变细（从2px改为1px），边框色与背景更贴近（降低不透明度，匹配渐变底层色）


// ========== 卡片内容区（重构布局，新增ECharts容器样式） ==========
.project-card-body {
  padding: $spacing-md $spacing-lg;
  // 继承折叠框渐变背景，避免冲突
  background: linear-gradient(90deg, rgba(248, 249, 250, 0.9), rgba(226, 221, 255, 0.4));
  box-shadow: inset 0 1px 0 rgba($gray-200, 0.1);
  transition: $transition-base;
}



/* 图表标题样式 */
.group-title {
  font-size: 16px;
  font-weight: 600;
  // margin-top: 15px;
  color: #303133;
  margin-bottom: 15px;
  padding-left: 5px;
  // border-left: 3px solid #409eff;
  /* 左侧小色块强调标题 */
}


// ========== 项目信息行（新增ECharts样式，美化元信息） ==========
.project-info-row {
  .info-section {
    margin-bottom: 16px;

    &:last-child {
      margin-bottom: 0;
    }

    .info-item {
      font-size: 14px;
      color: $gray-500;
      line-height: 1.8;
      margin-bottom: 16px;
      letter-spacing: 0.1px;

      &:last-child {
        margin-bottom: 0;
      }

      strong {
        color: $gray-700;
        font-weight: 600; // 加粗强化
        margin-right: $spacing-xs;
      }
    }

    // 图表区域单独包装，增加留白，避免拥挤
    // 图表区域单独包装，增加留白，避免拥挤
    .chart-wrapper {
      margin-top: $spacing-md;
      display: flex;
      flex-direction: column;
      // align-items: center;
      gap: $spacing-xs;
      // 新增：给容器设置最小宽度，避免过窄
      min-width: 280px;

      .request-chart-container {
        // 优化1：提升高度，从 180px 改为 240px，改善宽高比
        height: 240px;
        // 优化2：明确宽度，占满父容器，同时限制最大宽度，避免宽高比失衡
        width: 100%;
        max-width: 400px;
        margin-bottom: $spacing-xs;
        border-radius: $border-radius-sm;
        // background: linear-gradient(135deg, rgba(255, 255, 255, 0.9), rgba($gray-50, 0.9));
        // backdrop-filter: blur(2px);
        // box-shadow: $shadow-xs, 0 0 0 1px rgba($gray-200, 0.1);
        // border: 1px solid rgba($gray-200, 0.2);
        transition: $transition-base;
      }
    }
  }

  // 新增：ECharts统计区域样式
  .info-count-echarts {
    display: flex;
    flex-direction: column;
    gap: $spacing-xs;

    .group-title {
      font-size: 12px;
      color: $gray-500;
      transition: $transition-light;
      margin-bottom: $spacing-xs;

      &:hover {
        color: $primary-color;
      }
    }

    .count-chart-container {
      width: 100%;
      height: 200px;
      border-radius: $border-radius-sm;
      background: rgba(255, 255, 255, 0.7);
      backdrop-filter: blur(2px);
      box-shadow: $shadow-xs, 0 0 0 1px rgba($gray-200, 0.1);
      transition: $transition-base;

      &:hover {
        box-shadow: $shadow-sm, 0 0 0 1px rgba($gray-200, 0.3);
      }
    }
  }

  // 分类列：优雅装饰（线条+圆点，更具艺术感）
  .info-category {
    .info-item {
      position: relative;
      padding-left: 24px;
      color: #252438;
      font-weight: 800;
      transition: $transition-base;

      &::before {
        content: "";
        position: absolute;
        left: 0;
        top: 4px;
        width: 1px;
        height: calc(100% + 16px);
        background: linear-gradient(180deg, rgba($primary-color, 0.3), transparent);
        border-radius: 1px;
      }

      &::after {
        content: "";
        position: absolute;
        left: -3px;
        top: 8px;
        width: 6px;
        height: 6px;
        border-radius: 50%;
        background-color: $primary-color;
        box-shadow: 0 0 4px rgba($primary-color, 0.3);
        transition: $transition-base;
      }

      &:hover {
        color: #4B5FC1;

        &::after {
          width: 8px;
          height: 8px;
          box-shadow: 0 0 8px rgba($primary-color, 0.5);
          transform: translateX(1px);
        }
      }
    }
  }

  // 元信息列：美化（Icon+加粗+布局优化）
  .info-meta {
    .meta-item {
      display: flex;
      align-items: center;
      gap: $spacing-xs;
      font-size: 14px;
      font-weight: 500;

      .meta-icon {
        color: #4B5FC1;
        font-size: 16px;
        width: 20px;
        text-align: center;
      }

      strong {
        font-weight: 600;
        color: #252438;
      }
    }
  }

  // 权限+按钮+图表列（重构布局，避免拥挤）
  .info-permission {
    display: flex;
    align-items: center;
    justify-content: center;
    flex-direction: column;
    gap: $spacing-md;
    padding-top: $spacing-xs;

    // 权限标签：胶囊磨砂渐变，高端重构
    .permission-tag {
      padding: 8px 24px;
      border-radius: 20px;
      font-size: 12px;
      font-weight: 500;
      letter-spacing: 0.5px;
      background: rgba($gray-100, 0.8);
      backdrop-filter: blur(4px);
      border: 1px solid rgba($gray-200, 0.3);
      transition: $transition-base;
      color: $gray-600;
      box-shadow: $shadow-xs;

      &.permission-read-only {
        color: $gray-600;
      }

      &.permission-write {
        background: rgba($primary-color, 0.08);
        color: $primary-color;
        border-color: rgba($primary-color, 0.15);
        box-shadow: 0 0 8px rgba($primary-color, 0.08);
      }

      &.permission-admin {
        background: rgba($success-color, 0.08);
        color: $success-color;
        border-color: rgba($success-color, 0.15);
        box-shadow: 0 0 8px rgba($success-color, 0.08);
      }

      &:hover {
        transform: scale(1.05);
        box-shadow: $shadow-sm;
        border-color: rgba($gray-300, 0.5);

        &.permission-write {
          box-shadow: 0 0 12px rgba($primary-color, 0.12);
        }

        &.permission-admin {
          box-shadow: 0 0 12px rgba($success-color, 0.12);
        }
      }
    }
  }
}

// ========== 进入按钮（圆形深色渐变，贴合全局按钮风格） ==========
.btn-enter {
  --el-button-bg-color: $primary-color;
  --el-button-hover-bg-color: #222E44;
  --el-button-border-color: transparent;
  --el-button-text-color: #FFFFFF;
  // --el-button-border-radius: $border-radius-circle; // 圆形按钮
  width: 130px;
  height: 40px;
  padding: 0;
  margin-left: 0;
  font-size: 13px;
  font-weight: 500;
  border-radius: 10px;
  letter-spacing: 0.3px;
  transition: $transition-base;
  // 深蓝色 + 紫色 渐变背景（默认状态）
  background: linear-gradient(135deg, #165DFF, #722ED1) !important;
  box-shadow: $shadow-xs, 0 2px 4px rgba(0, 0, 0, 0.2);
  border: none !important;

  &:hover {
    box-shadow: $shadow-sm, 0 4px 12px rgba(0, 0, 0, 0.3);
    transform: translateY(-2px);
    // 深蓝色 + 紫色 渐变背景（hover 状态，加深色调提升交互感）
    background: linear-gradient(135deg, #0E4BDB, #6225B0) !important;
  }

  &:active {
    transform: translateY(0);
    box-shadow: $shadow-xs, 0 2px 4px rgba(0, 0, 0, 0.2);
  }
}

// ========== 主按钮（圆形深色渐变，统一风格） ==========
.btn-primary-main {
  --el-button-bg-color: #4B5FC1;
  --el-button-hover-bg-color: #222E44;
  --el-button-active-bg-color: #1A2538;
  --el-button-border-color: #4B5FC1;
  color: #FFFFFF;
  --el-button-border-radius: $border-radius-circle; // 圆形按钮
  width: 160px;
  height: 44px;
  padding: 0;
  font-size: 14px;
  font-weight: 500;
  letter-spacing: 0.3px;
  transition: $transition-base;
  border: none;
  // 深色渐变背景
  background: linear-gradient(135deg, $dark-gradient-start, $dark-gradient-end) !important;
  box-shadow: $shadow-xs, 0 2px 4px rgba(0, 0, 0, 0.2);

  &:hover {
    transform: translateY(-1px);
    box-shadow: 0 6px 12px rgba(0, 0, 0, 0.3);
    background: linear-gradient(135deg, $dark-gradient-hover-start, $dark-gradient-hover-end) !important;
  }

  &:active {
    transform: translateY(0);
    box-shadow: $shadow-xs, 0 2px 4px rgba(0, 0, 0, 0.2);
  }

  &:disabled {
    background: linear-gradient(135deg, $gray-400, $gray-500) !important;
    border-color: $gray-300 !important;
    box-shadow: none !important;
    transform: none !important;
  }
}

// 取消按钮（仿照 .btn-primary-main 样式，中性深灰风格，次要操作属性）
.btn-cancel {
  // Element Plus 按钮变量覆盖（中性深灰系，与主按钮风格统一但视觉弱化）
  --el-button-bg-color: #6E7281;
  --el-button-hover-bg-color: #555968;
  --el-button-active-bg-color: #444754;
  --el-button-border-color: #6E7281;
  color: #FFFFFF;
  --el-button-border-radius: $border-radius-circle; // 沿用圆形按钮变量，保持风格统一
  width: 160px; // 与主按钮相同尺寸，布局对齐
  height: 44px;
  padding: 0;
  font-size: 14px;
  font-weight: 500;
  letter-spacing: 0.3px;
  transition: $transition-base; // 沿用统一过渡效果，保证交互顺滑
  border: none;
  // 中性深灰渐变背景（替代主按钮的深蓝，视觉次要但质感统一）
  background: linear-gradient(135deg, #5C606E, #6E7281) !important;
  box-shadow: $shadow-xs, 0 2px 4px rgba(0, 0, 0, 0.2); // 与主按钮相同基础阴影

  &:hover {
    color: #FFFFFF;
    transform: translateY(-1px); // 与主按钮相同悬浮位移，保持交互一致性
    box-shadow: 0 6px 12px rgba(0, 0, 0, 0.3); // 与主按钮相同悬浮阴影，强化感知
    background: linear-gradient(135deg, #4D505C, #5C606E) !important; // 深灰渐变加深，匹配主按钮hover逻辑
  }

  &:active {
    transform: translateY(0); // 点击还原位置，与主按钮交互一致
    box-shadow: $shadow-xs, 0 2px 4px rgba(0, 0, 0, 0.2); // 还原基础阴影
  }

  &:disabled {
    // 禁用态与主按钮保持一致样式，保证视觉统一
    background: linear-gradient(135deg, $gray-400, $gray-500) !important;
    border-color: $gray-300 !important;
    box-shadow: none !important;
    transform: none !important;
  }
}

// ========== 图标按钮（圆形深色渐变，统一风格） ==========
.btn-icon {
  --el-button-bg-color: #FFFFFF;
  --el-button-border-color: rgba($gray-200, 0.8);
  --el-button-hover-bg-color: $gray-100;
  --el-button-hover-border-color: $gray-300;
  --el-button-text-color: #FFFFFF;
  width: 38px;
  height: 38px;
  border-radius: $border-radius-circle; // 圆形按钮
  transition: $transition-base;
  // 深色渐变背景
  background: linear-gradient(135deg, $dark-gradient-start, $dark-gradient-end) !important;
  box-shadow: $shadow-xs, 0 2px 4px rgba(0, 0, 0, 0.2);

  &:hover {
    box-shadow: $shadow-sm, 0 4px 12px rgba(0, 0, 0, 0.3);
    transform: rotate(5deg) translateY(-2px);
    background: linear-gradient(135deg, $dark-gradient-hover-start, $dark-gradient-hover-end) !important;
  }

  &:disabled {
    background: linear-gradient(135deg, $gray-400, $gray-500) !important;
    border-color: $gray-200;
    color: $gray-400;
    box-shadow: none !important;
    transform: none !important;
  }
}

// ========== 文本按钮（优化，贴合深色渐变风格） ==========
.btn-text {
  --el-button-text-color: $gray-500;
  --el-button-hover-text-color: $primary-color;
  --el-button-active-text-color: $primary-color;
  padding: 8px 16px;
  font-size: 13px;
  border-radius: 4px; // 圆形按钮
  transition: $transition-base;

  &:hover {
    background-color: $gray-100;
    transform: translateY(-1px);
  }

  &.btn-remove-file {
    --el-button-hover-text-color: $danger-color;

    &:hover {
      background-color: rgba($danger-color, 0.05);
    }
  }
}

// ========== 对话框样式（高贵极简，分层视觉） ==========
.dialog-common {
  --el-dialog-border-radius: $border-radius-lg;
  --el-dialog-shadow: $shadow-md;
  --el-dialog-header-text-color: $gray-800;
  --el-dialog-header-font-size: 18px;
  --el-dialog-body-padding: $spacing-lg;

  .el-dialog__header {
    border-bottom: 1px solid $gray-200;
    padding: $spacing-md $spacing-lg;
    margin-bottom: 0;
    background-color: #FFFFFF;
    transition: $transition-base;

    &:hover {
      border-bottom-color: $gray-300;
    }
  }

  .el-dialog__body {
    padding: $spacing-lg;
    background-color: $gray-50;
    max-height: 70vh;
    overflow-y: auto;

    // 优化对话框内部滚动条（更细腻）
    &::-webkit-scrollbar {
      width: 4px;
    }

    &::-webkit-scrollbar-track {
      background: $gray-100;
      border-radius: $border-radius-sm;
    }

    &::-webkit-scrollbar-thumb {
      background: $gray-300;
      border-radius: $border-radius-sm;
      transition: $transition-light;

      &:hover {
        background: $gray-400;
      }
    }
  }

  .dialog-footer {
    display: flex;
    align-items: center;
    justify-content: flex-end;
    // gap: 16px;
    padding: $spacing-md $spacing-lg;
    border-top: 1px solid $gray-200;
    background-color: #FFFFFF;
    margin-top: 0;
  }
}

// ========== 状态对话框 ==========
.status-dialog {
  .loading-container {
    display: flex;
    justify-content: center;
    align-items: center;
    min-height: 140px;

    .loading-icon {
      font-size: 48px;
      color: $primary-color;
      animation: el-icon-loading 2s linear infinite;
      opacity: 0.8;
      transition: $transition-base;

      &:hover {
        opacity: 1;
        transform: scale(1.05);
      }
    }

    .loading-gif {
      width: 48vh;
      /* 控制 gif 大小，根据你的 401.gif 实际尺寸调整 */
      height: 48vh;
      object-fit: contain;
      /* 保持 gif 比例，不拉伸变形 */
      transition: $transition-base;

      &:hover {
        transform: scale(1.02);
      }
    }
  }

  .progress-wrapper {
    margin: $spacing-lg 0;

    .progress-bar {
      margin-bottom: 16px;
      --el-progress-success-color: $success-color;
      --el-progress-exception-color: $danger-color;
      --el-progress-text-color: $gray-500;
      --el-progress-bg-color: $gray-200;
      transition: $transition-base;
    }

    .progress-text {
      font-size: 14px;
      color: $gray-600;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      font-weight: 500;

      &.processing,
      &.RUNNING,
      &.running {
        color: $primary-color;
      }

      &.completed,
      &.SUCCESS,
      &.success {
        color: $success-color;
      }

      &.failed,
      &.FAILURE {
        color: $danger-color;
      }
    }
  }

  // 警告区域：微渐变背景（高贵感）
  .validation-warning-wrapper {
    margin-top: $spacing-md;
    padding: $spacing-md;
    background: linear-gradient(135deg, rgba($warning-color, 0.06) 0%, rgba($warning-color, 0.02) 100%);
    border-radius: $border-radius-md;
    border: 1px solid rgba($warning-color, 0.1);
    transition: $transition-base;

    &:hover {
      box-shadow: $shadow-xs;
    }

    .warning-item {
      display: flex;
      align-items: flex-start;
      margin-bottom: 16px;
      padding-bottom: 16px;
      border-bottom: 1px solid rgba($warning-color, 0.08);

      &:last-child {
        margin-bottom: 0;
        padding-bottom: 0;
        border-bottom: none;
      }

      .warning-icon {
        margin-right: $spacing-xs;
        margin-top: 2px;
        color: $warning-color;
        opacity: 0.9;
      }

      .warning-text {
        flex: 1;
        font-size: 14px;
        line-height: 1.7;
        color: $gray-700;
      }

      .action-buttons {
        display: flex;
        gap: $spacing-xs;
        margin-left: $spacing-xs;
      }
    }
  }
}

// ========== 表单样式 ==========
.project-form {
  .form-input {
    --el-input-border-radius: $border-radius-md;
    --el-input-border-color: rgba($gray-200, 0.8);
    --el-input-hover-border-color: $primary-color;
    --el-input-focus-border-color: rgba($primary-color, 0.8);
    --el-input-text-color: $gray-700;
    width: 100%;
    font-size: 14px;
    padding: 12px 16px;
    transition: $transition-base;

    &:hover {
      box-shadow: $shadow-xs;
    }

    &:focus {
      box-shadow: 0 0 0 2px rgba($primary-color, 0.08);
      outline: none;
    }
  }

  .form-hint {
    margin-top: $spacing-xs;
    font-size: 12px;
    color: $gray-400;
    line-height: 1.6;
  }

  .project-tabs {
    --el-tabs-header-text-color: $gray-500;
    --el-tabs-active-text-color: $primary-color;
    --el-tabs-border-color: $gray-200;
    --el-tabs-card-border-radius: $border-radius-md;
    --el-tabs-card-header-background-color: $gray-50;
    margin-bottom: $spacing-md;
    border: 1px solid $gray-200;
    border-radius: $border-radius-md;
    overflow: hidden;

    .el-tabs__header {
      background-color: $gray-50;
      border-bottom: 1px solid $gray-200;
    }

    .el-tab-pane {
      padding: $spacing-md;
      background-color: #FFFFFF;
    }
  }
}

// ========== 上传组件（高级极简） ==========
.uploader-modern {
  --el-upload-border-color: rgba($gray-200, 0.8);
  --el-upload-hover-border-color: $primary-color;
  --el-upload-bg-color: #FFFFFF;
  border-radius: $border-radius-md;
  padding: $spacing-lg;
  margin-bottom: $spacing-md;
  border: 1px dashed $gray-200;
  background: linear-gradient(135deg, $gray-50 0%, #FFFFFF 100%);
  transition: $transition-base;

  &:hover {
    border-color: $primary-color;
    box-shadow: $shadow-sm;
    transform: translateY(-2px);
    background: linear-gradient(135deg, $gray-50 0%, rgba(255, 255, 255, 0.95) 100%);
  }

  .uploader-icon {
    font-size: 36px;
    color: $gray-400;
    margin-bottom: $spacing-xs;
    transition: $transition-base;

    &:hover {
      color: $primary-color;
    }
  }

  .el-upload__text {
    color: $gray-500;
    font-size: 14px;

    em {
      color: $primary-color;
      font-style: normal;
      font-weight: 500;
    }
  }

  .el-upload__tip {
    color: $gray-400;
    font-size: 12px;
    margin-top: 8px;
  }
}

// ========== 选中文件样式 ==========
.selected-file {
  display: flex;
  align-items: center;
  padding: $spacing-xs 16px;
  background: linear-gradient(135deg, #FFFFFF 0%, $gray-50 100%);
  border-radius: $border-radius-md;
  gap: $spacing-xs;
  border: 1px solid $gray-200;
  box-shadow: $shadow-xs;
  transition: $transition-base;

  &:hover {
    box-shadow: $shadow-sm;
    transform: translateY(-1px);
  }

  .file-icon {
    color: $neutral-color;
    font-size: 18px;
    opacity: 0.9;
  }

  .file-name {
    flex: 1;
    font-size: 14px;
    color: $gray-600;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
}

// ========== 上传提示 ==========
.upload-hint {
  margin-bottom: $spacing-md;
  font-size: 14px;
  color: $gray-700;
  font-weight: 500;
  letter-spacing: 0.2px;
}

// ========== 响应式适配（保持高端质感，多端兼容） ==========
@media (max-width: 1024px) {

  // 新增平板端适配
  .project-management-container {
    padding: $spacing-md;
  }

  .project-actions {
    gap: 4px;
  }

  .btn-action .action-text {
    display: none; // 平板端隐藏按钮文本，仅保留图标
  }
}

@media (max-width: 768px) {
  .project-management-container {
    padding: $spacing-md 16px;
  }

  .project-card-header {
    flex-wrap: wrap;
    gap: 16px;
    padding: 16px $spacing-md;

    .project-name-wrapper {
      margin: 0;
      width: 100%;
    }

    .project-actions {
      width: 100%;
      justify-content: flex-end;
      flex-wrap: wrap;
      gap: 4px;

      .action-group {
        margin-bottom: $spacing-xs;
      }
    }
  }

  .project-info-row {
    .info-section {
      margin-bottom: $spacing-md;
      width: 100% !important;
    }
  }

  .dialog-common {
    width: 94vw !important;

    .el-dialog__header,
    .el-dialog__body,
    .dialog-footer {
      padding: 16px;
    }
  }

  .btn-primary-main {
    width: 120px;
    height: 40px;
  }

  .btn-icon {
    width: 44px;
    height: 44px;
  }

  // 手机端图表容器高度优化
  .request-chart-container,
  .count-chart-container {
    height: 150px !important;
  }
}

/* 新增：备份列表对话框样式 */
.backup-list-dialog {
  .el-dialog__body {
    padding: 20px;
    max-height: 60vh;
    overflow-y: auto;
  }

  .backup-table {
    width: 100%;
    margin-bottom: 0;
    --el-table-border-color: $gray-200;
    --el-table-header-text-color: $gray-700;
    --el-table-row-hover-bg-color: rgba($gray-100, 0.8);
    --el-table-stripe-row-bg-color: rgba($gray-50, 0.9);
    border-radius: $border-radius-sm;
    overflow: hidden;

    .el-table__header-wrapper {
      background-color: $gray-50;
    }
  }

  .backup-name-text {
    word-break: break-all;
    color: $gray-700;
    transition: $transition-light;

    &:hover {
      color: $primary-color;
    }
  }

  .no-backup-tip {
    text-align: center;
    padding: 50px 0;
    color: $gray-500;
  }

  .no-data-icon {
    font-size: 48px;
    margin-bottom: 16px;
    color: $gray-300;
    transition: $transition-base;

    &:hover {
      color: $gray-400;
      transform: scale(1.05);
    }
  }

  .btn-rollback-specified {
    margin-right: 8px;
    --el-button-bg-color: $neutral-color;
    --el-button-hover-bg-color: darken($neutral-color, 10%);
    border-radius: 4px;
    width: 80px;
    height: 32px;
    padding: 0;
  }

  .btn-delete-backup {
    border-radius: 4px;
    width: 80px;
    height: 32px;
    padding: 0;
    --el-button-bg-color: rgba($danger-color, 0.1);
    --el-button-text-color: $danger-color;
    --el-button-hover-bg-color: rgba($danger-color, 0.2);
    --el-button-hover-text-color: darken($danger-color, 10%);
  }
}

/* 新增：图谱对话框样式 */
.graph-dialog {
  .graph-legend {
    position: absolute;
    bottom: 40px;
    right: 20px;
    font-size: 14px;
    background: #ffffff;
    padding: 16px 20px;
    border-radius: $border-radius-md;
    z-index: 3;
    box-shadow: $shadow-md;
    border: 1px solid $gray-200;

    .legend-title {
      margin-bottom: 12px;
      font-weight: 600;
      font-size: 16px;
      color: $gray-700;
    }

    .legend-item {
      display: flex;
      align-items: center;
      margin-bottom: 8px;

      &:last-child {
        margin-bottom: 0;
      }
    }

    .legend-dot {
      display: inline-block;
      width: 16px;
      height: 16px;
      border-radius: 50%;
      margin-right: 8px;
      box-shadow: 0 0 4px rgba(0, 0, 0, 0.1);
    }

    .dot-parameter {
      background: $graph-parameter;
    }

    .dot-derived {
      background: $graph-derived;
    }

    .dot-collect {
      background: $graph-collect;
    }

    .dot-logic {
      background: $graph-logic;
    }

    .dot-acars {
      background: $graph-acars;
    }

    .legend-text {
      color: $gray-600;
      transition: $transition-light;

      &:hover {
        color: $gray-800;
      }
    }
  }

  .graph-stats {
    position: absolute;
    top: 15px;
    left: 50%;
    transform: translateX(-50%);
    font-size: 14px;
    color: $gray-700;
    background: rgba(255, 255, 255, 0.95);
    padding: 12px 24px;
    border-radius: $border-radius-md;
    box-shadow: $shadow-sm;
    border: 1px solid $gray-200;
    z-index: 3;
    font-weight: 500;
    letter-spacing: 0.3px;

    .stats-title {
      color: $gray-800;
      font-weight: 600;
    }

    .stats-item {
      margin: 0 12px;
      color: $gray-600;

      &:first-child {
        margin-left: 0;
      }

      &:last-child {
        margin-right: 0;
      }
    }

    .stats-value {
      font-size: 15px;
      font-weight: 600;
    }

    .value-parameter {
      color: $graph-parameter;
    }

    .value-derived {
      color: $graph-derived;
    }

    .value-collect {
      color: $graph-collect;
    }

    .value-logic {
      color: $graph-logic;
    }

    .value-acars {
      color: $graph-acars;
    }
  }

  .graph-tip {
    position: absolute;
    bottom: 15px;
    left: 20%;
    transform: translateX(-20%);
    font-size: 13px;
    color: $gray-600;
    z-index: 3;
    max-width: 80%;
    text-align: center;
    line-height: 1.6;
    font-weight: 400;

    .tip-title {
      font-weight: 500;
      color: $gray-700;
    }

    .tip-highlight {
      color: $gray-800;
      font-weight: 500;
    }
  }
}

/* 动画 */
@keyframes spin {
  0% {
    transform: rotate(0deg);
  }

  100% {
    transform: rotate(360deg);
  }
}
</style>
<script>
import { deepClone } from '@/utils'
import * as echarts from 'echarts';
import {
  cancelClone, cloneProject, getCloneProgress, directXmlUpload,
  getUploadProgress, checkTaskStatus, getProjects, addProject,
  deleteProject, updateProject, generateJson, downloadJson,
  downloadXML, getRoleManagedProjects, backupProject, getBackupProject,
  rollbackToBackup, retainSelectedAcars, deleteBackupProject,
  getProjectGraphData,
  compareProject
} from '@/api/project'
import {
  handleDownloadModule, handleTransformModule,
  handleDownloadInvalidJson
} from '@/utils/downloadUtil';
import { getAcars } from '@/api/acarsInfo.js'

const defaultProject = {
  key: '',
  name: '',
  description: ''
}

export default {
  data() {
    return {
      userInfo: null,
      // 通用状态对话框变量（所有功能共用）
      statusDialogVisible: false,
      statusTitle: '',
      statusProgress: 0,
      statusMessage: '',
      status: '',
      statusTaskId: null,
      statusInterval: null,
      pageLoading: false,

      // 原有变量（保留）
      showTextClone: false,
      showTextDelete: false,
      project: Object.assign({}, defaultProject),
      projectsList: [],
      dialogVisible: false,
      dialogPremissionVisible: false,
      dialogType: 'new',
      checkStrictly: false,
      defaultProps: {
        children: 'children',
        label: 'label'
      },
      pageSize: 20,
      activeNames: ['1'],
      currentPage: 1,
      editingProjectIds: [],
      loading: false,
      newProjectId: null,

      transformDialogVisible: false,
      selectedFile: null,
      currentProject: null,
      newProjectTab: 'byName',
      newProjectFile: null,
      xmlUploadInterval: null,
      validationSummary: {
        total_invalid_count: 0,
        bus_invalid_count: 0,
        derived_invalid_count: 0
      },
      currentProjectId: '',
      // 新增：ACARS选择相关变量
      acarsDialogVisible: false,
      currentProjectForAcars: null,
      acarsList: [],
      selectedAcarsIds: [],
      acarsLoading: false,
      // ❶ 删除这行重复的定义：backupLoading: {},
      backupStatus: {},

      currentProjectId: '',
      graphDialogVisible: false,
      graphData: { nodes: [], links: [], categories: [] },
      loadingGraph: false,
      currentGraphProjectId: '',
      currentGraphProjectName: '',
      chartInstance: null,
      // 新增：统计信息
      graphStats: null,
      themeColors: {
        "parameter": {
          "base": "#5B6FCF",    // 对应 $graph-parameter（浅石墨蓝，替代原深靛蓝）
          "variants": ["#4B5FC1", "#5B6FCF", "#6C7FFD"],  // 深（基础主色）→ 基（浅石墨蓝）→ 更浅（统一风格提亮）
          "label_font_size": 10,
          "symbol_size": 20
        },
        "derived": {
          "base": "#8A585E",    // 对应 $graph-derived（浅酒红，替代原深褐色）
          "variants": ["#683E42", "#8A585E", "#A87278"],  // 深（基础酒红）→ 基（浅酒红）→ 更浅（统一风格提亮）
          "label_font_size": 10,
          "symbol_size": 25
        },
        "task": {
          "base": "#6F8257",    // 对应 $graph-collect（浅橄榄绿，替代原蓝绿色）
          "variants": ["#5A6D46", "#6F8257", "#849768"],  // 深（基础橄榄绿）→ 基（浅橄榄绿）→ 更浅（统一风格提亮）
          "label_font_size": 10,
          "symbol_size": 22
        },
        "rule": {
          "base": "#8A7049",    // 对应 $graph-logic（浅茶棕，替代原琥珀棕）
          "variants": ["#705A38", "#8A585E", "#A4865A"],  // 深（基础茶棕）→ 基（浅茶棕）→ 更浅（统一风格提亮）
          "label_font_size": 10,
          "symbol_size": 24
        },
        "acars": {
          "base": "#665330",    // 对应 $graph-acars（深茶棕，替代原深暗红）
          "variants": ["#59482B", "#665330", "#705A38"],  // 更深（茶棕加深）→ 基（深茶棕）→ 基础茶棕（统一风格过渡）
          "label_font_size": 10,
          "symbol_size": 26
        }
      },
      // 新增：高亮定时器（用于0.3秒延时）
      highlightTimer: null,
      currentLayout: 'star',
      // 新增：存储原始节点/边样式（用于重置）
      originalGraphData: {
        nodes: [],
        links: []
      },
      // 新增：存储所有请求统计图表实例 + count图表实例
      requestChartInstances: {},
      countChartInstances: {},

      // 新增：备份列表相关变量
      backupListDialogVisible: false,
      backupList: [],
      backupListLoading: false,
      currentProjectForBackup: null,

      // ❷ 保留正确的布尔值定义
      backupDialogVisible: false,
      backupLoading: false,
      backupForm: {
        sourceProjectId: '',
        sourceProjectName: '',
        backupProjectName: ''
      },
      backupRules: {
        backupProjectName: [
          { max: 100, message: 'Name cannot exceed 100 characters', trigger: 'blur' }
        ]
      },
      backupFormRef: null,

      // 新增：项目对比相关数据
      compareDialogVisible: false,
      compareForm: {
        baselineProjectId: '',
        comparisonProjectId: ''
      },
      compareFormValid: false,
      compareLoading: false,
      compareResult: null,
      activeCompareTab: 'onlyInBaseline',
      activeDiffItems: [],
      summaryCollapse: ['1'],
      compareFromBackupMode: false, // 是否从备份弹窗打开对比
      compareSourceProject: null,   // 对比的源项目
      compareBackupList: [],        // 对比的备份列表
    }
  },
  created() {
    this.fetchDataByPage()
  },
  watch: {
    graphDialogVisible(val) {
      if (!val) {
        this.destroyGraphChart();
        this.graphData = { nodes: [], links: [], categories: [] };
        this.graphStats = null;
      }
    },
    // 监听折叠框激活状态
    activeNames: {
      handler(val) {
        // 延迟500ms初始化，确保DOM完全展开
        setTimeout(() => {
          this.initRequestCharts();
          this.initCountCharts(); // 新增：初始化count图表
        }, 500);
      },
      deep: true
    },
    // 监听项目列表变化，重新渲染图表
    projectsList: {
      handler() {
        this.$nextTick(() => {
          this.initRequestCharts();
          this.initCountCharts(); // 新增：初始化count图表
        });
      },
      deep: true
    }
  },
  computed: {
    compareSourceOptions() {
      if (this.compareFromBackupMode && this.compareSourceProject) {
        // 备份模式：源项目 + 备份列表
        const sourceOption = {
          id: this.compareSourceProject.id,
          name: `${this.compareSourceProject.name} (Original)`,
          isSource: true
        };
        // 转换备份列表格式
        const backupOptions = this.compareBackupList.map(backup => ({
          id: backup.id,
          name: `${backup.name} (Backup)`,
          isBackup: true
        }));
        return [sourceOption, ...backupOptions];
      } else {
        // 普通模式：显示所有项目
        return this.projectsList;
      }
    },
    // 计算属性：判断是否有上传权限
    hasUploadPermission() {
      if (!this.userInfo || !this.userInfo.role) {
        return false
      }
      const allowedRoles = [1, 18, 19]
      if (typeof this.userInfo.role == 'number') {
        return allowedRoles.includes(this.userInfo.role)
      }
      if (Array.isArray(this.userInfo.role)) {
        return this.userInfo.role.some(roleId => allowedRoles.includes(roleId))
      }
      return false
    }
  },
  methods: {
    // 格式化相似度显示
    formatSimilarity(percentage) {
      return ''; // 隐藏进度条默认文字
    },

    // 获取Tag对应的样式类型
    getTagType(tag) {
      const tagMap = {
        'ACARSReport': 'danger',
        'BusRecord': 'success',
        'Parameter': 'success',
        'Port': 'success',
        'DerivedParameter': 'primary',
        'Rule': 'warning',
        'Task': 'info'
      };
      // 处理大小写问题，统一转为大写匹配
      const upperTag = tag.toUpperCase();
      // 查找精确匹配
      for (const key in tagMap) {
        if (upperTag === key.toUpperCase()) {
          return tagMap[key];
        }
      }
      // 默认样式
      return 'info';
    },


    // 新增：与单个备份对比
    openCompareWithSingleBackup(backupItem) {
      this.compareFromBackupMode = true;
      this.compareSourceProject = {
        id: this.currentProjectForBackup.id,
        name: this.currentProjectForBackup.name
      };
      this.compareBackupList = [...this.backupList];

      // 预选择源项目和当前备份
      this.compareForm = {
        baselineProjectId: this.currentProjectForBackup.id,
        comparisonProjectId: backupItem.id
      };

      // 关闭备份列表弹窗
      this.backupListDialogVisible = false;
      // 打开对比弹窗并验证表单
      this.compareDialogVisible = true;
      this.validateCompareForm();
    },

    // 格式化Tag和Name
    formatTagAndName(list) {
      return list.map(item => {
        const [tag, ...nameParts] = item.split('::');
        return {
          tag: tag || 'Unknown',
          name: nameParts.join('::') || 'Unknown'
        };
      });
    },

    // 从unique_key中提取Tag
    getTagFromUniqueKey(uniqueKey) {
      const [tag] = uniqueKey.split('::');
      return tag || 'Unknown';
    },

    // 从unique_key中提取Name
    getNameFromUniqueKey(uniqueKey) {
      const [, ...nameParts] = uniqueKey.split('::');
      return nameParts.join('::') || 'Unknown';
    },

    // 获取差异类型对应的Tag样式
    getDiffTypeTagType(diffType) {
      const typeMap = {
        'Different Data Types': 'warning',
        'Different Data Values': 'danger',
        'Present Only in Baseline Project': 'info',
        'Present Only in Comparison Project': 'primary'
      };
      return typeMap[diffType] || 'info';
    },
    // 新增：项目对比相关方法
    // openCompareDialog() {
    //   this.compareDialogVisible = true;
    //   this.resetCompareForm();
    // },

    openCompareDialog() {
      // 1. 强制关闭备份模式
      this.compareFromBackupMode = false;
      // 2. 清空备份相关数据
      this.compareSourceProject = null;
      this.compareBackupList = [];
      // 3. 重置对比表单（包括清空选择、结果、验证状态）
      this.resetCompareForm();
      // 4. 最后打开对话框
      this.compareDialogVisible = true;
    },

    // 重写：重置对比表单（增加备份模式重置）
    resetCompareForm() {
      this.compareForm = {
        baselineProjectId: '',
        comparisonProjectId: ''
      };
      this.compareFormValid = false;
      this.compareResult = null;
      // 如果是备份模式，保留模式状态但清空选择
      if (!this.compareDialogVisible) {
        this.compareFromBackupMode = false;
        this.compareSourceProject = null;
        this.compareBackupList = [];
      }
    },

    // 重写：关闭对比弹窗（重置备份模式）
    closeCompareDialog() {
      this.compareDialogVisible = false;
      this.compareResult = null;
      this.compareFromBackupMode = false;
      this.compareSourceProject = null;
      this.compareBackupList = [];
      this.resetCompareForm();
    },

    // 获取相似度渐变背景
    getSimilarityGradient(score) {
      // 边界值处理：确保score在0-100范围内
      const clampedScore = Math.max(0, Math.min(100, score));

      if (clampedScore <= 12.5) {
        // 深红色系 (0-12.5%) - 极危险
        return 'linear-gradient(135deg, #ff4d4d, #d62828)';
      } else if (clampedScore <= 25) {
        // 玫红色系 (12.5-25%) - 高危险
        return 'linear-gradient(135deg, #ff6b81, #e74c3c)';
      } else if (clampedScore <= 37.5) {
        // 橙红色系 (25-37.5%) - 中危险
        return 'linear-gradient(135deg, #ff8c69, #f37055)';
      } else if (clampedScore <= 50) {
        // 橙黄色系 (37.5-50%) - 低危险/警告
        return 'linear-gradient(135deg, #ffd166, #f9c74f)';
      } else if (clampedScore <= 62.5) {
        // 青柠色系 (50-62.5%) - 中性/一般
        return 'linear-gradient(135deg, #a8e6cf, #88d9a0)';
      } else if (clampedScore <= 75) {
        // 青绿色系 (62.5-75%) - 良好
        return 'linear-gradient(135deg, #06d6a0, #2ec4b6)';
      } else if (clampedScore <= 87.5) {
        // 翠绿色系 (75-87.5%) - 优秀
        return 'linear-gradient(135deg, #10b981, #38b000)';
      } else if (clampedScore === 100) {
        // 100分专属：彩虹流光渐变（静态基础版）
        return 'linear-gradient(135deg,  #e74c3c,  #ff8c69, #DEB887, #98FB98, #87CEEB, #9370DB)';
      } else {
        // 深绿色系 (87.5-99.9%) - 极佳
        return 'linear-gradient(135deg, #059669, #007200)';
      }
    },

    // 获取相似度文字颜色
    getSimilarityTextColor(score) {
      return score > 50 ? 'white' : 'white'; // 统一白色文字，保证可读性
    },

    // 获取相似度描述
    getSimilarityDescription(score) {
      if (score >= 90) return 'Excellent Match';
      if (score >= 80) return 'Very Good Match';
      if (score >= 70) return 'Good Match';
      if (score >= 60) return 'Moderate Match';
      if (score >= 50) return 'Fair Match';
      if (score >= 40) return 'Poor Match';
      if (score >= 30) return 'Very Poor Match';
      return 'No Match';
    },

    // 重写：验证对比表单（兼容备份模式）
    validateCompareForm() {
      // 验证是否选择了不同的两个项目
      this.compareFormValid = !!this.compareForm.baselineProjectId &&
        !!this.compareForm.comparisonProjectId &&
        this.compareForm.baselineProjectId !== this.compareForm.comparisonProjectId;
    },

    async handleCompareProjects() {
      try {
        this.compareLoading = true;
        // 调用对比接口
        const response = await compareProject({
          project_id1: this.compareForm.baselineProjectId,
          project_id2: this.compareForm.comparisonProjectId
        });

        console.log("response com is", response)

        if (response.code == 2000) {
          this.compareResult = response.data;
          this.activeCompareTab = 'contentDifferences'; // 默认显示内容差异标签页
          this.$message.success('Project comparison completed successfully');
        } else {
          this.$message.error(response.msg || 'Comparison failed');
        }
      } catch (error) {
        console.error('Compare projects error:', error);
        this.$message.error('Failed to compare projects: ' + (error.message || 'Unknown error'));
      } finally {
        this.compareLoading = false;
      }
    },


    exportCompareResult() {
      // 导出对比结果为JSON文件
      try {
        const blob = new Blob([JSON.stringify(this.compareResult, null, 2)], {
          type: 'application/json'
        });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        const baselineName = this.projectsList.find(p => p.id === this.compareForm.baselineProjectId)?.name || 'baseline';
        const comparisonName = this.projectsList.find(p => p.id === this.compareForm.comparisonProjectId)?.name || 'comparison';
        a.download = `project_comparison_${baselineName}_vs_${comparisonName}_${new Date().getTime()}.json`;
        a.click();
        URL.revokeObjectURL(url);
        this.$message.success('Comparison results exported successfully');
      } catch (error) {
        console.error('Export compare result error:', error);
        this.$message.error('Failed to export comparison results');
      }
    },
    // 新增：初始化count数据ECharts图表
    initCountCharts() {
      // 先销毁已有实例
      Object.values(this.countChartInstances).forEach(instance => {
        if (instance) {
          instance.dispose();
        }
      });
      this.countChartInstances = {};

      // 为每个项目初始化count柱状图
      this.projectsList.forEach(project => {
        // 获取count数据
        const countData = project.count || {};
        const taskTypeData = countData.task_type_counts || {};

        // 组装图表数据
        const chartData = [
          { name: 'Parameters', value: countData.parameter_count || 0, color: '#2A3856' },
          { name: 'Derived Params', value: countData.derived_parameter_count || 0, color: '#683E42' },
          { name: 'Tasks', value: countData.task_count || 0, color: '#5A6D46' },
          { name: 'Rules', value: countData.rule_count || 0, color: '#705A38' },
          { name: 'ACARS', value: countData.acars_count || 0, color: '#465369' },
          { name: 'Param Record Tasks', value: taskTypeData.parameter_recording_task || 0, color: '#2A385688' },
          { name: 'HMU Event Tasks', value: taskTypeData.hmu_event_task || 0, color: '#5A6D4688' }
        ];

        // 获取DOM容器
        const chartRef = this.$refs.countChartRef
          ? (Array.isArray(this.$refs.countChartRef)
            ? this.$refs.countChartRef.find(ref => ref.dataset.projectId === project.id.toString())
            : (this.$refs.countChartRef.dataset.projectId === project.id.toString() ? this.$refs.countChartRef : null))
          : null;

        if (!chartRef) return;

        // 强制刷新容器尺寸
        chartRef.style.display = 'none';
        chartRef.offsetHeight;
        chartRef.style.display = 'block';

        // 创建ECharts实例
        const chartInstance = echarts.init(chartRef);
        this.countChartInstances[project.id] = chartInstance;

        // 图表配置
        const option = {
          tooltip: {
            trigger: 'item',
            formatter: '{b}: <strong>{c}</strong>',
            backgroundColor: 'rgba(255, 255, 255, 0.9)',
            borderColor: '#e6e6e6',
            borderWidth: 1,
            textStyle: { color: '#333' }
          },
          grid: {
            left: '3%',
            right: '4%',
            bottom: '10%',
            top: '15%',
            containLabel: true
          },
          xAxis: {
            type: 'category',
            data: chartData.map(item => item.name),
            axisLabel: {
              rotate: 30,
              fontSize: 11
            },
            axisLine: { lineStyle: { color: '#e6e6e6' } }
          },
          yAxis: {
            type: 'value',
            min: 0,
            axisLine: { show: false },
            splitLine: { lineStyle: { color: '#f5f5f5' } }
          },
          series: [
            {
              name: 'Count',
              type: 'bar',
              data: chartData.map(item => ({
                value: item.value,
                itemStyle: { color: item.color }
              })),
              barWidth: '60%',
              itemStyle: { borderRadius: [4, 4, 0, 0] }
            }
          ],
          noDataLoadingOption: {
            text: 'No count data available',
            textStyle: { color: '#999', fontSize: 14 },
            effect: 'bubble',
            effectOption: { effect: { n: 0 } }
          }
        };

        // 设置空数据提示
        if (chartData.every(item => item.value === 0)) {
          chartInstance.showLoading('noData');
        } else {
          chartInstance.hideLoading();
        }

        chartInstance.setOption(option);

        // 强制调整图表尺寸
        setTimeout(() => {
          chartInstance.resize({
            width: chartRef.offsetWidth,
            height: chartRef.offsetHeight
          });
        }, 100);

        // 监听窗口大小变化，自适应图表
        window.addEventListener('resize', () => {
          chartInstance.resize();
        });
      });
    },

    initRequestCharts() {
      // 先销毁已有实例
      Object.values(this.requestChartInstances).forEach(instance => {
        if (instance) {
          instance.dispose();
        }
      });
      this.requestChartInstances = {};

      // 为每个项目初始化折线图
      this.projectsList.forEach(project => {
        const chartRef = this.$refs.requestChartRef
          ? (Array.isArray(this.$refs.requestChartRef)
            ? this.$refs.requestChartRef.find(ref => ref.dataset.projectId === project.id.toString())
            : (this.$refs.requestChartRef.dataset.projectId === project.id.toString() ? this.$refs.requestChartRef : null))
          : null;

        if (!chartRef) return;

        // 关键：先强制刷新容器尺寸
        chartRef.style.display = 'none';
        chartRef.offsetHeight; // 触发重绘
        chartRef.style.display = 'block';

        // 创建ECharts实例
        const chartInstance = echarts.init(chartRef);
        this.requestChartInstances[project.id] = chartInstance;

        // 准备图表数据
        const statsData = project.request_stats || [];
        const xAxisData = statsData.map(item => item.date);
        const seriesData = statsData.map(item => item.count);

        const option = {
          // 保留原有：图表背景透明
          backgroundColor: 'transparent',
          tooltip: {
            trigger: 'axis',
            formatter: function (params) {
              return `${params[0].name}<br/>Request Count: ${params[0].value}`;
            },
            backgroundColor: 'rgba(255, 255, 255, 0.9)',
            borderColor: '#e6e6e6',
            borderWidth: 1,
            textStyle: { color: '#333' }
          },
          grid: {
            left: '3%',
            right: '4%',
            bottom: '10%',
            top: '15%',
            backgroundColor: 'transparent',
            containLabel: true
          },
          xAxis: {
            type: 'category',
            data: xAxisData,
            axisLine: {
              lineStyle: { color: '#e6e6e6' }
            },
            // 新增：X 轴标签样式（统一颜色）
            axisLabel: {
              color: '#6C7482' // 你可以替换为任意想要的颜色，比如 #4B5FC1
            }
          },
          yAxis: {
            type: 'value',
            min: 0,
            splitNumber: 4,
            axisLine: { show: false },
            splitLine: {
              lineStyle: { color: '#e6e6e6' }
            },
            // 新增：Y 轴标签样式（和 X 轴设置相同颜色）
            axisLabel: {
              color: '#6C7482' // 与 X 轴 axisLabel.color 保持一致
            }
          },
          series: [
            {
              name: 'Request Count',
              type: 'line',
              data: seriesData,
              smooth: true,
              symbol: 'circle',
              symbolSize: 6,
              lineStyle: {
                width: 2,
                color: '#4B5FC1'
              },
              itemStyle: {
                color: '#4B5FC1',
                borderColor: '#fff',
                borderWidth: 1
              },
              areaStyle: {
                color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                  { offset: 0, color: 'rgba(75, 95, 193, 0.3)' },
                  { offset: 1, color: 'rgba(75, 95, 193, 0.05)' }
                ])
              }
            }
          ],
          noDataLoadingOption: {
            text: 'No request data available',
            textStyle: { color: '#999', fontSize: 14 },
            effect: 'bubble',
            effectOption: { effect: { n: 0 } }
          }
        };

        // 设置空数据提示
        if (xAxisData.length === 0) {
          chartInstance.showLoading('noData');
        } else {
          chartInstance.hideLoading();
        }

        chartInstance.setOption(option);

        // 关键：强制调整图表尺寸
        setTimeout(() => {
          chartInstance.resize({
            width: chartRef.offsetWidth,
            height: chartRef.offsetHeight
          });
        }, 100);

        // 监听窗口大小变化，自适应图表
        window.addEventListener('resize', () => {
          chartInstance.resize();
        });
      });
    },

    // 2. 修改 openGraphDialog 方法（新增存储原始数据）
    openGraphDialog(project) {
      this.currentGraphProjectId = project.id;
      this.currentGraphProjectName = project.name;
      this.graphDialogVisible = true;
      this.loadingGraph = true;

      // 获取关系图数据
      getProjectGraphData({
        project_id: project.id
      }).then(response => {
        this.graphData = response.data;
        this.graphStats = response.data.stats;
        // 存储原始数据（用于重置样式）
        this.originalGraphData = {
          nodes: JSON.parse(JSON.stringify(response.data.nodes)),
          links: JSON.parse(JSON.stringify(response.data.links))
        };
        this.loadingGraph = false;
        // 延迟初始化，确保DOM已渲染
        this.$nextTick(() => {
          this.initGraphChart();
        });
      }).catch(error => {
        console.error('Error loading graph data:', error);
        this.loadingGraph = false;
        this.$message.error('Failed to load relationship graph data');
      });
    },

    // 3. 核心修改 initGraphChart 方法（应用新配色+添加悬浮高亮）
    initGraphChart() {
      // 1. 容器存在性校验，避免初始化失败
      if (!this.$refs.graphContainer) {
        console.warn('Graph container not found, cannot initialize chart');
        return;
      }

      // 2. 销毁已有实例，同时移除事件监听（避免内存泄漏）
      if (this.chartInstance) {
        window.removeEventListener('resize', this.handleGraphResize);
        this.chartInstance.dispose();
      }

      this.chartInstance = echarts.init(this.$refs.graphContainer);

      // 3. 提取唯一分类（保持不变，确保图例正确）
      const uniqueCategories = [...new Set(this.graphData.nodes.map(node => node.category))];

      // 4. 处理节点数据（增强样式适配）
      const processedNodes = this.graphData.nodes.map(node => {
        const typeConfig = this.themeColors[node.category] || this.themeColors.parameter;
        const variantColor = typeConfig.variants[Math.floor(Math.random() * typeConfig.variants.length)];

        return {
          ...node,
          itemStyle: {
            color: variantColor,
            borderColor: '#fff',
            borderWidth: node.isVirtual ? 2 : 1, // 虚拟节点边框加粗
            shadowBlur: 5, // 增加轻微阴影提升层次感
            shadowColor: 'rgba(0,0,0,0.2)'
          },
          symbolSize: node.symbolSize || typeConfig.symbol_size,
          label: {
            show: false,
          },
          originalStyle: {
            color: variantColor,
            symbolSize: node.symbolSize || typeConfig.symbol_size,
            labelFontSize: typeConfig.label_font_size,
            borderWidth: node.isVirtual ? 2 : 1
          }
        };
      });

      // 5. 处理边数据（增强动态样式）
      const processedLinks = this.graphData.links.map(link => ({
        ...link,
        lineStyle: {
          color: link.weight > 3 ? '#666' : 'source', // 重要关系用深色
          curveness: link.curveness || 0.2, // 支持自定义曲线度
          width: link.weight || 0.7, // 用权重控制线宽
          opacity: 0.8,
          type: link.dashed ? 'dashed' : 'solid' // 支持虚线样式
        },
        originalStyle: {
          color: link.weight > 3 ? '#666' : 'source',
          width: link.weight || 1.5,
          opacity: 0.8,
          curveness: link.curveness || 0.2,
          type: link.dashed ? 'dashed' : 'solid'
        }
      }));

      // 6. 图表核心配置（优化布局和交互）
      const option = {
        tooltip: {
          trigger: 'item',
          formatter: (params) => {
            const typeConfig = this.themeColors[params.data.category] || this.themeColors.parameter;
            return `<div style="font-weight: bold; margin-bottom: 5px; color: ${typeConfig.base}">${params.data.name}</div>
        <div>Type: ${params.data.category}</div>
        ${params.data.rel_count ? `<div>Relations: ${params.data.rel_count}</div>` : ''}
        ${params.data.isVirtual ? '<div>Type: Virtual Group</div>' : ''}
        ${params.data.description ? `<div>Desc: ${params.data.description}</div>` : ''}`; // 新增描述信息
          }
        },
        series: [
          {
            type: 'graph',
            layout: 'force',
            data: processedNodes,
            links: processedLinks,
            categories: uniqueCategories.map(cat => ({
              name: cat,
              itemStyle: {
                color: this.themeColors[cat]?.base || '#999'
              }
            })),
            roam: true, // 允许缩放和平移
            scaleLimit: {
              min: 0.3, // 允许更小的缩放（查看全局）
              max: 8 // 允许更大的放大（查看细节）
            },
            center: ['50%', '50%'], // 初始居中
            // 力导向布局优化（关键参数）
            force: {
              repulsion: this.graphData.nodes.length > 50 ? 1500 : 1000,
              edgeLength: this.graphData.nodes.length > 50 ? 160 : 100,
              gravity: 0.03,
              initLayout: 'circular',
              layoutAnimation: true
            },
            edgeSymbol: ['none', 'arrow'],
            edgeSymbolSize: [4, 10],
            edgeLabel: {
              show: false,
              fontSize: 10
            },
            // 初始缩放状态（根据节点数量动态调整）
            roamState: {
              zoom: this.graphData.nodes.length > 30 ? 0.5 : 1, // 节点多则初始缩放小一点
              x: 0,
              y: 0
            },
            // 鼠标悬停高亮相关节点和边
            emphasis: {
              focus: 'adjacency', // 高亮相邻节点和边
              lineStyle: {
                width: 5 // 高亮时边变粗
              }
            }
          }
        ]
      };

      this.chartInstance.setOption(option);

      // 7. 添加交互事件（保持原逻辑，建议增加防抖）
      this.addGraphHighlightEvents();

      // 8. 绑定窗口 resize 事件（确保只绑定一次）
      window.addEventListener('resize', this.handleGraphResize);
    },

    // 4. 新增：添加图表高亮事件的方法
    addGraphHighlightEvents() {
      const chart = this.chartInstance;

      // 鼠标悬浮节点事件
      chart.on('mouseover', 'series-node', (params) => {
        // 清除之前的定时器（避免多次触发）
        if (this.highlightTimer) {
          clearTimeout(this.highlightTimer);
        }

        // 延迟0.3秒执行高亮，实现丝滑效果
        this.highlightTimer = setTimeout(() => {
          const nodeId = params.data.id;
          const allNodes = chart.getOption().series[0].data;
          const allLinks = chart.getOption().series[0].links;

          // 找到当前节点的直接关联边和节点ID
          const relatedLinks = allLinks.filter(link =>
            link.source === nodeId || link.target === nodeId
          );
          const relatedNodeIds = new Set();
          relatedLinks.forEach(link => {
            relatedNodeIds.add(link.source);
            relatedNodeIds.add(link.target);
          });

          // 1. 更新节点样式：高亮当前节点+关联节点，淡化其他节点
          const updatedNodes = allNodes.map(node => {
            if (node.id === nodeId) {
              // 当前节点：放大+白色背景+阴影高亮
              return {
                ...node,
                itemStyle: {
                  ...node.itemStyle,
                  color: '#fff',
                  borderColor: node.originalStyle.color,
                  borderWidth: 3,
                  shadowBlur: 15,
                  shadowColor: node.originalStyle.color
                },
                symbolSize: node.originalStyle.symbolSize * 1.5,
                label: {
                  ...node.label,
                  fontSize: node.originalStyle.labelFontSize + 2,
                  fontWeight: 'bold'
                }
              };
            } else if (relatedNodeIds.has(node.id)) {
              // 关联节点：轻微放大+阴影
              return {
                ...node,
                itemStyle: {
                  ...node.itemStyle,
                  shadowBlur: 10,
                  shadowColor: node.originalStyle.color
                },
                symbolSize: node.originalStyle.symbolSize * 1.2
              };
            } else {
              // 非关联节点：淡化
              return {
                ...node,
                itemStyle: {
                  ...node.itemStyle,
                  opacity: 0.2
                },
                label: {
                  ...node.label,
                  opacity: 0.2
                }
              };
            }
          }); // 修正：对齐map回调的闭合括号+大括号

          // 2. 更新边样式：高亮关联边，淡化其他边
          const updatedLinks = allLinks.map(link => {
            if (relatedLinks.includes(link)) {
              // 关联边：加粗+不透明
              return {
                ...link,
                lineStyle: {
                  ...link.lineStyle,
                  width: 3,
                  opacity: 1
                }
              };
            } else {
              // 非关联边：淡化
              return {
                ...link,
                lineStyle: {
                  ...link.lineStyle,
                  opacity: 0.1
                }
              };
            }
          }); // 对齐map回调的闭合括号+大括号

          // 应用更新后的样式
          chart.setOption({
            series: [{
              data: updatedNodes,
              links: updatedLinks
            }]
          });
        }, 300); // 0.3秒延时
      }); // 对齐chart.on回调的闭合括号+大括号

      // 鼠标离开节点事件：重置样式
      chart.on('mouseout', 'series-node', () => {
        // 清除定时器
        if (this.highlightTimer) {
          clearTimeout(this.highlightTimer);
          this.highlightTimer = null;
        }

        // 重置所有节点和边的样式
        this.resetGraphStyles();
      }); // 对齐chart.on回调的闭合括号+大括号
    }, // 对齐函数本身的闭合大括号

    // 5. 新增：重置图表样式方法
    resetGraphStyles() {
      if (!this.chartInstance) return;

      // 重新初始化图表（使用原始数据）
      this.initGraphChart();
    },

    // 6. 保留原有其他方法（handleGraphResize/resetGraph/resizeGraphChart/destroyGraphChart）
    handleGraphResize() {
      if (this.chartInstance) {
        this.chartInstance.resize();
      }
    },

    resetGraph() {
      if (this.chartInstance) {
        // 先重置样式
        this.resetGraphStyles();
        // 再重置布局
        this.chartInstance.setOption({
          series: [{
            force: {
              initLayout: 'force'
            },
            // 重置时也保持放大状态
            roamState: {
              zoom: 2, // 重置后仍放大2倍
              x: 0,
              y: 0
            }
          }],
          // 同步重置dataZoom
          dataZoom: [{
            start: 0,
            end: 50
          }]
        });
      }
    },

    resizeGraphChart() {
      if (this.chartInstance) {
        this.chartInstance.resize();
      }
    },

    destroyGraphChart() {
      // 清除定时器
      if (this.highlightTimer) {
        clearTimeout(this.highlightTimer);
        this.highlightTimer = null;
      }

      if (this.chartInstance) {
        this.chartInstance.dispose();
        this.chartInstance = null;
        window.removeEventListener('resize', this.handleGraphResize);
      }
    },

    // -------------------------- 新增：ACARS选择相关方法 --------------------------
    async openAcarsSelectDialog(project) {
      this.currentProjectForAcars = project
      this.acarsDialogVisible = true
      this.selectedAcarsIds = []
      this.acarsLoading = true

      try {
        const res = await getAcars({ project_id: project.id })
        this.acarsList = res.data || []
      } catch (error) {
        console.error('获取ACARS列表失败:', error)
        this.$message.error('Failed to load ACARS list: ' + (error.message || 'Unknown error'))
        this.acarsList = []
      } finally {
        this.acarsLoading = false
      }
    },

    async confirmRetainAcars() {
      if (!this.currentProjectForAcars || this.selectedAcarsIds.length === 0) {
        return
      }

      try {
        await this.$confirm(
          `Are you sure to retain the selected ${this.selectedAcarsIds.length} ACARS and delete other related data? This operation cannot be undone!`,
          'Warning',
          {
            confirmButtonText: 'Confirm',
            cancelButtonText: 'Cancel',
            type: 'warning'
          }
        )

        this.statusDialogVisible = true
        this.statusTitle = 'Retaining Selected ACARS'
        this.statusProgress = 0
        this.statusMessage = 'Starting to retain ACARS data...'
        this.status = 'processing'

        const res = await retainSelectedAcars({
          project_id: this.currentProjectForAcars.id,
          selected_acars_ids: this.selectedAcarsIds
        })

        if (res.data.status === 'success') {
          this.status = 'completed'
          this.statusProgress = 100
          this.statusMessage = `Retain success! Deleted ${res.data.deleted.acars_count} ACARS, retained ${res.data.retained.acars_count} ACARS`
          this.$message.success('ACARS retain operation completed successfully!')
          this.fetchDataByPage()
        } else {
          throw new Error(res.data.msg || 'Retain failed')
        }
      } catch (error) {
        console.error('保留ACARS失败:', error)
        this.status = 'failed'
        this.statusMessage = 'Retain failed: ' + (error.message || 'Unknown error')
        this.$message.error(this.statusMessage)
      } finally {
        this.acarsDialogVisible = false
      }
    },

    // -------------------------- 新增：备份列表相关方法 --------------------------
    async openBackupListDialog(project) {
      if (!project) return
      this.currentProjectForBackup = project
      this.backupListDialogVisible = true
      this.backupListLoading = true
      this.backupList = []

      try {
        const res = await getBackupProject({ source_project_id: project.id })
        this.backupList = res.data || []
        this.backupList.sort((a, b) => new Date(b.created) - new Date(a.created))
      } catch (error) {
        console.error(`查询项目${project.id}的备份列表失败:`, error)
        this.$message.error('Failed to load backup list: ' + (error.message || 'Unknown error'))
        this.backupList = []
      } finally {
        this.backupListLoading = false
      }
    },

    async handleSpecifiedRollback(sourceProject, backupProject) {
      if (!sourceProject || !backupProject) return

      await this.$confirm(
        `Are you sure to rollback project [${sourceProject.name}] to backup version [${backupProject.name}]?\nThis operation cannot be undone!`,
        'Warning: Confirm Rollback',
        {
          confirmButtonText: 'Confirm Rollback',
          cancelButtonText: 'Cancel',
          type: 'warning',
          dangerouslyUseHTMLString: false
        }
      )

      try {
        const res = await rollbackToBackup({
          source_project_id: sourceProject.id,
          backup_project_id: backupProject.id
        })

        this.statusDialogVisible = true
        this.statusTitle = `Rolling back to Backup [${backupProject.name}] (About 1 min)`
        this.statusProgress = 0
        this.statusMessage = 'Preparing to rollback...'
        this.status = 'processing'

        this.startStatusPolling(res.data.task_id, () => {
          this.$message.success(`Project rolled back to backup [${backupProject.name}] successfully!`)
          this.fetchDataByPage()
          this.openBackupListDialog(sourceProject)
        })

        this.backupListDialogVisible = false
      } catch (err) {
        console.error('Specified backup rollback failed:', err)
        this.$message.error('Rollback failed: ' + (err.message || 'Unknown error'))
      }
    },

    async handleDeleteBackup(backupProject) {
      if (!backupProject) return

      await this.$confirm(
        `Are you sure to delete backup [${backupProject.name}]?\nThis operation cannot be undone!`,
        'Warning: Confirm Delete Backup',
        {
          confirmButtonText: 'Confirm Delete',
          cancelButtonText: 'Cancel',
          type: 'danger'
        }
      )

      try {
        await deleteBackupProject({ id: backupProject.id, project_id: backupProject.id })
        this.$message.success(`Backup [${backupProject.name}] deleted successfully!`)
        this.openBackupListDialog(this.currentProjectForBackup)
      } catch (error) {
        console.error(`Delete backup ${backupProject.id} failed:`, error)
        this.$message.error('Delete backup failed: ' + (error.message || 'Unknown error'))
      }
    },

    // -------------------------- 原有方法 --------------------------
    async checkAllProjectBackupStatus() {
      for (const project of this.projectsList) {
        await this.checkProjectBackupStatus(project.id);
      }
    },

    async checkProjectBackupStatus(projectId) {
      try {
        this.$set(this.backupLoading, projectId, true);
        const res = await getBackupProject({ source_project_id: projectId });
        const hasBackup = res && (Array.isArray(res) ? res.length > 0 : true);
        this.$set(this.backupStatus, projectId, hasBackup);
      } catch (error) {
        console.error(`查询项目${projectId}备份状态失败:`, error);
        this.$set(this.backupStatus, projectId, false);
      } finally {
        this.$set(this.backupLoading, projectId, false);
      }
    },

    downloadInvalidJson(type, projectId) {
      handleDownloadInvalidJson({
        query: {
          type: type,
          project_id: projectId,
        },
        showLoading: this.$loading,
        showMessage: this.$message
      });
    },

    async jumpToParameterPage(type, currentProjectId) {
      this.closeStatusDialog();
      this.$store.dispatch('user/setProject', currentProjectId);
      localStorage.setItem('project_id', currentProjectId);
      if (type === 'bus') {
        this.$router.push({
          path: '/parametersbus/index',
        });
      } else if (type === 'derived') {
        this.$router.push({
          path: '/parametersbus/derivedparameters'
        });
      }
    },

    handleNewProjectFileChange(file, fileList) {
      this.newProjectFile = file.raw;
    },

    clearNewProjectFile() {
      this.newProjectFile = null;
      if (this.$refs.newProjectUploader) {
        this.$refs.newProjectUploader.clearFiles();
      }
    },

    closeStatusDialog() {
      this.statusDialogVisible = false;
      if (this.statusInterval) {
        clearInterval(this.statusInterval);
        this.statusInterval = null;
      }
    },

    startJSONPolling(taskId, successCallback) {
      if (this.statusInterval) {
        clearInterval(this.statusInterval);
      }
      this.statusTaskId = taskId;

      this.statusInterval = setInterval(async () => {
        try {
          const res = await checkTaskStatus({ task_id: taskId });
          const {
            progress,
            message,
            status,
            project_id,
            validation_summary
          } = res.data;

          this.statusProgress = progress;
          this.statusMessage = message;
          this.currentProjectId = project_id
          this.status = status;
          this.validationSummary = validation_summary || {
            total_invalid_count: 0,
            bus_invalid_count: 0,
            derived_invalid_count: 0
          };

          if (status == 'SUCCESS' || status == 'FAILURE') {
            clearInterval(this.statusInterval);
            this.statusInterval = null;
            if (status == 'SUCCESS' && successCallback) {
              successCallback(project_id);
            }
          }
        } catch (err) {
          console.error('查询进度失败', err);
          clearInterval(this.statusInterval);
          this.statusInterval = null;
          this.status = 'failed';
          this.statusMessage = '查询进度失败，请重试';
        }
      }, 1000);
    },

    startStatusPolling(taskId, successCallback) {
      if (this.statusInterval) {
        clearInterval(this.statusInterval);
      }
      this.statusTaskId = taskId;

      this.statusInterval = setInterval(async () => {
        try {
          const res = await getCloneProgress({ task_id: taskId });
          const { progress, message, status, new_project_id } = res.data;

          this.statusProgress = progress;
          this.statusMessage = message;
          this.status = status;

          if (status == 'completed' || status == 'failed') {
            clearInterval(this.statusInterval);
            this.statusInterval = null;
            if (status == 'completed' && successCallback) {
              successCallback(new_project_id);
            }
          }
        } catch (err) {
          console.error('查询进度失败', err);
          clearInterval(this.statusInterval);
          this.statusInterval = null;
          this.status = 'failed';
          this.statusMessage = '查询进度失败，请重试';
        }
      }, 1000);
    },
    // 原有handleBackup方法替换为打开自定义弹窗
    async handleBackup(project) {
      // 初始化备份表单
      this.backupForm = {
        sourceProjectId: project.id,
        sourceProjectName: project.name,
        backupProjectName: ''  // 初始为空，用户可自定义
      };
      this.backupDialogVisible = true;

      try {
        const res = await getBackupProject({ source_project_id: project.id })
        this.backupList = res.data || []
        this.backupList.sort((a, b) => new Date(b.created) - new Date(a.created))
      } catch (error) {
        console.error(`查询项目${project.id}的备份列表失败:`, error)
        this.$message.error('Failed to load backup list: ' + (error.message || 'Unknown error'))
        this.backupList = []
      } finally {
        this.backupListLoading = false
      }
    },
    // 关闭备份弹窗时重置表单
    handleBackupDialogClose() {
      this.$refs.backupFormRef?.resetFields();
      this.backupLoading = false;
    },
    // 确认备份（核心逻辑）
    async confirmBackup() {
      try {
        // ❶ 增加表单存在性校验（关键修复）
        const formRef = this.$refs.backupFormRef;
        if (!formRef) {
          this.$message.error('Backup form not found!');
          return;
        }
        // 表单验证
        await formRef.validate();
        this.backupLoading = true;

        // 调用备份接口，携带自定义名称
        const res = await backupProject({
          source_project_id: this.backupForm.sourceProjectId,
          backup_project_name: this.backupForm.backupProjectName || ''  // 兜底空字符串
        });

        // 原有状态轮询逻辑
        this.statusDialogVisible = true;
        this.statusTitle = 'Backing up Project (About 1 min)';
        this.statusProgress = 0;
        this.statusMessage = 'Preparing to backup...';
        this.status = 'processing';

        this.startStatusPolling(res.data.task_id, () => {
          this.$message.success('Project backed up successfully!');
          this.fetchDataByPage();
          this.backupDialogVisible = false;
        });
      } catch (err) {
        console.error('Backup failed', err);
        this.$message.error('Backup failed: ' + (err.message || 'Unknown error'));
      } finally {
        this.backupLoading = false;
      }
    },

    // 原有回滚方法兼容，指向打开备份列表对话框
    async handleRollback(project) {
      this.openBackupListDialog(project)
    },

    async handleDownload(scope) {
      this.$confirm(`Confirm to generate the XML file of ${scope.name}?`, 'Warning', {
        confirmButtonText: 'Confirm',
        cancelButtonText: 'Cancel',
        type: 'warning'
      }).then(async () => {
        this.statusDialogVisible = false;
        this.statusTitle = 'Generating XML';
        this.statusProgress = 0;
        this.statusMessage = 'Starting XML generation...';
        this.status = 'completed';

        handleDownloadModule({
          projectId: scope.id,
          module: 'all',
          showLoading: this.$loading,
          showMessage: this.$message
        });
      });
    },

    openTransformDialog(project) {
      this.currentProject = project;
      this.transformDialogVisible = true;
      this.selectedFile = null;
      if (this.$refs.transformUpload) {
        this.$refs.transformUpload.clearFiles();
      }
    },

    handleFileChange(file, fileList) {
      this.selectedFile = file.raw;
    },

    clearSelectedFile() {
      this.selectedFile = null;
      if (this.$refs.transformUpload) {
        this.$refs.transformUpload.clearFiles();
      }
    },

    async confirmTransform() {
      if (!this.selectedFile) {
        this.$message.warning('请先选择XML文件');
        return;
      }

      this.transformDialogVisible = false;
      this.statusTitle = '正在转换XML';
      this.statusProgress = 0;
      this.statusMessage = '开始XML转换...';
      this.status = 'processing';

      try {
        let formData = new FormData();
        formData.append('xml_file', this.selectedFile);
        formData.append('project_id', this.currentProject.id);

        handleTransformModule({
          formData: formData,
          showLoading: this.$loading,
          showMessage: this.$message
        });
      } catch (error) {
        console.error('XML转换失败:', error);
        this.status = 'failed';
        this.statusMessage = '转换过程中发生错误，请重试';
      } finally {
        if (this.status == 'processing') {
          this.status = 'failed';
          this.statusMessage = '转换超时或未知错误';
        }
      }
    },

    async handleClone(scope) {
      this.$confirm(`Are you sure to clone the project named ${scope.name}?`, 'Prompt', {
        confirmButtonText: 'Confirm',
        cancelButtonText: 'Cancel',
        type: 'warning'
      }).then(async () => {
        try {
          const date = new Date();
          const year = date.getFullYear();
          const month = String(date.getMonth() + 1).padStart(2, '0');
          const day = String(date.getDate()).padStart(2, '0');
          const dateStr = `${year}${month}${day}`;

          const userInfo = await this.$store.dispatch('user/getInfo');

          const res = await cloneProject({
            source_project_id: scope.id,
            source_project_name: scope.name,
            new_project_name: `${scope.name}_clone_${dateStr}`,
            role: userInfo.role,
            owner: userInfo.id,
          });

          this.statusDialogVisible = true;
          this.statusTitle = 'Cloning Project (About 1 min)';
          this.statusProgress = 0;
          this.statusMessage = 'Preparing to clone...';
          this.status = 'processing';

          this.startStatusPolling(res.data.task_id, () => {
            this.$message.success('Project cloned successfully!');
            this.fetchDataByPage();
          });
        } catch (err) {
          console.error('Clone failed', err);
          this.$message.error('Clone failed: ' + (err.message || 'Unknown error'));
        }
      });
    },

    async handleGenerate(scope) {
      this.$confirm(`Confirm to generate the JSON file of ${scope.name}?`, 'Warning', {
        confirmButtonText: 'Confirm',
        cancelButtonText: 'Cancel',
        type: 'warning'
      }).then(async () => {
        this.statusDialogVisible = true;
        this.statusTitle = 'Generating JSON (About 10 seconds)';
        this.statusProgress = 0;
        this.statusMessage = 'Starting JSON generation...';
        this.status = 'processing';

        try {
          const response = await generateJson({ project_id: scope.id });
          if (response.code == 2000 && response.data.task_id) {
            this.startJSONPolling(response.data.task_id, async () => {
              try {
                const responseJSON = await downloadJson({ task_id: this.statusTaskId });
                this.handleFileGenerate(responseJSON);
                this.$message.success('JSON downloaded successfully!');
              } catch (downloadError) {
                this.status = 'failed';
                this.statusMessage = 'Failed to download JSON';
              }
            });
          } else {
            throw new Error('Invalid response');
          }
        } catch (err) {
          console.error('JSON generation failed', err);
          this.status = 'failed';
          this.statusMessage = 'Failed to start JSON generation';
        }
      });
    },

    getPermissionStyle(permission) {
      switch (permission) {
        case 'read-only':
          return { 'background-color': '#f5f5f5', 'border': '1px solid #e0e0e0' };
        case 'write':
          return { 'background-color': '#f0f7ff', 'border': '1px solid #cce0ff' };
        case 'admin':
          return { 'background-color': '#f0fff4', 'border': '1px solid #ccffdd' };
        default:
          return {};
      }
    },

    async fetchDataByPage() {
      try {
        // 新增：请求开始，显示加载动画
        this.pageLoading = true;

        const userInfo = await this.$store.dispatch('user/getInfo');
        this.userInfo = await this.$store.dispatch('user/getInfo')
        const projects = await getRoleManagedProjects({
          page: this.currentPage,
          limit: this.pageSize,
          role_id: userInfo.role
        });
        this.projectsList = projects.data.map(item => ({
          ...item.project_detail,
          permission: item.permission,
          roles: item.roles ? item.roles.map(role => role.name) : []
        }));
        // 数据加载完成后初始化图表
        this.$nextTick(() => {
          this.initRequestCharts();
          this.initCountCharts();
        });
      } catch (error) {
        console.error("Failed to fetch data:", error);
        // 可选：错误提示
        this.$message.error("Failed to load project data, please try again later");
      } finally {
        // 新增：请求结束（成功/失败），隐藏加载动画
        this.pageLoading = false;
      }
    },

    async handleClick(row) {
      this.$store.dispatch('user/setProject', row.id);
      sessionStorage.setItem('project_id', row.id);
      // 修改跳转路径，把project_id作为URL的一部分
      this.$router.push(`/${row.id}/parametersbus/index`);
    },

    handleSizeChange(size) {
      this.pageSize = size;
      this.fetchDataByPage();
    },

    handleCurrentChange(page) {
      this.currentPage = page;
      this.fetchDataByPage();
    },

    async updateProject() {
      const res = await updateProject(this.dataForUpload);
      console.log('put:', res);
    },

    handleAddProject() {
      this.project = Object.assign({}, defaultProject);
      this.dialogType = 'new';
      this.dialogVisible = true;
      this.newProjectTab = 'byName';
      this.newProjectFile = null;
      this.$nextTick(() => {
        if (this.$refs.newProjectUploader) {
          this.$refs.newProjectUploader.clearFiles();
        }
      });
    },

    handleEdit(scope) {
      this.dialogType = 'edit';
      this.dialogVisible = true;
      this.checkStrictly = true;
      this.project = deepClone(scope.row);
    },

    gotoNewProject() {
      this.$router.push(`/project/detail/${this.newProjectId}`);
      this.statusDialogVisible = false;
    },

    async pollTaskStatus(taskId) {
      // 兼容预留
    },

    handleFileGenerate(response) {
      if (!response.data || !response.data.data || !response.data.data.file_content) {
        throw new Error('Invalid response format');
      }
      const fileData = response.data.data;
      const fileContent = fileData.file_content;
      const fileName = fileData.file_name || 'downloaded.json';
      const contentType = fileData.content_type || 'application/json';

      const byteCharacters = atob(fileContent);
      const byteNumbers = new Array(byteCharacters.length);
      for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
      }
      const byteArray = new Uint8Array(byteNumbers);
      const blob = new Blob([byteArray], { type: contentType });

      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', fileName);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    },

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
          if (scope.id == 1) {
            this.$message({
              type: 'error',
              message: 'DELETING THE BASE PROJECT IS STRICTLY PROHIBITED!!!'
            });
          } else {
            await deleteProject({ id: scope.id, project_id: scope.id });
            this.fetchDataByPage();
            this.$message({
              type: 'success',
              message: 'Delete successful!'
            });
          }
        }).catch(err => { console.error(err); });
      }).catch(err => { console.error(err); });
    },

    handleAbortCopy() {
      if (this.statusTaskId) {
        cancelClone({ task_id: this.statusTaskId }).then(() => {
          this.status = 'failed';
          this.statusMessage = 'Clone canceled';
          clearInterval(this.statusInterval);
          this.$message.warning('Clone canceled');
        }).catch(error => {
          console.error('Cancel failed:', error);
          this.$message.error('Failed to cancel');
        });
      }
    },

    handleEditName(projectId) {
      if (this.editingProjectIds.includes(projectId)) {
        this.editingProjectIds = this.editingProjectIds.filter(id => id !== projectId);
      } else {
        this.editingProjectIds.push(projectId);
      }
    },

    async handleNameBlur(projectId) {
      const projectToUpdate = this.projectsList.find(project => project.id == projectId);
      const userInfo = await this.$store.dispatch('user/getInfo');
      if (projectToUpdate) {
        try {
          await updateProject({ id: projectId, name: projectToUpdate.name, user: userInfo.id });
          this.fetchDataByPage();
          this.$message({
            type: 'success',
            message: 'Project name updated successfully!'
          });
        } catch (error) {
          console.error('Error updating project name:', error);
          this.$message.error('Error updating project name');
        }
      }
      this.editingProjectIds = this.editingProjectIds.filter(id => id !== projectId);
    },

    startXmlUploadPolling(taskId) {
      if (this.xmlUploadInterval) {
        clearInterval(this.xmlUploadInterval);
      }

      this.xmlUploadInterval = setInterval(async () => {
        try {
          const res = await getUploadProgress({ task_id: taskId });
          const { status, progress, message, project_id } = res.data;

          this.statusProgress = progress;
          this.statusMessage = message;

          if (status === 'RUNNING' || status === 'PENDING') {
            this.status = 'processing';
          } else if (status === 'SUCCESS') {
            this.status = 'completed';
            this.statusProgress = 100;
            this.statusMessage = 'XML file parsing and data import completed successfully!';
            clearInterval(this.xmlUploadInterval);
            this.fetchDataByPage();
            this.$message.success('Project created from XML successfully!');
          } else if (status === 'FAILURE') {
            this.status = 'failed';
            clearInterval(this.xmlUploadInterval);
            this.$message.error(`Processing failed: ${message}`);
          }

        } catch (err) {
          console.error('Failed to query XML upload progress', err);
          clearInterval(this.xmlUploadInterval);
          this.status = 'failed';
          this.statusMessage = 'Failed to query progress, please try again';
        }
      }, 1500);
    },

    async confirmProject() {
      const isEdit = this.dialogType === 'edit';
      if (isEdit) {
        await updateProject(this.project);
        this.fetchDataByPage();
        this.dialogVisible = false;
        this.$message.success('Project updated successfully');
      } else {
        if (this.newProjectTab === 'byName') {
          if (!this.project.name || this.project.name.trim() === '') {
            this.$message.warning('Please enter a project name.');
            return;
          }
          const userInfo = await this.$store.dispatch('user/getInfo');

          const res = await addProject({ name: this.project.name, role: userInfo.role, owner: userInfo.id, source: "[Name-based Initialization]" });

          if (res && res.data && res.data.clone_task_id) {
            this.statusDialogVisible = true;
            this.statusTitle = 'Creating Project (About 2 mins)';
            this.statusProgress = 0;
            this.statusMessage = 'Starting project creation...';
            this.status = 'processing';

            this.startStatusPolling(res.data.clone_task_id, () => {
              this.$message.success('Project created successfully!');
              this.fetchDataByPage();
              this.dialogVisible = false;
            });
          }
        } else if (this.newProjectTab === 'byXml') {
          if (!this.newProjectFile) {
            this.$message.warning('Please select an XML file first.');
            return;
          }

          this.dialogVisible = false;

          this.statusTitle = 'Creating Project from XML';
          this.statusProgress = 0;
          this.statusMessage = 'Uploading XML file...';
          this.status = 'processing';
          this.statusDialogVisible = true;

          try {
            let formData = new FormData();
            formData.append('xml_file', this.newProjectFile);

            const userInfo = await this.$store.dispatch('user/getInfo');
            const response = await directXmlUpload(formData, { owner: userInfo.id, role: userInfo.role });

            if (response.code == 2000 && response.data.task_id) {
              this.startXmlUploadPolling(response.data.task_id);
            } else {
              throw new Error(response.data.message || 'Failed to create project');
            }

          } catch (error) {
            console.error('Failed to create project from XML:', error);
            this.status = 'failed';
            this.statusMessage = 'Failed to upload XML file: ' + error.message;
          }
        }
      }
    }
  },
  // 销毁前清除所有定时器和ECharts实例，防止内存泄漏
  beforeDestroy() {
    // 清除定时器
    if (this.statusInterval) clearInterval(this.statusInterval);
    if (this.xmlUploadInterval) clearInterval(this.xmlUploadInterval);
    if (this.highlightTimer) clearTimeout(this.highlightTimer);
    // 销毁ECharts实例
    this.destroyGraphChart();
    Object.values(this.requestChartInstances).forEach(instance => instance?.dispose());
    Object.values(this.countChartInstances).forEach(instance => instance?.dispose());
    // 移除窗口监听
    window.removeEventListener('resize', this.handleGraphResize);
  }
}
</script>

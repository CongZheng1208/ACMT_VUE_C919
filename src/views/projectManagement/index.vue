<template>
  <div>
    <el-row style="margin: 1vh; padding: 1vh;">
      <el-button type="primary"
                 @click="handleAddProject">New Project</el-button>
    </el-row>
    <el-row class="fixed-height-row"
            style="margin: 1vh;">
      <el-collapse v-model="activeNames"
                   style="margin-bottom: 10px; padding: 1vh;">
        <el-collapse-item v-for="(project, index) in projectsList"
                          :key="project.id"
                          :name="project.id.toString()"
                          style="margin-bottom: 10px; border: 1px solid #dcdcdc; box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);">
          <template slot="title">
            <div style="display: flex; justify-content: space-between; align-items: center;">
              <span style="font-size: 18px; margin: 2vh; font-weight: bold; color: #666666;">
                <!-- 显示名称，如果正在编辑则显示输入框 -->
                <span v-if="!editingProjectIds.includes(project.id)">{{ project.name }}</span>
                <el-input v-if="editingProjectIds.includes(project.id)"
                          v-model="project.name"
                          placeholder="Edit Project Name"
                          @blur="handleNameBlur(project.id)" />
              </span>
              <div class="toolbar"
                   style="display: flex; gap: 1px;">
                <el-button type="primary"
                           size="small"
                           disabled
                           class="rounded-button"
                           @click="handleClone(project)"
                           @mouseover="showTextClone = true"
                           @mouseleave="showTextClone = false">
                  <i class="el-icon-copy-document"></i>
                  <span v-if="showTextClone"
                        class="tooltip-text">Clone</span>
                </el-button>
                <el-button type="primary"
                           size="small"
                           class="rounded-button"
                           @click="handleGenerate(project)"
                           @mouseover="showTextGenerate = true"
                           @mouseleave="showTextGenerate = false">
                  <i class="el-icon-download"></i>
                  <span v-if="showTextGenerate"
                        class="tooltip-text">Generate</span>
                </el-button>
                <el-button type="danger"
                           size="small"
                           class="rounded-button"
                           @click="handleDelete(project)"
                           @mouseover="showTextDelete = true"
                           @mouseleave="showTextDelete = false">
                  <i class="el-icon-delete"></i>
                  <span v-if="showTextDelete"
                        class="tooltip-text">Delete</span>
                </el-button>
                <!-- 添加修改按钮 -->
                <el-button type="info"
                           size="small"
                           class="rounded-button"
                           @click="handleEditName(project.id)">
                  <i class="el-icon-edit"></i>
                  <span class="tooltip-text">Edit Name</span>
                </el-button>
              </div>
            </div>
          </template>
          <div style="margin: 3vh; margin-left: 5vh;">
            <el-row>
              <el-col :span="8">
                <div class="highlighted-item"><strong>Aircraft Condition Monitoring Function</strong></div>
                <div class="highlighted-item"><strong>ACARS Reports</strong></div>
                <div class="highlighted-item"><strong>Parameters</strong></div>
                <div class="highlighted-item"><strong>Configuration</strong></div>
              </el-col>
              <el-col :span="14">
                <div><strong>Created:</strong> {{ project.created }}</div>
                <div><strong>Last Updated:</strong> {{ project.last_updated }}</div>
                <div><strong>Status:</strong> {{ project.status }}</div>
              </el-col>
              <el-col :span="2">
                <el-button type="success"
                           size="small"
                           @click="handleClick(project)">ENTER</el-button>
              </el-col>
            </el-row>
          </div>
        </el-collapse-item>
      </el-collapse>
    </el-row>
    <div v-if="progressVisible"
         class="progress-container">
      <el-progress :percentage="progressPercentage"
                   :color="getProgressColor()"></el-progress>
      <div class="progress-message">{{ progressMessage }}</div>
    </div>
    <el-dialog :visible.sync="dialogVisible"
               :title="dialogType === 'edit' ? 'Edit Project' : 'New Project'">
      <el-form :model="project"
               label-width="80px"
               label-position="left">
        <el-form-item label="Name">
          <el-input v-model="project.name"
                    placeholder="Project Name" />
        </el-form-item>
      </el-form>
      <div style="text-align:right;">
        <el-button type="danger"
                   @click="dialogVisible = false">Cancel</el-button>
        <el-button type="primary"
                   @click="confirmProject">Confirm</el-button>
      </div>
    </el-dialog>
    <el-dialog :visible.sync="progressDialogVisible"
               title="Parameters Copying"
               :modal="true"
               width="400px">
      <div style="text-align: center; padding: 20px 0;">
        <p>Copying parameters, please wait ...</p>
        <el-progress :percentage="copyProgress"
                     style="margin: 20px 0; height: 8px;"
                     stroke-width="6"></el-progress>
        <p>{{ copyProgress }}% Completed</p>
      </div>
      <div slot="footer"
           style="text-align: center;">
        <el-button @click="abortCopyProcess">Cancel</el-button>
      </div>
    </el-dialog>
    <!-- 项目编辑/新增弹窗 -->
    <el-dialog :visible.sync="dialogVisible"
               :title="dialogType == 'edit' ? 'Edit Project' : 'New Project'">
      <el-form :model="project"
               label-width="80px"
               label-position="left">
        <el-form-item label="Name">
          <el-input v-model="project.name"
                    placeholder="Project Name" />
        </el-form-item>
      </el-form>
      <div style="text-align:right;">
        <el-button type="danger"
                   @click="dialogVisible = false">Cancel</el-button>
        <el-button type="primary"
                   @click="confirmProject">Confirm</el-button>
      </div>
    </el-dialog>
  </div>
</template>
<script>
import { deepClone } from '@/utils'
import { getParameter, addParameter, updateParameter } from '@/api/parameterInfo'
import { getProjects, addProject, deleteProject, updateProject, generateJson, checkTaskStatus, downloadJson } from '@/api/project'

const defaultProject = {
  key: '',
  name: '',
  description: ''
}

export default {
  data() {
    return {
      progressDialogVisible: false,
      showTextClone: false,
      showTextGenerate: false,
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

      progress: 0,

      pageSize: 20,
      activeNames: ['1'],
      currentPage: 1,

      // 新增：用于存储正在编辑名称的项目id
      editingProjectIds: [],

      progressVisible: false,
      progressPercentage: 0,
      progressMessage: '',
      loading: false, // 全局加载状态
      copyProgress: 0, // 复制进度百分比
      abortCopy: false // 是否取消复制
    }
  },
  created() {
    this.fetchDataByPage()
  },
  methods: {

    async fetchDataByPage() {
      try {
        const userInfo = await this.$store.dispatch('user/getInfo');

        const projects = await getProjects({
          page: this.currentPage,
          limit: this.pageSize,
          user_id: userInfo.id
        });

        this.projectsList = projects.data;
      } catch (error) {
        console.error("Failed to fetch data:", error);
      }
    },
    async handleClick(row) {
      this.$store.dispatch('user/setProject', row.id);
      localStorage.setItem('project_id', row.id);

      this.$router.push(`/parametersbus/index`);
    },
    handleSizeChange(size) {
      this.pageSize = size
      this.fetchDataByPage()
    },
    handleCurrentChange(page) {
      this.currentPage = page
      this.fetchDataByPage()
    },
    async updateProject() {
      const res = await updateProject(this.dataForUpload)
      console.log('put:', res)
    },
    handleAddProject() {
      this.project = Object.assign({}, defaultProject)
      this.dialogType = 'new'
      this.dialogVisible = true
    },
    handleEdit(scope) {
      this.dialogType = 'edit'
      this.dialogVisible = true
      this.checkStrictly = true
      this.project = deepClone(scope.row)
    },
    async handleClone(scope) {
      this.$confirm('Confirm to clone the project?', 'Warning', {
        confirmButtonText: 'Confirm',
        cancelButtonText: 'Cancel',
        type: 'warning'
      }).then(async () => {
        console.log("scope.row!!!!", scope.row)
        await addProject(scope.row)
        this.projectsList.push(scope.row)
        this.fetchDataByPage()
        this.$message({
          type: 'success',
          message: 'Clone successd!'
        })
      }).catch(err => { console.error(err) })
    },

    async handleGenerate(scope) {
      this.$confirm('Confirm to generate the JSON file of this project?', 'Warning', {
        confirmButtonText: 'Confirm',
        cancelButtonText: 'Cancel',
        type: 'warning'
      }).then(async () => {
        try {

          // 显示进度条和初始状态
          this.progressVisible = true;
          this.progressPercentage = 0;
          this.progressMessage = 'Starting JSON generation...';

          // 启动JSON生成任务
          const response = await generateJson({
            project: scope.id
          });

          // 检查响应状态
          if (response.code == 2000 && response.data.task_id) {
            const taskId = response.data.task_id;
            console.log('Task started successfully:', taskId);
            // 继续处理任务状态轮询
            this.pollTaskStatus(taskId);
          } else {
            throw new Error('Invalid response format');
          }
        } catch (err) {
          console.error('API error:', err);
          this.progressVisible = false;
          this.$message.error("Failed to start JSON generation task");
        }
      }).catch(err => {
        console.error('User cancelled:', err);
      });
    },
    async pollTaskStatus(taskId) {
      const checkInterval = setInterval(async () => {
        try {
          const statusResponse = await checkTaskStatus({ task_id: taskId });
          const responseData = statusResponse.data;

          // 提取实际的任务数据
          const taskData = responseData || {};
          const success = responseData.success !== undefined ? responseData.success : true;

          if (!success) {
            throw new Error(responseData.msg || 'Failed to get task status');
          }

          // 更新进度条和状态消息
          this.progressPercentage = taskData.progress || 0;
          this.progressMessage = taskData.message || 'Processing...';

          // 在pollTaskStatus方法中，修改下载部分
          if (taskData.status == 'SUCCESS') {
            clearInterval(checkInterval);
            this.progressMessage = 'JSON generation completed!';

            try {
              const response = await downloadJson({ task_id: taskId });

              // 确保响应格式正确
              if (!response.data || !response.data.data || !response.data.data.file_content) {
                throw new Error('Invalid response format');
              }

              const fileData = response.data.data;
              const fileContent = fileData.file_content;
              const fileName = fileData.file_name || 'downloaded.json';
              const contentType = fileData.content_type || 'application/json';

              // 将Base64字符串转换为二进制数据
              const byteCharacters = atob(fileContent);
              const byteNumbers = new Array(byteCharacters.length);
              for (let i = 0; i < byteCharacters.length; i++) {
                byteNumbers[i] = byteCharacters.charCodeAt(i);
              }
              const byteArray = new Uint8Array(byteNumbers);
              const blob = new Blob([byteArray], { type: contentType });

              // 创建下载链接
              const url = window.URL.createObjectURL(blob);
              const link = document.createElement('a');
              link.href = url;
              link.setAttribute('download', fileName);
              document.body.appendChild(link);
              link.click();

              // 清理
              document.body.removeChild(link);
              window.URL.revokeObjectURL(url);

              this.$message.success('JSON file downloaded successfully!');
            } catch (downloadError) {
              console.error('Error downloading JSON:', downloadError);
              this.$message.error('Failed to download JSON file');
            }
          }
        } catch (statusErr) {
          clearInterval(checkInterval);
          console.error('Error checking task status:', statusErr);
          this.progressMessage = 'Error checking status';

          if (statusErr.response && statusErr.response.data) {
            this.$message.error(statusErr.response.data.msg || 'Failed to check task status');
          } else {
            this.$message.error('Failed to check generation status');
          }
        }
      }, 1000);
    },
    getProgressColor() {
      if (this.progressPercentage === 100) {
        return this.progressMessage.includes('Error') ? '#F56C6C' : '#67C23A';
      } else if (this.progressPercentage > 80) {
        return '#1890ff';
      } else {
        return '#409EFF';
      }
    },
    handleDelete(scope) {
      this.$confirm('Confirm to remove the project?', 'Warning', {
        confirmButtonText: 'Confirm',
        cancelButtonText: 'Cancel',
        type: 'warning'
      }).then(async () => {
        console.log()
        await deleteProject(scope.id)
        // this.projectsList.splice($index, 1)
        this.fetchDataByPage()
        this.$message({
          type: 'success',
          message: 'Delete successd!'
        })
      })
        .catch(err => { console.error(err) })
    },
    // async confirmProject() {
    //   const isEdit = this.dialogType === 'edit'
    //   if (isEdit) {
    //     await updateProject(this.project)
    //   } else {
    //     const userInfo = await this.$store.dispatch('user/getInfo');
    //     const res = await addProject({ name: this.project.name, user: userInfo.id })

    //     // 新增功能：获取project_id=1的参数并复制到新项目
    //     if (res && res.data.id) {
    //       const newProjectId = res.data.id; // 新项目ID

    //       try {
    //         // 获取project_id=1的所有参数
    //         const busRes = await getParameter({ project_id: 1 });
    //         const params = busRes.data

    //         if (params && params.length > 0) {
    //           // 逐个处理每个参数
    //           for (const param of params) {
    //             // 创建新参数对象，保留原始参数的所有属性，仅修改project_id
    //             const newParam = {
    //               ...param,
    //               project: newProjectId
    //             };

    //             // 移除可能存在的ID属性，确保创建新记录而非更新
    //             delete newParam.id;

    //             await addParameter(newParam);
    //           }

    //           this.$notify({
    //             title: 'Success',
    //             message: `已成功将${params.length}个参数复制到新项目`,
    //             type: 'success'
    //           });
    //         }
    //       } catch (error) {
    //         console.error('复制参数失败:', error);
    //         this.$notify({
    //           title: 'Error',
    //           message: '复制参数时出错',
    //           type: 'error'
    //         });
    //       }
    //     }
    //   }

    //   this.fetchDataByPage()
    //   const { name } = this.project
    //   this.dialogVisible = false
    //   this.$notify({
    //     title: 'Success',
    //     dangerouslyUseHTMLString: true,
    //     message: `
    //     <div>Project Name: ${name}</div>
    //   `,
    //     type: 'success'
    //   })
    // },
    async confirmProject() {
      const isEdit = this.dialogType === 'edit'
      if (isEdit) {
        await updateProject(this.project)
      } else {
        const userInfo = await this.$store.dispatch('user/getInfo');
        const res = await addProject({ name: this.project.name, user: userInfo.id })

        // 新增功能：获取project_id=1的参数并复制到新项目
        if (res && res.data.id) {
          const newProjectId = res.data.id;
          this.progressDialogVisible = true; // 显示进度弹窗
          this.copyProgress = 0;
          this.abortCopy = false;

          try {
            // 获取project_id=1的所有参数
            const busRes = await getParameter({ project_id: 1 });
            const params = busRes.data;

            if (params && params.length > 0) {
              const total = params.length;
              // 逐个处理每个参数
              for (const [index, param] of params.entries()) {
                // 检查是否需要取消
                if (this.abortCopy) {
                  this.$notify({
                    title: '已取消',
                    message: `已取消复制，共完成${index}/${total}个参数`,
                    type: 'warning'
                  });
                  break;
                }

                // 创建新参数对象
                const newParam = {
                  ...param,
                  project: newProjectId
                };
                delete newParam.id;

                await addParameter(newParam);

                // 更新进度
                this.copyProgress = Math.ceil(((index + 1) / total) * 100);
              }

              // 全部完成且未取消
              if (!this.abortCopy) {
                this.$notify({
                  title: 'Success',
                  message: `已成功将${params.length}个参数复制到新项目`,
                  type: 'success'
                });
              }
            }
          } catch (error) {
            console.error('复制参数失败:', error);
            this.$notify({
              title: 'Error',
              message: `复制参数时出错: ${error.message || '未知错误'}`,
              type: 'error'
            });
          } finally {
            // 无论成功失败，关闭进度弹窗
            this.progressDialogVisible = false;
            this.abortCopy = false;
          }
        }
      }

      this.fetchDataByPage()
      const { name } = this.project
      this.dialogVisible = false
      this.$notify({
        title: 'Success',
        dangerouslyUseHTMLString: true,
        message: `<div>Project Name: ${name}</div>`,
        type: 'success'
      })
    },
    // 取消复制流程
    abortCopyProcess() {
      this.abortCopy = true;
      this.progressDialogVisible = false;
    },
    // 新增：处理点击编辑名称按钮的逻辑
    handleEditName(projectId) {
      if (this.editingProjectIds.includes(projectId)) {
        // 如果已经在编辑，取消编辑
        this.editingProjectIds = this.editingProjectIds.filter(id => id !== projectId);
      } else {
        // 开始编辑
        this.editingProjectIds.push(projectId);
      }
    },
    // 新增：处理输入框失去焦点的逻辑
    async handleNameBlur(projectId) {
      const projectToUpdate = this.projectsList.find(project => project.id === projectId);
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
      // 失去焦点后，取消编辑状态
      this.editingProjectIds = this.editingProjectIds.filter(id => id !== projectId);
    }
  }
}
</script>
<style lang="scss" scoped>
.permission-tree {
  margin-bottom: 30px;
}

.pageTail {
  display: flex;
  position: fixed;
  background-color: white;
  bottom: 0;
  padding: 1vh;
  width: 100%;
  height: 7vh;
  z-index: 100;
  border-top: 1px solid #ddd;
  box-sizing: border-box;
}

.toolbar {
  margin-left: 2vh;
  margin-right: 1vh;
}

.highlighted-item {
  position: relative;
  padding-left: 20px;
}

.highlighted-item::before {
  content: "•";
  position: absolute;
  left: 0;
  color: #000;
  font-size: 18px;
  line-height: 1;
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

.tooltip-text {
  display: none;
  position: absolute;
  background: rgba(0, 0, 0, 0.7);
  color: white;
  border-radius: 4px;
  padding: 5px;
  font-size: 12px;
}

.rounded-button:hover.tooltip-text {
  display: block;
}

.fixed-height-row {
  height: 80vh;
  overflow-y: auto;
  padding: 1vh;
}

.el-progress {
  margin: 15px 0;
}
</style>

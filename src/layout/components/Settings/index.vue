<template>
  <!-- 加宽整体容器 -->
  <div class="drawer-container">
    <!-- AI聊天助手区域（仅保留这部分） -->
    <div class="ai-chat-section">
      <el-divider content-position="left"
                  class="ai-divider">
        <div class="ai-title-wrap">
          <i class="el-icon-chat-line-round ai-title-icon"></i>
          <span>AI 配置助手</span>
        </div>
      </el-divider>
      <!-- 项目信息 + 操作按钮：仅在非目标路由时显示 -->
      <div class="ai-header"
           v-if="!isTargetRoute">
        <div class="project-info-tip">
          <i class="el-icon-folder-opened project-icon"></i>
          <span>当前项目：</span>
          <el-tag size="small"
                  type="primary"
                  effect="light"
                  v-if="project_name"> {{ project_name }} </el-tag>
          <el-tag size="small"
                  type="warning"
                  effect="light"
                  v-else> 未获取到项目信息 </el-tag>
        </div>
        <el-button type="text"
                   icon="el-icon-refresh-left"
                   size="small"
                   @click="clearChatHistory"
                   :disabled="loading || chatHistory.length === 0"
                   class="clear-chat-btn"> 清空对话 </el-button>
      </div>
      <!-- 目标路由提示：在目标路由时显示 -->
      <div class="target-route-tip"
           v-if="isTargetRoute">
        <el-alert title="提示"
                  message="当前页面不支持项目相关操作，请切换到业务模块后使用AI配置助手"
                  type="info"
                  size="small"
                  show-icon />
      </div>
      <!-- 聊天内容区域（增大高度） -->
      <div class="chat-container"
           ref="chatContainer">
        <!-- 空状态：区分目标路由和非目标路由 -->
        <div class="empty-chat-state"
             v-if="chatHistory.length === 0 && !loading">
          <!-- 目标路由空状态 -->
          <div v-if="isTargetRoute"
               class="target-route-empty">
            <div class="empty-icon">
              <i class="el-icon-lock"></i>
            </div>
            <div class="empty-text">
              <p class="empty-title">功能暂不可用</p>
              <p class="empty-desc">当前页面为系统管理类页面，暂不支持AI配置操作</p>
            </div>
          </div>
          <!-- 非目标路由空状态 -->
          <div v-else>
            <div class="empty-icon">
              <i class="el-icon-message"></i>
            </div>
            <div class="empty-text">
              <p class="empty-title">智能配置助手</p>
              <p class="empty-desc">描述您的配置需求，我会帮您自动生成数据库配置和JSON/XML文件</p>
              <div class="empty-examples">
                <span class="example-tag"
                      @click="useExample(example)"
                      v-for="example in examples"
                      :key="example.id"> {{ example.text }} </span>
              </div>
            </div>
          </div>
        </div>
        <!-- 聊天记录 -->
        <div class="chat-messages"
             v-else>
          <div class="message-item"
               :class="{ 'user-message': msg.role === 'user', 'ai-message': msg.role === 'assistant' }"
               v-for="(msg, index) in chatHistory"
               :key="index">
            <!-- 头像 -->
            <div class="message-avatar">
              <img src="@/assets/user-avatar.png"
                   alt="用户"
                   class="avatar-img"
                   v-if="msg.role === 'user'">
              <img src="@/assets/ai-avatar.png"
                   alt="AI助手"
                   class="avatar-img"
                   v-else>
            </div>
            <!-- 消息内容 -->
            <div class="message-content">
              <div class="message-bubble">
                <template v-if="msg.role === 'user'"> {{ msg.content }} </template>
                <template v-else>
                  <!-- AI回复支持换行和代码高亮 -->
                  <div class="ai-content"
                       v-html="formatAiResponse(msg.content)"></div>
                  <div class="message-actions">
                    <el-button type="text"
                               size="mini"
                               icon="el-icon-copy-document"
                               @click="copyToClipboard(msg.content)"> 复制 </el-button>
                  </div>
                </template>
              </div>
              <!-- 消息时间 -->
              <div class="message-time"> {{ formatTime(msg.timestamp) }} </div>
            </div>
          </div>
          <!-- AI加载中 -->
          <div class="message-item ai-message loading-message"
               v-if="loading">
            <div class="message-avatar">
              <img src="@/assets/ai-avatar.png"
                   alt="AI助手"
                   class="avatar-img">
            </div>
            <div class="message-content">
              <div class="message-bubble">
                <div class="loading-dots">
                  <span class="dot"></span>
                  <span class="dot"></span>
                  <span class="dot"></span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <!-- 底部输入区域：仅在非目标路由且有有效projectId时可用 -->
      <div class="chat-input-area"
           v-if="!isTargetRoute">
        <el-input v-model="aiPrompt"
                  type="textarea"
                  :rows="2"
                  placeholder="请输入您的配置需求（支持回车提交）..."
                  class="chat-input"
                  :disabled="loading || !realProjectId"
                  @keyup.enter.native="handleEnterSubmit" />
        <div class="input-actions">
          <el-button type="primary"
                     icon="el-icon-send"
                     @click="submitAIPrompt"
                     :loading="loading"
                     :disabled="!realProjectId || !aiPrompt.trim()"
                     class="send-btn"> 发送 </el-button>
        </div>
      </div>
    </div>
  </div>
</template>
<script>
import axios from 'axios'
import { getProjects, promptToConfig } from '@/api/project'
import { ElMessage } from 'element-ui'

export default {
  data() {
    return {
      // AI聊天相关
      aiPrompt: '',
      loading: false,
      chatHistory: [], // 聊天记录 [{ role: 'user/assistant', content: '', timestamp: '' }]
      project_name: '',
      isTargetRoute: false, // 是否为目标路由（homePage/userManagement/profile/operationLog）
      // 示例提示词
      examples: [
        { id: 1, text: '创建名为CRU_Header_CFML_的Parameter Recording Task' },
        { id: 2, text: '生成当前Project的JSON和XML文件' },
        { id: 3, text: '检查并修改ACARS_Channel_Health_L的衍生参数的配置公式' }
      ]
    }
  },
  computed: {
    // 核心：处理后的projectId（目标路由时置空）
    realProjectId() {
      if (this.isTargetRoute) {
        return ''; // 目标路由下强制置空
      }
      return this.$store.getters.project_id || sessionStorage.getItem('project_id');
    }
  },
  watch: {
    // 监听路由变化，更新目标路由状态
    '$route.fullPath': {
      immediate: true,
      handler(newPath) {
        this.handleRouteChange(newPath);
      }
    },
    // 监听处理后的projectId变化（替代原currentProjectId监听）
    realProjectId: {
      immediate: true,
      handler(newId) {
        // 非目标路由且有projectId时才获取项目名称
        if (!this.isTargetRoute && newId) {
          this.fetchProjectName(newId);
        } else {
          this.project_name = ''; // 目标路由或无projectId时清空名称
        }
      }
    },
    // 聊天记录变化时滚动到底部
    chatHistory: {
      handler() {
        this.$nextTick(() => {
          const container = this.$refs.chatContainer;
          if (container) {
            container.scrollTop = container.scrollHeight;
          }
        });
      },
      deep: true
    }
  },
  methods: {
    // 路由判断逻辑（和参考代码完全一致）
    handleRouteChange(currentPath) {
      // 判断路由是否包含指定关键词
      this.isTargetRoute = currentPath.includes("homePage") ||
        currentPath.includes("userManagement") ||
        currentPath.includes("profile") ||
        currentPath.includes("operationLog");
    },

    // 获取项目名称
    async fetchProjectName(projectId) {
      try {
        const response = await getProjects({ id: projectId });
        this.project_name = response?.data?.length ? response.data[0].name : "未知项目";
      } catch (e) {
        this.project_name = "项目名称加载失败";
        console.error("获取项目名称失败:", e);
      }
    },

    // 使用示例提示词
    useExample(example) {
      this.aiPrompt = example.text;
    },

    // 格式化时间
    formatTime(timestamp) {
      const date = new Date(timestamp);
      return `${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}:${date.getSeconds().toString().padStart(2, '0')}`;
    },

    // 格式化AI回复（处理换行和空格）
    formatAiResponse(content) {
      // 替换换行符为<br>，保留空格
      return content.replace(/\n/g, '<br>').replace(/\s/g, '&nbsp;');
    },

    // 复制到剪贴板
    copyToClipboard(content) {
      try {
        navigator.clipboard.writeText(content);
        ElMessage.success('复制成功！');
      } catch (e) {
        ElMessage.error('复制失败，请手动复制');
        console.error('复制失败:', e);
      }
    },

    // 清空聊天记录
    clearChatHistory() {
      this.chatHistory = [];
      ElMessage.info('已清空对话记录');
    },

    // 回车提交（排除shift+回车）
    handleEnterSubmit(e) {
      if (!e.shiftKey) {
        e.preventDefault();
        this.submitAIPrompt();
      }
    },

    // 提交AI请求：目标路由下直接提示，不调用接口
    async submitAIPrompt() {
      const prompt = this.aiPrompt.trim();
      if (!prompt) return;

      // 目标路由下直接提示，不提交
      if (this.isTargetRoute) {
        ElMessage.warning('当前页面不支持提交配置需求，请切换到业务模块！');
        return;
      }

      if (!this.realProjectId) {
        ElMessage.warning('未获取到当前项目ID，请先选择项目！');
        return;
      }

      // 添加用户消息到聊天记录
      this.chatHistory.push({
        role: 'user',
        content: prompt,
        timestamp: new Date().getTime()
      });

      // 清空输入框
      this.aiPrompt = '';
      this.loading = true;

      try {
        // 调用后端API：传递处理后的realProjectId（目标路由时为空）
        const response = await promptToConfig({
          prompt: prompt,
          project_id: this.realProjectId // 目标路由时传空字符串
        });

        // 处理响应
        let aiResponse = '';
        if (response.data.code === 200) {
          const data = response.data.data;
          aiResponse = `✅ 配置生成成功！\n\n数据库操作：${data.db_results.join('；')}\n\n文件路径：\nJSON: ${data.json_file}\nXML: ${data.xml_file}`;
        } else {
          aiResponse = `❌ 处理失败：${response.data.msg || '未知错误'}`;
        }

        // 添加AI回复到聊天记录
        this.chatHistory.push({
          role: 'assistant',
          content: aiResponse,
          timestamp: new Date().getTime()
        });

      } catch (error) {
        // 错误处理
        const errorMsg = `❌ 请求失败：${error.response?.data?.msg || '服务器错误，请稍后重试'}`;
        this.chatHistory.push({
          role: 'assistant',
          content: errorMsg,
          timestamp: new Date().getTime()
        });
        console.error('AI请求失败:', error);
      } finally {
        this.loading = false;
      }
    }
  }
}
</script>
<style lang="scss" scoped>
// 加宽整体容器（默认宽度调整为500px，可根据需求修改）
.drawer-container {
  padding: 24px;
  font-size: 14px;
  line-height: 1.5;
  word-wrap: break-word;
  width: 500px; // 核心：加宽整体组件
  min-width: 450px; // 最小宽度，防止过窄
  display: flex;
  flex-direction: column;
  gap: 12px;
  box-sizing: border-box;
}

// AI聊天区域
.ai-chat-section {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 12px;

  // 分割线样式
  .ai-divider {
    margin: 0;

    .ai-title-wrap {
      display: flex;
      align-items: center;
      gap: 8px;
      font-weight: 600;
      color: #1989fa;

      .ai-title-icon {
        font-size: 16px;
      }
    }
  }

  // AI头部（项目信息+清空按钮）
  .ai-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 8px 0;

    .project-info-tip {
      display: flex;
      align-items: center;
      gap: 6px;
      font-size: 13px;
      color: #409eff;

      .project-icon {
        font-size: 14px;
      }
    }

    .clear-chat-btn {
      color: #909399;

      &:hover {
        color: #f56c6c;
      }
    }
  }

  // 目标路由提示样式
  .target-route-tip {
    margin: 8px 0;

    .el-alert {
      padding: 8px 16px;
      font-size: 13px;
    }
  }

  // 聊天容器（增大高度，核心修改）
  .chat-container {
    height: 600px; // 从400px提升到600px，可根据需求调整
    max-height: 70vh;
    overflow-y: auto;
    background: #fafafa;
    border-radius: 8px;
    padding: 16px;
    scrollbar-width: thin;
    scrollbar-color: #ddd #fafafa;
    flex: 1; // 额外：占满剩余高度

    &::-webkit-scrollbar {
      width: 6px;
    }

    &::-webkit-scrollbar-thumb {
      background-color: #ddd;
      border-radius: 3px;
    }

    // 空状态
    .empty-chat-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      height: 100%;
      color: #909399;

      // 目标路由空状态
      .target-route-empty {
        text-align: center;

        .empty-icon {
          font-size: 48px;
          color: #c0c4cc;
          margin-bottom: 16px;
        }

        .empty-title {
          font-size: 16px;
          font-weight: 600;
          color: #606266;
          margin-bottom: 8px;
        }

        .empty-desc {
          font-size: 13px;
          color: #909399;
        }
      }

      .empty-icon {
        font-size: 48px;
        color: #c0c4cc;
        margin-bottom: 16px;
      }

      .empty-text {
        text-align: center;

        .empty-title {
          font-size: 16px;
          font-weight: 600;
          color: #606266;
          margin-bottom: 8px;
        }

        .empty-desc {
          font-size: 13px;
          margin-bottom: 20px;
          color: #909399;
        }

        .empty-examples {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          justify-content: center;

          .example-tag {
            padding: 4px 12px;
            background: #ecf5ff;
            color: #409eff;
            border-radius: 16px;
            font-size: 12px;
            cursor: pointer;
            transition: all 0.2s;

            &:hover {
              background: #409eff;
              color: white;
            }
          }
        }
      }
    }

    // 聊天消息
    .chat-messages {
      .message-item {
        display: flex;
        margin-bottom: 16px;
        gap: 12px;

        // 用户消息
        &.user-message {
          flex-direction: row-reverse;

          .message-content {
            align-items: flex-end;

            .message-bubble {
              background: #409eff;
              color: white;
              border-radius: 8px 8px 0 8px;
            }
          }
        }

        // AI消息
        &.ai-message {
          .message-content {
            align-items: flex-start;

            .message-bubble {
              background: white;
              color: #303133;
              border: 1px solid #e5e7eb;
              border-radius: 8px 8px 8px 0;
            }
          }

          // 加载中消息
          &.loading-message {
            .message-bubble {
              padding: 12px 16px;

              .loading-dots {
                display: flex;
                gap: 4px;

                .dot {
                  width: 8px;
                  height: 8px;
                  border-radius: 50%;
                  background: #409eff;
                  animation: blink 1s infinite alternate;

                  &:nth-child(2) {
                    animation-delay: 0.2s;
                  }

                  &:nth-child(3) {
                    animation-delay: 0.4s;
                  }
                }
              }
            }
          }
        }

        // 头像
        .message-avatar {
          flex-shrink: 0;

          .avatar-img {
            width: 36px;
            height: 36px;
            border-radius: 50%;
            object-fit: cover;
            border: 1px solid #e5e7eb;
          }
        }

        // 消息内容
        .message-content {
          display: flex;
          flex-direction: column;
          gap: 4px;
          max-width: 85%; // 加宽消息宽度（从80%到85%）

          .message-bubble {
            padding: 12px 16px;
            line-height: 1.6;
            word-wrap: break-word;
            box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);
          }

          .message-time {
            font-size: 11px;
            color: #909399;
            align-self: flex-end;
            margin-right: 8px;
          }

          .message-actions {
            margin-top: 4px;
            text-align: right;

            .el-button {
              padding: 0;
              font-size: 12px;
            }
          }
        }
      }
    }
  }

  // 输入区域
  .chat-input-area {
    display: flex;
    flex-direction: column;
    gap: 8px;
    background: white;
    padding: 12px;
    border-radius: 8px;
    border: 1px solid #e5e7eb;

    .chat-input {
      border: 1px solid #e5e7eb;
      border-radius: 6px;
      transition: border-color 0.2s;

      &:focus {
        border-color: #409eff;
      }
    }

    .input-actions {
      display: flex;
      justify-content: flex-end;

      .send-btn {
        border-radius: 6px;
        padding: 6px 20px;
        background: #409eff;
        border: none;

        &:hover {
          background: #66b1ff;
        }

        &:disabled {
          background: #c0c4cc;
          cursor: not-allowed;
        }
      }
    }
  }
}

// 加载动画
@keyframes blink {
  from {
    opacity: 0.4;
    transform: scale(0.8);
  }

  to {
    opacity: 1;
    transform: scale(1);
  }
}
</style>

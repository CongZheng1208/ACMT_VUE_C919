<template>
  <!-- 外层包裹全局卡片 global-card，替代原有内联样式 -->
  <div class="global-subcard">
    <!-- 全局卡片头部 global-card-header，仅放置 el-tabs 头部（无面板内容） -->
    <div class="global-card-header">
      <!-- 左侧：保持卡片头部默认结构，添加标题（可选，提升语义） -->
      <div class="card-header-left">
        <i class="el-icon-menu card-icon"></i>
        <h3 class="card-title">CONDITION</h3>
      </div>
      <!-- 右侧：放置 el-tabs 仅展示头部，隐藏面板内容 -->
      <div class="card-header-right"
           style="width: 100%; max-width: 800px;">
        <el-tabs v-model="activeName"
                 style="width: 100%;"
                 @tab-click="handleClick">
          <!-- 仅保留 tab 头部，移除所有 pane 中的组件内容 -->
          <el-tab-pane label="Standard"
                       name="Standard"></el-tab-pane>
          <el-tab-pane label="Conditional"
                       name="Conditional"></el-tab-pane>
          <el-tab-pane label="Reversion"
                       name="Reversion"></el-tab-pane>
          <el-tab-pane label="Source Selection"
                       name="Source Selection"></el-tab-pane>
          <el-tab-pane label="Rolling Average"
                       name="Rolling Average"></el-tab-pane>
          <el-tab-pane label="Valid Average"
                       name="Valid Average"></el-tab-pane>
        </el-tabs>
      </div>
    </div>
    <!-- 全局卡片内容区域 global-card-body，承载所有标签页组件内容（核心调整） -->
    <div class="global-card-body"
         style="height: calc(80vh - 68px); overflow: auto;">
      <!-- 懒加载渲染当前激活的标签页组件，所有内容放入此容器 -->
      <Standard v-if="activeName === 'Standard'" />
      <Conditional v-if="activeName === 'Conditional'" />
      <Reversion v-if="activeName === 'Reversion'" />
      <SourceSelection v-if="activeName === 'Source Selection'" />
      <RollingAverage v-if="activeName === 'Rolling Average'" />
      <ValidAverage v-if="activeName === 'Valid Average'" />
    </div>
    <!-- 加载遮罩：调整父级为 global-card，保证遮罩覆盖整个卡片 -->
  </div>
</template>
<script>
import Standard from './components/Standard'
import Conditional from './components/Conditional'
import Reversion from './components/Reversion'
import SourceSelection from './components/SourceSelection'
import RollingAverage from './components/RollingAverage'
import ValidAverage from './components/ValidAverage'
// 引入接口，直接在父组件请求
import { getDerivedParameter } from '@/api/parameterDerivedInfo.js';

export default {
  components: {
    Standard,
    Conditional,
    Reversion,
    SourceSelection,
    RollingAverage,
    ValidAverage,
  },
  data() {
    return {
      activeName: '',
    }
  },
  async created() {
    // 1. 定义延迟任务（保证加载动画显示，提升用户体验）
    const rowId = this.$route.query.id;
    try {
      if (rowId === "-1") {
        // 新建场景：默认激活Standard标签页
        this.activeName = 'Standard';
      } else {
        // 2. 直接请求接口获取原始数据（摒弃Vuex依赖）
        const result = await getDerivedParameter({
          project_id: this.$store.getters.project_id,
          id: rowId
        });

        // 3. 从接口返回结果中精准匹配标签页
        if (result && result.data && result.data.length > 0) {
          const rowData = result.data[0];
          // 定义字段与标签页的映射关系（与接口返回字段一一对应）
          const tabMapping = [
            { key: 'calculation_standard_new', tab: 'Standard' },
            { key: 'calculation_conditional_new', tab: 'Conditional' },
            { key: 'calculation_reversion', tab: 'Reversion' },
            { key: 'calculation_source_selection', tab: 'Source Selection' },
            { key: 'calculation_rolling_average', tab: 'Rolling Average' },
            { key: 'calculation_valid_average', tab: 'Valid Average' }
          ];

          // 4. 精准判断：找到第一个非"{}"的计算字段（匹配真实参数类型）
          const matchedTab = tabMapping.find(item => {
            // 接口返回的是字符串类型（如"{}"或"{...}"），直接判断是否不等于"{}"
            const fieldValue = rowData[item.key];
            return fieldValue && fieldValue !== "{}";
          });

          // 5. 赋值激活标签页（无匹配时默认Standard）
          this.activeName = matchedTab ? matchedTab.tab : 'Standard';
          console.log("从接口数据匹配到标签页：", this.activeName);
        } else {
          // 接口返回异常：默认激活Standard
          this.activeName = 'Standard';
        }
      }

      // 6. 同步标签页状态到Vuex（供其他组件参考）
      this.$store.commit('parameters/calculationPage', this.activeName);
    } catch (error) {
      console.error('加载标签页失败：', error);
      // 异常场景：默认激活Standard
      this.activeName = 'Standard';
      this.$store.commit('parameters/calculationPage', this.activeName);
    } finally {
      console.log("加载完成，当前激活标签页：", this.activeName);
    }
  },
  methods: {
    handleClick(tab) {
      this.activeName = tab.name;
      this.$store.commit('parameters/calculationPage', this.activeName);
      console.log("切换到标签页：", this.activeName);
    }
  }
}
</script>
<style scoped>
.loading-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(255, 255, 255, 0.9);
  z-index: 1000;
  display: flex;
  align-items: center;
  justify-content: center;
}

.loading-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.loading-spinner {
  width: 40px;
  height: 40px;
  border: 4px solid #f3f3f3;
  border-top: 4px solid #409eff;
  border-radius: 50%;
  animation: spinner-rotate 1s linear infinite;
  margin-bottom: 16px;
}

.loading-text {
  color: #606266;
  font-size: 14px;
  font-weight: 500;
}

@keyframes spinner-rotate {
  0% {
    transform: rotate(0deg);
  }

  100% {
    transform: rotate(360deg);
  }
}

/* 修缮 el-tabs 样式，贴合全局卡片头部，优化视觉体验 */
::v-deep .el-tabs--card {
  .el-tabs__header {
    margin: 0;
    border-bottom: none;
    /* 去掉原有边框，与卡片头部边框统一 */
    /* line-height: 1; */
    /* 调整行高，适配卡片头部高度 */
  }

  .el-tabs__nav {
    padding: 0;
    /* margin-top: 2px; */
    /* 微调上下间距，避免与卡片头部重叠 */
  }

  .el-tabs__item {
    border-radius: 6px 6px 0 0 !important;
    margin-right: 8px;
    padding: 10px 20px !important;
    /* 调整内边距，提升点击舒适度，适配卡片头部 */
    font-size: 14px;
    color: #606266;
    /* 未激活态文字色，贴合全局样式 */
    background-color: rgba(255, 255, 255, 0.2);
    /* 未激活态浅背景，提升层次感 */
    border: none !important;
    /* 去掉默认边框，避免视觉冗余 */
    transition: all 0.3s ease;
    /* 增加过渡，提升丝滑感 */
  }

  .el-tabs__item.is-active {
    background-color: rgba(255, 255, 255, 0.8) !important;
    /* 激活态背景提亮，更醒目 */
    color: #4B5FC1 !important;
    /* 全局主色，贴合主题 */
    font-weight: 500;
    /* 激活态加粗，提升辨识度 */
    box-shadow: 0 -2px 4px rgba(75, 95, 193, 0.1);
    /* 顶部轻微阴影，提升立体感 */
  }

  .el-tabs__item:hover:not(.is-active):not(:disabled) {
    background-color: rgba(255, 255, 255, 0.4);
    /* 悬浮态背景，提升交互反馈 */
    color: #5A6ED0;
    /* 悬浮态文字色，提亮主色 */
  }

  /* 禁用态样式优化，贴合全局风格 */
  .el-tabs__item.is-disabled {
    color: #C0C4CC !important;
    background-color: rgba(255, 255, 255, 0.1) !important;
    cursor: not-allowed;
  }
}

/* 补充：global-card-body 内组件间距优化，避免内容紧贴边框 */
::v-deep .global-card-body>div {
  width: 100%;
  height: 100%;
}
</style>

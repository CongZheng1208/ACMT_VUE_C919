<template>
  <div class="page-root">
    <!-- 全局统一卡片 -->
    <div class="global-card">
      <!-- 卡片头部：操作按钮区域 -->
      <div class="global-card-header">
        <div class="card-header-left">
          <!-- 优化子标题：居左+上侧+加粗（和之前页面风格统一） -->
          <i class="el-icon-message card-icon"></i>
          <h3 class="card-title">ACARS REPORTS</h3>
        </div>
        <div class="card-header-right">
          <el-tooltip class="item"
                      effect="dark"
                      content="Download Trace Excel"
                      placement="top">
            <el-button class="global-btn-crystal"
                       @click="handleDownloadTrace">
              <i class="el-icon-download"></i>
            </el-button>
          </el-tooltip>
          <el-tooltip class="item"
                      effect="dark"
                      content="Download XML"
                      placement="top">
            <el-button class="global-btn-crystal"
                       @click="handleDownload">
              <i class="el-icon-download"></i>
            </el-button>
          </el-tooltip>
          <el-button icon="el-icon-circle-plus"
                     class="btn-type-new"
                     :disabled="createDisable"
                     @click="newACARS"> New ACARS Report </el-button>
        </div>
      </div>
      <!-- 卡片内容区域 -->
      <div class="global-card-body">
        <!-- 折叠面板列表 -->
        <div class="panel-list">
          <CollapsePanel v-show="newAcarsReport"
                         ref="newAcarsPanel"
                         title="New ACARS Report" />
          <CollapsePanel v-for="(item, index) in panelContent"
                         :key="index"
                         :title="item.name"
                         ref="acarsPanel">
          </CollapsePanel>
        </div>
      </div>
      <!-- 分页尾部 -->
    </div>
    <!-- 分页：优化固定底部布局，统一全局样式 -->
    <div class="global-page-tail-right">
      <div class="tail-content-wrapper">
        <div class="tail-left-content">
        </div>
        <div class="tail-btn-group">
          <el-pagination background
                         layout="total"
                         :total="panelContent.length" />
        </div>
      </div>
    </div>
  </div>
</template>
<script>
import CollapsePanel from "./components/CollapsePanelNew/index.vue";
import qs from "qs";
import { getAcars } from '@/api/acarsInfo'
import XLSX from 'xlsx';
import builder from "xmlbuilder";
import { clickExportFile } from "@/xml/exportXML";
import { handleDownloadModule } from '@/utils/downloadUtil';
import X2JS from "x2js";

export default {
  components: {
    CollapsePanel,
  },
  data() {
    return {
      totalNum: 0,
      searchQuery: '',
      panelContent: [],
      newAcarsReport: false,
      createDisable: false,
    };
  },
  created() {
    const storedProjectId = sessionStorage.getItem('project_id');
    if (storedProjectId) {
      this.$store.dispatch('user/setProject', storedProjectId);
    }
  },
  mounted() {
    this.$bus.$on("alreadyCreate", (data) => {
      this.createDisable = data;
    });
    this.$bus.$on("refreshAcars", (data) => {
      this.newAcarsReport = false;
      this.createDisable = false;
      this.getACARSName();
    });
    this.getACARSName();
  },
  methods: {
    handleUpload() {
      this.$message({
        message: 'Not yet perfected',
        type: 'warning',
        duration: 2000
      });
    },

    handleDownload() {
      handleDownloadModule({
        projectId: this.$store.getters.project_id,
        module: 'acars',
        showLoading: this.$loading,
        showMessage: this.$message
      });
    },

    newACARS() {
      this.newAcarsReport = true;
      this.createDisable = true;
      this.$refs["newAcarsPanel"].name = "";
      this.$refs["newAcarsPanel"].originName = "";
      this.$refs["newAcarsPanel"].ableReport = "";
      this.$refs["newAcarsPanel"].prefix = "";
      this.$refs["newAcarsPanel"].reportID = "";
      this.$refs["newAcarsPanel"].excReport = "";
      this.$refs["newAcarsPanel"].excParameter = "";
      this.$refs["newAcarsPanel"].engineLocation = "";
      this.$refs["newAcarsPanel"].triggerID = 0;
      this.$refs["newAcarsPanel"].headerTask = "";
      this.$refs["newAcarsPanel"].taskList = [];
      this.$refs["newAcarsPanel"].isCollapsed = true;
      this.$refs["newAcarsPanel"].selectAcarsInfo();
    },

    getACARSName() {
      this.panelContent = [];

      let tmpObj = {
        project_id: this.$store.getters.project_id,
        page: 1,
        limit: 100
      };

      getAcars(tmpObj).then((res) => {
        const tmpName = res.data;

        tmpName.sort((a, b) => {
          const nameA = a.name.toUpperCase();
          const nameB = b.name.toUpperCase();
          if (nameA < nameB) {
            return -1;
          }
          if (nameA > nameB) {
            return 1;
          }
          return 0;
        });

        for (let i = 0; i < tmpName.length; i++) {
          this.panelContent.push(tmpName[i]);
          this.$nextTick(() => {
            this.$refs["acarsPanel"][i].name = tmpName[i];
          });
        }
      });
    },

    handleDownloadTrace() {
      let tmpObj = {
        project_id: this.$store.getters.project_id,
        page: 1,
        limit: 100
      };

      getAcars(tmpObj).then(res => {
        if (res && res.data && Array.isArray(res.data)) {
          this.exportToExcel(res.data);
        } else {
          this.$message.error('数据格式错误，无法导出Excel');
        }
      }).catch(error => {
        console.error('获取ACARS数据失败:', error);
        this.$message.error('下载失败，请重试');
      });
    },

    exportToExcel(data) {
      try {
        const excelData = data.map(item => ({
          AcarsReport: item.name || '',
          Trace: item.trace || ''
        }));

        const worksheet = XLSX.utils.json_to_sheet(excelData);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, 'ACARS Data');

        const now = new Date();
        const year = now.getFullYear();
        const month = String(now.getMonth() + 1).padStart(2, '0');
        const day = String(now.getDate()).padStart(2, '0');
        const hours = String(now.getHours()).padStart(2, '0');
        const minutes = String(now.getMinutes()).padStart(2, '0');
        const seconds = String(now.getSeconds()).padStart(2, '0');
        const timestamp = `${year}${month}${day}_${hours}${minutes}${seconds}`;

        const fileName = `[EXCEL] acars_report_config_${timestamp}_PROJECT_${this.$store.getters.project_id}.xlsx`;

        XLSX.writeFile(workbook, fileName);
        this.$message.success('Trace Excel export successful');
      } catch (error) {
        console.error('Excel导出失败:', error);
        this.$message.error('导出失败，请重试');
      }
    }
  },
};
</script>
<style scoped>
/* 卡片底部分页区域 */
.global-card-footer {
  padding: 12px 20px;
  border-top: 1px solid #ebefef;
  background-color: #fcfcfc;
}

/* 折叠面板列表：滚动优化 */
.panel-list {
  max-height: 73vh;
  overflow-y: auto;
  padding: 8px;
  box-sizing: border-box;
}

/* 优化子标题：居左+上侧+加粗（和Format页面保持一致） */
.custom-divider {
  margin: 0 0 16px 0;
  height: auto;
  background: none;
  border: none;
  position: relative;
  display: block;
  padding-left: 0 !important;
}

.custom-divider>span {
  font-weight: 700 !important;
  font-size: 18px !important;
  display: inline-block;
  margin-bottom: 8px;
  position: relative;
  padding-left: 90px;
  line-height: 1.2;
  color: #333;
}

.divider-icon {
  color: #409EFF;
  font-size: 18px;
  margin-right: 12px;
  position: absolute;
  left: 0;
  top: 50%;
  transform: translateY(-50%);
}

.custom-divider::after {
  content: '';
  display: block;
  width: 100%;
  height: 1px;
  background: linear-gradient(90deg, rgba(64, 158, 255, 0.3), transparent);
  border: none;
}

.custom-divider::before {
  content: '';
  position: absolute;
  top: 50%;
  left: 0;
  transform: translateY(-50%);
  width: 80px;
  height: 4px;
  background: linear-gradient(90deg, #409EFF, #368CEB);
  border-radius: 4px;
  opacity: 0.9;
  z-index: 1;
}




/* 工具类（和全局样式统一，避免内联style） */
.g-flex {
  display: flex;
}

.g-justify-end {
  justify-content: flex-end;
}

.g-align-center {
  align-items: center;
}

.g-gap-8 {
  gap: 8px;
}

.g-mb-16 {
  margin-bottom: 16px;
}

/* 响应式适配 */
@media (max-width: 768px) {
  .acars-page-container {
    padding: 1vh;
  }

  .panel-list {
    max-height: 50vh;
  }

  .custom-divider>span {
    font-size: 16px !important;
    padding-left: 70px;
  }

  .custom-divider::before {
    width: 60px;
  }
}
</style>

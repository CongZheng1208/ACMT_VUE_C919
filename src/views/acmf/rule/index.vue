<template>
  <div>
    <div class="global-card g-mb-8">
      <!-- 卡片头部：顶部操作栏，复用全局弹性布局工具类 -->
      <div class="global-card-header">
        <div class="card-header-left">
          <i class="el-icon-s-grid card-icon"></i>
          <h2 class="card-title">RULES</h2>
        </div>
        <div class="card-header-right g-flex g-gap-8">
          <!-- 下载按钮：复用全局信息按钮样式 -->
          <el-button class="global-btn-crystal"
                     icon="el-icon-download"
                     @click="handleDownload" />
          <!-- 新增规则按钮：复用全局主按钮样式 -->
          <el-button class="btn-type-new"
                     @click="createNewRule"><i class="el-icon-circle-plus"></i> New Rule </el-button>
        </div>
      </div>
      <!-- 表格区域：复用全局布局，移除冗余内联样式 -->
      <div class="global-card-body g-pa-4">
        <el-table v-loading="loading"
                  element-loading-text="Loading..."
                  element-loading-spinner="el-icon-loading"
                  element-loading-background="rgba(255, 255, 255, 0.8)"
                  :data="totalRule"
                  height="73vh">
          <el-table-column label="Name"
                           sortable
                           prop="name"
                           min-width="200px" />
          <el-table-column label="Operation"
                           align="center"
                           min-width="240px">
            <!-- 修复点1：添加slot-scope，拆分v-model为value+input事件 -->
            <template slot="header"
                      slot-scope="scope">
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
                         @click="editRule(scope.$index, scope.row)"> Edit </el-button>
              <el-button class="global-table-btn btn-type-primary"
                         size="small"
                         icon="el-icon-copy-document"
                         :disabled="scope.row.name.includes('_copy_')"
                         @click="copyRule(scope.row)"> Copy </el-button>
              <el-button class="global-table-btn btn-type-danger"
                         size="small"
                         icon="el-icon-delete"
                         @click="deleteRules(scope.$index, scope.row)"> Delete </el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </div>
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
                         :current-page.sync="currentPage"
                         @size-change="handleSizeChange"
                         @current-change="handleCurrentChange" />
        </div>
      </div>
    </div>
  </div>
</template>
<script>
import { clickExportFile } from '@/xml/exportXML'
import {
  reformParameter,
  parseContentInfo,
  strParseXml
} from '../../../utils/xmlParse.js'
import { handleDownloadModule } from '@/utils/downloadUtil';
import builder from 'xmlbuilder'
import { getRules, addRule, updateRule, deleteRule, getRuleRelatedModels } from '@/api/rule.js'

export default {
  data() {
    return {
      search: "",
      totalRule: [],
      totalNum: 0,
      pageSize: 100,
      currentPage: 1,
      loading: false, // loading状态变量
      relatedInfoVisible: false,
      // 存储关联数据
      relatedData: {
        related_tasks: []
      },
      // 防抖定时器（核心：用于清除未执行的定时器）
      searchDebounceTimer: null
    }
  },
  created() {
    const storedProjectId = sessionStorage.getItem('project_id');
    if (storedProjectId) {
      this.$store.dispatch('user/setProject', storedProjectId);
    }
  },
  mounted() {
    this.ruleLibraryInit()
  },
  // 组件销毁时清除定时器（避免内存泄漏）
  beforeDestroy() {
    if (this.searchDebounceTimer) {
      clearTimeout(this.searchDebounceTimer);
    }
  },
  methods: {
    // 上传按钮回调：显示未完善提示（保留功能，优化提示文案格式）
    handleUpload() {
      this.$message({
        message: 'Not yet perfected',
        type: 'warning',
        duration: 2000
      });
    },

    handleDownload() {
      // 调用工具函数，注入Vue实例的方法
      handleDownloadModule({
        projectId: this.$store.getters.project_id,
        module: 'rules',
        showLoading: this.$loading,
        showMessage: this.$message
      });
    },

    // 防抖核心方法：封装防抖逻辑
    debounceSearch() {
      // 清除之前未执行的定时器
      if (this.searchDebounceTimer) {
        clearTimeout(this.searchDebounceTimer);
      }
      // 300毫秒后执行搜索（可根据需求调整，推荐200-500ms）
      this.searchDebounceTimer = setTimeout(() => {
        this.currentPage = 1;
        this.ruleLibraryInit();
      }, 200);
    },

    // 实现从数据库初始化Rule页面的功能（核心：添加loading控制）
    async ruleLibraryInit() {
      try {
        this.loading = true; // 开始请求，显示loading
        let tmpObj = {
          project_id: this.$store.getters.project_id,
          page: this.currentPage,
          limit: this.pageSize,
          name: this.search,
        };

        const res = await getRules(tmpObj); // 改用await更易控制流程
        if (res.data.length !== 0) {
          this.totalRule = res.data
          this.totalNum = res.total
        } else {
          this.totalRule = []
          this.totalNum = 0
        }
      } catch (error) {
        console.error('获取规则数据失败：', error);
        this.$message.error('Failed to load rule data!');
        this.totalRule = [];
        this.totalNum = 0;
      } finally {
        this.loading = false; // 无论成功/失败，最终关闭loading
      }
    },

    async copyRule(row) {
      try {
        this.loading = true; // 复制时显示loading
        // 创建一个新的对象，复制原行数据
        let newRow = {};

        const res = await getRules({ id: row.id });
        newRow = res.data[0];

        // 提取基本名称
        const baseName = newRow.name;
        let suffix = 1;
        let newName = `${baseName}_copy_${suffix}`;

        let tmpObj = {
          project_id: this.$store.getters.project_id,
          name: this.search,
        };
        const allRes = await getRules(tmpObj);
        let allTotalRule = [];
        if (allRes.data.length !== 0) {
          allTotalRule = JSON.parse(JSON.stringify(allRes.data))
        } else {
          allTotalRule = []
        }

        // 检查是否存在同名项并生成唯一的名称
        while (allTotalRule.some(rule => rule.name == newName)) {
          suffix++;
          newName = `${baseName}_copy_${suffix}`;
        }

        // 修改 newRow 中的 name 属性
        newRow.name = newName;
        newRow.id = null;
        newRow.guid = null;

        await addRule(newRow);
        this.$message.success('Copy rule success!');
        await this.ruleLibraryInit(); // 刷新数据
      } catch (error) {
        console.error('复制规则失败：', error);
        this.$message.error('Failed to copy rule!');
      } finally {
        this.loading = false; // 关闭loading
      }
    },

    // intro: 实现递归生成firstExpression和secondExpression
    parseNestedStructure(obj, type) {
      let newObj = {}
      let newLeftObj = {}
      let newRightObj = {}

      // @intro: 参数函数数组
      const event_function_array = [
        'event_current_state',
        'event_current_state_time',
        'event_previous_state',
        'event_previous_state_time'
      ]

      // @intro: 前端事件函数名和xml对应名的映射
      const event_function_map = {
        event_current_state: 'current_state',
        event_current_state_time: 'current_state_time',
        event_previous_state: 'previous_state',
        event_previous_state_time: 'previous_state_time'
      }

      // @intro: 前端参数名和xml对应名的映射
      const parameter_function_map = {
        param_value_scaled: 'value_scaled',
        param_is_valid: 'validity_valid',
        param_is_updated: 'validity_updated',
        param_is_acquired: 'validity_acquired',
        param_is_derived: 'validity_derived',
        param_value_unscaled: 'value',
        param_validity_unmasked: 'validity',
        param_raw: 'raw'
      }

      // @intro: 事件函数数组
      const parameter_function_array = [
        'param_value_scaled',
        'param_is_valid',
        'param_is_updated',
        'param_is_acquired',
        'param_is_derived',
        'param_value_unscaled',
        'param_validity_unmasked',
        'param_raw'
      ]

      // define a object to map the operators
      const operatorMap = {
        '>=': 'GREATERTHANEQUALTO',
        '<=': 'LESSTHANEQUALTO',
        '<': 'LESSTHAN',
        '>': 'GREATERTHAN',
        '!=': 'NOTEQUALTO',
        '==': 'EQUALTO',
        AND: 'AND',
        XOR: 'XOR',
        OR: 'OR'
      }

      // 针对对象的左分支处理
      if (typeof obj['FirstExpression'] === 'object') {
        newLeftObj = this.parseNestedStructure(obj['FirstExpression'], type)
      } else {
        if (typeof obj['FirstExpression'] === 'string') {
          if (!isNaN(obj['FirstExpression'])) {
            const floatVal = parseFloat(obj['FirstExpression'])
            if (floatVal % 1 === 0) {
              newLeftObj = {
                ConstantInt: obj['FirstExpression']
              }
            } else {
              newLeftObj = {
                ConstantFloat: obj['FirstExpression']
              }
            }
          }
          if (
            obj['FirstExpression'] === 'True' ||
            obj['FirstExpression'] === 'False'
          ) {
            newLeftObj = { ConstantBoolean: obj['FirstExpression'] }
          } else if (obj['FirstExpression'] === 'MEM') {
            newLeftObj = { MemFunc: '' }
          } else if (
            obj['FirstExpression'] === 'Timer1' ||
            obj['FirstExpression'] === 'Timer2'
          ) {
            const timerObj = {
              '@SelectedTimer': obj['FirstExpression']
            }
            newLeftObj['Timer'] = timerObj
          } else {
            const functionStr = obj['FirstExpression'].split('-')[0]
            const parameterStr = obj['FirstExpression'].split('-')[1]
            // 如果是参数类型的话
            if (parameter_function_array.includes(functionStr)) {
              const tmpArray = this.$store.state.parameters.contentInfo
              let guidStr = ''
              for (let i = 0; i < tmpArray.length; i++) {
                if (tmpArray[i]['value'] === parameterStr) {
                  guidStr = tmpArray[i]['Guid']
                }
              }
              newLeftObj = {
                Parameter: {
                  '@ExternalID': guidStr,
                  '@Function': parameter_function_map[functionStr],
                  '@Name': parameterStr
                }
              }
            }
            // 如果是事件类型的话
            if (event_function_array.includes(functionStr)) {
              newLeftObj = {
                Event: {
                  '@EventFunction': event_function_map[functionStr],
                  '@Name': parameterStr
                }
              }
            }
          }
        }
      }
      // 针对对象的右分支处理
      if (typeof obj['SecondExpression'] === 'object') {
        newRightObj = this.parseNestedStructure(obj['SecondExpression'], type)
      } else {
        if (typeof obj['SecondExpression'] === 'string') {
          if (!isNaN(obj['SecondExpression'])) {
            const floatVal = parseFloat(obj['SecondExpression'])
            if (floatVal % 1 === 0) {
              newRightObj = {
                ConstantInt: obj['SecondExpression']
              }
            } else {
              newRightObj = {
                ConstantFloat: obj['SecondExpression']
              }
            }
          } else {
            if (
              obj['SecondExpression'] === 'True' ||
              obj['SecondExpression'] === 'False'
            ) {
              newRightObj = { ConstantBoolean: obj['SecondExpression'] }
            } else if (obj['SecondExpression'] === 'MEM') {
              newRightObj = { MemFunc: '' }
            } else if (
              obj['SecondExpression'] === 'Timer1' ||
              obj['SecondExpression'] === 'Timer2'
            ) {
              const timerObj = {
                '@SelectedTimer': obj['SecondExpression']
              }
              newRightObj['Timer'] = timerObj
            } else {
              const functionStr = obj['SecondExpression'].split('-')[0]
              const parameterStr = obj['SecondExpression'].split('-')[1]

              // 如果是参数类型的话
              if (parameter_function_array.includes(functionStr)) {
                const tmpArray = this.$store.state.parameters.contentInfo
                let guidStr = ''
                for (let i = 0; i < tmpArray.length; i++) {
                  if (tmpArray[i]['value'] === parameterStr) {
                    guidStr = tmpArray[i]['Guid']
                  }
                }
                newRightObj = {
                  Parameter: {
                    '@ExternalID': guidStr,
                    '@Function': parameter_function_map[functionStr],
                    '@Name': parameterStr
                  }
                }
              }
              // 如果是事件类型的话
              if (event_function_array.includes(functionStr)) {
                newRightObj = {
                  Event: {
                    '@EventFunction': event_function_map[functionStr],
                    '@Name': parameterStr
                  }
                }
              }
            }
          }
        }
      }
      if (type === 'Main') {
        newObj['MainBody'] = {
          FirstExpression: newLeftObj,
          Operator: operatorMap[obj['Operator']],
          SecondExpression: newRightObj
        }
      }
      if (type === 'Mem') {
        newObj = {
          FirstExpression: newLeftObj,
          Operator: operatorMap[obj['Operator']],
          SecondExpression: newRightObj
        }
      }
      return newObj
    },

    // 创建一个新的Rule
    createNewRule() {
      this.$router.push({
        path: '/acmf/editrule',
        query: {
          index: -1
        }
      })
    },

    // 以已有的Rule为基础进行页面刷新
    editRule(index, row) {
      this.$router.push({
        path: '/acmf/editrule',
        query: {
          index: row.id,
        }
      })
    },

    async deleteRules(index, row) {
      try {
        await this.$confirm(`Confirm to remove the rule: ${row.name}?`, 'Warning', {
          confirmButtonText: 'Confirm',
          cancelButtonText: 'Cancel',
          type: 'warning'
        });

        this.loading = true; // 删除时显示loading
        await deleteRule(row.id);
        this.$message({
          type: 'success',
          message: 'Delete success!'
        });
        await this.ruleLibraryInit(); // 刷新数据
      } catch (err) {
        if (err !== 'cancel') { // 排除取消确认的情况
          console.error('删除规则失败：', err);
          this.$message.error('Failed to delete rule!');
        }
      } finally {
        this.loading = false; // 关闭loading
      }
    },

    async handleSizeChange(val) {
      this.pageSize = val
      this.currentPage = 1 // 切换页大小时重置页码为1
      await this.ruleLibraryInit() // 直接调用带loading的初始化方法
    },

    async handleCurrentChange(val) {
      this.currentPage = val
      await this.ruleLibraryInit() // 直接调用带loading的初始化方法
    },

    // 修复点2：搜索输入处理（调用防抖方法）
    handleSearchInput(val) {
      this.search = val;
      this.debounceSearch(); // 替换直接调用onSearchChange，改为防抖
    },

    // 修复点3：搜索框清空处理（调用防抖方法）
    handleSearchClear() {
      this.search = '';
      this.debounceSearch(); // 清空也加防抖
    },

    // 原搜索方法（保留，由防抖方法调用）
    onSearchChange() {
      this.currentPage = 1;
      this.ruleLibraryInit()
    },
  }
}
</script>
<style scoped lang="scss">
// 仅保留必要局部样式，无@extend，无冗余，复用全局工具类
// 分页样式优化：解决固定底部的布局细节，删除硬编码高度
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

// 表格操作按钮间距：优化交互体验，避免拥挤
::v-deep .el-table .el-button {
  margin: 0 4px;
}

// 适配小屏幕：优化分页和表格展示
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
}

// 优化loading样式（可选）
::v-deep .el-loading-mask {
  z-index: 2000; // 确保loading层级高于表格
}

::v-deep .el-loading-text {
  font-size: 14px;
  color: #666;
}
</style>

<template>
  <div class="page-root">
    <!-- 外层包裹全局卡片，替换原有零散el-row，提升质感和统一性 -->
    <div class="global-card">
      <!-- 卡片头部：操作按钮+选择器+下载按钮（复用全局卡片头部布局逻辑） -->
      <div class="global-card-header">
        <div class="card-header-left">
          <!-- icon：自动加大，带轻微阴影 -->
          <i class="el-icon-s-grid card-icon"></i>
          <!-- 卡片标题：自动加粗加大（18px/600权重），带高级字间距 -->
          <h3 class="card-title">DERIVED PARAMETERS</h3>
          <!-- 新增按钮：复用全局样式，移除内联尺寸 -->
          <el-select v-model="selectedItems"
                     placeholder="Please Select"
                     multiple
                     collapse-tags
                     class="g-w-300"
                     @change="handleSelectChange">
            <el-option v-for="item in items"
                       :key="item.value"
                       :label="item.label"
                       :value="item.value"
                       :disabled="true">
              <!-- 复用全局选项内容样式，移除scoped自定义样式 -->
              <div class="global-option-content"
                   @click.stop>
                <el-checkbox :value="selectedItems.includes(item.value)"
                             @change="handleCheck(item.value)"> {{ item.label }} </el-checkbox>
              </div>
            </el-option>
          </el-select>
        </div>
        <div class="card-header-right g-flex g-gap-16">
          <!-- 多选选择器：复用全局工具类，移除内联width -->
          <!-- 下载按钮：复用全局晶莹剔透按钮，贴合蓝紫主题 -->
          <div class="g-flex g-gap-8">
            <el-button class="global-btn-crystal"
                       @click="handleDownload">
              <i class="el-icon-download"></i>
            </el-button>
          </div>
          <el-button class="btn-type-new"
                     @click="navigateToDerivedParameter"> <i class="el-icon-circle-plus"></i> New Derived Parameter
          </el-button>
        </div>
      </div>
      <!-- 卡片内容区域：表格（复用全局卡片内容样式） -->
      <div class="global-card-body">
        <el-table ref="parameterBus"
                  v-loading="loading"
                  element-loading-text="Loading..."
                  :data="tableData"
                  height="73vh"
                  @cell-dblclick="handleEdit"
                  :row-class-name="tableRowClassName">
          <el-table-column v-for="(column, index) in generateColumns"
                           :key="column.prop"
                           :prop="column.prop"
                           :label="column.label"
                           :min-width="'220px'"
                           align="center"
                           header-align="center">
            <template v-slot:header>
              <!-- 复用全局flex居中工具类，移除内联布局样式 -->
              <div class="g-flex-center g-gap-8">
                <span>{{ column.label }}</span>
                <div class="g-flex-center">
                  <el-input v-if="index == 0"
                            v-model="search"
                            size="mini"
                            placeholder="Search"
                            @input="onSearchChange"
                            class="g-ml-10"><template #prefix>
                      <i class="el-icon-search property-form-icon input-prefix-icon"></i>
                    </template></el-input>
                  <el-tooltip class="item"
                              effect="light"
                              content="Sort">
                  </el-tooltip>
                </div>
              </div>
            </template>
            <template v-slot="scope">
              <div :class="scope.row.validation_status === 'Invalid' ? 'g-py-2' : ''">
                <!-- 1. parameter_name 列：仅红色感叹号 + 悬浮提示 -->
                <div v-if="column.prop === 'parameter_name'">
                  <el-tooltip v-if="scope.row.validation_status === 'Invalid'"
                              effect="dark"
                              :content="scope.row.validation_error || '参数位数不符合格式要求'"
                              placement="top"
                              :enterable="false">
                    <div>
                      <div v-if="!editing[scope.$index][column.prop]">
                        <span v-if="scope.row.validation_status === 'Invalid'"
                              class="g-text-danger g-mr-4">⚠️</span>
                        <span v-if="!column.editable"> {{ scope.row[column.prop] || '-' }} </span>
                        <span v-else
                              @click="startEditing(scope.row, scope.$index, column.prop)">
                          {{ scope.row[column.prop] || '-' }} </span>
                      </div>
                      <el-input v-if="column.editable && editing[scope.$index][column.prop]"
                                :ref="'input_' + scope.$index + '_' + column.prop"
                                v-model="scope.row[column.prop]"
                                size="mini"
                                @blur="stopEditing(scope.row, scope.$index, column.prop)" />
                    </div>
                  </el-tooltip>
                  <!-- 校验通过：无感叹号 -->
                  <div v-else>
                    <div v-if="!editing[scope.$index][column.prop]">
                      <span v-if="!column.editable"> {{ scope.row[column.prop] || '-' }} </span>
                      <span v-else
                            @click="startEditing(scope.row, scope.$index, column.prop)">
                        {{ scope.row[column.prop] || '-' }} </span>
                    </div>
                    <el-input v-if="column.editable && editing[scope.$index][column.prop]"
                              :ref="'input_' + scope.$index + '_' + column.prop"
                              v-model="scope.row[column.prop]"
                              size="mini"
                              @blur="stopEditing(scope.row, scope.$index, column.prop)" />
                  </div>
                </div>
                <!-- 2. format_type_display / number_of_bits 列：全局错误背景 + 悬浮提示 -->
                <div v-else-if="['format_type_display', 'number_of_bits'].includes(column.prop)">
                  <el-tooltip v-if="scope.row.validation_status === 'Invalid'"
                              effect="dark"
                              :content="scope.row.validation_error || '参数位数不符合格式要求'"
                              placement="top"
                              :enterable="false">
                    <!-- 复用全局错误背景样式，移除硬编码背景色 -->
                    <div class="global-error-bg g-radius-4">
                      <div v-if="!editing[scope.$index][column.prop]">
                        <span v-if="!column.editable"> {{ scope.row[column.prop] || '-' }} </span>
                        <span v-else
                              @click="startEditing(scope.row, scope.$index, column.prop)">
                          {{ scope.row[column.prop] || '-' }} </span>
                      </div>
                      <el-input v-if="column.editable && editing[scope.$index][column.prop]"
                                :ref="'input_' + scope.$index + '_' + column.prop"
                                v-model="scope.row[column.prop]"
                                size="mini"
                                @blur="stopEditing(scope.row, scope.$index, column.prop)"
                                class="g-bg-white" />
                    </div>
                  </el-tooltip>
                  <!-- 校验通过：无背景 -->
                  <div v-else>
                    <div v-if="!editing[scope.$index][column.prop]">
                      <span v-if="!column.editable"> {{ scope.row[column.prop] || '-' }} </span>
                      <span v-else
                            @click="startEditing(scope.row, scope.$index, column.prop)">
                        {{ scope.row[column.prop] || '-' }} </span>
                    </div>
                    <el-input v-if="column.editable && editing[scope.$index][column.prop]"
                              :ref="'input_' + scope.$index + '_' + column.prop"
                              v-model="scope.row[column.prop]"
                              size="mini"
                              @blur="stopEditing(scope.row, scope.$index, column.prop)" />
                  </div>
                </div>
                <!-- 3. 其他列：仅悬浮提示（无背景/感叹号） -->
                <div v-else>
                  <div v-if="!editing[scope.$index][column.prop]">
                    <span v-if="!column.editable"> {{ scope.row[column.prop] || '-' }} </span>
                    <span v-else
                          @click="startEditing(scope.row, scope.$index, column.prop)">
                      {{ scope.row[column.prop] || '-' }} </span>
                  </div>
                  <el-input v-if="column.editable && editing[scope.$index][column.prop]"
                            :ref="'input_' + scope.$index + '_' + column.prop"
                            v-model="scope.row[column.prop]"
                            size="mini"
                            @blur="stopEditing(scope.row, scope.$index, column.prop)" />
                </div>
              </div>
            </template>
          </el-table-column>
          <el-table-column align="center"
                           fixed="right"
                           width="420"
                           label="Operations">
            <template slot-scope="scope">
              <!-- 应用：表格操作按钮组 + 单个按钮样式 -->
              <div class="global-table-btn-group"> <!-- 新增：表格按钮组样式 -->
                <el-button type="primary"
                           size="small"
                           icon="el-icon-edit"
                           class="global-table-btn btn-type-primary"
                           @click="handleRowClick(scope.row)"> Edit </el-button>
                <el-button type="primary"
                           size="small"
                           icon="el-icon-copy-document"
                           class="global-table-btn btn-type-primary"
                           :disabled="scope.row.parameter_name.includes('_copy_')"
                           @click="handleCopy(scope.row)"> Copy </el-button>
                <el-button icon="el-icon-message"
                           type="info"
                           size="small"
                           class="global-table-btn btn-type-info"
                           @click="handleView(scope.row)"> Info </el-button>
                <el-button type="danger"
                           size="small"
                           class="global-table-btn btn-type-danger"
                           icon="el-icon-delete"
                           @click="handleDelete(scope.row)"> Delete </el-button>
              </div>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </div>
    <!-- 分页：复用全局悬浮页尾，移除原有冗余pageTail样式 -->
    <div class="global-page-tail-right">
      <div class="tail-content-wrapper">
        <div class="tail-left-content">
        </div>
        <div class="tail-btn-group">
          <el-pagination background
                         layout="total, sizes, prev, pager, next, jumper"
                         :total="totalNum"
                         :page-size="limit"
                         :page-sizes="[20, 50, 100, 200]"
                         :current-page.sync="currentPage"
                         @size-change="handleSizeChange"
                         @current-change="handleCurrentChange"
                         class="g-flex-center" />
        </div>
      </div>
    </div>
    <!-- 编辑弹窗：复用全局el-dialog样式 -->
    <el-dialog width="500px"
               title="Edit"
               :visible.sync="dialogFormVisible">
      <el-form :model="form">
        <el-form-item label="type"
                      label-width="100px">
          <el-select placeholder="Please Select"
                     multiple
                     collapse-tags
                     class="g-w-250">
            <el-option v-for="item in defaultSelectItems"
                       :key="item.value"
                       :label="item.label"
                       :value="item.value" />
          </el-select>
        </el-form-item>
        <el-form-item label="value"
                      label-width="100px">
          <el-input v-model="form.name"
                    class="g-w-200"
                    autocomplete="off" />
        </el-form-item>
      </el-form>
      <div slot="footer"
           class="dialog-footer g-flex-center g-gap-8">
        <el-button>Cancel</el-button>
        <el-button type="primary">Confirm</el-button>
      </div>
    </el-dialog>
    <!-- 关联信息弹窗：优化样式，复用全局工具类 -->
    <el-dialog title="Related Information"
               :visible.sync="relatedInfoVisible"
               width="900px"
               :close-on-click-modal="false">
      <span>{{ relatedName }}</span>
      <!-- 展示关联任务 -->
      <div class="related-section g-mt-16">
        <h4 class="g-text-title">[Task] be related as Ordered Parameter</h4>
        <div class="related-items g-flex g-flex-wrap g-gap-8">
          <el-tag v-for="(task, index) in relatedData.related_tasks"
                  :key="index"
                  class="g-radius-4"> {{ task.task_name }} </el-tag>
          <p v-if="!relatedData.related_tasks || relatedData.related_tasks.length === 0"
             class="g-text-tail-light"> No related tasks </p>
        </div>
      </div>
      <!-- 展示关联ACARS -->
      <div class="related-section g-mt-16">
        <h4 class="g-text-title">[ACARS Report] be related as Exceedance Parameter</h4>
        <div class="related-items g-flex g-flex-wrap g-gap-8">
          <el-tag v-for="(acar, index) in relatedData.related_acars"
                  :key="index"
                  type="success"
                  class="g-radius-4"> {{ acar.name }} </el-tag>
          <p v-if="!relatedData.related_acars || relatedData.related_acars.length === 0"
             class="g-text-tail-light"> No related ACARS records </p>
        </div>
      </div>
      <div class="related-section g-mt-16">
        <h4 class="g-text-title">[Rule] be Related as Condition</h4>
        <div class="related-items g-flex g-flex-wrap g-gap-8">
          <el-tag v-for="(rule, index) in relatedData.related_rules"
                  :key="index"
                  type="warning"
                  class="g-radius-4"> {{ rule.name }} </el-tag>
          <p v-if="!relatedData.related_rules || relatedData.related_rules.length === 0"
             class="g-text-tail-light"> No related rule </p>
        </div>
      </div>
      <div class="related-section g-mt-16">
        <h4 class="g-text-title">[Derived Parameter] be related as Condition</h4>
        <div class="related-items g-flex g-flex-wrap g-gap-8">
          <el-tag v-for="(derived, index) in relatedData.referenced_by_main_derived"
                  :key="index"
                  class="g-radius-4"> {{ derived.parameter_name }} </el-tag>
          <p v-if="!relatedData.referenced_by_main_derived || relatedData.referenced_by_main_derived.length === 0"
             class="g-text-tail-light"> No related rule </p>
        </div>
      </div>
      <div slot="footer"
           class="g-flex-end g-gap-8">
        <el-button class="global-table-btn btn-type-info"
                   icon="el-icon-circle-close"
                   @click="relatedInfoVisible = false">Close</el-button>
      </div>
    </el-dialog>
    <!-- 删除确认弹窗：复用关联信息弹窗样式 -->
    <el-dialog title="Warning"
               :visible.sync="deleteVisible"
               width="900px"
               :close-on-click-modal="false">
      <span>Confirm to remove the derived parameter: "{{ relatedName }}" ?</span>
      <!-- 展示关联任务 -->
      <div class="related-section g-mt-16">
        <h4 class="g-text-title">[Task] be related as Ordered Parameter</h4>
        <div class="related-items g-flex g-flex-wrap g-gap-8">
          <el-tag v-for="(task, index) in relatedData.related_tasks"
                  :key="index"
                  class="g-radius-4"> {{ task.task_name }} </el-tag>
          <p v-if="!relatedData.related_tasks || relatedData.related_tasks.length === 0"
             class="g-text-tail-light"> No related tasks </p>
        </div>
      </div>
      <!-- 展示关联ACARS -->
      <div class="related-section g-mt-16">
        <h4 class="g-text-title">[ACARS Report] be related as Exceedance Parameter</h4>
        <div class="related-items g-flex g-flex-wrap g-gap-8">
          <el-tag v-for="(acar, index) in relatedData.related_acars"
                  :key="index"
                  type="success"
                  class="g-radius-4"> {{ acar.name }} </el-tag>
          <p v-if="!relatedData.related_acars || relatedData.related_acars.length === 0"
             class="g-text-tail-light"> No related ACARS records </p>
        </div>
      </div>
      <div class="related-section g-mt-16">
        <h4 class="g-text-title">[Rule] be Related as Condition</h4>
        <div class="related-items g-flex g-flex-wrap g-gap-8">
          <el-tag v-for="(rule, index) in relatedData.related_rules"
                  :key="index"
                  type="warning"
                  class="g-radius-4"> {{ rule.name }} </el-tag>
          <p v-if="!relatedData.related_rules || relatedData.related_rules.length === 0"
             class="g-text-tail-light"> No related rule </p>
        </div>
      </div>
      <div class="related-section g-mt-16">
        <h4 class="g-text-title">[Derived Parameter] be related as Condition</h4>
        <div class="related-items g-flex g-flex-wrap g-gap-8">
          <el-tag v-for="(derived, index) in relatedData.referenced_by_main_derived"
                  :key="index"
                  class="g-radius-4"> {{ derived.parameter_name }} </el-tag>
          <p v-if="!relatedData.referenced_by_main_derived || relatedData.referenced_by_main_derived.length === 0"
             class="g-text-tail-light"> No related rule </p>
        </div>
      </div>
      <div slot="footer"
           class="g-flex-end g-gap-8">
        <el-button class="global-table-btn btn-type-info"
                   icon="el-icon-circle-close"
                   @click="deleteVisible = false">Cancel</el-button>
        <el-button class="global-table-btn btn-type-danger"
                   icon="el-icon-delete"
                   @click="confirmDeleteAfterDetail"> Confirm Delete </el-button>
      </div>
    </el-dialog>
  </div>
</template>
<style scoped>
/* 保留必要样式，删除冗余内联和硬编码样式，复用全局工具类 */
.related-section {
  width: 100%;
  padding: 15px;
  background-color: v-bind('$--color - bg - hover');
  /* 绑定全局主题变量，保持调性统一 */
  border-radius: 8px;
  box-sizing: border-box;
}

.related-items {
  min-height: 40px;
  align-items: center;
}

/* 无效行样式：优化为贴合蓝紫主题的低饱和背景，替代原深色硬编码 */
:deep(.invalid-row) {
  background-color: rgba(75, 95, 193, 0.05) !important;
}

/* 补充少量全局工具类未覆盖的贴合样式 */
.g-py-2 {
  padding: 2px 0 !important;
}

.g-bg-white {
  background-color: #fff !important;
}

.g-ml-10 {
  margin-left: 10px !important;
}

.g-mt-16 {
  margin-top: 16px !important;
}

.g-flex-wrap {
  flex-wrap: wrap !important;
}
</style>
<script>
import { getDerivedParameter, updateDerivedParameter, addDerivedParameter, deleteDerivedParameter, getDerivedParameterRelatedModels } from '@/api/parameterDerivedInfo.js'
import { handleDownloadModule } from '@/utils/downloadUtil';
import { getAcarsFormat } from '@/api/acarsFormat'
export default {
  data() {
    return {
      form: {
        selectedItem: '',
        value: ''
      },
      dialogFormVisible: false,
      editing: [],
      loading: false,
      currentlimit: 100,
      currentPage: 1,
      totalItems: 0,
      search: "",
      selectedItems: [],
      relatedName: "",
      generateColumns: [],
      defaultGenerateColumns: [
        { prop: 'parameter_name', label: 'Parameter Name', editable: false },
        { prop: 'calculation_rate', label: 'Calculation Rate', editable: true },
        { prop: 'units', label: 'Units', editable: true },
        { prop: 'encoding', label: 'Encoding', editable: false },
        { prop: 'format_type_display', label: 'Format', editable: false },
        // { prop: 'format_type_key', label: 'Format Key', editable: false },
      ],
      defaultSelectItems: [
        { label: 'Parameter Name', value: 'parameter_name' },
        { label: 'Calculation Frame Offset', value: 'calculation_frame_offset' },
        { label: 'Calculation Rate', value: 'calculation_rate' },
        { label: 'Units', value: 'units' },
        { label: 'Encoding', value: 'encoding', editable: false },
        { value: 'format_type_display', label: 'Format', editable: false },
        // { value: 'format_type_key', label: 'Format Key', editable: false },
      ],
      items: [
        { label: 'Show All', value: 'Show All' },
        // { label: 'Parameter Name', value: 'parameter_name' },
        { label: 'Calculation Frame Offset', value: 'calculation_frame_offset' },
        { label: 'Calculation Rate', value: 'calculation_rate' },
        { label: 'Units', value: 'units' },
        { label: 'Encoding', value: 'encoding' },
        { label: 'Max', value: 'max' },
        { label: 'Min', value: 'min' },
        { label: 'Number of Bits', value: 'number_of_bits' },
        { label: 'Steady State Filter', value: 'steady_state_filter' },
        { label: 'Format', value: 'format_type_display' },

        { label: 'Value Scaling', value: 'value_scaling' },
        { label: 'Recording Data Group', value: 'recording_data_group' },
        { label: 'Display Values', value: 'display_values' },
        // { label: 'Translate Before', value: 'translate_before' },
        // { label: 'Translate After', value: 'translate_after' }
      ],
      // 定义表格列
      columns: [
        { prop: 'parameter_name', label: 'Parameter Name', editable: false },
        { prop: 'calculation_rate', label: 'Calculation Rate', editable: true },
        { prop: 'units', label: 'Units', editable: true },
        { prop: 'encoding', label: 'Encoding', editable: false },
        { prop: 'max', label: 'Max', editable: false },
        { prop: 'min', label: 'Min', editable: false },
        { prop: 'number_of_bits', label: 'Number of Bits', editable: false },
        { prop: 'steady_state_filter', label: 'Steady State Filter', editable: true },
        { prop: 'format_type_display', label: 'Format', editable: false },

        { prop: 'value_scaling', label: 'Value Scaling', editable: false },
        { prop: 'recording_data_group', label: 'Recording Data Group', editable: false },
        { prop: 'display_values', label: 'Display Values', editable: false },
        // { prop: 'translate_before', label: 'Translate Before', editable: false },
        // { prop: 'translate_after', label: 'Translate After', editable: false }
      ],
      parameter_name: '',
      calculation_rate: '',
      units: '',
      encoding: '',
      max: '',
      min: '',
      number_of_bits: '',
      steady_state_filter: '',
      guid: '',
      value_scaling: '',
      record_data_group: '',
      display_values: '',
      translate_before: '',
      translate_after: '',

      limit: 100,
      tableData: [],
      totalNum: 0,

      editing: [],
      currentRow: {},


      filterValues: {},
      relatedInfoVisible: false,
      deleteVisible: false,
      // 存储关联数据
      relatedData: {
        related_tasks: [],
        related_acars: []
      }
    }
  },
  computed: {
    filters() {
      return {
        parameter_name: this.search,
        calculation_rate: this.calculation_rate,
        units: this.units,
        encoding: this.encoding,
        max: this.max,
        min: this.min,
        number_of_bits: this.number_of_bits,
        steady_state_filter: this.steady_state_filter,
        guid: this.guid,
        value_scaling: this.value_scaling,
        record_data_group: this.record_data_group,
        display_values: this.display_values,
        translate_before: this.translate_before,
        translate_after: this.translate_after,
        // project_id: 1,
        project_id: this.$store.getters.project_id,
        page: this.currentPage,
        limit: this.limit
      }
    },
  },
  watch: {
    // 监听整个 inputValues 对象的变化
    filters: {
      handler(newValues) {
        console.log(newValues)
      },
      deep: true // 递归地监听对象的内部值变化
    }
  },
  created() {
    const storedProjectId = sessionStorage.getItem('project_id');
    if (storedProjectId) {
      this.$store.dispatch('user/setProject', storedProjectId);
    }
  },
  async mounted() {
    await Promise.all([
      this.handleCheck('calculation_rate'),
      this.handleCheck('units'),
      this.handleCheck('number_of_bits'),
      this.handleCheck('record_data_group')
    ]);
    await this.derivedParameterLibraryInit()
  },
  methods: {
    async derivedParameterLibraryInit() {


      this.generateColumns = this.defaultGenerateColumns


      // 获取参数数据
      const parameterRes = await getDerivedParameter(this.filters);
      this.tableData = JSON.parse(JSON.stringify(parameterRes.data));
      this.tableData.forEach(() => {
        this.editing.push(JSON.parse(JSON.stringify({})));
        this.totalNum = parameterRes.total;
      });

      // 获取格式数据并转换为字典
      const formatRes = await getAcarsFormat({});
      this.formatTypeDict = formatRes.data.reduce((acc, item) => {
        acc[item.format_type_key] = item.format_type;
        return acc;
      }, {});

      // 处理表格数据，添加格式化后的显示字段
      this.tableData = this.tableData.map(row => ({
        ...row,
        format_type_display: this.formatTypeDict[row.format_type_key]
      }));

    },
    // 其他原有方法...
    tableRowClassName({ row }) {
      // 不符合规则的行添加红色背景类
      return row.validation_status === 'Invalid' ? 'invalid-row' : '';
    },
    // 上传按钮回调：显示未完善提示
    handleUpload() {
      // 使用Element UI的Message组件显示提示
      this.$message({
        message: 'Not yet perfected',
        type: 'warning',
        duration: 2000 // 2秒后自动关闭
      });
    },

    handleDownload() {
      // 调用工具函数，注入Vue实例的方法
      handleDownloadModule({
        projectId: this.$store.getters.project_id, // 项目ID
        module: 'derived',
        showLoading: this.$loading, // 注入加载方法
        showMessage: this.$message // 注入消息提示方法
      });
    },

    async handleCopy(row) {
      // 创建一个新的对象，复制原行数据
      let newRow = {};

      await getDerivedParameter({
        id: row.id
      }).then((res) => {
        newRow = res.data[0]
      })

      // 提取基本名称
      const baseName = newRow.parameter_name; // 假设原始名称是基础名称
      let suffix = 1; // 初始后缀
      let newName = `${baseName}_copy_${suffix}`; // 初始化新名称

      let tmpObj = {
        project_id: this.$store.getters.project_id,
        parameter_name: this.search,
      };
      let allTotalDerivedParameter = []

      await getDerivedParameter(tmpObj).then((res) => {
        if (res.data.length !== 0) {
          allTotalDerivedParameter = JSON.parse(JSON.stringify(res.data))
        } else {
          allTotalDerivedParameter = []
        }
      })

      // 检查是否存在同名项并生成唯一的名称
      while (allTotalDerivedParameter.some(derived => derived.parameter_name == newName)) {
        suffix++; // 如果名称已经存在，则增加后缀数字
        newName = `${baseName}_copy_${suffix}`; // 生成新的名称
      }

      // 修改 newRow 中的 name 属性
      newRow.parameter_name = newName;
      newRow.id = null;
      newRow.guid = null;

      await addDerivedParameter(newRow)
      await this.derivedParameterLibraryInit()
      this.$message({
        type: 'success',
        message: 'Copy successful!'
      });


    },
    handleRowClick(row) {
      this.$router.push({
        path: '/parametersbus/editderivedparameters', query: {
          // rowData: JSON.stringify(row),
          // parameter_name: row.parameter_name,
          id: row.id
        }
      })
    },
    async onSearchChange() {
      this.currentPage = 1
      getDerivedParameter(this.filters).then((res) => {
        this.tableData = JSON.parse(JSON.stringify(res.data))
        this.tableData.forEach(() => {
          this.editing.push(JSON.parse(JSON.stringify({})))
        })

        this.tableData = this.tableData.map(row => ({
          ...row,
          format_type_display: this.formatTypeDict[row.format_type_key]
        }));
        this.totalNum = res.total

      })
    },


    async confirmDeleteAfterDetail() {
      if (!this.currentRow) return;
      this.deleteVisible = false;
      this.isLoading = true;

      try {
        await deleteDerivedParameter(this.currentRow.id);
        // 重新加载数据（与handleDelete中的逻辑相同）
        const res = await getDerivedParameter(this.filters);
        this.tableData = JSON.parse(JSON.stringify(res.data)).map(row => ({
          ...row,
          format_type_display: this.formatTypeDict[row.format_type_key]
        }));
        this.totalNum = res.total;
        this.editing = Array(this.tableData.length).fill({});
        this.generateColumns = this.defaultGenerateColumns;

        this.$message({
          type: 'success',
          message: 'Delete successful!'
        });
      } catch (err) {
        console.error('Delete failed:', err);
        this.$message.error('Delete failed');
      } finally {
        this.isLoading = false;
      }
    },

    navigateToDerivedParameter() {
      this.$router.push({
        path: '/parametersbus/editderivedparameters', query: {
          // rowData: JSON.stringify({ id: -1 }),
          id: -1
        }
      });
    },
    // 查询数据方法
    async fetchData() {
      // 获取参数数据
      const parameterRes = await getDerivedParameter(this.filters);

      this.totalNum = parameterRes.total
      this.tableData = JSON.parse(JSON.stringify(parameterRes.data));

      this.tableData.forEach(() => {
        this.editing.push(JSON.parse(JSON.stringify({})));
        this.totalNum = parameterRes.total;
      });

      // 获取格式数据并转换为字典
      const formatRes = await getAcarsFormat({});
      this.formatTypeDict = formatRes.data.reduce((acc, item) => {
        acc[item.format_type_key] = item.format_type;
        return acc;
      }, {});

      // 处理表格数据，添加格式化后的显示字段
      this.tableData = this.tableData.map(row => ({
        ...row,
        format_type_display: this.formatTypeDict[row.format_type_key]
      }));


    },

    handleEdit(row, column, cell, event) {
      // 根据 column.property 查找自定义的列配置
      const columnConfig = this.columns.find(
        (col) => col.prop === column.property
      )

      if (columnConfig && columnConfig.editable) {
        const rowIndex = this.tableData.indexOf(row)
        this.$set(this.editing[rowIndex], column.property, true)
        // 在下一次 DOM 更新后，聚焦到输入框

        this.$nextTick(() => {
          const inputRef =
            this.$refs['input_' + rowIndex + '_' + column.property]
          if (inputRef && inputRef[0]) {
            inputRef[0].focus()
          }
        })
      }
    },
    stopEditing(row, rowIndex, prop) {
      this.$set(this.editing[rowIndex], prop, false)
      updateDerivedParameter(row)
    },
    async handleView(row) {
      try {
        // 调用接口，传入row.id获取关联数据
        const response = await getDerivedParameterRelatedModels(row.id);

        this.relatedName = row.parameter_name

        // 存储接口返回的关联数据
        this.relatedData = {
          related_tasks: response.data.related_tasks || [],
          related_acars: response.data.related_acars || [],
          related_rules: response.data.related_rules || [],
          referenced_by_main_derived: response.data.referenced_by_main_derived || []
        };

        // 打开弹窗
        this.relatedInfoVisible = true;
      } catch (error) {
        console.error("获取关联信息失败:", error);
        this.$message.error("Failed to load related information");
      }
    },
    async handleDelete(row) {
      try {
        // 调用接口，传入row.id获取关联数据
        const response = await getDerivedParameterRelatedModels(row.id);
        this.currentRow = row

        this.relatedName = row.parameter_name

        // 存储接口返回的关联数据
        this.relatedData = {
          related_tasks: response.data.related_tasks || [],
          related_acars: response.data.related_acars || [],
          related_rules: response.data.related_rules || [],
          referenced_by_main_derived: response.data.referenced_by_main_derived || []
        };

        // 打开弹窗
        this.deleteVisible = true;
      } catch (error) {
        console.error("获取关联信息失败:", error);
        this.$message.error("Failed to load related information");
      }

      // this.$confirm(`Confirm to remove the derived parameter: ${row.parameter_name}?`, 'Warning', {
      //   confirmButtonText: 'Confirm',
      //   cancelButtonText: 'Cancel',
      //   type: 'warning'
      // }).then(async () => {
      //   await deleteDerivedParameter(row.id)
      //   getDerivedParameter(this.filters).then((res) => {
      //     this.tableData = JSON.parse(JSON.stringify(res.data))
      //     this.tableData.forEach(() => {
      //       this.editing.push(JSON.parse(JSON.stringify({})))
      //       this.totalNum = res.total
      //     })

      //     this.tableData = this.tableData.map(row => ({
      //       ...row,
      //       format_type_display: this.formatTypeDict[row.format_type_key]
      //     }));
      //   })
      //   this.generateColumns = this.defaultGenerateColumns

      //   this.$message({
      //     type: 'success',
      //     message: 'Delete successd!'
      //   })
      // }).catch(err => { console.error(err) })

    },
    async handleLoading(time) {
      this.loading = true
      setTimeout(() => {
        this.loading = false
      }, time)
    },

    async handleColumn() {
      await this.handleLoading(1000)
      this.generateColumns = this.columns.filter((item1) =>
        this.selectedItems.some((item2) => item1.prop === item2)
      )
      this.generateColumns.unshift({
        prop: 'parameter_name',
        label: 'Parameter Name',
        editable: false
      })
      this.$nextTick(() => {
        this.$refs.parameterBus.doLayout()
      })
      // 筛选后需要重新加载数据（补充缺失逻辑）
      this.loading = true
      await this.fetchData()
      this.loading = false
      return
    },

    handleCheck(value) {
      const index = this.selectedItems.indexOf(value)
      if (value == 'Show All') {
        if (index === -1) {
          this.selectedItems = this.items.filter(item => item.value !== 'Show All').map(x => x.value);
        } else {
          this.selectedItems = []
        }
        this.handleColumn()
      }
      if (index === -1) {
        this.selectedItems.push(value)
      } else {
        this.selectedItems.splice(index, 1)
      }
      this.handleColumn()
    },
    handleSelectChange() {
      this.selectedItems = [...this.selectedItems]
    },

    async handleSizeChange(val) {
      this.limit = val
      this.loading = true
      await this.fetchData()
      this.loading = false
    },
    async handleCurrentChange(val) {
      this.currentPage = val
      this.loading = true
      await this.fetchData()
      this.loading = false
    },
    startEditing(row, rowIndex, prop) {
      // 初始化编辑状态
      if (!this.editing[rowIndex]) {
        this.$set(this.editing, rowIndex, {});
      }
      this.$set(this.editing[rowIndex], prop, true);
    }
  }
}
</script>

<template>
  <!-- 唯一根容器，解决Vue 2单根元素限制 -->
  <div class="page-root">
    <!-- 全局卡片容器：阴影已加深，标题自动适配加粗加大 -->
    <div class="global-card">
      <!-- 全局卡片头部：左侧icon+标题（自动加粗加大），右侧操作组件 -->
      <div class="global-card-header">
        <div class="card-header-left">
          <!-- icon：自动加大，带轻微阴影 -->
          <i class="el-icon-s-grid card-icon"></i>
          <!-- 卡片标题：自动加粗加大（18px/600权重），带高级字间距 -->
          <h3 class="card-title">BUS PARAMETERS</h3>
          <el-row class="g-my-10">
            <el-col :span="24"> <!-- 调整为24列，适配卡片内容宽度 -->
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
                  <div class="global-option-content"
                       @click.stop>
                    <el-checkbox :value="selectedItems.includes(item.value)"
                                 @change="handleCheck(item.value)"> {{ item.label }} </el-checkbox>
                  </div>
                </el-option>
              </el-select>
            </el-col>
          </el-row>
        </div>
        <div class="card-header-right">
          <!-- 下载按钮：使用新增的晶莹剔透全局样式 -->
          <el-button class="global-btn-crystal"
                     icon="el-icon-download"
                     @click="handleDownload" />
        </div>
      </div>
      <!-- 全局卡片内容：包裹原页面核心内容 -->
      <div class="global-card-body">
        <el-row>
          <el-row>
            <el-table ref="parameterBus"
                      v-loading="loading"
                      element-loading-text="Loading..."
                      :data="tableData"
                      class="g-w-100"
                      height="73vh"
                      @cell-dblclick="handleEdit">
              <el-table-column v-for="(column, index) in generateColumns"
                               :key="column.prop"
                               :prop="column.prop"
                               :label="column.label"
                               :min-width="index == 0 ? '400px' : '150px'"
                               align="center"
                               header-align="center">
                <template v-slot:header>
                  <div class="g-flex-center">
                    <span>{{ column.label }}</span>
                    <div class="g-flex-center">
                      <el-input v-if="index == 0"
                                v-model="search"
                                size="mini"
                                placeholder="Search"
                                @input="onSearchChange"
                                class="g-mx-10"><template #prefix>
                          <i class="el-icon-search property-form-icon input-prefix-icon"></i>
                        </template></el-input>
                      <el-tooltip class="item"
                                  effect="light"
                                  content="Sort">
                        <i v-if="index == 0"
                           class="el-icon-sort"
                           @click="toggleSort(column.prop)"
                           style="cursor: pointer;"></i>
                      </el-tooltip>
                    </div>
                  </div>
                </template>
                <template v-slot:scope>
                  <!-- 1. 处理 parameter_name 列：仅添加红色感叹号 -->
                  <div v-if="column.prop === 'parameter_name'">
                    <el-tooltip v-if="scope.row.validation_status === 'Invalid'"
                                effect="dark"
                                :content="scope.row.validation_error || '参数位数不符合格式要求'"
                                placement="top"
                                :enterable="false">
                      <div>
                        <span v-if="scope.row.validation_status === 'Invalid'"
                              class="g-text-danger"
                              style="margin-right: 4px;"> ⚠️ </span>
                        <span v-if="!editing[scope.$index][column.prop]">
                          <span v-if="!column.editable"> {{ scope.row[column.prop] || '-' }} </span>
                          <span v-else
                                @click="startEditing(scope.row, scope.$index, column.prop)">
                            {{ scope.row[column.prop] || '-' }} </span>
                        </span>
                        <el-input v-if="column.editable && editing[scope.$index][column.prop]"
                                  :ref="'input_' + scope.$index + '_' + column.prop"
                                  v-model="scope.row[column.prop]"
                                  size="mini"
                                  @blur="stopEditing(scope.row, scope.$index, column.prop)" />
                      </div>
                    </el-tooltip>
                    <div v-else>
                      <span v-if="!editing[scope.$index][column.prop]">
                        <span v-if="!column.editable"> {{ scope.row[column.prop] || '-' }} </span>
                        <span v-else
                              @click="startEditing(scope.row, scope.$index, column.prop)">
                          {{ scope.row[column.prop] || '-' }} </span>
                      </span>
                      <el-input v-if="column.editable && editing[scope.$index][column.prop]"
                                :ref="'input_' + scope.$index + '_' + column.prop"
                                v-model="scope.row[column.prop]"
                                size="mini"
                                @blur="stopEditing(scope.row, scope.$index, column.prop)" />
                    </div>
                  </div>
                  <!-- 2. 处理 format_type_display 和 number_of_bits 列：替换为全局错误背景样式 -->
                  <div v-else-if="['format_type_display', 'number_of_bits'].includes(column.prop)">
                    <el-tooltip v-if="scope.row.validation_status === 'Invalid'"
                                effect="dark"
                                :content="scope.row.validation_error || '参数位数不符合格式要求'"
                                placement="top"
                                :enterable="false">
                      <div class="global-error-bg">
                        <template v-if="column.prop === 'acquired'">
                          <el-checkbox :value="isAcquiredChecked(scope.row)"
                                       :disabled="!column.editable"
                                       @change="updateAcquiredStatus(scope.row, scope.$index, column.prop, $event)"></el-checkbox>
                        </template>
                        <template v-else>
                          <span v-if="!editing[scope.$index][column.prop]">
                            <span v-if="!column.editable"> {{ scope.row[column.prop] || '-' }} </span>
                            <span v-else
                                  @click="startEditing(scope.row, scope.$index, column.prop)">
                              {{ scope.row[column.prop] || '-' }} </span>
                          </span>
                          <el-input v-if="column.editable && editing[scope.$index][column.prop]"
                                    :ref="'input_' + scope.$index + '_' + column.prop"
                                    v-model="scope.row[column.prop]"
                                    size="mini"
                                    @blur="stopEditing(scope.row, scope.$index, column.prop)"
                                    class="g-bg-white" />
                        </template>
                      </div>
                    </el-tooltip>
                    <div v-else>
                      <template v-if="column.prop === 'acquired'">
                        <el-checkbox :value="isAcquiredChecked(scope.row)"
                                     :disabled="!column.editable"
                                     @change="updateAcquiredStatus(scope.row, scope.$index, column.prop, $event)"></el-checkbox>
                      </template>
                      <template v-else>
                        <span v-if="!editing[scope.$index][column.prop]">
                          <span v-if="!column.editable"> {{ scope.row[column.prop] || '-' }} </span>
                          <span v-else
                                @click="startEditing(scope.row, scope.$index, column.prop)">
                            {{ scope.row[column.prop] || '-' }} </span>
                        </span>
                        <el-input v-if="column.editable && editing[scope.$index][column.prop]"
                                  :ref="'input_' + scope.$index + '_' + column.prop"
                                  v-model="scope.row[column.prop]"
                                  size="mini"
                                  @blur="stopEditing(scope.row, scope.$index, column.prop)" />
                      </template>
                    </div>
                  </div>
                  <!-- 3. 其他列：无特殊样式（保持原有逻辑） -->
                  <div v-else>
                    <template v-if="column.prop === 'acquired'">
                      <el-checkbox :value="isAcquiredChecked(scope.row)"
                                   :disabled="!column.editable"
                                   @change="updateAcquiredStatus(scope.row, scope.$index, column.prop, $event)"></el-checkbox>
                    </template>
                    <template v-else>
                      <span v-if="!editing[scope.$index][column.prop]">
                        <span v-if="!column.editable"> {{ scope.row[column.prop] || '-' }} </span>
                        <span v-else
                              @click="startEditing(scope.row, scope.$index, column.prop)">
                          {{ scope.row[column.prop] || '-' }} </span>
                      </span>
                      <el-input v-if="column.editable && editing[scope.$index][column.prop]"
                                :ref="'input_' + scope.$index + '_' + column.prop"
                                v-model="scope.row[column.prop]"
                                size="mini"
                                @blur="stopEditing(scope.row, scope.$index, column.prop)" />
                    </template>
                  </div>
                </template>
              </el-table-column>
            </el-table>
          </el-row>
        </el-row>
      </div>
    </div>
    <!-- 全局悬浮页尾：阴影已加深，圆角保留 -->
    <div class="global-page-tail-right">
      <div class="tail-content-wrapper">
        <div class="tail-left-content">
        </div>
        <div class="tail-btn-group">
          <el-pagination background
                         layout="total, sizes, prev, pager, next, jumper"
                         :total="totalNum"
                         :page-size="currentlimit"
                         :page-sizes="[20, 50, 100, 200]"
                         :current-page.sync="currentPage"
                         @size-change="handleSizeChange"
                         @current-change="handleCurrentChange" />
        </div>
      </div>
    </div>
    <!-- 弹窗组件：保持原有逻辑 -->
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
           class="dialog-footer">
        <el-button>cancel</el-button>
        <el-button type="primary">confirm</el-button>
      </div>
    </el-dialog>
  </div>
</template>
<style scoped>
.label-descript {
  display: none;
}

.dialog-footer {
  display: flex;
  justify-content: center;
  gap: 16px;
}


.page-root {
  width: 100%;
  min-height: 93vh;
}


::v-deep .g-text-danger {
  color: $--color-danger !important;
}

::v-deep .g-bg-white {
  background-color: $--color-bg-container !important;
}
</style>
<script>
import { getParameter, updateParameter } from '@/api/parameterInfo.js'
import { handleDownloadModule } from '@/utils/downloadUtil';
import { getAcarsFormat } from '@/api/acarsFormat'
import { directXmlGeneration } from '@/api/project'

export default {
  data() {
    return {
      form: {
        selectedItem: '',
        value: ''
      },
      selectedModule: 'bus',
      dialogFormVisible: false,
      editing: [],
      loading: false,
      search: "",
      currentlimit: 100,
      currentPage: 1,
      totalItems: 0,
      selectedItems: [],
      tableData: [],
      generateColumns: [],
      defaultGenerateColumns: [

        { prop: 'parameter_name', label: 'Parameter Name', editable: false },
        { prop: 'acquired', label: 'Acquired', editable: true },
        { prop: 'sample_frame', label: 'Sample Frame', editable: true },
        { prop: 'sample_rate', label: 'Sample Rate', editable: true },
        { prop: 'units', label: 'Units', editable: false },
        { prop: 'updated_timeout', label: 'Updated Timeout', editable: true },
        { prop: 'record_rate', label: 'Record Rate', editable: true },
        { prop: 'format_type_display', label: 'Format', editable: false },
        { prop: 'recording_data_group', label: 'Record Data Group', editable: true },

        // { prop: 'format_type_key', label: 'Format Key', editable: false },
      ],
      defaultSelectItems: [
        { label: 'Acquired', value: 'Acquired' },
        { label: 'Sample Frame', value: 'Sample Frame' },
        { label: 'Sample Rate', value: 'Sample Rate' },
        { label: 'Updated Timeout', value: 'Updated Timeout' },
        { label: 'Record Rate', value: 'Record Rate' },
        { value: 'format_type_display', label: 'Format' },
        { label: 'Record Data Group', value: 'Record Data Group' },

        // { value: 'format_type_key', label: 'Format Key' },
      ],
      items: [
        { label: 'Show All', value: 'Show All' },
        { label: 'Acquired', value: 'Acquired' },
        { label: 'Sample Frame', value: 'Sample Frame' },
        { label: 'Sample Rate', value: 'Sample Rate' },
        { label: 'Units', value: 'Units' },
        { label: 'Updated Timeout', value: 'Updated Timeout' },
        { label: 'Record Rate', value: 'Record Rate' },
        { label: 'Record Data Group', value: 'Record Data Group' },
        { label: 'Encoding', value: 'Encoding' },
        { label: 'Scale Factor', value: 'Scale Factor' },
        { label: 'Min', value: 'Min' },
        { label: 'Max', value: 'Max' },
        { label: 'Format', value: 'Format' },
        { label: 'Number of Bits', value: 'Number of Bits' },
        { label: 'Word in Message', value: 'Word in Message' },
        { label: 'ATA', value: 'ATA' },
        { label: 'One State', value: 'One State' }, // 补充1态配置字段
        { label: 'Zero State', value: 'Zero State' }, // 补充零态配置字段
        { label: 'Full Scale Min', value: 'Full Scale Min' }, // 补充满量程最小值
        { label: 'Full Scale Max', value: 'Full Scale Max' }, // 补充满量程最大值
        { label: 'LSB Resolution', value: 'LSB Resolution' }, // 补充最低有效位分辨率
        { label: 'Field Label', value: 'Field Label' }, // 补充字段标签
        { label: 'Notes', value: 'Notes' }, // 补充备注信息
        { label: 'Min Transmission Interval', value: 'Min Transmission Interval' }, // 补充最小传输间隔
        { label: 'Published Latency', value: 'Published Latency' }, // 补充发布延迟
        { label: 'Coded Set', value: 'Coded Set' }, // 可选：补充大文本编码集合（按需添加）

      ],
      columns: [
        // 1. 保留前端原有且后端存在的字段（维持可编辑配置）
        { prop: 'parameter_name', label: 'Parameter Name', editable: false },
        { prop: 'acquired', label: 'Acquired', editable: true },
        { prop: 'sample_frame', label: 'Sample Frame', editable: true },
        { prop: 'sample_rate', label: 'Sample Rate', editable: true },
        { prop: 'units', label: 'Units', editable: false },
        { prop: 'updated_timeout', label: 'Updated Timeout', editable: true },
        { prop: 'record_rate', label: 'Record Rate', editable: true },
        { prop: 'recording_data_group', label: 'Record Data Group', editable: true }, // 已修正字段名（原record_data_group→recording_data_group）
        { prop: 'encoding', label: 'Encoding', editable: false },
        { prop: 'scale_factor', label: 'Scale Factor', editable: false },
        { prop: 'min', label: 'Min', editable: false },
        { prop: 'max', label: 'Max', editable: false },
        // { prop: 'format_type_key', label: 'Format Key', editable: false },
        { prop: 'format_type_display', label: 'Format', editable: false },
        { prop: 'number_of_bits', label: 'Number of Bits', editable: false },
        { prop: 'word_in_message', label: 'Word in Message', editable: false },
        { prop: 'ATA', label: 'ATA', editable: false },

        { prop: 'one_state', label: 'One State', editable: false }, // 状态配置字段，支持编辑（若前端有状态修改需求）
        { prop: 'zero_state', label: 'Zero State', editable: false }, // 零态配置字段，支持编辑（与one_state配套）
        { prop: 'full_scale_rng_min', label: 'Full Scale Min', editable: false }, // 满量程最小值，参数精度配置
        { prop: 'full_scale_rng_max', label: 'Full Scale Max', editable: false }, // 满量程最大值，与full_scale_rng_min配套
        { prop: 'lsb_res', label: 'LSB Resolution', editable: false }, // 最低有效位分辨率，参数精度相关
        { prop: 'label', label: 'Field Label', editable: false }, // 字段显示标签，支持自定义编辑
        { prop: 'notes', label: 'Notes', editable: false }, // 备注信息，支持编辑补充说明
        { prop: 'transmission_interval_minimum', label: 'Min Transmission Interval', editable: false }, // 最小传输间隔，底层配置
        { prop: 'published_latency', label: 'Published Latency', editable: false }, // 发布延迟，数据传输性能相关
        { prop: 'coded_set', label: 'Coded Set', editable: false }, // 可选：大文本编码集合（若前端需展示复杂配置，可添加；否则暂不加入，避免渲染压力）

      ],
      parameter_name: '',
      acquired: '',
      sample_frame: '',
      sample_rate: '',
      units: '',
      updated_timeout: '',
      record_rate: '',
      recording_data_group: '',
      encoding: '',
      base_type: '',
      scale_factor: '',
      min: '',
      max: '',
      format_type_key: '',
      number_of_bits: '',
      start_bit: '',
      word_in_message: '',
      ATA: '',
      bus: '',
      producer: '',
      tableData: [],
      sort_order: 'asc',
      totalNum: 0,
      editing: [],
      formatTypeDict: {}
    }
  },
  computed: {
    filters() {
      return {
        parameter_name: this.search,
        acquired: this.acquired,
        sample_frame: this.sample_frame,
        sample_rate: this.sample_rate,
        units: this.units,
        updated_timeout: this.updated_timeout,
        record_rate: this.record_rate,
        recording_data_group: this.recording_data_group,
        encoding: this.encoding,
        base_type: this.base_type,
        scale_factor: this.scale_factor,
        min: this.min,
        max: this.max,
        format_type_key: this.format_type_key,
        number_of_bits: this.number_of_bits,
        start_bit: this.start_bit,
        word_in_message: this.word_in_message,
        ATA: this.ATA,
        bus: this.bus,
        producer: this.producer,
        project_id: this.$store.getters.project_id,
        page: this.currentPage,
        limit: this.currentlimit,
        sort_order: this.sort_order,
        sort_parameter: "parameter_name"
      }
    }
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
    try {
      // 并行执行多个检查操作
      await Promise.all([
        this.handleCheck('Acquired'),
        this.handleCheck('Sample Frame'),
        this.handleCheck('Sample Rate'),
        this.handleCheck('Units'),
        this.handleCheck('Updated Timeout'),
        this.handleCheck('Record Rate'),
        this.handleCheck('Record Data Group'),
        this.handleCheck('Format')
      ]);

      this.generateColumns = this.defaultGenerateColumns;

      const columns = this.generateColumns
        ? this.generateColumns.map(item => item.prop) // 遍历每个对象，取 prop 属性
        : []; // 若 generateColumns 不存在，默认空数组

      const newFilters = {
        ...this.filters, // 复制原 filters 的所有属性
        columns: columns // 新增 columns 参数
      };

      // 获取参数数据
      const parameterRes = await getParameter(newFilters);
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

    } catch (error) {
      console.error('数据加载失败:', error);
      // 这里可以添加错误处理逻辑，如显示错误提示
    }
  },
  methods: {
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
        module: 'bus',
        showLoading: this.$loading,
        showMessage: this.$message
      });
    },

    async fetchData() {
      const columns = this.generateColumns
        ? this.generateColumns.map(item => item.prop) // 遍历每个对象，取 prop 属性
        : []; // 若 generateColumns 不存在，默认空数组

      const newFilters = {
        ...this.filters, // 复制原 filters 的所有属性
        columns: columns // 新增 columns 参数
      };

      // 获取参数数据
      const parameterRes = await getParameter(newFilters);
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


    async onSearchChange() {
      this.currentPage = 1

      const columns = this.generateColumns
        ? this.generateColumns.map(item => item.prop) // 遍历每个对象，取 prop 属性
        : [];

      const newFilters = {
        ...this.filters, // 复制原 filters 的所有属性
        columns: columns // 新增 columns 参数
      };

      getParameter(newFilters).then((res) => {
        this.tableData = JSON.parse(JSON.stringify(res.data))
        this.tableData.forEach(() => {
          this.editing.push(JSON.parse(JSON.stringify({})))
        })
        this.tableData = res.data.map(row => ({
          ...row,
          format_type_display: this.formatTypeDict[row.format_type_key]
        }));
        this.totalNum = res.total

      })
    },

    // 判断acquired是否等于1
    isAcquiredChecked(row) {
      return row.acquired === 1;
    },

    // 更新acquired状态
    updateAcquiredStatus(row, rowIndex, prop, checked) {
      row.acquired = checked ? 1 : 0;
      updateParameter(row)
    },

    toggleSort(prop) {


      if (this.sort_order == 'asc') {
        this.sort_order = 'desc';
      } else {
        this.sort_order = 'asc';
      }

      // this.filters.sort_order = "asc"
      this.filters.sort_parameter = prop

      const columns = this.generateColumns
        ? this.generateColumns.map(item => item.prop) // 遍历每个对象，取 prop 属性
        : [];

      const newFilters = {
        ...this.filters, // 复制原 filters 的所有属性
        columns: columns // 新增 columns 参数
      };
      getParameter(newFilters).then((res) => {
        this.tableData = JSON.parse(JSON.stringify(res.data))
        this.tableData.forEach(() => {
          this.editing.push(JSON.parse(JSON.stringify({})))
          this.totalNum = res.total
        })

        this.tableData = res.data.map(row => ({
          ...row,
          format_type_display: this.formatTypeDict[row.format_type_key]
        }));
      })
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
    startEditing(row, rowIndex, prop) {
      // 初始化编辑状态
      if (!this.editing[rowIndex]) {
        this.$set(this.editing, rowIndex, {});
      }
      this.$set(this.editing[rowIndex], prop, true);
    },
    stopEditing(row, rowIndex, prop) {
      this.$set(this.editing[rowIndex], prop, false)
      updateParameter(row)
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
        this.selectedItems.some((item2) => item1.label === item2)
      )

      this.generateColumns.unshift({
        prop: 'parameter_name',
        label: 'Parameter Name',
        editable: false
      })
      this.$nextTick(() => {
        this.$refs.parameterBus.doLayout()
      })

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
    async handleSelectChange() {
      // Prevent changes when clicking on the option outside of checkboxn
      this.selectedItems = [...this.selectedItems]
      this.loading = true
      await this.fetchData()
      this.loading = false

    },

    async handleSizeChange(val) {
      this.currentlimit = val
      this.loading = true
      await this.fetchData()
      this.loading = false
    },
    async handleCurrentChange(val) {
      this.currentPage = val
      this.loading = true
      await this.fetchData()
      this.loading = false
    }
  }
}
</script>

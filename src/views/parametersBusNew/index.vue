<template>
  <el-row style="margin-left: 10px; margin-right: 10px">
    <el-row style="margin-top: 10px; margin-bottom: 10px">
      <el-col :span="22">
        <el-select v-model="selectedItems"
                   placeholder="Please Select"
                   multiple
                   collapse-tags
                   style="width: 300px"
                   @change="handleSelectChange">
          <el-option v-for="item in items"
                     :key="item.value"
                     :label="item.label"
                     :value="item.value"
                     :disabled="true">
            <div class="option-content"
                 @click.stop>
              <el-checkbox :value="selectedItems.includes(item.value)"
                           @change="handleCheck(item.value)"> {{ item.label }} </el-checkbox>
            </div>
          </el-option>
        </el-select>
      </el-col>
      <el-col :span="2">
        <div style="display: flex; align-items: center;justify-content: flex-end;">
          <el-button type="info"
                     icon="el-icon-upload2"
                     circle />
          <el-button type="info"
                     icon="el-icon-download"
                     circle />
        </div>
      </el-col>
    </el-row>
    <el-row>
      <el-table ref="parameterBus"
                v-loading="loading"
                element-loading-text="Loading..."
                :data="tableData"
                style="width: 100%; table-layout: fixed; z-index: 0;"
                height="80vh"
                @cell-dblclick="handleEdit">
        <el-table-column v-for="(column, index) in generateColumns"
                         :key="column.prop"
                         :prop="column.prop"
                         :label="column.label"
                         :min-width="index == 0 ? '400px' : '150px'"
                         align="center"
                         header-align="center">
          <template v-slot:header>
            <div style="display: flex; align-items: center; justify-content: center;">
              <span>{{ column.label }}</span>
              <div style="display: flex; align-items: center;">
                <el-input v-if="index == 0"
                          v-model="search"
                          size="mini"
                          placeholder="Search"
                          @input="onSearchChange"
                          style="margin-left: 10px;" />
                <el-tooltip class="item"
                            effect="light"
                            content="Sort">
                  <i v-if="index == 0"
                     class="el-icon-sort"
                     @click="toggleSort(column.prop)"
                     style="margin-left: 10px; cursor: pointer;"></i>
                </el-tooltip>
              </div>
            </div>
          </template>
          <template v-slot="scope">
            <div>
              <template v-if="column.prop === 'acquired'">
                <el-checkbox :value="isAcquiredChecked(scope.row)"
                             :disabled="!column.editable"
                             @change="updateAcquiredStatus(scope.row, scope.$index, column.prop, $event)"></el-checkbox>
              </template>
              <template v-else>
                <span v-if="!editing[scope.$index][column.prop]">
                  <span v-if="!column.editable"> {{ scope.row[column.prop] }} <!-- 不可编辑时显示原数据 -->
                  </span>
                  <span v-else
                        @click="startEditing(scope.row, scope.$index, column.prop)"> {{ scope.row[column.prop] }}
                  </span>
                </span>
                <!-- 输入框 -->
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
    <!-- 分页 -->
    <el-row class="pageTail">
      <el-col :span="22">
        <el-pagination background
                       layout="total, sizes, prev, pager, next, jumper"
                       :total="totalNum"
                       :page-size="currentlimit"
                       :page-sizes="[20, 50, 100, 200]"
                       :current-page.sync="currentPage"
                       @size-change="handleSizeChange"
                       @current-change="handleCurrentChange" />
      </el-col>
      <!-- <el-col :span="2">
        <el-button type="primary"
                   @click="dialogFormVisible = true">Edit</el-button>
      </el-col> -->
    </el-row>
    <el-dialog width="500px"
               title="Edit"
               :visible.sync="dialogFormVisible">
      <el-form :model="form">
        <el-form-item label="type"
                      label-width="100px">
          <el-select placeholder="Please Select"
                     multiple
                     collapse-tags
                     style="width: 250px">
            <el-option v-for="item in defaultSelectItems"
                       :key="item.value"
                       :label="item.label"
                       :value="item.value" />
          </el-select>
        </el-form-item>
        <el-form-item label="value"
                      label-width="100px">
          <el-input v-model="form.name"
                    style="width: 200px"
                    autocomplete="off" />
        </el-form-item>
      </el-form>
      <div slot="footer"
           class="dialog-footer">
        <el-button>cancel</el-button>
        <el-button type="primary">confirm</el-button>
      </div>
    </el-dialog>
  </el-row>
</template>
<script>
import { getParameter, updateParameter } from '@/api/parameterInfo.js'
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
        { prop: 'record_data_group', label: 'Record Data Group', editable: true },
        { prop: 'format_type_display', label: 'Display Format', editable: false },
        // { prop: 'format_type_key', label: 'Format Key', editable: false },
      ],
      defaultSelectItems: [
        { label: 'Acquired', value: 'Acquired' },
        { label: 'Sample Frame', value: 'Sample Frame' },
        { label: 'Sample Rate', value: 'Sample Rate' },
        { label: 'Updated Timeout', value: 'Updated Timeout' },
        { label: 'Record Rate', value: 'Record Rate' },
        { label: 'Record Data Group', value: 'Record Data Group' },
        { value: 'format_type_display', label: 'Display Format' },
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
        { label: 'Base Type', value: 'Base Type' },
        { label: 'Scale Factor', value: 'Scale Factor' },
        { label: 'Min', value: 'Min' },
        { label: 'Max', value: 'Max' },
        { label: 'Display Format', value: 'Display Format' },
        { label: 'Number of Bits', value: 'Number of Bits' },
        { label: 'Start Bit', value: 'Start Bit' },
        { label: 'Word in Message', value: 'Word in Message' },
        { label: 'ATA', value: 'ATA' },
        { label: 'Bus', value: 'Bus' },
        { label: 'Producer', value: 'Producer' }
      ],
      // 定义表格列
      columns: [
        { prop: 'parameter_name', label: 'Parameter Name', editable: false },
        { prop: 'acquired', label: 'Acquired', editable: true },
        { prop: 'sample_frame', label: 'Sample Frame', editable: true },
        { prop: 'sample_rate', label: 'Sample Rate', editable: true },
        { prop: 'units', label: 'Units', editable: false },
        { prop: 'updated_timeout', label: 'Updated Timeout', editable: true },
        { prop: 'record_rate', label: 'Record Rate', editable: true },
        {
          prop: 'record_data_group',
          label: 'Record Data Group',
          editable: true
        },
        { prop: 'encoding', label: 'Encoding', editable: false },
        { prop: 'base_type', label: 'Base Type', editable: false },
        { prop: 'scale_factor', label: 'Scale Factor', editable: false },
        { prop: 'min', label: 'Min', editable: false },
        { prop: 'max', label: 'Max', editable: false },
        { prop: 'format_type_display', label: 'Display Format', editable: false },
        { prop: 'format_type_key', label: 'Format Key', editable: false },
        { prop: 'number_of_bits', label: 'Number of Bits', editable: false },
        { prop: 'start_bit', label: 'Start Bit', editable: false },
        { prop: 'word_in_message', label: 'Word in Message', editable: false },
        { prop: 'ATA', label: 'ATA', editable: false },
        { prop: 'bus', label: 'Bus', editable: false },
        { prop: 'producer', label: 'Producer', editable: false }
      ],
      parameter_name: '',
      acquired: '',
      sample_frame: '',
      sample_rate: '',
      units: '',
      updated_timeout: '',
      record_rate: '',
      record_data_group: '',
      encoding: '',
      base_type: '',
      scale_factor: '',
      min: '',
      max: '',
      diaplay_format: '',
      number_of_bits: '',
      start_bit: '',
      word_in_message: '',
      ATA: '',
      bus: '',
      producer: '',
      tableData: [],
      totalNum: 100,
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
        record_data_group: this.record_data_group,
        encoding: this.encoding,
        base_type: this.base_type,
        scale_factor: this.scale_factor,
        min: this.min,
        max: this.max,
        diaplay_format: this.diaplay_format,
        number_of_bits: this.number_of_bits,
        start_bit: this.start_bit,
        word_in_message: this.word_in_message,
        ATA: this.ATA,
        bus: this.bus,
        producer: this.producer,
        project_id: this.$store.getters.project_id,
        page: this.currentPage,
        limit: this.currentlimit,
        sort_order: "",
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
    const storedProjectId = localStorage.getItem('project_id');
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
        this.handleCheck('Updated Timeout'),
        this.handleCheck('Record Rate'),
        this.handleCheck('Record Data Group')
      ]);

      this.generateColumns = this.defaultGenerateColumns;

      // 获取参数数据
      const parameterRes = await getParameter(this.filters);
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
    // 查询数据方法
    async fetchData() {
      await getParameter(this.filters).then((res) => {
        this.totalNum = res.total
        this.tableData = res.data.map(row => ({
          ...row,
          format_type_display: this.formatTypeDict[row.format_type_key]
        }));
      })
    },


    async onSearchChange() {
      this.currentPage = 1
      getParameter(this.filters).then((res) => {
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
      // 可以在这里添加额外的业务逻辑，比如保存到服务器
      console.log(`Acquired状态更新为: ${row.acquired}`);
      updateParameter(row)

    },

    toggleSort(prop) {
      console.log(prop)

      if (this.filters.sort_order == '') {
        this.filters.sort_order = 'asc';
      } else if (this.filters.sort_order == 'asc') {
        this.filters.sort_order = 'desc';
      } else {
        this.filters.sort_order = '';
      }

      // this.filters.sort_order = "asc"
      this.filters.sort_parameter = prop

      getParameter(this.filters).then((res) => {
        this.tableData = JSON.parse(JSON.stringify(res.data))
        this.tableData.forEach(() => {
          this.editing.push(JSON.parse(JSON.stringify({})))
          this.totalNum = res.total
        })

        this.tableData = res.data.map(row => ({
          ...row,
          format_type_display: this.formatTypeDict[row.format_type_key]
        }));
        console.log("this.tableData?", this.tableData)
      })

      this.generateColumns = this.defaultGenerateColumns
      console.log("this.generateColumns:", this.generateColumns)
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
        editable: true
      })
      this.$nextTick(() => {
        this.$refs.parameterBus.doLayout()
      })
      return
    },

    handleCheck(value) {
      const index = this.selectedItems.indexOf(value)
      if (value == 'Show All') {
        if (index === -1) {
          this.selectedItems = this.items.map((x) => x.value) // 确保 map 函数返回值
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
      // Prevent changes when clicking on the option outside of checkboxn
      this.selectedItems = [...this.selectedItems]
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
<style scoped>
.option-content {
  display: flex;
  align-items: center;
}

.margin-top {
  margin-top: -20px;
  margin-bottom: 10px;
  font-weight: 300;
}

.label-descript {
  display: none;
}

.pageTail {
  display: flex;
  position: fixed;
  /* 使用 fixed 而不是 absolute */
  background-color: white;
  bottom: 0;
  /* 使框固定在底部 */
  padding: 1vh;
  /* 可以根据需要调节内边距 */
  width: 100%;
  /* 100% 宽度 */
  height: 7vh;
  /* 固定高度，可以根据需要调整 */
  z-index: 100;
  /* 确保在其他元素之上 */
  border-top: 1px solid #ddd;
  /* 上边框样式 */
  box-sizing: border-box;
  /* 确保 padding 和 border 包含在总高度内 */
}
</style>

<template>
  <el-row style="margin-left: 10px; margin-right: 10px">
    <el-row style="margin-top: 10px; margin-bottom: 10px">
      <el-col :span="4">
        <el-button type="primary"
                   size="mini"
                   @click="navigateToDerivedParameter"> New Derived Parameter </el-button>
      </el-col>
      <el-col :span="18">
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
                         :min-width="'220px'"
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
                </el-tooltip>
              </div>
            </div>
          </template>
          <template v-slot="scope">
            <div>
              <div v-if="!editing[scope.$index][column.prop]">
                <!-- 判断当前列是否可编辑 -->
                <span v-if="!column.editable"> {{ scope.row[column.prop] }} </span>
                <span v-else
                      @click="startEditing(scope.row, scope.$index, column.prop)"> {{ scope.row[column.prop] }} </span>
              </div>
              <el-input v-if="column.editable && editing[scope.$index][column.prop]"
                        :ref="'input_' + scope.$index + '_' + column.prop"
                        v-model="scope.row[column.prop]"
                        size="mini"
                        @blur="stopEditing(scope.row, scope.$index, column.prop)" />
            </div>
          </template>
        </el-table-column>
        <el-table-column align="center"
                         fixed="right"
                         width="220"
                         label="Operations">
          <template slot-scope="scope">
            <el-button type="primary"
                       size="small"
                       @click="handleRowClick(scope.row)">Edit</el-button>
            <el-button type="danger"
                       size="small"
                       @click="handleDelete(scope.row)">Delete</el-button>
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
                       :page-size="limit"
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
import { getDerivedParameter, updateDerivedParameter, deleteDerivedParameter } from '@/api/parameterDerivedInfo.js'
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
      generateColumns: [],
      defaultGenerateColumns: [
        { prop: 'parameter_name', label: 'Parameter Name', editable: false },
        { prop: 'calculation_rate', label: 'Calculation Rate', editable: true },
        { prop: 'units', label: 'Units', editable: true },
        { prop: 'encoding', label: 'Encoding', editable: true },
        { prop: 'format_type_display', label: 'Display Format', editable: false },
        // { prop: 'format_type_key', label: 'Format Key', editable: false },
      ],
      defaultSelectItems: [
        { label: 'Parameter Name', value: 'parameter_name' },
        { label: 'Calculation Frame Offset', value: 'calculation_frame_offset' },
        { label: 'Calculation Rate', value: 'calculation_rate' },
        { label: 'Units', value: 'units' },
        { label: 'Encoding', value: 'encoding' },
        { value: 'format_type_display', label: 'Display Format', editable: false },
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
      totalNum: 100,

      editing: [],


      filterValues: {}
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
    const storedProjectId = localStorage.getItem('project_id');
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
  methods: {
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
      await getDerivedParameter(this.filters).then((res) => {
        this.totalNum = res.total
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
    stopEditing(row, rowIndex, prop) {
      this.$set(this.editing[rowIndex], prop, false)
      updateDerivedParameter(row)
    },
    handleDelete(row) {
      this.$confirm(`Confirm to remove the derived parameter: ${row.parameter_name}?`, 'Warning', {
        confirmButtonText: 'Confirm',
        cancelButtonText: 'Cancel',
        type: 'warning'
      }).then(async () => {
        await deleteDerivedParameter(row.id)
        getDerivedParameter(this.filters).then((res) => {
          this.tableData = JSON.parse(JSON.stringify(res.data))
          this.tableData.forEach(() => {
            this.editing.push(JSON.parse(JSON.stringify({})))
            this.totalNum = res.total
          })

          this.tableData = this.tableData.map(row => ({
            ...row,
            format_type_display: this.formatTypeDict[row.format_type_key]
          }));
        })
        this.generateColumns = this.defaultGenerateColumns

        this.$message({
          type: 'success',
          message: 'Delete successd!'
        })
      }).catch(err => { console.error(err) })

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

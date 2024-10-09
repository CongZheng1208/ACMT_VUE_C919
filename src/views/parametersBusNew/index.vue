<template>
  <el-row style="margin-left: 10px; margin-right: 10px">
    <el-row style="margin-top: 10px; margin-bottom: 10px">
      <el-col :span="22">
        <el-select
          v-model="selectedItems"
          placeholder="Please Select"
          multiple
          collapse-tags
          @change="handleSelectChange"
          style="width: 250px"
        >
          <el-option
            v-for="item in items"
            :key="item.value"
            :label="item.label"
            :value="item.value"
            :disabled="true"
          >
            <div class="option-content" @click.stop>
              <el-checkbox
                :value="selectedItems.includes(item.value)"
                @change="handleCheck(item.value)"
              >
                {{ item.label }}
              </el-checkbox>
            </div>
          </el-option>
        </el-select>
      </el-col>

      <el-col :span="2">
        <el-button type="info" icon="el-icon-upload2" circle></el-button>
        <el-button type="info" icon="el-icon-download" circle></el-button>
      </el-col>
    </el-row>
    <el-row>
      <el-table
        v-loading="loading"
        element-loading-text="Loading..."
        :data="tableData"
        style="width: 100%; table-layout: fixed"
        height="80vh"
        ref="parameterBus"
        @cell-dblclick="handleEdit"
      >
        <!-- 选择框列 -->
        <el-table-column type="selection" width="55px"> </el-table-column>
        <!-- 遍历表格列 -->
        <el-table-column
          v-for="column in generateColumns"
          :key="column.prop"
          :prop="column.prop"
          :label="column.label"
          :min-width="'200px'"
          align="center"
          header-align="center"
        >
          <template v-slot:header="{ column }">
            <div>
              {{ column.label }}
            </div>
            <div>
              <el-input
                v-model="column.prop"
                :placeholder="column.label"
                clearable
                size="mini"
              ></el-input>
            </div>
          </template>

          <template v-slot="scope">
            <div v-if="!column.editable || !editing[scope.$index][column.prop]">
              {{ scope.row[column.prop] }}
            </div>
            <el-input
              v-else
              v-model="scope.row[column.prop]"
              size="mini"
              :ref="'input_' + scope.$index + '_' + column.prop"
              @blur="stopEditing(scope.$index, column.prop)"
            ></el-input>
          </template>
        </el-table-column>
      </el-table>
    </el-row>
    <!-- 分页 -->
    <el-row style="margin-top: 10px">
      <el-col :span="22">
        <el-pagination
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
          :current-page="currentPage"
          :page-sizes="[50, 100, 150, 200]"
          :page-size="limit"
          layout="total, sizes, prev, pager, next, jumper"
          :total="totalNum"
        >
        </el-pagination>
      </el-col>
      <el-col :span="2">
        <el-button @click="dialogFormVisible = true" type="primary"
          >Edit</el-button
        >
      </el-col>
    </el-row>

    <el-dialog width="500px" title="Edit" :visible.sync="dialogFormVisible">
      <el-form :model="form">
        <el-form-item label="type" label-width="100px">
          <el-select
            placeholder="Please Select"
            multiple
            collapse-tags
            style="width: 250px"
          >
            <el-option
              v-for="item in defaultSelectItems"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            >
            </el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="value" label-width="100px">
          <el-input
            style="width: 200px"
            v-model="form.name"
            autocomplete="off"
          ></el-input>
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button>cancel</el-button>
        <el-button type="primary">confirm</el-button>
      </div>
    </el-dialog>
  </el-row>
</template>

<script>
import { parameterGet } from "@/api/parameterInfo.js";
export default {
  data() {
    return {
      form: {
        selectedItem: "",
        value: "",
      },
      dialogFormVisible: false,
      editing: [],
      loading: false,
      currentlimit: 100,
      currentPage: 1,
      totalItems: 0,
      selectedItems: [],
      tableData: [],
      generateColumns: [],
      defaultGenerateColumns: [
        { prop: "parameter_name", label: "Parameter Name", editable: true },
        { prop: "acquired", label: "Acquired", editable: true },
        { prop: "sample_frame", label: "Sample Frame", editable: true },
        { prop: "sample_rate", label: "Sample Rate", editable: true },
        { prop: "units", label: "Units", editable: true },
        { prop: "updated_timeout", label: "Updated Timeout", editable: true },
        { prop: "record_rate", label: "Record Rate", editable: true },
        {
          prop: "record_data_group",
          label: "Record Data Group",
          editable: true,
        },
      ],
      defaultSelectItems: [
        { label: "Acquired", value: "Acquired" },
        { label: "Sample Frame", value: "Sample Frame" },
        { label: "Sample Rate", value: "Sample Rate" },
        { label: "Updated Timeout", value: "Updated Timeout" },
        { label: "Record Rate", value: "Record Rate" },
        { label: "Record Data Group", value: "Record Data Group" },
      ],
      items: [
        { label: "Show All", value: "Show All" },
        { label: "Acquired", value: "Acquired" },
        { label: "Sample Frame", value: "Sample Frame" },
        { label: "Sample Rate", value: "Sample Rate" },
        { label: "Units", value: "Units" },
        { label: "Updated Timeout", value: "Updated Timeout" },
        { label: "Record Rate", value: "Record Rate" },
        { label: "Record Data Group", value: "Record Data Group" },
        { label: "Encoding", value: "Encoding" },
        { label: "Base Type", value: "Base Type" },
        { label: "Scale Factor", value: "Scale Factor" },
        { label: "Min", value: "Min" },
        { label: "Max", value: "Max" },
        { label: "Display Format", value: "Display Format" },
        { label: "Number of Bits", value: "Number of Bits" },
        { label: "Start Bit", value: "Start Bit" },
        { label: "Word in Message", value: "Word in Message" },
        { label: "ATA", value: "ATA" },
        { label: "Bus", value: "Bus" },
        { label: "Producer", value: "Producer" },
      ],
      // 定义表格列
      columns: [
        { prop: "parameter_name", label: "Parameter Name", editable: true },
        { prop: "acquired", label: "Acquired", editable: true },
        { prop: "sample_frame", label: "Sample Frame", editable: true },
        { prop: "sample_rate", label: "Sample Rate", editable: true },
        { prop: "units", label: "Units", editable: false },
        { prop: "updated_timeout", label: "Updated Timeout", editable: true },
        { prop: "record_rate", label: "Record Rate", editable: true },
        {
          prop: "record_data_group",
          label: "Record Data Group",
          editable: true,
        },
        { prop: "encoding", label: "Encoding", editable: false },
        { prop: "base_type", label: "Base Type", editable: false },
        { prop: "scale_factor", label: "Scale Factor", editable: false },
        { prop: "min", label: "Min", editable: false },
        { prop: "max", label: "Max", editable: false },
        { prop: "diaplay_format", label: "Display Format", editable: false },
        { prop: "number_of_bits", label: "Number of Bits", editable: false },
        { prop: "start_bit", label: "Start Bit", editable: false },
        { prop: "word_in_message", label: "Word in Message", editable: false },
        { prop: "ATA", label: "ATA", editable: false },
        { prop: "bus", label: "Bus", editable: false },
        { prop: "producer", label: "Producer", editable: false },
      ],
      parameter_name: "",
      acquired: "",
      sample_frame: "",
      sample_rate: "",
      units: "",
      updated_timeout: "",
      record_rate: "",
      record_data_group: "",
      encoding: "",
      base_type: "",
      scale_factor: "",
      min: "",
      max: "",
      diaplay_format: "",
      number_of_bits: "",
      start_bit: "",
      word_in_message: "",
      ATA: "",
      bus: "",
      producer: "",
      page: 1,
      limit: 100,
      tableData: [],
      totalNum: 100,
    };
  },
  computed: {
    filters() {
      return {
        parameter_name: this.parameter_name,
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
        page: this.page,
        limit: this.limit,
      };
    },
  },
  watch: {
    // 监听整个 inputValues 对象的变化
    filters: {
      handler(newValues) {
        console.log(newValues);
      },
      deep: true, // 递归地监听对象的内部值变化
    },
  },
  created() {
    // this.tableData.forEach(() => {
    //   this.editing.push(JSON.parse(JSON.stringify({})));
    // });
    // console.log("zeze", this.tableData);
  },
  mounted() {
    this.handleCheck("Acquired");
    this.handleCheck("Sample Frame");
    this.handleCheck("Sample Rate");
    this.handleCheck("Updated Timeout");
    this.handleCheck("Record Rate");
    this.handleCheck("Record Data Group");
    this.generateColumns = this.defaultGenerateColumns;
    parameterGet(this.filters).then((res) => {
      this.tableData = JSON.parse(JSON.stringify(res.data.data));
      this.tableData.forEach(() => {
        this.editing.push(JSON.parse(JSON.stringify({})));
        this.totalNum = res.data.total;
      });
    });
  },
  methods: {
    // 查询数据方法
    async fetchData() {
      await parameterGet(this.filters).then((res) => {
        console.log(res);
        this.totalNum = res.data.total;
        this.tableData = res.data.data;
      });
    },

    handleEdit(row, column, cell, event) {
      // 根据 column.property 查找自定义的列配置
      const columnConfig = this.columns.find(
        (col) => col.prop === column.property
      );

      if (columnConfig && columnConfig.editable) {
        let rowIndex = this.tableData.indexOf(row);
        this.$set(this.editing[rowIndex], column.property, true);
        // 在下一次 DOM 更新后，聚焦到输入框

        this.$nextTick(() => {
          const inputRef =
            this.$refs["input_" + rowIndex + "_" + column.property];
          if (inputRef && inputRef[0]) {
            inputRef[0].focus();
          }
        });
      }
    },
    stopEditing(rowIndex, prop) {
      this.$set(this.editing[rowIndex], prop, false);
    },
    async handleLoading(time) {
      this.loading = true;
      setTimeout(() => {
        this.loading = false;
      }, time);
    },

    async handleColumn() {
      await this.handleLoading(1000);
      this.generateColumns = this.columns.filter((item1) =>
        this.selectedItems.some((item2) => item1.label === item2)
      );

      this.generateColumns.unshift({
        prop: "parameter_name",
        label: "Parameter Name",
        editable: true,
      });
      this.$nextTick(() => {
        this.$refs.parameterBus.doLayout();
      });
      return;
    },

    handleCheck(value) {
      const index = this.selectedItems.indexOf(value);
      if (value == "Show All") {
        if (index === -1) {
          this.selectedItems = this.items.map((x) => x.value); // 确保 map 函数返回值
        } else {
          this.selectedItems = [];
        }
        this.handleColumn();
      }
      if (index === -1) {
        this.selectedItems.push(value);
      } else {
        this.selectedItems.splice(index, 1);
      }
      this.handleColumn();
    },
    handleSelectChange() {
      // Prevent changes when clicking on the option outside of checkboxn
      this.selectedItems = [...this.selectedItems];
    },

    async handleSizeChange(val) {
      this.limit = val;
      this.loading = true;
      await this.fetchData();
      this.loading = false;
    },
    async handleCurrentChange(val) {
      this.page = val;
      this.loading = true;
      await this.fetchData();
      this.loading = false;
    },
  },
};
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
</style>

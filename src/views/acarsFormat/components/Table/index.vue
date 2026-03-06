<template>
  <div>
    <el-table ref="multipleTable"
              height="calc(100vh - 180px)"
              :data="tableData"
              style="width: 100%"
              :row-key="getRowKey"
              @selection-change="handleSelectionChange">
      <el-table-column type="selection"
                       width="80" />
      <el-table-column prop="name"
                       label="Name" />
      <el-table-column prop="format"
                       label="Format" />
      <el-table-column prop="options"
                       align="right">
        <template slot-scope="scope">
          <el-button size="mini"
                     @click="
                      dialogFormVisible = true;
                    form.type = '';
                    rowDataSelect = scope.row;
                    ">Edit</el-button>
          <!-- <el-button size="mini">Reset</el-button> -->
        </template>
      </el-table-column>
    </el-table>
    <div style="padding-top: 15px">
      <el-row>
        <el-col :span="22">
          <el-pagination background
                         layout="total, sizes, prev, pager, next, jumper"
                         :total="total"
                         :page-size="pageSize"
                         :page-sizes="[20, 50, 100]"
                         :current-page.sync="currentPage"
                         @size-change="handleSizeChange"
                         @current-change="handleCurrentChange" />
        </el-col>
        <el-col :span="1">
          <el-button @click="
            dialogForm1Visible = true;
          form1.type = '';
          ">BatchEdit</el-button>
        </el-col>
      </el-row>
    </div>
    <el-dialog width="500px"
               title="Format Editor"
               :visible.sync="dialogFormVisible">
      <el-form :model="form">
        <el-form-item label="New Type">
          <el-select v-model="form.type"
                     placeholder="Select a new type">
            <el-option v-for="item in typeOptions"
                       :key="item.value"
                       :label="item.label"
                       :value="item.value" />
          </el-select>
        </el-form-item>
      </el-form>
      <div slot="footer"
           class="dialog-footer">
        <el-button @click="dialogFormVisible = false">cancel</el-button>
        <el-button type="primary"
                   @click="updateParameterType()">comfirm</el-button>
      </div>
    </el-dialog>
    <el-dialog width="500px"
               title="Format Editor"
               :visible.sync="dialogForm1Visible">
      <el-form :model="form1">
        <el-form-item label="New Type">
          <el-select v-model="form1.type"
                     placeholder="Select a new type">
            <el-option v-for="item in typeOptions"
                       :key="item.value"
                       :label="item.label"
                       :value="item.value" />
          </el-select>
        </el-form-item>
      </el-form>
      <div slot="footer"
           class="dialog-footer">
        <el-button @click="dialogForm1Visible = false">cancel</el-button>
        <el-button type="primary"
                   @click="updateBatchSelection()">comfirm</el-button>
      </div>
    </el-dialog>
  </div>
</template>
<script>
// 引入查询接口
import {
  parameterInfoGet,
  parameterInfoUpdate,
  multiParameterInfoUpdate
} from '../../../../../src/api/format.js'
export default {
  props: {
    typeOptions: {
      type: Array,
      required: true
    }
  },
  data() {
    return {
      tableData: [],
      total: 0,
      pageSize: 20,
      currentPage: 1,
      currentType: '',
      paramSearch: '',
      rowDataSelect: {},
      dialogFormVisible: false,
      dialogForm1Visible: false,

      form: {
        type: ''
      },
      form1: {
        type: ''
      },
      selectedRows: {}
    }
  },
  created() {
    this.fetchDataByType()
  },
  methods: {
    fetchDataByPage() {
      const getData = new FormData()
      getData.append('type', this.currentType)
      getData.append('page', this.currentPage)
      getData.append('pageSize', this.pageSize)
      getData.append('param', this.paramSearch)
      parameterInfoGet(getData).then((res) => {
        this.tableData = res.data.data
        this.total = Number(res.data.total)
        this.updateSelection()
      })
    },

    fetchDataByType(filterType = '', page = 1, paramSearch = '') {
      this.currentType = filterType
      this.paramSearch = paramSearch
      const getData = new FormData()
      getData.append('type', filterType)
      getData.append('page', page)
      getData.append('pageSize', this.pageSize)
      getData.append('param', paramSearch)
      parameterInfoGet(getData).then((res) => {
        this.tableData = res.data.data
        this.total = Number(res.data.total)
        this.updateSelection()
      })
    },

    handleSizeChange(size) {
      this.pageSize = size
      this.fetchDataByPage()
    },
    handleCurrentChange(page) {
      this.currentPage = page
      this.fetchDataByPage()
    },
    updateParameterType() {
      const getData = new FormData()
      getData.append('guid', this.rowDataSelect['guid'])
      getData.append('newType', this.form.type)
      parameterInfoUpdate(getData).then((res) => {
        if (res.data == 'success') {
          this.$message({
            type: 'success',
            message: 'success'
          })
          this.fetchDataByPage()
          this.dialogFormVisible = false
        } else {
          this.$message({
            type: 'danger',
            message: 'cancel'
          })
        }
      })
    },
    handleSelectionChange(val) {
      this.$set(this.selectedRows, this.currentPage, val)
    },
    getRowKey(row) {
      return row.id
    },
    updateSelection() {
      const selected = this.selectedRows[this.currentPage] || []
      this.$nextTick(() => {
        selected.forEach((row) => {
          this.$refs.multipleTable.toggleRowSelection(
            this.tableData.find((item) => {
              return row.guid == item.guid // 注意这里寻找的字段要唯一，示例仅参考
            }),
            true
          )
        })
      })
    },

    updateBatchSelection() {
      const selected = Object.values(this.selectedRows).flat()
      if (selected.length === 0) {
        this.$message.warning('please select at least one row!')
        return
      }
      const postData = {
        data: selected,
        newType: this.form1.type
      }

      multiParameterInfoUpdate(postData).then((res) => {
        if ((res.data = 'success')) {
          this.$message({
            type: 'success',
            message: 'success'
          })
          this.selectedRows = {}
          this.fetchDataByPage()
          this.dialogForm1Visible = false
        }
      })
    }
  }
}
</script>

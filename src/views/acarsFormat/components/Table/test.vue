<template>
  <div>
    <el-table
      ref="multipleTable"
      :data="tableData"
      :row-key="getRowKey"
      style="width: 100%"
      @selection-change="handleSelectionChange"
    >
      <el-table-column
        type="selection"
        width="55"
      />
      <el-table-column
        prop="name"
        label="名称"
        width="120"
      />
      <el-table-column
        prop="age"
        label="年龄"
        width="120"
      />
      <el-table-column
        fixed="right"
        label="操作"
        width="100"
      >
        <template slot-scope="scope">
          <el-button type="text" size="small" @click="handleEdit(scope.row)">编辑</el-button>
        </template>
      </el-table-column>
    </el-table>
    <div style="margin: 20px 0;">
      <el-button @click="handleBatchEdit">批量修改</el-button>
    </div>
    <el-pagination
      :current-page="currentPage"
      :page-size="pageSize"
      layout="total, prev, pager, next"
      :total="total"
      @current-change="handleCurrentChange"
    />
  </div>
</template>

<script>
export default {
  data() {
    return {
      tableData: [],
      selectedRows: {},
      currentPage: 1,
      pageSize: 10,
      total: 0
    }
  },
  mounted() {
    this.fetchData()
  },
  methods: {
    fetchData() {
      // 发起请求获取数据（根据 currentPage 和 pageSize）
      // 例如：axios.get('/api/data', { params: { page: this.currentPage, size: this.pageSize } })
      // 然后设置 this.tableData 和 this.total
      // 同时在请求完成后调用 updateSelection 方法更新选中状态
      axios.get('/api/data', { params: { page: this.currentPage, size: this.pageSize }})
        .then(response => {
          this.tableData = response.data.items
          this.total = response.data.total
          this.updateSelection()
        })
    },
    handleSelectionChange(val) {
      const page = this.currentPage
      this.$set(this.selectedRows, page, val)
    },
    handleEdit(row) {
      // 单行编辑逻辑，例如弹出一个编辑框
    },
    handleBatchEdit() {
      const selected = Object.values(this.selectedRows).flat()
      if (selected.length === 0) {
        this.$message.warning('请选择需要修改的行')
        return
      }
      // 批量修改逻辑，例如弹出一个编辑框，并提交修改请求
    },
    handleCurrentChange(val) {
      this.currentPage = val
      this.fetchData()
    },
    getRowKey(row) {
      return row.id // 假设每行数据有唯一的 id 属性
    },
    updateSelection() {
      const selected = this.selectedRows[this.currentPage] || []
      this.$nextTick(() => {
        selected.forEach(row => {
          this.$refs.multipleTable.toggleRowSelection(row, true)
        })
      })
    }
  }
}
</script>

<style scoped>
/* 样式可以根据需要进行调整 */
</style>

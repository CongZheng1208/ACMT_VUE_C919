<template>
  <el-card style="margin-bottom:20px;">
    <div slot="header"
         class="clearfix">
      <span>Operation Log</span>
    </div>
    <el-row>
      <el-table ref="parameterBus"
                v-loading="loading"
                element-loading-text="Loading..."
                :data="operationLogData"
                style="width: 100%; table-layout: fixed; z-index: 0;"
                height="80vh">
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
  </el-card>
</template>
<script>
import { getOperationLog } from '@/api/operationLog'

export default {
  name: 'OperationLog',
  data() {
    return {
      operationLogData: [],
      currentlimit: 200,
      currentPage: 1,
      totalNum: 100,
      loading: false,
    }
  },
  created() {
    this.operationLogInit()
  },
  methods: {
    async operationLogInit() {
      const res = await getOperationLog({
        page: this.currentPage,
        limit: this.currentlimit
      });
      this.operationLogData = res.data
      this.totalNum = res.total
    },
    async handleSizeChange(val) {
      this.currentlimit = val
      this.loading = true
      await this.operationLogInit()
      this.loading = false
    },
    async handleCurrentChange(val) {
      this.currentPage = val
      this.loading = true
      await this.operationLogInit()
      this.loading = false
    }
  }
}
</script>
<style lang="scss" scoped></style>

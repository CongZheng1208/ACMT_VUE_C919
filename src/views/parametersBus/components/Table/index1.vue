<template>
  <div>
    <el-row>
      <u-table
        ref="parameterTable"
        v-loading="$store.state.loading"
        row-key="Guid"
        use-virtual
        style="width: 100%;"
        :row-height="55"
        :border="false"
        :height="300"
        :data="tableShow.slice((currentPage-1)*pageSize,currentPage*pageSize)"
        :big-data-checkbox="true"
        @selection-change="handleSelectionChange"
        @filter-change="filterSizeChange"
      >
        <u-table-column
          align="center"
          type="selection"
          :reserve-selection="true"
          :selectable="selectable"
        />
        <u-table-column
          align="center"
          label="Name"
          prop="Name"
        />
        <u-table-column
          align="center"
          width="200px"
          label="ParameterSize"
          prop="ParameterSize"
          :column-key="'ParameterSize'"
          :filters="filterSize"
        />
        <u-table-column
          align="center"
          label="DataFormatType"
          prop="DataFormatType"
          :column-key="'DataFormatType'"
          :filters="filterType"
        />
        <u-table-column
          align="center"
          label="SampleRate"
          prop="SampleRate"
          :column-key="'SampleRate'"
          :filters="filterSample"
        />

        <!--        <u-table-column
          width="200px"
          label="Type"
          prop="SourceType">
        </u-table-column> -->

        <!-- <u-table-column>
          <template style="z-index: 20;" slot="header" slot-scope="scope">
            <el-row>
              <el-col :span="12">
                <div style="margin-top: 3px;"></div>
              </el-col>
              <el-col :span="6">
                <el-button
                  type="primary"
                  size="small"
                  @click="addInfo">
                  Add
                </el-button>
              </el-col>
              <el-col :span="6">
                <el-button
                  type="primary"
                  size="small"
                  @click="selectAll($store.state.totalParameter)">
                  ALL
                </el-button>
              </el-col>
            </el-row>
          </template>
        </u-table-column> -->
      </u-table>
    </el-row>
    <el-row>
      <el-col :span="20">
        <el-pagination
          style="text-align: left;background-color: white;padding-top: 15px;"
          background
          layout="prev, pager, next"
          :total="totalCount"
          :page-size="pageSize"
          :current-page="currentPage"
          @current-change="handleCurrentChange"
        />
      </el-col>
      <el-col :span="4">
        <div style="padding-top: 15px;">
          <el-button
            type="primary"
            size="small"
            @click="addInfo"
          >
            Add
          </el-button>
          <el-button
            type="primary"
            size="small"
            @click="selectAll($store.state.totalParameter)"
          >
            ALL
          </el-button>
        </div>
      </el-col>

    </el-row>

  </div>
</template>

<script>
export default {
  data() {
    return {
      loading: false,
      totalCount: 0,
      pageSize: 50,
      currentPage: 1,
      selectedInfo: [],
      filterSize: [],
      filterType: [],
      filterSample: [],
      tableShow: []
    }
  },
  computed: {
    trigger: function() {
      return this.$store.state.totalParameter
    }
  },
  watch: {
    trigger: function(newVal, oldVal) {
      this.tableShow = JSON.parse(JSON.stringify(newVal))
      this.totalCount = this.tableShow.length
      this.initInfo()
    }
  },
  mounted() {
    this.$bus.$on('tableSelect', (data) => {
      this.toggleSelection(data)
    })
  },
  methods: {
    alignCenter() {
      const tmpObj = {
        align: 'center'
      }
      return tmpObj
    },

    selectable(row, rowIndex) {
      // for(let i=0;i<this.$store.state.checkParameter.length;i++)
      // {
      //   if(this.$store.state.checkParameter[i][row["Guid"]])
      //     return false
      // }
      return true
    },
    getRowKeys(row) {
      return row.Guid
    },

    initInfo() {
      this.filterSize = []
      this.filterType = []
      this.filterSample = []
      let tmpType = []
      let tmpSize = []
      let tmpHZ = []
      for (let i = 0; i < this.tableShow.length; i++) {
        tmpType[i] = this.tableShow[i]['DataFormatType']
        tmpSize[i] = this.tableShow[i]['ParameterSize']
        tmpHZ[i] = this.tableShow[i]['SampleRate']
      }
      tmpType = Array.from(new Set(tmpType))
      tmpSize = Array.from(new Set(tmpSize))
      tmpHZ = Array.from(new Set(tmpHZ))

      for (let i = 0; i < tmpType.length; i++) {
        this.filterType.push({
          value: tmpType[i],
          text: tmpType[i]
        })
      }
      for (let i = 0; i < tmpSize.length; i++) {
        this.filterSize.push({
          value: tmpSize[i],
          text: tmpSize[i]
        })
      }
      for (let i = 0; i < tmpHZ.length; i++) {
        this.filterSample.push({
          value: tmpHZ[i],
          text: tmpHZ[i]
        })
      }
      this.filterSize = this.filterSize.sort((a, b) => {
        let comparison = 0
        if (parseFloat(a['value']) > parseFloat(b['value'])) { comparison = 1 } else if (parseFloat(a['value']) < parseFloat(b['value'])) { comparison = -1 }
        return comparison
      })
      this.filterSample = this.filterSample.sort((a, b) => {
        let comparison = 0
        if (parseFloat(a['value']) > parseFloat(b['value'])) { comparison = 1 } else if (parseFloat(a['value']) < parseFloat(b['value'])) { comparison = -1 }
        return comparison
      })
    },

    // 当选择框为选中状态时传递数据
    handleSelectionChange(val) {
      this.selectedInfo = val
    },
    handleCurrentChange(currentPage) {
      this.currentPage = currentPage
    },
    // 全选内容
    selectAll(rows) {
      if (rows.length === this.selectedInfo.length) {
        this.$refs.parameterTable.clearSelection()
        return
      }
      if (rows) {
        rows.forEach(row => {
          let jugde = 0
          for (let i = 0; i < this.selectedInfo.length; i++) {
            if (this.selectedInfo[i]['Guid'] == row['Guid']) { jugde = 1 }
          }
          if (jugde == 0) {
            this.$refs.parameterTable.partRowSelections(row)
          }
        })
      }
    },
    // 根据特定数据选中特定行数
    toggleSelection(rows) {
      this.$refs.parameterTable.partRowSelections(rows, true)
      // if (rows) {
      //   rows.forEach(row => {
      //     this.$refs.parameterTable.partRowSelections(row);
      //   });
      // } else {
      //   this.$refs.parameterTable.clearSelection();
      // }
    },

    addInfo() {
      // let tmp=this.$store.state.checkParameter
      // tmp=tmp.concat(this.selectedInfo)
      const tmp = Array.from(new Set(this.selectedInfo))
      // 新建参数需要由timeout和rate信息
      const monPars = []
      for (let i = 0; i < tmp.length; i++) {
        tmp[i].updatedTimeout = 1
      }
      console.log('tmp', tmp)

      this.$store.commit('checkParameter', tmp)
      // 点击add时需要记录重组函数
      // let contentInfo = []
      // for(let i=0;i<this.$store.state.checkParameter.length;i++){
      //   let temp = {
      //     key:i,
      //     value:this.$store.state.checkParameter[i].Name,
      //     Guid:this.$store.state.checkParameter[i].Guid,
      //     info:this.$store.state.checkParameter[i],
      //   }
      //   contentInfo.push(temp)
      // }
      // this.$store.commit("contentInfo", contentInfo)
    },
    // 多列筛选功能
    filterSizeChange(filter) {
      console.log(filter)
      // ParameterSize
      if (Object.keys(filter)[0] == 'ParameterSize') {
        const tmp = JSON.parse(JSON.stringify(filter.ParameterSize))
        if (filter.ParameterSize.length == 0) {
          this.tableShow = JSON.parse(JSON.stringify(this.$store.state.totalParameter))
          this.$refs.parameterTable.clearFilter()
        }
        for (let i = 0; i < this.tableShow.length; i++) {
          let judge = 0
          let judgein = 0
          for (const t of tmp) {
            judgein = 0
            if (this.tableShow[i]['ParameterSize'] == t) {
              judgein = 1
              judge = 0
              break
            }
            if (judgein == 0 && this.tableShow[i]['ParameterSize'] != t) {
              judge = 1
            }
          }
          if (judge == 1) {
            this.tableShow.splice(i, 1)
            // 这里要注意splice在循环中的坑,要减一
            i--
          }
        }
      }

      // ParameterSize
      if (Object.keys(filter)[0] == 'DataFormatType') {
        const tmp = JSON.parse(JSON.stringify(filter.DataFormatType))
        if (filter.DataFormatType.length == 0) { this.tableShow = JSON.parse(JSON.stringify(this.$store.state.totalParameter)) }
        for (let i = 0; i < this.tableShow.length; i++) {
          let judge = 0
          let judgein = 0
          for (const t of tmp) {
            judgein = 0
            if (this.tableShow[i]['DataFormatType'] == t) {
              judgein = 1
              judge = 0
              break
            }
            if (judgein == 0 && this.tableShow[i]['DataFormatType'] != t) {
              judge = 1
            }
          }
          if (judge == 1) {
            this.tableShow.splice(i, 1)
            // 这里要注意splice在循环中的坑,要减一
            i--
          }
        }
      }

      // SampleRate
      if (Object.keys(filter)[0] == 'SampleRate') {
        const tmp = JSON.parse(JSON.stringify(filter.SampleRate))
        if (filter.SampleRate.length == 0) { this.tableShow = JSON.parse(JSON.stringify(this.$store.state.totalParameter)) }
        for (let i = 0; i < this.tableShow.length; i++) {
          let judge = 0
          let judgein = 0
          for (const t of tmp) {
            judgein = 0
            if (this.tableShow[i]['SampleRate'] == t) {
              judgein = 1
              judge = 0
              break
            }
            if (judgein == 0 && this.tableShow[i]['SampleRate'] != t) {
              judge = 1
            }
          }
          if (judge == 1) {
            this.tableShow.splice(i, 1)
            // 这里要注意splice在循环中的坑,要减一
            i--
          }
        }
      }
      this.$refs.parameterTable.clearFilter()
      this.totalCount = this.tableShow.length
      this.initInfo()
    }
  }
}

</script>

<style scoped>
  body {
    margin: 0;
  }
</style>

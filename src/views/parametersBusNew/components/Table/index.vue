<template>
  <div>
    <el-row>
      <el-table ref="parameterTable"
                v-loading="$store.state.parameters.loading"
                :row-key="getRowKeys"
                height="calc(100vh - 220px)"
                :border="false"
                :data="tableShow.slice((currentPage - 1) * pageSize, currentPage * pageSize)
                  "
                @selection-change="handleSelectionChange"
                @filter-change="filterSizeChange">
        <el-table-column type="selection"
                         width="55px"
                         :reserve-selection="true"
                         :selectable="selectable" />
        <el-table-column label="Name"
                         align="center"
                         prop="Name" />
        <el-table-column label="ParameterSize"
                         prop="ParameterSize"
                         align="center"
                         :column-key="'ParameterSize'"
                         :filters="filterSize" />
        <el-table-column align="center"
                         label="DataFormatType"
                         prop="DataFormatType"
                         :column-key="'DataFormatType'"
                         :filters="filterType" />
        <el-table-column align="center"
                         label="SampleRate"
                         prop="SampleRate"
                         :column-key="'SampleRate'"
                         :filters="filterSample" />
      </el-table>
    </el-row>
    <el-row>
      <el-col :span="20">
        <el-pagination style="text-align: left; background-color: white; padding-top: 15px"
                       background
                       layout="prev, pager, next"
                       :total="totalCount"
                       :page-size="pageSize"
                       :current-page="currentPage"
                       @current-change="handleCurrentChange" />
      </el-col>
      <el-col :span="4">
        <div style="padding-top: 15px">
          <el-button type="primary"
                     @click="addInfo">Add</el-button>
          <el-button style="margin-left: 40px"
                     type="primary"
                     @click="selectAll($store.state.parameters.totalParameter)">ALL</el-button>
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
      tableShow: [],
      hashTable: [],
      hashSelectedTable: []
    }
  },
  computed: {
    trigger: function () {
      return this.$store.state.parameters.totalParameter
    }
  },
  watch: {
    trigger: function (newVal, oldVal) {
      this.tableShow = JSON.parse(JSON.stringify(newVal))
      this.totalCount = this.tableShow.length
      this.initInfo()
    }
  },
  mounted() {
    this.$bus.$on('tableSelect', (data1, data2) => {
      this.toggleSelection(data1)
      this.hashTable = data2
    })
  },
  methods: {
    selectable(row, rowIndex) {
      if (this.$store.state.parameters.checkParHash[row['Guid']]) {
        return false
      }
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
        if (parseFloat(a['value']) > parseFloat(b['value'])) {
          comparison = 1
        } else if (parseFloat(a['value']) < parseFloat(b['value'])) {
          comparison = -1
        }
        return comparison
      })
      this.filterSample = this.filterSample.sort((a, b) => {
        let comparison = 0
        if (parseFloat(a['value']) > parseFloat(b['value'])) {
          comparison = 1
        } else if (parseFloat(a['value']) < parseFloat(b['value'])) {
          comparison = -1
        }
        return comparison
      })
    },

    // 当选择框为选中状态时传递数据
    handleSelectionChange(val) {
      this.selectedInfo = val
      this.hashSelectedTable = []

      for (const obj of this.selectedInfo) {
        this.hashSelectedTable[obj['Guid']] = obj['Name']
      }
    },
    handleCurrentChange(currentPage) {
      this.currentPage = currentPage
    },

    /**
     * @description:全选按钮，实现表格数据的全选择
     * @author:flylongwang
     */
    selectAll(rows) {
      // 启动遮罩层
      const loading = this.$loading({
        lock: false,
        text: 'loading',
        spinner: 'el-icon-loading',
        background: 'rgba(0, 0, 0,0.2)'
      })

      if (rows.length === this.selectedInfo.length) {
        this.$refs.parameterTable.clearSelection()
        loading.close()
        return
      }
      this.timeSliceRander(rows, 30, loading)

      loading.close()
      // todo:如何解决loading不显示问题
      setTimeout(() => {
        this.$store.commit('parameters/loading', true)
        this.$store.commit('parameters/loading', false)
      })
    },

    /**
     * @description:按照时间分片减少前端压力,降低崩溃风险
     * @author:flylongwang
     */
    timeSliceRander(rows, sliceNum, loading) {
      for (let i = 0; i < sliceNum; i++) {
        // 用定时器开启异步实现数据的非同步加载，降低浏览器压力
        setTimeout(() => {
          loading.text = 'loading( " + parseInt((i / sliceNum) * 100) + "%)'
          for (const row of rows.slice(
            (rows.length / sliceNum) * i,
            (rows.length / sliceNum) * (i + 1)
          )) {
            let jugde = 0
            if (this.hashSelectedTable[row['Guid']]) {
              jugde = 1
            }
            if (jugde === 0) {
              // 向上滚动
              this.$refs.parameterTable.toggleRowSelection(row)
            }
          }
          // 最后一个定时器结束时关闭遮罩层
          if (i === sliceNum - 1) {
            console.log('Close shadow')
          }
        }, 0)
      }
    },

    // 根据特定数据选中特定行数
    toggleSelection(rows) {
      if (rows) {
        rows.forEach((row) => {
          this.$refs.parameterTable.toggleRowSelection(row)
        })
      } else {
        this.$refs.parameterTable.clearSelection()
      }
    },

    addInfo() {
      // let tmp=this.$store.state.checkParameter
      // tmp=tmp.concat(this.selectedInfo)
      const tmp = Array.from(new Set(this.selectedInfo))
      // 新建参数需要由timeout和rate信息
      for (let i = 0; i < tmp.length; i++) {
        tmp[i].updatedTimeout = 1
      }
      console.log("tmp??", tmp)
      this.$store.commit('parameters/checkParameter', tmp)
      // 点击add时需要记录重组函数
      const contentInfo = []
      for (
        let i = 0;
        i < this.$store.state.parameters.checkParameter.length;
        i++
      ) {
        const temp = {
          key: i,
          value: this.$store.state.parameters.checkParameter[i].name,
          Guid: this.$store.state.parameters.checkParameter[i].guid,
          info: this.$store.state.parameters.checkParameter[i]
        }
        contentInfo.push(temp)
      }
      this.$store.commit("parameters/contentInfo", contentInfo);
    },
    // 多列筛选功能
    filterSizeChange(filter) {
      // ParameterSize
      if (Object.keys(filter)[0] === 'ParameterSize') {
        const tmp = JSON.parse(JSON.stringify(filter.ParameterSize))
        if (filter.ParameterSize.length === 0) {
          this.tableShow = JSON.parse(
            JSON.stringify(this.$store.state.parameters.totalParameter)
          )
          this.$refs.parameterTable.clearFilter()
        }
        for (let i = 0; i < this.tableShow.length; i++) {
          let judge = 0
          let judgein = 0
          for (const t of tmp) {
            judgein = 0
            if (this.tableShow[i]['ParameterSize'] === t) {
              judgein = 1
              judge = 0
              break
            }
            if (judgein === 0 && this.tableShow[i]['ParameterSize'] !== t) {
              judge = 1
            }
          }
          if (judge === 1) {
            this.tableShow.splice(i, 1)
            // 这里要注意splice在循环中的坑,要减一
            i--
          }
        }
      }

      // ParameterSize
      if (Object.keys(filter)[0] === 'DataFormatType') {
        const tmp = JSON.parse(JSON.stringify(filter.DataFormatType))
        if (filter.DataFormatType.length === 0) {
          this.tableShow = JSON.parse(
            JSON.stringify(this.$store.state.parameters.totalParameter)
          )
        }
        for (let i = 0; i < this.tableShow.length; i++) {
          let judge = 0
          let judgein = 0
          for (const t of tmp) {
            judgein = 0
            if (this.tableShow[i]['DataFormatType'] === t) {
              judgein = 1
              judge = 0
              break
            }
            if (judgein === 0 && this.tableShow[i]['DataFormatType'] !== t) {
              judge = 1
            }
          }
          if (judge === 1) {
            this.tableShow.splice(i, 1)
            // 这里要注意splice在循环中的坑,要减一
            i--
          }
        }
      }

      // SampleRate
      if (Object.keys(filter)[0] === 'SampleRate') {
        const tmp = JSON.parse(JSON.stringify(filter.SampleRate))
        if (filter.SampleRate.length === 0) {
          this.tableShow = JSON.parse(
            JSON.stringify(this.$store.state.parameters.totalParameter)
          )
        }
        for (let i = 0; i < this.tableShow.length; i++) {
          let judge = 0
          let judgein = 0
          for (const t of tmp) {
            judgein = 0
            if (this.tableShow[i]['SampleRate'] === t) {
              judgein = 1
              judge = 0
              break
            }
            if (judgein === 0 && this.tableShow[i]['SampleRate'] !== t) {
              judge = 1
            }
          }
          if (judge === 1) {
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

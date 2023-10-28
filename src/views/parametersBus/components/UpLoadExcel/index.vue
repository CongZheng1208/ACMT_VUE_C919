<template>
  <el-dialog title="Import Excel" :visible="isShow" @close="closeShow">
    <div class="upload-excel">
      <div class="btn-upload">
        <el-button
          :loading="loading"
          size="mini"
          type="primary"
          @click="handleUpload"
        >
          Import
        </el-button>
      </div>

      <input
        ref="excel-upload-input"
        class="excel-upload-input"
        type="file"
        accept=".xlsx, .xls"
        @change="handleClick"
      >
      <div
        class="drop"
        @drop="handleDrop"
        @dragover="handleDragover"
        @dragenter="handleDragover"
      >
        <i class="el-icon-upload" />
        <span>Drag file here</span>
      </div>
    </div>
  </el-dialog>
</template>

<script>
import * as XLSX from 'xlsx'
export default {
  props: {
    isShow: Boolean
  },
  data() {
    return {
      loading: false,
      excelData: {
        header: [],
        results: []
      }
    }
  },
  methods: {
    closeShow() {
      this.$emit('update:isShow', false)
    },
    // 点击导入
    handleDrop(e) {
      e.stopPropagation()
      e.preventDefault()
      if (this.loading) return
      const files = e.dataTransfer.files
      if (files.length !== 1) {
        this.$message.error('仅支持单个上传一个文件')
        return
      }
      const rawFile = files[0] // 获取文件信息
      if (!this.isExcel(rawFile)) {
        // 是不是excel文件
        this.$message.error(
          'Only supports upload .xlsx, .xls, .csv suffix files'
        )
        return false
      }
      this.upload(rawFile)
      e.stopPropagation()
      e.preventDefault()
    },
    handleDragover(e) {
      e.stopPropagation()
      e.preventDefault()
      e.dataTransfer.dropEffect = 'copy'
    },
    handleUpload() {
      this.$refs['excel-upload-input'].click() // 触发表单上传事件，跳出选择文件框
    },
    handleClick(e) {
      const files = e.target.files
      const rawFile = files[0] // only use files[0]
      if (!rawFile) return
      this.upload(rawFile)
    },
    upload(rawFile) {
      this.$refs['excel-upload-input'].value = null // fix can't select the same excel
      if (!this.beforeUpload) {
        this.readerData(rawFile)
        return
      }
      const before = this.beforeUpload(rawFile) // 判断文件上传大小
      if (before) {
        this.readerData(rawFile) // 把excel转化成数组
      }
    },
    // 限定文件大小
    beforeUpload(file) {
      const isLt1M = file.size / 1024 / 1024 < 5
      if (isLt1M) {
        return true
      }
      this.$message({
        message: '请不要上传大于5M的文件',
        type: 'warning'
      })
      return false
    },

    readerData(rawFile) {
      this.loading = true
      return new Promise((resolve, reject) => {
        const reader = new FileReader()
        reader.readAsArrayBuffer(rawFile)
        // 参数可以是 Blob 或者 File 对象异步结果将在onload 事件中体现
        reader.onload = (e) => {
          const data = e.target.result
          const workbook = XLSX.read(data, { type: 'array' })
          const firstSheetName = workbook.SheetNames[0] // "SheetJS" 取出工作表名称
          const worksheet = workbook.Sheets[firstSheetName] // 取出工作表名称对应的表格数据
          const header = this.getHeaderRow(worksheet) // 表头名
          const results = XLSX.utils.sheet_to_json(worksheet) // 输出数据，除去表头
          this.excelData.results = results
          this.excelData.header = header
          this.onSuccess && this.onSuccess(this.excelData)
          this.loading = false
          console.log('results', results)
          this.compareExcel(results)
          resolve()
        }
      })
    },
    // 比较两个数组，并存入第三个数组
    compareExcel(excelPar) {
      const tmpIndex = 0
      const tmpJudge = 0
      const tmpTotalPar = this.$store.state.parameters.totalParameter
      const resultPar = []
      // // way1遍历 11818ms
      // for(let objExcel of excelPar){
      //   tmpJudge = 0
      //   for(let objTotal of tmpTotalPar){
      //     if(objExcel["GUID"] == objTotal["Guid"]){
      //       tmpJudge = 1
      //     }
      //   }
      //   if(tmpJudge == 1)
      //     resultPar.push(objExcel)
      // }

      // way2哈希比较 17ms
      const hashTable = []
      for (const objExcel of excelPar) {
        hashTable[objExcel['GUID']] = objExcel
      }
      for (const objTotal of tmpTotalPar) {
        if (hashTable[objTotal['Guid']]) { resultPar.push(objTotal) }
      }
      this.$bus.$emit('tableSelect', resultPar, hashTable)

      // way3使用find函数 2560ms
      // for (let i = 0; i < excelPar.length; i++) {
      //   const guid = excelPar[i].GUID;
      //   const matchingElement = tmpTotalPar.find(item => item.GUID === guid);

      //   if (matchingElement) {
      //     resultPar.push(matchingElement);
      //   }
      // }

      console.log('resultPar', resultPar)
    },

    getHeaderRow(sheet) {
      const headers = []
      const range = XLSX.utils.decode_range(sheet['!ref']) //! ref: "A1:E21"
      let C
      const R = range.s.r
      /* start in the first row */
      for (C = range.s.c; C <= range.e.c; ++C) {
        /* walk every column in the range */
        const cell = sheet[XLSX.utils.encode_cell({ c: C, r: R })]
        /* find the cell in the first row */
        let hdr = 'UNKNOWN ' + C // <-- replace with your desired default
        if (cell && cell.t) hdr = XLSX.utils.format_cell(cell) // 每个头部名
        headers.push(hdr)
      }
      return headers
    },
    isExcel(file) {
      return /\.(xlsx|xls|csv)$/.test(file.name)
    }
  }
}
</script>
  <style scoped lang="scss">
  .upload-excel {
    display: flex;
    justify-content: center;
    // margin-top: 100px;
    .excel-upload-input {
      display: none;
      z-index: -9999;
    }
    .btn-upload,
    .drop {
      border: 1px dashed #bbb;
      width: 350px;
      height: 160px;
      text-align: center;
      line-height: 160px;
    }
    .drop {
      line-height: 80px;
      color: #bbb;
      i {
        font-size: 60px;
        display: block;
      }
    }
  }
  </style>

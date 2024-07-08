<template>
  <div>
    <!-- Your HTML code here -->
    <el-form ref="customForm" :model="customForm" label-width="150px" class="demo-dynamic">
      <el-form-item prop="selectionNum" label="Procedure ID:">
        <el-input-number v-model="customForm.selectionNum" controls-position="right" size="mini" />
      </el-form-item>
      <el-form-item label="Arguments:">
        <span>Parameter and Constant can be selected</span>
      </el-form-item>
      <el-form-item
        v-for="(customParameter, index) in customForm.customParameters"
        :key="customParameter.key"
        :prop="'customParameters.' + index + '.value'"
        :rules="{
          required: true, message: 'required', trigger: 'blur'
        }"
      >
        <el-select
          v-if="customParameter.type === 'select'"
          v-model="customParameter.value"
          style="width: 25vw;"
          filterable
          remote
          size="mini"
          reserve-keyword
          placeholder="search"
        >
          <el-option
            v-for="item in options.slice(0,50)"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
        <el-input
          v-if="customParameter.type === 'input'"
          v-model="customParameter.value"
          style="width: 25vw;"
          filterable
          remote
          size="mini"
          reserve-keyword
          placeholder="constant"
        />
        <div style="margin-left: 10px;display: inline-block;">
          <el-button size="mini" type="info" plain icon="el-icon-arrow-up" @click="customUp(index)" />
          <el-button
            size="mini"
            type="info"
            plain
            icon="el-icon-arrow-down"
            @click="customDown(index)"
          />
        </div>
      </el-form-item>
      <el-form-item>
        <el-row>
          <el-col :span="8">
            <el-button
              type="info"
              size="mini"
              icon="el-icon-circle-plus"
              @click="addcustomParameter"
            >Parameter</el-button>
          </el-col>
          <el-col :span="8">
            <el-button
              type="info"
              size="mini"
              icon="el-icon-circle-plus"
              @click="addConstant"
            >Constant</el-button>
          </el-col>
          <el-col :span="8">
            <el-button
              type="info"
              size="mini"
              icon="el-icon-remove"
              @click="removecustomParameter()"
            >Delete</el-button>
          </el-col>
        </el-row>
      </el-form-item>
    </el-form>
  </div>
</template>
<script>
export default {
  data() {
    return {
      customForm: {
        customParameters: [],
        selectionNum: ''
      },
      options: []
    }
  },
  methods: {
    remoteMethod(query) {
      if (query !== '') {
        setTimeout(() => {
          this.options = this.$store.state.parameters.parameterOnlyName.filter(
            (item) => {
              return item.label.toLowerCase().indexOf(query.toLowerCase()) > -1
            }
          )
        }, 200)
      } else {
        this.options = []
      }
    },
    submitForm(formName) {
      this.$refs[formName].validate((valid) => {
        if (valid) {
          alert('submit!')
        } else {
          return false
        }
      })
    },
    resetForm(formName) {
      this.$refs[formName].resetFields()
    },
    removecustomParameter() {
      var index = this.customForm.customParameters.length
      if (index !== 0) {
        this.customForm.customParameters.pop()
      }
    },
    addcustomParameter() {
      this.customForm.customParameters.push({
        value: '',
        type: 'select',
        key: Date.now()
      })
    },
    addConstant() {
      this.customForm.customParameters.push({
        value: '',
        type: 'input',
        key: Date.now()
      })
    },
    customUp(index) {
      const arr = this.customForm.customParameters
      if (index > 0 && index < arr.length) {
        const temp = arr[index]
        this.$set(this.customForm.customParameters, index, arr[index - 1])
        this.$set(this.customForm.customParameters, index - 1, temp)
      }
    },
    customDown(index) {
      const arr = this.customForm.customParameters
      if (index >= 0 && index < arr.length - 1) {
        const temp = arr[index]
        this.$set(this.customForm.customParameters, index, arr[index + 1])
        this.$set(this.customForm.customParameters, index + 1, temp)
      }
    }
  }
}
</script>

<style>
/* Your CSS code here */
</style>

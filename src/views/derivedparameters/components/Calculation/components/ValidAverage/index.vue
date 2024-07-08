<template>
  <div>
    <!-- Your HTML code here -->
    <el-form
      ref="validAverageForm"
      :model="validAverageForm"
      label-width="250px"
      class="demo-dynamic"
    >
      <el-form-item
        v-for="(validAverageParameter, index) in validAverageForm.validAverageParameters"
        :key="validAverageParameter.key"
        :label="'Parameters to be Averaged:'"
        :prop="'validAverageParameters.' + index + '.value'"
        :rules="{
          required: true, message: 'required', trigger: 'blur'
        }"
      >
        <el-select
          v-model="validAverageParameter.value"
          style="width: 30vw;"
          filterable
          remote
          size="mini"
          reserve-keyword
          placeholder="search"
          :remote-method="remoteMethod"
        >
          <el-option
            v-for="item in options.slice(0,50)"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-row>
          <el-col :span="12">
            <el-button
              type="info"
              size="mini"
              icon="el-icon-circle-plus"
              @click="addValidAverageParameter"
            >ELSE IF</el-button>
          </el-col>
          <el-col :span="12">
            <el-button
              type="info"
              size="mini"
              icon="el-icon-remove"
              @click="removeValidAverageParameter()"
            >ELSE IF</el-button>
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
      validAverageForm: {
        validAverageParameters: [
          {
            value: ''
          }
        ],
        email: ''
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
    removeValidAverageParameter() {
      var index = this.validAverageForm.validAverageParameters.length
      if (index !== 1) {
        this.validAverageForm.validAverageParameters.pop()
      }
    },
    addValidAverageParameter() {
      this.validAverageForm.validAverageParameters.push({
        value: '',
        key: Date.now()
      })
    }
  }
}
</script>

<style>
/* Your CSS code here */
</style>

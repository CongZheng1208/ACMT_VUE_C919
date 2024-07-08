<template>
  <div>
    <!-- Your HTML code here -->
    <el-form
      ref="rollingAverageForm"
      :rules="rules"
      :model="rollingAverageForm"
      label-width="200px"
    >
      <el-form-item prop="inputText" label="Parameter to Average">
        <el-select
          v-model="rollingAverageForm.inputText"
          style="width: 400px;"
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

      <el-form-item prop="selectionNum" label="Samples to Average">
        <el-input-number
          v-model="rollingAverageForm.selectionNum"
          controls-position="right"
          size="mini"
        />
      </el-form-item>
    </el-form>
  </div>
</template>

<script>
export default {
  name: 'MyComponent',
  data() {
    return {
      // Your data properties here
      rules: {
        inputText: [{ required: true, message: 'required', trigger: 'blur' }],
        selectionNum: [{ required: true, message: 'required', trigger: 'blur' }]
      },
      rollingAverageForm: {
        inputText: '',
        selectionNum: 0,
        parameterSelect: [],
        derivedParameterValue: NaN
      },
      options: []
    }
  },
  methods: {
    // Your methods here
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
    }
  }
}
</script>

<style>
/* Your CSS code here */
</style>

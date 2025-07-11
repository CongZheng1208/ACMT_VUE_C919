<template>
  <div>
    <el-form ref="rollingAverageForm"
             :rules="rules"
             :model="rollingAverageForm"
             label-width="200px">
      <el-form-item prop="inputText"
                    label="IF">
        <el-autocomplete v-model="rollingAverageForm.inputText"
                         style="width: 450px;"
                         :fetch-suggestions="fetchParameterSuggestions"
                         placeholder="Please select the parameter"
                         @select="handleSelect"
                         :clearable="true" />
        <span> = </span>
      </el-form-item>
      <el-form-item prop="selectionNum"
                    label="Samples to Average">
        <el-input-number v-model="rollingAverageForm.selectionNum"
                         controls-position="right"
                         size="mini"
                         @change="onSelectionNumChange" />
      </el-form-item>
    </el-form>
  </div>
</template>
<script>
import { getParameter } from '@/api/parameterDistinctInfo.js'
import { getDerivedParameter } from '@/api/parameterDerivedInfo.js';
import { parseJsonUntilObject } from '@/utils/json-parser.js'

export default {
  name: 'MyComponent',
  data() {
    return {
      rules: {
        inputText: [{ required: true, message: 'required', trigger: 'blur' }],
        selectionNum: [{ required: true, message: 'required', trigger: 'blur' }]
      },
      rollingAverageForm: {
        inputText: '',
        selectionNum: 0,
        parameterSelect: {},
        derivedParameterValue: NaN
      },
      options: []
    }
  },
  async created() {
    const rowId = this.$route.query.id; // 从查询参数获取
    // console.log("rowDataString:", rowDataString)
    if (rowId == "-1") {
      this.rollingAverageForm = {
        inputText: '',
        selectionNum: 0,
        parameterSelect: {},
        derivedParameterValue: ''
      }
    } else {
      const parameter_name = this.$route.query.parameter_name; // 从查询参数获取
      const result = await getDerivedParameter({ project_id: this.$store.getters.project_id, id: this.$route.query.id })

      if (result) {
        const rowData = result.data[0]
        if (rowData.calculation_rolling_average !== "{}") {
          this.rollingAverageForm = parseJsonUntilObject(rowData.calculation_rolling_average);
          this.$store.dispatch('derivedParameters/clearParameters');
          this.$store.dispatch('derivedParameters/updateRollingAverageForm', this.rollingAverageForm);
        }
      }
    }
    const storedProjectId = localStorage.getItem('project_id');
    if (storedProjectId) {
      this.$store.dispatch('user/setProject', storedProjectId);
    }
  },
  methods: {
    async fetchParameterSuggestions(query, callback) {
      if (!query) {
        return callback([]);
      }

      try {
        const res = await getParameter({ parameter_name: query, project_id: this.$store.getters.project_id });
        const suggestions = res.data.map(item => ({
          value: item.parameter_name,
          name: item.parameter_name,
          guid: item.guid,
        }));

        callback(suggestions);
      } catch (error) {
        console.error('Error fetching parameters:', error);
        callback([]);
      }
    },

    onSelectionNumChange(value) {
      this.rollingAverageForm.selectionNum = value;

      this.$store.dispatch('derivedParameters/clearParameters');
      this.$store.dispatch('derivedParameters/updateRollingAverageForm', this.rollingAverageForm);

    },

    handleSelect(item) {
      console.log("item::", item)

      this.rollingAverageForm.parameterSelect = item;
      // this.rollingAverageForm.inputGuid = item.guid;

      this.$store.dispatch('derivedParameters/clearParameters');
      this.$store.dispatch('derivedParameters/updateRollingAverageForm', this.rollingAverageForm);
    }
  }
}
</script>
<style>
/* Your CSS code here */
</style>

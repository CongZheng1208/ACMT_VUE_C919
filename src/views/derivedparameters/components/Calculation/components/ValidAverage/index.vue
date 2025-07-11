<template>
  <div>
    <el-form ref="validAverageForm"
             :model="validAverageForm"
             label-width="150px"
             class="demo-dynamic">
      <el-form-item v-for="(parameter, index) in validAverageForm.parameters"
                    :key="index"
                    :prop="`parameters[${index}].name`"
                    label="IF">
        <el-autocomplete v-model="parameter.name"
                         style="width: 450px;"
                         :fetch-suggestions="fetchParameterSuggestions"
                         placeholder="Please select the parameter"
                         @select="handleSelect"
                         :clearable="true" />
        <span> = </span>
      </el-form-item>
      <el-form-item>
        <el-row>
          <el-col :span="12">
            <el-button type="info"
                       size="mini"
                       icon="el-icon-circle-plus"
                       @click="addValidAverageParameter()">Add ELSE IF</el-button>
          </el-col>
          <el-col :span="12">
            <el-button type="info"
                       size="mini"
                       icon="el-icon-remove"
                       @click="removeValidAverageParameter()">Remove ELSE IF</el-button>
          </el-col>
        </el-row>
      </el-form-item>
    </el-form>
  </div>
</template>
<script>
import { getParameter } from '@/api/parameterDistinctInfo.js'
import { getDerivedParameter } from '@/api/parameterDerivedInfo.js';
import { parseJsonUntilObject } from '@/utils/json-parser.js'

export default {
  data() {
    return {
      validAverageForm: {
        parameters: [{
          inputText: "",
          value: "",
          name: "",
          guid: "",
        }]
      },
      options: []
    }
  },

  async created() {
    const rowId = this.$route.query.id; // 从查询参数获取
    // console.log("rowDataString:", rowDataString)
    if (rowId == "-1") {
      this.validAverageForm = {
        parameters: [{
          inputText: "",
          value: "",
          name: "",
          guid: "",
        }]
      }
    } else {
      const parameter_name = this.$route.query.parameter_name; // 从查询参数获取
      const result = await getDerivedParameter({ project_id: this.$store.getters.project_id, id: this.$route.query.id })

      if (result) {
        const rowData = result.data[0]
        if (rowData.calculation_valid_average !== "{}") {
          this.validAverageForm = parseJsonUntilObject(rowData.calculation_valid_average);
          console.log("validAverageForm???", this.validAverageForm)
        }
      }
    }
    const storedProjectId = localStorage.getItem('project_id');
    if (storedProjectId) {
      this.$store.dispatch('user/setProject', storedProjectId);
    }
  },
  // created() {
  //   // const rowDataString = this.$route.query.rowData;
  //   // if (rowDataString && JSON.parse(rowDataString).calculation_valid_average != '{}') {
  //   //   this.validAverageForm = parseJsonUntilObject(JSON.parse(rowDataString).calculation_valid_average);
  //   // }

  //   const rowDataString = this.$route.query.rowData; // 从查询参数获取
  //   if (rowDataString) {
  //     if (JSON.parse(rowDataString).id == -1) {
  //       this.validAverageForm = {
  //         parameters: [{
  //           inputText: "",
  //           value: "",
  //           name: "",
  //           guid: "",
  //         }]
  //       }
  //     } else if (rowDataString && JSON.parse(rowDataString).calculation_valid_average != '{}') {
  //       this.validAverageForm = parseJsonUntilObject(JSON.parse(rowDataString).calculation_valid_average);
  //     }
  //   }
  // },
  methods: {

    async fetchParameterSuggestions(query, callback) {
      if (!query) {
        return callback([]);
      }
      try {
        const res = await getParameter({ parameter_name: query, project_id: this.$store.getters.project_id });
        const suggestions = res.data.map(item => ({
          inputText: item.inputText,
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

    handleSelect(item) {
      this.validAverageForm.parameters[this.validAverageForm.parameters.length - 1] = item;
      // this.rollingAverageForm.inputGuid = item.guid;

      this.$store.dispatch('derivedParameters/clearParameters');
      this.$store.dispatch('derivedParameters/updateValidAverageForm', this.validAverageForm);
    },


    removeValidAverageParameter() {
      var index = this.validAverageForm.parameters.length
      if (index !== 1) {
        this.validAverageForm.parameters.pop()
        this.$store.dispatch('derivedParameters/clearParameters');
        this.$store.dispatch('derivedParameters/updateValidAverageForm', this.validAverageForm);
      }
    },
    addValidAverageParameter() {
      this.validAverageForm.parameters.push({
        inputText: "",
        value: "",
        name: "",
        guid: "",
      })
    }
  }
}
</script>
<style>
/* Your CSS code here */
</style>

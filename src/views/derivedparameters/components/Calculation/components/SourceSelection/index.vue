<template>
  <el-form :model="selectionForm"
           label-width="120px">
    <el-form-item prop="inputText"
                  label="IF">
      <el-autocomplete v-model="selectionForm.inputText"
                       style="width: 450px;"
                       :fetch-suggestions="fetchParameterSuggestions"
                       placeholder="Please select the parameter"
                       @select="handleSelect"
                       :clearable="true" />
      <span> = </span>
    </el-form-item>
    <el-form-item label="Else Info">
      <el-row v-for="(item, index) in selectionForm.elseInfo"
              :key="index"
              :style="{ marginBottom: '10px' }">
        <el-input-number v-model="item.value"
                         controls-position="right"
                         size="mini" /> <span>Then Use</span>
        <el-autocomplete v-model="item.inputText"
                         style="width: 250px;"
                         :fetch-suggestions="fetchParameterSuggestions"
                         placeholder="Please select the parameter"
                         @select="(selectedItem) => handleElseSelect(selectedItem, index)"
                         :clearable="true" />
      </el-row>
    </el-form-item>
    <el-form-item>
      <el-row>
        <el-col :span="12">
          <el-button type="info"
                     size="mini"
                     icon="el-icon-circle-plus"
                     @click="addElsePage">ELSE IF</el-button>
        </el-col>
        <el-col :span="12">
          <el-button type="info"
                     size="mini"
                     icon="el-icon-remove"
                     @click="removeElsePage">ELSE IF</el-button>
        </el-col>
      </el-row>
    </el-form-item>
  </el-form>
</template>
<script>
import { getParameter } from '@/api/parameterDistinctInfo.js'
import { getDerivedParameter } from '@/api/parameterDerivedInfo.js';
import { parseJsonUntilObject } from '@/utils/json-parser.js'

export default {
  data() {
    return {
      selectionForm: {
        inputText: '',
        inputGuid: '',
        elseInfo: [
          {
            inputText: "",
            inputGuid: "",
            value: ""
          }
        ],
        derivedParameterValue: NaN
      }
    };
  },
  async created() {
    const rowId = this.$route.query.id; // 从查询参数获取
    // console.log("rowDataString:", rowDataString)
    if (rowId == "-1") {
      this.selectionForm = {
        inputText: '',
        inputGuid: '',
        elseInfo: [
          {
            inputText: "",
            inputGuid: "",
            value: ""
          }
        ],
        derivedParameterValue: NaN
      }
    } else {
      const parameter_name = this.$route.query.parameter_name; // 从查询参数获取
      const result = await getDerivedParameter({ project_id: this.$store.getters.project_id, id: this.$route.query.id })

      if (result) {
        const rowData = result.data[0]
        if (rowData.calculation_source_selection !== "{}") {
          this.selectionForm = parseJsonUntilObject(rowData.calculation_source_selection);
          console.log("finally the selectionForm is:", this.selectionForm)
          this.$store.dispatch('derivedParameters/clearParameters');
          this.$store.dispatch('derivedParameters/updateSelectionForm', this.selectionForm);
        }
      }
    }
    const storedProjectId = localStorage.getItem('project_id');
    if (storedProjectId) {
      this.$store.dispatch('user/setProject', storedProjectId);
    }
  },

  // created() {
  //   const rowDataString = this.$route.query.rowData; // 从查询参数获取
  //   if (rowDataString) {
  //     if (JSON.parse(rowDataString).id == -1) {
  //       this.selectionForm = {
  //         inputText: '',
  //         inputGuid: '',
  //         elseInfo: [
  //           {
  //             inputText: "",
  //             inputGuid: "",
  //             value: ""
  //           }
  //         ],
  //         derivedParameterValue: NaN
  //       }
  //     } else if (rowDataString && JSON.parse(rowDataString).calculation_source_selection != '{}') {
  //       this.selectionForm = parseJsonUntilObject(JSON.parse(rowDataString).calculation_source_selection);
  //     }
  //   }
  // },
  methods: {
    addElsePage() {
      this.selectionForm.elseInfo.push({
        inputText: "",
        inputGuid: "",
        value: ""
      });
    },
    removeElsePage() {
      if (this.selectionForm.elseInfo.length > 1) {
        this.selectionForm.elseInfo.pop()
      }
    },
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

    handleSelect(item) {
      this.selectionForm.inputText = item.name; // Set the display value
      this.selectionForm.inputGuid = item.guid; // Store the guid

      this.$store.dispatch('derivedParameters/clearParameters');
      this.$store.dispatch('derivedParameters/updateSelectionForm', this.selectionForm);
    },

    handleElseSelect(item, index) {
      // 确保您使用的是传入的索引，而不是最后一项
      this.selectionForm.elseInfo[index].inputText = item.name;
      this.selectionForm.elseInfo[index].inputGuid = item.guid;

      // 清空参数和更新选择表单
      this.$store.dispatch('derivedParameters/clearParameters');
      this.$store.dispatch('derivedParameters/updateSelectionForm', this.selectionForm);
    }
  }
};
</script>
<style scoped>
.action-col {
  display: flex;
  align-items: center;
}
</style>

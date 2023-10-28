<template>
  <div>
    <!-- Your HTML code here -->
    <el-form :model="customForm" ref="customForm" label-width="150px" class="demo-dynamic">
      <el-form-item prop="selectionNum" label="Procedure ID:">
        <el-input-number controls-position="right" v-model="customForm.selectionNum" size="mini"></el-input-number>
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
          style="width: 25vw;"
          v-model="customParameter.value"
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
          ></el-option>
        </el-select>

        <el-input
          v-if="customParameter.type === 'input'"
          style="width: 25vw;"
          v-model="customParameter.value"
          filterable
          remote
          size="mini"
          reserve-keyword
          placeholder="constant"
        ></el-input>
        <div style="margin-left: 10px;display: inline-block;">
          <el-button size="mini" type="info" plain icon="el-icon-arrow-up" @click="customUp(index)"></el-button>
          <el-button
            size="mini"
            type="info"
            plain
            icon="el-icon-arrow-down"
            @click="customDown(index)"
          ></el-button>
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
        selectionNum: "",
      },
      options: [],
    };
  },
  methods: {
    remoteMethod(query) {
      if (query !== "") {
        setTimeout(() => {
          this.options = this.$store.state.parameters.parameterOnlyName.filter(
            (item) => {
              return item.label.toLowerCase().indexOf(query.toLowerCase()) > -1;
            }
          );
        }, 200);
      } else {
        this.options = [];
      }
    },
    submitForm(formName) {
      this.$refs[formName].validate((valid) => {
        if (valid) {
          alert("submit!");
        } else {
          return false;
        }
      });
    },
    resetForm(formName) {
      this.$refs[formName].resetFields();
    },
    removecustomParameter() {
      var index = this.customForm.customParameters.length;
      if (index !== 0) {
        this.customForm.customParameters.pop();
      }
    },
    addcustomParameter() {
      this.customForm.customParameters.push({
        value: "",
        type: "select",
        key: Date.now(),
      });
    },

    addConstant() {
      this.customForm.customParameters.push({
        value: "",
        type: "input",
        key: Date.now(),
      });
    },

    customUp(index) {
      let arr = this.customForm.customParameters;
      if (index > 0 && index < arr.length) {
        let temp = arr[index];
        this.$set(this.customForm.customParameters, index, arr[index - 1]);
        this.$set(this.customForm.customParameters, index - 1, temp);
      }
    },
    customDown(index) {
      let arr = this.customForm.customParameters;
      if (index >= 0 && index < arr.length - 1) {
        let temp = arr[index];
        this.$set(this.customForm.customParameters, index, arr[index + 1]);
        this.$set(this.customForm.customParameters, index + 1, temp);
      }
    },
  },
};
</script>
    
    <style>
/* Your CSS code here */
</style>
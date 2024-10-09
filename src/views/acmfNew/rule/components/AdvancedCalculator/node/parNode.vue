<template>
  <div class="drag-node">
    <div class="drag-header">
      {{ itemData.userData.title }}
      <i
        style="float: right; cursor: pointer"
        class="el-icon-close close"
        @click="deleteNode"
      ></i>
    </div>

    <div class="drag-content">
      <el-row type="flex">
        <el-col :span="8" style="display: flex; align-items: center">
          <el-tag>function</el-tag>
        </el-col>
        <el-col :span="16">
          <el-select
            v-model="itemData.userData.inputFunc"
            size="small"
            filterable
            placeholder="Function"
          >
            <el-option
              v-for="item in itemData.userData.arrayFunc"
              :key="item.value"
              :value="item.value"
              :label="item.value"
            />
          </el-select>
        </el-col>
      </el-row>
      <el-row> </el-row>
      <el-row style="margin-top: 5px" type="flex">
        <el-col :span="8" style="display: flex; align-items: center">
          <el-tag>{{ itemData.userData.title }}</el-tag>
        </el-col>
        <el-col :span="16">
          <el-select
            v-model="itemData.userData.inputPar"
            size="small"
            filterable
            placeholder="Parameters"
            remote
            :remote-method="sliceParameters"
          >
            <el-option
              v-for="item in parameterOptions"
              :key="item.Guid"
              :value="item.Name"
              :label="item.Name"
            />
          </el-select>
        </el-col>
      </el-row>
    </div>
  </div>
</template>

<script>
export default {
  name: "DragNode",
  data() {
    return {
      // 定义一个参数变量值来截取搜索到的参数，减轻渲染负担
      parameterOptions: [],
    };
  },

  props: {
    itemData: {
      type: Object,
    },
    canvasNode: {
      type: Object,
    },
    judgeRoot: {
      type: Number,
    },
  },
  created() {},
  methods: {
    /***
     * @description:el-select搜索优化，减轻负担
     * @author:flylongwang
     */
    sliceParameters(val) {
      if (this.itemData.userData.title == "Parameters") {
        this.parameterOptions = this.$store.state.parameters.totalParameter
          .filter((item) => item.Name.indexOf(val) > -1)
          .slice(0, 10);
      } else {
        for (let i = 0; i < this.$store.state.rules.totalRule.length; i++) {
          let tmpObj = {
            Name: this.$store.state.rules.totalRule[i].name,
            Guid: this.$store.state.rules.totalRule[i].name,
          };
          this.parameterOptions.push(tmpObj);
        }
        console.log(this.parameterOptions)
      }
    },
    /***
     * @description:触发删除操作，并以弹窗操作确保安全
     * @author:flylongwang
     */
    deleteNode() {
      this.$confirm(
        "This operation will permanently delete the node and its child nodes. Do you want to continue?",
        "Notice",
        {
          confirmButtonText: "confirm",
          cancelButtonText: "cancel",
          type: "warning",
        }
      )
        .then(() => {
          this.$emit("del", this.itemData.id);
          if (this.$store.state.rules.judgeRoot == 0) {
            this.$message({
              type: "success",
              message: "successfully deleted!",
            });
          } else {
            this.$message({
              type: "warning",
              message: "disable deletion of root node!",
            });
          }
        })
        .catch(() => {
          this.$message({
            type: "info",
            message: "failed deleted!",
          });
        });
    },
  },
};
</script>

<style scoped>
.el-input__inner {
  color: blue;
}
.drag-node {
  width: 250px;
  box-shadow: 0 2px 3px 0 rgba(0, 112, 204, 0.06);
  background-color: #fff;
  border-radius: 0 0 5px 5px;
  /* overflow: hidden; */
}

.drag-header {
  padding: 5px;
  border-radius: 5px 5px 0 0;
  color: #fff;
  background-color: #666666;
  border: 1px solid #aaa;
}

.drag-content {
  color: #222;
  padding: 10px;
  border: 1px solid #d9d9d9;
  border-top: none;
  border-radius: 0 0 5px 5px;
}

.drag-history {
  padding: 5px 0;
  font-size: 12px;
  border-top: 1px solid #eee;
  margin-top: 10px;
}
</style>

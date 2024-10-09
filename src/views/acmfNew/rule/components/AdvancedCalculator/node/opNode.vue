<template>
  <div class="drag-node">
    <div class="drag-header">
      {{ itemData.userData.title }}
      <i
        style="float: right; cursor: pointer"
        class="el-icon-close close"
        @click="deleteNode"
      ></i>
      <i
        style="float: right; cursor: pointer"
        class="el-icon-plus"
        @click="addNode"
      ></i>
    </div>
    <div class="drag-content">
      <div class="info">
        <el-select
          v-model="itemData.userData.input"
          size="small"
          filterable
          placeholder="Operators"
        >
          <el-option
            v-for="item in itemData.userData.opArray"
            :key="item.value"
            :value="item.value"
            :label="item.value"
          />
        </el-select>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: "DragNode",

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
  data() {
    return {};
  },
  created() {},
  methods: {
    /***
     * @description:触发增加节点操作，并弹窗让用户选择类型
     * @author:flylongwang
     */
    addNode() {
      this.$emit("add", this.itemData.id);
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

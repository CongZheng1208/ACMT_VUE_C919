<template>
  <div>
    <el-row :gutter="4">
      <el-col>
        <div>{{ drag ? '拖拽中' : '拖拽停止' }}</div>
          <draggable 
            v-model="myArray"
            chosenClass="chosen"
            forceFallback="true"
            group="people"
            animation="1000"
            @start="onStart"
            @end="onEnd"
          >
            <transition-group>
              <div 
              class="item"
              v-for="item in myArray"
              :key="item.id"
              >
              {{item.name}}
              </div>
            </transition-group>
          </draggable>
      </el-col>
    </el-row>
  </div>
</template>
<script>
import draggable from 'vuedraggable'
export default {
  components: {
    draggable
  },
  data() {
    return {
      drag: false,
      // 定义要被拖拽对象的数组
      myArray:[
        {id:1,name:'Parameter 1'},
        {id:2,name:'Parameter 2'},
        {id:3,name:'Parameter 3'},
      ]
    }
  },
  methods: {
    // 开始拖拽事件
    onStart() {
      this.drag = true
    },
    // 拖拽结束事件
    onEnd() {
      this.drag = false
    }
  }
}
</script>
<style>
.item {
  padding: 6px;
  background-color: #fdfdfd;
  border: 1px solid #eee;
  margin-bottom: 10px;
  /* 改变元素费光标 （可移动） */
  cursor: move;
}
/* 选中样式 */
.chosen {
  border: 1px solid #3089dc;
}
</style>
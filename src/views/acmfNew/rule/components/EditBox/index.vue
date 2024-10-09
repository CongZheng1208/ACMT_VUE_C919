<template>
  <div>
    <el-row>
      <el-col :span="16">
        <el-row>
          <el-input
            type="textarea"
            placeholder="please define the rule"
            v-model="computeStr"
            :autosize="{ minRows: 3 }"
            @focus="setFocusedIndex()"
            @blur="blurFocusedIndex()"
          >
          </el-input>
        </el-row>

        <el-row v-if="!$v.validateRule.required">
          <span style="color: red"
            >Field is required! You can press the generate button to generate
            rules</span
          >
        </el-row>
        <el-row v-if="!$v.validateRule.conditionBracketCheck">
          <el-row>
            <span style="color: red">Brackets don't match</span>
          </el-row>
          <el-row>
            <div>
              <el-col :span="4">
                <span style="color: black">Suggestion:</span>
              </el-col>
              <el-col :span="20">
                <el-link
                  underline
                  style="color: black; word-break: break-all"
                  @click="replaceSuggestion()"
                  >{{ bracketSuggestions }}</el-link
                >
              </el-col>
            </div>
          </el-row>
        </el-row>
        <el-row v-if="!$v.validateRule.conditionParametersCheck">
          <el-row>
            <span style="color: red">Invalid input</span>
          </el-row>
        </el-row>
        <el-row v-if="!$v.validateRule.nearOperatorString">
          <el-row>
            <span style="color: red">Invalid operator input</span>
          </el-row>
        </el-row>
        <el-row v-if="!$v.validateRule.nearParameterString">
          <el-row>
            <span style="color: red">Invalid parameters input</span>
          </el-row>
        </el-row>
      </el-col>
      <el-col :push="1" :span="6">
        <el-row>
          <el-button
            style="width: 5vw"
            type="info"
            icon="el-icon-plus"
            size="mini"
            @click="addTimer()"
            >Timer</el-button
          >
          <el-button
            style="width: 5vw"
            type="info"
            icon="el-icon-minus"
            size="mini"
            @click="removeTimer()"
            >Timer</el-button
          >
        </el-row>
        <el-row style="margin-top: 10px">
          <el-button
            style="width: 5vw"
            type="info"
            icon="el-icon-plus"
            size="mini"
            @click="addMemory()"
            >Mem</el-button
          >
          <el-button
            style="width: 5vw"
            type="info"
            icon="el-icon-minus"
            size="mini"
            @click="removeMemory()"
            >Mem</el-button
          >
        </el-row>
      </el-col>
    </el-row>

    <el-row>
      <Memory
        v-for="(item, index1) in memoryIndex"
        :key="index1"
        ref="memory_Index"
        :index="index1"
        :content="contentMemory[index1]"
        @passIndex="passIndex"
      />
    </el-row>
    <el-row>
      <Timer
        v-for="(item, index1) in timerIndex"
        :key="index1"
        :index="index1"
        :content="contentTimer[index1]"
        ref="timer_Index"
      />
    </el-row>
  </div>
</template>

<script>
import PopoverSel from "../PopoverSel";
import Memory from "../EditBox/Memory/index.vue";
import Timer from "../EditBox/Timer/index.vue";
import AdvancedCalculator from "@/views/acmf/rule/components/AdvancedCalculator";

import {
  conditionBracketCheck,
  conditionParametersCheck,
  nearOperatorString,
  nearParameterString,
} from "../../../../../utils/ruleValidator.js";
import { conditionBracketSuggest } from "../../../../../utils/ruleSuggestions.js";

import { required } from "vuelidate/lib/validators";
import integer from "vuelidate/lib/validators/integer";

// import {
//   reformParameter,
//   parseContentInfo,
//   strParseXml,
// } from "../../../../../utils/xmlParse.js";
export default {
  components: {
    PopoverSel,
    Memory,
    Timer,
    AdvancedCalculator,
  },
  directives: {
    clickOutside: {
      // 初始化指令
      bind(el, binding, vnode) {
        function documentHandler(e) {
          // 这里判断点击的元素是否是本身，是本身，则返回
          if (el.contains(e.target)) {
            return false;
          }
          // 判断指令中是否绑定了函数
          if (binding.expression) {
            // 如果绑定了函数 则调用那个函数，此处binding.value就是handleClose方法
            binding.value(e);
            // this.showOff()
          }
        }
        // 给当前元素绑定个私有变量，方便在unbind中可以解除事件监听
        el.__vueClickOutside__ = documentHandler;
        document.addEventListener("click", documentHandler);
      },
      update() {},
      unbind(el, binding) {
        // 解除事件监听
        document.removeEventListener("click", el.__vueClickOutside__);
        delete el.__vueClickOutside__;
      },
    },
  },
  props: {
    index: {
      type: Number,
      required: true,
      default: -1,
    },
    selectedData: {
      type: Array,
      required: true,
    },
    content: {
      type: Object,
      required: false,
      default: function () {
        return {};
      },
    },
  },
  watch: {
    content(newValue, oldValue) {
      this.computeStr = this.replaceParGuid(newValue["condition"]);
      this.contentMemory = newValue["memory"];
      this.contentTimer = this.content["timer"];
      console.log("newValue", newValue);
      for (let i = 0; i < newValue["memory"].length; i++) {
        this.$set(this.memoryIndex, this.memoryIndex.length, {});
      }
      for (let i = 0; i < newValue["timer"].length; i++) {
        this.$set(this.timerIndex, this.timerIndex.length, {});
      }
    },
  },
  data() {
    return {
      memoryIndex: [],
      timerIndex: [],
      showStyle: 0,
      activeNames: ["1"],
      saveInfo: {},
      validateRule: "",
      bracketSuggestions: "",
      computeStr: " ",
      contentMemory: [],
      contentTimer: [],
    };
  },

  validations: {
    validateRule: {
      required,
      // 括号匹配
      conditionBracketCheck,
      // 参数匹配
      conditionParametersCheck,
      nearOperatorString,
      nearParameterString,
    },
  },
  mounted() {
    if (this.content) {
      this.computeStr = this.content["condition"]
        ? this.replaceParGuid(this.content["condition"])
        : "";
      this.contentMemory = this.content["memory"] ? this.content["memory"] : [];
      this.contentTimer = this.content["timer"] ? this.content["timer"] : [];
      if (this.content["memory"]) {
        for (let i = 0; i < this.content["memory"].length; i++) {
          this.$set(this.memoryIndex, this.memoryIndex.length, {});
        }
      }
      if (this.content["timer"]) {
        for (let i = 0; i < this.content["timer"].length; i++) {
          this.$set(this.timerIndex, this.timerIndex.length, {});
        }
      }
    } else {
    }
  },
  methods: {
    // 键入数据
    addInfo(index, str) {
      const textArea =
        this.$refs.memory_Index[index].$el.querySelector("textarea");
      const cursorPos = textArea.selectionStart; // 获取光标位置
      this.$refs.memory_Index[index].computeStr =
        this.$refs.memory_Index[index].computeStr.slice(0, cursorPos) +
        str +
        this.$refs.memory_Index[index].computeStr.slice(cursorPos);
    },

    passIndex(index) {
      if (index == -1) {
        this.$emit("passIndex", -1, -1);
      } else this.$emit("passIndex", this.index, index);
    },
    blurFocusedIndex() {
      // this.$emit("passIndex", -1, -1);
    },

    setFocusedIndex() {
      this.$emit("passIndex", this.index, -1);
    },

    // @intro: 实现校验效果
    validateChildData(Data) {
      // 将输入框的值赋予变量
      this.computeStr = Data;
      this.bracketSuggestions = conditionBracketSuggest(Data);
      this.validateRule = Data;
      this.$v.validateRule.$touch();
      if (this.$v.$invalid) this.showStyle = 2;
      else this.showStyle = 1;
    },

    replaceSuggestion() {
      this.$refs.popOverSel.inputInitial(this.bracketSuggestions);
    },

    replaceString(data) {
      this.$refs.popOverSel.inputInitial(data);
    },

    // @intro: 点击框外颜色变化
    clickOutsideShow() {
      if (this.showStyle !== 2) this.showStyle = 0;
    },

    // @intro: 初始化editbox中的内容
    editBoxInitial(info) {
      // 清空原来有的内容
      for (let i = 0; i < this.memoryIndex.length; i++) {
        this.removeMemory();
      }
      for (let i = 0; i < this.timerIndex.length; i++) {
        this.removeTimer();
      }
      // 记录time和memory的长度
      let memoryLength = 0;
      let timeLength = 0;
      console.log(info);
      if (info !== undefined) {
        if (Object.keys(info).includes("memoryBox")) {
          memoryLength = info["memoryBox"].length;
        }
        if (Object.keys(info).includes("timeBox")) {
          timeLength = info["timeBox"].length;
        }

        // 按照长度增加相应模块内容
        for (let i = 0; i < memoryLength; i++) {
          this.addMemory();
          this.$nextTick(() => {
            this.$refs["memory_Index"][i].memoryBoxInitial(
              info["memoryBox"][i]
            );
          });
        }
        for (let i = 0; i < timeLength; i++) {
          this.addTimer();
          this.$nextTick(() => {
            this.$refs["timer_Index"][i].timerInitial(info["timeBox"][i]);
          });
        }
        this.$refs["popOverSel"].inputInitial(info["computeBox"]);
      }
    },

    // 将参数名替换为参数的Guid
    replaceParName(data) {
      const sortedParams = this.$store.getters.parameters.sort(
        (a, b) => b.Name.length - a.Name.length
      );
      sortedParams.forEach((param) => {
        const regex = new RegExp(param.Name, "g"); // 创建全局匹配正则表达式
        data = data.replace(regex, param.Guid);
      });

      return data;
    },

    // 将参数Guid替换为参数的Name
    replaceParGuid(data) {
      this.$store.getters.parameters.forEach((param) => {
        const regex = new RegExp(param.Guid, "g"); // 创建全局匹配正则表达式
        data = data.replace(regex, param.Name);
      });
      return data;
    },

    // @intro: 增加memory模块
    addMemory() {
      this.memoryIndex.push({});
      this.contentMemory.push({});
    },
    // @intro: 减少memory模块
    removeMemory() {
      this.memoryIndex.pop({});
      this.contentMemory.pop({});
    },
    // @intro: 增加Timer模块
    addTimer() {
      this.timerIndex.push({});
      this.contentTimer.push({});
    },
    // @intro: 减少Timer模块
    removeTimer() {
      this.timerIndex.pop({});
      this.contentTimer.pop({});
    },
    // @intro: 点IF框获取该框中Span的焦点
    focusSpan() {
      this.$refs.popOverSel.focusCompute();
      // this.$refs.popOverSel.inputFocus("")
      if (this.showStyle !== 2) this.showStyle = 1;
      // this.inputDiv=''
    },
    // @intro: 随机数生成
    getRandomString(len) {
      const _charStr =
        "abacdefghjklmnopqrstuvwxyzABCDEFGHJKLMNOPQRSTUVWXYZ0123456789";
      const min = 0;
      const max = _charStr.length - 1;
      let _str = ""; // 定义随机字符串 变量
      // 判断是否指定长度，否则默认长度为15
      len = len || 15;
      // 循环生成字符串
      for (var i = 0, index; i < len; i++) {
        index = (function (randomIndexFunc, i) {
          return randomIndexFunc(min, max, i, randomIndexFunc);
        })(function (min, max, i, _self) {
          let indexTemp = Math.floor(Math.random() * (max - min + 1) + min);
          const numStart = _charStr.length - 10;
          if (i === 0 && indexTemp >= numStart) {
            indexTemp = _self(min, max, i, _self);
          }
          return indexTemp;
        }, i);
        _str += _charStr[index];
      }
      return _str;
    },
    generateComputeStr() {
      let condition = "",
        memory = [],
        timer = [],
        parameters = [];
      parameters = this.selectedData;
      condition = this.replaceParName(this.computeStr);

      for (let i = 0; i < this.memoryIndex.length; i++) {
        let memory_each = {
          type: this.$refs.memory_Index[i].memoryType,
          condition: this.replaceParName(this.$refs.memory_Index[i].computeStr),
        };
        memory.push(memory_each);
      }

      for (let i = 0; i < this.timerIndex.length; i++) {
        let timer_each = {
          type: this.$refs.timer_Index[i].timerTypeLeft,
          condition:
            this.$refs.timer_Index[i].timerTypeRight +
            "(" +
            this.$refs.timer_Index[i].timerTypeLeft +
            ")",
        };
        timer.push(timer_each);
      }
      return { condition, memory, timer, parameters };
    },
  },
};
</script>

<style scoped>
/* 外层div */
.content-arrbox {
  width: auto;
  height: 15vh;
  box-sizing: border-box;
  background-color: white;
  border: 2px solid #dcdee2;
  border-radius: 4px;
  font-size: 12px;
  text-align: left;
  word-wrap: break-word;
  overflow: auto;
}

.content-arrbox-active {
  width: auto;
  height: 15vh;
  box-sizing: border-box;
  background-color: white;
  border: 2px solid #00aaff;
  border-radius: 4px;
  font-size: 12px;
  text-align: left;
  word-wrap: break-word;
  overflow: auto;
}

.content-arrbox-fail {
  width: auto;
  height: 15vh;
  box-sizing: border-box;
  background-color: white;
  border: 2px solid #ff3b00;
  border-radius: 4px;
  font-size: 12px;
  text-align: left;
  word-wrap: break-word;
  overflow: auto;
}
</style>

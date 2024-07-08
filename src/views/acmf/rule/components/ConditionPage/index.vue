<!--
@author: flylongwang
@intro: condition2.0
-->
<template>
  <div style="height: 80vh">
    <el-row :gutter="20">
      <el-col :span="16">
        <div style="height: 70vh; overflowx: auto">
          <el-row>
            <p>
              <b>Formula Editor</b>
            </p>
          </el-row>
          <el-row>
            <el-col :span="2">
              <el-row>
                <span>IF</span>
              </el-row>
            </el-col>
            <el-col :span="22">
              <EditBox ref="ifIndex" />
            </el-col>
          </el-row>
          <el-row
            v-for="(item, index) in elseComputeIndex"
            :key="index"
            style="margin-top: 10px"
          >
            <el-col :span="2">
              <span>ELSE IF</span>
            </el-col>
            <el-col :span="22">
              <EditBox ref="elseIndex" />
            </el-col>
          </el-row>
          <el-row style="margin-top: 10px">
            <el-col :push="2" :span="14">
              <el-button
                style="width: 90px"
                type="info"
                icon="el-icon-plus"
                size="mini"
                @click="addElseCompute()"
              />
              <el-button
                style="width: 90px"
                type="info"
                icon="el-icon-minus"
                size="mini"
                @click="removeElseCompute()"
              />
            </el-col>
          </el-row>
        </div>
      </el-col>

      <el-col :span="8">
        <p>
          <b>Building Blocks</b>
        </p>
        <!-- 主面板的右方区域 -->
        <div>
          <el-row>
            <el-col>
              <el-button
                v-for="(operator, index) in operator[0]"
                :key="index"
                plain
                :type="operator.type"
                style="width: 65px"
                size="mini"
                @click="addContent(operator.name)"
                >{{ operator.name }}</el-button
              >
            </el-col>
          </el-row>
          <el-row>
            <el-col>
              <el-button
                v-for="(operator, index) in operator[1]"
                :key="index"
                style="width: 65px"
                :type="operator.type"
                plain
                size="mini"
                @click="addContent(operator.name)"
                >{{ operator.name }}</el-button
              >
            </el-col>
          </el-row>
          <el-row>
            <el-col>
              <el-button
                v-for="(operator, index) in operator[2]"
                :key="index"
                style="width: 65px"
                :type="operator.type"
                size="mini"
                plain
                @click="addContent(operator.name)"
                >{{ operator.name }}</el-button
              >
            </el-col>
          </el-row>
          <el-row>
            <el-col>
              <el-button
                v-for="(operator, index) in operator[3]"
                :key="index"
                style="width: 65px"
                :type="operator.type"
                size="mini"
                plain
                @click="addContent(operator.name)"
                >{{ operator.name }}</el-button
              >
            </el-col>
          </el-row>
          <el-row>
            <el-col>
              <el-button
                v-for="(operator, index) in operator[4]"
                :key="index"
                style="width: 65px"
                :type="operator.type"
                size="mini"
                plain
                @click="addContent(operator.name)"
                >{{ operator.name }}</el-button
              >
            </el-col>
          </el-row>
          <el-row style="margin-top: 10px">
            <el-col :span="12">
              <p>
                <b>Input Parameter Name</b>
              </p>
              <el-select
                v-model="dataSelect"
                size="small"
                filterable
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
            <el-col :span="12">
              <p>
                <b>Parameter Decoding</b>
              </p>
              <el-select
                v-model="functionSelect"
                size="small"
                class="custom-dropdown"
                filterable
              >
                <el-option
                  v-for="item in functionOptions"
                  :key="item.label"
                  :value="item.value"
                  :label="item.label"
                />
              </el-select>
            </el-col>
          </el-row>
          <el-row style="margin-top: 10px">
            <el-button type="primary" size="mini" @click="addFromSelect"
              >录入</el-button
            >
          </el-row>

          <!-- 处理event -->
          <el-row style="margin-top: 10px">
            <el-col :span="12">
              <p>
                <b>Input Event Name</b>
              </p>
              <el-select v-model="eventNameSelect" size="small" filterable>
                <el-option
                  v-for="item in $store.state.rules.totalRule"
                  :key="item.name"
                  :value="item.name"
                  :label="item.name"
                />
              </el-select>
            </el-col>
            <el-col :span="12">
              <p>
                <b>Event Decoding</b>
              </p>
              <el-select
                v-model="eventFunctionSelect"
                size="small"
                class="custom-dropdown"
                filterable
              >
                <el-option
                  v-for="item in eventFunctionOptions"
                  :key="item.label"
                  :value="item.value"
                  :label="item.label"
                />
              </el-select>
            </el-col>
          </el-row>

          <el-row style="margin-top: 10px">
            <el-button type="primary" size="mini" @click="addEventFromSelect"
              >录入</el-button
            >
          </el-row>
        </div>
      </el-col>
    </el-row>
  </div>
</template>

<script>
import EditBox from "../EditBox";
import { reformParameter } from "@/utils/xmlParse.js";
export default {
  components: {
    EditBox,
  },
  data() {
    return {
      // 定义一个参数变量值来截取搜索到的参数，减轻渲染负担
      parameterOptions: [],
      saveJson: [],
      functionSelect: "",
      dataSelect: "",
      contentInfo: [],
      elseComputeIndex: [],
      functionOptions: [
        {
          label: "Scaled Value",
          value: "param_value_scaled",
        },
        {
          label: "Is_Valid ?",
          value: "param_is_valid",
        },
        {
          label: "Is_Updated ?",
          value: "param_is_updated",
        },
        {
          label: "Is_Acquired",
          value: "param_is_acquired",
        },
        {
          label: "Is_Derived",
          value: "param_is_derived",
        },
        {
          label: "Unscaled Value",
          value: "param_value_unscaled",
        },
        {
          label: "Unmasked Validity",
          value: "param_validity_unmasked",
        },
        {
          label: "Raw Value & Validity",
          value: "param_raw",
        },
      ],
      operator: [
        [
          {
            name: "MEM",
            type: "primary",
            icon: "",
          },
          {
            name: "Timer1",
            type: "",
            icon: "el-icon-star-off",
          },
          {
            name: "Timer2",
            type: "",
            icon: "el-icon-star-off",
          },
          {
            name: "<",
            type: "primary",
            icon: "",
          },
          {
            name: "<=",
            type: "primary",
            icon: "",
          },
        ],
        [
          {
            name: "AND",
            type: "primary",
            icon: "",
          },
          {
            name: "(",
            type: "",
            icon: "",
          },
          {
            name: ")",
            type: "",
            icon: "",
          },
          {
            name: ">",
            type: "primary",
            icon: "",
          },
          {
            name: ">=",
            type: "primary",
            icon: "",
          },
        ],
        [
          {
            name: "OR",
            type: "primary",
            icon: "",
          },
          {
            name: "7",
            type: "",
            icon: "",
          },
          {
            name: "8",
            type: "",
            icon: "",
          },
          {
            name: "9",
            type: "",
            icon: "",
          },
          {
            name: "!=",
            type: "primary",
            icon: "",
          },
        ],
        [
          {
            name: "XOR",
            type: "primary",
            icon: "",
          },
          {
            name: "4",
            type: "",
            icon: "",
          },
          {
            name: "5",
            type: "",
            icon: "",
          },
          {
            name: "6",
            type: "",
            icon: "",
          },
          {
            name: "=",
            type: "primary",
            icon: "",
          },
        ],
        [
          {
            name: "TRUE",
            type: "primary",
            icon: "",
          },
          {
            name: "1",
            type: "",
            icon: "",
          },
          {
            name: "2",
            type: "",
            icon: "",
          },
          {
            name: "3",
            type: "",
            icon: "",
          },
          {
            name: "FALSE",
            type: "primary",
            icon: "",
          },
        ],
      ],
      eventFunctionOptions: [
        {
          label: "Current State",
          value: "event_current_state",
        },
        {
          label: "Current State Elapsed Time",
          value: "event_current_state_time",
        },
        {
          label: "Previous State",
          value: "event_previous_state",
        },
        {
          label: "Previous State Elapsed Time",
          value: "event_previous_state_time",
        },
      ],
      eventFunctionSelect: "",
      eventNameSelect: "",
      cursorPosition: "",
    };
  },

  computed: {
    trigger: function () {
      return this.$store.state.parameters.contentInfo;
    },
  },
  watch: {
    // el-tab中v-model中的值貌似并不会直接触发页面的渲染变化
    trigger: function (newVal, oldVal) {
      const tmpStr = reformParameter();
      this.$store.commit("parameters/reformedParameter", tmpStr);
    },
  },

  mounted() {
    const tmpStr = reformParameter();
    this.$store.commit("parameters/reformedParameter", tmpStr);
    let tmpHash = [];
    let tmpHash1 = [];

    for (const parameter of this.$store.state.parameters.reformedParameter) {
      const tmpstr = parameter["function"] + "(" + parameter["parameter"] + ")";
      tmpHash[tmpstr] = tmpstr;

      let tmpstr1 = parameter["function"] + parameter["parameter"];
      tmpstr1 = tmpstr1.replaceAll(" ", "");

      tmpHash1[tmpstr1] = tmpstr1;
    }
    this.$store.commit("parameters/harshValidatePar", tmpHash);
    this.$store.commit("parameters/harshValidatePar1", tmpHash1);
  },

  methods: {
    /***
     * @description:el-select搜索优化，减轻负担
     * @author:flylongwang
     */
    sliceParameters(val) {
      console.log("461", val);
      console.log(this.$store.state.parameters.checkParameter);

      this.parameterOptions = this.$store.state.parameters.totalParameter
        .filter((item) => item.Name.indexOf(val) > -1)
        .slice(0, 10);
    },

    /**
     * @description:保存当前光标的所在位置
     * @author:flylongwang
     */
    saveCursorPosition() {
      // 光标位置
      const range = window.getSelection().getRangeAt(0);
      this.cursorPosition = {
        start: range.startOffset,
        end: range.endOffset,
      };
    },

    /**
     * @description:放置光标于指定位置
     * @author:flylongwang
     */
    placeCursorPosition() {
      const range = document.createRange();
      const sel = window.getSelection();
      const targetNode = this.$refs.onlyIndex; // 这里的divContainer是你想编辑的<div>元素的引用
      range.setStart(targetNode.firstChild, this.cursorPosition.start);
      range.setEnd(targetNode.firstChild, this.cursorPosition.end);
      sel.removeAllRanges();
      sel.addRange(range);
    },

    // @intro:向content中光标位置添加内容
    pasteHtmlAtCaret(txt) {
      const sel = window.getSelection();
      if (
        sel.anchorNode.parentElement.className.includes("tagspaninsert ") ||
        sel.anchorNode.className.includes("tagspaninsert ")
      ) {
        var iEnd = sel.anchorOffset;
        var htmldata = sel.anchorNode.data;

        if (htmldata) {
          var finaldata =
            htmldata.substring(0, iEnd) + txt + htmldata.substring(iEnd);
          sel.anchorNode.textContent = finaldata;
          this.cursorPosition.start =
            this.cursorPosition.start + txt.length - 1;
          this.cursorPosition.end = this.cursorPosition.end + txt.length - 1;
        } else {
          sel.anchorNode.textContent = txt;
        }
        this.placeCursorPosition();
      }
      // var sel, range;
      // if (window.getSelection) {
      //   // IE9 and non-IE
      //   sel = window.getSelection();
      //   if (sel.getRangeAt && sel.rangeCount) {
      //     range = sel.getRangeAt(0);
      //     range.deleteContents();

      //     // Range.createContextualFragment() would be useful here but is
      //     // only relatively recently standardized and is not supported in
      //     // some browsers (IE9, for one)
      //     var el = document.createElement("div");
      //     el.innerHTML = html;
      //     var frag = document.createDocumentFragment(),
      //       node,
      //       lastNode;
      //     while ((node = el.firstChild)) {
      //       lastNode = frag.appendChild(node);
      //     }
      //     range.insertNode(frag);

      //     // Preserve the selection
      //     if (lastNode) {
      //       range = range.cloneRange();
      //       range.setStartAfter(lastNode);
      //       range.collapse(true);
      //       sel.removeAllRanges();
      //       sel.addRange(range);
      //     }
      //   }
      // } else if (document.selection && document.selection.type != "Control") {
      //   // IE < 9
      //   document.selection.createRange().pasteHTML(html);
      // }
    },
    // @intro: 保存所有代码
    saveConditionInfo() {
      this.saveJson = [];
      this.saveJson.push(this.$refs.ifIndex.saveEditBox());
      if (this.elseComputeIndex.length) {
        for (let i = 0; i < this.elseComputeIndex.length; i++) {
          this.saveJson.push(this.$refs.elseIndex[i].saveEditBox());
        }
      }
      this.$store.commit("rules/saveRuleConditions", this.saveJson);
    },

    // @intro: 增加else代码块
    addElseCompute() {
      this.elseComputeIndex.push({});
    },
    removeElseCompute() {
      this.elseComputeIndex.pop();
    },
    addContent(str) {
      str = " " + str + " ";
      const sel = window.getSelection();
      if (
        sel.anchorNode.parentElement.className.includes("tagspaninsert ") ||
        sel.anchorNode.className.includes("tagspaninsert ")
      ) {
        this.pasteHtmlAtCaret(str);
      }
    },

    // @intro: 放事件函数
    addEventFromSelect() {
      if (this.eventNameSelect && this.eventFunctionSelect) {
        const str =
          this.eventFunctionSelect + "( " + this.eventNameSelect + " )";
        this.insertTextAtCursor(str);
        this.$refs["ifIndex"].validateChildData(str);
      }
    },
    addFromSelect() {
      if (this.dataSelect && this.functionSelect) {
        const str = this.functionSelect + "( " + this.dataSelect + " )";
        this.insertTextAtCursor(str);
        this.$refs["ifIndex"].validateChildData(str);
      }
    },
    insertTextAtCursor(txt) {
      const sel = window.getSelection();
      if (
        sel.anchorNode.parentElement.className.includes("tagspaninsert ") ||
        sel.anchorNode.className.includes("tagspaninsert ")
      ) {
        var iEnd = sel.anchorOffset;
        var htmldata = sel.anchorNode.data;

        if (htmldata) {
          var finaldata =
            htmldata.substring(0, iEnd) + txt + htmldata.substring(iEnd);
          sel.anchorNode.textContent = finaldata;
        } else {
          sel.anchorNode.textContent = txt;
        }
      }
      sel.removeAllRanges();
    },

    // 页面跳转时触发页面的初始化
    conditionInitial11() {
      const tmpElseLength = this.elseSpanIndex;
      for (let i = 0; i < tmpElseLength; i++) this.removeElseBlock();
      this.tagsArr = [];
      if (this.$route.query.info["saveRuleSpan"]) {
        const tmp = JSON.parse(
          JSON.stringify(this.$route.query.info["saveRuleSpan"])
        );
        for (let i = 1; i < tmp.length; i++) {
          this.addElseBlock();
        }
        const tmparray = JSON.parse(
          JSON.stringify(this.$route.query.info["conditions"])
        );
        let start = 0;
        this.tagsArr = tmparray.slice(
          start,
          start + this.$route.query.info["saveRuleSpan"][0]
        );
        start = start + this.$route.query.info["saveRuleSpan"][0];
        this.$nextTick(() => {
          for (let i = 1; i < tmp.length; i++) {
            this.$refs.index_else[i - 1].tagsElse = [];
            this.$refs.index_else[i - 1].tagsElse = tmparray.slice(
              start,
              start + this.$route.query.info["saveRuleSpan"][i]
            );
            start = start + this.$route.query.info["saveRuleSpan"][i];
          }
        });
      }
    },

    // 页面跳转时触发页面的初始化
    conditionInitial() {
      if (this.$route.query.info) {
        const conditionInfo = this.$route.query.info.conditions;
        const conditionElseNum = conditionInfo.length - 1;
        const currentElseNum = this.elseComputeIndex.length;
        for (let i = 0; i < currentElseNum; i++) this.removeElseCompute();
        this.$refs["ifIndex"].editBoxInitial(conditionInfo[0]);
        console.log("bugger", conditionInfo);
        for (let i = 0; i < conditionElseNum; i++) {
          this.addElseCompute();
          this.$nextTick(() => {
            this.$refs["elseIndex"][i].editBoxInitial(conditionInfo[i + 1]);
          });
        }
      }
    },
  },
};
</script>

<style scoped>
.suspendiv {
  width: 100px;
  height: 100px;
  display: none;
  position: absolute;
  border: 1px solid #cccccc;
}

.autoWidth {
  min-width: 120px;
  text-align: start;
}

.autoWidth >>> .el-input__prefix {
  position: relative;
  box-sizing: border-box;
  border: 1px solid #ffffff00;
  padding: 0 40px;
  height: 40px;
  line-height: 40px;
  color: #606266;
  left: 0;
}

.autoWidth >>> .el-input__inner {
  position: absolute;
}

.t4div-button {
  width: 100%;
  height: 100%;
}

/* input */
.inputTag {
  margin-top: 10px;
  font-size: 12px;
  border: 1px solid #004ea2;
  box-shadow: none;
  outline: none;
  background-color: #ffffff;
  border-color: #004ea2;
  padding: 0;
  vertical-align: top;
  height: 32px;
  color: #07600f;
  line-height: 32px;
  border-radius: 0.18rem;
}

.tagspantype {
  height: 24px;
  line-height: 22px;
  max-width: 99%;
  position: relative;
  display: inline-block;
  padding-left: 8px;
  color: #000000;
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
  opacity: 1;
  vertical-align: middle;
  overflow: hidden;
  transition: 0.25s linear;
  border-radius: 1rem;
}

.tagspandrag {
  height: 22px;
  line-height: 22px;
  max-width: 99%;
  position: relative;
  display: inline-block;
  padding-left: 8px;
  color: #004ea2;
  font-weight: 700;
  font-size: 12px;
  cursor: pointer;
  opacity: 1;
  vertical-align: middle;
  overflow: hidden;
  transition: 0.25s linear;
}

.tagspaninsert {
  padding-top: 2px;
  padding-bottom: 2px;
  margin-left: 3px;
  background-color: ;
  display: inline;
  color: #000000;
  width: auto;
  font-weight: 700;
  font-size: 14px;
  cursor: text;
  opacity: 1;
  vertical-align: auto;
  overflow: hidden;
  transition: 0.25s linear;
  outline: none;
}

.spanclose {
  padding: 0 10px 5px 0;
  opacity: 1;
  -webkit-filter: none;
  filter: none;
}

.el-button {
  width: 7rem;
  text-align: center;
  margin-right: -4px;
  margin-bottom: 4px;
}

.el-button:focus {
  background-color: #409eff;
  color: #ffffff;
}

.el-button:hover {
  background-color: #409eff;
  color: #ffffff;
}

/* 外层div */
.arrbox {
  width: 300px;
  box-sizing: border-box;
  background-color: white;
  border: 1px solid #dcdee2;
  border-radius: 4px;
  font-size: 12px;
  text-align: left;
  padding-left: 5px;
  word-wrap: break-word;
  overflow: hidden;
}

/* 标签 */
.spanbox {
  display: inline-block;
  font-size: 14px;
  margin: 3px 0px 3px 5px;
  background-color: #8cc4ff;
  border: 1px solid #e8eaec;
  border-radius: 3px;
}

.spanclose:after {
  content: "x";
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  line-height: 27px;
}

/deep/ .selectStyle.el-popper[x-placement^="bottom"] .popper__arrow::after {
  border-bottom-color: rgba(43, 45, 55, 0.8);
  z-index: 9999;
  display: none;
}

/deep/ .popper__arrow {
  border: none;
}

/deep/ .el-input--mini .el-input__inner {
  margin-top: 0px;
  /* border: none; */
  background-color: rgb(255 0 0 / 0%);
  font-size: 17px;
  width: 100%;
  cursor: auto;
  opacity: 0;
}

/deep/.el-select .el-input .el-select__caret {
  display: none;
}

/deep/.el-select .el-popper[x-placement^="bottom"] {
  margin-top: 25px;
}

/* el-container 的设置  */
.sort-list-container {
  width: 100%;
  height: 100%;
  /* 高度设置为100%才能让el-main出现垂直滚动条 */
  padding-bottom: 10px;
  overflow-x: hidden;
}

.sort-list-main {
  background-color: rgba(0, 0, 0, 0);
  width: 100%;
  height: auto;
  overflow-x: hidden;
}

.custom-dropdown .el-select-dropdown {
  max-height: 200px;
  /* 设置下拉框的最大高度 */
}
</style>

<!--
@author: flylongwang
@intro: AdvancedCalculator组件
-->
<template>
  <div>
    <el-button
      size="mini"
      type="info"
      icon="el-icon-edit-outline"
      @click="analysisData()"
      >generate</el-button
    >
    <el-drawer
      title="Advanced Calculator"
      :visible.sync="outerVisible"
      :direction="'rtl'"
      size="90%"
    >
      <el-container style="height: 100%">
        <el-header>
          <div style="float: right">
            <el-button
              style="width: 70px"
              type="primary"
              round
              @click="saveCondition()"
              >save</el-button
            >
            <el-button
              style="width: 70px"
              type="primary"
              round
              @click="cancelEdit()"
              >cancel</el-button
            >
          </div>
        </el-header>
        <!-- <el-aside width="250px">
          <div
            draggable
            class="node-container"
            @dragstart="
              (e) => {
                dragstart(e, oprators);
              }
            "
            ref="oprators"
          >
            <opNode :itemData="oprators" />
          </div>

          <el-button type="primary" round @click="saveCondition()"
            >保存</el-button
          >
          <el-button type="primary" round @click="addTest()">添加</el-button>
        </el-aside> -->
        <el-main>
          <div style="height: 100%" @dragover="dragover" @drop="addNode">
            <butterfly-vue
              ref="butterflyVue"
              key="drag"
              :canvas-conf="canvasConf"
              :base-canvas="baseCanvas"
              className="drag"
              :canvas-data="mockData"
              @onLoaded="finishLoaded"
              @del="deleteNode"
              @add="handleTypeVisible"
            />
          </div>
        </el-main>
      </el-container>
    </el-drawer>

    <el-dialog title="Notice" :visible.sync="typeOptionVisible" width="30%">
      <el-row>
        <span>Please select the type of node:</span>
      </el-row>

      <el-row style="margin-top: 30px">
        <el-radio-group v-model="newNodeType">
          <el-radio :label="'Parameters'">Parameters</el-radio>
          <el-radio :label="'Events'">Events</el-radio>
          <el-radio :label="'Operators'">Operators</el-radio>
          <el-radio :label="'Values'">Values</el-radio>
        </el-radio-group>
      </el-row>

      <span slot="footer" class="dialog-footer">
        <el-button @click="typeOptionVisible = false">cancel</el-button>
        <el-button type="primary" @click="clickAddNode">confirm</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import { ButterflyVue } from "butterfly-vue";
import { TreeCanvas } from "butterfly-dag";

import parNode from "./node/parNode.vue";
import opNode from "./node/opNode.vue";
import comNode from "./node/comNode.vue";

import {
  conditionBracketCheck,
  conditionParametersCheck,
  nearOperatorString,
  nearParameterString,
} from "../../../../../utils/ruleValidator.js";

import {
  reformParameter,
  parseContentInfo,
  strParseXml,
} from "@/utils/xmlParse.js";
import { integer } from "vuelidate/lib/validators";

export default {
  components: {
    ButterflyVue,
    parNode,
    opNode,
    comNode,
  },
  props: {
    computeStr: {
      type: String,
    },
    showStyle: {
      type: Number,
    },
    replace: {
      type: Function,
    },
  },
  data() {
    return {
      baseCanvas: TreeCanvas,
      canvasConf: {
        disLinkable: true, // 可删除连线
        linkable: true, // 可连线
        draggable: true, // 可拖动
        zoomable: true, // 可放大
        moveable: true, // 可平移
        theme: {
          // 主题定制(可传)
          group: {
            type: "normal", // 节点组类型(可传): normal(随意拖入拖出),inner(只能拖入不能拖出)
          },
          edge: {
            shapeType: "Manhattan", // 线条默认类型：贝塞尔曲线，折线，直线，曼哈顿路由线，更美丽的贝塞尔曲线。分别为Bezier/Flow/Straight/Manhattan/AdvancedBezier
            // label: "test", // 线条默认label
            arrow: true, // 线条默认是否带箭头
            arrowPosition: 0.5, // 箭头位置(0 ~ 1)
            arrowOffset: 0.0, // 箭头偏移
            // Class: XXClass, // 自己拓展的class,拖动连线的时候会采用该拓展类
            isExpandWidth: false, // 增加线条交互区域
            defaultAnimate: false, // 默认开启线条动画
          },
          endpoint: {
            position: [], // 限制锚点位置['Top', 'Bottom', 'Left', 'Right'],
            linkableHighlight: true, // 连线时会触发point.linkable的方法，可做高亮
            limitNum: 10, // 限制锚点的连接数目
            expandArea: {
              // 锚点过小时，可扩大连线热区
              left: 10,
              right: 10,
              top: 10,
              botton: 10,
            },
          },
          zoomGap: 0.001, // 鼠标放大缩小间隙设置
          autoFixCanvas: {
            // 节点拖动或连线拖动到画布边缘时，画布自动延展
            enable: false,
            autoMovePadding: [20, 20, 20, 20], // 触发自动延展的画布内边距
          },
          autoResizeRootSize: false, // 自动适配root大小，默认为true
        },
        global: {
          // 自定义配置，会贯穿所有canvas，group，node，edge，endpoint对象
          isScopeStrict: false, // scope是否为严格模式(默认为false)
        },
        layout: {
          type: "compactBox",
          isFlatNode: true,
          options: {
            direction: "RL", // H / V / LR / RL / TB / BT   https://github.com/antvis/hierarchy (V, TB, BT 不可用)
            isHorizontal: true,
            indent: 100, // 水平间隔
            getHeight: function getHeight() {
              return 200;
            },
            getWidth: function getWidth() {
              return 100;
            },
          },
        },
      },
      parameters: {
        ref: "parameters",
        userData: {
          title: "Parameters",
          inputPar: "",
          inputFunc: "",
          arrayFunc: [
            { value: "param_value_scaled" },
            { value: "param_is_valid" },
            { value: "param_is_acquired" },
            { value: "param_is_updated" },
            { value: "param_is_derived" },
            { value: "param_value_unscaled" },
            { value: "param_validity_unmasked" },
            { value: "event_current_state" },
            { value: "event_current_state_time" },
            { value: "event_previous_state" },
            { value: "event_previous_state_time" },
          ],
        },
      },
      operators: {
        ref: "operators",
        userData: {
          title: "Operators",
          input: "",
          opArray: [
            { value: "<" },
            { value: "<=" },
            { value: ">" },
            { value: ">=" },
            { value: "!=" },
            { value: "==" },
            { value: "AND" },
            { value: "OR" },
            { value: "XOR" },
          ],
        },
      },
      mockData: {
        nodes: [],
        groups: [],
        edges: [],
      },
      canvansRef: {},
      butterflyVue: {},

      // 需要显示的Node数组
      allNodes: [],
      allEdges: [],
      outerVisible: false,

      // 判断删除的是否为根节点
      judgeRoot: 0,

      // 用户选择的新增节点类型
      newNodeType: "Parameters",

      // 控制用户选择节点类型的页面开关
      typeOptionVisible: false,

      // 保存新增过程接收到的id值
      newFatherID: false,
      // 拼接完成的字符串
      validateRule: "",
    };
  },

  mounted() {},

  /**
   * @description:当保存时需要对字符串的结构进行检验
   * @author:flylongwang
   */
  validations: {
    validateRule: {
      conditionBracketCheck,
      conditionParametersCheck,
      nearOperatorString,
      nearParameterString,
    },
  },

  methods: {
    /**
     * @description:从流程图返回
     * @author:flylongwang
     *
     */
    cancelEdit() {
      this.outerVisible = false;
    },

    /**
     * @description:控制页面开关并接收节点id
     * @author:flylongwang
     *
     */
    handleTypeVisible(id) {
      this.typeOptionVisible = true;
      this.newFatherID = id;
    },

    /**
     * @description:根据用户选择生成不同类型的节点
     * @author:flylongwang
     *
     */
    generateNodeObj() {
      // 存储新节点对象
      let newNodeObj = {};
      // 定义节点有可能会出现的三种连接点
      const endpointLeft = {
        id: "left",
        orientation: [-1, 0],
        pos: [0, 0.5],
      };
      const endpointRight = {
        id: "right",
        orientation: [1, 0],
        pos: [0, 0.5],
      };

      const endpointPar = {
        id: "rightPar",
        orientation: [1, 0],
        pos: [0, 0.5],
      };
      // Parameters类型节点
      if (this.newNodeType == "Parameters") {
        let parID = this.guid();
        newNodeObj = {
          id: parID,
          idUP: this.newFatherID,
          groupId: "1",
          render: parNode,
          children: [],
          userData: {
            title: "Parameters",
            inputPar: "",
            inputFunc: "",
            arrayFunc: [
              { value: "param_value_scaled" },
              { value: "param_is_valid" },
              { value: "param_is_acquired" },
              { value: "param_is_updated" },
              { value: "param_is_derived" },
              { value: "param_value_unscaled" },
              { value: "param_validity_unmasked" },
            ],
          },
          endpoints: [endpointPar],
        };
      }
      // Events类型节点
      if (this.newNodeType == "Events") {
        let parID = this.guid();
        newNodeObj = {
          id: parID,
          idUP: this.newFatherID,
          children: [],
          groupId: "1",
          render: parNode,
          userData: {
            title: "Events",
            inputPar: "",
            inputFunc: "",
            arrayFunc: [
              { value: "event_current_state" },
              { value: "event_current_state_time" },
              { value: "event_previous_state" },
              { value: "event_previous_state_time" },
            ],
          },
          endpoints: [endpointPar],
        };
      }
      // Operators类型节点
      if (this.newNodeType == "Operators") {
        let parID = this.guid();
        newNodeObj = {
          id: parID,
          idUP: this.newFatherID,
          children: [],
          groupId: "1",
          render: opNode,
          userData: {
            title: "Operators",
            input: "==",
            opArray: [
              { value: "<" },
              { value: "<=" },
              { value: ">" },
              { value: ">=" },
              { value: "!=" },
              { value: "==" },
              { value: "AND" },
              { value: "OR" },
              { value: "XOR" },
            ],
          },
          endpoints: [endpointLeft, endpointRight],
        };
      }
      // Values类型节点
      if (this.newNodeType == "Values") {
        let parID = this.guid();
        newNodeObj = {
          id: parID,
          children: [],
          idUP: this.newFatherID,
          groupId: "1",
          render: comNode,
          userData: {
            title: "Values",
            inputPar: "",
          },
          endpoints: [endpointPar],
        };
      }
      return newNodeObj;
    },

    /**
     * @description:点击确认后新增节点
     * @author:flylongwang
     *
     */
    clickAddNode() {
      let nowNodes = this.allNodes[0];
      if (nowNodes != null) {
        // 判断新增节点的父节点是根节点时执行的操作
        if (nowNodes.id == this.newFatherID) {
          // 当当前节点已经有两个子节点时，提示无法增加节点
          if (nowNodes.children.length == 2) {
            this.$message({
              type: "warning",
              message: "This node already has two child nodes!",
            });
          } else {
            // 生成新的节点
            let newNode = this.generateNodeObj();
            // 生成新的线
            let newEdge = {};
            if (this.newNodeType != "Operators") {
              newEdge = {
                id: newNode["id"] + "-" + this.newFatherID,
                sourceNode: newNode["id"],
                targetNode: this.newFatherID,
                source: "rightPar",
                target: "left",
              };
            } else {
              newEdge = {
                id: newNode["id"] + "-" + this.newFatherID,
                sourceNode: newNode["id"],
                targetNode: this.newFatherID,
                source: "right",
                target: "left",
              };
            }
            // 添加节点
            nowNodes.children.push(newNode);
            this.allEdges.push(newEdge);
            // 赋值所有的节点数据
            console.log(newEdge);
            this.mockData["nodes"] = nowNodes;
            // 赋值所有的线型数据
            this.mockData["edges"] = this.allEdges;
            this.$message({
              type: "success",
              message: "successfully added!",
            });
            this.typeOptionVisible = false;
            return;
          }
        }
        const stack = [];
        // 栈中放入所有的节点
        stack.push(nowNodes);
        // 栈中元素总数不为0时
        while (stack.length != 0) {
          const item = stack.pop();
          const children = item.children;
          // 存在子元素时
          if (children && children.length > 0) {
            // 去寻找子元素数组中符合条件的元素位置
            const idIndex = children.findIndex(
              (item) => item.id === this.newFatherID
            );
            if (idIndex > -1) {
              console.log("children", children);
              if (children[idIndex].children.length == 2) {
                this.$message({
                  type: "warning",
                  message: "This node already has two child nodes!",
                });
              } else {
                // 生成新的节点
                let newNode = this.generateNodeObj();
                // 生成新的线
                let newEdge = {};
                if (this.newNodeType != "Operators") {
                  newEdge = {
                    id: newNode["id"] + "-" + this.newFatherID,
                    sourceNode: newNode["id"],
                    targetNode: this.newFatherID,
                    source: "rightPar",
                    target: "left",
                  };
                } else {
                  newEdge = {
                    id: newNode["id"] + "-" + this.newFatherID,
                    sourceNode: newNode["id"],
                    targetNode: this.newFatherID,
                    source: "right",
                    target: "left",
                  };
                }

                // 添加节点
                children[idIndex].children.push(newNode);
                this.allEdges.push(newEdge);

                // 赋值所有的节点数据
                this.mockData["nodes"] = nowNodes;
                // 赋值所有的线型数据
                this.mockData["edges"] = this.allEdges;
                this.$refs.butterflyVue.redraw();
                this.$message({
                  type: "success",
                  message: "successfully added!",
                });
                this.typeOptionVisible = false;
              }
            }
            // 继续将子元素放入栈中循环操作
            for (let i = children.length - 1; i >= 0; i--) {
              stack.push(children[i]);
            }
          }
        }
      }
    },

    /**
     * @description:删除节点的主函数
     * @author:flylongwang
     *
     */
    deleteNode(id) {
      // 重置根节点判断符
      this.$store.commit("rules/judgeRoot", 0);
      // 删除节点
      let deleteID = this.deepFirstSearch(this.mockData.nodes, id);
      // 当删除的是根节点时禁止操作
      if (deleteID == 0) {
        // 删除的是根节点
        this.$store.commit("rules/judgeRoot", 1);
        return;
      }
      // 只需要满足对象结构，不需要对线进行后续操作
      // 遍历线数组实现删除连线
      // let index = 0;
      // for (; index < this.mockData.edges.length; index++) {
      //   const item = this.mockData.edges[index];
      //   if (
      //     deleteID.includes(item.targetNode) ||
      //     deleteID.includes(item.sourceNode)
      //   ) {
      //     index--;
      //     this.mockData.edges.splice(index, 1);
      //   }
      // }
      this.$refs.butterflyVue.redraw();
    },

    /**
     * @description:删除节点中实现的深度搜索
     * @author:flylongwang
     *
     */
    deepFirstSearch(node, id) {
      if (node != null) {
        // 判断删除的是根节点时返回标识符0
        if (node.id == id) {
          return 0;
        }
        const stack = [];
        // 栈中放入所有的节点
        stack.push(node);
        // 栈中元素总数不为0时
        while (stack.length != 0) {
          const item = stack.pop();
          const children = item.children;
          // 存在子元素时
          if (children && children.length > 0) {
            // 去寻找子元素数组中符合条件的元素位置
            const idIndex = children.findIndex((item) => item.id === id);
            if (idIndex > -1) {
              let returnArray = this.deepIDSearch(children[idIndex]);
              // 当满足时切割该元素
              children.splice(idIndex, 1);
              return returnArray;
            }
            // 继续将子元素放入栈中循环操作
            for (let i = children.length - 1; i >= 0; i--) {
              stack.push(children[i]);
            }
          }
        }
      }
    },

    /**
     * @description:删除节点过程中给保存所有节点的ID
     * @author:flylongwang
     *
     */
    deepIDSearch(node) {
      // 定义保存ID的数组
      let deleteID = [];
      // 放入删除节点的ID
      deleteID.push(node.id);
      if (node != null) {
        const stack = [];
        // 栈中放入所有的节点
        stack.push(node);
        // 栈中元素总数不为0时
        while (stack.length != 0) {
          const item = stack.pop();
          const children = item.children;
          // 存在子元素时
          if (children && children.length > 0) {
            // 保存删除节点的子节点的ID
            for (let child of children) {
              deleteID.push(child.id);
            }
            // 继续将子元素放入栈中循环操作,确保保存完整的ID组
            for (let i = children.length - 1; i >= 0; i--) {
              stack.push(children[i]);
            }
          }
        }
      }
      // 返回ID数组
      return deleteID;
    },

    /**
     * @description:拖拽开始时触发的函数
     * @author:flylongwang
     *
     */
    dragstart(e, opDemo) {
      // 保存数据至opDemo中
      e.dataTransfer.setData("opDemo", JSON.stringify(opDemo));
      // 设定拖拽式图像的样式以及鼠标和图片的偏移点
      e.dataTransfer.setDragImage(this.$refs[opDemo.ref], 0, 0);
    },

    /**
     * @description:拖拽至有效位置时触发的函数
     * @author:flylongwang
     *
     */
    dragover(e) {
      // 阻止默认事件的触发
      e.preventDefault();
    },

    /**
     * @description:松开拖拽按钮时的操作
     * @author:flylongwang
     *
     */
    addNode(e) {
      const endpointLeft = {
        id: "left",
        orientation: [-1, 0],
        pos: [0, 0.5],
      };
      const endpointRight = {
        id: "right",
        orientation: [1, 0],
        pos: [0, 0.5],
      };
      const { clientX, clientY } = e;
      const coordinates = this.canvansRef.terminal2canvas([clientX, clientY]);
      const opDemo = JSON.parse(e.dataTransfer.getData("opDemo"));
      if (opDemo.ref == "operators") {
        this.mockData.nodes.children.push({
          id: this.guid(),
          render: opNode,
          groupId: "1",
          userData: opDemo.userData,
          endpoints: [endpointLeft, endpointRight],
        });
      }
      this.$refs.butterflyVue.redraw();
    },

    /***
     * @description:保存流程图并按照一定格式将其转换为字符串
     * @author:flylongwang
     */
    saveCondition() {
      // 校验基本格式是否符合要求
      if (this.judgeObjFormat(this.mockData.nodes) == 0) {
        this.$message.error("wrong nodes format!");
      } else {
        // 拼接形成新的字符串
        const exportString = this.formString(this.mockData["nodes"]);
        if (this.validateChildData(exportString) == 0) {
          this.$message.error("invalid input!");
        } else {
          this.$emit("replace", exportString);
          // this.replace(exportString);

          this.outerVisible = false;
        }
      }
    },

    /**
     * @description:对流程图拼接形成的字符串进行校验
     * @author:flylongwang
     */
    validateChildData(Data) {
      // 将输入框的值赋予变量
      this.validateRule = Data;
      this.$v.validateRule.$touch();
      if (this.$v.$invalid) return 0;
      else return 1;
    },

    /***
     * @description:校验最后形成的节点对象数组是否满足要求
     * @author:flylongwang
     */
    judgeObjFormat(node) {
      if (node != null) {
        // 根节点必为两个子代
        if (node.children.length != 2) {
          return 0;
        }
        const stack = [];
        // 栈中放入所有的节点
        stack.push(node);
        // 栈中元素总数不为0时
        while (stack.length != 0) {
          const item = stack.pop();
          const children = item.children;
          // 存在子元素时
          if (children) {
            if (children.length > 0) {
              if (children.length != 2) return 0;
            } else {
              if (item.userData.title == "Operators") {
                return 0;
              }
            }

            // 继续将子元素放入栈中循环操作
            for (let i = children.length - 1; i >= 0; i--) {
              stack.push(children[i]);
            }
          }
        }
      }
      return 1;
    },

    /**
     *@param:迭代组成替换的字符串
     */
    formString(object) {
      // 数组中包含“children”则左右继续deep
      if (
        Object.keys(object).includes("children") &&
        object["children"].length != 0
      ) {
        const strLeft = this.formString(object["children"][0]);
        const strRight = this.formString(object["children"][1]);
        const operator = object["userData"]["input"];
        if (operator == "") return;
        return "(" + strLeft + " " + operator + " " + strRight + ")";
      } else {
        if (object["userData"]["title"] == "Parameters"||object["userData"]["title"] == "Events") {
          return (
            object["userData"]["inputFunc"] +
            "(" +
            object["userData"]["inputPar"] +
            ")"
          );
        } else {
          return object["userData"]["inputPar"];
        }
      }
    },

    /**
     *@param:实现对规则字符串的解析并且传入到抽屉中
     */
    analysisData() {
      // 初始化流程图页面所需内容
      this.mockData = {};
      this.allNodes = [];
      this.allEdges = [];

      // 在出现输入错误时进行提示
      if (this.showStyle == 2 && this.computeStr.trim() != "") {
        this.$message({
          type: "warning",
          message: "Please make sure the expression is correct!",
        });
        return;
      }
      // 当用户输入为空值时触发空白输入界面
      if (this.computeStr.trim() == "") {
        // 生成空白情况下的节点数据
        this.generateEmptyCondition();
      } else {
        // const tmpStr = reformParameter();
        // this.$store.commit("parameters/reformedParameter", tmpStr);
        const resultArray = parseContentInfo(this.computeStr);
        const resultObject = strParseXml(resultArray);
        this.generateDataNode(resultObject, "");
        this.generateEdge();
        this.generateTreeNode();
      }

      let nodeData = {};
      nodeData = this.allNodes[0];
      nodeData["isRoot"] = true;
      this.mockData["nodes"] = nodeData;
      this.mockData["edges"] = this.allEdges;
      this.outerVisible = true;

      // 重新聚焦画布内容
      this.$nextTick(() => {
        this.$refs.butterflyVue.canvas.focusCenterWithAnimate({
          offset: [0, 0],
        });
        this.$refs.butterflyVue.canvas.setZoomable(true, true);
      });
    },

    /**
     * @description:完成项目在没有输入时也能够实现可视化编辑
     * @author:flylongwang
     */

    generateEmptyCondition() {
      // 定义锚点结构
      const endpointLeft = {
        id: "left",
        orientation: [-1, 0],
        pos: [0, 0.5],
      };
      const endpointRight = {
        id: "right",
        orientation: [1, 0],
        pos: [0, 0.5],
      };
      // 获取初始锚点的唯一标识符
      const opId = this.guid();
      let tmpNode = {
        id: opId,
        groupId: "1",
        idUP: "",
        left: 10,
        top: 100,
        children: [],
        render: opNode,
        userData: {
          title: "Operators",
          input: "==",
          opArray: [
            { value: "<" },
            { value: "<=" },
            { value: ">" },
            { value: ">=" },
            { value: "!=" },
            { value: "==" },
            { value: "AND" },
            { value: "OR" },
            { value: "XOR" },
          ],
        },
        endpoints: [endpointLeft, endpointRight],
      };
      this.allNodes.push(tmpNode);
    },

    /**
     *@param:实现迭代生成所有的Node数组
     */
    generateDataNode(inputObj, parentID) {
      const endpointLeft = {
        id: "left",
        orientation: [-1, 0],
        pos: [0, 0.5],
      };
      const endpointRight = {
        id: "right",
        orientation: [1, 0],
        pos: [0, 0.5],
      };

      const endpointPar = {
        id: "leftPar",
        orientation: [1, 0],
        pos: [0, 0.5],
      };

      const opId = this.guid();
      let tmpNode = {
        id: opId,
        groupId: "1",
        idUP: parentID,
        left: 10,
        top: 100,
        render: opNode,
        userData: {
          title: "Operators",
          input: inputObj["Operator"],
          opArray: [
            { value: "<" },
            { value: "<=" },
            { value: ">" },
            { value: ">=" },
            { value: "!=" },
            { value: "==" },
            { value: "AND" },
            { value: "OR" },
            { value: "XOR" },
          ],
        },
        endpoints: [endpointLeft, endpointRight],
      };
      this.allNodes.push(tmpNode);
      let parID = "";
      for (const eachPart of Object.keys(inputObj)) {
        if (eachPart != "Operator") {
          if (typeof inputObj[eachPart] === "object") {
            this.generateDataNode(inputObj[eachPart], opId);
          } else {
            // 是字符串类型且包含‘-’的操作
            if (inputObj[eachPart].indexOf("-") != -1) {
              // 函数类型
              if (
                inputObj[eachPart].indexOf("event_current_state") != -1 ||
                inputObj[eachPart].indexOf("event_current_state_time") != -1 ||
                inputObj[eachPart].indexOf("event_previous_state") != -1 ||
                inputObj[eachPart].indexOf("event_previous_state_time") != -1
              ) {
                parID = this.guid();
                tmpNode = {
                  id: parID,
                  idUP: opId,
                  groupId: "1",
                  render: parNode,
                  userData: {
                    title: "Events",
                    inputPar: inputObj[eachPart].split("-")[1],
                    inputFunc: inputObj[eachPart].split("-")[0],
                    arrayFunc: [
                      { value: "event_current_state" },
                      { value: "event_current_state_time" },
                      { value: "event_previous_state" },
                      { value: "event_previous_state_time" },
                    ],
                  },
                  endpoints: [endpointPar],
                };
              } else {
                parID = this.guid();
                tmpNode = {
                  id: parID,
                  idUP: opId,
                  groupId: "1",
                  render: parNode,
                  userData: {
                    title: "Parameters",
                    inputPar: inputObj[eachPart].split("-")[1],
                    inputFunc: inputObj[eachPart].split("-")[0],
                    arrayFunc: [
                      { value: "param_value_scaled" },
                      { value: "param_is_valid" },
                      { value: "param_is_acquired" },
                      { value: "param_is_updated" },
                      { value: "param_is_derived" },
                      { value: "param_value_unscaled" },
                      { value: "param_validity_unmasked" },
                    ],
                  },
                  endpoints: [endpointPar],
                };
              }
            }
            // 是字符串类型且不包含‘-’的操作
            else {
              parID = this.guid();
              tmpNode = {
                id: parID,
                idUP: opId,
                groupId: "1",
                render: comNode,
                userData: {
                  title: "Values",
                  inputPar: inputObj[eachPart],
                },
                endpoints: [endpointPar],
              };
            }
            this.allNodes.push(tmpNode);
          }
        }
      }
    },

    /**
     *@param:实现迭代生成所有的Edge数组
     */
    generateEdge() {
      let tmpEdge = {};
      for (const eachChild of this.allNodes) {
        if (eachChild["idUP"] != "") {
          for (const eachParents of this.allNodes) {
            if (eachChild["idUP"] == eachParents["id"]) {
              if (eachChild["userData"]["title"] == "Oeprators") {
                tmpEdge = {
                  id: eachChild["id"] + "-" + eachParents["id"],
                  sourceNode: eachChild["id"],
                  targetNode: eachParents["id"],
                  source: "right",
                  target: "left",
                };
                this.allEdges.push(tmpEdge);
              } else {
                tmpEdge = {
                  id: eachChild["id"] + "-" + eachParents["id"],
                  sourceNode: eachChild["id"],
                  targetNode: eachParents["id"],
                  source: "leftPar",
                  target: "left",
                };
                this.allEdges.push(tmpEdge);
              }
            }
          }
        }
      }
    },

    /**
     *@param:实现迭代生成所有的treeNode数组
     */
    generateTreeNode() {
      const tmpEdge = {};
      for (const eachChild of this.allNodes) {
        if (eachChild["idUP"] != "") {
          for (const eachParents of this.allNodes) {
            if (eachChild["idUP"] == eachParents["id"]) {
              if (eachParents["children"]) {
                eachParents["children"].push(eachChild);
              } else {
                eachParents["children"] = [];
                eachParents["children"].push(eachChild);
              }
            }
          }
        }
      }
    },

    guid() {
      function S4() {
        return (((1 + Math.random()) * 0x10000) | 0).toString(16).substring(1);
      }
      return S4() + S4() + "-" + S4();
    },

    finishLoaded(VueCom) {
      this.butterflyVue = VueCom;
      this.canvansRef = VueCom.canvas;
      window.butterflyVue = VueCom;
      this.canvansRef.setMinimap(true, {
        height: 100,
        nodeColor: "rgb(234,217,162)",
        activeNodeColor: "rgb(234,162,176)",
      });
    },
  },
};
</script>

<style scoped>
.drag {
  height: 100%;
  display: block;
  position: relative;
}

.el-main {
  padding: 0;
}

.node-container {
  width: 100%;
}
</style>

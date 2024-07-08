<template>
  <div>
    <div class="collapse-panel-container">
      <el-row>
        <el-col :span="2">
          <el-button
            type="info"
            size="mini"
            :disabled="createDisable"
            @click="newACARS"
          >
            New ACARS Report
          </el-button>
        </el-col>

        <el-col :push="16" :span="1">
          <el-button
            size="mini"
            type="info"
            icon="el-icon-folder"
            circle
            @click="handleUpload"
          />
          <input
            style="display: none"
            ref="upLoadXmlInput"
            type="file"
            accept=".xml"
            @change="handleClick"
          />
        </el-col>

        <el-col :push="16" :span="1">
          <el-button
            size="mini"
            type="info"
            icon="el-icon-printer"
            circle
            @click="exportACARSXml"
          />
        </el-col>

        <el-col :push="16" :span="4">
          <el-select type="info" size="mini"> </el-select>
        </el-col>
      </el-row>
      <!-- 新建时出现的面板 -->
      <CollapsePanel
        v-show="newAcarsReport"
        ref="newAcarsPanel"
        title="New ACARS Report"
      />
      <CollapsePanel
        v-for="(name, index) in panelContent"
        ref="acarsPanel"
        :key="index"
        :title="name"
      >
        <!-- 面板1的内容 -->
      </CollapsePanel>
    </div>
  </div>
</template>

<script>
import CollapsePanel from "./components/CollapsePanel/index.vue";
import qs from "qs";
// 引入查询接口
import {
  acarsInfoSelect,
  acarsImportInfo,
} from "../../../src/api/acarsInfo.js";
import builder from "xmlbuilder";
import { clickExportFile } from "@/xml/exportXML";
import X2JS from "x2js";

export default {
  components: {
    CollapsePanel,
  },
  data() {
    return {
      panelContent: [],
      newAcarsReport: false,
      createDisable: false,
    };
  },
  mounted() {
    this.$bus.$on("alreadyCreate", (data) => {
      this.createDisable = data;
    });
    // 添加和删除时应该触发刷新
    this.$bus.$on("refreshAcars", (data) => {
      console.log("refreshAcars");
      this.newAcarsReport = false;
      this.createDisable = false;
      this.getACARSName();
    });
    this.getACARSName();
  },
  methods: {
    /**
     * @description:通过按钮触发上传input动作
     * @author:flylongwang
     */
    handleUpload() {
      this.$refs["upLoadXmlInput"].click();
      console.log("data128128");
    },

    /**
     * @description:上传input获取所需要解析的文件后进行的动作
     * @author:flylongwang
     */
    handleClick(e) {
      const files = e.target.files;
      const rawFile = files[0]; // only use files[0]
      if (!rawFile) return;
      this.upload(rawFile);
    },

    /**
     * @description:获得文件后，对文件进行处理
     * @author:flylongwang
     */
    upload(rawFile) {
      this.$refs["upLoadXmlInput"].value = null;
      const reader = new FileReader();
      let xmlContent = {};
      reader.readAsArrayBuffer(rawFile);
      reader.onload = (e) => {
        const data = e.target.result;
        const decoder = new TextDecoder();
        const str = decoder.decode(data);
        const x2js = new X2JS();
        xmlContent = x2js.xml2js(str);
        console.log("xmlContent", xmlContent);

        // 重新组织xml对象
        xmlContent = this.organizeData(xmlContent);
        // 将数据传递到后端php
        let tmpObj = qs.stringify({
          data: xmlContent,
        });
        acarsImportInfo(tmpObj).then((res) => {
          console.log(res.data);
        });
      };
    },

    /**
     * @description:对xml数据进行整理后以便传入后端
     * @author:flylongwang
     */
    organizeData(xmlContent) {
      let data = [];
      for (
        let i = 0;
        i < xmlContent["ACARSReports"]["ACARSReport"].length;
        i++
      ) {
        data[i] = {};
        data[i]["name"] = xmlContent["ACARSReports"]["ACARSReport"][i]["_name"];
        data[i]["enableReport"] =
          xmlContent["ACARSReports"]["ACARSReport"][i]["_enableReport"];
        data[i]["prefix"] =
          xmlContent["ACARSReports"]["ACARSReport"][i]["_prefix"];
        data[i]["reportID"] =
          xmlContent["ACARSReports"]["ACARSReport"][i]["_reportID"];
        data[i]["headerTask"] =
          xmlContent["ACARSReports"]["ACARSReport"][i]["headerTask"];
        let tmpArr = [];
        console.log(
          "xmlContent11232",
          typeof( xmlContent["ACARSReports"]["ACARSReport"][i]["orderedTasks"][
            "orderedTask"
          ])
        );

        if (
          typeof xmlContent["ACARSReports"]["ACARSReport"][i]["orderedTasks"][
            "orderedTask"
          ] == "object"
        ) {
          let tmpObj = {
            name: xmlContent["ACARSReports"]["ACARSReport"][i]["orderedTasks"][
              "orderedTask"
            ]["_Name"],
            occurrence:
              xmlContent["ACARSReports"]["ACARSReport"][i]["orderedTasks"][
                "orderedTask"
              ]["_occurrence"],
          };
          tmpArr.push(tmpObj);
        } else {
          for (let eachTask of xmlContent["ACARSReports"]["ACARSReport"][i][
            "orderedTasks"
          ]["orderedTask"]) {
            let tmpObj = {
              name: eachTask["_Name"],
              occurrence: eachTask["_occurrence"],
            };
            tmpArr.push(tmpObj);
          }
        }

        data[i]["recordTask"] = qs.stringify(tmpArr);

        if (
          Object.keys(xmlContent["ACARSReports"]["ACARSReport"][i]).includes(
            "exceedanceReportInfo"
          )
        ) {
          data[i]["exceedanceReport"] = "true";
          data[i]["exceedanceParameter"] =
            xmlContent["ACARSReports"]["ACARSReport"][i][
              "exceedanceReportInfo"
            ]["_exceedanceParameter"];
          data[i]["engineLocation"] =
            xmlContent["ACARSReports"]["ACARSReport"][i][
              "exceedanceReportInfo"
            ]["_engineLocation"];
          data[i]["triggerID"] =
            xmlContent["ACARSReports"]["ACARSReport"][i][
              "exceedanceReportInfo"
            ]["_triggerID"];
        } else {
          data[i]["exceedanceReport"] = "";
          data[i]["exceedanceParameter"] = "";
          data[i]["engineLocation"] = "";
          data[i]["triggerID"] = "";
        }
      }
      return data;
    },

    // 导出acars报文
    exportACARSXml() {
      // 查询数据封装
      const data = {};
      data["name"] = "";
      data["type"] = 2;
      // 将数据传递到后端php
      let tmpObj = data;
      tmpObj = qs.stringify({
        data: tmpObj,
      });
      acarsInfoSelect(tmpObj).then((res) => {
        console.log(res.data);
        const ACARSReports = builder.create("ACARSReports");
        for (const eachData of res.data) {
          // Exceedance Report的变量存储
          const tmpExecInfo = {};
          const ACARSReport = ACARSReports.ele("ACARSReport");
          // 每个报文的属性
          for (const eachKey of Object.keys(eachData)) {
            if (eachKey == "headerTask") {
              const headerTask = ACARSReport.ele("headerTask");
              headerTask.txt(eachData[eachKey]);
            } else if (eachKey == "recordTask") {
              // 对recordTask进行分解
              const orderedTasks = ACARSReport.ele("orderedTasks");
              const parseRecord = qs.parse(eachData[eachKey]);
              console.log(parseRecord);
              for (const task of Object.values(parseRecord)) {
                console.log(task);
                const orderedTask = orderedTasks.ele("orderedTask");
                orderedTask.att("Name", task["name"]);
                orderedTask.att("occurrence", task["type"]);
              }
            } else if (
              eachKey == "name" ||
              eachKey == "enableReport" ||
              eachKey == "prefix" ||
              eachKey == "reportID"
            ) {
              ACARSReport.att(eachKey, eachData[eachKey]);
            } else if (
              eachKey == "exceedanceParameter" ||
              eachKey == "engineLocation" ||
              eachKey == "triggerID"
            ) {
              tmpExecInfo["@" + eachKey] = eachData[eachKey];
            }
          }

          if (eachData["exceedanceReport"] == "true") {
            const exceedanceReportInfo = {
              exceedanceReportInfo: tmpExecInfo,
            };
            ACARSReport.ele(exceedanceReportInfo);
          }
        }

        const xml = ACARSReports.end({ pretty: true });
        clickExportFile(xml);
      });
    },
    // 由对象生成xml

    // 新的报文
    newACARS() {
      this.newAcarsReport = true;
      this.createDisable = true;
      // 数据重置
      this.$refs["newAcarsPanel"].name = "";
      this.$refs["newAcarsPanel"].originName = "";
      this.$refs["newAcarsPanel"].ableReport = "";
      this.$refs["newAcarsPanel"].prefix = "";
      this.$refs["newAcarsPanel"].reportID = "";
      this.$refs["newAcarsPanel"].excReport = "";
      this.$refs["newAcarsPanel"].excParameter = "";
      this.$refs["newAcarsPanel"].engineLocation = "";
      this.$refs["newAcarsPanel"].triggerID = 0;
      this.$refs["newAcarsPanel"].headerTask = "";
      this.$refs["newAcarsPanel"].taskList = [];
      this.$refs["newAcarsPanel"].isCollapsed = true;
      this.$refs["newAcarsPanel"].selectAcarsInfo();
    },
    // 界面添加已有的报文
    deleteACARS() {
      this.panelContent.pop();
    },
    // 获取所有的报文名
    getACARSName() {
      // 初始化
      this.panelContent = [];
      // 查询数据封装
      const data = {};
      data["name"] = "";
      data["type"] = 0;
      // 将数据传递到后端php
      let tmpObj = data;
      tmpObj = qs.stringify({
        data: tmpObj,
      });
      console.log(tmpObj);
      // 调用接口获取所有报文名
      acarsInfoSelect(tmpObj).then((res) => {
        const tmpName = res.data;
        for (let i = 0; i < tmpName.length; i++) {
          this.panelContent.push(tmpName[i]);
          this.$nextTick(() => {
            // 给每个panel传递数据以作为后续接口的变量
            this.$refs["acarsPanel"][i].name = tmpName[i];
          });
        }
      });
    },
  },
};
</script>

<style>
.collapse-panel-container {
  border: 1px solid #ccc;
  border-radius: 5px;
  padding: 10px;
}
</style>

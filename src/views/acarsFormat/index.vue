<template>
  <div>
    <div class="collapse-panel-container">
      <el-row>
        <el-col :span="3">
          <el-popover placement="right-end" width="600" trigger="click">
            <el-table :data="tableData" style="width: 100%" max-height="250">
              <el-table-column
                fixed
                prop="type"
                label="Type Name"
                width="250"
              />
              <el-table-column fixed="right" label="Options" width="250">
                <template slot-scope="scope">
                  <el-button
                    type="text"
                    size="small"
                    @click.native.prevent="openDialog(tableData[scope.$index])"
                  >
                    edit
                  </el-button>

                  <el-button
                    type="text"
                    size="small"
                    @click.native.prevent="
                      deleteFormatInfo(tableData[scope.$index])
                    "
                  >
                    delete
                  </el-button>
                </template>
              </el-table-column>
            </el-table>
            <el-row>
              <el-col :span="16">
                <div style="margin-top: 20px">
                  <div class="text item">
                    {{
                      "B: Binary Digit (0,1), up to 10 digits to denote a numeric value"
                    }}
                  </div>
                  <div class="text item">
                    {{
                      "H: Hex Digit (0-F), up to 8 hex digits to denote a numeric value"
                    }}
                  </div>
                  <div class="text item">
                    {{
                      "SN.M: Optional Sign Bit, 1-10 Numeric Digits (0-9), optional decimal point with one or more Numeric Digits (0-9) to the right of the decimal point to denote a signed or unsigned numeric value"
                    }}
                  </div>
                  <div class="text item">
                    {{
                      "A: One or more Alpha Numeric Character (0-9, az, A-Z) "
                    }}
                  </div>

                  <!-- </el-card> -->
                </div>
              </el-col>
              <el-col :span="8" :push="3">
                <el-button
                  @click="dialogFormVisible = true"
                  style="margin-top:10vh;"
                  >Add</el-button
                >
              </el-col>
            </el-row>
            <el-button
              slot="reference"
              type="info"
              size="mini"
              @click="getFormatType()"
            >
              Format Management
            </el-button>
          </el-popover>
        </el-col>

        <el-col :span="4">
          <el-select
            v-model="typeSelect"
            multiple
            collapse-tags
            style="margin-left: 20px"
            placeholder="Format Type"
            @change="filterTable()"
          >
            <el-option
              v-for="item in options"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-col>

        <el-col :span="4">
          <el-input
            v-model="input"
            placeholder="Filter by Name"
            @input="searchByParam()"
          />
        </el-col>

        <el-col :push="10" :span="1">
          <el-button
            :loading="upLoading"
            type="info"
            icon="el-icon-upload2"
            @click="upLoadClick"
            circle
          >
          </el-button>
          <input
            style="display: none"
            ref="upLoadXmlInput"
            type="file"
            accept=".xml"
            @change="upLoadXml"
          />
        </el-col>
        <el-col :push="10" :span="1">
          <el-button
            :loading="downLoading"
            type="info"
            icon="el-icon-download"
            @click="downLoadXml()"
            circle
          ></el-button>
        </el-col>
      </el-row>
      <el-row>
        <Table ref="childTable" :type-options="options" />
      </el-row>
    </div>
    <el-dialog
      width="500px"
      title="Format Editor"
      :visible.sync="dialogFormVisible"
    >
      <el-form :model="form">
        <el-form-item label="new format">
          <el-input v-model="form.name" autocomplete="off" />
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button @click="dialogFormVisible = false">cancel</el-button>
        <el-button type="primary" @click="addFormatType()">comfirm</el-button>
      </div>
    </el-dialog>

    <el-dialog
      width="500px"
      title="Format Editor"
      :visible.sync="dialog1FormVisible"
    >
      <el-form :model="form1">
        <el-form-item label="new format">
          <el-input v-model="form1.name" autocomplete="off" />
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button @click="dialog1FormVisible = false">cancel</el-button>
        <el-button type="primary" @click="updateFormatInfo()"
          >comfirm</el-button
        >
      </div>
    </el-dialog>
  </div>
</template>
<script>
import Table from "./components/Table";
import qs from "qs";
// 引入查询接口
import {
  formatInfoGet,
  formatInfoInsert,
  formatInfoDelete,
  formatInfoUpdate,
  formatXMLGet,
  formatXMLPost,
} from "../../../src/api/format.js";
import builder from "xmlbuilder";
import { clickExportFile } from "@/xml/exportXML";
import X2JS from "x2js";

// import Drag from './components/Drag'
export default {
  components: { Table },
  data() {
    return {
      typeSelect: [],
      tableData: [],
      downLoading: false,
      upLoading: false,
      dialogFormVisible: false,
      form: {
        name: "",
      },

      dialog1FormVisible: false,
      form1: {
        name: "",
      },
      waitForEdit: "",

      options: [],
      input: "",
      typeInfo: [],
      parameterInfo: [],
    };
  },
  mounted() {
    this.getFormatType();
  },
  methods: {
    searchByParam() {
      this.$refs.childTable.fetchDataByType(this.typeSelect, 1, this.input);
    },
    getFormatType() {
      formatInfoGet().then((res) => {
        if (res.data["message"] == "No data found") {
          this.typeInfo = [];
          this.options = [];
        } else {
          this.typeInfo = res.data;
        }
        this.options = [];
        for (const tmpObj of this.typeInfo) {
          const tmpObj1 = {};
          tmpObj1["label"] = tmpObj["type"];
          tmpObj1["value"] = tmpObj["type"];
          this.options.push(tmpObj1);
        }

        this.options.push({
          label: "No Format",
          value: "",
        });

        this.tableData = this.typeInfo;
      });
    },

    addFormatType() {
      // 需要做输入的检查，不能为空或者重复
      if (this.form.name == "") {
        this.$message.error("Cannot enter empty!");
        return;
      }

      for (const tmpObj of this.typeInfo) {
        if (tmpObj["type"] == this.form.name) {
          this.$message.error("format already exit!");
          return;
        }
      }
      const postData = {};
      postData["type"] = this.form.name;

      formatInfoInsert(qs.stringify({ type: this.form.name })).then((res) => {
        if (res.data != "success") {
          this.$message.error("something went wrong!");
          return;
        } else {
          this.getFormatType();
          this.dialogFormVisible = false;
        }
      });

      // this.dialogFormVisible = false
    },
    deleteFormatInfo(deleteType) {
      this.$confirm(
        "This operation will permanently delete the file. Do you want to continue?",
        "Warning",
        {
          confirmButtonText: "confirm",
          cancelButtonText: "cancel",
          type: "warning",
        }
      )
        .then(() => {
          formatInfoDelete(qs.stringify(deleteType)).then((res) => {
            if (res.data["message"] != "Operation completed successfully") {
              this.$message.error("something went wrong!");
              return;
            } else {
              this.getFormatType();
              this.dialogFormVisible = false;
              this.$refs.childTable.fetchDataByPage();
            }
          });

          this.$message({
            type: "success",
            message: "success",
          });
        })
        .catch(() => {
          this.$message({
            type: "info",
            message: "cancel",
          });
        });
    },

    openDialog(data) {
      this.dialog1FormVisible = true;
      this.waitForEdit = data;
    },

    updateFormatInfo() {
      // 需要做输入的检查，不能为空或者重复
      if (this.form1.name == "") {
        this.$message.error("Cannot enter empty!");
        return;
      }

      for (const tmpObj of this.typeInfo) {
        if (tmpObj["type"] == this.form1.name) {
          this.$message.error("format already exit!");
          return;
        }
      }
      const formData = new FormData();
      formData.append("typeBefore", String(this.waitForEdit["type"]));
      formData.append("typeAfter", String(this.form1.name));
      formatInfoUpdate(formData).then((res) => {
        if (res.data["message"] != "success") {
          this.$message.error("something went wrong!");
          return;
        } else {
          this.getFormatType();
          this.dialog1FormVisible = false;
          this.$refs.childTable.fetchDataByPage();
        }
      });
    },
    filterTable() {
      this.$refs.childTable.fetchDataByType(this.typeSelect, 1, this.input);
    },

    upLoadClick() {
      this.$refs["upLoadXmlInput"].click();
    },

    upLoadXml(e) {
      const files = e.target.files;
      const rawFile = files[0]; // only use files[0]
      if (!rawFile) return;
      this.$refs["upLoadXmlInput"].value = null;
      const reader = new FileReader();
      let xmlContent = {};
      reader.readAsArrayBuffer(rawFile);
      reader.onload = (e) => {
        this.upLoading = true;

        const data = e.target.result;
        const decoder = new TextDecoder();
        const str = decoder.decode(data);
        const x2js = new X2JS();
        xmlContent = x2js.xml2js(str);
        this.postXMLData(xmlContent);
      };
    },

    async postXMLData(xmlContent) {
      const res = await formatXMLPost(
        JSON.stringify({
          items: xmlContent["ACARS_Report_Format"]["parameters"]["parameter"],
        })
      );
      if (res.data["status"] == "success") {
        this.getFormatType();
        this.$refs.childTable.fetchDataByPage();
        this.upLoading = false;
        this.$message.success("success!!!");
      } else {
        this.$message.error("something went wrong!!!");
        this.upLoading = false;
      }
    },

    checkXMLFormat(xmlContent) {
      const requiredKeys = ["_ExternalID", "_ID", "_Name"];

      if (Object.keys(xmlContent).includes("ACARS_Report_Format")) {
        if (
          Object.keys(xmlContent["ACARS_Report_Format"]).includes(
            "parameters"
          ) &&
          Object.keys(xmlContent["ACARS_Report_Format"]).includes(
            "report_format_encodings"
          )
        ) {
          if (
            Object.keys(
              xmlContent["ACARS_Report_Format"]["parameters"]
            ).includes("parameter")
          ) {
            const invalidItems = xmlContent["ACARS_Report_Format"][
              "parameters"
            ]["parameter"].filter(
              (item) => !requiredKeys.every((key) => key in item)
            );
            if (invalidItems.length == 0) {
              return true;
            }
          }
        }
      }
      return false;
    },
    // 实现下载数据库功能
    async downLoadXml() {
      let xmlData = await this.fetchXMLData();
      const acarsFormat = builder.create("ACARS_Report_Format");
      // 组装rules部分内容
      const parameters = acarsFormat.ele("parameters");
      for (let eachData of xmlData["data"]) {
        const parameter = parameters.ele("parameter");
        parameter.att("Name", eachData["name"]);
        parameter.att("ID", "18");
        parameter.att("ExternalID", eachData["guid"]);
        if (eachData["format"])
          parameter.att("encode_format", eachData["format"]);
      }
      const report_format_encodings = acarsFormat.ele(
        "report_format_encodings"
      );
      console.log(xmlData["type"]);
      for (let eachData of xmlData["type"]) {
        const report_format_encoding = report_format_encodings.ele(
          "report_format_encoding"
        );
        report_format_encoding.txt(eachData["type"]);
      }

      const xmlFile = acarsFormat.end({ pretty: true });
      clickExportFile(xmlFile);
      this.downLoading = false;
    },

    async fetchXMLData() {
      this.downLoading = true;
      const resData = await formatXMLGet();
      if (resData.data["status"] != "success") {
        this.$message.error("something went wrong!!!");
        this.downLoading = false;
        return;
      } else {
        return resData.data;
      }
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

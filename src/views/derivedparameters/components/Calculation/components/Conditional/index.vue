<template>
  <el-row :gutter="24">
    <el-col :span="16"
            class="section-title-col">
      <!-- Condition区域容器 - 添加loading动画 + 固定高度和滚动 -->
      <div class="condition-container"
           v-loading="pageLoading"
           element-loading-text="Loading conditions..."
           element-loading-background="rgba(255, 255, 255, 0.8)"
           element-loading-spinner="el-icon-loading">
        <el-form :model="conditionalForm"
                 :rules="rules"
                 ref="conditionalForm"
                 label-width="120px"
                 class="conditional-form">
          <!-- 主IF条件 - 可折叠 -->
          <el-collapse v-model="collapseNames"
                       class="collapse-container">
            <el-collapse-item name="mainIf"
                              class="collapse-item">
              <template slot="title">
                <div class="collapse-title-wrapper">
                  <!-- 左侧：icon + 标题 -->
                  <div class="collapse-title-left">
                    <i class="el-icon-s-order section-icon" />
                    <span class="collapse-title">IF</span>
                  </div>
                  <!-- 右侧：Timer按钮组 + 折叠箭头（由element自动渲染） -->
                  <div class="collapse-title-right">
                    <!-- 主IF的Timer按钮组 - 右侧圆形按钮 -->
                    <div class="timer-circle-btn-group">
                      <el-tooltip effect="dark"
                                  content="Add Timer"
                                  placement="top"
                                  :delay="100">
                        <el-button icon="el-icon-plus"
                                   @click.stop="addTimer('main')"
                                   class="btn-circle crystal-btn btn-edit" />
                      </el-tooltip>
                    </div>
                  </div>
                </div>
              </template>
              <el-form-item prop="ifCondition"
                            label="IF"
                            class="form-item-custom">
                <!-- 修复：添加@blur事件，统一ID命名 -->
                <el-input id="conditionalIfText"
                          v-model="conditionalForm.ifCondition"
                          type="textarea"
                          :rows="5"
                          @focus="handleInputFocus"
                          @click="handleInputClick"
                          @input="handleInputUpdate"
                          @blur="standardBlur"
                          class="form-textarea" />
              </el-form-item>
              <!-- 主THEN条件 -->
              <el-form-item prop="thenCondition"
                            label="THEN"
                            class="form-item-custom">
                <el-row class="then-row">
                  <el-col :span="24"> <!-- 移除原按钮列，改为整列 -->
                    <!-- 修复：添加@blur事件，统一ID命名 -->
                    <el-input id="conditionalThenText"
                              v-model="conditionalForm.thenCondition"
                              type="textarea"
                              :rows="5"
                              @focus="handleInputFocus"
                              @click="handleInputClick"
                              @input="handleInputUpdate"
                              @blur="standardBlur"
                              class="form-textarea" />
                  </el-col>
                </el-row>
              </el-form-item>
              <!-- 主Timer列表 - 优化样式 -->
              <div v-if="conditionalForm.timer && conditionalForm.timer.length > 0"
                   class="timer-list-container">
                <div class="list-header">
                  <div class="list-title-wrapper">
                    <i class="el-icon-time list-icon timer-icon"></i>
                    <span class="list-title">Timer</span>
                  </div>
                </div>
                <div v-for="(timer, idx) in conditionalForm.timer"
                     :key="timer.key || idx"
                     class="timer-item">
                  <el-form-item class="timer-form-item">
                    <div class="item-content-wrapper enhanced-item">
                      <div class="item-content-inner">
                        <div class="item-delete-btn-wrapper">
                          <el-tooltip effect="dark"
                                      content="Delete this Timer"
                                      placement="top"
                                      :delay="100">
                            <el-button icon="el-icon-minus"
                                       size="mini"
                                       @click.stop="deleteSingleTimer('main', idx)"
                                       class="item-delete-btn" />
                          </el-tooltip>
                        </div>
                        <el-col :span="4"
                                class="timer-select-col">
                          <el-select v-model="timer.type"
                                     size="small"
                                     placeholder="Type"
                                     class="form-select enhanced-select">
                            <el-option v-for="item in optionsTimerLeft"
                                       :key="item.value"
                                       :label="item.label"
                                       :value="item.value" />
                          </el-select>
                        </el-col>
                        <el-col :span="13"
                                class="timer-function-col">
                          <el-select v-model="timer.condition"
                                     size="small"
                                     placeholder="Function"
                                     class="form-select enhanced-select">
                            <el-option v-for="item in optionsTimerRight"
                                       :key="item.value"
                                       :label="item.label"
                                       :value="item.value" />
                          </el-select>
                        </el-col>
                      </div>
                    </div>
                  </el-form-item>
                </div>
              </div>
              <!-- 主Validity -->
              <el-form-item prop="thenValidity"
                            label="Validity:"
                            class="form-item-custom">
                <el-select v-model="conditionalForm.thenValidity"
                           placeholder="Please select"
                           class="form-select">
                  <el-option v-for="item in options"
                             :key="item.value"
                             :label="item.label"
                             :value="item.value" />
                </el-select>
              </el-form-item>
            </el-collapse-item>
          </el-collapse>
          <!-- ELSE IF 列表 - 每个ELSE IF都是可折叠的 -->
          <div v-for="(item, index) in conditionalForm.elseIfInfo"
               :key="index"
               class="elseif-container"
               :data-index="index">
            <el-collapse v-model="elseIfCollapseNames[index]"
                         class="collapse-container">
              <el-collapse-item name="elseIfItem"
                                class="collapse-item">
                <template slot="title">
                  <div class="collapse-title-wrapper">
                    <!-- 左侧：icon + 标题 -->
                    <div class="collapse-title-left">
                      <i class="el-icon-s-order section-icon" />
                      <span class="collapse-title">ELSE IF {{ index + 1 }}</span>
                    </div>
                    <!-- 右侧：Timer按钮组 + 折叠箭头 -->
                    <div class="collapse-title-right">
                      <!-- ELSE IF的Timer按钮组 - 右侧圆形按钮 -->
                      <div class="timer-circle-btn-group">
                        <el-tooltip effect="dark"
                                    content="Add Timer"
                                    placement="top"
                                    :delay="100">
                          <el-button icon="el-icon-plus"
                                     @click.stop="addTimer('elseIf', index)"
                                     class="btn-circle crystal-btn btn-edit" />
                        </el-tooltip>
                      </div>
                    </div>
                  </div>
                </template>
                <el-form-item prop="ifCondition"
                              label="ELSE IF"
                              class="form-item-custom">
                  <!-- 修复：添加@blur事件，使用动态ID -->
                  <el-input :id="`conditionalElseIfIfText_${index}`"
                            v-model="item.ifCondition"
                            type="textarea"
                            :rows="3"
                            @blur="standardBlur"
                            @focus="handleInputFocus"
                            @click="handleInputClick"
                            @input="handleInputUpdate"
                            class="form-textarea" />
                </el-form-item>
                <el-form-item prop="thenCondition"
                              label="THEN"
                              class="form-item-custom">
                  <el-row class="then-row">
                    <el-col :span="24"> <!-- 移除原按钮列，改为整列 -->
                      <!-- 修复：添加@blur事件，使用动态ID -->
                      <el-input :id="`conditionalElseIfThenText_${index}`"
                                v-model="item.thenCondition"
                                type="textarea"
                                :rows="3"
                                @blur="standardBlur"
                                @click="handleInputClick"
                                @input="handleInputUpdate"
                                class="form-textarea" />
                    </el-col>
                  </el-row>
                </el-form-item>
                <!-- ELSE IF Timer列表 - 优化样式 -->
                <div v-if="item.timer && item.timer.length > 0"
                     class="timer-list-container">
                  <div class="list-header">
                    <div class="list-title-wrapper">
                      <i class="el-icon-time list-icon timer-icon"></i>
                      <span class="list-title">Timer</span>
                    </div>
                  </div>
                  <div v-for="(timer, idx) in item.timer"
                       :key="timer.key || idx"
                       class="timer-item">
                    <el-form-item class="timer-form-item">
                      <div class="item-content-wrapper enhanced-item">
                        <div class="item-content-inner">
                          <div class="item-delete-btn-wrapper">
                            <el-tooltip effect="dark"
                                        content="Delete this Timer"
                                        placement="top"
                                        :delay="100">
                              <el-button icon="el-icon-minus"
                                         size="mini"
                                         @click.stop="deleteSingleTimer('elseIf', index, idx)"
                                         class="item-delete-btn" />
                            </el-tooltip>
                          </div>
                          <el-col :span="8"
                                  class="timer-select-col">
                            <el-select v-model="timer.type"
                                       size="small"
                                       placeholder="Type"
                                       class="form-select enhanced-select">
                              <el-option v-for="opt in optionsTimerLeft"
                                         :key="opt.value"
                                         :label="opt.label"
                                         :value="opt.value" />
                            </el-select>
                          </el-col>
                          <el-col :span="13"
                                  class="timer-function-col">
                            <el-select v-model="timer.condition"
                                       size="small"
                                       placeholder="Function"
                                       class="form-select enhanced-select">
                              <el-option v-for="opt in optionsTimerRight"
                                         :key="opt.value"
                                         :label="opt.label"
                                         :value="opt.value" />
                            </el-select>
                          </el-col>
                        </div>
                      </div>
                    </el-form-item>
                  </div>
                </div>
                <!-- ELSE IF Validity -->
                <el-form-item prop="validity"
                              label="Validity:"
                              class="form-item-custom">
                  <el-select v-model="item.validity"
                             placeholder="Please select"
                             class="form-select">
                    <el-option v-for="item in options"
                               :key="item.value"
                               :label="item.label"
                               :value="item.value" />
                  </el-select>
                </el-form-item>
              </el-collapse-item>
            </el-collapse>
          </div>
          <!-- ELSE IF 操作按钮 -->
          <el-form-item class="form-item-custom">
            <el-row class="elseif-btn-row">
              <el-col :span="12">
                <el-button class="global-table-btn btn-type-primary"
                           icon="el-icon-plus"
                           @click="addElsePage">Add ELSE IF</el-button>
                <el-button class="global-table-btn btn-type-danger"
                           icon="el-icon-minus"
                           @click="removeElsePage">Delete ELSE IF</el-button>
              </el-col>
            </el-row>
          </el-form-item>
          <!-- ELSE 条件 - 可折叠 -->
          <el-collapse v-model="elseCollapseName"
                       class="collapse-container">
            <el-collapse-item name="elseItem"
                              class="collapse-item">
              <template slot="title">
                <div class="collapse-title-wrapper">
                  <!-- 左侧：icon + 标题 -->
                  <div class="collapse-title-left">
                    <i class="el-icon-s-order section-icon" />
                    <span class="collapse-title">ELSE</span>
                  </div>
                  <!-- 右侧：Timer按钮组 + 折叠箭头 -->
                  <div class="collapse-title-right">
                    <!-- ELSE的Timer按钮组 - 右侧圆形按钮 -->
                    <div class="timer-circle-btn-group">
                      <el-tooltip effect="dark"
                                  content="Add Timer"
                                  placement="top"
                                  :delay="100">
                        <el-button icon="el-icon-plus"
                                   @click.stop="addTimer('else')"
                                   class="btn-circle crystal-btn btn-edit" />
                      </el-tooltip>
                    </div>
                  </div>
                </div>
              </template>
              <el-form-item prop="elseCondition"
                            label="ELSE"
                            class="form-item-custom">
                <el-row class="then-row">
                  <el-col :span="24">
                    <!-- 修复：添加@blur事件，统一ID命名 -->
                    <el-input id="conditionalElseText"
                              v-model="conditionalForm.elseCondition"
                              type="textarea"
                              :rows="3"
                              @blur="standardBlur"
                              @click="handleInputClick"
                              @focus="handleInputFocus"
                              @input="handleInputUpdate"
                              class="form-textarea" />
                  </el-col>
                </el-row>
              </el-form-item>
              <!-- ELSE Timer列表 - 优化样式 -->
              <div v-if="conditionalForm.timerElse && conditionalForm.timerElse.length > 0"
                   class="timer-list-container">
                <div class="list-header">
                  <div class="list-title-wrapper">
                    <i class="el-icon-time list-icon timer-icon"></i>
                    <span class="list-title">Timer</span>
                  </div>
                </div>
                <div v-for="(timer, idx) in conditionalForm.timerElse"
                     :key="timer.key || idx"
                     class="timer-item">
                  <el-form-item class="timer-form-item">
                    <div class="item-content-wrapper enhanced-item">
                      <div class="item-content-inner">
                        <div class="item-delete-btn-wrapper">
                          <el-tooltip effect="dark"
                                      content="Delete this Timer"
                                      placement="top"
                                      :delay="100">
                            <el-button icon="el-icon-minus"
                                       size="mini"
                                       @click.stop="deleteSingleTimer('else', idx)"
                                       class="item-delete-btn" />
                          </el-tooltip>
                        </div>
                        <el-col :span="4"
                                class="timer-select-col">
                          <el-select v-model="timer.type"
                                     size="small"
                                     placeholder="Type"
                                     class="form-select enhanced-select">
                            <el-option v-for="item in optionsTimerLeft"
                                       :key="item.value"
                                       :label="item.label"
                                       :value="item.value" />
                          </el-select>
                        </el-col>
                        <el-col :span="13"
                                class="timer-function-col">
                          <el-select v-model="timer.condition"
                                     size="small"
                                     placeholder="Function"
                                     class="form-select enhanced-select">
                            <el-option v-for="item in optionsTimerRight"
                                       :key="item.value"
                                       :label="item.label"
                                       :value="item.value" />
                          </el-select>
                        </el-col>
                      </div>
                    </div>
                  </el-form-item>
                </div>
              </div>
              <!-- ELSE Validity -->
              <el-form-item prop="elseValidity"
                            label="Validity:"
                            class="form-item-custom">
                <el-select v-model="conditionalForm.elseValidity"
                           @change="onElseValidityChange"
                           placeholder="Please select"
                           class="form-select">
                  <el-option v-for="item in options"
                             :key="item.value"
                             :label="item.label"
                             :value="item.value" />
                </el-select>
              </el-form-item>
            </el-collapse-item>
          </el-collapse>
        </el-form>
      </div>
      <!-- Related区域容器 - 改为横向排列 -->
      <div class="related-sections-container">
        <!-- Related Bus Parameter -->
        <div class="related-section-card">
          <h4 class="related-section-title">
            <i class="el-icon-data-line section-icon"></i> Related Bus Parameter
          </h4>
          <div class="related-items-scroll">
            <div class="related-items g-flex g-flex-wrap g-gap-8">
              <el-tag v-for="(parameter, index) in param_relations"
                      :key="index"
                      class="related-tag"> {{ parameter.parameter_name }} </el-tag>
              <p v-if="!param_relations || param_relations.length === 0"
                 class="empty-text"> No related parameter </p>
            </div>
          </div>
        </div>
        <!-- Related Derived Parameter -->
        <div class="related-section-card">
          <h4 class="related-section-title">
            <i class="el-icon-s-data section-icon"></i> Related Derived Parameter
          </h4>
          <div class="related-items-scroll">
            <div class="related-items g-flex g-flex-wrap g-gap-8">
              <el-tag v-for="(derived, index) in derived_relations"
                      :key="index"
                      class="related-tag"> {{ derived.derived_name }} </el-tag>
              <p v-if="!derived_relations || derived_relations.length === 0"
                 class="empty-text"> No related derived parameter </p>
            </div>
          </div>
        </div>
        <!-- Related Rule -->
        <div class="related-section-card">
          <h4 class="related-section-title">
            <i class="el-icon-s-tools section-icon"></i> Related Rule
          </h4>
          <div class="related-items-scroll">
            <div class="related-items g-flex g-flex-wrap g-gap-8">
              <el-tag v-for="(rule, index) in rule_relations"
                      :key="index"
                      class="related-tag"> {{ rule.rule_name }} </el-tag>
              <p v-if="!rule_relations || rule_relations.length === 0"
                 class="empty-text"> No related rule </p>
            </div>
          </div>
        </div>
      </div>
    </el-col>
    <el-col :span="8">
      <div class="blocks-container g-radius-8">
        <Blocks />
      </div>
    </el-col>
  </el-row>
</template>
<style scoped>
/* ========== 新增：Condition区域固定高度和滚动 + Loading动画 ========== */
.condition-container {
  height: 55vh;
  overflow-y: auto;
  margin-bottom: 20px;
  padding-right: 8px;
}

/* ========== 优化：Related区域横向排列 + 三等分宽度 ========== */
.related-sections-container {
  display: flex;
  gap: 16px;
  overflow-x: auto;
  padding-bottom: 8px;

  width: 100%;
  scrollbar-width: none;
}

.related-section-card {
  flex: 0 0 calc(33.333% - 10.666px);
  height: 150px;
  padding: 12px;
  margin-top: 2vh;
  background-color: rgb(252, 251, 255);
  border-radius: 8px;
  border: 1px solid rgb(240, 237, 255);
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  transition: all 0.3s ease;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.02);
}

.related-section-card:hover {
  box-shadow: 0 8px 16px rgba(0, 0, 0, 0.08);
  transform: translateY(-2px);
  border-color: rgb(224, 217, 255);
}

/* 响应式适配 */
@media (max-width: 992px) {
  .related-section-card {
    flex: 0 0 calc(50% - 8px);
  }
}

@media (max-width: 768px) {
  .related-section-card {
    flex: 0 0 100%;
    height: 180px;
  }

  .condition-container {
    height: 60vh;
  }

  :deep(.btn-circle) {
    width: 18px;
    height: 18px;
  }

  .then-row {
    flex-direction: column;
  }

  .timer-item {
    margin-left: 0 !important;
  }

  .elseif-btn-row {
    flex-direction: column;
    gap: 8px;
  }

  .elseif-btn-row .el-col {
    width: 100%;
  }

  .timer-circle-btn-group {
    gap: 4px;
  }

  .related-section-card:hover {
    box-shadow: 0 4px 8px rgba(0, 0, 0, 0.05);
    transform: translateY(-1px);
  }

  .item-delete-btn {
    width: 20px;
    height: 20px;
  }

  .item-delete-btn-wrapper {
    top: -8px;
    right: -8px;
  }
}

/* Related内容滚动容器 */
.related-items-scroll {
  flex: 1;
  overflow-y: auto;
}

.related-items {
  min-height: 58px;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
}

/* 基础表单样式 */
.conditional-form {
  background-color: rgb(255, 255, 255);
  border-radius: 8px;
  /* padding: 16px; */
}

.section-icon {
  margin-left: 8px;
  font-size: 14px;
  color: rgb(107, 126, 223);
}

/* 折叠面板样式 */
.collapse-container {
  margin-bottom: 16px;
  border: none;
}

.collapse-item {
  background-color: rgb(252, 251, 255) !important;
  border: 1px solid rgb(240, 237, 255) !important;
  margin-bottom: 8px !important;
  border-radius: 8px !important;
  overflow: hidden !important;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.02) !important;
  transition: all 0.3s ease;
}

.collapse-item .el-collapse-item__header {
  background-color: rgb(250, 248, 255) !important;
  border-bottom: 1px solid rgb(240, 237, 255) !important;
  padding: 12px 16px !important;
  font-weight: 500 !important;
  display: flex !important;
  justify-content: space-between !important;
  align-items: center !important;
  cursor: pointer;
}

:deep(.collapse-item .el-collapse-item__header .el-collapse-item__arrow) {
  order: 1;
  margin-left: 8px;
  margin-right: 0;
  color: rgb(90, 110, 216);
}

.collapse-item .el-collapse-item__content {
  padding: 16px !important;
  background-color: rgb(255, 255, 255) !important;
  border-radius: 8px !important;
}

.collapse-title-wrapper {
  display: flex;
  background: linear-gradient(90deg, rgba(248, 249, 250, 0.8), rgba(226, 221, 255, 0.3)) !important;
  justify-content: space-between;
  align-items: center;
  width: 100%;
  position: relative;
  z-index: 1;
}

.collapse-title-left {
  display: flex;
  align-items: center;
  flex: 1;
}

.collapse-title-right {
  display: flex;
  align-items: center;
  justify-content: flex-end;
}

.collapse-title {
  margin-left: 8px;
  font-size: 14px;
  color: rgb(27, 39, 116);
  font-weight: 600;
}

/* 圆形Timer按钮组样式 */
.timer-circle-btn-group {
  display: flex;
  gap: 8px;
  align-items: center;
  margin-right: 12px;
}

:deep(.btn-circle) {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  background: linear-gradient(135deg, rgb(252, 251, 255), rgb(245, 243, 255));
  border-color: rgb(192, 183, 255);
  color: rgb(74, 78, 105);
  transition: all 0.3s cubic-bezier(0.2, 0.8, 0.2, 1);
}

:deep(.btn-circle:hover) {
  background: linear-gradient(135deg, rgb(250, 248, 255), rgb(252, 251, 255));
  border-color: rgb(167, 156, 255);
  transform: translateY(-1px);
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.1);
}

:deep(.btn-edit) {
  color: rgb(90, 110, 216);
}

:deep(.btn-delete) {
  color: rgb(176, 58, 88);
}

/* 表单项样式 */
.form-item-custom {
  margin-top: 16px;
  margin-bottom: 16px;
}

.form-item-custom .el-form-item__label {
  color: rgb(74, 78, 105);
  font-weight: 500;
  font-size: 14px;
}

/* 文本域样式 */
.form-textarea {
  width: 95%;
  margin-bottom: 2vh;
  /* border-radius: 6px;
  border: 1px solid rgb(229, 230, 235); */
  transition: all 0.3s ease;
  padding: 10px 12px;
  font-size: 16px;
}

.form-textarea:focus {
  border-color: rgb(192, 183, 255);
  box-shadow: 0 0 0 2px rgba(192, 183, 255, 0.2);
}

/* 下拉选择框样式 */
.form-select {
  border-radius: 6px;
  border: 1px solid rgb(229, 230, 235);
  transition: all 0.3s ease;
}

.form-select:focus {
  border-color: rgb(192, 183, 255);
  box-shadow: 0 0 0 2px rgba(192, 183, 255, 0.2);
}

/* 增强的下拉选择框 */
.enhanced-select {
  border-radius: 8px;
  border: 1px solid rgb(201, 216, 230);
}

.enhanced-select:focus {
  border-color: rgb(122, 167, 207);
  box-shadow: 0 0 0 2px rgba(122, 167, 207, 0.15);
}

/* Blocks组件容器 */
.blocks-container {
  height: 100%;
  padding: 16px;
  background-color: rgb(252, 251, 255) !important;
  border: 1px solid rgba(139, 136, 255, 0.08);
  box-shadow: 0 1px 4px rgba(75, 95, 193, 0.03);
}

/* ========== Timer列表和项样式优化 ========== */
.timer-list-container {
  margin-left: 20px;
  margin-top: 12px;
  margin-bottom: 12px;
  padding: 0;
  background-color: transparent;
  border: none;
  border-radius: 0;
}

.list-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
  padding-bottom: 4px;
  border-bottom: 1px solid rgb(233, 236, 239);
}

.list-title-wrapper {
  display: flex;
  align-items: center;
  gap: 6px;
}

.list-icon {
  font-size: 16px;
  color: rgb(90, 110, 216);
}

.timer-icon {
  color: rgb(66, 153, 225);
}

.list-title {
  font-size: 14px;
  font-weight: 600;
  color: rgb(74, 78, 105);
}

.batch-delete-btn {
  font-size: 11px;
  color: rgb(107, 114, 128);
  padding: 0;
  height: auto;
}

/* Timer项样式 */
.enhanced-item {
  display: flex;
  align-items: center;
  width: 100%;
  margin-bottom: 8px;
}

.item-content-inner {
  position: relative;
  display: flex;
  align-items: center;
  width: 90%;
  padding: 8px;
  background-color: rgb(252, 251, 255);
  border: 1px solid rgb(229, 222, 242);
  border-radius: 8px;
  transition: all 0.2s ease;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
}

.item-content-inner:hover {
  background-color: rgb(251, 249, 255);
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.08);
}

.item-delete-btn-wrapper {
  position: absolute;
  top: -10px;
  right: -10px;
  z-index: 10;
}

.item-delete-btn {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  padding: 0;
  margin: 0;
  background-color: rgb(255, 77, 79);
  color: white;
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 2px 4px rgba(255, 77, 79, 0.2);
  transition: all 0.2s ease;
}

.item-delete-btn:hover {
  background-color: rgb(255, 120, 117);
  color: white;
  transform: scale(1.1);
  box-shadow: 0 3px 6px rgba(255, 77, 79, 0.3);
}

.item-delete-btn:disabled {
  background-color: rgb(255, 204, 199);
  cursor: not-allowed;
  transform: none;
  box-shadow: none;
}

.timer-item {
  margin-left: 80px;
  margin-bottom: 6px;
}

.timer-form-item {
  margin-bottom: 0;
  width: 100%;
}

/* ELSE IF容器 */
.elseif-container {
  margin-bottom: 20px;
  padding: 0;
  background-color: transparent;
  border-radius: 6px;
  border: none;
}

/* ELSE IF按钮行 */
.elseif-btn-row {
  display: flex;
  gap: 10px;
}

/* 操作按钮样式 */
.action-btn {
  background: linear-gradient(135deg, rgb(252, 251, 255), rgb(245, 243, 255));
  border-color: rgb(192, 183, 255);
  color: rgb(74, 78, 105);
  border-radius: 6px;
  transition: all 0.3s ease;
}

.action-btn:hover {
  background: linear-gradient(135deg, rgb(250, 248, 255), rgb(252, 251, 255));
  border-color: rgb(167, 156, 255);
  transform: translateY(-1px);
}



/* 空状态文本 */
.empty-text {
  margin: 0;
  color: rgb(145, 142, 168);
  font-size: 13px;
}
</style>
<script>
import { checkCompute, checkBracket } from '@/utils/validator.js'
import { getParameter } from '@/api/parameterDistinctInfo.js'
import { parseJsonUntilObject } from '@/utils/json-parser.js'
import { getDerivedParameter } from '@/api/parameterDerivedInfo.js';
import { getRules } from '@/api/rule.js';
import Blocks from '../../../Blocks';

export default {
  components: {
    Blocks,
  },
  data() {
    return {
      // 新增loading状态
      pageLoading: false,
      collapseNames: ['mainIf'],
      elseCollapseName: ['elseItem'],
      elseIfCollapseNames: [],
      conditionalForm: {
        ifCondition: '',
        thenCondition: '',
        thenValidity: "",
        elseIfInfo: [],
        timer: [],
        timerElse: [],
        elseCondition: '',
        elseValidity: "",
        derivedParameterValue: NaN
      },
      param_relations: [],
      derived_relations: [],
      rule_relations: [],
      paramDetails: [],
      ruleDetails: [],
      nameToPlaceholder: {
        param: {},
        derived: {},
        rule: {}
      },
      rules: {
        required: [
          { required: true, message: 'This field is required', trigger: ['blur', 'change'] }
        ],
        ifCondition: [
          { required: true, message: 'If condition is required', trigger: ['blur', 'change'] },
          { validator: this.checkBracketRule, trigger: ['blur', 'change'] },
          { validator: this.checkComputeRule, trigger: ['blur', 'change'] }
        ],
        thenCondition: [
          { required: true, message: 'Then condition is required', trigger: ['blur', 'change'] },
          { validator: this.checkBracketRule, trigger: ['blur', 'change'] },
          { validator: this.checkComputeRule, trigger: ['blur', 'change'] }
        ],
        thenValidity: [
          { required: true, message: 'Then validity is required', trigger: ['blur', 'change'] }
        ],
        elseCondition: [
          { required: true, message: 'Else condition is required', trigger: ['blur', 'change'] },
          { validator: this.checkBracketRule, trigger: ['blur', 'change'] },
          { validator: this.checkComputeRule, trigger: ['blur', 'change'] }
        ],
        elseValidity: [
          { required: true, message: 'Else validity is required', trigger: ['blur', 'change'] }
        ]
      },
      options: [
        { value: 'Automatic', label: 'Automatic' },
        { value: 'Invalid', label: 'Invalid' },
        { value: 'Valid', label: 'Valid' }
      ],
      optionsTimerLeft: [
        { value: 'Timer1', label: 'Timer1' },
        { value: 'Timer2', label: 'Timer2' }
      ],
      optionsTimerRight: [
        { value: 'Start', label: 'start' },
        { value: 'Stop', label: 'stop' },
        { value: 'Reset', label: 'reset' }
      ]
    }
  },
  async created() {
    // 开启loading
    this.pageLoading = true;

    const storedProjectId = sessionStorage.getItem('project_id');
    if (storedProjectId) {
      this.$store.dispatch('user/setProject', storedProjectId);
      await Promise.all([
        this.fetchParameterDetails(),
        this.fetchRuleDetails()
      ]);
    }

    const rowId = this.$route.query.id;
    if (rowId == "-1") {
      this.conditionalForm = {
        ifCondition: '',
        thenCondition: '',
        thenValidity: "",
        elseIfInfo: [],
        timer: [],
        timerElse: [],
        elseCondition: '',
        elseValidity: "",
        derivedParameterValue: NaN
      };
      const relationsData = {
        param_relations: [],
        derived_relations: [],
        rule_relations: []
      };
      this.initPlaceholderMaps();
      this.$store.dispatch('derivedParameters/clearParameters');
      const formWithPlaceholder = this.reverseConvertToPlaceholder(this.conditionalForm);
      this.$store.dispatch('derivedParameters/updateConditionalForm', formWithPlaceholder);
      this.$store.dispatch('derivedParameters/updateRelations', relationsData);
    } else {
      try {
        const result = await getDerivedParameter({
          project_id: this.$store.getters.project_id,
          id: this.$route.query.id
        });
        if (result) {
          const rowData = result.data[0];
          if (rowData.calculation_conditional_new !== "{}") {
            this.conditionalForm = parseJsonUntilObject(rowData.calculation_conditional_new);
            this.param_relations = rowData.param_relations || [];
            this.derived_relations = rowData.derived_relations || [];
            this.rule_relations = rowData.rule_relations || [];
            this.initPlaceholderMapsFromRelations();

            this.elseIfCollapseNames = this.conditionalForm.elseIfInfo.map(() => ['elseIfItem']);

            const placeholderMap = {
              ...this.param_relations.reduce((map, item) => {
                map[item.sort_order] = item.parameter_name;
                return map;
              }, {}),
              ...this.derived_relations.reduce((map, item) => {
                map[item.sort_order] = item.derived_name;
                return map;
              }, {}),
              ...this.rule_relations.reduce((map, item) => {
                map[item.sort_order] = item.rule_name;
                return map;
              }, {})
            };

            const replacePlaceholders = (str) => {
              if (!str) return '';
              return str.replace(
                /(param|derived|rule)_\d+/g,
                (match) => placeholderMap[match] || match
              );
            };

            this.conditionalForm.ifCondition = replacePlaceholders(this.conditionalForm.ifCondition);
            this.conditionalForm.thenCondition = replacePlaceholders(this.conditionalForm.thenCondition);
            this.conditionalForm.elseCondition = replacePlaceholders(this.conditionalForm.elseCondition);

            if (this.conditionalForm.elseIfInfo && this.conditionalForm.elseIfInfo.length > 0) {
              this.conditionalForm.elseIfInfo = this.conditionalForm.elseIfInfo.map(elseIfItem => {
                return {
                  ...elseIfItem,
                  ifCondition: replacePlaceholders(elseIfItem.ifCondition),
                  thenCondition: replacePlaceholders(elseIfItem.thenCondition)
                };
              });
            }

            if (this.conditionalForm.timer && this.conditionalForm.timer.length > 0) {
              this.conditionalForm.timer = this.conditionalForm.timer.map(timer => {
                return {
                  ...timer,
                  condition: replacePlaceholders(timer.condition)
                };
              });
            }

            if (this.conditionalForm.timerElse && this.conditionalForm.timerElse.length > 0) {
              this.conditionalForm.timerElse = this.conditionalForm.timerElse.map(timer => {
                return {
                  ...timer,
                  condition: replacePlaceholders(timer.condition)
                };
              });
            }

            if (this.conditionalForm.elseIfInfo && this.conditionalForm.elseIfInfo.length > 0) {
              this.conditionalForm.elseIfInfo = this.conditionalForm.elseIfInfo.map(elseIfItem => {
                if (elseIfItem.timer && elseIfItem.timer.length > 0) {
                  return {
                    ...elseIfItem,
                    timer: elseIfItem.timer.map(timer => ({
                      ...timer,
                      condition: replacePlaceholders(timer.condition)
                    }))
                  };
                }
                return elseIfItem;
              });
            }

            const formWithPlaceholder = this.reverseConvertToPlaceholder(this.conditionalForm);
            this.$store.dispatch('derivedParameters/clearParameters');
            this.$store.dispatch('derivedParameters/updateConditionalForm', formWithPlaceholder);

            const relationsData = {
              param_relations: this.param_relations,
              derived_relations: this.derived_relations,
              rule_relations: this.rule_relations
            };
            this.$store.dispatch('derivedParameters/updateRelations', relationsData);
          }
        }
      } catch (error) {
        this.$message.error('加载数据失败，请重试');
      }
    }

    // 关闭loading
    this.pageLoading = false;
  },
  mounted() {
    this.$bus.$on('conditional', (data) => {
      let textarea = null;
      const blurState = this.$store.state.parameters.calculationBlur;

      if (blurState && blurState.tagName === 'TEXTAREA') {
        textarea = blurState;
      } else if (blurState && blurState.selectionStart !== undefined) {
        textarea = document.getElementById(blurState.id) || this.getActiveTextarea();
      } else {
        textarea = this.getActiveTextarea();
      }

      if (!textarea) {
        this.$message.warning('请先点击要插入内容的输入框，再选择Blocks内容');
        return;
      }

      let startPos = textarea.selectionStart;
      let endPos = textarea.selectionEnd;

      if (blurState && blurState.selectionStart !== undefined) {
        startPos = blurState.selectionStart;
        endPos = blurState.selectionEnd;
      }

      let calculationIndex = this.$store.state.parameters.calculationIndex;
      let calculationType = this.$store.state.parameters.calculationType;

      if (calculationIndex === -100 || calculationIndex === null || calculationIndex === undefined) {
        if (textarea.id.includes('conditionalIfText')) {
          calculationIndex = -2;
        } else if (textarea.id.includes('conditionalThenText')) {
          calculationIndex = -1;
        } else if (textarea.id.includes('conditionalElseText')) {
          calculationIndex = 'last';
        } else if (textarea.id.includes('conditionalElseIf')) {
          const match = textarea.id.match(/conditionalElseIf\w+Text_(\d+)/);
          if (match && match[1]) {
            calculationIndex = parseInt(match[1]);

            if (textarea.id.includes('ThenText')) {
              calculationType = 'then';
            } else if (textarea.id.includes('IfText')) {
              calculationType = 'if';
            }
          } else {
            calculationIndex = -2;
          }
        } else {
          calculationIndex = -2;
        }
      }

      let targetValue = '';
      let updateSuccess = false;

      try {
        const cleanData = data.replace(/^['"]|['"]$/g, '');
        const oldIndex = startPos;
        const newIndex = oldIndex + cleanData.length;

        if (calculationIndex === 'last') {
          targetValue = this.conditionalForm.elseCondition || '';
          this.conditionalForm.elseCondition =
            targetValue.substring(0, oldIndex) + cleanData + targetValue.substring(oldIndex);
          updateSuccess = true;

        } else if (calculationIndex === -2) {
          targetValue = this.conditionalForm.ifCondition || '';
          this.conditionalForm.ifCondition =
            targetValue.substring(0, oldIndex) + cleanData + targetValue.substring(oldIndex);
          updateSuccess = true;

        } else if (calculationIndex === -1) {
          targetValue = this.conditionalForm.thenCondition || '';
          this.conditionalForm.thenCondition =
            targetValue.substring(0, oldIndex) + cleanData + targetValue.substring(oldIndex);
          updateSuccess = true;

        } else if (typeof calculationIndex === 'number' && calculationIndex >= 0) {
          const elseIfInfo = this.conditionalForm.elseIfInfo || [];
          const elseIfItem = elseIfInfo[calculationIndex];

          if (!elseIfItem) {
            this.$message.warning('请先选择有效的ELSE IF输入框');
            return;
          }

          let finalType = 'if';
          if (textarea.id && textarea.id.includes('ThenText')) {
            finalType = 'then';
          } else if (textarea.id && textarea.id.includes('IfText')) {
            finalType = 'if';
          }

          const propName = `${finalType}Condition`;
          targetValue = elseIfItem[propName] || '';

          this.$set(elseIfItem, propName,
            targetValue.substring(0, oldIndex) + cleanData + targetValue.substring(oldIndex)
          );
          updateSuccess = true;

        } else {
          this.$message.warning('无法识别的输入框位置，请重新点击输入框后再试');
          return;
        }

        if (updateSuccess) {
          this.$nextTick(() => {
            const updatedTextarea = document.getElementById(textarea.id) || textarea;
            if (updatedTextarea) {
              const newCursorPos = oldIndex + cleanData.length;
              const maxPos = updatedTextarea.value.length;
              updatedTextarea.selectionStart = Math.min(newCursorPos, maxPos);
              updatedTextarea.selectionEnd = Math.min(newCursorPos, maxPos);

              this.$store.commit('parameters/calculationBlur', {
                ...updatedTextarea,
                id: updatedTextarea.id,
                selectionStart: updatedTextarea.selectionStart,
                selectionEnd: updatedTextarea.selectionEnd,
                value: updatedTextarea.value
              });

              this.maintainRelations(this.extractUsedItemsFromConditions(this.conditionalForm));
            }
          });
        }

      } catch (error) {
        this.$message.error('插入内容失败，请重试');
      }
    });
  },
  watch: {
    'conditionalForm.elseIfInfo.length'(newVal) {
      while (this.elseIfCollapseNames.length < newVal) {
        this.elseIfCollapseNames.push(['elseIfItem']);
      }
      while (this.elseIfCollapseNames.length > newVal) {
        this.elseIfCollapseNames.pop();
      }
    },
    conditionalForm: {
      async handler(newValue) {
        const usedItems = this.extractUsedItemsFromConditions(newValue);
        if (usedItems.length == 0) {
          this.param_relations = [];
          this.derived_relations = [];
          this.rule_relations = [];

          const formWithPlaceholder = this.reverseConvertToPlaceholder(newValue);
          this.$store.dispatch('derivedParameters/updateConditionalForm', formWithPlaceholder);
          const relationsData = {
            param_relations: this.param_relations,
            derived_relations: this.derived_relations,
            rule_relations: this.rule_relations
          };
          this.$store.dispatch('derivedParameters/updateRelations', relationsData);
          return;
        }

        await this.maintainRelations(usedItems);
        this.cleanUnusedRelations(usedItems);

        this.$store.dispatch('derivedParameters/clearParameters');
        const formWithPlaceholder = this.reverseConvertToPlaceholder(newValue);
        this.$store.dispatch('derivedParameters/updateConditionalForm', formWithPlaceholder);
        const relationsData = {
          param_relations: this.param_relations,
          derived_relations: this.derived_relations,
          rule_relations: this.rule_relations
        };
        this.$store.dispatch('derivedParameters/updateRelations', relationsData);
      },
      deep: true,
      immediate: true
    }
  },
  methods: {
    getActiveTextarea() {
      const activeElement = document.activeElement;

      if (activeElement && activeElement.tagName === 'TEXTAREA') {
        return activeElement;
      }

      const conditionalTextareas = document.querySelectorAll('[id^="conditional"]');
      for (const ta of conditionalTextareas) {
        if (ta === document.activeElement || ta === this.$store.state.parameters.calculationBlur) {
          return ta;
        }
      }

      return null;
    },

    handleInputFocus(e) {
      this.$store.commit('parameters/calculationBlur', e.target);

      setTimeout(() => {
        this.$store.commit('parameters/calculationBlur', {
          ...e.target,
          id: e.target.id,
          selectionStart: e.target.selectionStart,
          selectionEnd: e.target.selectionEnd,
          value: e.target.value
        });
      }, 0);
    },

    handleInputClick(e) {
      this.$store.commit('parameters/calculationBlur', e.target);

      setTimeout(() => {
        let calcIndex = -2;
        let calcType = 'if';

        if (e.target.id === 'conditionalIfText' && !e.target.closest('.elseif-container')) {
          calcIndex = -2;
          calcType = 'if';
        }
        else if (e.target.id === 'conditionalThenText' && !e.target.closest('.elseif-container')) {
          calcIndex = -1;
          calcType = 'then';
        }
        else if (e.target.id === 'conditionalElseText') {
          calcIndex = 'last';
          calcType = 'else';
        }
        else if (e.target.closest('.elseif-container')) {
          const container = e.target.closest('.elseif-container');
          const index = parseInt(container.dataset.index) ||
            Array.from(document.querySelectorAll('.elseif-container')).indexOf(container);
          calcIndex = index;

          if (e.target.id && e.target.id.includes('ThenText')) {
            calcType = 'then';
          } else if (e.target.id && e.target.id.includes('IfText')) {
            calcType = 'if';
          } else {
            const parentLabel = e.target.closest('label')?.innerText || '';
            calcType = parentLabel.toLowerCase().includes('then') ? 'then' : 'if';
          }
        }

        this.$store.commit('parameters/calculationIndex', calcIndex);
        this.$store.commit('parameters/calculationType', calcType);

        this.$store.commit('parameters/calculationBlur', {
          ...e.target,
          id: e.target.id,
          selectionStart: e.target.selectionStart,
          selectionEnd: e.target.selectionEnd,
          value: e.target.value
        });
      }, 0);
    },

    handleInputUpdate(e) {
      this.$store.commit('parameters/calculationBlur', {
        ...e.target,
        id: e.target.id,
        selectionStart: e.target.selectionStart,
        selectionEnd: e.target.selectionEnd,
        value: e.target.value
      });
    },

    standardBlur(e) {
      this.$store.commit('parameters/calculationBlur', {
        ...e.target,
        id: e.target.id,
        selectionStart: e.target.selectionStart,
        selectionEnd: e.target.selectionEnd,
        value: e.target.value,
        tagName: e.target.tagName
      });
    },

    reverseConvertToPlaceholder(form) {
      const formCopy = JSON.parse(JSON.stringify(form));
      const nameToPlaceholder = {
        ...this.nameToPlaceholder.param,
        ...this.nameToPlaceholder.derived,
        ...this.nameToPlaceholder.rule
      };

      const convertSingleCondition = (condition) => {
        if (!condition) return '';
        return condition.replace(
          /(\w+)\(([^)]+)\)/g,
          (match, functionType, name) => {
            const cleanName = name.trim();
            const placeholder = nameToPlaceholder[cleanName] || cleanName;
            return `${functionType}(${placeholder})`;
          }
        );
      };

      formCopy.ifCondition = convertSingleCondition(formCopy.ifCondition);
      formCopy.thenCondition = convertSingleCondition(formCopy.thenCondition);
      formCopy.elseCondition = convertSingleCondition(formCopy.elseCondition);

      if (formCopy.elseIfInfo && formCopy.elseIfInfo.length > 0) {
        formCopy.elseIfInfo = formCopy.elseIfInfo.map(elseIfItem => {
          elseIfItem.ifCondition = convertSingleCondition(elseIfItem.ifCondition);
          elseIfItem.thenCondition = convertSingleCondition(elseIfItem.thenCondition);
          if (elseIfItem.timer && elseIfItem.timer.length > 0) {
            elseIfItem.timer = elseIfItem.timer.map(timer => ({
              ...timer,
              condition: convertSingleCondition(timer.condition)
            }));
          }
          return elseIfItem;
        });
      }

      if (formCopy.timer && formCopy.timer.length > 0) {
        formCopy.timer = formCopy.timer.map(timer => ({
          ...timer,
          condition: convertSingleCondition(timer.condition)
        }));
      }

      if (formCopy.timerElse && formCopy.timerElse.length > 0) {
        formCopy.timerElse = formCopy.timerElse.map(timer => ({
          ...timer,
          condition: convertSingleCondition(timer.condition)
        }));
      }

      return formCopy;
    },

    initPlaceholderMapsFromRelations() {
      this.param_relations.forEach(item => {
        this.nameToPlaceholder.param[item.parameter_name] = item.sort_order;
      });
      this.derived_relations.forEach(item => {
        this.nameToPlaceholder.derived[item.derived_name] = item.sort_order;
      });
      this.rule_relations.forEach(item => {
        this.nameToPlaceholder.rule[item.rule_name] = item.sort_order;
      });
    },

    initPlaceholderMaps() {
      this.nameToPlaceholder = {
        param: {},
        derived: {},
        rule: {}
      };
    },

    async fetchParameterDetails() {
      try {
        const res = await getParameter({ project_id: this.$store.getters.project_id });
        this.paramDetails = res.data.map(param => ({
          id: param.id,
          parameter_name: param.parameter_name,
          type: param.type,
          isDerived: param.type == 'derived'
        }));
      } catch (err) {
        this.$message.error('获取参数信息失败，请刷新页面');
      }
    },

    async fetchRuleDetails() {
      try {
        const res = await getRules({ project_id: this.$store.getters.project_id });
        this.ruleDetails = res.data.map(rule => ({
          id: rule.id,
          name: rule.name
        }));
      } catch (err) {
        this.$message.error('获取规则信息失败，请刷新页面');
      }
    },

    extractUsedItemsFromConditions(conditionForm) {
      const usedItems = [];
      const funcReg = /(\w+)\(([^)]+)\)/g;

      const mainFields = [
        conditionForm.ifCondition,
        conditionForm.thenCondition,
        conditionForm.elseCondition
      ];
      mainFields.forEach((field, idx) => {
        if (!field) return;
        let match;
        while ((match = funcReg.exec(field)) !== null) {
          const [, functionType, name] = match;
          if (name.trim()) {
            usedItems.push({
              functionType,
              name: name.trim(),
              source: ['if', 'then', 'else'][idx]
            });
          }
        }
      });

      if (conditionForm.elseIfInfo && conditionForm.elseIfInfo.length > 0) {
        conditionForm.elseIfInfo.forEach((elseIfItem, elseIfIdx) => {
          const elseIfFields = [elseIfItem.ifCondition, elseIfItem.thenCondition];
          elseIfFields.forEach((field, fieldIdx) => {
            if (!field) return;
            let match;
            while ((match = funcReg.exec(field)) !== null) {
              const [, functionType, name] = match;
              if (name.trim()) {
                usedItems.push({
                  functionType,
                  name: name.trim(),
                  source: `elseIf_${elseIfIdx}_${['if', 'then'][fieldIdx]}`
                });
              }
            }
          });
        });
      }

      return Array.from(new Map(
        usedItems.map(item => [`${item.name}`, item])
      ).values());
    },

    async maintainRelations(usedItems) {
      for (const item of usedItems) {
        const { functionType, name } = item;
        let relationType = '';
        let detail = null;

        if (functionType.startsWith('param_')) {
          detail = this.paramDetails.find(param => param.parameter_name == name);
          if (!detail) {
            this.$message.warning(`未找到参数「${name}」，请检查名称`);
            continue;
          }
          relationType = detail.isDerived ? 'derived' : 'param';
        } else if (functionType.startsWith('event_')) {
          detail = this.ruleDetails.find(rule => rule.name == name);
          if (!detail) {
            this.$message.warning(`未找到规则「${name}」，请检查名称`);
            continue;
          }
          relationType = 'rule';
        } else {
          continue;
        }

        let sortOrder = this.nameToPlaceholder[relationType][name];
        if (!sortOrder) {
          const maxOrder = this.getMaxPlaceholderOrder(relationType);
          sortOrder = `${relationType}_${maxOrder + 1}`;
          this.nameToPlaceholder[relationType][name] = sortOrder;
        }

        this.updateSingleRelation(relationType, functionType, name, sortOrder, detail);
      }
    },

    getMaxPlaceholderOrder(relationType) {
      let maxOrder = 0;
      const relationArray = this[`${relationType}_relations`];

      relationArray.forEach(item => {
        const match = item.sort_order.match(new RegExp(`^${relationType}_(\\d+)$`));
        if (match) {
          maxOrder = Math.max(maxOrder, Number(match[1]));
        }
      });
      return maxOrder;
    },

    updateSingleRelation(relationType, functionType, name, sortOrder, detail) {
      const relationArray = this[`${relationType}_relations`] || [];
      const idKey = {
        param: 'parameter_id',
        derived: 'related_derived_id',
        rule: 'rule_id'
      }[relationType];
      const nameKey = {
        param: 'parameter_name',
        derived: 'derived_name',
        rule: 'rule_name'
      }[relationType];

      const existingIndex = relationArray.findIndex(
        item => item[idKey] == detail.id
      );
      const relationItem = {
        id: null,
        function_type: functionType,
        sort_order: sortOrder,
        [idKey]: detail.id,
        [nameKey]: name
      };
      if (existingIndex > -1) {
        relationArray.splice(existingIndex, 1, relationItem);
      } else {
        relationArray.push(relationItem);
      }

      this[`${relationType}_relations`] = [...relationArray];
    },

    cleanUnusedRelations(usedItems) {
      const usedKeys = new Set();

      usedItems.forEach(item => {
        const { functionType, name } = item;
        let detail = null;
        let relationType = '';

        if (functionType.startsWith('param_')) {
          detail = this.paramDetails.find(param => param.parameter_name == name);
          if (detail) {
            relationType = detail.isDerived ? 'derived' : 'param';
          } else {
            return;
          }
        } else if (functionType.startsWith('event_')) {
          detail = this.ruleDetails.find(rule => rule.name == name);
          if (detail) {
            relationType = 'rule';
          } else {
            return;
          }
        }

        const idKeyMap = {
          param: 'parameter_id',
          derived: 'related_derived_id',
          rule: 'rule_id'
        };
        const idKey = idKeyMap[relationType];
        if (idKey) {
          usedKeys.add(`${relationType}_${detail.id}`);
        }
      });

      ['param', 'derived', 'rule'].forEach(relationType => {
        const relationArray = this[`${relationType}_relations`] || [];
        const idKey = {
          param: 'parameter_id',
          derived: 'related_derived_id',
          rule: 'rule_id'
        }[relationType];

        const filtered = relationArray.filter(item => {
          const key = `${relationType}_${item[idKey]}`;
          return usedKeys.has(key);
        });

        this[`${relationType}_relations`] = filtered;
      });
    },

    checkComputeRule(rule, value, callback) {
      const errorMessage = checkCompute(value);
      if (errorMessage) {
        callback(new Error(errorMessage));
      } else {
        callback();
      }
    },

    checkBracketRule(rule, value, callback) {
      const errorMessage = checkBracket(value);
      if (errorMessage) {
        callback(new Error(errorMessage));
      } else {
        callback();
      }
    },

    // 删除单个Timer项（支持主IF、ELSE IF、ELSE）
    deleteSingleTimer(type, index1, index2) {
      try {
        // 场景1：删除主IF的单个Timer
        if (type === 'main') {
          if (Array.isArray(this.conditionalForm.timer) && this.conditionalForm.timer.length > index1) {
            this.conditionalForm.timer.splice(index1, 1);
            this.$message.success('Timer deleted successfully');
          } else {
            this.$message.warning('Invalid Timer index');
          }
        }
        // 场景2：删除ELSE IF的单个Timer
        else if (type === 'elseIf') {
          // index1 = ELSE IF的索引，index2 = Timer的索引
          const elseIfItem = this.conditionalForm.elseIfInfo[index1];
          if (elseIfItem && Array.isArray(elseIfItem.timer) && elseIfItem.timer.length > index2) {
            this.$set(
              this.conditionalForm.elseIfInfo[index1],
              'timer',
              elseIfItem.timer.filter((_, idx) => idx !== index2)
            );
            this.$message.success('Timer deleted successfully');
          } else {
            this.$message.warning('Invalid Timer index');
          }
        }
        // 场景3：删除ELSE的单个Timer
        else if (type === 'else') {
          if (Array.isArray(this.conditionalForm.timerElse) && this.conditionalForm.timerElse.length > index1) {
            this.conditionalForm.timerElse.splice(index1, 1);
            this.$message.success('Timer deleted successfully');
          } else {
            this.$message.warning('Invalid Timer index');
          }
        }
        this.$forceUpdate();
      } catch (error) {
        this.$message.error('Failed to delete Timer');
        console.error('Delete single timer error:', error);
      }
    },

    // 废弃旧的单独事件处理方法，统一使用handleInputClick
    elseInput() { },

    ifInput() { },

    thenInput() { },

    handleItemClick(index, type) {
      if (typeof index !== 'number' || index < 0 || index >= this.conditionalForm.elseIfInfo.length) {
        return;
      }

      // 确保type是有效值
      const finalType = ['if', 'then'].includes(type) ? type : 'if';

      if (!this.conditionalForm.elseIfInfo[index]) {
        this.conditionalForm.elseIfInfo[index] = {
          ifCondition: "",
          thenCondition: "",
          validity: ""
        };
      }

      // 使用修正后的类型
      this.$store.commit('parameters/calculationIndex', index);
      this.$store.commit('parameters/calculationType', finalType);

      this.$nextTick(() => {
        const elseIfContainers = document.querySelectorAll('.elseif-container');
        const targetContainer = elseIfContainers[index];
        if (targetContainer) {
          // 根据修正后的类型查找输入框
          const targetInput = targetContainer.querySelector(
            finalType === 'if' ? `[id^="conditionalElseIfIfText_"]` : `[id^="conditionalElseIfThenText_"]`
          );
          if (targetInput) {
            targetInput.focus();
            // 触发focus事件，更新store状态
            this.handleInputFocus({ target: targetInput });
          }
        }
      });
    },

    addTimer(type, index) {
      if (type === 'main') {
        this.conditionalForm.timer.push({
          type: '',
          condition: '',
          key: Date.now()
        });
      } else if (type === 'elseIf') {
        if (!this.conditionalForm.elseIfInfo[index].timer) {
          this.$set(this.conditionalForm.elseIfInfo[index], 'timer', []);
        }
        this.conditionalForm.elseIfInfo[index].timer.push({
          type: '',
          condition: '',
          key: Date.now()
        });
      } else {
        this.conditionalForm.timerElse.push({
          type: '',
          condition: '',
          key: Date.now()
        });
      }
      this.$forceUpdate();
    },

    removeTimer(type, index) {
      if (type === 'main') {
        if (this.conditionalForm.timer.length > 0) {
          this.conditionalForm.timer.pop();
        }
      } else if (type === 'elseIf') {
        if (this.conditionalForm.elseIfInfo[index].timer &&
          this.conditionalForm.elseIfInfo[index].timer.length > 0) {
          this.conditionalForm.elseIfInfo[index].timer.pop();
        }
      } else {
        if (this.conditionalForm.timerElse.length > 0) {
          this.conditionalForm.timerElse.pop();
        }
      }
      this.$forceUpdate();
    },

    addElsePage() {
      this.conditionalForm.elseIfInfo.push({
        ifCondition: "",
        thenCondition: "",
        validity: ""
      });
      this.elseIfCollapseNames.push(['elseIfItem']);
    },

    removeElsePage() {
      if (this.conditionalForm.elseIfInfo.length > 0) {
        this.conditionalForm.elseIfInfo.pop();
        this.elseIfCollapseNames.pop();
      }
    },

    onElseValidityChange(value) {
      this.conditionalForm.elseValidity = value;
      this.$store.dispatch('derivedParameters/clearParameters');
      const formWithPlaceholder = this.reverseConvertToPlaceholder(this.conditionalForm);
      this.$store.dispatch('derivedParameters/updateConditionalForm', formWithPlaceholder);
    },
  }
};
</script>

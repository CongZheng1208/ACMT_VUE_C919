<template>
  <div>
    <!-- 卡片内容区域：承载所有表单 -->
    <div class="global-card-body">
      <!-- 个人信息表单分组 -->
      <div class="form-group g-mb-24">
        <div class="group-title g-flex"> <i class="el-icon-s-home"
             style="margin-right: 6px;" />
          <h3 class="form-group-title g-text-title g-mb-16">Basic Information</h3>
        </div>
        <el-form class="basic-form"
                 label-width="120px">
          <!-- 姓名输入框：添加用户图标 -->
          <el-form-item label="Name">
            <el-input v-model.trim="personalForm.name"
                      placeholder="Please enter your real name"
                      clearable>
              <template #prefix>
                <i class="el-icon-user prefix-icon"></i>
              </template>
            </el-input>
          </el-form-item>
          <!-- 手机号输入框：添加手机图标 -->
          <el-form-item label="Mobile Phone">
            <el-input v-model.trim="personalForm.mobile"
                      placeholder="Please enter your mobile phone number"
                      clearable>
              <template #prefix>
                <i class="el-icon-mobile-phone prefix-icon"></i>
              </template>
            </el-input>
          </el-form-item>
          <!-- 邮箱输入框：添加邮箱图标 -->
          <el-form-item label="Email">
            <el-input v-model.trim="personalForm.email"
                      placeholder="Please enter your email address"
                      clearable>
              <template #prefix>
                <i class="el-icon-message prefix-icon"></i>
              </template>
            </el-input>
          </el-form-item>
          <el-form-item>
            <el-button class="global-btn-add"
                       @click="submitForm">Update</el-button>
          </el-form-item>
        </el-form>
      </div>
      <!-- 账户安全表单分组 -->
      <div class="form-group">
        <div class="group-title g-flex"> <i class="el-icon-s-grid"
             style="margin-right: 6px;" />
          <h3 class="form-group-title g-text-title g-mb-16">Account Safety</h3>
        </div>
        <el-form class="safe-form">
          <el-form-item class="safe-form-item g-flex g-flex-between g-items-center">
            <div class="safe-info g-text-tail-secondary">Current password strength: Strong</div>
            <el-button class="global-btn-add"
                       @click="passwordFormShow = true">
              <i class="el-icon-key btn-icon"></i> Update Password </el-button>
          </el-form-item>
        </el-form>
      </div>
    </div>
    <!-- 密码修改对话框：复用全局样式，优化布局 -->
    <el-dialog :visible.sync="passwordFormShow"
               title="Password Modification"
               width="500px"
               center>
      <template slot="title">
        <div class="g-flex g-gap-8">
          <i class="el-icon-lock card-icon"></i>
          <span class="g-text-title">Password Modification</span>
        </div>
      </template>
      <el-form ref="userPasswordFormRef"
               :model="userPasswordInfo"
               required-asterisk
               label-width="150px"
               label-position="left"
               :rules="passwordRules"
               class="password-form g-mt-8">
        <!-- 原密码输入框：添加锁图标 -->
        <el-form-item label="Original password"
                      required
                      prop="oldPassword">
          <el-input v-model="userPasswordInfo.oldPassword"
                    placeholder="Please enter the original password"
                    clearable
                    type="password"
                    show-password>
            <template #prefix>
              <i class="el-icon-lock prefix-icon"></i>
            </template>
          </el-input>
        </el-form-item>
        <!-- 新密码输入框：添加钥匙图标 -->
        <el-form-item required
                      prop="newPassword"
                      label="New password">
          <el-input v-model="userPasswordInfo.newPassword"
                    type="password"
                    placeholder="Please enter a new password"
                    show-password
                    clearable>
            <template #prefix>
              <i class="el-icon-key prefix-icon"></i>
            </template>
          </el-input>
        </el-form-item>
        <!-- 确认密码输入框：添加校验图标 -->
        <el-form-item required
                      prop="newPassword2"
                      label="Confirm password">
          <el-input v-model="userPasswordInfo.newPassword2"
                    type="password"
                    placeholder="Please enter a new password again"
                    show-password
                    clearable>
            <template #prefix>
              <i class="el-icon-check prefix-icon"></i>
            </template>
          </el-input>
        </el-form-item>
      </el-form>
      <!-- 对话框底部按钮：复用全局布局工具类 -->
      <template #footer>
        <div class="g-flex g-flex-end g-gap-16">
          <el-button class="global-table-btn btn-type-info"
                     @click="passwordFormShow = false">
            <i class="el-icon-close btn-icon"></i> Cancel </el-button>
          <el-button class="global-table-btn btn-type-primary"
                     @click="settingPassword">
            <i class="el-icon-check btn-icon" /> Submit </el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>
<script>
export default {
  data() {
    // 修复this指向问题：使用闭包保存组件实例
    const that = this;
    // 密码验证规则 - 修复this指向问题
    const validatePass = (rule, value, callback) => {
      const pwdRegex = new RegExp('(?=.*[0-9])(?=.*[a-zA-Z]).{8,30}')
      if (value === '') {
        callback(new Error('Please input new password'))
      } else if (value === that.userPasswordInfo.oldPassword) {
        callback(new Error('The original password matches the new password'))
      } else if (!pwdRegex.test(value)) {
        callback(new Error('Your password complexity is too low (the password must contain letters, numbers, and be no less than 8 in length)'))
      } else {
        callback()
      }
    }

    const validatePass2 = (rule, value, callback) => {
      if (value === '') {
        callback(new Error('Please input new password again'))
      } else if (value !== that.userPasswordInfo.newPassword) {
        callback(new Error('The password entered twice is inconsistent!'))
      } else {
        callback()
      }
    }

    return {
      personalForm: {
        avatar: '',
        username: '',
        name: '',
        email: '',
        mobile: '',
        gender: '',
        dept_info: {
          dept_id: 0,
          dept_name: ''
        },
        role_info: [
          {
            id: 0,
            name: ''
          }
        ]
      },
      passwordFormShow: false,
      userPasswordFormRef: '',
      userPasswordInfo: {
        oldPassword: '',
        newPassword: '',
        newPassword2: ''
      },
      passwordRules: {
        oldPassword: [
          {
            required: true,
            message: 'Please enter the original password',
            trigger: 'blur'
          }
        ],
        newPassword: [{ validator: validatePass, trigger: 'blur' }],
        newPassword2: [{ validator: validatePass2, trigger: 'blur' }]
      }
    }
  },
  mounted() {
    this.getUserInfo()
  },
  methods: {
    getUserInfo() {
      this.$store.dispatch('user/getInfo').then((res) => {
        console.log('success')
        console.log(res)

        this.personalForm.avatar = res.avatar || ''
        this.personalForm.username = res.username || ''
        this.personalForm.name = res.name || ''
        this.personalForm.email = res.email || ''
        this.personalForm.mobile = res.mobile || ''
        this.personalForm.gender = res.gender
        this.personalForm.user_id = res.id
        this.personalForm.role_info = res.role_info || []
      })
    },

    /**
     * 重新设置密码
     */
    settingPassword() {
      this.$refs.userPasswordFormRef.validate((valid) => {
        if (valid) {
          this.updatePassword()
        } else {
          this.$message.error('Form verification failed, please check')
        }
      })
    },

    updatePassword() {
      this.$store.dispatch('user/updatePassword', this.userPasswordInfo).then((res) => {
        this.$message({
          type: 'success',
          message: 'success'
        })
        setTimeout(() => {
          this.$store.dispatch('user/logout')
          this.$router.push(`/login?redirect=${this.$route.fullPath}`)
        }, 1000)
      })
    },

    submitForm() {
      console.log('yes!', this.personalForm)
      this.$store.dispatch('user/updateUserInfo', this.personalForm).then((res) => {
        console.log('app:', res)
        if (res.code === '2000') {
          this.$message({
            type: 'success',
            message: 'success'
          })
        }

        this.getUserInfo()
      })
    }
  }
}
</script>
<style scoped lang="scss">
// 仅保留必要的局部样式，复用全局工具类，无冗余、无@extend
// 表单分组样式
.form-group {
  padding: 8px 0;
}

.form-group-title {
  font-size: 16px;
  font-weight: 600;
}

// 基础信息表单样式
.basic-form {
  max-width: 600px; // 限制表单宽度，避免拉伸过宽

  .el-form-item {
    margin-bottom: 24px; // 增大表单项间距（从16px改为24px）
  }
}

// 账户安全表单样式
.safe-form {
  max-width: 600px;

  .safe-form-item {
    padding: 12px 0;
    border-bottom: 1px solid var(--el-border-color-light, #ebeef5);
  }

  .safe-info {
    font-size: 14px;
    color: var(--el-text-color-secondary);
  }
}

// 密码修改表单样式
.password-form {
  .el-form-item {
    margin-bottom: 24px; // 增大密码表单项间距（从16px改为24px）
  }
}

// 输入框前缀图标样式
.prefix-icon {
  color: var(--el-text-color-secondary); // 图标颜色与输入框提示文字一致
  margin-right: 8px; // 图标与输入内容间距
  font-size: 14px;
}

// 按钮内图标样式
.btn-icon {
  margin-right: 6px; // 按钮图标与文字间距
  font-size: 14px;
}

// 修复图标对齐问题
.el-icon-check {
  margin-right: 4px;
}

.group-title {
  font-size: 16px;
  font-weight: 600;
  // margin-top: 15px;
  color: #303133;
  margin-bottom: 15px;
  padding-left: 5px;
  // border-left: 3px solid #409eff;
  /* 左侧小色块强调标题 */
}
</style>

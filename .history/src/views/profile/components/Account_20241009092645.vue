<template>
  <div>
    <el-form>
      <el-form-item label="Name">
        <el-input v-model.trim="personalForm.name" />
      </el-form-item>
      <el-form-item label="Mobile Phone">
        <el-input v-model.trim="personalForm.mobile" />
      </el-form-item>
      <el-form-item label="Email">
        <el-input v-model.trim="personalForm.email" />
      </el-form-item>
      <el-form-item>
        <el-button
          type="primary"
          @click="submitForm"
        >Update</el-button>
      </el-form-item>
    </el-form>
    <el-form>
      <el-form-item label="Account Safety" />
      <el-form-item>
        <div class="personal-edit-safe-item-left-value">Current password strength: Strong</div>
        <el-button
          type="primary"
          @click="passwordFormShow = true"
        >Update Password</el-button>
      </el-form-item>
    </el-form>
    <el-dialog
      :visible.sync="passwordFormShow"
      title="Password modification"
    >
      <el-form
        ref="userPasswordFormRef"
        :model="userPasswordInfo"
        required-asterisk
        label-width="100px"
        label-position="left"
        :rules="passwordRules"
        center
      >
        <el-form-item
          label="Original password"
          required
          prop="oldPassword"
        >
          <el-input
            v-model="userPasswordInfo.oldPassword"
            placeholder="Please enter the original password"
            clearable
          />
        </el-form-item>
        <el-form-item
          required
          prop="newPassword"
          label="New password"
        >
          <el-input
            v-model="userPasswordInfo.newPassword"
            type="password"
            placeholder="Please enter a new password"
            show-password
            clearable
          />
        </el-form-item>
        <el-form-item
          required
          prop="newPassword2"
          label="Confirm password"
        >
          <el-input
            v-model="userPasswordInfo.newPassword2"
            type="password"
            placeholder="Please enter a new password again"
            show-password
            clearable
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button
            type="primary"
            @click="settingPassword"
          > <i class="fa fa-check" />Submit </el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>
<script>

export default {
  data() {
    // const userInfoFormRef = ref();
    const validatePass = (rule, value, callback) => {
      const pwdRegex = new RegExp('(?=.*[0-9])(?=.*[a-zA-Z]).{8,30}')
      if (value === '') {
        callback(new Error('Please input new password'))
      } else if (value === this.userPasswordInfo.oldPassword) {
        callback(new Error('The original password matches the new password'))
      } else if (!pwdRegex.test(value)) {
        callback(new Error('Your password complexity is too low (the password must contain letters, numbers, and be no less than 8 in length)'))
      } else {
        // if (this.userPasswordInfo.newPassword2 !== '') {
        //   this.userPasswordFormRef.value.validateField('newPassword2');
        // }
        callback()
      }
    }
    const validatePass2 = (rule, value, callback) => {
      if (value === '') {
        callback(new Error('Please input new password again'))
      } else if (value !== this.userPasswordInfo.newPassword) {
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
        // this.personalForm.dept_info.dept_name = data.dept_info.dept_name || '';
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
      // if (!this.userInfoFormRef.value) return;
      // this.userInfoFormRef.value.validate((valid, fields) => {
      //   if (valid) {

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
      //   } else {
      //     ElMessage.error('表单验证失败,请检查~');
      //   }
      // });
    }
  }
}
</script>
<style scoped
       lang="scss">

      .personal-edit-title {
        position: relative;
        padding-left: 10px;
        color: var(--el-text-color-regular);
      }

      .personal-edit-title::after {
        content: '';
        width: 2px;
        height: 10px;
        position: absolute;
        left: 0;
        top: 50%;
        transform: translateY(-50%);
        background: var(--el-color-primary);
      }

      .personal-edit-safe-box {
        border-bottom: 1px solid var(--el-border-color-light, #ebeef5);
        padding: 15px 0;
      }

      .personal-edit-safe-item {
        width: 100%;
        display: flex;
        align-items: center;
        justify-content: space-between;
      }

      .personal-edit-safe-item-left {
        flex: 1;
        overflow: hidden;
      }

      .personal-edit-safe-item-left-label {
        color: var(--el-text-color-regular);
        margin-bottom: 5px;
      }

      .personal-edit-safe-item-left-value {
        color: var(--el-text-color-secondary);

        margin-right: 15px;
      }
    </style>

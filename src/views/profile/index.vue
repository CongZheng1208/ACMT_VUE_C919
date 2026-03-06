<template>
  <!-- <div class="app-container">
    <div v-if="user">
      <el-row :gutter="20">
        <el-col :span="24"
                :xs="24">
          <el-card>
            <el-tabs v-model="activeTab">
              <el-tab-pane label="Account"
                           name="account">
                <account :user="user" />
              </el-tab-pane>
            </el-tabs>
          </el-card>
        </el-col>
      </el-row>
    </div>
  </div> -->
  <div>
    <div class="page-root"
         v-if="user">
      <div class="global-card">
        <!-- 卡片头部：添加页面标题，提升层次感 -->
        <div class="global-card-header">
          <div class="card-header-left">
            <i class="el-icon-user card-icon"></i>
            <h2 class="card-title">Personal Information Edit</h2>
          </div>
          <div class="card-header-right"></div>
        </div>
        <!-- 表单内容区域 -->
        <div class="form-content">
          <el-row>
            <account :user="user" />
          </el-row>
        </div>
      </div>
    </div>
  </div>
</template>
<script>
import { mapGetters } from 'vuex'
import UserCard from './components/UserCard'
import Timeline from './components/Timeline'
import Account from './components/Account'

export default {
  name: 'Profile',
  components: { UserCard, Timeline, Account },
  data() {
    return {
      user: {},
      activeTab: 'account'
    }
  },
  computed: {
    ...mapGetters([
      'name',
      'avatar',
      'roles'
    ])
  },
  created() {
    this.getUser()
  },
  methods: {
    getUser() {
      this.user = {
        name: this.name,
        role: this.roles.join(' | '),
        email: 'admin@test.com',
        avatar: this.avatar
      }
    }
  }
}
</script>
<style lang="scss" scoped>
/* 页面容器 */
.config-page-container {
  padding: 2vh;

  box-sizing: border-box;
  min-height: 80vh;
  background-color: #fafafa;

}

/* 主卡片样式 */
.main-card {
  /* height: 85vh;

  overflow-y: auto; */
  margin: 1vh;
  border-radius: 12px !important;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05) !important;
  border: none !important;
}

/* 卡片头部 */
.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 4px 0;
  /* border-bottom: 1px solid #f0f0f0; */
  /* margin-bottom: 24px; */
}

.page-title {
  font-size: 18px;
  font-weight: 600;
  color: #333;
  margin: 0;
}

.header-actions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}

.action-btn {
  transition: all 0.3s ease;
}

.action-btn:hover {
  transform: scale(1.05);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

/* 表单内容区域 */
.form-content {
  height: 80vh;
  margin: 2vh 10vh;
  padding: 0 19px;
}

.save-btn {
  padding: 8px 24px !important;
  border-radius: 6px !important;
  font-size: 14px !important;
  transition: all 0.3s ease;
  /* 确保按钮不被裁剪 */
  transform: none !important;
  opacity: 1 !important;
  visibility: visible !important;
}

.save-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(24, 144, 255, 0.15);
}
</style>

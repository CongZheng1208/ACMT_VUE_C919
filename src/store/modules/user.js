import {
  login,
  logout,
  GetInfo,
  updateUserInfo,
  updatePassword,
} from "@/api/user";
import { getToken, setToken, removeToken } from "@/utils/auth";
import router, { resetRouter } from "@/router";
// import createPersistedState from "vuex-persistedstate";

const state = {
  token: getToken(),
  name: "",
  avatar: "",
  introduction: "",
  roles: [],
  username: "",
  email: "",
  mobile: "",
  gender: "",
  dept_info: {
    dept_id: 0,
    dept_name: "",
  },
  role_info: [
    {
      id: 0,
      name: "",
    },
  ],
  project_id: "",
};

const mutations = {
  SET_TOKEN: (state, token) => {
    state.token = token;
  },
  SET_INTRODUCTION: (state, introduction) => {
    state.introduction = introduction;
  },
  SET_NAME: (state, name) => {
    state.name = name;
  },
  SET_AVATAR: (state, avatar) => {
    state.avatar = avatar;
  },
  SET_ROLES: (state, roles) => {
    state.roles = roles;
  },
  SET_PROJECT: (state, project_id) => {
    state.project_id = project_id;
  },
};

const actions = {
  // user login
  login({ commit }, userInfo) {
    return new Promise((resolve, reject) => {
      login(userInfo)
        .then((response) => {
          commit("SET_TOKEN", response.data.access);
          setToken(response.data.access);
          resolve();
        })
        .catch((error) => {
          console.log("response", error);
          reject(error);
        });
    });
  },

  // get user info
  updateUserInfo({ state }, userInfo) {
    return new Promise((resolve, reject) => {
      updateUserInfo(userInfo)
        .then((response) => {
          console.log("response", response.data);
          resolve(response.data);
        })
        .catch((error) => {
          reject(error);
        });
    });
  },

  // get user info
  updatePassword({ state }, userPasswordInfo) {
    return new Promise((resolve, reject) => {
      console.log("userPasswordInfo", userPasswordInfo);
      updatePassword(userPasswordInfo)
        .then((response) => {
          console.log("response", response.data);
          resolve(response.data);
        })
        .catch((error) => {
          reject(error);
        });
    });
  },

  // get user info
  getInfo({ commit, state }) {
    return new Promise((resolve, reject) => {
      GetInfo(state.token)
        .then((response) => {
          console.log("response", response.data);

          if (!response.data) {
            reject("Verification failed, please Login again.");
          }

          // roles must be a non-empty array
          // if (!response.data.role_info || response.data.role_info.length <= 0) {
          //   reject("getInfo: roles must be a non-null array!");
          // }

          // commit("SET_ROLES", response.data.role_info);
          commit("SET_NAME", response.data.username);
          // commit("SET_AVATAR", response.data.avatar);
          // commit("SET_INTRODUCTION", response.data.introduction);
          resolve(response.data);
        })
        .catch((error) => {
          reject(error);
        });
    });
  },

  // user logout
  logout({ commit, state, dispatch }) {
    return new Promise((resolve, reject) => {
      logout(state.token)
        .then(() => {
          commit("SET_TOKEN", "");
          commit("SET_ROLES", []);
          removeToken();
          resetRouter();

          // reset visited views and cached views
          // to fixed https://github.com/PanJiaChen/vue-element-admin/issues/2485
          dispatch("tagsView/delAllViews", null, { root: true });

          resolve();
        })
        .catch((error) => {
          reject(error);
        });
    });
  },

  setProject({ commit }, project_id) {
    commit("SET_PROJECT", project_id); // 提交 mutation
  },

  // remove token
  resetToken({ commit }) {
    return new Promise((resolve) => {
      commit("SET_TOKEN", "");
      commit("SET_ROLES", []);
      removeToken();
      resolve();
    });
  },

  // dynamically modify permissions
  async changeRoles({ commit, dispatch }, role) {
    const token = role + "-token";

    commit("SET_TOKEN", token);
    setToken(token);

    const { roles } = await dispatch("getInfo");

    resetRouter();

    // generate accessible routes map based on roles
    const accessRoutes = await dispatch("permission/generateRoutes", roles, {
      root: true,
    });
    // dynamically add accessible routes
    router.addRoutes(accessRoutes);

    // reset visited views and cached views
    dispatch("tagsView/delAllViews", null, { root: true });
  },
};

export default {
  namespaced: true,
  state,
  mutations,
  actions,
  // plugins: [createPersistedState()],
};

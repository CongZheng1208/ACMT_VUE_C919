// Just a mock data

const constantRoutes = [
  {
    path: "/redirect",
    component: "layout/Layout",
    hidden: true,
    children: [
      {
        path: "/redirect/:path*",
        component: "views/redirect/index",
      },
    ],
  },
  {
    path: "/login",
    component: "views/login/index",
    hidden: true,
  },
];

const asyncRoutes = [
  {
    id: 1,
    parent: null,
    path: "/parametersbus",
    children: [
      {
        path: "index",
        name: "Bus Parameters",
        meta: {
          title: "Bus Parameters",
          icon: "list",
          noCache: false,
          affix: false,
        },
      },
    ],
  },
  {
    id: 2,
    parent: null,
    path: "/derivedparameters",
    children: [
      {
        path: "index",
        name: "Derived Parameters",
        meta: {
          title: "Derived Parameters",
          icon: "el-icon-edit",
          noCache: false,
          affix: false,
        },
      },
    ],
  },
  {
    id: 3,
    parent: null,
    path: "/acmf",
    children: [
      {
        id: 4,
        parent: 3,
        path: "home",
        name: "Home",
        hidden: false,
        meta: {
          title: "Home",
          icon: "",
          noCache: false,
          affix: false,
        },
      },
      {
        id: 5,
        parent: 3,
        path: "rule",
        name: "Rule",
        hidden: false,
        meta: {
          title: "Rule",
          icon: "",
          noCache: false,
          roles: ["admin", "editor"],
          affix: false,
        },
      },
      {
        id: 6,
        parent: 3,
        path: "task",
        name: "Task",
        hidden: false,
        meta: {
          title: "Task",
          icon: "",
          noCache: false,
          roles: ["admin", "public"],
          affix: false,
        },
      },
      {
        id: 7,
        parent: 3,
        path: "editrule",
        name: "EditRule",
        hidden: false,
        meta: {
          title: "EditRule",
          icon: "",
          noCache: true,
          roles: ["admin"],
          affix: false,
        },
      },
      {
        id: 8,
        parent: 3,
        path: "editTask",
        name: "EditTask",
        hidden: false,
        meta: {
          title: "EditTask",
          icon: "",
          roles: ["admin"],
          noCache: true,
          affix: false,
        },
      },
    ],
    meta: {
      title: "ACMF",
      icon: "el-icon-document",
      noCache: false,
      affix: false,
    },
  },
  {
    id: 9,
    parent: null,
    path: "/acars",
    children: [
      {
        id: 10,
        parent: 9,
        path: "acarsReport",
        name: "Acars Report",
        hidden: false,
        meta: {
          title: "Acars Report",
          icon: "",
          noCache: false,
          roles: ["admin"],
          affix: false,
        },
      },
      {
        id: 11,
        parent: 9,
        path: "acarsFormat",
        name: "Acars Format",
        hidden: false,
        meta: {
          title: "Acars Format",
          icon: "",
          roles: ["admin"],
          noCache: false,
          affix: false,
        },
      },
    ],
    meta: {
      title: "Acars",
      icon: "el-icon-reading",
      noCache: false,
      affix: false,
    },
  },
  {
    id: 12,
    parent: null,
    path: "/userManagement",
    children: [
      {
        id: 13,
        parent: 12,
        path: "roleManagement",
        name: "Role Management",
        hidden: false,
        meta: {
          title: "Role Management",
          icon: "",
          noCache: false,
          affix: false,
        },
      },
      {
        id: 14,
        parent: 12,
        path: "userManagement",
        name: "User Management",
        hidden: false,
        meta: {
          title: "User Management",
          icon: "",
          noCache: false,
          affix: false,
        },
      },
    ],
    meta: {
      title: "Management",
      icon: "el-icon-setting",
      noCache: false,
      affix: false,
    },
  },

  { path: "*", redirect: "/404", hidden: true },
];

module.exports = {
  constantRoutes,
  asyncRoutes,
};

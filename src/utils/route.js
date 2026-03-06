export function generateRoutesFromBackendData(data) {
  const routerConfig = []
  // 定义需要包含projectId的页面列表（根据你的业务需求调整）
  const needProjectIdPages = [
    'parametersBusNew',
    'derivedparameters',
    'acmfHome',
    'acmfRule',
    'acmfTask',
    'configuration',
    'acars',
    'acarsFormat'
  ]

  // 遍历后端传来的数据
  data.forEach((item) => {
    const route = {}

    // 标记是否需要projectId
    const needProjectId = needProjectIdPages.includes(item.component_name)

    // 如果parent为空，说明该项为单独展示项目
    if (!item.parent) {
      route.id = item.id
      route.parent = item.parent
      // 核心修改：如果需要projectId，路径前添加动态参数
      route.path = needProjectId ? `/:projectId/${item.web_path}` : item.web_path
      route.needProjectId = needProjectId // 添加标识
      route.children = [
        {
          path: 'index',
          componentTest: item.component_name,
          name: item.name,
          meta: {
            title: item.name,
            icon: item.icon,
            noCache: item.cache,
            affix: item.is_affix,
            needProjectId: needProjectId // 传递标识到子路由
          }
        }
      ]
    } else {
      // 如果parent不为空，则需要将该项插入到父节点的children属性中
      route.id = item.id
      route.parent = item.parent
      route.path = item.web_path
      route.componentTest = item.component_name
      route.name = item.name
      route.hidden = !item.visible
      route.needProjectId = needProjectId // 添加标识
      route.meta = {
        title: item.name,
        icon: item.icon,
        noCache: item.cache,
        affix: item.is_affix,
        needProjectId: needProjectId // 传递标识到meta
      }
    }
    routerConfig.push(route)
  })
  return routerConfig
}

export function insertChildrenToParent(routerConfig) {
  const tree = {} // 使用一个对象来保存每个节点，方便后续查找

  // 第一次遍历，将每个节点添加到tree对象中
  for (let i = 0; i < routerConfig.length; i++) {
    const node = routerConfig[i]
    tree[node.id] = node
  }

  // 第二次遍历，将每个子节点插入到父节点的children属性中
  for (const id in tree) {
    const node = tree[id]
    if (node.parent && tree[node.parent]) {
      if (!tree[node.parent].children) {
        tree[node.parent].children = []
      }
      // 如果父节点需要projectId，子节点不需要重复添加
      if (tree[node.parent].needProjectId) {
        node.needProjectId = false
      }
      tree[node.parent].children.push(node)
    }
  }

  // 找到根节点（即parent为null的节点）
  const routesTree = []
  for (const id in tree) {
    const node = tree[id]
    if (!node.parent) {
      if (node.children && node.children.length > 1) {
        node.meta = node.children[0].meta
        node.children.shift() // 移除第一个节点
      }
      routesTree.push(node)
    }
  }

  return routesTree
}

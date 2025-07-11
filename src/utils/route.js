export function generateRoutesFromBackendData(data) {
  const routerConfig = []

  // 遍历后端传来的数据
  data.forEach((item) => {
    const route = {}

    // 如果parent为空，说明该项为单独展示项目
    if (!item.parent) {
      route.id = item.id
      route.parent = item.parent
      route.path = item.web_path
      route.children = [
        {
          path: 'index',
          componentTest: item.component_name,
          name: item.name,
          meta: {
            title: item.name,
            icon: item.icon,
            noCache: item.cache,
            affix: item.is_affix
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
      route.meta = {  
        title: item.name,
        icon: item.icon,
        noCache: item.cache,
        affix: item.is_affix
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
      tree[node.parent].children.push(node)
    }
  }

  // 找到根节点（即parent为null的节点）
  const routesTree = []
  for (const id in tree) {
    const node = tree[id]
    if (!node.parent) {
      if (node.children.length > 1) {
        node.meta = node.children[0].meta
        node.children.shift() // 移除第一个节点
      }
      routesTree.push(node)
    }
  }

  return routesTree
}

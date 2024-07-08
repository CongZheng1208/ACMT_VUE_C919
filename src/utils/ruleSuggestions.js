// @intro: 对rule页面condition逻辑语句进行分析建议
// @author: flylongwang

import store from '../store/index.js'

// @intro: 对rule中editbox做逻辑判断
export function conditionBracketSuggest(value) {
  let checkString = value.replace(/\s/g, '')
  checkString = '(' + checkString + ')'
  // 首先匹配括号
  console.log('conditionBracketCheck', checkBracket(checkString))

  if (!checkBracket(checkString)) {
    return completeParentheses(checkString)
  } else {
    // checkString = getElementByBracket(checkString)
    // checkString = groupByDepth(checkString)

    // let parameterUncheck = checkString[0]
    // let parameterList = store.state.parameters.contentInfo.map(item => {
    //   return item["value"]
    // })
    // parameterUncheck = parameterUncheck.sort()
    // parameterList = parameterList.sort()
    // let isIncluded = parameterList.includes(...parameterUncheck)
    // if (!isIncluded)
    //   return false
    // else
    return true
  }
}
function completeParentheses(str) {
  const stack = []

  for (let i = 0; i < str.length; i++) {
    if (str[i] === '(') {
      stack.push(i)
    } else if (str[i] === ')') {
      if (stack.length === 0) {
        str = str.slice(0, i) + '(' + str.slice(i) // 在当前位置插入缺失的左括号
        i++ // 跳过插入的左括号
      } else {
        stack.pop() // 存在匹配的左括号，将其出栈
      }
    }
  }

  while (stack.length > 0) {
    str = str + ')' // 在字符串末尾加入缺失的右括号
    stack.pop()
    //   let index =
    //   str = str.slice(0, index) + ')' + str.slice(index); // 在字符串末尾加入缺失的右括号
  }

  return str
}

// intro:验证字符串中括号是否成对
function checkBracket(value) {
  const tmpStr = value
  // 分割每一个字符
  const strArr = tmpStr.split('')
  const left = []
  for (let i = 0; i < strArr.length; i++) {
    if (strArr[i] == '(' || strArr[i] == '[' || strArr[i] == '{') { left.push(strArr[i]) } else {
      if (strArr[i] == ')' && left.pop() != '(') {
        return false
      }
      if (strArr[i] == ']' && left.pop() != '[') {
        return false
      }
      if (strArr[i] == '}' && left.pop() != '{') {
        return false
      }
    }
  }
  if (left.length != 0) { return false } else {
    return true
  }
}

// intro:依据字符串中的括号来获取字符串
function getElementByBracket(str) {
  const nestedStrings = []
  const stack = []
  for (let i = 0; i < str.length; i++) {
    if (str[i] === '(') {
      stack.push(i)
    } else if (str[i] === ')') {
      if (stack.length === 0) continue

      const start = stack.pop()
      const nestedString = str.slice(start + 1, i)
      nestedStrings.push(nestedString)
    }
  }
  return nestedStrings
}

// intro:按照字符串中括号的层次来对字符串进行分组
function groupByDepth(strings) {
  const resultMap = {}
  for (const str of strings) {
    let depth = 0
    let stack = 0
    for (const char of str) {
      if (char === '(') {
        stack++
        if (stack > depth) {
          depth = stack
        }
      } else if (char === ')') {
        stack--
      }
    }
    if (!resultMap[depth]) {
      resultMap[depth] = []
    }
    resultMap[depth].push(str)
  }
  const result = []
  for (let i = 0; i <= Math.max(...Object.keys(resultMap)); i++) {
    result.push(resultMap[i] || [])
  }
  return result
}

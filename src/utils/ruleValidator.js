//@intro: 对rule页面condition逻辑语句进行判断
//@author: flylongwang

import store from '../store/index.js';

//@intro: 对rule中editbox做逻辑判断
export function conditionGrammarCheck(value){
  let checkString = value.replace(/\s/g, '')
  checkString = "(" + checkString + ")"
  //首先匹配括号
  if(!checkBracket(checkString))
    return "bracket don't match"
  else{
    checkString = getElementByBracket(checkString)
    checkString = groupByDepth(checkString)

    let parameterUncheck = checkString[0]
    let parameterList = store.state.contentInfo.map(item => {
      return item["value"]
    })
    parameterUncheck = parameterUncheck.sort()
    parameterList = parameterList.sort()
    let isIncluded = parameterList.includes(...parameterUncheck)
    if(!isIncluded)
      return "parameter don't match"
    else
      return true
  }
}

//intro:验证字符串中括号是否成对
function checkBracket(value){
  let tmpStr = value
  // 分割每一个字符
  let strArr = tmpStr.split('')
  let left = []
  for(let i=0; i<strArr.length; i++){
    if(strArr[i] == '(' || strArr[i] == '[' || strArr[i] == '{')
      left.push(strArr[i])
    else{
      if(strArr[i] == ')' && left.pop() != '('){
       return false
      }
      if(strArr[i] == ']' && left.pop() != '['){
       return false
      }
      if(strArr[i] == '}' && left.pop() != '{'){
       return false
      }
    }
  }
  if(left.length!=0)
    return false
  else
  {
    return true
  }
}

//intro:依据字符串中的括号来获取字符串
function getElementByBracket(str){
  let nestedStrings = [];
  let stack = [];
  for (let i = 0; i < str.length; i++) {
    if (str[i] === "(") {
      stack.push(i);
    } else if (str[i] === ")") {
      if (stack.length === 0) continue;

      let start = stack.pop();
      let nestedString = str.slice(start + 1, i);
      nestedStrings.push(nestedString);
    }
  }
  return nestedStrings;
}

//intro:按照字符串中括号的层次来对字符串进行分组
function groupByDepth(strings) {
  const resultMap = {};
  for (const str of strings) {
    let depth = 0;
    let stack = 0;
    for (const char of str) {
      if (char === '(') {
        stack++;
        if (stack > depth) {
          depth = stack;
        }
      } else if (char === ')') {
        stack--;
      }
    }
    if (!resultMap[depth]) {
      resultMap[depth] = [];
    }
    resultMap[depth].push(str);
  }
  const result = [];
  for (let i = 0; i <= Math.max(...Object.keys(resultMap)); i++) {
    result.push(resultMap[i] || []);
  }
  return result;
}

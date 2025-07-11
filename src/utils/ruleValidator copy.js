// @intro: 对rule页面condition逻辑语句进行判断
// @author: flylongwang

import store from "../store/index.js";

/**
 * @description:实现对condition逻辑表达式的校验分析
 * @author:flylongwang
 */
export const conditionParametersCheck = (value) => {
  // all operator
  const operator_array = [">=", "<=", "<", ">", "!=", "==", "AND", "XOR", "OR"];
  // delete all blankspace and bracket
  let checkString = value.replace(/\s/g, "");
  checkString = checkString.replaceAll("(", "");
  checkString = checkString.replaceAll(")", "");
  // traverse the string to replace all operators
  for (const operator of operator_array) {
    if (checkString.indexOf(operator) !== -1) {
      checkString = checkString.replaceAll(operator, "-");
    }
  }
  // split the string by '-'
  const parts = checkString.split("-");
  // tell whether the check is pass or not
  let finalJudge = true;
  // if only one element
  if (parts.length === 1 && value) {
    return false;
  } else {
    for (const part of parts) {
      if (!isParameters(part) && !isNumbers(part)) {
        finalJudge = false;
      }
    }
  }
  if (value) {
    for (const part of parts) {
      if (part === "") {
        return false;
      }
    }
    return finalJudge;
  } else {
    return true;
  }
};

/**
 * @description:实现对memory逻辑表达式的校验分析
 * @author:flylongwang
 */
export const memoryParametersCheck = (value) => {
  // all operator
  const operator_array = [">=", "<=", "<", ">", "!=", "==", "AND", "XOR", "OR"];
  // delete all blankspace and bracket
  let checkString = value.replace(/\s/g, "");
  checkString = checkString.replaceAll("(", "");
  checkString = checkString.replaceAll(")", "");
  // traverse the string to replace all operators
  for (const operator of operator_array) {
    if (checkString.indexOf(operator) !== -1) {
      checkString = checkString.replaceAll(operator, "-");
    }
  }
  // split the string by '-'
  const parts = checkString.split("-");
  // tell whether the check is pass or not
  let finalJudge = true;
  // if only one element
  if (parts.length === 1) {
    if (isParameters(parts[0]) || isNumbers(parts[0])) {
      finalJudge = true;
    } else {
      finalJudge = false;
    }
  } else {
    for (const part of parts) {
      if (!isParameters(part) && !isNumbers(part)) {
        finalJudge = false;
      }
    }
  }
  if (value) {
    for (const part of parts) {
      if (part === "") {
        return false;
      }
    }
    return finalJudge;
  } else {
    return true;
  }
};

/**
 * @description:judge a string whether it is a parameter or not
 * @author:flylongwang
 */
function isParameters(value) {
  const additionalPar = ["MEM", "Timer1", "Timer2", "True", "False"];
  const formedParameter = store.state.parameters.reformedParameter;
  for (const parameter of formedParameter) {
    const tmpstr = parameter["function"] + parameter["parameter"];
    if (value.replaceAll(" ", "") === tmpstr.replaceAll(" ", "")) {
      return true;
    }
  }

  for (const addPar of additionalPar) {
    if (value.indexOf(addPar) !== -1) {
      return true;
    }
  }
  return false;
}

/**
 * @description:judge a string whether it is a number or not
 * @author:flylongwang
 */
function isNumbers(value) {
  const number = Number(value);
  if (isNaN(number)) {
    return false;
  } else {
    return true;
  }
}

// @intro: 对rule中editbox做参数合法性判断
export const conditionParametersCheck1 = (value) => {
  const operator_array = [">=", "<=", "<", ">", "!=", "==", "AND", "XOR", "OR"];

  let isSingle = true;
  // @intro: 运算符数组
  const formedParameter = store.state.parameters.reformedParameter;
  let checkString = value.replace(/\s/g, "");
  checkString = "(" + checkString + ")";
  let checkString1 = value.replace(/\s/g, "");
  checkString1 = "(" + checkString1 + ")";
  for (const parameter of formedParameter) {
    const tmpstr = parameter["function"] + "(" + parameter["parameter"] + ")";
    if (checkString.indexOf(tmpstr) !== -1) {
      checkString = checkString.replaceAll(tmpstr, "");
    }
    if (checkString1.indexOf(tmpstr) !== -1) {
      checkString1 = checkString1.replaceAll(tmpstr, "1");
    }
  }
  for (const operator of operator_array) {
    if (checkString.indexOf(operator) !== -1) {
      checkString = checkString.replaceAll(operator, "");
      isSingle = false;
    }
    checkString1 = checkString1.replaceAll(operator, "+");
  }
  checkString = checkString.replaceAll("MEM", "");
  checkString = checkString.replaceAll("Timer1", "");
  checkString = checkString.replaceAll("Timer2", "");
  checkString = checkString.replaceAll("(", "");
  checkString = checkString.replaceAll(")", "");
  checkString1 = checkString1.replaceAll("MEM", "1");
  checkString1 = checkString1.replaceAll("Timer1", "1");
  checkString1 = checkString1.replaceAll("Timer2", "1");
  checkString1 = checkString1.replaceAll("(", "");
  checkString1 = checkString1.replaceAll(")", "");
  const parts = checkString1.split("+");
  let isValid = true;
  for (let i = 0; i < parts.length; i++) {
    const part = parts[i].trim();
    // 判断是否为整数或浮点数
    // 尝试将字符串转换为数字
    const number = Number(part);
    // 检查转换后的值是否为有效的数字
    if (isNaN(number)) {
      isValid = false;
      break;
    }
  }
  if (value) {
    if (isValid && !isSingle) {
      return true;
    } else {
      return false;
    }
  } else {
    return true;
  }
};

// @intro: 对rule中editbox做参数合法性判断
export const memoryParametersCheck1 = (value) => {
  const operator_array = [">=", "<=", "<", ">", "!=", "==", "AND", "XOR", "OR"];
  // @intro: 运算符数组
  const formedParameter = store.state.parameters.reformedParameter;
  let checkString = value.replace(/\s/g, "");
  checkString = "(" + checkString + ")";
  let checkString1 = value.replace(/\s/g, "");
  checkString1 = "(" + checkString1 + ")";
  for (const parameter of formedParameter) {
    const tmpstr = parameter["function"] + "(" + parameter["parameter"] + ")";
    if (checkString.indexOf(tmpstr) !== -1) {
      checkString = checkString.replaceAll(tmpstr, "");
    }
    if (checkString1.indexOf(tmpstr) !== -1) {
      checkString1 = checkString1.replaceAll(tmpstr, "1");
    }
  }
  for (const operator of operator_array) {
    if (checkString.indexOf(operator) !== -1) {
      checkString = checkString.replaceAll(operator, "");
    }
    checkString1 = checkString1.replaceAll(operator, "+");
  }
  checkString = checkString.replaceAll("MEM", "");
  checkString = checkString.replaceAll("Timer1", "");
  checkString = checkString.replaceAll("Timer2", "");
  checkString = checkString.replaceAll("(", "");
  checkString = checkString.replaceAll(")", "");

  checkString1 = checkString1.replaceAll("MEM", "1");
  checkString1 = checkString1.replaceAll("Timer1", "1");
  checkString1 = checkString1.replaceAll("Timer2", "1");
  checkString1 = checkString1.replaceAll("(", "");
  checkString1 = checkString1.replaceAll(")", "");
  const parts = checkString1.split("+");
  let isValid = true;
  for (let i = 0; i < parts.length; i++) {
    const part = parts[i].trim();
    // 判断是否为整数或浮点数
    // 尝试将字符串转换为数字
    const number = Number(part);
    // 检查转换后的值是否为有效的数字
    if (isNaN(number)) {
      isValid = false;
      break;
    }
  }
  if (value) {
    if (isValid) {
      return true;
    } else {
      return false;
    }
  } else {
    return true;
  }
};

/** *
 * @description:判断字符串中是否存在两个操作符相邻的情况
 * @param value：前端输入的字符串
 * @returns:是否相邻的判断标识符
 */
export const nearOperatorString = (value) => {
  // 操作符字符串
  const operator_array = [">=", "<=", "<", ">", "!=", "==", "AND", "XOR", "OR"];
  // 字符串预处理，只留下操作符
  const formedParameter = store.state.parameters.reformedParameter;
  let checkString = value.replace(/\s/g, "");
  checkString = "(" + checkString + ")";
  for (const parameter of formedParameter) {
    const tmpstr = parameter["function"] + "(" + parameter["parameter"] + ")";
    if (checkString.indexOf(tmpstr) !== -1) {
      checkString = checkString.replaceAll(tmpstr, "-");
    }
  }
  checkString = checkString.replaceAll("MEM", "-");
  checkString = checkString.replaceAll("Timer1", "-");
  checkString = checkString.replaceAll("Timer2", "-");
  // 拼接后实现所有的比较逻辑
  const allNearArray = [];
  let nearJudge = true;
  for (let i = 0; i < operator_array.length - 1; i++) {
    for (let j = 0; j < operator_array.length - 1; j++) {
      allNearArray.push(operator_array[i] + operator_array[j]);
    }
  }
  for (const each of allNearArray) {
    if (checkString.indexOf(each) !== -1) {
      nearJudge = false;
    }
  }
  return nearJudge;
};

/** *
 * @description:判断字符串中是否存在两个参数相邻的情况
 * @param value：前端输入的字符串
 * @returns:是否相邻的判断标识符
 */
export const nearParameterString = (value) => {
  const formedParameter = store.state.parameters.reformedParameter;
  let checkString = value.replace(/\s/g, "");
  checkString = "(" + checkString + ")";
  // 拼接后实现所有的比较逻辑
  let nearJudge = true;
  for (const parameter of formedParameter) {
    const tmpstr = parameter["function"] + "(" + parameter["parameter"] + ")";
    if (checkString.indexOf(tmpstr) !== -1) {
      checkString = checkString.replaceAll(tmpstr, "-");
    }
  }
  checkString = checkString.replaceAll("MEM", "-");
  checkString = checkString.replaceAll("Timer1", "-");
  checkString = checkString.replaceAll("Timer2", "-");
  if (checkString.indexOf("--") !== -1) {
    nearJudge = false;
  }
  return nearJudge;
};

// @intro: 对rule中editbox做括号逻辑判断
export const conditionBracketCheck = (value) => {
  let checkString = value.replace(/\s/g, "");

  checkString = "(" + checkString + ")";
  // 首先匹配括号
  if (!checkBracket(checkString)) {
    return false;
  } else {
    checkString = getElementByBracket(checkString);
    checkString = groupByDepth(checkString);

    let parameterUncheck = checkString[0];
    let parameterList = store.state.parameters.contentInfo.map((item) => {
      return item["value"];
    });
    parameterUncheck = parameterUncheck.sort();
    parameterList = parameterList.sort();
    let isIncluded = parameterList.includes(...parameterUncheck);
    if (!isIncluded) return false;
    else return true;
  }
};

// intro:验证字符串中括号是否成对
function checkBracket(value) {
  const tmpStr = value;
  // 分割每一个字符
  const strArr = tmpStr.split("");
  const left = [];
  for (let i = 0; i < strArr.length; i++) {
    if (strArr[i] === "(") {
      left.push(strArr[i]);
    } else {
      if (strArr[i] === ")" && left.pop() !== "(") {
        return false;
      }
    }
  }
  if (left.length !== 0) {
    return false;
  } else {
    return true;
  }
}

// intro:依据字符串中的括号来获取字符串
function getElementByBracket(str) {
  const nestedStrings = [];
  const stack = [];
  for (let i = 0; i < str.length; i++) {
    if (str[i] === "(") {
      stack.push(i);
    } else if (str[i] === ")") {
      if (stack.length === 0) continue;

      const start = stack.pop();
      const nestedString = str.slice(start + 1, i);
      nestedStrings.push(nestedString);
    }
  }
  return nestedStrings;
}

// intro:按照字符串中括号的层次来对字符串进行分组
function groupByDepth(strings) {
  const resultMap = {};
  for (const str of strings) {
    let depth = 0;
    let stack = 0;
    for (const char of str) {
      if (char === "(") {
        stack++;
        if (stack > depth) {
          depth = stack;
        }
      } else if (char === ")") {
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

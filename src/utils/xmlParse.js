// @intro: 实现对字符串嵌套结构的解析
// @author:flylongwang
// @data: 2023-08-22

import { array } from "jszip/lib/support.js";
import store from "../store/index.js";
import qs from "qs";

// @intro: 实现对参数的重构
export function reformParameter() {
  // @intro: 参数函数数组
  const event_function_array = [
    "event_current_state",
    "event_current_state_time",
    "event_previous_state",
    "event_previous_state_time",
  ];

  // @intro: 事件函数数组
  const parameter_function_array = [
    "param_value_scaled",
    "param_is_valid",
    "param_is_updated",
    "param_is_acquired",
    "param_is_derived",
    "param_value_unscaled",
    "param_validity_unmasked",
    "param_raw",
  ];

  const formedParameterArray = [];
  const parameterList = [];
  const ruleNameList = [];

  for (const item of store.state.parameters.contentInfo) {
    const tmpObj = {
      value: item["value"],
      guid: item["guid"],
    };
    parameterList.push(tmpObj);
  }

  // @warning: 注意引用的问题
  for (const funName of parameter_function_array) {
    for (const parameter of parameterList) {
      const formedParameter = {};
      formedParameter["function"] = funName;
      formedParameter["parameter"] = parameter["value"];
      formedParameter["guid"] = parameter["guid"];
      formedParameterArray.push(formedParameter);
    }
  }

  // 加上rule生成的参数
  for (const item of store.state.rules.totalRule) {
    const tmpObj = {
      value: item["name"],
    };
    ruleNameList.push(tmpObj);
  }

  for (const funName of event_function_array) {
    for (const ruleName of ruleNameList) {
      const formedParameter = {};
      formedParameter["function"] = funName;
      formedParameter["parameter"] = ruleName["value"];
      formedParameter["guid"] = "";
      formedParameterArray.push(formedParameter);
    }
  }

  const formedParameter = {};
  formedParameter["function"] = "";
  formedParameter["parameter"] = "MEM";
  formedParameter["guid"] = "";

  formedParameterArray.push(formedParameter);

  store.commit("parameters/reformedParameter", formedParameterArray);
  return formedParameterArray;
}

// @intro: 所有解析模块集成
export function strParseXml(value) {
  const xmlObject = objGenerator(value);
  return xmlObject;
}

// @intro: 对逻辑表达式进行解析
export function parseContentInfo(value) {
  // @intro: 运算符数组
  const operator_array = ["<", "<=", ">", ">=", "!=", "==", "AND", "OR", "XOR"];
  const formedParameter = store.state.parameters.reformedParameter;
  let checkString = value.replace(/\s/g, "");
  checkString = "(" + checkString + ")";
  for (const parameter of formedParameter) {
    let tmpstr = parameter["function"] + "(" + parameter["parameter"] + ")";
    tmpstr = tmpstr.replace(/\s/g, "");
    if (checkString.indexOf(tmpstr) != -1) {
      let replaceString = parameter["function"] + "-" + parameter["parameter"];
      replaceString = replaceString.replace(/\s/g, "");
      checkString = checkString.replaceAll(tmpstr, replaceString);
    }
  }

  for (const operator of operator_array) {
    checkString = addSpace(checkString, operator);
  }
  checkString = checkString.slice(1, -1);
  checkString = "(" + autoAddBrackets(checkString) + ")";
  const result = parse(checkString);
  return result;
}

/***
 * @description:实现通过自动增加括号提高部分操作符的优先级
 * @author:flylongwang
 */
export function autoAddBrackets(value) {
  // 以空格号为标志分解为可用的数组
  let parsedArray = value.split(" ");
  // 需要提高优先级的操作符数组
  const firstClassOperators = ["<", "<=", ">", ">=", "!=", "=="];
  // 遍历所有元素完成括号添加
  for (let i = 0; i < parsedArray.length; i++) {
    // 当该元素属于操作符数组时进行左右追溯
    if (firstClassOperators.includes(parsedArray[i])) {
      //定义左右索引
      let leftIndex = i - 1;
      let rightIndex = i + 1;
      //向左补全括号
      if (parsedArray[leftIndex][parsedArray[leftIndex].length - 1] == ")") {
        // 设置参数计数器统计当前参数情况
        let countBracket = 0;
        for (let j = leftIndex; j >= 0; j--) {
          // 对操作符前面的字符串进行括号匹配操作
          // 当满足时为参数前加上"("
          for (let k = parsedArray[j].length - 1; k >= 0; k--) {
            if (parsedArray[j][k] == ")") countBracket++;
            if (parsedArray[j][k] == "(") countBracket--;
            if (countBracket == 0) {
              parsedArray[j] = "(".concat(parsedArray[j]);
              break;
            }
          }
        }
      }
      // 当只有参数时直接加上"("
      else parsedArray[leftIndex] = "(".concat(parsedArray[leftIndex]);
      //向右补全括号
      if (parsedArray[rightIndex][0] == "(") {
        // 设置参数计数器统计当前参数情况
        let countBracket = 0;
        for (let j = rightIndex; j < parsedArray.length; j++) {
          // 对操作符前面的字符串进行括号匹配操作
          // 当满足时为参数前加上")"
          for (let k = 0; k < parsedArray[j].length; k++) {
            if (parsedArray[j][k] == "(") countBracket++;
            if (parsedArray[j][k] == ")") countBracket--;
            if (countBracket == 0) {
              parsedArray[j] = parsedArray[j].concat(")");
              break;
            }
          }
        }
        // 当只有参数时直接加上")"
      } else parsedArray[rightIndex] = parsedArray[rightIndex].concat(")");
    }
  }
  let outPutString = parsedArray.join(" ");
  return outPutString;
}

// @intro: 特定字符串前后加空格
function addSpace(str, specificStr) {
  const regex = new RegExp(`(${specificStr})`, "g");
  return str.replace(regex, " $1 ");
}

// @intro: 利用递归进行解析
function parse(expression) {
  let index = 0;
  const components = [];

  function eatWhitespace() {
    while (index < expression.length && /\s/.test(expression[index])) {
      index++;
    }
  }

  function parseExpression() {
    let left = parseTerm();
    while (true) {
      eatWhitespace();
      const op = parseOperator();
      if (op) {
        const right = parseTerm();
        components.push({
          FirstExpression: left,
          Operator: op,
          SecondExpression: right,
        });
        left = `${left} ${op} ${right}`;
      } else {
        break;
      }
    }
  }

  function parseTerm() {
    eatWhitespace();
    if (expression[index] === "(") {
      index++;
      const oldIndex = index;
      parseExpression();
      eatWhitespace();
      if (expression[index] === ")") {
        index++;
        return expression.slice(oldIndex - 1, index);
      }
    }

    const start = index;
    while (
      index < expression.length &&
      !/\s/.test(expression[index]) &&
      expression[index] !== ")" &&
      !parseOperator()
    ) {
      index++;
    }

    return expression.slice(start, index);
  }

  function parseOperator() {
    eatWhitespace();
    if (expression.startsWith("AND", index)) {
      index += 3;
      return "AND";
    } else if (expression.startsWith("OR", index)) {
      index += 2;
      return "OR";
    } else if (expression.startsWith("==", index)) {
      index += 2;
      return "==";
    } else if (expression.startsWith("!=", index)) {
      index += 2;
      return "!=";
    } else if (expression.startsWith(">=", index)) {
      index += 2;
      return ">=";
    } else if (expression.startsWith("<=", index)) {
      index += 2;
      return "<=";
    } else if (expression.startsWith("<", index)) {
      index += 1;
      return "<";
    } else if (expression.startsWith(">", index)) {
      index += 1;
      return ">";
    }
    return null;
  }

  parseExpression();
  return components;
}

// @intro: 实现递归生成嵌套对象
function objGenerator(arr) {
  let result = null;
  for (let i = 0; i < arr.length; i++) {
    const expr =
      arr[i].FirstExpression +
      " " +
      arr[i].Operator +
      " " +
      arr[i].SecondExpression;
    result = {
      FirstExpression: findMatchForExpression(arr[i].FirstExpression, i, arr),
      Operator: arr[i].Operator,
      SecondExpression: findMatchForExpression(arr[i].SecondExpression, i, arr),
    };
  }
  return result;
}

// @intro: 递归数组组件
function findMatchForExpression(expr, index, arr) {
  for (let i = 0; i < index; i++) {
    const item = arr[i];
    let fullExpr =
      item.FirstExpression + " " + item.Operator + " " + item.SecondExpression;

    if (fullExpr.replace(/[\(\)]/g, "") === expr.replace(/[\(\)]/g, "")) {
      return {
        FirstExpression: findMatchForExpression(item.FirstExpression, i, arr),
        Operator: item.Operator,
        SecondExpression: findMatchForExpression(item.SecondExpression, i, arr),
      };
    }
  }
  return expr.replace(/[\(\)]/g, ""); // 清除括号
}

// @intro: 实现对字符串嵌套结构的解析
// @author:flylongwang
// @data: 2023-08-22

import store from '../store/index.js';
import qs from 'qs'

//@intro: 实现对参数的重构
export function reformParameter(){

  //@intro: 参数函数数组
 const event_function_array = [
   "event_current_state",
   "event_current_state_time",
   "event_previous_state",
   "event_previous_state_time",
 ]

  //@intro: 事件函数数组
  const parameter_function_array = [
    "param_value_scaled",
    "param_is_valid",
    "param_is_updated",
    "param_is_acquired",
    "param_is_derived",
    "param_value_unscaled",
    "param_validity_unmasked",
    "param_raw"
  ]

  let formedParameterArray = []
  let parameterList = []
  let ruleNameList = []
  console.log("parameterList",store.state.parameters.contentInfo)

  for(let item of store.state.parameters.contentInfo){
    let tmpObj = {
      value: item["value"],
      guid: item["guid"]
    }
    parameterList.push(tmpObj)
  }

  //@warning: 注意引用的问题
  for(let funName of parameter_function_array){
    for(let parameter of parameterList){
      let formedParameter = {}
      formedParameter["function"] = funName
      formedParameter["parameter"] = parameter["value"]
      formedParameter["guid"] = parameter["guid"]
      formedParameterArray.push(formedParameter)
    }
  }

  //加上rule生成的参数
  for(let item of store.state.rules.totalRule){
    let tmpObj = {
      value: item["name"]
    }
    ruleNameList.push(tmpObj)
  }

  for(let funName of event_function_array){
    for(let ruleName of ruleNameList){
      let formedParameter = {}
      formedParameter["function"] = funName
      formedParameter["parameter"] = ruleName["value"]
      formedParameter["guid"] =  ""
      formedParameterArray.push(formedParameter)
    }
  }

  console.log("formedParameterArray", formedParameterArray)
  return formedParameterArray
}


//@intro: 所有解析模块集成
export function strParseXml (value) {
  let xmlObject = objGenerator(value)
  return xmlObject
}


//@intro: 对逻辑表达式进行解析
export function parseContentInfo(value){
  console.log("result", value)
  //@intro: 运算符数组
  const operator_array = ["<", "<=", ">", ">=", "!=", "==", "AND", "OR", "XOR"]
  let formedParameter = store.state.parameters.reformedParameter
  let checkString = value.replace(/\s/g, '')
  checkString = "(" + checkString + ")"
  for(let parameter of formedParameter){
    let tmpstr = parameter["function"] + "(" + parameter["parameter"] + ")"
    if(checkString.indexOf(tmpstr) != -1){
      let replaceString = parameter["function"] + "-" + parameter["parameter"]
      checkString = checkString.replaceAll(tmpstr, replaceString)
    }
  }
  for(let operator of operator_array){
    checkString = addSpace(checkString, operator)
  }

  console.log("checkString", checkString)
  let result = parse(checkString)
  return result
}

//@intro: 特定字符串前后加空格
function addSpace(str, specificStr) {
  const regex = new RegExp(`(${specificStr})`, 'g');
  return str.replace(regex, ' $1 ');
}

//@intro: 利用递归进行解析
function parse(expression) {
  let index = 0;
  let components = [];

  function eatWhitespace() {
      while (index < expression.length && /\s/.test(expression[index])) {
          index++;
      }
  }

  function parseExpression() {
      let left = parseTerm();
      while (true) {
          eatWhitespace();
          let op = parseOperator();
          if (op) {
              let right = parseTerm();
              components.push({
                FirstExpression: left,
                Operator: op,
                SecondExpression: right
                });
              left = `${left} ${op} ${right}`;
          } else {
              break;
          }
      }
  }

  function parseTerm() {
      eatWhitespace();
      if (expression[index] === '(') {
          index++;
          let oldIndex = index;
          parseExpression();
          eatWhitespace();
          if (expression[index] === ')') {
              index++;
              return expression.slice(oldIndex-1, index);
          }
      }

      let start = index;
      while (index < expression.length && !/\s/.test(expression[index]) && expression[index] !== ')' && !parseOperator()) {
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
    }
      return null;
  }

  parseExpression();
  console.log("components", components)
  return components;
}

//@intro: 实现递归生成嵌套对象
function objGenerator(arr){
  let result = null;
  for (let i = 0; i < arr.length; i++) {
      const expr = arr[i].FirstExpression + " " + arr[i].Operator + " " + arr[i].SecondExpression;
      result = {
          FirstExpression: findMatchForExpression(arr[i].FirstExpression, i, arr),
          Operator: arr[i].Operator,
          SecondExpression: findMatchForExpression(arr[i].SecondExpression, i, arr)
      };
  }
  return result
}



//@intro: 递归数组组件
function findMatchForExpression(expr, index, arr) {
    for (let i = 0; i < index; i++) {
        let item = arr[i];
        let fullExpr = item.FirstExpression + " " + item.Operator + " " + item.SecondExpression;
        let fullExpr1 ="(" + item.FirstExpression + " " + item.Operator + " " + item.SecondExpression + ")";
        if (fullExpr === expr || fullExpr1 === expr) {
            return {
                FirstExpression: findMatchForExpression(item.FirstExpression, i, arr),
                Operator: item.Operator,
                SecondExpression: findMatchForExpression(item.SecondExpression, i, arr)
            };
        }
    }
    return expr.replace(/[\(\)]/g, ''); // 清除括号
}

export function checkBracket(value) {
  if (!value) return null; // 如果值为空，返回null表示不需要验证

  const tmpStr = value;
  const strArr = tmpStr.split("");
  const left = [];

  for (let i = 0; i < strArr.length; i++) {
    if (strArr[i] == "(" || strArr[i] == "[" || strArr[i] == "{") {
      left.push(strArr[i]);
    } else {
      if (strArr[i] == ")" && left.pop() != "(") {
        return "Bracket mismatch: ) does not match (";
      }
      if (strArr[i] == "]" && left.pop() != "[") {
        return "Bracket mismatch: ] does not match [";
      }
      if (strArr[i] == "}" && left.pop() != "{") {
        return "Bracket mismatch: } does not match {";
      }
    }
  }

  if (left.length != 0) {
    return "Unclosed bracket: " + left.join(", ");
  }

  return null; // 验证通过返回null
}

export function checkCompute(value) {
  if (!value) return null; // 如果值为空，返回null表示不需要验证

  let tmpStr = value;
  const string = tmpStr.replace(/\s/g, "");

  // 错误情况，运算符连续
  if (/[\+\-\*\/]{2,}/.test(string)) {
    return "Consecutive operators are not allowed";
  }

  // 空括号
  if (/\(\)/.test(string)) {
    return "Empty brackets are not allowed";
  }

  // 错误情况，括号不配对
  var stack = [];
  for (var i = 0, item; i < string.length; i++) {
    item = string.charAt(i);
    if ("(" === item) {
      stack.push("(");
    } else if (")" === item) {
      if (stack.length > 0) {
        stack.pop();
      } else {
        return "Unmatched closing bracket: )";
      }
    }
  }
  if (0 !== stack.length) {
    return "Unclosed opening bracket: (";
  }

  // 错误情况，(后面是运算符
  if (/\([\+\-\*\/]/.test(string)) {
    return "Opening bracket cannot be followed by an operator";
  }

  // 错误情况，)前面是运算符
  if (/[\+\-\*\/]\)/.test(string)) {
    return "Closing bracket cannot be preceded by an operator";
  }

  // // 错误情况，(前面不是运算符
  // if (/[^\+\-\*\/]\(/.test(string)) {
  //   return "Opening bracket must be preceded by an operator";
  // }

  // 错误情况，)后面不是运算符
  // if (/\)[^\+\-\*\/]/.test(string)) {
  //   return "Closing bracket must be followed by an operator";
  // }

  // 其他验证逻辑...
  // 错误情况，变量没有来自“待选公式变量”
  // tmpStr = string.replace(/[\(\)\+\-\*\=/]{1,}/g, "`");
  // var array = tmpStr.split("`");

  // const tmpArr = store.state.parameters.parameterOnlyName.map((item) => {
  //   return item["value"];
  // });
  // for (var i = 0, item; i < array.length; i++) {
  //   item = array[i];
  //   if (/[A-Z]/i.test(item) && tmpArr.indexOf(item) == -1) {
  //     return "变量没有来自“待选公式变量";
  //   }
  // }

  return null; // 验证通过返回null
}

// 检查特殊字符的验证器
export function checkSpecialChars(value) {
  // 定义不允许的特殊字符列表
  const invalidChars = ["%", "\\", "/", ":", "*", "?", '"', "<", ">", "|"];

  // 检查是否包含任何不允许的字符
  const hasInvalidChar = invalidChars.some((char) => value.includes(char));

  if (hasInvalidChar) {
    return 'Name cannot contain special characters: % \\ / : * ? " < > |';
  }
}

export function checkNoChinese(value) {
  if (/[\u4e00-\u9fa5]/.test(value)) {
    return "Chinese input is not allowed";
  }
  return null; // 验证通过返回true
}

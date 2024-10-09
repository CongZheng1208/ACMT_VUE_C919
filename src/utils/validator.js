import store from '../store/index.js'

export function checkBracket(value) {
  const tmpStr = value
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

export function checkCompute(value) {
  let tmpStr = value
  const string = tmpStr.replace(/\s/g, '')
  // 错误情况，运算符连续
  if (/[\+\-\*\/]{2,}/.test(string)) {
    return false
  }
  // 空括号
  // if(/\(\)/.test(string)){
  //   return false
  // }
  // 错误情况，括号不配对
  // var stack = [];
  // for(var i = 0, item; i < string.length; i++){
  //   item = string.charAt(i);
  //   if('(' === item){
  //     stack.push('(');
  //   }else if(')' === item){
  //     if(stack.length > 0){
  //       stack.pop();
  //     }else{
  //       return false
  //     }
  //   }
  // }
  // if(0 !== stack.length){
  //   return false
  // }

  // 错误情况，(后面是运算符
  if (/\([\+\-\*\/]/.test(string)) {
    return false
  }

  // 错误情况，)前面是运算符
  if (/[\+\-\*\/]\)/.test(string)) {
    return false
  }

  // 错误情况，(前面不是运算符
  if (/[^\+\-\*\/]\(/.test(string)) {
    return false
  }

  // 错误情况，)后面不是运算符
  if (/\)[^\+\-\*\/]/.test(string)) {
    return false
  }

  // 错误情况，变量没有来自“待选公式变量”
  tmpStr = string.replace(/[\(\)\+\-\*\=/]{1,}/g, '`')
  var array = tmpStr.split('`')
  const tmpArr = store.state.parameterOnlyName.map(item => {
    return item['value']
  })
  for (var i = 0, item; i < array.length; i++) {
    item = array[i]
    if (/[A-Z]/i.test(item) && tmpArr.indexOf(item) == -1) {
      return false
    }
  }
  return true
}

// jsonParser.js
export function parseJsonUntilObject(rowDataString, maxAttempts = 10) {
  let parsedData;
  let attempts = 0;

  while (attempts < maxAttempts) {
    try {
      parsedData = JSON.parse(rowDataString);

      if (typeof parsedData === "object" && parsedData !== null) {
        return parsedData;
      }
    } catch (e) {
      // 解析失败，继续尝试
    }

    // rowDataString = JSON.stringify(parsedData);
    attempts++;
  }

  return null;
}

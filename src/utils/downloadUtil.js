// Import API functions
import {
  directXmlGeneration,
  directXmlTransform,
  downloadInvalid,
} from "@/api/project"; // 1. 确保导入了正确的API

/**
 * Utility function to download XML modules
 * @param {Object} options - Configuration parameters
 * @param {string} options.projectId - Project ID
 * @param {string} options.module - Module name (e.g., bus/config)
 * @param {Function} options.showLoading - Loading indicator function (injected from Vue instance)
 * @param {Function} options.showMessage - Message display function (injected from Vue instance)
 */
export async function handleDownloadModule(options) {
  // Destructure parameters and set default values
  const { projectId, module, showLoading, showMessage } = options;

  // Parameter validation
  if (!projectId) {
    showMessage.error("Missing project ID");
    return;
  }

  let loadingInstance = null;
  try {
    // 1. Show loading status (using injected showLoading)
    loadingInstance = showLoading({
      text: `Generating ${module} module XML...(About 1 minute)`,
    });

    // 2. Call API
    const response = await directXmlGeneration({
      project: projectId,
      module: module,
    });

    // 3. Validate API response
    if (!response || !response.data || !response.data.file_content) {
      showMessage.error("Download failed: File content not found");
      return;
    }

    // 4. Parse file content (reuse your parsing logic)
    const fileData = response.data;
    const fileContent = fileData.file_content;
    const fileName = fileData.file_name || `${module}_module.xml`; // Default filename with module name
    const contentType = fileData.content_type || "application/xml";

    // Base64 to binary conversion
    const byteCharacters = atob(fileContent);
    const byteNumbers = new Array(byteCharacters.length);
    for (let i = 0; i < byteCharacters.length; i++) {
      byteNumbers[i] = byteCharacters.charCodeAt(i);
    }
    const byteArray = new Uint8Array(byteNumbers);
    const blob = new Blob([byteArray], { type: contentType });

    // 5. Create download link
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", fileName);
    document.body.appendChild(link);
    link.click();

    // 6. Clean up resources
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);

    showMessage.success(`${module} module XML downloaded successfully`);
  } catch (error) {
    console.error(`Failed to download ${module} module:`, error);
    showMessage.error(`Download failed: ${error.message || "Server error"}`);
  } finally {
    // Close loading indicator (regardless of success or failure)
    if (loadingInstance) {
      loadingInstance.close();
    }
  }
}

// @/utils/downloadUtil.js 中的 handleTransformModule 函数
export async function handleTransformModule(options) {
  const { formData, showLoading, showMessage } = options;

  let loadingInstance = null;
  try {
    loadingInstance = showLoading({
      text: "Converting XML file ...",
    });

    const response = await directXmlTransform(formData);

    // 3. Validate API response
    if (!response || !response.data || !response.data.file_content) {
      showMessage.error("Download failed: File content not found");
      return;
    }

    // 4. Parse file content (reuse your parsing logic)
    const fileData = response.data;
    const fileContent = fileData.file_content;
    const fileName = fileData.file_name || `json.json`; // Default filename with module name
    const contentType = fileData.content_type || "application/json";

    // Base64 to binary conversion
    const byteCharacters = atob(fileContent);
    const byteNumbers = new Array(byteCharacters.length);
    for (let i = 0; i < byteCharacters.length; i++) {
      byteNumbers[i] = byteCharacters.charCodeAt(i);
    }
    const byteArray = new Uint8Array(byteNumbers);
    const blob = new Blob([byteArray], { type: contentType });

    // 5. Create download link
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", fileName);
    document.body.appendChild(link);
    link.click();

    // 6. Clean up resources
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);

    showMessage.success(`JSON file converted by XML downloaded successfully`);
  } catch (error) {
    showMessage({ type: "error", message: error.message });
    throw error;
  } finally {
    if (loadingInstance) loadingInstance.close();
  }
}

/**
 * 下载Invalid参数的JSON文件工具函数
 * @param {Object} options - 配置选项
 * @param {Object} options.query - 查询参数（包含project_id, type等）
 * @param {Function} options.showLoading - 加载动画函数
 * @param {Function} options.showMessage - 消息提示函数
 */
export async function handleDownloadInvalidJson(options) {
  const { query, showLoading, showMessage } = options;

  let loadingInstance = null;
  try {
    // 1. 显示加载动画
    loadingInstance = showLoading({
      text: "Downloading invalid records...",
    });

    // 2. 调用接口（使用你设计的downloadInvalid，自动处理非空参数）
    const response = await downloadInvalid(query);

    // 3. 验证接口响应
    if (!response || !response.data) {
      showMessage.error("Download failed: No data received");
      return;
    }

    // 4. 解析文件信息（假设后端返回base64编码的文件内容和文件名）
    const fileData = response.data;
    const fileContent = fileData.file_content; // base64编码的JSON内容
    const fileName = fileData.file_name || `${query.type}_invalid_records.json`; // 默认为type_invalid_records.json
    const contentType = "application/json"; // JSON固定MIME类型

    // 5. 验证文件内容
    if (!fileContent) {
      showMessage.error("Download failed: Invalid file content");
      return;
    }

    // 6. Base64转二进制并创建Blob
    const byteCharacters = atob(fileContent);
    const byteNumbers = new Array(byteCharacters.length);
    for (let i = 0; i < byteCharacters.length; i++) {
      byteNumbers[i] = byteCharacters.charCodeAt(i);
    }
    const byteArray = new Uint8Array(byteNumbers);
    const blob = new Blob([byteArray], { type: contentType });

    // 7. 创建下载链接并触发下载
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", fileName);
    document.body.appendChild(link);
    link.click();

    // 8. 清理资源
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);

    // 9. 下载成功提示
    showMessage.success(
      `${query.type} invalid records downloaded successfully`
    );
  } catch (error) {
    // 错误处理
    showMessage({
      type: "error",
      message:
        error.message || `Failed to download ${query.type} invalid records`,
    });
    throw error; // 抛出错误供上层处理
  } finally {
    // 关闭加载动画
    if (loadingInstance) loadingInstance.close();
  }
}

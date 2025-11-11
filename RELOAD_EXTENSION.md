# 🔄 重新加载扩展
由于我修复了代码，你需要重新加载扩展才能使用新版本。

## 快速重新加载（推荐）

### 方法 1：使用刷新按钮（最简单）

1. 打开 Chrome 浏览器
2. 在地址栏输入：`chrome://extensions/`
3. 找到 "HTTP Request Interceptor" 扩展
4. 点击右下角的 **刷新** 按钮（圆形箭头图标）
5. 完成！

### 方法 2：移除并重新加载

1. 打开 `chrome://extensions/`
2. 找到 "HTTP Request Interceptor"
3. 点击 **移除** 按钮
4. 点击 **加载已解压的扩展程序**
5. 选择 `HttpProxy` 文件夹
6. 完成！

## 验证扩展已正确加载

### 步骤 1：检查 Background 日志

1. 打开 `chrome://extensions/`
2. 找到 "HTTP Request Interceptor"
3. 点击 **背景页面** 链接
4. 应该看到以下日志：
   ```
   [HttpInterceptor] background.js 已加载
   ```

### 步骤 2：检查 Content Script 日志

1. 访问任何网站（如 Google）
2. 按 F12 打开开发者工具
3. 点击 **Console** 标签
4. 应该看到以下日志：
   ```
   [HttpInterceptor] content.js 已加载
   [HttpInterceptor] injected.js 已注入
   [HttpInterceptor] 拦截器初始化完成
   ```

### 步骤 3：测试请求拦截

1. 在 Console 中输入以下代码：
   ```javascript
   fetch('https://jsonplaceholder.typicode.com/posts/1')
   ```

2. 按 Enter 执行

3. 应该看到以下日志：
   ```
   [HttpInterceptor] 拦截到 fetch 请求: {...}
   ```

4. 点击扩展图标，应该看到拦截的请求列表

## 修复了什么？

✅ **修复了 injected.js 注入问题**
- 添加了更好的错误处理
- 添加了加载状态检查
- 添加了详细的日志输出

✅ **修复了 content.js 通信问题**
- 改进了脚本注入逻辑
- 添加了错误处理
- 添加了详细的日志输出

✅ **修复了 background.js 消息处理**
- 改进了消息转发逻辑
- 添加了错误处理
- 添加了详细的日志输出

✅ **修复了 manifest.json 配置**
- 添加了 `web_accessible_resources` 配置
- 移除了不必要的权限
- 确保 injected.js 可以被正确加载

✅ **添加了详细的日志输出**
- 所有关键步骤都有日志
- 便于调试和排查问题

## 现在应该能工作了！

重新加载扩展后，你应该能够：

1. ✅ 拦截网页发送的所有 fetch 请求
2. ✅ 拦截网页发送的所有 XMLHttpRequest 请求
3. ✅ 在 Popup 窗口中看到拦截的请求列表
4. ✅ 修改请求的 URL、方法、Headers、Body
5. ✅ 发送修改后的请求或取消请求

## 如果还是不工作？

请按照 [DEBUG_GUIDE.md](DEBUG_GUIDE.md) 中的步骤进行调试。

## 需要帮助？

- 查看 [DEBUG_GUIDE.md](DEBUG_GUIDE.md) - 详细的调试指南
- 查看 [README.md](README.md) - 完整的功能文档
- 查看 [USAGE_EXAMPLES.md](USAGE_EXAMPLES.md) - 使用示例

---

**现在就试试吧！** 🚀

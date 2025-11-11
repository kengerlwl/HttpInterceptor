# HTTP Request Interceptor - Chrome 扩展
一个强大的 Chrome 浏览器扩展，用于拦截和修改 HTTP 请求，方便前端调试。

## 功能特性

✨ **请求拦截**
- 自动拦截所有 fetch 和 XMLHttpRequest 请求
- 支持 GET、POST、PUT、DELETE、PATCH 等所有 HTTP 方法

🔧 **请求修改**
- 修改请求 URL
- 修改请求方法
- 编辑请求 Headers（JSON 格式）
- 编辑请求 Body

✅ **请求管理**
- 实时显示拦截的请求列表
- 支持编辑、取消或发送请求
- 自动超时机制（30秒后自动发送原始请求）
- 启用/禁用拦截器开关

## 安装方法

### 1. 克隆或下载项目
```bash
git clone <repository-url>
cd HttpProxy
```

### 2. 在 Chrome 中加载扩展
1. 打开 Chrome 浏览器
2. 访问 `chrome://extensions/`
3. 启用右上角的 **开发者模式**
4. 点击 **加载已解压的扩展程序**
5. 选择 `HttpProxy` 文件夹

### 3. 完成！
扩展图标会出现在 Chrome 工具栏中。

## 使用方法

### 基本流程

1. **打开扩展**
   - 点击 Chrome 工具栏中的扩展图标
   - 弹出窗口显示拦截的请求列表

2. **拦截请求**
   - 当网页发送 HTTP 请求时，扩展会自动拦截
   - 请求会显示在列表中，显示方法、URL 和时间戳

3. **编辑请求**
   - 点击请求旁的 **编辑** 按钮
   - 在弹出的模态框中修改：
     - URL
     - HTTP 方法
     - Headers（JSON 格式）
     - Body 内容

4. **发送或取消**
   - 点击 **发送请求** 按钮发送修改后的请求
   - 点击 **取消请求** 按钮取消该请求
   - 点击 **重置** 按钮恢复原始值

### 高级功能

- **启用/禁用拦截**：使用顶部的开关快速启用或禁用拦截功能
- **自动超时**：如果 30 秒内没有操作，请求会自动以原始参数发送
- **多标签页支持**：可以同时在多个标签页中拦截请求

## 文件结构

```
HttpProxy/
├── manifest.json          # 扩展配置文件
├── background.js          # 后台服务 Worker
├── content.js             # 内容脚本
├── injected.js            # 注入到页面的脚本
├── popup.html             # 弹出窗口 HTML
├── popup.css              # 弹出窗口样式
├── popup.js               # 弹出窗口逻辑
└── README.md              # 本文件
```

## 技术实现

### 架构设计

```
网页 (fetch/XHR)
    ↓
injected.js (页面上下文)
    ↓
content.js (内容脚本)
    ↓
background.js (服务 Worker)
    ↓
popup.js (UI 界面)
```

### 关键技术

1. **Fetch 拦截**：通过覆盖 `window.fetch` 实现
2. **XHR 拦截**：通过覆盖 `XMLHttpRequest.prototype` 方法实现
3. **跨上下文通信**：使用 `window.postMessage` 和 `chrome.runtime.sendMessage`
4. **请求暂停**：使用 Promise 暂停请求，等待用户确认

## 常见问题

### Q: 为什么某些请求没有被拦截？
A: 某些特殊的请求（如 WebSocket、Service Worker 请求）可能不会被拦截。目前版本主要支持 fetch 和 XMLHttpRequest。

### Q: 修改 Headers 时需要注意什么？
A: Headers 必须是有效的 JSON 格式。例如：
```json
{
  "Content-Type": "application/json",
  "Authorization": "Bearer token123"
}
```

### Q: 请求超时后会发生什么？
A: 30 秒后，请求会自动以原始参数发送。这是为了防止请求永久挂起。

### Q: 可以修改 CORS 相关的 Headers 吗？
A: 可以，但浏览器的 CORS 策略仍然会生效。某些 Headers 可能被浏览器限制。

## 开发和调试

### 查看控制台日志
1. 打开 `chrome://extensions/`
2. 找到 "HTTP Request Interceptor"
3. 点击 "背景页面" 查看后台日志
4. 在网页上按 F12 打开开发者工具查看内容脚本日志

### 修改代码后重新加载
1. 打开 `chrome://extensions/`
2. 找到扩展
3. 点击刷新按钮

## 限制和已知问题

- 不支持 WebSocket 请求
- 不支持 Service Worker 请求
- 某些跨域请求可能受到浏览器限制
- 大型文件上传可能需要较长的处理时间

## 未来计划

- [ ] 支持请求历史记录保存
- [ ] 支持请求模板和快速编辑
- [ ] 支持正则表达式过滤请求
- [ ] 支持请求重放功能
- [ ] 支持导出/导入请求数据
- [ ] 支持自定义拦截规则

## 许可证

MIT License

## 贡献

欢迎提交 Issue 和 Pull Request！

## 联系方式

如有问题或建议，请提交 Issue。

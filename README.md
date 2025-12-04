# HTTP Request Interceptor

一个强大的 Chrome 浏览器扩展，用于拦截和修改 HTTP 请求，方便前端调试。

## ✨ 功能特性

- **请求拦截**：自动拦截所有 fetch 和 XMLHttpRequest 请求
- **请求修改**：修改 URL、方法、Headers、Body 等
- **HTTP 方法支持**：GET、POST、PUT、DELETE、PATCH 等所有方法
- **实时列表**：实时显示拦截的请求列表
- **美观 UI**：现代化的用户界面
- **启用/禁用开关**：快速启用或禁用拦截功能
- **自动超时**：可配置的自动超时时间（5-300 秒，默认 60 秒）
- **超时设置**：灵活配置请求超时时间，满足不同场景需求

## 🚀 快速开始

### 1. 安装扩展

1. 打开 Chrome 浏览器
2. 访问 `chrome://extensions/`
3. 启用右上角的 **开发者模式**
4. 点击 **加载已解压的扩展程序**
5. 选择 `HttpProxy` 文件夹

### 2. 测试扩展

1. 在 Chrome 中打开 `docs/test.html` 文件
2. 点击任何测试按钮
3. 扩展会自动弹出窗口
4. 修改请求并点击 **发送**

### 3. 开始使用

1. 访问任何网站
2. 点击扩展图标
3. 拦截并修改请求
4. 调试你的代码

## 📁 项目结构

```
HttpProxy/
├── src/                          # 源代码目录
│   ├── manifest.json             # Chrome 扩展配置文件
│   ├── background.js             # 后台服务 Worker
│   ├── content.js                # 内容脚本
│   ├── injected.js               # 注入到页面的脚本
│   ├── popup.html                # 弹出窗口 HTML
│   ├── popup.css                 # 弹出窗口样式
│   ├── popup.js                  # 弹出窗口逻辑
│   └── images/                   # 扩展图标
│       ├── icon-16.png
│       ├── icon-48.png
│       └── icon-128.png
├── docs/                         # 文档和测试
│   └── test.html                 # 测试页面
├── README.md                     # 本文件
└── .gitignore                    # Git 忽略文件
```

## 🔧 技术架构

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

- **Fetch 拦截**：通过覆盖 `window.fetch` 实现
- **XHR 拦截**：通过覆盖 `XMLHttpRequest.prototype` 方法实现
- **跨上下文通信**：使用 `window.postMessage` 和 `chrome.runtime.sendMessage`
- **请求暂停**：使用 Promise 暂停请求，等待用户确认

## 📖 使用指南

### 基本流程

1. **打开扩展**
   - 点击 Chrome 工具栏中的扩展图标
   - 弹出窗口显示拦截的请求列表

2. **拦截请求**
   - 当网页发送 HTTP 请求时，扩展会自动拦截
   - 请求会显示在列表中

3. **编辑请求**
   - 点击请求旁的 **编辑** 按钮
   - 在弹出的模态框中修改 URL、方法、Headers、Body

4. **发送或取消**
   - 点击 **发送请求** 按钮发送修改后的请求
   - 点击 **取消请求** 按钮取消该请求
   - 点击 **重置** 按钮恢复原始值

5. **配置超时时间**
   - 点击弹出窗口右上角的 **⚙️ 设置** 按钮
   - 在设置面板中输入超时时间（5-300 秒）
   - 点击 **保存设置** 保存配置
   - 点击 **恢复默认** 恢复为 30 秒

### Headers 格式

Headers 必须是有效的 JSON 格式：

```json
{
  "Content-Type": "application/json",
  "Authorization": "Bearer token123"
}
```

## ⚙️ 开发和调试

### 查看控制台日志

1. 打开 `chrome://extensions/`
2. 找到 "HTTP Request Interceptor"
3. 点击 "背景页面" 查看后台日志
4. 在网页上按 F12 打开开发者工具查看内容脚本日志

### 修改代码后重新加载

1. 打开 `chrome://extensions/`
2. 找到扩展
3. 点击刷新按钮

## ⚠️ 限制和已知问题

- 不支持 WebSocket 请求
- 不支持 Service Worker 请求
- 某些跨域请求可能受到浏览器限制
- 大型文件上传可能需要较长的处理时间

## 🔮 未来计划

- [ ] 支持请求历史记录保存
- [ ] 支持请求模板和快速编辑
- [ ] 支持正则表达式过滤请求
- [ ] 支持请求重放功能
- [ ] 支持导出/导入请求数据
- [ ] 支持自定义拦截规则

## 📋 常见问题

**Q: 为什么某些请求没有被拦截？**  
A: 某些特殊的请求（如 WebSocket、Service Worker 请求）可能不会被拦截。目前版本主要支持 fetch 和 XMLHttpRequest。

**Q: 修改 Headers 时需要注意什么？**  
A: Headers 必须是有效的 JSON 格式。

**Q: 请求超时后会发生什么？**  
A: 当拦截的请求在设定的超时时间内未被处理，会自动以原始参数发送。默认超时时间为 60 秒，可在设置中自定义（5-300 秒）。

**Q: 如何修改超时时间？**  
A: 点击弹出窗口右上角的 **⚙️ 设置** 按钮，在设置面板中输入新的超时时间（5-300 秒），然后点击 **保存设置**。

**Q: 可以修改 CORS 相关的 Headers 吗？**  
A: 可以，但浏览器的 CORS 策略仍然会生效。某些 Headers 可能被浏览器限制。

## 📄 许可证

MIT License

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

## 📞 联系方式

如有问题或建议，请提交 Issue。

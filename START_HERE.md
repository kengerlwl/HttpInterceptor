# 🚀 HTTP Request Interceptor - 开始使用
欢迎使用 HTTP Request Interceptor！这是一个强大的 Chrome 扩展，用于拦截和修改 HTTP 请求，方便前端调试。

## 📋 快速导航

| 文档 | 说明 |
|------|------|
| **[QUICKSTART.md](QUICKSTART.md)** | ⚡ 5 分钟快速上手 |
| **[INSTALLATION.md](INSTALLATION.md)** | 📦 详细安装指南 |
| **[README.md](README.md)** | 📚 完整功能文档 |
| **[PROJECT_STRUCTURE.md](PROJECT_STRUCTURE.md)** | 🏗️ 代码结构说明 |

## 🎯 第一次使用？

### 1️⃣ 安装扩展（2 分钟）

```bash
# 打开 Chrome 扩展管理页面
chrome://extensions/

# 启用开发者模式（右上角）
# 点击"加载已解压的扩展程序"
# 选择 HttpProxy 文件夹
```

👉 详细步骤见 [INSTALLATION.md](INSTALLATION.md)

### 2️⃣ 测试功能（3 分钟）

```bash
# 在 Chrome 中打开测试页面
file:///path/to/HttpProxy/test.html

# 或使用本地服务器
cd /path/to/HttpProxy
python3 -m http.server 8000
# 访问 http://localhost:8000/test.html
```

### 3️⃣ 开始使用

1. 点击测试页面上的任何按钮发送请求
2. 扩展会自动弹出窗口
3. 修改请求的 URL、方法、Headers 或 Body
4. 点击"发送请求"发送修改后的请求

## ✨ 主要功能

### 🔍 请求拦截
- 自动拦截所有 fetch 和 XMLHttpRequest 请求
- 支持 GET、POST、PUT、DELETE、PATCH 等所有 HTTP 方法

### 🔧 请求修改
- 修改请求 URL
- 修改请求方法
- 编辑请求 Headers（JSON 格式）
- 编辑请求 Body

### ✅ 请求管理
- 实时显示拦截的请求列表
- 支持编辑、取消或发送请求
- 自动超时机制（30 秒后自动发送原始请求）
- 启用/禁用拦截器开关

## 📁 项目文件

```
HttpProxy/
├── 📄 manifest.json              # 扩展配置
├── 🔧 background.js              # 后台服务
├── 📝 content.js                 # 内容脚本
├── 💉 injected.js                # 注入脚本
├── 🎨 popup.html                 # 弹出窗口 HTML
├── 🎭 popup.css                  # 弹出窗口样式
├── ⚙️ popup.js                   # 弹出窗口逻辑
├── 🧪 test.html                  # 测试页面
├── 📖 README.md                  # 完整文档
├── ⚡ QUICKSTART.md              # 快速开始
├── 📦 INSTALLATION.md            # 安装指南
├── 🏗️ PROJECT_STRUCTURE.md       # 代码结构
└── 🚀 START_HERE.md              # 本文件
```

## 🎓 使用场景

### 场景 1：修改 API 参数
```
原始：GET https://api.example.com/users?id=1
修改为：GET https://api.example.com/users?id=999
```

### 场景 2：修改请求头
```
原始 Headers：
{
  "Authorization": "Bearer old_token"
}

修改为：
{
  "Authorization": "Bearer new_token"
}
```

### 场景 3：修改 POST 数据
```
原始 Body：
{
  "name": "John",
  "age": 30
}

修改为：
{
  "name": "Jane",
  "age": 25
}
```

### 场景 4：测试不同的 HTTP 方法
```
原始：POST /api/users
修改为：PUT /api/users/1
```

## 💡 快速提示

| 快捷键 | 功能 |
|--------|------|
| **Esc** | 关闭编辑窗口 |

| 功能 | 说明 |
|------|------|
| **启用/禁用** | 使用顶部开关快速启用或禁用拦截 |
| **自动超时** | 30 秒后自动发送原始请求 |
| **多标签页** | 支持在多个标签页中同时使用 |

## ❓ 常见问题

### Q: 扩展图标没有出现？
A: 点击 Chrome 工具栏右侧的扩展图标，找到 "HTTP Request Interceptor"，点击图钉固定。

### Q: 某些请求没有被拦截？
A: WebSocket 和 Service Worker 请求暂不支持。某些特殊请求可能被浏览器限制。

### Q: 如何修改 Headers？
A: Headers 必须是有效的 JSON 格式。例如：
```json
{
  "Content-Type": "application/json",
  "Authorization": "Bearer token123"
}
```

### Q: 请求超时后会怎样？
A: 30 秒后，请求会自动以原始参数发送。

## 🔗 相关链接

- [Chrome 扩展开发文档](https://developer.chrome.com/docs/extensions/)
- [Fetch API 文档](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API)
- [XMLHttpRequest 文档](https://developer.mozilla.org/en-US/docs/Web/API/XMLHttpRequest)

## 🐛 遇到问题？

### 查看日志

1. **Background 日志**
   ```
   chrome://extensions/ → 找到扩展 → 点击"背景页面"
   ```

2. **Content Script 日志**
   ```
   在网页上按 F12 → Console 标签
   ```

### 重新加载扩展

1. 打开 `chrome://extensions/`
2. 找到扩展，点击 **刷新** 按钮

### 获取帮助

- 查看 [README.md](README.md) 的常见问题部分
- 查看 [INSTALLATION.md](INSTALLATION.md) 的故障排除部分
- 查看浏览器控制台的错误信息

## 📚 学习路径

```
START_HERE.md (你在这里)
    ↓
QUICKSTART.md (5 分钟快速上手)
    ↓
test.html (测试各种请求)
    ↓
README.md (了解完整功能)
    ↓
PROJECT_STRUCTURE.md (理解代码结构)
    ↓
在实际项目中使用！
```

## 🎉 准备好了吗？

👉 **[点击这里开始快速上手](QUICKSTART.md)**

或者

👉 **[查看详细安装指南](INSTALLATION.md)**

## 📝 版本信息

- **版本**: 1.0.0
- **兼容性**: Chrome 88+
- **许可证**: MIT

## 🙏 反馈和建议

如果你有任何问题或建议，欢迎提交 Issue 或 Pull Request。

---

**祝你使用愉快！** 🚀

如果这个工具对你有帮助，请给个 ⭐ 支持一下！

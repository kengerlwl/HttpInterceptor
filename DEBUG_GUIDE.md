# 🔍 调试指南
如果扩展没有拦截到请求，请按照本指南进行调试。

## 第 1 步：检查扩展是否已加载

### 1.1 打开扩展管理页面
```
1. 打开 Chrome 浏览器
2. 在地址栏输入：chrome://extensions/
3. 查看 "HTTP Request Interceptor" 是否在列表中
4. 确保扩展已启用（右上角有蓝色开关）
```

### 1.2 检查扩展图标
```
1. 查看 Chrome 工具栏右侧
2. 找到扩展图标（通常是紫色的）
3. 如果没有看到，点击扩展图标，找到 "HTTP Request Interceptor"
4. 点击图钉将其固定到工具栏
```

## 第 2 步：检查 Background 日志

### 2.1 打开 Background 页面
```
1. 打开 chrome://extensions/
2. 找到 "HTTP Request Interceptor"
3. 点击 "背景页面" 链接
4. 会打开一个新窗口显示 Background 日志
```

### 2.2 查看日志
```
你应该看到以下日志：
[HttpInterceptor] background.js 已加载

如果没有看到，说明 background.js 没有正确加载。
```

## 第 3 步：检查 Content Script 日志

### 3.1 打开网页并打开开发者工具
```
1. 访问任何网站（如 Google、GitHub 等）
2. 按 F12 打开开发者工具
3. 点击 "Console" 标签
```

### 3.2 查看日志
```
你应该看到以下日志：
[HttpInterceptor] content.js 已加载
[HttpInterceptor] injected.js 已注入
[HttpInterceptor] 拦截器初始化完成

如果没有看到这些日志，说明 content script 没有正确加载。
```

## 第 4 步：测试请求拦截

### 4.1 发送测试请求
```
1. 在网页的 Console 中输入以下代码：
   fetch('https://jsonplaceholder.typicode.com/posts/1')

2. 按 Enter 执行
```

### 4.2 查看拦截日志
```
你应该看到以下日志：
[HttpInterceptor] 拦截到 fetch 请求: {...}

如果没有看到，说明 fetch 拦截没有工作。
```

### 4.3 检查 Popup 窗口
```
1. 点击扩展图标打开 Popup 窗口
2. 应该看到拦截的请求列表
3. 如果列表为空，说明请求没有被正确转发
```

## 第 5 步：常见问题排查

### 问题 1：Background 日志中没有 "[HttpInterceptor] background.js 已加载"

**原因**：background.js 没有正确加载

**解决方案**：
1. 打开 chrome://extensions/
2. 找到扩展，点击 "移除"
3. 重新加载扩展
4. 检查 manifest.json 是否正确

### 问题 2：Console 中没有 "[HttpInterceptor] content.js 已加载"

**原因**：content script 没有正确注入

**解决方案**：
1. 刷新网页（Ctrl+R 或 Cmd+R）
2. 再次打开 Console
3. 检查是否有错误信息
4. 确保 manifest.json 中的 content_scripts 配置正确

### 问题 3：Console 中没有 "[HttpInterceptor] 拦截到 fetch 请求"

**原因**：injected.js 没有正确注入或 fetch 拦截没有工作

**解决方案**：
1. 检查 Console 中是否有 "[HttpInterceptor] injected.js 已注入"
2. 如果没有，检查 manifest.json 中的 web_accessible_resources 配置
3. 尝试在 Console 中手动发送请求：
   ```javascript
   fetch('https://jsonplaceholder.typicode.com/posts/1')
   ```
4. 查看是否有拦截日志

### 问题 4：Popup 窗口中没有显示拦截的请求

**原因**：请求没有被正确转发到 Popup

**解决方案**：
1. 检查 Background 日志中是否有 "[HttpInterceptor] background 收到拦截请求"
2. 检查 Content Script 日志中是否有 "[HttpInterceptor] content.js 收到拦截请求"
3. 检查 Popup 日志中是否有 "[HttpInterceptor] popup 收到请求列表"

## 第 6 步：完整的调试流程

### 步骤 1：验证扩展加载
```
1. 打开 chrome://extensions/
2. 确保扩展已启用
3. 点击 "背景页面"
4. 查看是否有 "[HttpInterceptor] background.js 已加载" 日志
```

### 步骤 2：验证 Content Script 加载
```
1. 访问任何网站
2. 按 F12 打开 Console
3. 查看是否有 "[HttpInterceptor] content.js 已加载" 日志
4. 如果没有，刷新页面重试
```

### 步骤 3：验证 Injected Script 加载
```
1. 在 Console 中查看是否有 "[HttpInterceptor] injected.js 已注入" 日志
2. 查看是否有 "[HttpInterceptor] 拦截器初始化完成" 日志
```

### 步骤 4：测试请求拦截
```
1. 在 Console 中执行：
   fetch('https://jsonplaceholder.typicode.com/posts/1')

2. 查看是否有 "[HttpInterceptor] 拦截到 fetch 请求" 日志
```

### 步骤 5：检查 Popup 窗口
```
1. 点击扩展图标打开 Popup
2. 应该看到拦截的请求列表
3. 如果列表为空，检查 Background 日志
```

## 第 7 步：查看所有日志

### 查看 Background 日志
```
1. 打开 chrome://extensions/
2. 找到扩展，点击 "背景页面"
3. 查看 Console 中的所有日志
```

### 查看 Content Script 日志
```
1. 访问网站
2. 按 F12 打开开发者工具
3. 点击 "Console" 标签
4. 查看所有 [HttpInterceptor] 开头的日志
```

### 查看 Popup 日志
```
1. 点击扩展图标打开 Popup
2. 在 Popup 窗口上右键 → 检查
3. 点击 "Console" 标签
4. 查看所有日志
```

## 第 8 步：常见日志说明

### 正常情况下的日志序列

**Background 日志**：
```
[HttpInterceptor] background.js 已加载
[HttpInterceptor] background 收到拦截请求: 1
[HttpInterceptor] 当前待处理请求数: 1
[HttpInterceptor] 返回待处理请求列表，数量: 1
[HttpInterceptor] 处理修改后的请求: 1 send
[HttpInterceptor] 发送修改后的请求到 tab: 123
[HttpInterceptor] 消息已发送到 tab
```

**Content Script 日志**：
```
[HttpInterceptor] content.js 已加载
[HttpInterceptor] injected.js 已注入
[HttpInterceptor] content.js 收到拦截请求: {...}
[HttpInterceptor] content.js 收到 background 消息: REQUEST_MODIFIED
```

**Injected Script 日志**：
```
[HttpInterceptor] injected.js 已加载
[HttpInterceptor] 拦截器初始化完成
[HttpInterceptor] 拦截到 fetch 请求: {...}
[HttpInterceptor] 收到修改后的请求: {id: 1, action: "send"}
[HttpInterceptor] 发送修改后的 fetch 请求
```

## 第 9 步：重新加载扩展

如果以上步骤都没有解决问题，尝试重新加载扩展：

```
1. 打开 chrome://extensions/
2. 找到 "HTTP Request Interceptor"
3. 点击 "移除" 按钮
4. 关闭扩展管理页面
5. 重新打开 chrome://extensions/
6. 点击 "加载已解压的扩展程序"
7. 选择 HttpProxy 文件夹
```

## 第 10 步：检查文件完整性

确保以下文件都存在：

```
✅ manifest.json
✅ background.js
✅ content.js
✅ injected.js
✅ popup.html
✅ popup.css
✅ popup.js
```

如果缺少任何文件，重新下载或创建。

## 第 11 步：测试页面

使用提供的测试页面进行测试：

```
1. 在 Chrome 中打开 test.html 文件
2. 点击任何测试按钮
3. 扩展应该拦截请求
4. Popup 窗口应该显示拦截的请求
```

## 第 12 步：获取帮助

如果以上步骤都没有解决问题，请：

1. **收集日志信息**
   - 打开 Background 页面，复制所有日志
   - 打开网页 Console，复制所有日志
   - 打开 Popup Console，复制所有日志

2. **检查错误信息**
   - 查看是否有红色的错误信息
   - 记录错误信息的内容

3. **提交反馈**
   - 提供以上信息
   - 描述你的操作步骤
   - 提供你使用的网站或测试代码

## 快速检查清单

- [ ] 扩展已启用（chrome://extensions/）
- [ ] Background 日志中有 "[HttpInterceptor] background.js 已加载"
- [ ] Content Script 日志中有 "[HttpInterceptor] content.js 已加载"
- [ ] Injected Script 日志中有 "[HttpInterceptor] injected.js 已注入"
- [ ] 发送请求时有 "[HttpInterceptor] 拦截到 fetch 请求" 日志
- [ ] Popup 窗口显示拦截的请求列表
- [ ] 可以修改请求并发送

如果所有项都打勾，说明扩展工作正常！

---

**需要帮助？** 查看 [README.md](README.md) 或 [USAGE_EXAMPLES.md](USAGE_EXAMPLES.md)

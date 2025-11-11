# ⚡ 快速修复指南
## 问题
扩展没有拦截到请求。

## 解决方案（3 步）

### 第 1 步：重新加载扩展

1. 打开 Chrome 浏览器
2. 在地址栏输入：`chrome://extensions/`
3. 找到 "HTTP Request Interceptor"
4. 点击右下角的 **刷新** 按钮（圆形箭头）
5. 等待 1-2 秒

### 第 2 步：验证加载成功

1. 打开 `chrome://extensions/`
2. 找到 "HTTP Request Interceptor"
3. 点击 **背景页面** 链接
4. 应该看到日志：`[HttpInterceptor] background.js 已加载`

### 第 3 步：测试拦截

1. 访问任何网站（如 Google）
2. 按 F12 打开开发者工具
3. 点击 **Console** 标签
4. 在 Console 中输入：
   ```javascript
   fetch('https://jsonplaceholder.typicode.com/posts/1')
   ```
5. 按 Enter
6. 应该看到日志：`[HttpInterceptor] 拦截到 fetch 请求: {...}`
7. 点击扩展图标，应该看到拦截的请求列表

## 成功标志

✅ 看到 `[HttpInterceptor]` 开头的日志  
✅ Popup 窗口显示拦截的请求  
✅ 可以修改请求并发送  

## 如果还是不工作？

查看 [DEBUG_GUIDE.md](DEBUG_GUIDE.md) 中的详细调试步骤。

## 修复了什么？

- ✅ 改进了脚本注入逻辑
- ✅ 添加了详细的日志输出
- ✅ 修复了消息通信问题
- ✅ 修复了 manifest.json 配置

---

**现在就试试吧！** 🚀

# 使用示例和最佳实践
## 📚 目录

1. [基础使用](#基础使用)
2. [常见场景](#常见场景)
3. [高级技巧](#高级技巧)
4. [故障排除](#故障排除)
5. [最佳实践](#最佳实践)

## 基础使用

### 示例 1：拦截并修改简单的 GET 请求

**场景**: 你想测试 API 是否能处理不同的用户 ID

**步骤**:

1. 打开网站，点击扩展图标
2. 网站发送请求：`GET https://api.example.com/users/1`
3. 扩展弹出窗口，显示请求信息
4. 在 URL 字段中，将 `1` 改为 `999`
5. 点击"发送请求"
6. 观察 API 的响应

**修改前**:
```
URL: https://api.example.com/users/1
方法: GET
Headers: {}
Body: (空)
```

**修改后**:
```
URL: https://api.example.com/users/999
方法: GET
Headers: {}
Body: (空)
```

### 示例 2：拦截并修改 POST 请求

**场景**: 你想测试 API 是否能正确处理不同的数据

**步骤**:

1. 打开网站，点击扩展图标
2. 网站发送 POST 请求
3. 扩展弹出窗口，显示请求信息
4. 在 Body 字段中修改数据
5. 点击"发送请求"

**修改前**:
```
URL: https://api.example.com/users
方法: POST
Headers: {
  "Content-Type": "application/json"
}
Body: {
  "name": "John",
  "age": 30,
  "email": "john@example.com"
}
```

**修改后**:
```
URL: https://api.example.com/users
方法: POST
Headers: {
  "Content-Type": "application/json"
}
Body: {
  "name": "Jane",
  "age": 25,
  "email": "jane@example.com"
}
```

## 常见场景

### 场景 1：修改 Authorization Token

**问题**: 你想测试不同的 token 是否有效

**解决方案**:

1. 拦截请求
2. 在 Headers 中修改 Authorization token
3. 发送请求

**修改前**:
```json
{
  "Authorization": "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "Content-Type": "application/json"
}
```

**修改后**:
```json
{
  "Authorization": "Bearer new_token_here",
  "Content-Type": "application/json"
}
```

### 场景 2：修改 Content-Type

**问题**: 你想测试 API 是否能处理不同的 Content-Type

**解决方案**:

1. 拦截 POST 请求
2. 修改 Content-Type header
3. 相应地修改 Body 格式
4. 发送请求

**示例 - 从 JSON 改为 Form Data**:

**修改前**:
```
Headers: {
  "Content-Type": "application/json"
}
Body: {
  "username": "john",
  "password": "123456"
}
```

**修改后**:
```
Headers: {
  "Content-Type": "application/x-www-form-urlencoded"
}
Body: username=john&password=123456
```

### 场景 3：添加自定义 Headers

**问题**: 你想测试 API 是否能正确处理自定义 headers

**解决方案**:

1. 拦截请求
2. 在 Headers 中添加新的 header
3. 发送请求

**修改前**:
```json
{
  "Content-Type": "application/json"
}
```

**修改后**:
```json
{
  "Content-Type": "application/json",
  "X-Custom-Header": "custom-value",
  "X-Request-ID": "12345",
  "X-API-Version": "v2"
}
```

### 场景 4：修改 HTTP 方法

**问题**: 你想测试 API 是否能正确处理不同的 HTTP 方法

**解决方案**:

1. 拦截请求
2. 从方法下拉菜单中选择不同的方法
3. 相应地修改 URL 和 Body
4. 发送请求

**示例 - 从 POST 改为 PUT**:

**修改前**:
```
方法: POST
URL: https://api.example.com/users
Body: {
  "name": "John",
  "age": 30
}
```

**修改后**:
```
方法: PUT
URL: https://api.example.com/users/1
Body: {
  "name": "John",
  "age": 31
}
```

### 场景 5：测试错误处理

**问题**: 你想测试前端如何处理 API 错误

**解决方案**:

1. 拦截请求
2. 修改 URL 为不存在的资源
3. 或修改数据为无效格式
4. 发送请求，观察前端如何处理错误

**示例 - 测试 404 错误**:

**修改前**:
```
URL: https://api.example.com/users/1
```

**修改后**:
```
URL: https://api.example.com/users/99999
```

## 高级技巧

### 技巧 1：快速复制和修改

**场景**: 你需要发送多个相似的请求，只改变某些参数

**步骤**:

1. 拦截第一个请求
2. 修改参数
3. 发送请求
4. 当下一个相似的请求被拦截时，快速修改参数
5. 重复步骤 3-4

### 技巧 2：使用 JSON 格式化

**场景**: 你需要修改复杂的 JSON 数据

**步骤**:

1. 拦截请求
2. 在 Body 字段中粘贴 JSON 数据
3. 使用文本编辑器格式化 JSON
4. 复制格式化后的 JSON
5. 粘贴到 Body 字段
6. 发送请求

**示例**:

```json
// 原始（未格式化）
{"name":"John","age":30,"address":{"city":"New York","zip":"10001"}}

// 格式化后
{
  "name": "John",
  "age": 30,
  "address": {
    "city": "New York",
    "zip": "10001"
  }
}
```

### 技巧 3：测试边界条件

**场景**: 你想测试 API 如何处理边界条件

**步骤**:

1. 拦截请求
2. 修改参数为边界值
3. 发送请求
4. 观察 API 的响应

**示例 - 测试边界值**:

```
正常值: age=30
边界值: age=0, age=-1, age=999999, age=null
```

### 技巧 4：批量测试

**场景**: 你想快速测试多个不同的参数组合

**步骤**:

1. 打开测试页面
2. 点击"发送 5 个请求"按钮
3. 快速修改每个请求的参数
4. 观察 API 的响应

## 故障排除

### 问题 1：修改后的请求没有发送

**可能原因**:
- JSON 格式错误
- URL 无效
- Headers 格式错误

**解决方案**:
1. 检查 JSON 格式是否正确
2. 使用在线 JSON 验证工具验证
3. 查看浏览器控制台的错误信息

### 问题 2：某些请求没有被拦截

**可能原因**:
- 拦截器未启用
- 请求类型不支持（如 WebSocket）
- 浏览器安全策略限制

**解决方案**:
1. 检查拦截器开关是否启用
2. 查看浏览器控制台的错误信息
3. 尝试刷新页面

### 问题 3：修改 Headers 后请求失败

**可能原因**:
- 浏览器限制了某些 headers
- Headers 格式错误
- 服务器不接受修改后的 headers

**解决方案**:
1. 检查 Headers 格式是否正确
2. 查看浏览器控制台的错误信息
3. 尝试只修改非敏感的 headers

## 最佳实践

### 1. 始终备份原始请求信息

**建议**: 在修改请求前，记下原始的 URL、Headers 和 Body

```
原始请求:
URL: https://api.example.com/users/1
Headers: {"Authorization": "Bearer token123"}
Body: {}
```

### 2. 逐步修改

**建议**: 不要一次修改多个参数，逐步修改并测试

```
第 1 步: 修改 URL
第 2 步: 修改 Headers
第 3 步: 修改 Body
```

### 3. 记录测试结果

**建议**: 记录每个测试的结果，便于后续参考

```
测试 1: 修改用户 ID 为 999
结果: API 返回 404 错误 ✓

测试 2: 修改 token 为无效值
结果: API 返回 401 错误 ✓

测试 3: 修改 Content-Type 为 text/plain
结果: API 返回 400 错误 ✓
```

### 4. 使用有意义的测试数据

**建议**: 使用能够清楚表明测试意图的数据

```
不好: age=123
好: age=999 (测试边界值)

不好: name=test
好: name=<script>alert('xss')</script> (测试 XSS)
```

### 5. 定期检查浏览器日志

**建议**: 在修改请求时，定期检查浏览器控制台的日志

```
F12 → Console 标签 → 查看错误信息
```

### 6. 测试不同的场景

**建议**: 不仅测试成功的情况，也要测试失败的情况

```
成功场景: 有效的数据
失败场景: 无效的数据、缺失的字段、错误的类型
边界场景: 空值、极端值、特殊字符
```

### 7. 使用版本控制

**建议**: 如果你修改了扩展代码，使用 Git 管理版本

```bash
git init
git add .
git commit -m "Initial commit"
git tag v1.0.0
```

### 8. 定期更新

**建议**: 定期检查是否有新版本的扩展

```bash
# 检查更新
git pull origin main

# 重新加载扩展
chrome://extensions/ → 刷新按钮
```

## 📝 测试模板

### 基础测试模板

```
测试名称: _______________
测试日期: _______________
测试环境: _______________

原始请求:
- URL: _______________
- 方法: _______________
- Headers: _______________
- Body: _______________

修改内容:
- 修改项: _______________
- 修改前: _______________
- 修改后: _______________

测试结果:
- 预期结果: _______________
- 实际结果: _______________
- 是否通过: _______________

备注: _______________
```

## 🎯 常见测试场景清单

- [ ] 修改 API 参数
- [ ] 修改 Authorization token
- [ ] 修改 Content-Type
- [ ] 添加自定义 headers
- [ ] 修改 HTTP 方法
- [ ] 测试错误处理
- [ ] 测试边界条件
- [ ] 测试 XSS 防护
- [ ] 测试 CSRF 防护
- [ ] 测试速率限制

## 📚 相关资源

- [MDN - Fetch API](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API)
- [MDN - XMLHttpRequest](https://developer.mozilla.org/en-US/docs/Web/API/XMLHttpRequest)
- [MDN - HTTP Headers](https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers)
- [JSON 验证工具](https://jsonlint.com/)
- [HTTP 状态码](https://developer.mozilla.org/en-US/docs/Web/HTTP/Status)

---

**祝你测试愉快！** 🚀

如有任何问题，请参考其他文档或提交反馈。

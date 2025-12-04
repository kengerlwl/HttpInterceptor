// 注入脚本到页面上下文，以便拦截 fetch 和 XMLHttpRequest

console.log('[HttpInterceptor] content.js 已加载');

// 注入 injected.js 脚本
function injectScript() {
  try {
    const script = document.createElement('script');
    script.src = chrome.runtime.getURL('injected.js');
    script.onload = function() {
      console.log('[HttpInterceptor] injected.js 已注入');
      this.remove();
    };
    script.onerror = function() {
      console.error('[HttpInterceptor] injected.js 注入失败');
      this.remove();
    };
    (document.head || document.documentElement).appendChild(script);
  } catch (error) {
    console.error('[HttpInterceptor] 注入脚本出错:', error);
  }
}

// 如果 DOM 已经加载，立即注入
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', injectScript);
} else {
  injectScript();
}

// 监听来自 injected.js 的消息
window.addEventListener('message', function(event) {
  if (event.source !== window) return;
  
  if (event.data.type && event.data.type === 'HTTP_REQUEST_INTERCEPTED') {
    console.log('[HttpInterceptor] content.js 收到拦截请求:', event.data.payload);
    // 将拦截的请求转发给 background script
    chrome.runtime.sendMessage({
      type: 'REQUEST_INTERCEPTED',
      data: event.data.payload
    }, (response) => {
      if (chrome.runtime.lastError) {
        console.error('[HttpInterceptor] 发送消息出错:', chrome.runtime.lastError);
      }
    });
  }
  
  if (event.data.type && event.data.type === 'GET_INTERCEPTOR_STATUS') {
    // injected.js 请求获取拦截器状态
    chrome.storage.local.get(['interceptorEnabled'], (result) => {
      // 如果 storage 中没有值，默认为 false（不拦截）
      // 只有明确设置为 true 时才启用拦截
      const enabled = result.interceptorEnabled === true;
      console.log('[HttpInterceptor] 返回拦截器状态:', enabled, '(storage 值:', result.interceptorEnabled, ')');
      window.postMessage({
        type: 'TOGGLE_INTERCEPTOR',
        enabled: enabled
      }, '*');
    });
  }
});

// 监听来自 background script 的消息
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  console.log('[HttpInterceptor] content.js 收到 background 消息:', request.type);
  
  if (request.type === 'REQUEST_MODIFIED') {
    // 将修改后的请求转发给 injected.js
    window.postMessage({
      type: 'HTTP_REQUEST_MODIFIED',
      payload: request.data
    }, '*');
  }
  
  if (request.type === 'TOGGLE_INTERCEPTOR') {
    // 将拦截器状态转发给 injected.js
    console.log('[HttpInterceptor] 转发拦截器状态到 injected.js:', request.enabled);
    window.postMessage({
      type: 'TOGGLE_INTERCEPTOR',
      enabled: request.enabled
    }, '*');
  }
  
  if (request.type === 'UPDATE_TIMEOUT') {
    // 将超时设置转发给 injected.js
    console.log('[HttpInterceptor] 转发超时设置到 injected.js:', request.timeout, '秒');
    window.postMessage({
      type: 'UPDATE_TIMEOUT',
      timeout: request.timeout
    }, '*');
  }
  
  sendResponse({ success: true });
});

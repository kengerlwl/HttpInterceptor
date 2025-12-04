// 这个脚本运行在页面的上下文中，可以拦截 fetch 和 XMLHttpRequest

console.log('[HttpInterceptor] injected.js 已加载');

(function() {
  // 存储待处理的请求
  const pendingRequests = new Map();
  let requestId = 0;
  
  // 拦截器状态初始化为 false，等待从 storage 读取真实状态
  // 这样可以避免在状态加载完成前错误地拦截请求
  let interceptorEnabled = false;
  let isInitialized = false;
  
  // 超时时间（毫秒），默认 60 秒
  let requestTimeoutMs = 60000;
  
  // 请求 content script 获取当前拦截器状态
  window.postMessage({
    type: 'GET_INTERCEPTOR_STATUS'
  }, '*');

  // 拦截 fetch
  const originalFetch = window.fetch;
  window.fetch = function(...args) {
    // 每次都检查最新的拦截器状态
    if (!interceptorEnabled) {
      console.log('[HttpInterceptor] 拦截器已禁用，直接发送 fetch 请求');
      return originalFetch.apply(window, args);
    }

    const currentRequestId = ++window.__httpInterceptorRequestId || (window.__httpInterceptorRequestId = 1);
    
    // 解析请求信息
    const [resource, config] = args;
    const url = typeof resource === 'string' ? resource : resource.url;
    const method = (config?.method || 'GET').toUpperCase();
    const headers = config?.headers || {};
    const body = config?.body;

    const requestInfo = {
      id: currentRequestId,
      url,
      method,
      headers,
      body,
      type: 'fetch',
      timestamp: new Date().toISOString()
    };

    console.log('[HttpInterceptor] 拦截到 fetch 请求:', requestInfo);

    // 发送请求到 content script
    window.postMessage({
      type: 'HTTP_REQUEST_INTERCEPTED',
      payload: requestInfo
    }, '*');

    // 返回一个 Promise，等待用户确认修改
    return new Promise((resolve, reject) => {
      pendingRequests.set(currentRequestId, {
        resolve,
        reject,
        originalArgs: args,
        requestInfo,
        type: 'fetch'
      });

      // 设置超时，如果用户没有修改，则自动发送原始请求
      setTimeout(() => {
        if (pendingRequests.has(currentRequestId)) {
          const { resolve, originalArgs } = pendingRequests.get(currentRequestId);
          pendingRequests.delete(currentRequestId);
          console.log('[HttpInterceptor] fetch 请求超时 (' + (requestTimeoutMs / 1000) + '秒)，自动发送原始请求');
          resolve(originalFetch.apply(window, originalArgs));
        }
      }, requestTimeoutMs);
    });
  };

  // 拦截 XMLHttpRequest
  const originalOpen = XMLHttpRequest.prototype.open;
  const originalSend = XMLHttpRequest.prototype.send;
  const originalSetRequestHeader = XMLHttpRequest.prototype.setRequestHeader;

  XMLHttpRequest.prototype.open = function(method, url, ...rest) {
    this.__httpInterceptorMethod = method;
    this.__httpInterceptorUrl = url;
    this.__httpInterceptorHeaders = {};
    return originalOpen.apply(this, [method, url, ...rest]);
  };

  XMLHttpRequest.prototype.setRequestHeader = function(header, value) {
    if (!this.__httpInterceptorHeaders) {
      this.__httpInterceptorHeaders = {};
    }
    this.__httpInterceptorHeaders[header] = value;
    return originalSetRequestHeader.apply(this, arguments);
  };

  XMLHttpRequest.prototype.send = function(body) {
    // 每次都检查最新的拦截器状态，而不是使用 open 时保存的状态
    if (!interceptorEnabled) {
      console.log('[HttpInterceptor] 拦截器已禁用，直接发送 XHR 请求');
      return originalSend.apply(this, [body]);
    }

    const currentRequestId = ++window.__httpInterceptorRequestId || (window.__httpInterceptorRequestId = 1);
    
    const requestInfo = {
      id: currentRequestId,
      url: this.__httpInterceptorUrl,
      method: this.__httpInterceptorMethod || 'GET',
      headers: this.__httpInterceptorHeaders || {},
      body,
      type: 'xhr',
      timestamp: new Date().toISOString()
    };

    console.log('[HttpInterceptor] 拦截到 XHR 请求:', requestInfo);

    // 发送请求到 content script
    window.postMessage({
      type: 'HTTP_REQUEST_INTERCEPTED',
      payload: requestInfo
    }, '*');

    // 存储原始的 send 方法和 xhr 对象
    const xhrRef = this;
    pendingRequests.set(currentRequestId, {
      xhr: xhrRef,
      originalSend,
      requestInfo,
      headers: this.__httpInterceptorHeaders || {},
      type: 'xhr'
    });

    // 设置超时，如果用户没有修改，则自动发送原始请求
    setTimeout(() => {
      if (pendingRequests.has(currentRequestId)) {
        const { xhr, originalSend } = pendingRequests.get(currentRequestId);
        pendingRequests.delete(currentRequestId);
        console.log('[HttpInterceptor] XHR 请求超时 (' + (requestTimeoutMs / 1000) + '秒)，自动发送原始请求');
        originalSend.apply(xhr, [body]);
      }
    }, requestTimeoutMs);
  };

  // 监听来自 content script 的修改后的请求
  window.addEventListener('message', function(event) {
    if (event.source !== window) return;
    
    if (event.data.type === 'HTTP_REQUEST_MODIFIED') {
      const { id, url, method, headers, body, action } = event.data.payload;
      
      console.log('[HttpInterceptor] 收到修改后的请求:', { id, action });

      if (!pendingRequests.has(id)) {
        console.log('[HttpInterceptor] 请求 ID 不存在:', id);
        return;
      }

      const pending = pendingRequests.get(id);
      pendingRequests.delete(id);

      if (action === 'cancel') {
        // 取消请求
        console.log('[HttpInterceptor] 取消请求:', id);
        if (pending.reject) {
          pending.reject(new Error('Request cancelled by user'));
        }
        return;
      }

      if (pending.type === 'fetch') {
        // 发送修改后的 fetch 请求
        console.log('[HttpInterceptor] 发送修改后的 fetch 请求');
        const newConfig = {
          method,
          headers,
          body
        };
        if (!body) delete newConfig.body;
        
        pending.resolve(originalFetch(url, newConfig));
      } else if (pending.type === 'xhr') {
        // 发送修改后的 XMLHttpRequest
        console.log('[HttpInterceptor] 发送修改后的 XHR 请求');
        const xhr = pending.xhr;
        
        // 重新设置 headers
        for (const [key, value] of Object.entries(headers)) {
          originalSetRequestHeader.call(xhr, key, value);
        }
        
        originalSend.apply(xhr, [body]);
      }
    }

    // 监听启用/禁用拦截器的消息
    if (event.data.type === 'TOGGLE_INTERCEPTOR') {
      interceptorEnabled = event.data.enabled;
      isInitialized = true;
      console.log('[HttpInterceptor] 拦截器状态已更新:', interceptorEnabled ? '启用' : '禁用', '(初始化:', isInitialized, ')');
    }

    // 监听超时设置更新的消息
    if (event.data.type === 'UPDATE_TIMEOUT') {
      const newTimeout = event.data.timeout;
      if (typeof newTimeout === 'number' && newTimeout > 0) {
        requestTimeoutMs = newTimeout * 1000; // 转换为毫秒
        console.log('[HttpInterceptor] 超时设置已更新:', newTimeout, '秒 (' + requestTimeoutMs + '毫秒)');
      }
    }
  });

  console.log('[HttpInterceptor] 拦截器初始化完成');
})();

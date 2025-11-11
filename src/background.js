// Background Service Worker
// 管理请求拦截和转发

console.log('[HttpInterceptor] background.js 已加载');

const interceptedRequests = new Map();

// 监听来自 content script 的拦截请求
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.type === 'REQUEST_INTERCEPTED') {
    const requestId = request.data.id;
    
    console.log('[HttpInterceptor] background 收到拦截请求:', requestId);
    
    // 存储请求信息和发送者信息
    interceptedRequests.set(requestId, {
      data: request.data,
      tabId: sender.tab.id,
      frameId: sender.frameId
    });

    console.log('[HttpInterceptor] 当前待处理请求数:', interceptedRequests.size);

    // 打开 popup 窗口显示请求
    chrome.action.openPopup().catch(error => {
      console.log('[HttpInterceptor] popup 已打开或无法打开:', error);
    });
    
    sendResponse({ success: true });
  }
});

// 获取待处理的请求列表
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.type === 'GET_PENDING_REQUESTS') {
    const requests = Array.from(interceptedRequests.values()).map(item => item.data);
    console.log('[HttpInterceptor] 返回待处理请求列表，数量:', requests.length);
    sendResponse({ requests });
  }
});

// 处理修改后的请求
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.type === 'SEND_MODIFIED_REQUEST') {
    const requestId = request.requestId;
    
    console.log('[HttpInterceptor] 处理修改后的请求:', requestId, request.action);
    
    if (interceptedRequests.has(requestId)) {
      const { tabId, frameId } = interceptedRequests.get(requestId);
      
      console.log('[HttpInterceptor] 发送修改后的请求到 tab:', tabId);
      
      // 将修改后的请求发送回 content script
      chrome.tabs.sendMessage(tabId, {
        type: 'REQUEST_MODIFIED',
        data: {
          id: requestId,
          url: request.url,
          method: request.method,
          headers: request.headers,
          body: request.body,
          action: request.action
        }
      }, { frameId }, (response) => {
        if (chrome.runtime.lastError) {
          console.error('[HttpInterceptor] 发送消息到 tab 出错:', chrome.runtime.lastError);
        } else {
          console.log('[HttpInterceptor] 消息已发送到 tab');
        }
      });
      
      interceptedRequests.delete(requestId);
      sendResponse({ success: true });
    } else {
      console.warn('[HttpInterceptor] 请求 ID 不存在:', requestId);
      sendResponse({ success: false, error: 'Request not found' });
    }
  }
});

// 处理拦截器开关切换
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.type === 'TOGGLE_INTERCEPTOR') {
    const enabled = request.enabled;
    
    console.log('[HttpInterceptor] 切换拦截器状态:', enabled ? '启用' : '禁用');
    
    // 广播到所有标签页
    chrome.tabs.query({}, (tabs) => {
      tabs.forEach(tab => {
        chrome.tabs.sendMessage(tab.id, {
          type: 'TOGGLE_INTERCEPTOR',
          enabled: enabled
        }, (response) => {
          if (chrome.runtime.lastError) {
            // 忽略错误，某些标签页可能没有 content script
          }
        });
      });
    });
    
    sendResponse({ success: true });
  }
});

// Popup 脚本 - 管理 UI 和用户交互
let currentEditingRequest = null;
let interceptorEnabled = true;
let requestTimeout = 60; // 默认超时时间（秒）
const interceptedRequests = new Map();

// DOM 元素
const requestsList = document.getElementById('requestsList');
const editModal = document.getElementById('editModal');
const closeModalBtn = document.getElementById('closeModal');
const cancelBtn = document.getElementById('cancelBtn');
const resetBtn = document.getElementById('resetBtn');
const sendBtn = document.getElementById('sendBtn');
const enableInterceptor = document.getElementById('enableInterceptor');
const approveAllBtn = document.getElementById('approveAllBtn');

// 设置面板 DOM 元素
const settingsBtn = document.getElementById('settingsBtn');
const settingsModal = document.getElementById('settingsModal');
const closeSettingsModalBtn = document.getElementById('closeSettingsModal');
const timeoutInput = document.getElementById('timeoutInput');
const saveSettingsBtn = document.getElementById('saveSettingsBtn');
const resetSettingsBtn = document.getElementById('resetSettingsBtn');

// 初始化
document.addEventListener('DOMContentLoaded', () => {
    // 从 storage 读取拦截器状态和超时设置
    chrome.storage.local.get(['interceptorEnabled', 'requestTimeout'], (result) => {
        // 如果 storage 中没有值，默认为 false（不拦截）
        // 只有明确设置为 true 时才启用拦截
        interceptorEnabled = result.interceptorEnabled === true;
        enableInterceptor.checked = interceptorEnabled;
        
        // 读取超时设置，默认为 60 秒
        requestTimeout = result.requestTimeout || 60;
        timeoutInput.value = requestTimeout;
        
        console.log('[HttpInterceptor] popup 初始化，拦截器状态:', interceptorEnabled, '(storage 值:', result.interceptorEnabled, ')');
        console.log('[HttpInterceptor] popup 初始化，超时时间:', requestTimeout, '秒');
    });

    // 获取待处理的请求
    getPendingRequests();

    // 定期刷新请求列表
    setInterval(getPendingRequests, 1000);
});

// 获取待处理的请求
function getPendingRequests() {
    chrome.runtime.sendMessage({ type: 'GET_PENDING_REQUESTS' }, (response) => {
        if (chrome.runtime.lastError) {
            console.error('[HttpInterceptor] 获取请求列表出错:', chrome.runtime.lastError);
            return;
        }
        if (response) {
            if (Array.isArray(response.requests)) {
                console.log('[HttpInterceptor] popup 收到请求列表，数量:', response.requests.length);
                updateRequestsList(response.requests);
            } else if (response.requests === undefined) {
                console.warn('[HttpInterceptor] 响应中没有 requests 属性');
                updateRequestsList([]);
            } else {
                console.error('[HttpInterceptor] requests 不是数组:', response.requests);
                updateRequestsList([]);
            }
        } else {
            console.warn('[HttpInterceptor] 收到空响应');
            updateRequestsList([]);
        }
    });
}

// 更新请求列表
function updateRequestsList(requests) {
    // 防御性检查：确保 requests 是数组
    if (!Array.isArray(requests)) {
        console.error('[HttpInterceptor] 请求列表不是数组:', requests);
        requestsList.innerHTML = '<div class="empty-state"><p>请求列表格式错误</p></div>';
        return;
    }
    
    if (requests.length === 0) {
        requestsList.innerHTML = '<div class="empty-state"><p>等待请求...</p></div>';
        return;
    }

    requestsList.innerHTML = '';
    requests.forEach((request, index) => {
        try {
            const item = createRequestItem(request);
            if (item && item.parentNode !== requestsList) {
                requestsList.appendChild(item);
            }
        } catch (error) {
            console.error('[HttpInterceptor] 创建请求项出错 (索引 ' + index + '):', error);
        }
    });
}

// 创建请求项
function createRequestItem(request) {
    // 防御性检查：确保请求对象有必要的属性
    if (!request) {
        console.error('[HttpInterceptor] 请求对象为空');
        return document.createElement('div');
    }
    
    const item = document.createElement('div');
    const method = request.method || 'UNKNOWN';
    item.className = `request-item ${method.toLowerCase()}`;
    
    const time = request.timestamp ? new Date(request.timestamp).toLocaleTimeString('zh-CN') : '未知时间';
    const url = request.url || '(URL 缺失)';
    const urlDisplay = url.length > 60 ? url.substring(0, 60) + '...' : url;

    const requestId = request.id || 'unknown';
    item.innerHTML = `
        <div class="request-header">
            <span class="request-method">${escapeHtml(method)}</span>
            <span class="request-time">${time}</span>
        </div>
        <div class="request-url">${escapeHtml(urlDisplay)}</div>
        <div class="request-actions">
            <button class="btn-small btn-approve" data-id="${requestId}">通过</button>
            <button class="btn-small btn-edit" data-id="${requestId}">编辑</button>
            <button class="btn-small btn-delete" data-id="${requestId}">删除</button>
        </div>
    `;

    // 通过按钮
    item.querySelector('.btn-approve').addEventListener('click', (e) => {
        e.stopPropagation();
        approveRequest(request);
    });

    // 编辑按钮
    item.querySelector('.btn-edit').addEventListener('click', (e) => {
        e.stopPropagation();
        openEditModal(request);
    });

    // 删除按钮
    item.querySelector('.btn-delete').addEventListener('click', (e) => {
        e.stopPropagation();
        cancelRequest(request.id);
    });

    return item;
}

// 打开编辑模态框
function openEditModal(request) {
    if (!request) {
        console.error('[HttpInterceptor] 请求对象为空，无法打开编辑模态框');
        showMessage('请求对象无效', 'error');
        return;
    }
    
    currentEditingRequest = request;
    
    document.getElementById('editUrl').value = request.url || '';
    document.getElementById('editMethod').value = request.method || 'GET';
    
    try {
        document.getElementById('editHeaders').value = JSON.stringify(request.headers || {}, null, 2);
    } catch (e) {
        console.error('[HttpInterceptor] 序列化 headers 出错:', e);
        document.getElementById('editHeaders').value = JSON.stringify({}, null, 2);
    }

    try {
        if (typeof request.body === 'string') {
            document.getElementById('editBody').value = request.body;
        } else if (request.body) {
            document.getElementById('editBody').value = JSON.stringify(request.body, null, 2);
        } else {
            document.getElementById('editBody').value = '';
        }
    } catch (e) {
        console.error('[HttpInterceptor] 序列化 body 出错:', e);
        document.getElementById('editBody').value = '';
    }

    editModal.classList.add('show');
}

// 关闭编辑模态框
function closeEditModal() {
    editModal.classList.remove('show');
    currentEditingRequest = null;
}

// 发送修改后的请求
function sendModifiedRequest() {
    if (!currentEditingRequest) return;

    try {
        const url = document.getElementById('editUrl').value;
        const method = document.getElementById('editMethod').value;
        const headersStr = document.getElementById('editHeaders').value;
        const bodyStr = document.getElementById('editBody').value;

        let headers = {};
        if (headersStr.trim()) {
            headers = JSON.parse(headersStr);
        }

        let body = bodyStr.trim() ? bodyStr : undefined;

        chrome.runtime.sendMessage({
            type: 'SEND_MODIFIED_REQUEST',
            requestId: currentEditingRequest.id,
            url,
            method,
            headers,
            body,
            action: 'send'
        }, (response) => {
            if (response && response.success) {
                showMessage('请求已发送', 'success');
                closeEditModal();
                getPendingRequests();
            }
        });
    } catch (error) {
        showMessage('错误: ' + error.message, 'error');
    }
}

// 通过请求（不修改，直接发送原始请求）
function approveRequest(request) {
    chrome.runtime.sendMessage({
        type: 'SEND_MODIFIED_REQUEST',
        requestId: request.id,
        url: request.url,
        method: request.method,
        headers: request.headers,
        body: request.body,
        action: 'send'
    }, (response) => {
        if (response && response.success) {
            showMessage('请求已通过', 'success');
            getPendingRequests();
        }
    });
}

// 一键通过所有请求
function approveAllRequests() {
    chrome.runtime.sendMessage({ type: 'GET_PENDING_REQUESTS' }, (response) => {
        if (chrome.runtime.lastError) {
            console.error('[HttpInterceptor] 获取请求列表出错:', chrome.runtime.lastError);
            return;
        }
        if (response && response.requests && response.requests.length > 0) {
            const requests = response.requests;
            let approvedCount = 0;
            
            // 批量通过所有请求
            requests.forEach((request, index) => {
                setTimeout(() => {
                    chrome.runtime.sendMessage({
                        type: 'SEND_MODIFIED_REQUEST',
                        requestId: request.id,
                        url: request.url,
                        method: request.method,
                        headers: request.headers,
                        body: request.body,
                        action: 'send'
                    }, (response) => {
                        if (response && response.success) {
                            approvedCount++;
                            if (approvedCount === requests.length) {
                                showMessage(`已通过 ${approvedCount} 个请求`, 'success');
                                getPendingRequests();
                            }
                        }
                    });
                }, index * 50); // 每个请求间隔50ms，避免并发问题
            });
        } else {
            showMessage('没有待处理的请求', 'error');
        }
    });
}

// 取消请求
function cancelRequest(requestId) {
    chrome.runtime.sendMessage({
        type: 'SEND_MODIFIED_REQUEST',
        requestId,
        action: 'cancel'
    }, (response) => {
        if (response && response.success) {
            showMessage('请求已取消', 'success');
            getPendingRequests();
        }
    });
}

// 重置表单
function resetForm() {
    if (currentEditingRequest) {
        openEditModal(currentEditingRequest);
    }
}

// 显示消息
function showMessage(message, type) {
    const messageDiv = document.createElement('div');
    messageDiv.className = `${type}-message`;
    messageDiv.textContent = message;
    
    const container = document.querySelector('.modal-body') || document.querySelector('.container');
    container.insertBefore(messageDiv, container.firstChild);

    setTimeout(() => {
        messageDiv.remove();
    }, 3000);
}

// 转义 HTML
function escapeHtml(text) {
    const map = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    };
    return text.replace(/[&<>"']/g, m => map[m]);
}

// 事件监听
closeModalBtn.addEventListener('click', closeEditModal);
cancelBtn.addEventListener('click', () => {
    if (currentEditingRequest) {
        cancelRequest(currentEditingRequest.id);
    }
});
resetBtn.addEventListener('click', resetForm);
sendBtn.addEventListener('click', sendModifiedRequest);

// 一键通过所有按钮
approveAllBtn.addEventListener('click', () => {
    approveAllRequests();
});

// 拦截器开关
enableInterceptor.addEventListener('change', (e) => {
    interceptorEnabled = e.target.checked;
    chrome.storage.local.set({ interceptorEnabled });
    
    console.log('[HttpInterceptor] 拦截器已' + (interceptorEnabled ? '启用' : '禁用'));
    
    // 通知 background script 更新所有标签页的拦截器状态
    chrome.runtime.sendMessage({
        type: 'TOGGLE_INTERCEPTOR',
        enabled: interceptorEnabled
    }, (response) => {
        if (chrome.runtime.lastError) {
            console.error('[HttpInterceptor] 切换拦截器状态出错:', chrome.runtime.lastError);
        } else {
            console.log('[HttpInterceptor] 拦截器状态已更新');
        }
    });
});

// 点击模态框外部关闭
editModal.addEventListener('click', (e) => {
    if (e.target === editModal) {
        closeEditModal();
    }
});

// 一键通过所有按钮
approveAllBtn.addEventListener('click', () => {
    approveAllRequests();
});

// 键盘快捷键
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        closeEditModal();
        closeSettingsModal();
    }
});

// 设置面板事件处理
function openSettingsModal() {
    timeoutInput.value = requestTimeout;
    settingsModal.classList.add('show');
}

function closeSettingsModal() {
    settingsModal.classList.remove('show');
}

function saveSettings() {
    const newTimeout = parseInt(timeoutInput.value, 10);
    
    // 验证输入
    if (isNaN(newTimeout) || newTimeout < 5 || newTimeout > 300) {
        showMessage('超时时间必须在 5-300 秒之间', 'error');
        return;
    }
    
    requestTimeout = newTimeout;
    
    // 保存到 storage
    chrome.storage.local.set({ requestTimeout: newTimeout }, () => {
        console.log('[HttpInterceptor] 超时设置已保存:', newTimeout, '秒');
        showMessage('设置已保存', 'success');
        closeSettingsModal();
        
        // 通知所有标签页更新超时设置
        chrome.tabs.query({}, (tabs) => {
            tabs.forEach(tab => {
                chrome.tabs.sendMessage(tab.id, {
                    type: 'UPDATE_TIMEOUT',
                    timeout: newTimeout
                }, (response) => {
                    if (chrome.runtime.lastError) {
                        // 忽略错误，某些标签页可能没有 content script
                    }
                });
            });
        });
    });
}

function resetSettings() {
    requestTimeout = 60;
    timeoutInput.value = 60;
    chrome.storage.local.set({ requestTimeout: 60 }, () => {
        console.log('[HttpInterceptor] 超时设置已恢复默认值: 60 秒');
        showMessage('已恢复默认设置', 'success');
        
        // 通知所有标签页更新超时设置
        chrome.tabs.query({}, (tabs) => {
            tabs.forEach(tab => {
                chrome.tabs.sendMessage(tab.id, {
                    type: 'UPDATE_TIMEOUT',
                    timeout: 60
                }, (response) => {
                    if (chrome.runtime.lastError) {
                        // 忽略错误，某些标签页可能没有 content script
                    }
                });
            });
        });
    });
}

// 设置面板按钮事件
settingsBtn.addEventListener('click', openSettingsModal);
closeSettingsModalBtn.addEventListener('click', closeSettingsModal);
saveSettingsBtn.addEventListener('click', saveSettings);
resetSettingsBtn.addEventListener('click', resetSettings);

// 点击设置模态框外部关闭
settingsModal.addEventListener('click', (e) => {
    if (e.target === settingsModal) {
        closeSettingsModal();
    }
});

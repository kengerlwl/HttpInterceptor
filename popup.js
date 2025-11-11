// Popup 脚本 - 管理 UI 和用户交互
let currentEditingRequest = null;
let interceptorEnabled = true;
const interceptedRequests = new Map();

// DOM 元素
const requestsList = document.getElementById('requestsList');
const editModal = document.getElementById('editModal');
const closeModalBtn = document.getElementById('closeModal');
const cancelBtn = document.getElementById('cancelBtn');
const resetBtn = document.getElementById('resetBtn');
const sendBtn = document.getElementById('sendBtn');
const enableInterceptor = document.getElementById('enableInterceptor');

// 初始化
document.addEventListener('DOMContentLoaded', () => {
    // 从 storage 读取拦截器状态
    chrome.storage.local.get(['interceptorEnabled'], (result) => {
        interceptorEnabled = result.interceptorEnabled !== false;
        enableInterceptor.checked = interceptorEnabled;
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
        if (response && response.requests) {
            console.log('[HttpInterceptor] popup 收到请求列表，数量:', response.requests.length);
            updateRequestsList(response.requests);
        }
    });
}

// 更新请求列表
function updateRequestsList(requests) {
    if (requests.length === 0) {
        requestsList.innerHTML = '<div class="empty-state"><p>等待请求...</p></div>';
        return;
    }

    requestsList.innerHTML = '';
    requests.forEach(request => {
        const item = createRequestItem(request);
        requestsList.appendChild(item);
    });
}

// 创建请求项
function createRequestItem(request) {
    const item = document.createElement('div');
    item.className = `request-item ${request.method.toLowerCase()}`;
    
    const time = new Date(request.timestamp).toLocaleTimeString('zh-CN');
    const urlDisplay = request.url.length > 60 ? request.url.substring(0, 60) + '...' : request.url;

    item.innerHTML = `
        <div class="request-header">
            <span class="request-method">${request.method}</span>
            <span class="request-time">${time}</span>
        </div>
        <div class="request-url">${escapeHtml(urlDisplay)}</div>
        <div class="request-actions">
            <button class="btn-small btn-edit" data-id="${request.id}">编辑</button>
            <button class="btn-small btn-delete" data-id="${request.id}">删除</button>
        </div>
    `;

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
    currentEditingRequest = request;
    
    document.getElementById('editUrl').value = request.url;
    document.getElementById('editMethod').value = request.method;
    
    try {
        document.getElementById('editHeaders').value = JSON.stringify(request.headers, null, 2);
    } catch (e) {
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

// 键盘快捷键
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        closeEditModal();
    }
});

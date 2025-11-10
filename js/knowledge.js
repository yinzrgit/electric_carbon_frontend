// API 基础配置
const API_BASE_URL = 'http://localhost:5000/api';

// 通用工具函数
function getToken() {
    return localStorage.getItem('token');
}

function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('username');
    window.location.href = 'index.html';
    
    // 显示退出提示
    showToast('已成功退出系统');
}

function backToDashboard() {
    window.location.href = 'dashboard.html';
}

// 打开知识图谱页面
function openKnowledgeGraph() {
    window.location.href = 'knowledge-graph.html';
}

// 检查登录状态
function checkLogin() {
    const token = getToken();
    if (!token) {
        window.location.href = 'index.html';
        return false;
    }
    
    // 显示欢迎信息
    const username = localStorage.getItem('username') || '用户';
    const welcomeElement = document.getElementById('welcomeMessage');
    if (welcomeElement) {
        welcomeElement.textContent = `欢迎回来，${username}`;
    }
    return true;
}

// 显示提示消息
function showToast(message, type = 'info') {
    // 创建toast元素
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.textContent = message;
    
    // 添加到页面
    document.body.appendChild(toast);
    
    // 显示动画
    setTimeout(() => {
        toast.classList.add('show');
    }, 10);
    
    // 自动隐藏
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => {
            document.body.removeChild(toast);
        }, 300);
    }, 3000);
}

// API 请求封装
async function apiRequest(endpoint, options = {}) {
    const token = getToken();
    const config = {
        headers: {
            'Content-Type': 'application/json',
            ...(token && { 'Authorization': `Bearer ${token}` })
        },
        ...options
    };
    
    try {
        const response = await fetch(`${API_BASE_URL}${endpoint}`, config);
        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.message || '请求失败');
        }
        
        return data;
    } catch (error) {
        console.error('API请求错误:', error);
        throw error;
    }
}

// 添加消息到聊天界面
function addMessage(message, isUser = false, source = null) {
    const messagesContainer = document.getElementById('chatMessages');
    const messageDiv = document.createElement('div');
    messageDiv.className = isUser ? 'user-message' : 'bot-message';
    
    // 添加头像
    const avatar = document.createElement('div');
    avatar.className = 'message-avatar';
    avatar.innerHTML = isUser ? 
        '<i class="fas fa-user"></i>' : 
        '<i class="fas fa-robot"></i>';
    messageDiv.appendChild(avatar);
    
    // 添加消息内容容器
    const contentDiv = document.createElement('div');
    contentDiv.className = 'message-content';
    
    // 添加消息文本
    const messageText = document.createElement('p');
    messageText.textContent = message;
    contentDiv.appendChild(messageText);
    
    // 添加来源信息（仅对机器人消息）
    if (!isUser && source) {
        const sourceInfo = document.createElement('div');
        sourceInfo.className = 'message-source';
        sourceInfo.style.cssText = `
            font-size: 0.75em;
            margin-top: 8px;
            padding: 4px 10px;
            border-radius: 12px;
            display: inline-block;
            font-weight: 600;
            letter-spacing: 0.5px;
        `;
        
        if (source === 'dify_chat') {
            sourceInfo.innerHTML = '<i class="fas fa-brain" style="margin-right: 5px;"></i>Dify智能助手';
            sourceInfo.style.background = '#d4edda';
            sourceInfo.style.color = '#155724';
            sourceInfo.style.border = '1px solid #c3e6cb';
        } else if (source === 'local_knowledge') {
            sourceInfo.innerHTML = '<i class="fas fa-book" style="margin-right: 5px;"></i>本地知识库';
            sourceInfo.style.background = '#fff3cd';
            sourceInfo.style.color = '#856404';
            sourceInfo.style.border = '1px solid #ffeaa7';
        }
        
        contentDiv.appendChild(sourceInfo);
    }
    
    // 添加时间戳
    const timestamp = document.createElement('small');
    timestamp.className = 'message-time';
    const now = new Date();
    timestamp.textContent = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
    contentDiv.appendChild(timestamp);
    
    messageDiv.appendChild(contentDiv);
    
    // 添加消息到容器并使用淡入动画
    messageDiv.style.opacity = '0';
    messagesContainer.appendChild(messageDiv);
    
    // 滚动到底部
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
    
    // 淡入动画
    setTimeout(() => {
        messageDiv.style.opacity = '1';
        messageDiv.style.transform = 'translateY(0)';
    }, 10);
    
    return messageDiv;
}

// 创建流式消息容器
function createStreamingMessage(source = null) {
    const messagesContainer = document.getElementById('chatMessages');
    const messageDiv = document.createElement('div');
    messageDiv.className = 'bot-message streaming-message';
    
    // 添加头像
    const avatar = document.createElement('div');
    avatar.className = 'message-avatar';
    avatar.innerHTML = '<i class="fas fa-robot"></i>';
    messageDiv.appendChild(avatar);
    
    // 添加消息内容容器
    const contentDiv = document.createElement('div');
    contentDiv.className = 'message-content';
    
    // 添加消息文本容器
    const messageText = document.createElement('p');
    messageText.className = 'streaming-text';
    messageText.textContent = '';
    contentDiv.appendChild(messageText);
    
    // 添加光标指示器
    const cursor = document.createElement('span');
    cursor.className = 'streaming-cursor';
    cursor.textContent = '|';
    cursor.style.cssText = `
        animation: blink 1s infinite;
        color: #007bff;
        font-weight: bold;
    `;
    messageText.appendChild(cursor);
    
    // 添加来源信息（如果有）
    if (source) {
        const sourceInfo = document.createElement('div');
        sourceInfo.className = 'message-source';
        sourceInfo.style.cssText = `
            font-size: 0.75em;
            margin-top: 8px;
            padding: 4px 10px;
            border-radius: 12px;
            display: inline-block;
            font-weight: 600;
            letter-spacing: 0.5px;
        `;
        
        if (source === 'dify_chat') {
            sourceInfo.innerHTML = '<i class="fas fa-brain" style="margin-right: 5px;"></i>Dify智能助手';
            sourceInfo.style.background = '#d4edda';
            sourceInfo.style.color = '#155724';
            sourceInfo.style.border = '1px solid #c3e6cb';
        } else if (source === 'local_knowledge') {
            sourceInfo.innerHTML = '<i class="fas fa-book" style="margin-right: 5px;"></i>本地知识库';
            sourceInfo.style.background = '#fff3cd';
            sourceInfo.style.color = '#856404';
            sourceInfo.style.border = '1px solid #ffeaa7';
        }
        
        contentDiv.appendChild(sourceInfo);
    }
    
    // 添加时间戳
    const timestamp = document.createElement('small');
    timestamp.className = 'message-time';
    const now = new Date();
    timestamp.textContent = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
    contentDiv.appendChild(timestamp);
    
    messageDiv.appendChild(contentDiv);
    
    // 添加消息到容器
    messagesContainer.appendChild(messageDiv);
    
    // 滚动到底部
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
    
    return {
        messageDiv,
        textElement: messageText,
        cursor
    };
}

// 更新流式消息内容
function updateStreamingMessage(streamingMessage, content) {
    const { textElement, cursor } = streamingMessage;
    
    // 初始化累积内容
    if (!streamingMessage.accumulatedContent) {
        streamingMessage.accumulatedContent = '';
    }
    
    // 累积内容
    streamingMessage.accumulatedContent += content;
    
    // 移除光标
    cursor.remove();
    
    // 渲染Markdown内容
    try {
        const htmlContent = marked.parse(streamingMessage.accumulatedContent);
        textElement.innerHTML = htmlContent;
    } catch (e) {
        // 如果Markdown解析失败，使用纯文本
        textElement.textContent = streamingMessage.accumulatedContent;
    }
    
    // 重新添加光标
    textElement.appendChild(cursor);
    
    // 滚动到底部
    const messagesContainer = document.getElementById('chatMessages');
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
}

// 完成流式消息
function finishStreamingMessage(streamingMessage) {
    const { textElement, cursor } = streamingMessage;
    
    // 移除光标
    cursor.remove();
    
    // 最终渲染Markdown内容
    if (streamingMessage.accumulatedContent) {
        try {
            const htmlContent = marked.parse(streamingMessage.accumulatedContent);
            textElement.innerHTML = htmlContent;
        } catch (e) {
            // 如果Markdown解析失败，使用纯文本
            textElement.textContent = streamingMessage.accumulatedContent;
        }
    }
}

// 流式发送问题
async function sendQuestionStream(question) {
    if (!question.trim()) return;
    
    // 添加用户消息
    addMessage(question, true);
    
    // 清空输入框
    const input = document.getElementById('questionInput');
    input.value = '';
    
    try {
        const token = getToken();
        const response = await fetch(`${API_BASE_URL}/knowledge/qa/stream`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ question })
        });
        
        if (!response.ok) {
            throw new Error('网络请求失败');
        }
        
        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let streamingMessage = null;
        let buffer = '';
        
        while (true) {
            const { done, value } = await reader.read();
            
            if (done) break;
            
            buffer += decoder.decode(value, { stream: true });
            const lines = buffer.split('\n');
            buffer = lines.pop(); // 保留最后一个不完整的行
            
            for (const line of lines) {
                if (line.startsWith('data: ')) {
                    try {
                        const data = JSON.parse(line.slice(6));
                        
                        if (data.type === 'start') {
                            // 创建流式消息容器
                            streamingMessage = createStreamingMessage(data.source);
                        } else if (data.type === 'chunk' && streamingMessage) {
                            // 更新流式消息内容
                            updateStreamingMessage(streamingMessage, data.content);
                        } else if (data.type === 'end' && streamingMessage) {
                            // 完成流式消息
                            finishStreamingMessage(streamingMessage);
                        }
                    } catch (e) {
                        console.error('解析流式数据错误:', e);
                    }
                }
            }
        }
        
    } catch (error) {
        console.error('流式请求错误:', error);
        addMessage('抱歉，处理您的问题时出现错误：' + error.message, false);
    }
}

// 发送问题（非流式，保留作为备选）
async function sendQuestion(question) {
    if (!question.trim()) return;
    
    // 添加用户消息
    addMessage(question, true);
    
    // 清空输入框
    const input = document.getElementById('questionInput');
    input.value = '';
    
    // 显示"正在输入"指示器
    const typingIndicator = document.createElement('div');
    typingIndicator.className = 'typing-indicator bot-message';
    typingIndicator.innerHTML = `
        <div class="message-avatar"><i class="fas fa-robot"></i></div>
        <div class="message-content">
            <div class="typing-dots">
                <span></span><span></span><span></span>
            </div>
        </div>
    `;
    document.getElementById('chatMessages').appendChild(typingIndicator);
    document.getElementById('chatMessages').scrollTop = document.getElementById('chatMessages').scrollHeight;
    
    try {
        const response = await apiRequest('/knowledge/qa', {
            method: 'POST',
            body: JSON.stringify({ question })
        });
        
        // 移除"正在输入"指示器
        typingIndicator.remove();
        
        if (response.success) {
            // 添加回答消息，包含来源信息
            addMessage(response.result.answer, false, response.result.source);
        }
    } catch (error) {
        // 移除"正在输入"指示器
        typingIndicator.remove();
        addMessage('抱歉，处理您的问题时出现错误：' + error.message, false);
    }
}

// 快速提问功能
function askQuestion(question) {
    const input = document.getElementById('questionInput');
    input.value = question;
    sendQuestionStream(question);
}

// 问题表单提交
document.getElementById('questionForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const question = document.getElementById('questionInput').value;
    const submitBtn = e.target.querySelector('.send-btn');
    
    if (!question.trim()) {
        showToast('请输入您的问题', 'warning');
        return;
    }
    
    // 显示加载状态
    const originalHTML = submitBtn.innerHTML;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i>';
    submitBtn.disabled = true;
    
    try {
        await sendQuestionStream(question);
    } finally {
        submitBtn.innerHTML = originalHTML;
        submitBtn.disabled = false;
    }
});

// 回车键发送消息
document.getElementById('questionInput').addEventListener('keypress', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        document.getElementById('questionForm').dispatchEvent(new Event('submit'));
    }
});

// 侧边栏切换
const toggleSidebarBtn = document.getElementById('toggleSidebar');
if (toggleSidebarBtn) {
    toggleSidebarBtn.addEventListener('click', () => {
        document.querySelector('.knowledge-container').classList.toggle('sidebar-collapsed');
        const btn = document.getElementById('toggleSidebar');
        if (btn.innerHTML.includes('angle-right')) {
            btn.innerHTML = '<i class="fas fa-angle-left"></i>';
        } else {
            btn.innerHTML = '<i class="fas fa-angle-right"></i>';
        }
    });
}

// 页面加载时执行
document.addEventListener('DOMContentLoaded', () => {
    if (!checkLogin()) {
        return;
    }
    
    // 添加欢迎消息
    setTimeout(() => {
        addMessage('您好！我是电碳知识库助手，请问有什么可以帮助您的？', false);
    }, 500);
});

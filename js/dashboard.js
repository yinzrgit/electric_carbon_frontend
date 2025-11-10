// API 基础配置
const API_BASE_URL = 'http://localhost:5000/api';

// 通用工具函数
function getToken() {
    return localStorage.getItem('token');
}

function getUsername() {
    return localStorage.getItem('username');
}

function logout() {
    localStorage.removeItem('token');
    window.location.href = 'index.html';
}

// 检查登录状态
function checkLogin() {
    const token = getToken();
    if (!token) {
        window.location.href = 'index.html';
        return false;
    }
    return true;
}

// 显示用户名
function displayUsername() {
    const username = getUsername();
    const usernameDisplay = document.getElementById('username-display');
    if (usernameDisplay && username) {
        usernameDisplay.textContent = `欢迎，${username}`;
    }
}

// 打开知识库模块
function openKnowledgeModule() {
    window.location.href = 'knowledge.html';
}

// 打开文档管理模块
function openDocumentsModule() {
    window.location.href = 'documents.html';
}

// 打开电碳工具模块
function openCarbonToolsModule() {
    window.location.href = 'carbon-tools.html';
}

// 页面加载时执行
document.addEventListener('DOMContentLoaded', () => {
    if (!checkLogin()) {
        return;
    }
    
    displayUsername();
});

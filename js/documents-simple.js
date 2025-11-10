// 电碳知识库 JavaScript
const API_BASE_URL = 'http://localhost:5000/api';
let currentDocuments = [];
let currentCategories = [];
let currentPage = 1;
let token = null;

// 添加请求拦截器处理错误
function handleFetchError(error) {
    console.error('Fetch error details:', error);
    if (error.name === 'TypeError' && error.message.includes('Failed to fetch')) {
        return new Error('无法连接到服务器，请检查服务器是否运行在 http://localhost:5000');
    }
    return error;
}

// 工具函数
function formatFileSize(bytes) {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

function formatDate(dateString) {
    if (!dateString) return '-';
    const date = new Date(dateString);
    return date.toLocaleDateString('zh-CN', { 
        year: 'numeric', 
        month: '2-digit', 
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
    });
}

function getFileIcon(filename) {
    const ext = filename.split('.').pop().toLowerCase();
    const iconMap = {
        'pdf': '-pdf',
        'doc': '-word',
        'docx': '-word',
        'xls': '-excel',
        'xlsx': '-excel',
        'txt': '-alt',
        'jpg': '-image',
        'jpeg': '-image',
        'png': '-image'
    };
    return iconMap[ext] || '';
}

function getCategoryName(categoryId) {
    const category = currentCategories.find(c => c.id === categoryId);
    return category ? category.name : '未分类';
}

// 通知函数
function showToast(message, type = 'info') {
    const toastId = 'toast-' + Date.now();
    const toastHtml = `
        <div class="toast align-items-center text-white bg-${type} border-0" role="alert" id="${toastId}">
            <div class="d-flex">
                <div class="toast-body">${message}</div>
                <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button>
            </div>
        </div>
    `;
    
    let toastContainer = document.getElementById('toastContainer');
    if (!toastContainer) {
        toastContainer = document.createElement('div');
        toastContainer.id = 'toastContainer';
        toastContainer.className = 'toast-container position-fixed bottom-0 end-0 p-3';
        document.body.appendChild(toastContainer);
    }
    
    toastContainer.insertAdjacentHTML('beforeend', toastHtml);
    const toastElement = document.getElementById(toastId);
    const toast = new bootstrap.Toast(toastElement);
    toast.show();
    
    toastElement.addEventListener('hidden.bs.toast', function() {
        toastElement.remove();
    });
}

function showSuccess(message) {
    showToast(message, 'success');
}

function showError(message) {
    showToast(message, 'danger');
}

function showInfo(message) {
    showToast(message, 'info');
}

// 加载状态
function showLoading() {
    let loadingElement = document.getElementById('loadingIndicator');
    if (!loadingElement) {
        loadingElement = document.createElement('div');
        loadingElement.id = 'loadingIndicator';
        loadingElement.className = 'position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center bg-white bg-opacity-75';
        loadingElement.style.zIndex = '9999';
        loadingElement.innerHTML = `
            <div class="text-center">
                <div class="spinner-border text-primary" style="width: 3rem; height: 3rem;"></div>
                <p class="mt-2 text-muted">正在加载...</p>
            </div>
        `;
        document.body.appendChild(loadingElement);
    }
    loadingElement.style.display = 'flex';
}

function hideLoading() {
    const loadingElement = document.getElementById('loadingIndicator');
    if (loadingElement) {
        loadingElement.style.display = 'none';
    }
}

// 获取Token
async function ensureToken() {
    if (token) return true;
    
    // 先尝试从localStorage获取
    token = localStorage.getItem('token');
    if (token) {
        console.log('从localStorage恢复token');
        return true;
    }
    
    try {
        console.log('尝试登录获取token...');
        const response = await fetch(`${API_BASE_URL}/login`, {
            method: 'POST',
            headers: { 
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            },
            mode: 'cors',
            body: JSON.stringify({
                username: 'admin',
                password: 'admin123'
            })
        });
        
        if (!response.ok) {
            throw new Error(`登录请求失败: ${response.status} ${response.statusText}`);
        }
        
        const result = await response.json();
        if (result.success) {
            token = result.token;
            localStorage.setItem('token', token);
            console.log('Token获取成功');
            return true;
        } else {
            throw new Error(result.message || '登录失败');
        }
    } catch (error) {
        console.error('获取Token失败:', error);
        const handledError = handleFetchError(error);
        showError('认证失败: ' + handledError.message);
        return false;
    }
}

// 数据加载函数
async function loadCategories() {
    try {
        console.log('加载分类数据...');
        const response = await fetch(`${API_BASE_URL}/documents/categories`, {
            method: 'GET',
            headers: { 
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            },
            mode: 'cors'
        });
        
        if (!response.ok) {
            throw new Error(`分类API失败: ${response.status} ${response.statusText}`);
        }
        
        const result = await response.json();
        if (result.success) {
            currentCategories = result.result;
            updateCategorySelect();
            updateCategoryFilter();
            console.log(`成功加载${currentCategories.length}个分类`);
        } else {
            throw new Error(result.message || '获取分类数据失败');
        }
    } catch (error) {
        console.error('加载分类失败:', error);
        const handledError = handleFetchError(error);
        throw handledError;
    }
}

async function loadDocuments(page = 1) {
    try {
        const categoryId = document.getElementById('categoryFilter')?.value || '';
        const search = document.getElementById('searchInput')?.value || '';
        
        let url = `${API_BASE_URL}/documents?page=${page}&per_page=10`;
        if (categoryId) url += `&category_id=${categoryId}`;
        if (search) url += `&search=${encodeURIComponent(search)}`;
        
        const response = await fetch(url, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        
        const result = await response.json();
        if (result.success) {
            currentDocuments = result.result.documents;
            currentPage = result.result.page;
            renderDocuments();
            renderPagination(result.result);
        }
    } catch (error) {
        console.error('加载文档失败:', error);
        throw error;
    }
}

async function loadStats() {
    try {
        const response = await fetch(`${API_BASE_URL}/documents/stats`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        
        const result = await response.json();
        if (result.success) {
            const stats = result.result;
            const totalDocsEl = document.getElementById('totalDocs');
            const totalCategoriesEl = document.getElementById('totalCategories');
            const totalSizeEl = document.getElementById('totalSize');
            
            if (totalDocsEl) totalDocsEl.textContent = stats.total_documents;
            if (totalCategoriesEl) totalCategoriesEl.textContent = stats.total_categories;
            if (totalSizeEl) totalSizeEl.textContent = formatFileSize(stats.total_size);
        }
    } catch (error) {
        console.error('加载统计失败:', error);
        throw error;
    }
}

// 渲染函数
function renderDocuments() {
    const container = document.getElementById('documentsContainer');
    if (!container) return;
    
    const countEl = document.getElementById('documentCount');
    if (countEl) countEl.textContent = currentDocuments.length;
    
    if (currentDocuments.length === 0) {
        container.innerHTML = `
            <div class="text-center py-5">
                <i class="fas fa-folder-open fa-4x text-muted mb-3"></i>
                <h4 class="text-muted mb-2">暂无文档</h4>
                <p class="text-muted">开始上传您的第一个文档吧！</p>
            </div>
        `;
        return;
    }
    
    container.innerHTML = `
        <div class="list-group list-group-flush">
            ${currentDocuments.map(doc => `
                <div class="list-group-item list-group-item-action border-0 py-3">
                    <div class="row align-items-center">
                        <div class="col-md-5">
                            <div class="d-flex align-items-center">
                                <div class="flex-shrink-0 me-3">
                                    <i class="fas fa-file${getFileIcon(doc.original_filename)} fa-2x text-primary"></i>
                                </div>
                                <div class="flex-grow-1">
                                    <h6 class="mb-1 fw-bold">${doc.title || doc.original_filename}</h6>
                                    <small class="text-muted">${doc.original_filename}</small>
                                </div>
                            </div>
                        </div>
                        <div class="col-md-4">
                            <div class="mb-1">
                                <span class="badge bg-light text-dark border">
                                    <i class="fas fa-folder me-1"></i>${getCategoryName(doc.category_id)}
                                </span>
                            </div>
                            <div class="d-flex flex-wrap gap-1">
                                ${doc.tags && doc.tags.length > 0 ? doc.tags.slice(0, 3).map(tag => 
                                    `<span class="badge bg-info bg-opacity-25 text-info">#${tag}</span>`
                                ).join('') : '<small class="text-muted">无标签</small>'}
                            </div>
                        </div>
                        <div class="col-md-3">
                            <div class="text-end">
                                <div class="mb-2">
                                    <small class="text-muted d-block">${formatFileSize(doc.file_size)}</small>
                                    <small class="text-muted">${formatDate(doc.upload_time)}</small>
                                </div>
                                <div class="btn-group btn-group-sm">
                                    <button class="btn btn-outline-primary" onclick="viewDocument('${doc.id}')" title="查看">
                                        <i class="fas fa-eye"></i>
                                    </button>
                                    <button class="btn btn-outline-success" onclick="downloadDocument('${doc.id}')" title="下载">
                                        <i class="fas fa-download"></i>
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            `).join('')}
        </div>
    `;
}

function renderPagination(pageInfo) {
    const container = document.getElementById('pagination');
    if (!container || pageInfo.total_pages <= 1) {
        if (container) container.innerHTML = '';
        return;
    }
    
    let html = '';
    
    // 上一页
    html += `
        <li class="page-item ${pageInfo.page <= 1 ? 'disabled' : ''}">
            <a class="page-link" href="#" onclick="loadDocuments(${pageInfo.page - 1}); return false;">上一页</a>
        </li>
    `;
    
    // 页码
    for (let i = 1; i <= Math.min(pageInfo.total_pages, 5); i++) {
        html += `
            <li class="page-item ${i === pageInfo.page ? 'active' : ''}">
                <a class="page-link" href="#" onclick="loadDocuments(${i}); return false;">${i}</a>
            </li>
        `;
    }
    
    // 下一页
    html += `
        <li class="page-item ${pageInfo.page >= pageInfo.total_pages ? 'disabled' : ''}">
            <a class="page-link" href="#" onclick="loadDocuments(${pageInfo.page + 1}); return false;">下一页</a>
        </li>
    `;
    
    container.innerHTML = html;
}

function updateCategorySelect() {
    const select = document.getElementById('categorySelect');
    if (!select) return;
    
    select.innerHTML = '<option value="">请选择分类</option>';
    currentCategories.forEach(cat => {
        select.innerHTML += `<option value="${cat.id}">${cat.name}</option>`;
    });
}

function updateCategoryFilter() {
    const filter = document.getElementById('categoryFilter');
    if (!filter) return;
    
    filter.innerHTML = '<option value="">所有分类</option>';
    currentCategories.forEach(cat => {
        filter.innerHTML += `<option value="${cat.id}">${cat.name}</option>`;
    });
}

// 事件处理函数
function searchDocuments() {
    loadDocuments(1);
}

function filterDocuments() {
    loadDocuments(1);
}

function viewDocument(docId) {
    showInfo('查看文档: ' + docId);
}

function downloadDocument(docId) {
    if (token) {
        window.open(`${API_BASE_URL}/documents/${docId}/download`, '_blank');
    }
}

function showUploadModal() {
    const modal = new bootstrap.Modal(document.getElementById('uploadModal'));
    modal.show();
}

function showCategoryModal() {
    const modal = new bootstrap.Modal(document.getElementById('categoryModal'));
    modal.show();
}

// 初始化函数
async function initializeSystem() {
    try {
        showLoading();
        
        // 确保有有效Token
        const hasToken = await ensureToken();
        if (!hasToken) {
            throw new Error('无法获取认证令牌');
        }
        
        // 并行加载数据
        await Promise.all([
            loadCategories(),
            loadDocuments(),
            loadStats()
        ]);
        
        showSuccess('系统初始化完成');
    } catch (error) {
        console.error('初始化失败:', error);
        showError('系统初始化失败: ' + error.message);
    } finally {
        hideLoading();
    }
}

// 页面加载事件
document.addEventListener('DOMContentLoaded', function() {
    console.log('页面加载完成，开始初始化...');
    setTimeout(initializeSystem, 500);
});

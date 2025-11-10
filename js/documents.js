// 文档管理系统 JavaScript
const API_BASE_URL = 'http://localhost:5000/api';
let currentDocuments = [];
let currentCategories = [];
let currentPage = 1;
let currentView = 'grid'; // 默认网格视图
let selectedDocument = null;

// 工具函数
function showLoading(message = '正在加载...') {
    const loadingElement = document.getElementById('loadingIndicator');
    if (loadingElement) {
        loadingElement.innerHTML = `
            <div class="d-flex justify-content-center align-items-center">
                <div class="spinner-border text-primary me-2" role="status">
                    <span class="visually-hidden">Loading...</span>
                </div>
                <span>${message}</span>
            </div>
        `;
        loadingElement.style.display = 'block';
    }
}

function hideLoading() {
    const loadingElement = document.getElementById('loadingIndicator');
    if (loadingElement) {
        loadingElement.style.display = 'none';
    }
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

function showToast(message, type = 'success') {
    const toastContainer = document.getElementById('toastContainer') || createToastContainer();
    
    const toastId = 'toast-' + Date.now();
    const toastHtml = `
        <div id="${toastId}" class="toast align-items-center text-white bg-${type} border-0" role="alert">
            <div class="d-flex">
                <div class="toast-body">${message}</div>
                <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button>
            </div>
        </div>
    `;
    
    toastContainer.insertAdjacentHTML('beforeend', toastHtml);
    const toastElement = document.getElementById(toastId);
    const toast = new bootstrap.Toast(toastElement);
    toast.show();
    
    toastElement.addEventListener('hidden.bs.toast', function() {
        toastElement.remove();
    });
}

function createToastContainer() {
    const container = document.createElement('div');
    container.id = 'toastContainer';
    container.className = 'toast-container position-fixed top-0 end-0 p-3';
    container.style.zIndex = '1055';
    document.body.appendChild(container);
    return container;
}

// 检查登录状态
function isLoggedIn() {
    const token = localStorage.getItem('token');
    return token && token.trim() !== '';
}

function checkLogin() {
    if (!isLoggedIn()) {
        window.location.href = 'index.html';
        return false;
    }
    return true;
}

function logout() {
    localStorage.removeItem('token');
    window.location.href = 'index.html';
}

// 数据加载函数
async function loadCategories() {
    try {
        const response = await fetch(`${API_BASE_URL}/categories`, {
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('token')}`
            }
        });
        
        if (response.ok) {
            const result = await response.json();
            currentCategories = result.categories || [];
            updateCategorySelect();
            updateCategoryFilter();
        }
    } catch (error) {
        console.error('加载分类失败:', error);
    }
}

async function loadDocuments(page = 1) {
    try {
        showLoading('正在加载文档...');
        
        const params = new URLSearchParams({
            page: page,
            per_page: 12
        });
        
        const categoryFilter = document.getElementById('categoryFilter');
        if (categoryFilter && categoryFilter.value) {
            params.append('category_id', categoryFilter.value);
        }
        
        const searchInput = document.getElementById('searchInput');
        if (searchInput && searchInput.value.trim()) {
            params.append('search', searchInput.value.trim());
        }
        
        const response = await fetch(`${API_BASE_URL}/documents?${params}`, {
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('token')}`
            }
        });
        
        if (response.ok) {
            const result = await response.json();
            currentDocuments = result.documents || [];
            currentPage = page;
            renderDocuments();
            renderPagination(result.pagination || {});
        } else {
            throw new Error('加载文档失败');
        }
    } catch (error) {
        console.error('加载文档失败:', error);
        showError('加载文档失败: ' + error.message);
    } finally {
        hideLoading();
    }
}

async function loadStats() {
    try {
        const response = await fetch(`${API_BASE_URL}/documents/stats`, {
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('token')}`
            }
        });
        
        if (response.ok) {
            const stats = await response.json();
            updateStatsDisplay(stats);
        }
    } catch (error) {
        console.error('加载统计信息失败:', error);
    }
}

// 渲染函数
function renderDocuments() {
    const container = document.getElementById('documentsContainer');
    if (!container) return;
    
    if (currentDocuments.length === 0) {
        container.innerHTML = `
            <div class="col-12">
                <div class="text-center py-5">
                    <i class="fas fa-file-alt fa-3x text-muted mb-3"></i>
                    <h5 class="text-muted">暂无文档</h5>
                    <p class="text-muted">点击上传按钮添加您的第一个文档</p>
                </div>
            </div>
        `;
        return;
    }
    
    if (currentView === 'grid') {
        renderGridView(container);
    } else {
        renderListView(container);
    }
}

function renderGridView(container) {
    container.innerHTML = currentDocuments.map(doc => `
        <div class="col-md-4 col-lg-3 mb-4">
            <div class="card h-100 document-card" data-doc-id="${doc.id}">
                <div class="card-body">
                    <div class="d-flex justify-content-between align-items-start mb-2">
                        <div class="file-icon">
                            <i class="${getFileIcon(doc.filename)} fa-2x text-primary"></i>
                        </div>
                        <div class="dropdown">
                            <button class="btn btn-sm btn-outline-secondary" type="button" data-bs-toggle="dropdown">
                                <i class="fas fa-ellipsis-v"></i>
                            </button>
                            <ul class="dropdown-menu">
                                <li><a class="dropdown-item" href="#" onclick="viewDocument('${doc.id}')">
                                    <i class="fas fa-eye me-2"></i>查看
                                </a></li>
                                <li><a class="dropdown-item" href="#" onclick="downloadDocument('${doc.id}')">
                                    <i class="fas fa-download me-2"></i>下载
                                </a></li>
                                <li><hr class="dropdown-divider"></li>
                                <li><a class="dropdown-item text-danger" href="#" onclick="confirmDeleteDocument('${doc.id}')">
                                    <i class="fas fa-trash me-2"></i>删除
                                </a></li>
                            </ul>
                        </div>
                    </div>
                    <h6 class="card-title text-truncate" title="${doc.title}">${doc.title}</h6>
                    <p class="card-text text-muted small text-truncate" title="${doc.description || '无描述'}">${doc.description || '无描述'}</p>
                    <div class="mb-2">
                        ${renderTags(doc.tags)}
                    </div>
                    <div class="text-muted small">
                        <div><i class="fas fa-calendar me-1"></i>${formatDate(doc.upload_time)}</div>
                        <div><i class="fas fa-hdd me-1"></i>${formatFileSize(doc.file_size)}</div>
                        <div><i class="fas fa-user me-1"></i>${doc.uploaded_by}</div>
                    </div>
                </div>
            </div>
        </div>
    `).join('');
}

function renderListView(container) {
    container.innerHTML = `
        <div class="col-12">
            <div class="table-responsive">
                <table class="table table-hover">
                    <thead>
                        <tr>
                            <th>文档</th>
                            <th>分类</th>
                            <th>标签</th>
                            <th>大小</th>
                            <th>上传时间</th>
                            <th>上传者</th>
                            <th>操作</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${currentDocuments.map(doc => `
                            <tr>
                                <td>
                                    <div class="d-flex align-items-center">
                                        <i class="${getFileIcon(doc.filename)} me-2 text-primary"></i>
                                        <div>
                                            <div class="fw-medium">${doc.title}</div>
                                            <small class="text-muted">${doc.description || '无描述'}</small>
                                        </div>
                                    </div>
                                </td>
                                <td>${getCategoryName(doc.category_id)}</td>
                                <td>${renderTags(doc.tags, 2)}</td>
                                <td>${formatFileSize(doc.file_size)}</td>
                                <td>${formatDate(doc.upload_time)}</td>
                                <td>${doc.uploaded_by}</td>
                                <td>
                                    <div class="btn-group btn-group-sm">
                                        <button class="btn btn-outline-primary" onclick="viewDocument('${doc.id}')" title="查看">
                                            <i class="fas fa-eye"></i>
                                        </button>
                                        <button class="btn btn-outline-success" onclick="downloadDocument('${doc.id}')" title="下载">
                                            <i class="fas fa-download"></i>
                                        </button>
                                        <button class="btn btn-outline-danger" onclick="confirmDeleteDocument('${doc.id}')" title="删除">
                                            <i class="fas fa-trash"></i>
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        </div>
    `;
}

function renderTags(tags, limit = 3) {
    if (!tags || tags.length === 0) return '<span class="text-muted small">无标签</span>';
    
    const tagArray = Array.isArray(tags) ? tags : tags.split(',').map(t => t.trim());
    const displayTags = tagArray.slice(0, limit);
    const remainingCount = tagArray.length - limit;
    
    let html = displayTags.map(tag => 
        `<span class="badge bg-secondary me-1">${tag}</span>`
    ).join('');
    
    if (remainingCount > 0) {
        html += `<span class="badge bg-light text-dark">+${remainingCount}</span>`;
    }
    
    return html;
}

function renderPagination(pageInfo) {
    const container = document.getElementById('paginationContainer');
    if (!container || !pageInfo.total_pages || pageInfo.total_pages <= 1) {
        if (container) container.innerHTML = '';
        return;
    }
    
    const currentPage = pageInfo.current_page || 1;
    const totalPages = pageInfo.total_pages;
    
    let html = '<nav><ul class="pagination justify-content-center">';
    
    // 上一页
    html += `<li class="page-item ${currentPage === 1 ? 'disabled' : ''}">
        <a class="page-link" href="#" onclick="loadDocuments(${currentPage - 1})">上一页</a>
    </li>`;
    
    // 页码
    const startPage = Math.max(1, currentPage - 2);
    const endPage = Math.min(totalPages, currentPage + 2);
    
    if (startPage > 1) {
        html += '<li class="page-item"><a class="page-link" href="#" onclick="loadDocuments(1)">1</a></li>';
        if (startPage > 2) {
            html += '<li class="page-item disabled"><span class="page-link">...</span></li>';
        }
    }
    
    for (let i = startPage; i <= endPage; i++) {
        html += `<li class="page-item ${i === currentPage ? 'active' : ''}">
            <a class="page-link" href="#" onclick="loadDocuments(${i})">${i}</a>
        </li>`;
    }
    
    if (endPage < totalPages) {
        if (endPage < totalPages - 1) {
            html += '<li class="page-item disabled"><span class="page-link">...</span></li>';
        }
        html += `<li class="page-item"><a class="page-link" href="#" onclick="loadDocuments(${totalPages})">${totalPages}</a></li>`;
    }
    
    // 下一页
    html += `<li class="page-item ${currentPage === totalPages ? 'disabled' : ''}">
        <a class="page-link" href="#" onclick="loadDocuments(${currentPage + 1})">下一页</a>
    </li>`;
    
    html += '</ul></nav>';
    container.innerHTML = html;
}

// 辅助函数
function updateCategorySelect() {
    const select = document.getElementById('categorySelect');
    if (!select) return;
    
    select.innerHTML = '<option value="">选择分类</option>' +
        currentCategories.map(cat => 
            `<option value="${cat.id}">${cat.name}</option>`
        ).join('');
}

function updateCategoryFilter() {
    const filter = document.getElementById('categoryFilter');
    if (!filter) return;
    
    filter.innerHTML = '<option value="">所有分类</option>' +
        currentCategories.map(cat => 
            `<option value="${cat.id}">${cat.name}</option>`
        ).join('');
}

function getCategoryName(categoryId) {
    const category = currentCategories.find(cat => cat.id == categoryId);
    return category ? category.name : '未分类';
}

function getFileIcon(filename) {
    const ext = filename.split('.').pop().toLowerCase();
    const iconMap = {
        'pdf': 'fas fa-file-pdf',
        'doc': 'fas fa-file-word',
        'docx': 'fas fa-file-word',
        'xls': 'fas fa-file-excel',
        'xlsx': 'fas fa-file-excel',
        'ppt': 'fas fa-file-powerpoint',
        'pptx': 'fas fa-file-powerpoint',
        'txt': 'fas fa-file-alt',
        'csv': 'fas fa-file-csv',
        'json': 'fas fa-file-code',
        'jpg': 'fas fa-file-image',
        'jpeg': 'fas fa-file-image',
        'png': 'fas fa-file-image',
        'gif': 'fas fa-file-image'
    };
    return iconMap[ext] || 'fas fa-file';
}

function formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

function formatDate(dateString) {
    try {
        const date = new Date(dateString);
        const now = new Date();
        const diffTime = Math.abs(now - date);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        
        if (diffDays === 1) {
            return '今天 ' + date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
        } else if (diffDays === 2) {
            return '昨天 ' + date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
        } else if (diffDays <= 7) {
            return `${diffDays - 1}天前`;
        } else {
            return date.toLocaleDateString('zh-CN');
        }
    } catch (error) {
        return dateString;
    }
}

function updateStatsDisplay(stats) {
    const elements = {
        'totalDocuments': stats.total_documents || 0,
        'totalSize': formatFileSize(stats.total_size || 0),
        'totalCategories': stats.total_categories || 0
    };
    
    Object.entries(elements).forEach(([id, value]) => {
        const element = document.getElementById(id);
        if (element) element.textContent = value;
    });
}

// 文档操作函数
function viewDocument(docId) {
    const doc = currentDocuments.find(d => d.id === docId);
    if (!doc) return;
    
    selectedDocument = doc;
    
    // 更新模态框内容
    document.getElementById('viewDocumentTitle').textContent = doc.title;
    document.getElementById('viewDocumentDescription').textContent = doc.description || '无描述';
    document.getElementById('viewDocumentCategory').textContent = getCategoryName(doc.category_id);
    document.getElementById('viewDocumentTags').innerHTML = renderTags(doc.tags);
    document.getElementById('viewDocumentSize').textContent = formatFileSize(doc.file_size);
    document.getElementById('viewDocumentUploadTime').textContent = formatDate(doc.upload_time);
    document.getElementById('viewDocumentUploadedBy').textContent = doc.uploaded_by;
    
    // 显示模态框
    const modal = new bootstrap.Modal(document.getElementById('viewDocumentModal'));
    modal.show();
}

function confirmDeleteDocument(docId) {
    const doc = currentDocuments.find(d => d.id === docId);
    if (!doc) return;
    
    if (confirm(`确定要删除文档 "${doc.title}" 吗？此操作不可撤销。`)) {
        deleteDocument(docId);
    }
}

async function deleteDocument(docId) {
    try {
        showLoading('正在删除文档...');
        
        const response = await fetch(`${API_BASE_URL}/documents/${docId}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('token')}`
            }
        });
        
        if (response.ok) {
            showSuccess('文档删除成功');
            await loadDocuments(currentPage);
            await loadStats();
        } else {
            const result = await response.json();
            throw new Error(result.message || '删除失败');
        }
    } catch (error) {
        console.error('删除文档失败:', error);
        showError('删除文档失败: ' + error.message);
    } finally {
        hideLoading();
    }
}

function downloadDocument(docId) {
    const doc = currentDocuments.find(d => d.id === docId);
    if (!doc) return;
    
    const link = document.createElement('a');
    link.href = `${API_BASE_URL}/documents/${docId}/download`;
    link.download = doc.original_filename || doc.filename;
    
    // 添加认证头
    fetch(link.href, {
        headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
    }).then(response => {
        if (response.ok) {
            return response.blob();
        }
        throw new Error('下载失败');
    }).then(blob => {
        const url = window.URL.createObjectURL(blob);
        link.href = url;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
    }).catch(error => {
        console.error('下载失败:', error);
        showError('下载失败: ' + error.message);
    });
}

// 上传文档
async function uploadDocument() {
    const form = document.getElementById('uploadForm');
    const fileInput = document.getElementById('fileInput');
    
    if (!fileInput || !fileInput.files || fileInput.files.length === 0) {
        showError('请选择要上传的文件');
        return;
    }
    
    const file = fileInput.files[0];
    
    // 检查文件大小 (16MB = 16 * 1024 * 1024 bytes)
    const maxSize = 16 * 1024 * 1024;
    if (file.size > maxSize) {
        showError(`文件大小超过限制，最大允许 16MB，当前文件大小：${formatFileSize(file.size)}`);
        return;
    }
    
    // 检查文件类型
    const allowedExtensions = ['txt', 'pdf', 'png', 'jpg', 'jpeg', 'gif', 'doc', 'docx', 'xls', 'xlsx', 'csv', 'json'];
    const fileExtension = file.name.split('.').pop().toLowerCase();
    if (!allowedExtensions.includes(fileExtension)) {
        showError(`不支持的文件类型：${fileExtension}。支持的类型：${allowedExtensions.join(', ')}`);
        return;
    }
    
    try {
        showLoading('正在上传文档...');
        
        const formData = new FormData();
        formData.append('file', file);
        
        // 获取表单数据，提供默认值
        const title = document.getElementById('titleInput').value.trim() || file.name;
        const description = document.getElementById('descriptionInput').value.trim();
        const categoryId = document.getElementById('categorySelect').value || '1';
        const tags = document.getElementById('tagsInput').value.trim();
        
        formData.append('title', title);
        formData.append('description', description);
        formData.append('category_id', categoryId);
        formData.append('tags', tags);
        
        console.log('上传文件信息:', {
            name: file.name,
            size: file.size,
            type: file.type,
            title: title,
            categoryId: categoryId
        });
        
        const response = await fetch(`${API_BASE_URL}/documents/upload`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('token')}`
            },
            body: formData
        });
        
        const result = await response.json();
        
        if (response.ok && result.success) {
            hideLoading();
            showSuccess('文档上传成功');
            
            // 关闭模态框
            const uploadModal = bootstrap.Modal.getInstance(document.getElementById('uploadModal'));
            if (uploadModal) uploadModal.hide();
            
            // 重置表单
            form.reset();
            const uploadPrompt = document.querySelector('.upload-prompt');
            const fileInfo = document.getElementById('fileInfo');
            if (uploadPrompt) uploadPrompt.classList.remove('d-none');
            if (fileInfo) fileInfo.classList.add('d-none');
            
            // 重新加载文档列表和统计信息
            await loadDocuments(1);
            await loadStats();
        } else {
            throw new Error(result.message || `上传失败 (HTTP ${response.status})`);
        }
    } catch (error) {
        console.error('上传文档失败:', error);
        hideLoading();
        
        // 提供更详细的错误信息
        let errorMessage = '上传文档失败: ';
        if (error.message.includes('413')) {
            errorMessage += '文件太大，请选择小于 16MB 的文件';
        } else if (error.message.includes('400')) {
            errorMessage += '请求格式错误，请检查文件和表单信息';
        } else if (error.message.includes('401')) {
            errorMessage += '登录已过期，请重新登录';
        } else if (error.message.includes('500')) {
            errorMessage += '服务器内部错误，请稍后重试';
        } else {
            errorMessage += error.message;
        }
        
        showError(errorMessage);
    }
}

// 创建分类
async function createCategory() {
    const nameInput = document.getElementById('categoryNameInput');
    const descInput = document.getElementById('categoryDescInput');
    
    if (!nameInput || !nameInput.value.trim()) {
        showError('请输入分类名称');
        return;
    }
    
    try {
        showLoading('正在创建分类...');
        
        const response = await fetch(`${API_BASE_URL}/categories`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${localStorage.getItem('token')}`
            },
            body: JSON.stringify({
                name: nameInput.value.trim(),
                description: descInput ? descInput.value.trim() : ''
            })
        });
        
        const result = await response.json();
        
        if (result.success) {
            hideLoading();
            showSuccess('分类创建成功');
            
            // 关闭模态框
            const categoryModal = bootstrap.Modal.getInstance(document.getElementById('categoryModal'));
            if (categoryModal) categoryModal.hide();
            
            // 重置表单
            nameInput.value = '';
            if (descInput) descInput.value = '';
            
            // 重新加载分类
            await loadCategories();
        } else {
            throw new Error(result.message || '创建失败');
        }
    } catch (error) {
        console.error('创建分类失败:', error);
        hideLoading();
        showError('创建分类失败: ' + error.message);
    }
}

// 文件选择处理
function handleFileSelect(event) {
    const file = event.target.files[0];
    const uploadPrompt = document.querySelector('.upload-prompt');
    const fileInfo = document.getElementById('fileInfo');
    
    if (file) {
        // 显示文件信息
        document.getElementById('fileName').textContent = file.name;
        document.getElementById('fileSize').textContent = formatFileSize(file.size);
        document.getElementById('fileType').textContent = file.type || '未知类型';
        
        // 如果标题为空，使用文件名作为默认标题
        const titleInput = document.getElementById('titleInput');
        if (titleInput && !titleInput.value.trim()) {
            titleInput.value = file.name.replace(/\.[^/.]+$/, ''); // 移除扩展名
        }
        
        // 切换显示
        if (uploadPrompt) uploadPrompt.classList.add('d-none');
        if (fileInfo) fileInfo.classList.remove('d-none');
    } else {
        // 重置显示
        if (uploadPrompt) uploadPrompt.classList.remove('d-none');
        if (fileInfo) fileInfo.classList.add('d-none');
    }
}

// 拖拽上传
function initializeDragAndDrop() {
    const dropZone = document.getElementById('dropZone');
    const fileInput = document.getElementById('fileInput');
    
    if (!dropZone || !fileInput) return;
    
    ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
        dropZone.addEventListener(eventName, preventDefaults, false);
    });
    
    function preventDefaults(e) {
        e.preventDefault();
        e.stopPropagation();
    }
    
    ['dragenter', 'dragover'].forEach(eventName => {
        dropZone.addEventListener(eventName, highlight, false);
    });
    
    ['dragleave', 'drop'].forEach(eventName => {
        dropZone.addEventListener(eventName, unhighlight, false);
    });
    
    function highlight(e) {
        dropZone.classList.add('drag-over');
    }
    
    function unhighlight(e) {
        dropZone.classList.remove('drag-over');
    }
    
    dropZone.addEventListener('drop', handleDrop, false);
    
    function handleDrop(e) {
        const dt = e.dataTransfer;
        const files = dt.files;
        
        if (files.length > 0) {
            fileInput.files = files;
            handleFileSelect({ target: fileInput });
        }
    }
}

// 事件监听器设置
function setupEventListeners() {
    // 搜索功能
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
        let searchTimeout;
        searchInput.addEventListener('input', function() {
            clearTimeout(searchTimeout);
            searchTimeout = setTimeout(() => {
                loadDocuments(1);
            }, 500);
        });
    }
    
    // 分类筛选
    const categoryFilter = document.getElementById('categoryFilter');
    if (categoryFilter) {
        categoryFilter.addEventListener('change', () => loadDocuments(1));
    }
    
    // 视图切换
    const gridViewBtn = document.getElementById('gridViewBtn');
    const listViewBtn = document.getElementById('listViewBtn');
    
    if (gridViewBtn) {
        gridViewBtn.addEventListener('click', function() {
            currentView = 'grid';
            this.classList.add('active');
            if (listViewBtn) listViewBtn.classList.remove('active');
            renderDocuments();
        });
    }
    
    if (listViewBtn) {
        listViewBtn.addEventListener('click', function() {
            currentView = 'list';
            this.classList.add('active');
            if (gridViewBtn) gridViewBtn.classList.remove('active');
            renderDocuments();
        });
    }
    
    // 文件选择
    const fileInput = document.getElementById('fileInput');
    if (fileInput) {
        fileInput.addEventListener('change', handleFileSelect);
    }
    
    // 上传按钮
    const uploadBtn = document.getElementById('uploadBtn');
    if (uploadBtn) {
        uploadBtn.addEventListener('click', uploadDocument);
    }
    
    // 创建分类按钮
    const createCategoryBtn = document.getElementById('createCategoryBtn');
    if (createCategoryBtn) {
        createCategoryBtn.addEventListener('click', createCategory);
    }
    
    // 登出按钮
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', logout);
    }
}

// 初始化系统
async function initializeDocumentSystem() {
    if (!checkLogin()) return;
    
    try {
        showLoading('正在初始化系统...');
        
        // 并行加载数据
        await Promise.all([
            loadCategories(),
            loadDocuments(1),
            loadStats()
        ]);
        
        // 设置事件监听器
        setupEventListeners();
        
        // 显示用户名
        const username = localStorage.getItem('username') || '用户';
        const usernameElement = document.getElementById('username');
        if (usernameElement) {
            usernameElement.textContent = username;
        }
        
    } catch (error) {
        console.error('初始化系统失败:', error);
        showError('系统初始化失败，请刷新页面重试');
    } finally {
        hideLoading();
    }
}

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', function() {
    console.log('页面DOM加载完成');
    
    // 检查登录状态
    if (!isLoggedIn()) {
        console.log('未登录，跳转到登录页面');
        window.location.href = 'index.html';
        return;
    }
    
    // 初始化系统
    initializeDocumentSystem().catch(error => {
        console.error('系统初始化失败:', error);
        showError('系统初始化失败，请刷新页面重试');
    });
    
    // 初始化上传模态框的拖拽功能
    const uploadModal = document.getElementById('uploadModal');
    if (uploadModal) {
        uploadModal.addEventListener('shown.bs.modal', function() {
            initializeDragAndDrop();
        });
        
        // 监听模态框隐藏事件，重置表单
        uploadModal.addEventListener('hidden.bs.modal', function() {
            const form = document.getElementById('uploadForm');
            const fileInfo = document.getElementById('fileInfo');
            const uploadPrompt = document.querySelector('.upload-prompt');
            
            if (form) form.reset();
            if (fileInfo) fileInfo.classList.add('d-none');
            if (uploadPrompt) uploadPrompt.classList.remove('d-none');
        });
    }
});
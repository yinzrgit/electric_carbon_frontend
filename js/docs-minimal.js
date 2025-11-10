// 简化版电碳知识库 - 最小JS代码
const API_BASE_URL = 'http://localhost:5000/api';

// 全局变量
let documents = [];
let categories = [];

// 简单消息提示
function showMessage(text, type = 'info') {
    const colors = { success: 'success', error: 'danger', info: 'info' };
    const div = document.createElement('div');
    div.className = `alert alert-${colors[type]} alert-dismissible position-fixed top-0 start-50 translate-middle-x mt-3`;
    div.style.zIndex = '9999';
    div.innerHTML = `${text}<button type="button" class="btn-close" data-bs-dismiss="alert"></button>`;
    document.body.appendChild(div);
    setTimeout(() => div.remove(), 3000);
}

// 初始化系统
async function initializeDocumentSystem() {
    console.log('初始化文档系统...');
    
    // 检查token
    if (!localStorage.getItem('token')) {
        alert('请先登录');
        window.location.href = 'index.html';
        return;
    }
    
    // 加载数据
    await loadCategories();
    await loadDocuments();
    
    // 绑定事件
    bindEvents();
    
    showMessage('系统加载完成', 'success');
}

// 加载分类
async function loadCategories() {
    try {
        const response = await fetch(`${API_BASE_URL}/documents/categories`, {
            headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
        });
        const result = await response.json();
        if (result.success) {
            categories = result.result;
            updateCategorySelects();
        }
    } catch (error) {
        console.error('加载分类失败:', error);
    }
}

// 加载文档
async function loadDocuments() {
    try {
        const search = document.getElementById('searchInput')?.value || '';
        const category = document.getElementById('categoryFilter')?.value || '';
        
        let url = `${API_BASE_URL}/documents?page=1&per_page=50`;
        if (category) url += `&category_id=${category}`;
        if (search) url += `&search=${encodeURIComponent(search)}`;
        
        const response = await fetch(url, {
            headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
        });
        const result = await response.json();
        if (result.success) {
            documents = result.result.documents || [];
            renderDocuments();
            updateStats();
        }
    } catch (error) {
        console.error('加载文档失败:', error);
    }
}

// 更新分类选择器
function updateCategorySelects() {
    const select = document.getElementById('categorySelect');
    const filter = document.getElementById('categoryFilter');
    
    if (select) {
        select.innerHTML = categories.map(c => `<option value="${c.id}">${c.name}</option>`).join('');
    }
    
    if (filter) {
        filter.innerHTML = `<option value="">所有分类</option>` + 
            categories.map(c => `<option value="${c.id}">${c.name}</option>`).join('');
    }
}

// 渲染文档列表
function renderDocuments() {
    const container = document.getElementById('documentsContainer');
    if (!container) return;
    
    if (documents.length === 0) {
        container.innerHTML = `
            <div class="text-center py-5">
                <i class="fas fa-folder-open fa-4x text-muted mb-3"></i>
                <h4 class="text-muted">暂无文档</h4>
                <p class="text-muted">点击上传按钮添加文档</p>
            </div>`;
        return;
    }
    
    const html = documents.map(doc => `
        <div class="list-group-item">
            <div class="row align-items-center">
                <div class="col-md-6">
                    <div class="d-flex align-items-center">
                        <i class="fas fa-file fa-2x text-primary me-3"></i>
                        <div>
                            <h6 class="mb-1">${doc.title || doc.original_filename}</h6>
                            <small class="text-muted">${doc.original_filename}</small>
                        </div>
                    </div>
                </div>
                <div class="col-md-3">
                    <span class="badge bg-light text-dark border">${getCategoryName(doc.category_id)}</span><br>
                    <small class="text-muted">${formatFileSize(doc.file_size)}</small>
                </div>
                <div class="col-md-3 text-end">
                    <a href="${API_BASE_URL}/documents/${doc.id}/download" class="btn btn-sm btn-outline-primary me-1" target="_blank" title="下载">
                        <i class="fas fa-download"></i>
                    </a>
                    <button class="btn btn-sm btn-outline-info me-1" onclick="viewDoc('${doc.id}')" title="详情">
                        <i class="fas fa-eye"></i>
                    </button>
                    <button class="btn btn-sm btn-outline-danger" onclick="deleteDoc('${doc.id}')" title="删除">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        </div>
    `).join('');
    
    container.innerHTML = `<div class="list-group list-group-flush">${html}</div>`;
    
    // 更新计数
    const count = document.getElementById('documentCount');
    if (count) count.textContent = documents.length;
}

// 更新统计
function updateStats() {
    const totalDocs = document.getElementById('totalDocs');
    const totalCategories = document.getElementById('totalCategories');
    const totalSize = document.getElementById('totalSize');
    
    if (totalDocs) totalDocs.textContent = documents.length;
    if (totalCategories) totalCategories.textContent = categories.length;
    
    const bytes = documents.reduce((sum, doc) => sum + (doc.file_size || 0), 0);
    if (totalSize) totalSize.textContent = formatFileSize(bytes);
}

// 工具函数
function getCategoryName(id) {
    const cat = categories.find(c => c.id === id);
    return cat ? cat.name : '未分类';
}

function formatFileSize(bytes) {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

// 文档操作
function viewDoc(id) {
    const doc = documents.find(d => d.id === id);
    if (!doc) return;
    
    const info = `文档详情：
标题: ${doc.title || doc.original_filename}
文件名: ${doc.original_filename}
分类: ${getCategoryName(doc.category_id)}
大小: ${formatFileSize(doc.file_size)}
上传时间: ${new Date(doc.upload_time).toLocaleString('zh-CN')}
描述: ${doc.description || '无'}
标签: ${doc.tags?.join(', ') || '无'}`;
    
    alert(info);
}

async function deleteDoc(id) {
    const doc = documents.find(d => d.id === id);
    if (!doc || !confirm(`确定删除"${doc.title || doc.original_filename}"?`)) return;
    
    try {
        const response = await fetch(`${API_BASE_URL}/documents/${id}`, {
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
        });
        const result = await response.json();
        if (result.success) {
            showMessage('删除成功', 'success');
            loadDocuments();
        }
    } catch (error) {
        showMessage('删除失败', 'error');
    }
}

// 上传文档
async function uploadDocument() {
    const fileInput = document.getElementById('fileInput');
    if (!fileInput.files[0]) {
        showMessage('请选择文件', 'error');
        return;
    }
    
    const formData = new FormData();
    formData.append('file', fileInput.files[0]);
    formData.append('title', document.getElementById('titleInput').value);
    formData.append('description', document.getElementById('descriptionInput').value);
    formData.append('category_id', document.getElementById('categorySelect').value);
    formData.append('tags', document.getElementById('tagsInput').value);
    
    try {
        const response = await fetch(`${API_BASE_URL}/documents/upload`, {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` },
            body: formData
        });
        const result = await response.json();
        if (result.success) {
            showMessage('上传成功', 'success');
            bootstrap.Modal.getInstance(document.getElementById('uploadModal'))?.hide();
            document.getElementById('uploadForm').reset();
            loadDocuments();
        }
    } catch (error) {
        showMessage('上传失败', 'error');
    }
}

// 创建分类
async function createCategory() {
    const name = document.getElementById('categoryNameInput').value.trim();
    if (!name) {
        showMessage('请输入分类名称', 'error');
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE_URL}/documents/categories`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${localStorage.getItem('token')}`
            },
            body: JSON.stringify({
                name,
                description: document.getElementById('categoryDescInput').value.trim()
            })
        });
        const result = await response.json();
        if (result.success) {
            showMessage('创建成功', 'success');
            bootstrap.Modal.getInstance(document.getElementById('categoryModal'))?.hide();
            document.getElementById('categoryNameInput').value = '';
            document.getElementById('categoryDescInput').value = '';
            loadCategories();
        }
    } catch (error) {
        showMessage('创建失败', 'error');
    }
}

// 绑定事件
function bindEvents() {
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
        searchInput.addEventListener('input', () => {
            clearTimeout(searchInput.timer);
            searchInput.timer = setTimeout(loadDocuments, 300);
        });
    }
    
    const categoryFilter = document.getElementById('categoryFilter');
    if (categoryFilter) {
        categoryFilter.addEventListener('change', loadDocuments);
    }
}

// 搜索和筛选
function searchDocuments() { loadDocuments(); }
function filterDocuments() { loadDocuments(); }

// 退出
function logout() {
    if (confirm('确定退出?')) {
        localStorage.removeItem('token');
        window.location.href = 'index.html';
    }
}

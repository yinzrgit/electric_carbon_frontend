// 调试版本的JavaScript - 更详细的错误处理
console.log('🚀 开始加载documents-debug.js');

const API_BASE_URL = 'http://localhost:5000/api';
let token = null;

// 详细的日志函数
function debugLog(message, data = null) {
    const timestamp = new Date().toLocaleTimeString();
    console.log(`[${timestamp}] ${message}`, data || '');
}

// 显示状态信息
function updateStatus(message, type = 'info') {
    debugLog(`状态更新: ${message} (${type})`);
    
    // 创建或更新状态显示区域
    let statusDiv = document.getElementById('debugStatus');
    if (!statusDiv) {
        statusDiv = document.createElement('div');
        statusDiv.id = 'debugStatus';
        statusDiv.className = 'alert alert-info position-fixed top-0 start-50 translate-middle-x mt-3';
        statusDiv.style.zIndex = '9999';
        document.body.appendChild(statusDiv);
    }
    
    statusDiv.className = `alert alert-${type} position-fixed top-0 start-50 translate-middle-x mt-3`;
    statusDiv.innerHTML = `<i class="fas fa-info-circle me-2"></i>${message}`;
    
    // 3秒后自动隐藏成功消息
    if (type === 'success') {
        setTimeout(() => {
            if (statusDiv && statusDiv.parentNode) {
                statusDiv.remove();
            }
        }, 3000);
    }
}

// 获取认证Token
async function getAuthToken() {
    debugLog('开始获取认证Token...');
    updateStatus('正在进行用户认证...', 'info');
    
    try {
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
        
        debugLog('登录响应状态:', response.status);
        
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
        
        const data = await response.json();
        debugLog('登录响应数据:', data);
        
        if (data.success && data.token) {
            token = data.token;
            localStorage.setItem('token', token);
            debugLog('Token获取成功');
            updateStatus('认证成功！', 'success');
            return true;
        } else {
            throw new Error(data.message || '登录失败');
        }
    } catch (error) {
        debugLog('认证失败:', error.message);
        updateStatus(`认证失败: ${error.message}`, 'danger');
        return false;
    }
}

// 加载统计数据
async function loadStatistics() {
    debugLog('开始加载统计数据...');
    updateStatus('正在加载统计信息...', 'info');
    
    try {
        const response = await fetch(`${API_BASE_URL}/documents/stats`, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            },
            mode: 'cors'
        });
        
        debugLog('统计API响应状态:', response.status);
        
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
        
        const data = await response.json();
        debugLog('统计数据响应:', data);
        
        if (data.success) {
            const stats = data.result;
            
            // 更新统计显示
            const elements = {
                'totalDocs': stats.total_documents,
                'totalCategories': stats.total_categories,
                'totalSize': formatFileSize(stats.total_size)
            };
            
            Object.entries(elements).forEach(([id, value]) => {
                const element = document.getElementById(id);
                if (element) {
                    element.textContent = value;
                    debugLog(`更新 ${id}:`, value);
                }
            });
            
            updateStatus('统计信息加载完成', 'success');
            return true;
        } else {
            throw new Error(data.message || '获取统计数据失败');
        }
    } catch (error) {
        debugLog('加载统计数据失败:', error.message);
        updateStatus(`加载统计失败: ${error.message}`, 'danger');
        return false;
    }
}

// 加载分类数据
let currentCategories = []; // 添加全局变量存储分类数据

async function loadCategories() {
    debugLog('开始加载分类数据...');
    updateStatus('正在加载分类信息...', 'info');
    
    try {
        const response = await fetch(`${API_BASE_URL}/documents/categories`, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            },
            mode: 'cors'
        });
        
        debugLog('分类API响应状态:', response.status);
        
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
        
        const data = await response.json();
        debugLog('分类数据响应:', data);
        
        if (data.success) {
            currentCategories = data.result; // 存储分类数据
            updateCategorySelects(); // 更新分类选择器
            updateStatus(`分类信息加载完成 (${data.result.length}个分类)`, 'success');
            return true;
        } else {
            throw new Error(data.message || '获取分类数据失败');
        }
    } catch (error) {
        debugLog('加载分类数据失败:', error.message);
        updateStatus(`加载分类失败: ${error.message}`, 'danger');
        return false;
    }
}

// 更新分类选择器
function updateCategorySelects() {
    // 更新上传表单中的分类选择器
    const categorySelect = document.getElementById('categorySelect');
    if (categorySelect) {
        categorySelect.innerHTML = '<option value="">请选择分类</option>';
        currentCategories.forEach(category => {
            const option = document.createElement('option');
            option.value = category.id;
            option.textContent = category.name;
            categorySelect.appendChild(option);
        });
        debugLog('更新了上传表单分类选择器');
    }
    
    // 更新筛选器中的分类选择器
    const categoryFilter = document.getElementById('categoryFilter');
    if (categoryFilter) {
        categoryFilter.innerHTML = '<option value="">所有分类</option>';
        currentCategories.forEach(category => {
            const option = document.createElement('option');
            option.value = category.id;
            option.textContent = category.name;
            categoryFilter.appendChild(option);
        });
        debugLog('更新了筛选器分类选择器');
    }
}

// 加载文档列表
async function loadDocuments() {
    debugLog('开始加载文档列表...');
    updateStatus('正在加载文档列表...', 'info');
    
    try {
        const response = await fetch(`${API_BASE_URL}/documents?page=1&per_page=10`, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            },
            mode: 'cors'
        });
        
        debugLog('文档API响应状态:', response.status);
        
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
        
        const data = await response.json();
        debugLog('文档数据响应:', data);
        
        if (data.success) {
            const documents = data.result.documents;
            renderDocumentList(documents);
            updateStatus(`文档列表加载完成 (${documents.length}个文档)`, 'success');
            return true;
        } else {
            throw new Error(data.message || '获取文档列表失败');
        }
    } catch (error) {
        debugLog('加载文档列表失败:', error.message);
        updateStatus(`加载文档失败: ${error.message}`, 'danger');
        return false;
    }
}

// 渲染文档列表
function renderDocumentList(documents) {
    const container = document.getElementById('documentsContainer');
    if (!container) {
        debugLog('警告: 找不到documentsContainer元素');
        return;
    }
    
    const countElement = document.getElementById('documentCount');
    if (countElement) {
        countElement.textContent = documents.length;
    }
    
    if (documents.length === 0) {
        container.innerHTML = `
            <div class="text-center py-5">
                <i class="fas fa-folder-open fa-4x text-muted mb-3"></i>
                <h4 class="text-muted">暂无文档</h4>
                <p class="text-muted">系统中还没有上传任何文档</p>
            </div>
        `;
        debugLog('渲染空文档列表');
        return;
    }
    
    const listHTML = `
        <div class="list-group list-group-flush">
            ${documents.map(doc => `
                <div class="list-group-item border-0 py-3">
                    <div class="row align-items-center">
                        <div class="col-md-8">
                            <div class="d-flex align-items-center">
                                <div class="flex-shrink-0 me-3">
                                    <i class="fas fa-file fa-2x text-primary"></i>
                                </div>
                                <div class="flex-grow-1">
                                    <h6 class="mb-1 fw-bold">${doc.title || doc.original_filename}</h6>
                                    <small class="text-muted">${doc.original_filename}</small>
                                </div>
                            </div>
                        </div>
                        <div class="col-md-4 text-end">
                            <small class="text-muted d-block">${formatFileSize(doc.file_size || 0)}</small>
                            <div class="btn-group btn-group-sm mt-1">
                                <button class="btn btn-outline-primary btn-sm" title="查看">
                                    <i class="fas fa-eye"></i>
                                </button>
                                <button class="btn btn-outline-success btn-sm" title="下载">
                                    <i class="fas fa-download"></i>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            `).join('')}
        </div>
    `;
    
    container.innerHTML = listHTML;
    debugLog(`渲染了${documents.length}个文档`);
}

// 格式化文件大小
function formatFileSize(bytes) {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

// 主初始化函数
async function initializeApp() {
    debugLog('🎯 开始应用初始化...');
    updateStatus('正在初始化应用...', 'info');
    
    try {
        // 步骤1: 获取认证Token
        const authSuccess = await getAuthToken();
        if (!authSuccess) {
            throw new Error('认证失败，无法继续初始化');
        }
        
        await new Promise(resolve => setTimeout(resolve, 500)); // 短暂延迟
        
        // 步骤2: 并行加载数据
        const results = await Promise.allSettled([
            loadStatistics(),
            loadCategories(),
            loadDocuments()
        ]);
        
        // 检查结果
        const failures = results.filter(result => result.status === 'rejected');
        if (failures.length > 0) {
            debugLog('部分数据加载失败:', failures);
            updateStatus('部分数据加载失败，但应用可以使用', 'warning');
        } else {
            debugLog('✅ 所有数据加载成功');
            updateStatus('应用初始化完成！', 'success');
        }
        
    } catch (error) {
        debugLog('❌ 应用初始化失败:', error.message);
        updateStatus(`初始化失败: ${error.message}`, 'danger');
    }
}

// 页面加载事件
document.addEventListener('DOMContentLoaded', function() {
    debugLog('📄 DOM内容加载完成');
    
    // 检查Bootstrap是否加载
    if (typeof bootstrap === 'undefined') {
        debugLog('⚠️ Bootstrap未加载，等待...');
        // 等待Bootstrap加载
        const checkBootstrap = setInterval(() => {
            if (typeof bootstrap !== 'undefined') {
                clearInterval(checkBootstrap);
                debugLog('✅ Bootstrap已加载');
                initApp();
            }
        }, 100);
        setTimeout(() => {
            clearInterval(checkBootstrap);
            if (typeof bootstrap === 'undefined') {
                debugLog('❌ Bootstrap加载超时');
                updateStatus('Bootstrap加载失败，部分功能可能不可用', 'warning');
            }
        }, 5000);
    } else {
        debugLog('✅ Bootstrap已就绪');
        initApp();
    }
});

// 应用初始化
function initApp() {
    // 检查必要的DOM元素
    const requiredElements = ['documentsContainer', 'totalDocs', 'totalCategories', 'totalSize'];
    const missingElements = requiredElements.filter(id => !document.getElementById(id));
    
    if (missingElements.length > 0) {
        debugLog('⚠️ 缺少必要的DOM元素:', missingElements);
        updateStatus(`页面结构不完整，缺少元素: ${missingElements.join(', ')}`, 'warning');
    }
    
    // 初始化文件上传功能
    initFileUpload();
    
    // 延迟500ms后开始初始化，确保DOM完全准备好
    setTimeout(initializeApp, 500);
}

// 初始化文件上传功能
function initFileUpload() {
    debugLog('🔧 初始化文件上传功能...');
    
    // 添加文件选择事件监听器
    const fileInput = document.getElementById('fileInput');
    if (fileInput) {
        fileInput.addEventListener('change', handleFileSelect);
        debugLog('✅ 文件选择监听器已添加');
    }
    
    // 添加搜索事件监听器
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
        searchInput.addEventListener('keyup', searchDocuments);
        debugLog('✅ 搜索监听器已添加');
    }
    
    // 添加分类筛选事件监听器
    const categoryFilter = document.getElementById('categoryFilter');
    if (categoryFilter) {
        categoryFilter.addEventListener('change', filterDocuments);
        debugLog('✅ 分类筛选监听器已添加');
    }
    
    // 初始化拖拽上传
    initDragAndDrop();
    
    // 添加模态框事件监听器
    const uploadModal = document.getElementById('uploadModal');
    const categoryModal = document.getElementById('categoryModal');
    
    if (uploadModal) {
        uploadModal.addEventListener('hidden.bs.modal', function() {
            debugLog('上传模态框已关闭，重置表单');
            resetUploadForm();
        });
        
        // 添加点击背景关闭的支持
        uploadModal.addEventListener('click', function(e) {
            if (e.target === uploadModal) {
                debugLog('点击背景关闭上传模态框');
                closeModal('uploadModal');
            }
        });
    }
    
    if (categoryModal) {
        categoryModal.addEventListener('hidden.bs.modal', function() {
            debugLog('分类模态框已关闭，重置表单');
            resetCategoryForm();
        });
        
        // 添加点击背景关闭的支持
        categoryModal.addEventListener('click', function(e) {
            if (e.target === categoryModal) {
                debugLog('点击背景关闭分类模态框');
                closeModal('categoryModal');
            }
        });
    }
    
    // 添加ESC键关闭模态框
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            if (uploadModal && uploadModal.classList.contains('show')) {
                debugLog('ESC键关闭上传模态框');
                closeModal('uploadModal');
            }
            if (categoryModal && categoryModal.classList.contains('show')) {
                debugLog('ESC键关闭分类模态框');
                closeModal('categoryModal');
            }
        }
    });
    
    debugLog('✅ 文件上传功能初始化完成');
}

// 上传文档功能
async function uploadDocument() {
    debugLog('开始上传文档...');
    
    const fileInput = document.getElementById('fileInput');
    const titleInput = document.getElementById('titleInput');
    const descriptionInput = document.getElementById('descriptionInput');
    const categorySelect = document.getElementById('categorySelect');
    const tagsInput = document.getElementById('tagsInput');
    const uploadBtn = document.querySelector('#uploadModal .btn-primary');
    
    // 验证表单
    if (!fileInput.files || fileInput.files.length === 0) {
        updateStatus('请选择要上传的文件', 'danger');
        return;
    }
    
    if (!categorySelect.value) {
        updateStatus('请选择文档分类', 'danger');
        return;
    }
    
    try {
        // 禁用上传按钮，防止重复提交
        uploadBtn.disabled = true;
        uploadBtn.innerHTML = '<i class="fas fa-spinner fa-spin me-1"></i>上传中...';
        
        updateStatus('正在上传文档...', 'info');
        
        // 构建FormData
        const formData = new FormData();
        formData.append('file', fileInput.files[0]);
        formData.append('title', titleInput.value.trim() || fileInput.files[0].name);
        formData.append('description', descriptionInput.value.trim());
        formData.append('category_id', categorySelect.value);
        formData.append('tags', tagsInput.value.trim());
        
        debugLog('上传数据:', {
            fileName: fileInput.files[0].name,
            title: titleInput.value.trim(),
            categoryId: categorySelect.value,
            tags: tagsInput.value.trim()
        });
        
        const response = await fetch(`${API_BASE_URL}/documents/upload`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`
            },
            mode: 'cors',
            body: formData
        });
        
        debugLog('上传响应状态:', response.status);
        
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
        
        const data = await response.json();
        debugLog('上传响应数据:', data);
        
        if (data.success) {
            updateStatus('文档上传成功！', 'success');
            
            // 关闭模态框
            try {
                const modalElement = document.getElementById('uploadModal');
                const modal = bootstrap.Modal.getInstance(modalElement) || bootstrap.Modal.getOrCreateInstance(modalElement);
                modal.hide();
            } catch (error) {
                debugLog('关闭上传模态框失败:', error);
            }
            
            // 重置表单
            resetUploadForm();
            
            // 刷新数据
            await Promise.allSettled([
                loadDocuments(),
                loadStatistics()
            ]);
            
            debugLog('✅ 上传完成，数据已刷新');
        } else {
            throw new Error(data.message || '上传失败');
        }
        
    } catch (error) {
        debugLog('❌ 上传失败:', error.message);
        updateStatus(`上传失败: ${error.message}`, 'danger');
    } finally {
        // 恢复上传按钮
        uploadBtn.disabled = false;
        uploadBtn.innerHTML = '<i class="fas fa-upload me-1"></i>上传文档';
    }
}

// 创建分类功能
async function createCategory() {
    debugLog('开始创建分类...');
    
    const nameInput = document.getElementById('categoryNameInput');
    const descInput = document.getElementById('categoryDescInput');
    const createBtn = document.querySelector('#categoryModal .btn-success');
    
    // 验证表单
    if (!nameInput.value.trim()) {
        updateStatus('请输入分类名称', 'danger');
        nameInput.focus();
        return;
    }
    
    try {
        // 禁用创建按钮，防止重复提交
        createBtn.disabled = true;
        createBtn.innerHTML = '<i class="fas fa-spinner fa-spin me-1"></i>创建中...';
        
        updateStatus('正在创建分类...', 'info');
        
        const requestData = {
            name: nameInput.value.trim(),
            description: descInput.value.trim()
        };
        
        debugLog('创建分类数据:', requestData);
        
        const response = await fetch(`${API_BASE_URL}/documents/categories`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            },
            mode: 'cors',
            body: JSON.stringify(requestData)
        });
        
        debugLog('创建分类响应状态:', response.status);
        
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
        
        const data = await response.json();
        debugLog('创建分类响应数据:', data);
        
        if (data.success) {
            updateStatus('分类创建成功！', 'success');
            
            // 关闭模态框
            try {
                const modalElement = document.getElementById('categoryModal');
                const modal = bootstrap.Modal.getInstance(modalElement) || bootstrap.Modal.getOrCreateInstance(modalElement);
                modal.hide();
            } catch (error) {
                debugLog('关闭分类模态框失败:', error);
            }
            
            // 重置表单
            resetCategoryForm();
            
            // 刷新分类数据
            await loadCategories();
            
            debugLog('✅ 分类创建完成，数据已刷新');
        } else {
            throw new Error(data.message || '创建分类失败');
        }
        
    } catch (error) {
        debugLog('❌ 创建分类失败:', error.message);
        updateStatus(`创建失败: ${error.message}`, 'danger');
    } finally {
        // 恢复创建按钮
        createBtn.disabled = false;
        createBtn.innerHTML = '<i class="fas fa-plus me-1"></i>创建分类';
    }
}

// 重置上传表单
function resetUploadForm() {
    debugLog('重置上传表单');
    
    const form = document.getElementById('uploadForm');
    if (form) {
        form.reset();
    }
    
    // 重置文件显示区域
    const uploadPrompt = document.querySelector('.upload-prompt');
    const fileInfo = document.getElementById('fileInfo');
    
    if (uploadPrompt && fileInfo) {
        uploadPrompt.classList.remove('d-none');
        fileInfo.classList.add('d-none');
    }
}

// 重置分类表单
function resetCategoryForm() {
    debugLog('重置分类表单');
    
    const form = document.getElementById('categoryForm');
    if (form) {
        form.reset();
    }
}

// 文件选择处理
function handleFileSelect(event) {
    const files = event.target.files;
    if (files && files.length > 0) {
        const file = files[0];
        
        debugLog('选择文件:', {
            name: file.name,
            size: file.size,
            type: file.type
        });
        
        // 显示文件信息
        const uploadPrompt = document.querySelector('.upload-prompt');
        const fileInfo = document.getElementById('fileInfo');
        const fileName = document.getElementById('fileName');
        const fileSize = document.getElementById('fileSize');
        
        if (uploadPrompt && fileInfo && fileName && fileSize) {
            uploadPrompt.classList.add('d-none');
            fileInfo.classList.remove('d-none');
            fileName.textContent = file.name;
            fileSize.textContent = formatFileSize(file.size);
        }
        
        // 如果标题为空，使用文件名
        const titleInput = document.getElementById('titleInput');
        if (titleInput && !titleInput.value.trim()) {
            titleInput.value = file.name.replace(/\.[^/.]+$/, ''); // 移除扩展名
        }
    }
}

// 拖拽上传处理
function initDragAndDrop() {
    const dropZone = document.querySelector('.border-dashed');
    const fileInput = document.getElementById('fileInput');
    
    if (!dropZone || !fileInput) {
        return;
    }
    
    // 阻止默认拖拽行为
    ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
        dropZone.addEventListener(eventName, preventDefaults, false);
        document.body.addEventListener(eventName, preventDefaults, false);
    });
    
    // 拖拽进入和悬停效果
    ['dragenter', 'dragover'].forEach(eventName => {
        dropZone.addEventListener(eventName, highlight, false);
    });
    
    ['dragleave', 'drop'].forEach(eventName => {
        dropZone.addEventListener(eventName, unhighlight, false);
    });
    
    // 处理文件拖放
    dropZone.addEventListener('drop', handleDrop, false);
    
    function preventDefaults(e) {
        e.preventDefault();
        e.stopPropagation();
    }
    
    function highlight(e) {
        dropZone.classList.add('border-primary');
        dropZone.style.backgroundColor = 'rgba(13, 110, 253, 0.1)';
    }
    
    function unhighlight(e) {
        dropZone.classList.remove('border-primary');
        dropZone.style.backgroundColor = '';
    }
    
    function handleDrop(e) {
        const dt = e.dataTransfer;
        const files = dt.files;
        
        if (files && files.length > 0) {
            fileInput.files = files;
            handleFileSelect({ target: fileInput });
        }
    }
    
    debugLog('✅ 拖拽上传初始化完成');
}

// 导出给HTML使用的函数
window.showUploadModal = function() {
    debugLog('显示上传模态框');
    try {
        const modalElement = document.getElementById('uploadModal');
        if (!modalElement) {
            debugLog('错误: 找不到uploadModal元素');
            updateStatus('模态框元素未找到', 'danger');
            return;
        }
        
        // 检查Bootstrap是否可用
        if (typeof bootstrap !== 'undefined' && bootstrap.Modal) {
            // 使用Bootstrap的data属性方式显示模态框
            const modal = bootstrap.Modal.getOrCreateInstance(modalElement);
            modal.show();
            debugLog('上传模态框已显示');
        } else {
            // 备用方法：直接操作CSS类
            debugLog('Bootstrap不可用，使用备用方法');
            modalElement.classList.add('show');
            modalElement.style.display = 'block';
            modalElement.setAttribute('aria-hidden', 'false');
            
            // 添加背景遮罩
            const backdrop = document.createElement('div');
            backdrop.className = 'modal-backdrop fade show';
            backdrop.id = 'uploadModalBackdrop';
            document.body.appendChild(backdrop);
            document.body.classList.add('modal-open');
            
            debugLog('上传模态框已显示（备用方法）');
        }
    } catch (error) {
        debugLog('显示上传模态框失败:', error);
        updateStatus('模态框显示失败: ' + error.message, 'danger');
    }
};

window.showCategoryModal = function() {
    debugLog('显示分类模态框');
    try {
        const modalElement = document.getElementById('categoryModal');
        if (!modalElement) {
            debugLog('错误: 找不到categoryModal元素');
            updateStatus('模态框元素未找到', 'danger');
            return;
        }
        
        // 检查Bootstrap是否可用
        if (typeof bootstrap !== 'undefined' && bootstrap.Modal) {
            // 使用Bootstrap的data属性方式显示模态框
            const modal = bootstrap.Modal.getOrCreateInstance(modalElement);
            modal.show();
            debugLog('分类模态框已显示');
        } else {
            // 备用方法：直接操作CSS类
            debugLog('Bootstrap不可用，使用备用方法');
            modalElement.classList.add('show');
            modalElement.style.display = 'block';
            modalElement.setAttribute('aria-hidden', 'false');
            
            // 添加背景遮罩
            const backdrop = document.createElement('div');
            backdrop.className = 'modal-backdrop fade show';
            backdrop.id = 'categoryModalBackdrop';
            document.body.appendChild(backdrop);
            document.body.classList.add('modal-open');
            
            debugLog('分类模态框已显示（备用方法）');
        }
    } catch (error) {
        debugLog('显示分类模态框失败:', error);
        updateStatus('模态框显示失败: ' + error.message, 'danger');
    }
};

// 添加备用的模态框关闭方法
window.closeModal = function(modalId) {
    debugLog('关闭模态框:', modalId);
    try {
        const modalElement = document.getElementById(modalId);
        if (!modalElement) {
            return;
        }
        
        if (typeof bootstrap !== 'undefined' && bootstrap.Modal) {
            const modal = bootstrap.Modal.getInstance(modalElement);
            if (modal) {
                modal.hide();
            }
        } else {
            // 备用关闭方法
            modalElement.classList.remove('show');
            modalElement.style.display = 'none';
            modalElement.setAttribute('aria-hidden', 'true');
            
            // 移除背景遮罩
            const backdrop = document.getElementById(modalId + 'Backdrop');
            if (backdrop) {
                backdrop.remove();
            }
            document.body.classList.remove('modal-open');
        }
    } catch (error) {
        debugLog('关闭模态框失败:', error);
    }
};

window.uploadDocument = uploadDocument;
window.createCategory = createCategory;

window.searchDocuments = function() {
    debugLog('搜索文档');
    const searchInput = document.getElementById('searchInput');
    const searchTerm = searchInput ? searchInput.value.trim() : '';
    
    if (searchTerm) {
        debugLog('搜索关键词:', searchTerm);
        // 这里可以实现搜索逻辑
        updateStatus(`正在搜索: ${searchTerm}`, 'info');
    } else {
        // 清空搜索，重新加载所有文档
        loadDocuments();
    }
};

window.filterDocuments = function() {
    debugLog('筛选文档');
    const categoryFilter = document.getElementById('categoryFilter');
    const categoryId = categoryFilter ? categoryFilter.value : '';
    
    if (categoryId) {
        debugLog('筛选分类ID:', categoryId);
        // 这里可以实现分类筛选逻辑
        updateStatus(`正在筛选分类...`, 'info');
    } else {
        // 清空筛选，重新加载所有文档
        loadDocuments();
    }
};

debugLog('✅ documents-debug.js 加载完成');

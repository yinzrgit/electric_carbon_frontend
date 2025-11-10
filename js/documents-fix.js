// 多标签文档管理系统
const API_BASE_URL = 'http://localhost:5000/api';
let currentTags = [];
let currentCategories = [];
let currentDocuments = [];
let currentPage = 1;
let selectedTags = new Set();

document.addEventListener('DOMContentLoaded', function() {
    // 初始化加载
    initializeSystem();
    
    // 为上传文档按钮添加事件监听器
    const uploadDocumentBtn = document.getElementById('uploadDocumentBtn');
    if (uploadDocumentBtn) {
        uploadDocumentBtn.addEventListener('click', uploadDocument);
    }
    
    // 为文件输入框添加事件监听器
    const fileInput = document.getElementById('fileInput');
    if (fileInput) {
        fileInput.addEventListener('change', handleFileSelection);
    }
    
    // 为创建标签按钮添加事件监听器
    const createCategoryBtn = document.getElementById('createCategoryBtn');
    if (createCategoryBtn) {
        createCategoryBtn.addEventListener('click', createTag);
    }
    
    // 为搜索输入框添加事件监听器
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
        searchInput.addEventListener('input', function() {
            loadDocuments();
        });
    }
    
    // 为管理标签按钮添加事件监听器
    const manageCategoriesBtn = document.getElementById('manageCategoriesBtn');
    if (manageCategoriesBtn) {
        manageCategoriesBtn.addEventListener('click', function() {
            loadTagsForManagement();
            const modal = new bootstrap.Modal(document.getElementById('categoryManageModal'));
            modal.show();
        });
    }
    
    console.log('多标签文档系统已加载');
});

// 处理文件选择
function handleFileSelection(event) {
    const fileInput = event.target;
    const file = fileInput.files[0];
    const fileInfo = document.getElementById('fileInfo');
    const fileName = document.getElementById('fileName');
    const fileSize = document.getElementById('fileSize');
    const titleInput = document.getElementById('titleInput');
    const uploadArea = fileInput.closest('.border-dashed');
    const uploadPrompt = uploadArea ? uploadArea.querySelector('.upload-prompt') : null;
    
    if (file) {
        // 显示文件信息
        if (fileName) fileName.textContent = file.name;
        if (fileSize) fileSize.textContent = formatFileSize(file.size);
        
        // 显示文件信息区域，隐藏上传提示
        if (fileInfo) fileInfo.classList.remove('d-none');
        if (uploadPrompt) uploadPrompt.classList.add('d-none');
        
        // 自动填充标题字段（去掉文件扩展名）
        const fileNameWithoutExt = file.name.replace(/\.[^/.]+$/, '');
        if (titleInput && !titleInput.value.trim()) {
            titleInput.value = fileNameWithoutExt;
        }
        
        // 添加选中状态样式
        if (uploadArea) {
            uploadArea.classList.add('file-selected');
            uploadArea.style.borderColor = 'var(--success-color, #28a745)';
            uploadArea.style.backgroundColor = 'rgba(40, 167, 69, 0.1)';
        }
        
        console.log('文件已选择:', file.name, '大小:', formatFileSize(file.size));
    } else {
        // 重置状态
        resetFileSelection();
    }
}

// 重置文件选择状态
function resetFileSelection() {
    const fileInfo = document.getElementById('fileInfo');
    const uploadArea = document.querySelector('.border-dashed');
    const uploadPrompt = uploadArea ? uploadArea.querySelector('.upload-prompt') : null;
    
    if (fileInfo) {
        fileInfo.classList.add('d-none');
    }
    
    if (uploadPrompt) {
        uploadPrompt.classList.remove('d-none');
    }
    
    if (uploadArea) {
        uploadArea.classList.remove('file-selected');
        uploadArea.style.borderColor = '';
        uploadArea.style.backgroundColor = '';
    }
}

// 格式化文件大小
function formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

// 初始化系统
async function initializeSystem() {
    try {
        showLoading();
        await Promise.all([
            loadTags(),
            loadCategories(),
            loadDocuments()
        ]);
        hideLoading();
    } catch (error) {
        console.error('初始化系统失败:', error);
        hideLoading();
        showError('初始化系统失败: ' + error.message);
    }
}

// 自动登录获取token
async function ensureAuthentication() {
    let token = localStorage.getItem('token');
    if (token) {
        return token;
    }
    
    try {
        console.log('正在自动登录获取token...');
        const response = await fetch(`${API_BASE_URL}/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                username: 'admin',
                password: 'admin123'
            })
        });
        
        if (!response.ok) {
            throw new Error(`登录失败: ${response.status}`);
        }
        
        const result = await response.json();
        if (result.success) {
            token = result.token;
            localStorage.setItem('token', token);
            console.log('自动登录成功');
            return token;
        } else {
            throw new Error(result.message || '登录失败');
        }
    } catch (error) {
        console.error('自动登录失败:', error);
        return null;
    }
}

// 加载标签
async function loadTags() {
    try {
        const token = await ensureAuthentication();
        if (!token) {
            throw new Error('无法获取认证token');
        }
        
        const response = await fetch(`${API_BASE_URL}/documents/categories`, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
        
        const result = await response.json();
        
        if (result.success) {
            currentTags = result.result || [];
            updateTagFilters();
            updateTagSelector();
            return currentTags;
        } else {
            throw new Error(result.message || '获取标签失败');
        }
    } catch (error) {
        console.error('加载标签失败:', error);
        currentTags = getDefaultTags();
        updateTagFilters();
        updateTagSelector();
        return currentTags;
    }
}

// 加载分类
async function loadCategories() {
    try {
        const token = await ensureAuthentication();
        if (!token) {
            throw new Error('无法获取认证token');
        }
        
        const response = await fetch(`${API_BASE_URL}/documents/categories`, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
        
        const result = await response.json();
        
        if (result.success) {
            currentCategories = result.result || [];
            updateCategorySelector();
            return currentCategories;
        } else {
            throw new Error(result.message || '获取分类失败');
        }
    } catch (error) {
        console.error('加载分类失败:', error);
        currentCategories = getDefaultCategories();
        updateCategorySelector();
        return currentCategories;
    }
}

// 获取默认分类
function getDefaultCategories() {
    return [
        { id: '1', name: '碳排放标准', description: '碳排放计算相关的标准文档' },
        { id: '2', name: '技术规范', description: '电力行业技术规范文档' },
        { id: '3', name: '统计数据', description: '电力碳排放统计数据' },
        { id: '4', name: '研究报告', description: '电碳领域研究报告' },
        { id: '5', name: '法律法规', description: '相关法律法规文档' }
    ];
}

// 获取默认标签
function getDefaultTags() {
    return [
        {id: '1', name: '碳排放标准', description: '碳排放计算相关的标准文档', color: '#007bff'},
        {id: '2', name: '技术规范', description: '电力行业技术规范文档', color: '#28a745'},
        {id: '3', name: '政策法规', description: '相关政策法规文档', color: '#dc3545'}
    ];
}

// 更新标签筛选器
function updateTagFilters() {
    const tagFilters = document.getElementById('tagFilters');
    if (!tagFilters) return;
    
    tagFilters.innerHTML = '';
    
    // 添加"全部"按钮
    const allBtn = document.createElement('button');
    allBtn.className = `btn btn-sm me-1 mb-1 ${selectedTags.size === 0 ? 'btn-primary' : 'btn-outline-primary'}`;
    allBtn.textContent = '全部';
    allBtn.onclick = () => {
        selectedTags.clear();
        updateTagFilters();
        loadDocuments();
    };
    tagFilters.appendChild(allBtn);
    
    // 添加标签筛选按钮
    currentTags.forEach(tag => {
        const btn = document.createElement('button');
        const isSelected = selectedTags.has(tag.id);
        btn.className = `btn btn-sm me-1 mb-1 ${isSelected ? 'btn-primary' : 'btn-outline-primary'}`;
        btn.textContent = tag.name;
        btn.style.borderColor = tag.color;
        if (!isSelected) {
            btn.style.color = tag.color;
        }
        btn.onclick = () => {
            if (selectedTags.has(tag.id)) {
                selectedTags.delete(tag.id);
            } else {
                selectedTags.add(tag.id);
            }
            updateTagFilters();
            loadDocuments();
        };
        tagFilters.appendChild(btn);
    });
}

// 更新标签选择器（上传文档时使用）
function updateTagSelector() {
    const tagsSelect = document.getElementById('tagsSelect');
    if (!tagsSelect) return;
    
    tagsSelect.innerHTML = '';
    
    currentTags.forEach(tag => {
        const div = document.createElement('div');
        div.className = 'form-check mb-2';
        
        const checkbox = document.createElement('input');
        checkbox.className = 'form-check-input';
        checkbox.type = 'checkbox';
        checkbox.id = `tag_${tag.id}`;
        checkbox.value = tag.id;
        
        const label = document.createElement('label');
        label.className = 'form-check-label';
        label.htmlFor = `tag_${tag.id}`;
        label.innerHTML = `<span class="badge me-2" style="background-color: ${tag.color}">${tag.name}</span>${tag.description || ''}`;
        
        div.appendChild(checkbox);
        div.appendChild(label);
        tagsSelect.appendChild(div);
    });
}

// 更新分类选择器（上传文档时使用）
function updateCategorySelector() {
    const categorySelect = document.getElementById('categorySelect');
    if (!categorySelect) return;
    
    categorySelect.innerHTML = '<option value="">请选择分类</option>';
    
    currentCategories.forEach(category => {
        const option = document.createElement('option');
        option.value = category.id;
        option.textContent = category.name;
        categorySelect.appendChild(option);
    });
}

// 加载标签管理列表
async function loadTagsForManagement() {
    try {
        const token = await ensureAuthentication();
        if (!token) {
            throw new Error('无法获取认证token');
        }
        
        const response = await fetch(`${API_BASE_URL}/documents/categories`, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
        
        const result = await response.json();
        
        if (result.success) {
            const tags = result.result || [];
            updateTagManagementList(tags);
        } else {
            throw new Error(result.message || '获取标签失败');
        }
    } catch (error) {
        console.error('加载标签管理列表失败:', error);
        showError('加载标签管理列表失败: ' + error.message);
    }
}

// 更新标签管理列表
function updateTagManagementList(tags) {
    const categoryList = document.getElementById('categoryList');
    if (!categoryList) return;
    
    categoryList.innerHTML = '';
    
    if (!Array.isArray(tags) || tags.length === 0) {
        categoryList.innerHTML = '<div class="text-center text-muted py-3">暂无标签</div>';
        return;
    }
    
    tags.forEach(tag => {
        if (!tag) return;
        
        const item = document.createElement('div');
        item.className = 'list-group-item d-flex justify-content-between align-items-center';
        
        item.innerHTML = `
            <div class="d-flex align-items-center">
                <span class="badge me-3" style="background-color: ${tag.color || '#007bff'}">${tag.name || '未命名标签'}</span>
                <div>
                    <div class="fw-medium">${tag.name || '未命名标签'}</div>
                    <small class="text-muted">${tag.description || '无描述'}</small>
                </div>
            </div>
            <button class="btn btn-outline-danger btn-sm" onclick="showDeleteTagConfirmation('${tag.id}', '${tag.name || '未命名标签'}')">
                <i class="fas fa-trash-alt"></i>
            </button>
        `;
        
        categoryList.appendChild(item);
    });
}

// 显示删除标签确认对话框
function showDeleteTagConfirmation(tagId, tagName) {
    document.getElementById('deleteCategoryName').textContent = tagName;
    
    const confirmBtn = document.getElementById('confirmDeleteCategoryBtn');
    confirmBtn.onclick = () => deleteTag(tagId);
    
    const modal = new bootstrap.Modal(document.getElementById('deleteCategoryModal'));
    modal.show();
}

// 删除标签
async function deleteTag(tagId) {
    try {
        const token = await ensureAuthentication();
        if (!token) {
            throw new Error('无法获取认证token');
        }
        
        const response = await fetch(`${API_BASE_URL}/documents/categories/${tagId}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
        
        const result = await response.json();
        
        if (result.success) {
            showSuccess('标签删除成功');
            
            // 关闭确认对话框
            const modal = bootstrap.Modal.getInstance(document.getElementById('deleteCategoryModal'));
            modal.hide();
            
            // 重新加载标签和文档
            await loadTags();
            await loadTagsForManagement();
            await loadDocuments();
        } else {
            throw new Error(result.message || '删除标签失败');
        }
    } catch (error) {
        console.error('删除标签失败:', error);
        showError('删除标签失败: ' + error.message);
    }
}

// 创建标签
async function createTag() {
    const name = document.getElementById('categoryName')?.value?.trim();
    const description = document.getElementById('categoryDescription')?.value?.trim();
    
    if (!name) {
        showError('请输入标签名称');
        return;
    }
    
    try {
        const token = await ensureAuthentication();
        if (!token) {
            throw new Error('无法获取认证token');
        }
        
        const response = await fetch(`${API_BASE_URL}/documents/categories`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
                name: name,
                description: description || ''
            })
        });
        
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
        
        const result = await response.json();
        
        if (result.success) {
            showSuccess('标签创建成功');
            
            // 清空表单
            document.getElementById('categoryName').value = '';
            document.getElementById('categoryDescription').value = '';
            
            // 关闭模态框
            const modal = bootstrap.Modal.getInstance(document.getElementById('categoryModal'));
            modal.hide();
            
            // 重新加载标签
            await loadTags();
        } else {
            throw new Error(result.message || '创建标签失败');
        }
    } catch (error) {
        console.error('创建标签失败:', error);
        showError('创建标签失败: ' + error.message);
    }
}

// 上传文档
async function uploadDocument() {
    const fileInput = document.getElementById('fileInput');
    const titleInput = document.getElementById('titleInput');
    const descriptionInput = document.getElementById('descriptionInput');
    const categorySelect = document.getElementById('categorySelect');
    const customTagsInput = document.getElementById('customTagsInput');
    
    if (!fileInput.files[0]) {
        showError('请选择要上传的文件');
        return;
    }
    
    // 获取选中的分类
    const selectedCategoryId = categorySelect ? categorySelect.value : '';
    
    // 获取选中的标签
    const selectedTagIds = [];
    const tagCheckboxes = document.querySelectorAll('#tagsSelect input[type="checkbox"]:checked');
    tagCheckboxes.forEach(checkbox => {
        selectedTagIds.push(checkbox.value);
    });
    
    // 获取自定义标签
    const customTags = customTagsInput.value.trim();
    
    if (!selectedCategoryId && selectedTagIds.length === 0 && !customTags) {
        showError('请至少选择一个分类、标签或输入自定义标签');
        return;
    }
    
    try {
        const token = await ensureAuthentication();
        if (!token) {
            throw new Error('无法获取认证token');
        }
        
        const formData = new FormData();
        formData.append('file', fileInput.files[0]);
        formData.append('title', titleInput.value.trim() || fileInput.files[0].name);
        formData.append('description', descriptionInput.value.trim() || '');
        
        // 添加分类ID
        if (selectedCategoryId) {
            formData.append('category_id', selectedCategoryId);
        }
        
        // 合并选中的标签ID和自定义标签
        let allTags = [...selectedTagIds];
        if (customTags) {
            allTags.push(...customTags.split(',').map(tag => tag.trim()).filter(tag => tag));
        }
        if (allTags.length > 0) {
            formData.append('tags_str', allTags.join(','));
        }
        
        const response = await fetch(`${API_BASE_URL}/documents/upload`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`
            },
            body: formData
        });
        
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
        
        const result = await response.json();
        
        if (result.success) {
            showSuccess('文档上传成功');
            
            // 清空表单
            document.getElementById('uploadForm').reset();
            document.querySelectorAll('#tagsSelect input[type="checkbox"]').forEach(cb => cb.checked = false);
            if (categorySelect) categorySelect.value = '';
            
            // 重置文件选择状态
            resetFileSelection();
            
            // 关闭模态框
            const modal = bootstrap.Modal.getInstance(document.getElementById('uploadModal'));
            modal.hide();
            
            // 重新加载文档
            await loadDocuments();
        } else {
            throw new Error(result.message || '上传文档失败');
        }
    } catch (error) {
        console.error('上传文档失败:', error);
        showError('上传文档失败: ' + error.message);
    }
}

// 加载文档
async function loadDocuments() {
    try {
        showLoading();
        
        const token = await ensureAuthentication();
        if (!token) {
            throw new Error('无法获取认证token');
        }

        let url = `${API_BASE_URL}/documents?page=${currentPage}`;
        
        // 添加标签筛选
        if (selectedTags.size > 0) {
            url += `&tag_ids=${Array.from(selectedTags).join(',')}`;
        }
        
        // 添加搜索关键词
        const searchInput = document.getElementById('searchInput');
        if (searchInput && searchInput.value.trim()) {
            url += `&search=${encodeURIComponent(searchInput.value.trim())}`;
        }
        
        const response = await fetch(url, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
        
        const result = await response.json();
        
        if (result.success) {
            currentDocuments = result.result.documents || [];
            // 保存分页信息
            const paginationInfo = {
                total: result.result.total || 0,
                page: result.result.page || 1,
                per_page: result.result.per_page || 10,
                total_pages: result.result.total_pages || 1
            };
            
            updateDocumentsDisplay();
            updatePagination(paginationInfo);
            hideLoading();
            return currentDocuments;
        } else {
            throw new Error(result.message || '获取文档失败');
        }
    } catch (error) {
        console.error('加载文档失败:', error);
        hideLoading();
        showError('加载文档失败: ' + error.message);
        return [];
    }
}

// 更新文档显示
function updateDocumentsDisplay() {
    const container = document.getElementById('documentsContainer');
    const documentCount = document.getElementById('documentCount');
    
    if (!container) return;
    
    // 更新文档数量
    if (documentCount) {
        documentCount.textContent = currentDocuments.length;
    }
    
    // 清空现有内容
    container.innerHTML = '';
    
    if (currentDocuments.length === 0) {
        container.innerHTML = `
            <div class="text-center py-5">
                <i class="fas fa-file-alt fa-3x text-muted mb-3"></i>
                <h5 class="text-muted">暂无文档</h5>
                <p class="text-muted">点击上传按钮添加文档</p>
            </div>
        `;
        return;
    }
    
    // 显示文档列表
    currentDocuments.forEach(doc => {
        const docElement = createDocumentElement(doc);
        container.appendChild(docElement);
    });
}

// 更新分页控件
function updatePagination(paginationInfo) {
    const paginationContainer = document.getElementById('pagination');
    if (!paginationContainer) return;
    
    paginationContainer.innerHTML = '';
    
    const { total, page, per_page, total_pages } = paginationInfo;
    
    // 如果只有一页或没有数据，不显示分页
    if (total_pages <= 1) {
        return;
    }
    
    // 上一页按钮
    const prevLi = document.createElement('li');
    prevLi.className = `page-item ${page <= 1 ? 'disabled' : ''}`;
    prevLi.innerHTML = `
        <a class="page-link" href="#" onclick="goToPage(${page - 1}); return false;">
            <i class="fas fa-chevron-left"></i> 上一页
        </a>
    `;
    paginationContainer.appendChild(prevLi);
    
    // 页码按钮
    const startPage = Math.max(1, page - 2);
    const endPage = Math.min(total_pages, page + 2);
    
    // 如果不是从第1页开始，显示第1页和省略号
    if (startPage > 1) {
        const firstLi = document.createElement('li');
        firstLi.className = 'page-item';
        firstLi.innerHTML = `<a class="page-link" href="#" onclick="goToPage(1); return false;">1</a>`;
        paginationContainer.appendChild(firstLi);
        
        if (startPage > 2) {
            const ellipsisLi = document.createElement('li');
            ellipsisLi.className = 'page-item disabled';
            ellipsisLi.innerHTML = `<span class="page-link">...</span>`;
            paginationContainer.appendChild(ellipsisLi);
        }
    }
    
    // 显示当前页附近的页码
    for (let i = startPage; i <= endPage; i++) {
        const pageLi = document.createElement('li');
        pageLi.className = `page-item ${i === page ? 'active' : ''}`;
        pageLi.innerHTML = `<a class="page-link" href="#" onclick="goToPage(${i}); return false;">${i}</a>`;
        paginationContainer.appendChild(pageLi);
    }
    
    // 如果不是到最后一页，显示省略号和最后一页
    if (endPage < total_pages) {
        if (endPage < total_pages - 1) {
            const ellipsisLi = document.createElement('li');
            ellipsisLi.className = 'page-item disabled';
            ellipsisLi.innerHTML = `<span class="page-link">...</span>`;
            paginationContainer.appendChild(ellipsisLi);
        }
        
        const lastLi = document.createElement('li');
        lastLi.className = 'page-item';
        lastLi.innerHTML = `<a class="page-link" href="#" onclick="goToPage(${total_pages}); return false;">${total_pages}</a>`;
        paginationContainer.appendChild(lastLi);
    }
    
    // 下一页按钮
    const nextLi = document.createElement('li');
    nextLi.className = `page-item ${page >= total_pages ? 'disabled' : ''}`;
    nextLi.innerHTML = `
        <a class="page-link" href="#" onclick="goToPage(${page + 1}); return false;">
            下一页 <i class="fas fa-chevron-right"></i>
        </a>
    `;
    paginationContainer.appendChild(nextLi);
    
    // 更新文档总数显示
    const documentCount = document.getElementById('documentCount');
    if (documentCount) {
        documentCount.textContent = total.toString();
    }
}

// 跳转到指定页面
function goToPage(page) {
    if (page < 1) return;
    currentPage = page;
    loadDocuments();
}

// 创建文档元素
function createDocumentElement(doc) {
    const div = document.createElement('div');
    div.className = 'border-bottom p-3';
    
    // 获取文档标签和分类
    const tagElements = [];
    
    // 添加分类标签（如果存在category_id）
    if (doc.category_id) {
        const category = currentTags.find(t => t.id === doc.category_id);
        if (category) {
            tagElements.push(`<span class="badge me-1" style="background-color: ${category.color}">${category.name}</span>`);
        } else {
            tagElements.push(`<span class="badge bg-primary me-1">分类${doc.category_id}</span>`);
        }
    }
    
    // 添加其他标签（如果存在tags数组）
    if (doc.tags && Array.isArray(doc.tags) && doc.tags.length > 0) {
        doc.tags.forEach(tagId => {
            // 避免重复显示分类标签
            if (tagId === doc.category_id) return;
            
            const tag = currentTags.find(t => t.id === tagId);
            if (tag) {
                tagElements.push(`<span class="badge me-1" style="background-color: ${tag.color}">${tag.name}</span>`);
            } else {
                tagElements.push(`<span class="badge bg-secondary me-1">标签${tagId}</span>`);
            }
        });
    }
    
    // 如果既没有category_id也没有tags，显示默认标签
    if (!doc.category_id && (!doc.tags || doc.tags.length === 0)) {
        tagElements.push(`<span class="badge bg-light text-dark me-1">未分类</span>`);
    }
    
    const tagElementsHtml = tagElements.join('');
    
    div.innerHTML = `
        <div class="row align-items-center">
            <div class="col-md-8">
                <div class="d-flex align-items-center mb-2">
                    <i class="${getFileIcon(doc.filename)} fa-2x text-primary me-3"></i>
                    <div>
                        <h6 class="mb-1 fw-bold">${doc.title}</h6>
                        <p class="mb-1 text-muted small">${doc.description || '无描述'}</p>
                        <div class="mb-1">${tagElementsHtml}</div>
                        <small class="text-muted">
                            ${formatDate(doc.upload_time)} • ${(doc.file_size / 1024).toFixed(1)} KB
                        </small>
                    </div>
                </div>
            </div>
            <div class="col-md-4 text-end">
                <div class="btn-group" role="group">
                    <button class="btn btn-outline-primary btn-sm" onclick="viewDocument('${doc.id}')">
                        <i class="fas fa-eye"></i> 查看
                    </button>
                    <button class="btn btn-outline-success btn-sm" onclick="downloadDocument('${doc.id}')">
                        <i class="fas fa-download"></i> 下载
                    </button>
                    <button class="btn btn-outline-danger btn-sm" onclick="deleteDocument('${doc.id}')">
                        <i class="fas fa-trash-alt"></i> 删除
                    </button>
                </div>
            </div>
        </div>
    `;
    
    return div;
}

// 查看文档
async function viewDocument(documentId) {
    const doc = currentDocuments.find(d => d.id === documentId);
    if (!doc) return;
    
    // 更新模态框内容
    document.getElementById('documentTitle').textContent = doc.title;
    document.getElementById('documentDate').textContent = formatDate(doc.upload_time);
    document.getElementById('documentSize').textContent = `${(doc.file_size / 1024).toFixed(1)} KB`;
    document.getElementById('documentType').textContent = doc.filename.split('.').pop().toUpperCase();
    document.getElementById('documentDescription').textContent = doc.description || '无描述';
    
    // 显示标签
    const tagsList = document.getElementById('documentTagsList');
    const tagsInfo = document.getElementById('documentTags');
    
    // 获取文档标签和分类
    const tagElements = [];
    
    // 添加分类标签（如果存在category_id）
    if (doc.category_id) {
        const category = currentTags.find(t => t.id === doc.category_id);
        if (category) {
            tagElements.push(`<span class="badge me-1" style="background-color: ${category.color}">${category.name}</span>`);
        } else {
            tagElements.push(`<span class="badge bg-primary me-1">分类${doc.category_id}</span>`);
        }
    }
    
    // 添加其他标签（如果存在tags数组）
    if (doc.tags && Array.isArray(doc.tags) && doc.tags.length > 0) {
        doc.tags.forEach(tagId => {
            // 避免重复显示分类标签
            if (tagId === doc.category_id) return;
            
            const tag = currentTags.find(t => t.id === tagId);
            if (tag) {
                tagElements.push(`<span class="badge me-1" style="background-color: ${tag.color}">${tag.name}</span>`);
            } else {
                tagElements.push(`<span class="badge bg-secondary me-1">标签${tagId}</span>`);
            }
        });
    }
    
    // 如果既没有category_id也没有tags，显示默认标签
    if (!doc.category_id && (!doc.tags || doc.tags.length === 0)) {
        tagElements.push(`<span class="badge bg-light text-dark me-1">未分类</span>`);
    }
    
    const tagElementsHtml = tagElements.join('');
    
    if (tagsList) tagsList.innerHTML = tagElementsHtml;
    if (tagsInfo) tagsInfo.innerHTML = tagElementsHtml;
    
    // 设置下载按钮
    const downloadBtn = document.getElementById('downloadBtn');
    if (downloadBtn) {
        downloadBtn.onclick = () => downloadDocument(documentId);
    }
    
    // 加载文档预览内容
    await loadDocumentPreview(documentId);
    
    // 显示模态框
    const modal = new bootstrap.Modal(document.getElementById('documentModal'));
    modal.show();
}

// 加载文档预览内容
async function loadDocumentPreview(documentId) {
    const token = localStorage.getItem('token');
    if (!token) {
        showError('请先登录');
        return;
    }
    
    const previewContainer = document.getElementById('documentPreview');
    if (!previewContainer) return;
    
    // 显示加载状态
    previewContainer.innerHTML = '<div class="text-center"><i class="fas fa-spinner fa-spin"></i> 正在加载预览...</div>';
    
    try {
        const response = await fetch(`${API_BASE_URL}/documents/${documentId}/preview`, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        });
        
        const result = await response.json();
        
        if (result.success) {
            const { content, type, filename, file_type } = result.data;
            
            // 根据预览类型显示不同内容
            switch (type) {
                case 'text':
                    previewContainer.innerHTML = `<pre style="white-space: pre-wrap; font-family: inherit; margin: 0;">${escapeHtml(content)}</pre>`;
                    break;
                case 'image':
                    previewContainer.innerHTML = `
                        <div class="text-center">
                            <img src="${API_BASE_URL}${content}?token=${token}" 
                                 alt="${filename}" 
                                 class="img-fluid" 
                                 style="max-width: 100%; max-height: 300px; object-fit: contain;">
                        </div>`;
                    break;
                case 'info':
                case 'error':
                    previewContainer.innerHTML = `
                        <div class="alert alert-${type === 'error' ? 'warning' : 'info'} mb-0">
                            <i class="fas fa-${type === 'error' ? 'exclamation-triangle' : 'info-circle'} me-2"></i>
                            ${content}
                        </div>`;
                    break;
                default:
                    previewContainer.innerHTML = `
                        <div class="alert alert-secondary mb-0">
                            <i class="fas fa-file me-2"></i>
                            ${content}
                        </div>`;
            }
        } else {
            previewContainer.innerHTML = `
                <div class="alert alert-danger mb-0">
                    <i class="fas fa-exclamation-triangle me-2"></i>
                    预览失败: ${result.message}
                </div>`;
        }
    } catch (error) {
        console.error('加载预览失败:', error);
        previewContainer.innerHTML = `
            <div class="alert alert-danger mb-0">
                <i class="fas fa-exclamation-triangle me-2"></i>
                预览失败: 网络错误
            </div>`;
    }
}

// HTML转义函数，防止XSS攻击
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// 下载文档
async function downloadDocument(documentId) {
    try {
        const token = await ensureAuthentication();
        if (!token) {
            showError('请先登录');
            return;
        }
        
        // 显示下载中提示
        showLoading();
        
        const response = await fetch(`${API_BASE_URL}/documents/${documentId}/download`, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
        
        // 获取文件名和内容类型
        const contentDisposition = response.headers.get('Content-Disposition');
        const contentType = response.headers.get('Content-Type') || 'application/octet-stream';
        
        let filename = `document_${documentId}`;
        if (contentDisposition) {
            // 更准确的文件名解析
            const filenameMatch = contentDisposition.match(/filename\*?=['"]?([^'";]+)['"]?/);
            if (filenameMatch && filenameMatch[1]) {
                filename = decodeURIComponent(filenameMatch[1]);
            } else {
                // 备用解析方法
                const fallbackMatch = contentDisposition.match(/filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/);
                if (fallbackMatch && fallbackMatch[1]) {
                    filename = fallbackMatch[1].replace(/['"]/g, '');
                }
            }
        }
        
        // 获取文件数据，保持原始的 MIME 类型
        const arrayBuffer = await response.arrayBuffer();
        const blob = new Blob([arrayBuffer], { type: contentType });
        
        // 创建下载链接
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.style.display = 'none';
        a.href = url;
        a.download = filename;
        
        // 触发下载
        document.body.appendChild(a);
        a.click();
        
        // 清理
        setTimeout(() => {
            window.URL.revokeObjectURL(url);
            document.body.removeChild(a);
        }, 100);
        
        hideLoading();
        showSuccess('文档下载成功');
        
        // 下载成功后自动刷新文档列表
        try {
            await loadDocuments();
        } catch (refreshError) {
            console.warn('刷新文档列表失败:', refreshError);
            // 不显示错误，因为下载已经成功了
        }
        
    } catch (error) {
        hideLoading();
        console.error('下载文档失败:', error);
        showError('下载文档失败: ' + error.message);
    }
}

// 删除文档
async function deleteDocument(documentId) {
    const doc = currentDocuments.find(d => d.id === documentId);
    if (!doc) return;
    
    if (!confirm(`确定要删除文档"${doc.title}"吗？此操作不可逆。`)) {
        return;
    }
    
    try {
        const token = await ensureAuthentication();
        if (!token) {
            throw new Error('无法获取认证token');
        }
        
        const response = await fetch(`${API_BASE_URL}/documents/${documentId}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
        
        const result = await response.json();
        
        if (result.success) {
            showSuccess('文档删除成功');
            await loadDocuments();
        } else {
            throw new Error(result.message || '删除文档失败');
        }
    } catch (error) {
        console.error('删除文档失败:', error);
        showError('删除文档失败: ' + error.message);
    }
}

// 获取文件图标
function getFileIcon(filename) {
    const ext = filename.split('.').pop().toLowerCase();
    const iconMap = {
        'pdf': 'fas fa-file-pdf',
        'doc': 'fas fa-file-word',
        'docx': 'fas fa-file-word',
        'xls': 'fas fa-file-excel',
        'xlsx': 'fas fa-file-excel',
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

// 格式化日期
function formatDate(dateString) {
    if (!dateString) return '未知时间';
    
    try {
        const date = new Date(dateString);
        return date.toLocaleDateString('zh-CN', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit'
        });
    } catch (error) {
        return '未知时间';
    }
}

// 显示加载状态
function showLoading() {
    const container = document.getElementById('documentsContainer');
    if (container) {
        container.innerHTML = `
            <div class="text-center py-5">
                <div class="spinner-border text-primary" role="status">
                    <span class="visually-hidden">加载中...</span>
                </div>
                <p class="mt-2 text-muted">正在加载...</p>
            </div>
        `;
    }
}

// 隐藏加载状态
function hideLoading() {
    // 加载状态会被实际内容替换，无需特殊处理
}

// 显示成功消息
function showSuccess(message) {
    showToast(message, 'success');
}

// 显示错误消息
function showError(message) {
    showToast(message, 'error');
}

// 显示Toast消息
function showToast(message, type = 'success') {
    const toast = document.getElementById('toast');
    const toastMessage = document.getElementById('toastMessage');
    
    if (toast && toastMessage) {
        // 设置消息内容
        toastMessage.textContent = message;
        
        // 设置样式
        toast.className = `toast align-items-center text-white border-0 ${type === 'success' ? 'bg-success' : 'bg-danger'}`;
        
        // 显示Toast
        const bsToast = new bootstrap.Toast(toast);
        bsToast.show();
    } else {
        // 如果toast元素不存在，使用alert作为备选
        alert(message);
    }
}
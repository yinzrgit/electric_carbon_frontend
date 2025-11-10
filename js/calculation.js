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
}

function backToDashboard() {
    window.location.href = 'dashboard.html';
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

// 标签页切换功能
function showTab(tabName) {
    // 隐藏所有标签内容
    const tabContents = document.querySelectorAll('.tab-content');
    tabContents.forEach(content => {
        content.classList.remove('active');
    });
    
    // 移除所有标签按钮的激活状态
    const tabButtons = document.querySelectorAll('.tab-btn');
    tabButtons.forEach(button => {
        button.classList.remove('active');
    });
    
    // 显示选中的标签内容
    const selectedTab = document.getElementById(tabName);
    if (selectedTab) {
        selectedTab.classList.add('active');
    }
    
    // 激活对应的标签按钮
    const activeButton = document.querySelector(`[onclick="showTab('${tabName}')"]`);
    if (activeButton) {
        activeButton.classList.add('active');
    }
}

// 显示结果
function displayResult(containerId, title, data, isError = false) {
    const container = document.getElementById(containerId);
    container.innerHTML = '';
    
    const titleElement = document.createElement('h4');
    titleElement.textContent = title;
    container.appendChild(titleElement);
    
    if (isError) {
        container.className = 'result-section error-message';
        const errorText = document.createElement('p');
        errorText.textContent = data;
        container.appendChild(errorText);
        return;
    }
    
    container.className = 'result-section';
    
    if (typeof data === 'object') {
        for (const [key, value] of Object.entries(data)) {
            if (key === 'unit' || key.includes('unit')) continue;
            
            const resultItem = document.createElement('div');
            resultItem.className = 'result-item';
            
            const label = document.createElement('span');
            label.className = 'result-label';
            label.textContent = getDisplayName(key);
            
            const valueSpan = document.createElement('span');
            valueSpan.className = 'result-value';
            
            // 获取对应的单位
            const unitKey = key.includes('_') ? key.split('_')[0] + '_unit' : 'unit';
            const unit = data[unitKey] || getDefaultUnit(key);
            valueSpan.textContent = `${value} ${unit}`;
            
            resultItem.appendChild(label);
            resultItem.appendChild(valueSpan);
            container.appendChild(resultItem);
        }
    }
}

// 获取显示名称
function getDisplayName(key) {
    const displayNames = {
        'coal_transport_amount': '电煤调运量',
        'railway_emission': '铁路运输碳排放',
        'highway_emission': '公路运输碳排放',
        'waterway_emission': '水路运输碳排放',
        'total_transport_emission': '总运输碳排放',
        'co2_emission': '二氧化碳排放量',
        'heat_loss_rate': '热损失率',
        'oxidation_rate': '氧化率',
        'fly_ash_emission': '粉煤灰排放量',
        'slag_emission': '炉渣排放量',
        'total_ash_emission': '总灰渣排放量',
        'annual_fuel_consumption': '年耗油量',
        'transport_co2_emission': '运输碳排放量',
        'combustion_co2': '燃烧CO₂排放',
        'ash_transport_co2': '灰渣运输CO₂排放',
        'total_consumption_emission': '总消费环节碳排放'
    };
    return displayNames[key] || key;
}

// 获取默认单位
function getDefaultUnit(key) {
    const units = {
        'coal_transport_amount': 'kg/kWh',
        'railway_emission': 'kg CO₂',
        'highway_emission': 'kg CO₂',
        'waterway_emission': 'kg CO₂',
        'total_transport_emission': 'kg CO₂',
        'co2_emission': 't CO₂',
        'heat_loss_rate': '%',
        'oxidation_rate': '%',
        'fly_ash_emission': 't',
        'slag_emission': 't',
        'total_ash_emission': 't',
        'annual_fuel_consumption': 'L',
        'transport_co2_emission': 't CO₂',
        'combustion_co2': 't CO₂',
        'ash_transport_co2': 't CO₂',
        'total_consumption_emission': 't CO₂'
    };
    return units[key] || '';
}

// 电煤调运量计算
document.getElementById('coalTransportForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const data = {
        standard_coal_consumption: formData.get('standardCoalConsumption'),
        conversion_factor: formData.get('conversionFactor')
    };
    
    const submitBtn = e.target.querySelector('.calculate-btn');
    submitBtn.innerHTML = '<span class="loading"></span> 计算中...';
    submitBtn.disabled = true;
    
    try {
        const response = await apiRequest('/calculate/coal-transport', {
            method: 'POST',
            body: JSON.stringify(data)
        });
        
        if (response.success) {
            displayResult('coalTransportResult', '计算结果', response.result);
        }
    } catch (error) {
        displayResult('coalTransportResult', '计算失败', error.message, true);
    } finally {
        submitBtn.innerHTML = '计算';
        submitBtn.disabled = false;
    }
});

// 运输排放计算
document.getElementById('transportEmissionForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const data = {};
    
    // 获取所有表单数据
    for (let [key, value] of formData.entries()) {
        data[key.replace(/([A-Z])/g, '_$1').toLowerCase()] = value;
    }
    
    const submitBtn = e.target.querySelector('.calculate-btn');
    submitBtn.innerHTML = '<span class="loading"></span> 计算中...';
    submitBtn.disabled = true;
    
    try {
        const response = await apiRequest('/calculate/transport-emission', {
            method: 'POST',
            body: JSON.stringify(data)
        });
        
        if (response.success) {
            displayResult('transportEmissionResult', '运输排放计算结果', response.result);
        }
    } catch (error) {
        displayResult('transportEmissionResult', '计算失败', error.message, true);
    } finally {
        submitBtn.innerHTML = '计算运输排放';
        submitBtn.disabled = false;
    }
});

// 燃烧排放计算
document.getElementById('combustionEmissionForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const data = {};
    
    for (let [key, value] of formData.entries()) {
        if (value) {
            data[key.replace(/([A-Z])/g, '_$1').toLowerCase()] = value;
        }
    }
    
    const submitBtn = e.target.querySelector('.calculate-btn');
    submitBtn.innerHTML = '<span class="loading"></span> 计算中...';
    submitBtn.disabled = true;
    
    try {
        const response = await apiRequest('/calculate/combustion-emission', {
            method: 'POST',
            body: JSON.stringify(data)
        });
        
        if (response.success) {
            displayResult('combustionEmissionResult', '燃烧排放计算结果', response.result);
        }
    } catch (error) {
        displayResult('combustionEmissionResult', '计算失败', error.message, true);
    } finally {
        submitBtn.innerHTML = '计算燃烧排放';
        submitBtn.disabled = false;
    }
});

// 灰渣处理计算
document.getElementById('ashHandlingForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const data = {};
    
    for (let [key, value] of formData.entries()) {
        if (value) {
            data[key.replace(/([A-Z])/g, '_$1').toLowerCase()] = value;
        }
    }
    
    const submitBtn = e.target.querySelector('.calculate-btn');
    submitBtn.innerHTML = '<span class="loading"></span> 计算中...';
    submitBtn.disabled = true;
    
    try {
        const response = await apiRequest('/calculate/ash-handling', {
            method: 'POST',
            body: JSON.stringify(data)
        });
        
        if (response.success) {
            displayResult('ashHandlingResult', '灰渣处理计算结果', response.result);
        }
    } catch (error) {
        displayResult('ashHandlingResult', '计算失败', error.message, true);
    } finally {
        submitBtn.innerHTML = '计算灰渣处理排放';
        submitBtn.disabled = false;
    }
});

// 总量计算
document.getElementById('totalCalculationForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const data = {};
    
    for (let [key, value] of formData.entries()) {
        data[key.replace(/([A-Z])/g, '_$1').toLowerCase()] = value;
    }
    
    const submitBtn = e.target.querySelector('.calculate-btn');
    submitBtn.innerHTML = '<span class="loading"></span> 计算中...';
    submitBtn.disabled = true;
    
    try {
        const response = await apiRequest('/calculate/total-consumption', {
            method: 'POST',
            body: JSON.stringify(data)
        });
        
        if (response.success) {
            displayResult('totalCalculationResult', '总碳排放量计算结果', response.result);
        }
    } catch (error) {
        displayResult('totalCalculationResult', '计算失败', error.message, true);
    } finally {
        submitBtn.innerHTML = '计算总排放量';
        submitBtn.disabled = false;
    }
});

// 页面加载时执行
document.addEventListener('DOMContentLoaded', () => {
    if (!checkLogin()) {
        return;
    }
});

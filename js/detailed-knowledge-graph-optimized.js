// 详细知识图谱 JavaScript - 优化版本
const API_BASE_URL = 'http://localhost:5000/api';

// 全局变量
let detailedKnowledgeGraph = null;
let currentZoom = 1;
let isDragging = false;
let dragStart = { x: 0, y: 0 };

// 工具函数
function getToken() {
    return localStorage.getItem('token');
}

function backToTools() {
    window.location.href = 'carbon-tools.html';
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

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', () => {
    if (!checkLogin()) return;
    
    // 初始化详细知识图谱
    detailedKnowledgeGraph = new DetailedKnowledgeGraph();
    detailedKnowledgeGraph.init();
});

// 全局控制函数
function resetGraph() {
    if (detailedKnowledgeGraph) {
        detailedKnowledgeGraph.resetZoom();
        closeSidePanel();
    }
}

function zoomIn() {
    if (detailedKnowledgeGraph) {
        detailedKnowledgeGraph.zoomIn();
    }
}

function zoomOut() {
    if (detailedKnowledgeGraph) {
        detailedKnowledgeGraph.zoomOut();
    }
}

function changeLayout() {
    const layoutSelect = document.getElementById('layoutSelect');
    if (detailedKnowledgeGraph && layoutSelect) {
        detailedKnowledgeGraph.changeLayout(layoutSelect.value);
    }
}

function searchNodes() {
    const searchInput = document.getElementById('graph-search');
    if (!searchInput || !detailedKnowledgeGraph) return;
    
    const searchTerm = searchInput.value.trim();
    if (searchTerm === '') {
        detailedKnowledgeGraph.clearHighlight();
        closeSidePanel();
        return;
    }
    
    const results = detailedKnowledgeGraph.searchNodes(searchTerm);
    if (results.length > 0) {
        detailedKnowledgeGraph.highlightNode(results[0].id);
        detailedKnowledgeGraph.showNodeInfo(results[0]);
    }
}

function showStats() {
    if (detailedKnowledgeGraph) {
        detailedKnowledgeGraph.showGraphStats();
    }
}

function closeSidePanel() {
    const sidePanel = document.getElementById('side-panel');
    if (sidePanel) {
        sidePanel.classList.remove('show');
    }
}

function updateZoomIndicator(zoom) {
    const indicator = document.getElementById('zoom-indicator');
    if (indicator) {
        indicator.textContent = `缩放: ${Math.round(zoom * 100)}%`;
    }
}

// 详细知识图谱类 - 优化版本
class DetailedKnowledgeGraph {
    constructor() {
        this.svg = null;
        this.width = window.innerWidth;
        this.height = window.innerHeight - 70; // 减去顶部控制栏高度
        this.nodes = [];
        this.links = [];
        this.transform = { x: 0, y: 0, scale: 1 };
        this.selectedNode = null;
        this.maxVisibleNodes = 1000; // 限制最大可见节点数
        
        // 监听窗口大小变化
        window.addEventListener('resize', () => {
            this.width = window.innerWidth;
            this.height = window.innerHeight - 70;
            this.updateSVGSize();
        });
    }
    
    init() {
        this.svg = document.getElementById('detailed-knowledge-graph');
        this.updateSVGSize();
        this.setupEventListeners();
        this.renderInitialGraph();
    }
    
    updateSVGSize() {
        if (this.svg) {
            this.svg.setAttribute('width', this.width);
            this.svg.setAttribute('height', this.height);
            this.svg.setAttribute('viewBox', `0 0 ${this.width} ${this.height}`);
        }
    }
    
    setupEventListeners() {
        if (!this.svg) return;
        
        // 拖拽支持
        this.svg.addEventListener('mousedown', (e) => {
            if (e.target === this.svg || e.target.tagName === 'svg') {
                isDragging = true;
                dragStart.x = e.clientX - this.transform.x;
                dragStart.y = e.clientY - this.transform.y;
                this.svg.style.cursor = 'grabbing';
            }
        });
        
        document.addEventListener('mousemove', (e) => {
            if (isDragging) {
                this.transform.x = e.clientX - dragStart.x;
                this.transform.y = e.clientY - dragStart.y;
                this.applyTransform();
            }
        });
        
        document.addEventListener('mouseup', () => {
            if (isDragging) {
                isDragging = false;
                this.svg.style.cursor = 'grab';
            }
        });
        
        // 滚轮缩放
        this.svg.addEventListener('wheel', (e) => {
            e.preventDefault();
            const delta = e.deltaY > 0 ? 0.9 : 1.1;
            const rect = this.svg.getBoundingClientRect();
            const mouseX = e.clientX - rect.left;
            const mouseY = e.clientY - rect.top;
            
            // 以鼠标位置为中心缩放
            this.transform.x = mouseX - (mouseX - this.transform.x) * delta;
            this.transform.y = mouseY - (mouseY - this.transform.y) * delta;
            this.transform.scale *= delta;
            
            // 限制缩放范围
            this.transform.scale = Math.max(0.1, Math.min(5, this.transform.scale));
            
            this.applyTransform();
            updateZoomIndicator(this.transform.scale);
        });
    }
    
    applyTransform() {
        if (this.svg) {
            const mainGroup = this.svg.querySelector('#main-group');
            if (mainGroup) {
                mainGroup.setAttribute('transform', 
                    `translate(${this.transform.x}, ${this.transform.y}) scale(${this.transform.scale})`);
            }
        }
    }
    
    zoomIn() {
        this.transform.scale *= 1.2;
        this.transform.scale = Math.min(5, this.transform.scale);
        this.applyTransform();
        updateZoomIndicator(this.transform.scale);
    }
    
    zoomOut() {
        this.transform.scale *= 0.8;
        this.transform.scale = Math.max(0.1, this.transform.scale);
        this.applyTransform();
        updateZoomIndicator(this.transform.scale);
    }
    
    resetZoom() {
        this.transform = { x: 0, y: 0, scale: 1 };
        this.applyTransform();
        updateZoomIndicator(1);
        this.autoFitGraph();
    }
    
    autoFitGraph() {
        if (this.nodes.length === 0) return;
        
        // 计算节点边界
        const padding = 100;
        const minX = Math.min(...this.nodes.map(n => n.x)) - padding;
        const maxX = Math.max(...this.nodes.map(n => n.x)) + padding;
        const minY = Math.min(...this.nodes.map(n => n.y)) - padding;
        const maxY = Math.max(...this.nodes.map(n => n.y)) + padding;
        
        const graphWidth = maxX - minX;
        const graphHeight = maxY - minY;
        
        // 计算适合的缩放比例
        const scaleX = this.width / graphWidth;
        const scaleY = this.height / graphHeight;
        const scale = Math.min(scaleX, scaleY, 1); // 不超过100%
        
        // 计算居中位置
        const centerX = (this.width - graphWidth * scale) / 2 - minX * scale;
        const centerY = (this.height - graphHeight * scale) / 2 - minY * scale;
        
        this.transform = { x: centerX, y: centerY, scale: scale };
        this.applyTransform();
        updateZoomIndicator(scale);
    }
    
    renderInitialGraph() {
        // 清空SVG
        this.svg.innerHTML = '';
        
        // 创建主组
        const mainGroup = document.createElementNS('http://www.w3.org/2000/svg', 'g');
        mainGroup.id = 'main-group';
        this.svg.appendChild(mainGroup);
        
        // 使用大规模知识图谱数据
        if (typeof generateLargeKnowledgeGraphData === 'function') {
            const graphData = generateLargeKnowledgeGraphData();
            this.nodes = graphData.nodes;
            this.links = graphData.links;
            
            // 如果节点数量过多，限制显示数量
            if (this.nodes.length > this.maxVisibleNodes) {
                console.log(`节点数量过多(${this.nodes.length})，限制显示前${this.maxVisibleNodes}个节点`);
                this.nodes = this.nodes.slice(0, this.maxVisibleNodes);
                // 过滤相关的连接
                const nodeIds = new Set(this.nodes.map(n => n.id));
                this.links = this.links.filter(link => 
                    nodeIds.has(link.source) && nodeIds.has(link.target)
                );
            }
        } else {
            // 如果大规模数据未加载，使用简化数据
            console.warn('大规模数据未加载，使用简化数据');
            this.nodes = [
                { id: 'coal', label: '煤炭', type: 'resource', x: 200, y: 200, description: '主要的化石燃料' },
                { id: 'coal-plant', label: '燃煤电厂', type: 'facility', x: 400, y: 400, description: '燃煤发电厂' },
                { id: 'electricity', label: '电力', type: 'product', x: 600, y: 600, description: '电力产品' },
                { id: 'co2', label: 'CO₂', type: 'emission', x: 800, y: 800, description: '二氧化碳排放' }
            ];
            this.links = [
                { source: 'coal', target: 'coal-plant', label: '燃料供应' },
                { source: 'coal-plant', target: 'electricity', label: '产生' },
                { source: 'coal-plant', target: 'co2', label: '排放' }
            ];
        }
        
        console.log(`加载了 ${this.nodes.length} 个节点和 ${this.links.length} 个关系`);
        
        this.renderGraph();
        
        // 自动适应图谱
        setTimeout(() => {
            this.autoFitGraph();
        }, 100);
    }
    
    renderGraph() {
        const mainGroup = this.svg.querySelector('#main-group');
        if (!mainGroup) return;
        
        // 清空主组
        mainGroup.innerHTML = '';
        
        // 渲染连接线 - 优化版本，减小线宽
        this.links.forEach(link => {
            const sourceNode = this.nodes.find(n => n.id === link.source);
            const targetNode = this.nodes.find(n => n.id === link.target);
            
            if (sourceNode && targetNode) {
                // 创建连接线
                const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
                line.setAttribute('x1', sourceNode.x);
                line.setAttribute('y1', sourceNode.y);
                line.setAttribute('x2', targetNode.x);
                line.setAttribute('y2', targetNode.y);
                line.setAttribute('stroke', '#999');
                line.setAttribute('stroke-width', '1.5'); // 减小线宽
                line.setAttribute('opacity', '0.6');
                line.classList.add('kg-link');
                mainGroup.appendChild(line);
                
                // 只在缩放较大时显示连接标签
                if (this.transform.scale > 0.5) {
                    const label = document.createElementNS('http://www.w3.org/2000/svg', 'text');
                    label.setAttribute('x', (sourceNode.x + targetNode.x) / 2);
                    label.setAttribute('y', (sourceNode.y + targetNode.y) / 2);
                    label.setAttribute('font-size', '10px');
                    label.setAttribute('fill', '#666');
                    label.setAttribute('text-anchor', 'middle');
                    label.classList.add('kg-link-label');
                    label.textContent = link.label;
                    mainGroup.appendChild(label);
                }
            }
        });
        
        // 渲染节点 - 优化版本，减小节点大小
        this.nodes.forEach(node => {
            const nodeGroup = document.createElementNS('http://www.w3.org/2000/svg', 'g');
            nodeGroup.id = `node-${node.id}`;
            
            // 创建节点圆圈 - 减小半径
            const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
            circle.setAttribute('cx', node.x);
            circle.setAttribute('cy', node.y);
            circle.setAttribute('r', 15); // 减小节点大小
            circle.setAttribute('fill', this.getNodeColor(node.type));
            circle.setAttribute('stroke', '#fff');
            circle.setAttribute('stroke-width', '2');
            circle.classList.add('kg-node', node.type);
            
            // 只在缩放较大时显示节点标签
            if (this.transform.scale > 0.3) {
                const label = document.createElementNS('http://www.w3.org/2000/svg', 'text');
                label.setAttribute('x', node.x);
                label.setAttribute('y', node.y + 25);
                label.setAttribute('font-size', '12px');
                label.setAttribute('fill', '#333');
                label.setAttribute('text-anchor', 'middle');
                label.classList.add('kg-node-label');
                label.textContent = node.label;
                nodeGroup.appendChild(label);
            }
            
            nodeGroup.appendChild(circle);
            
            // 添加点击事件
            nodeGroup.addEventListener('click', (e) => {
                e.stopPropagation();
                this.showNodeInfo(node);
            });
            
            // 添加悬停效果
            nodeGroup.addEventListener('mouseenter', () => {
                circle.setAttribute('r', 18);
            });
            
            nodeGroup.addEventListener('mouseleave', () => {
                circle.setAttribute('r', 15);
            });
            
            mainGroup.appendChild(nodeGroup);
        });
    }
    
    getNodeColor(type) {
        const colors = {
            'resource': '#4CAF50',      // 绿色 - 资源
            'facility': '#2196F3',      // 蓝色 - 设施
            'technology': '#9C27B0',    // 紫色 - 技术
            'product': '#FF9800',       // 橙色 - 产品
            'emission': '#F44336',      // 红色 - 排放
            'process': '#607D8B',       // 蓝灰色 - 过程
            'equipment': '#795548',     // 棕色 - 设备
            'standard': '#3F51B5',      // 靛蓝色 - 标准
            'policy': '#E91E63',        // 粉红色 - 政策
            'monitoring': '#00BCD4',    // 青色 - 监测
            'region': '#8BC34A',        // 浅绿色 - 区域
            'company': '#FF5722'        // 深橙色 - 企业
        };
        return colors[type] || '#757575';
    }
    
    getNodeTypeName(type) {
        const typeNames = {
            'resource': '能源资源',
            'facility': '发电设施',
            'technology': '发电技术',
            'product': '产品输出',
            'emission': '排放物质',
            'process': '工艺过程',
            'equipment': '环保设备',
            'standard': '计量标准',
            'policy': '政策法规',
            'monitoring': '监测评估',
            'region': '地理区域',
            'company': '企业机构'
        };
        return typeNames[type] || '未知类型';
    }
    
    showNodeInfo(node) {
        const sidePanel = document.getElementById('side-panel');
        const panelContent = document.getElementById('panel-content');
        
        if (!sidePanel || !panelContent) return;
        
        // 高亮选中的节点
        this.highlightNode(node.id);
        
        // 获取节点连接
        const connections = this.getNodeConnections(node.id);
        
        panelContent.innerHTML = `
            <h5><i class="fas fa-info-circle me-2"></i>${node.label}</h5>
            
            <div class="node-detail">
                <strong>类型:</strong> ${this.getNodeTypeName(node.type)}
            </div>
            
            ${node.description ? `
            <div class="node-detail">
                <strong>描述:</strong> ${node.description}
            </div>
            ` : ''}
            
            <div class="node-detail">
                <strong>节点ID:</strong> ${node.id}
            </div>
            
            <div class="node-detail">
                <strong>坐标:</strong> (${Math.round(node.x)}, ${Math.round(node.y)})
            </div>
            
            ${connections.length > 0 ? `
            <div class="node-detail">
                <strong>相关连接 (${connections.length}):</strong>
                <div class="connections-list">
                    <ul>
                        ${connections.slice(0, 10).map(conn => 
                            `<li><strong>${conn.type}:</strong> ${conn.target} <em>(${conn.label})</em></li>`
                        ).join('')}
                        ${connections.length > 10 ? `<li><em>... 还有 ${connections.length - 10} 个连接</em></li>` : ''}
                    </ul>
                </div>
            </div>
            ` : ''}
        `;
        
        sidePanel.classList.add('show');
    }
    
    getNodeConnections(nodeId) {
        const connections = [];
        this.links.forEach(link => {
            if (link.source === nodeId) {
                const targetNode = this.nodes.find(n => n.id === link.target);
                if (targetNode) {
                    connections.push({
                        type: '指向',
                        target: targetNode.label,
                        label: link.label
                    });
                }
            }
            if (link.target === nodeId) {
                const sourceNode = this.nodes.find(n => n.id === link.source);
                if (sourceNode) {
                    connections.push({
                        type: '来自',
                        target: sourceNode.label,
                        label: link.label
                    });
                }
            }
        });
        return connections;
    }
    
    highlightNode(nodeId) {
        // 清除之前的高亮
        this.clearHighlight();
        
        // 高亮指定节点
        const targetNode = this.svg.querySelector(`#node-${nodeId}`);
        if (targetNode) {
            const circle = targetNode.querySelector('circle');
            if (circle) {
                circle.setAttribute('stroke', '#FFD700');
                circle.setAttribute('stroke-width', '4');
                circle.classList.add('selected');
            }
        }
        
        this.selectedNode = nodeId;
    }
    
    clearHighlight() {
        const nodes = this.svg.querySelectorAll('.kg-node');
        nodes.forEach(node => {
            node.setAttribute('stroke', '#fff');
            node.setAttribute('stroke-width', '2');
            node.classList.remove('selected');
        });
        this.selectedNode = null;
    }
    
    searchNodes(searchTerm) {
        const results = this.nodes.filter(node => 
            node.label.toLowerCase().includes(searchTerm.toLowerCase()) ||
            (node.description && node.description.toLowerCase().includes(searchTerm.toLowerCase()))
        );
        return results;
    }
    
    showGraphStats() {
        const stats = this.getGraphStats();
        const statsPanel = document.getElementById('stats-panel');
        const statsContent = document.getElementById('stats-content');
        
        if (!statsPanel || !statsContent) return;
        
        statsContent.innerHTML = `
            <p><strong>节点总数:</strong> ${stats.totalNodes}</p>
            <p><strong>连接总数:</strong> ${stats.totalLinks}</p>
            <p><strong>当前缩放:</strong> ${Math.round(this.transform.scale * 100)}%</p>
            <hr>
            <h6>节点类型分布:</h6>
            ${Object.entries(stats.nodeTypes).map(([type, count]) => 
                `<p><span style="color: ${this.getNodeColor(type)};">●</span> ${this.getNodeTypeName(type)}: ${count}</p>`
            ).join('')}
        `;
        
        statsPanel.style.display = 'block';
        
        // 5秒后自动隐藏
        setTimeout(() => {
            statsPanel.style.display = 'none';
        }, 5000);
    }
    
    getGraphStats() {
        const stats = {
            totalNodes: this.nodes.length,
            totalLinks: this.links.length,
            nodeTypes: {}
        };
        
        this.nodes.forEach(node => {
            if (stats.nodeTypes[node.type]) {
                stats.nodeTypes[node.type]++;
            } else {
                stats.nodeTypes[node.type] = 1;
            }
        });
        
        return stats;
    }
    
    changeLayout(layoutType) {
        // 简单的布局切换实现
        switch (layoutType) {
            case 'circular':
                this.applyCircularLayout();
                break;
            case 'hierarchical':
                this.applyHierarchicalLayout();
                break;
            case 'force':
            default:
                this.applyForceLayout();
                break;
        }
        this.renderGraph();
        this.autoFitGraph();
    }
    
    applyCircularLayout() {
        const centerX = this.width / 2;
        const centerY = this.height / 2;
        const radius = Math.min(this.width, this.height) / 3;
        
        this.nodes.forEach((node, index) => {
            const angle = (index / this.nodes.length) * 2 * Math.PI;
            node.x = centerX + radius * Math.cos(angle);
            node.y = centerY + radius * Math.sin(angle);
        });
    }
    
    applyHierarchicalLayout() {
        const levels = {};
        const nodeTypes = ['resource', 'facility', 'technology', 'product', 'emission', 'process', 'equipment', 'standard', 'policy', 'monitoring', 'region', 'company'];
        
        // 按类型分层
        this.nodes.forEach(node => {
            const level = nodeTypes.indexOf(node.type);
            if (!levels[level]) levels[level] = [];
            levels[level].push(node);
        });
        
        // 布局每一层
        Object.keys(levels).forEach(level => {
            const nodesInLevel = levels[level];
            const y = (parseInt(level) + 1) * (this.height / (Object.keys(levels).length + 1));
            
            nodesInLevel.forEach((node, index) => {
                node.x = (index + 1) * (this.width / (nodesInLevel.length + 1));
                node.y = y;
            });
        });
    }
    
    applyForceLayout() {
        // 恢复原始位置（已在renderInitialGraph中定义）
        // 这里可以实现更复杂的力导向布局算法
        console.log('应用力导向布局');
    }
}
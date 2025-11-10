// 电碳知识图谱大型示例数据 - 包含100+节点和100+关系

class LargeKnowledgeGraphExample {
    constructor() {
        this.nodes = [];
        this.links = [];
    }
    
    // 生成大型知识图谱示例数据
    generateExampleData() {
        // 生成能源类型节点
        this.addEnergyNodes();
        
        // 生成排放物质节点
        this.addEmissionNodes();
        
        // 生成计算因子节点
        this.addFactorNodes();
        
        // 生成处理流程节点
        this.addProcessNodes();
        
        // 生成技术节点
        this.addTechnologyNodes();
        
        // 生成标准规范节点
        this.addStandardNodes();
        
        // 生成企业节点
        this.addCompanyNodes();
        
        // 生成地区节点
        this.addRegionNodes();
        
        // 生成设备组件节点
        this.addEquipmentNodes();
        
        // 生成关系连接
        this.generateLinks();
        
        // 返回完整的图谱数据
        return { nodes: this.nodes, links: this.links };
    }
    
    // 添加能源类型节点
    addEnergyNodes() {
        const energyTypes = [
            { id: '煤炭', label: '煤炭', details: '主要化石燃料，碳排放强度高' },
            { id: '无烟煤', label: '无烟煤', details: '高发热量低挥发分的煤炭种类' },
            { id: '烟煤', label: '烟煤', details: '中等挥发分的煤炭种类，常用于发电' },
            { id: '褐煤', label: '褐煤', details: '低质量煤炭，水分和灰分含量高' },
            { id: '动力煤', label: '动力煤', details: '主要用于发电的煤炭' },
            { id: '天然气', label: '天然气', details: '相对清洁的化石燃料，主要成分为甲烷' },
            { id: '页岩气', label: '页岩气', details: '从页岩层中开采的天然气' },
            { id: '煤层气', label: '煤层气', details: '储存在煤层中的天然气' },
            { id: '风能', label: '风能', details: '利用风力发电的可再生能源' },
            { id: '风电', label: '风电', details: '风力发电的简称' },
            { id: '太阳能', label: '太阳能', details: '利用太阳辐射能的可再生能源' },
            { id: '光伏', label: '光伏', details: '太阳能光伏发电' },
            { id: '光热发电', label: '光热发电', details: '利用太阳热能发电' },
            { id: '水能', label: '水能', details: '利用水流能量的可再生能源' },
            { id: '水电', label: '水电', details: '水力发电' },
            { id: '核能', label: '核能', details: '利用核裂变产生能量的能源' },
            { id: '核电', label: '核电', details: '核能发电' },
            { id: '生物质能', label: '生物质能', details: '利用有机物质产生的能源' },
            { id: '垃圾发电', label: '垃圾发电', details: '利用垃圾焚烧产生能量' },
            { id: '氢能', label: '氢能', details: '清洁能源，燃烧产物为水' },
            { id: '地热能', label: '地热能', details: '利用地球内部热能的可再生能源' },
            { id: '潮汐能', label: '潮汐能', details: '利用潮汐运动产生的能量' },
            { id: '石油', label: '石油', details: '重要的化石燃料' },
            { id: '电力', label: '电力', details: '二次能源，由一次能源转换而来' }
        ];
        
        energyTypes.forEach(energy => {
            this.nodes.push({
                id: energy.id,
                type: 'node-energy',
                label: energy.label,
                details: energy.details,
                category: '能源类型'
            });
        });
    }
    
    // 添加排放物质节点
    addEmissionNodes() {
        const emissionTypes = [
            { id: '二氧化碳', label: '二氧化碳', details: '主要温室气体' },
            { id: 'CO2', label: 'CO2', details: '二氧化碳的化学式' },
            { id: '二氧化硫', label: '二氧化硫', details: '形成酸雨的主要污染物' },
            { id: 'SO2', label: 'SO2', details: '二氧化硫的化学式' },
            { id: '氮氧化物', label: '氮氧化物', details: '包括NO和NO2等' },
            { id: 'NOx', label: 'NOx', details: '氮氧化物的统称' },
            { id: '一氧化碳', label: '一氧化碳', details: '有毒气体' },
            { id: '粉尘', label: '粉尘', details: '固体颗粒物' },
            { id: 'PM2.5', label: 'PM2.5', details: '细颗粒物' },
            { id: 'PM10', label: 'PM10', details: '可吸入颗粒物' },
            { id: '甲烷', label: '甲烷', details: '强效温室气体' },
            { id: 'CH4', label: 'CH4', details: '甲烷的化学式' },
            { id: '氧化亚氮', label: '氧化亚氮', details: '温室气体' },
            { id: 'N2O', label: 'N2O', details: '氧化亚氮的化学式' },
            { id: '挥发性有机物', label: '挥发性有机物', details: 'VOCs，光化学污染前体物' },
            { id: 'VOCs', label: 'VOCs', details: '挥发性有机物的统称' },
            { id: '汞', label: '汞', details: '有毒重金属' },
            { id: '铅', label: '铅', details: '有毒重金属' },
            { id: '镉', label: '镉', details: '有毒重金属' },
            { id: '砷', label: '砷', details: '有毒物质' }
        ];
        
        emissionTypes.forEach(emission => {
            this.nodes.push({
                id: emission.id,
                type: 'node-emission',
                label: emission.label,
                details: emission.details,
                category: '排放物质'
            });
        });
    }
    
    // 添加计算因子节点
    addFactorNodes() {
        const factorTypes = [
            { id: '碳排放因子', label: '碳排放因子', details: '计算碳排放的系数' },
            { id: '发电碳排放因子', label: '发电碳排放因子', details: '电力生产的碳排放强度' },
            { id: '电网排放因子', label: '电网排放因子', details: '区域电网的平均碳排放强度' },
            { id: '煤炭排放因子', label: '煤炭排放因子', details: '燃烧煤炭的碳排放系数' },
            { id: '天然气排放因子', label: '天然气排放因子', details: '燃烧天然气的碳排放系数' },
            { id: '能效', label: '能效', details: '能源利用效率' },
            { id: '发电效率', label: '发电效率', details: '电力生产效率' },
            { id: '燃烧效率', label: '燃烧效率', details: '燃料燃烧的利用效率' },
            { id: '热效率', label: '热效率', details: '热能转换效率' },
            { id: '厂用电率', label: '厂用电率', details: '电厂自用电比例' },
            { id: '热值', label: '热值', details: '燃料发热量' },
            { id: '低位发热量', label: '低位发热量', details: '扣除水蒸气凝结热的发热量' },
            { id: '高位发热量', label: '高位发热量', details: '包括水蒸气凝结热的发热量' },
            { id: '氧化率', label: '氧化率', details: '碳元素氧化生成CO2的比例' },
            { id: '碳氧化率', label: '碳氧化率', details: '燃料中碳被氧化的比例' },
            { id: '碳排放总量', label: '碳排放总量', details: '特定范围内的碳排放总和' },
            { id: '年度排放量', label: '年度排放量', details: '一年内的碳排放量' },
            { id: '碳减排量', label: '碳减排量', details: '通过措施减少的碳排放量' },
            { id: '减排比例', label: '减排比例', details: '减排量占基准排放量的比例' }
        ];
        
        factorTypes.forEach(factor => {
            this.nodes.push({
                id: factor.id,
                type: 'node-factor',
                label: factor.label,
                details: factor.details,
                category: '计算因子'
            });
        });
    }
    
    // 添加处理流程节点
    addProcessNodes() {
        const processTypes = [
            { id: '发电', label: '发电', details: '电力生产过程' },
            { id: '火力发电', label: '火力发电', details: '利用燃料燃烧产生热能发电' },
            { id: '燃煤发电', label: '燃煤发电', details: '以煤炭为燃料的火力发电' },
            { id: '燃气发电', label: '燃气发电', details: '以天然气为燃料的发电' },
            { id: '风力发电', label: '风力发电', details: '利用风力带动发电机发电' },
            { id: '光伏发电', label: '光伏发电', details: '利用太阳能电池发电' },
            { id: '水力发电', label: '水力发电', details: '利用水流能量发电' },
            { id: '核能发电', label: '核能发电', details: '利用核裂变能量发电' },
            { id: '燃烧', label: '燃烧', details: '燃料与氧气反应释放能量' },
            { id: '脱硫', label: '脱硫', details: '去除烟气中的硫氧化物' },
            { id: '脱硝', label: '脱硝', details: '去除烟气中的氮氧化物' },
            { id: '除尘', label: '除尘', details: '去除烟气中的颗粒物' },
            { id: '碳捕获', label: '碳捕获', details: '从烟气中捕获二氧化碳' },
            { id: '碳封存', label: '碳封存', details: '将二氧化碳存储到地下' },
            { id: 'CCUS', label: 'CCUS', details: '碳捕获、利用与封存技术' },
            { id: '电力传输', label: '电力传输', details: '高压远距离电力输送' },
            { id: '电力配送', label: '电力配送', details: '中低压电力分配' },
            { id: '电网调度', label: '电网调度', details: '电力系统运行控制' },
            { id: '并网', label: '并网', details: '发电机接入电网' },
            { id: '电力交易', label: '电力交易', details: '电力商品的买卖行为' }
        ];
        
        processTypes.forEach(process => {
            this.nodes.push({
                id: process.id,
                type: 'node-process',
                label: process.label,
                details: process.details,
                category: '处理流程'
            });
        });
    }
    
    // 添加技术节点
    addTechnologyNodes() {
        const technologyTypes = [
            { id: '节能技术', label: '节能技术', details: '提高能源利用效率的技术' },
            { id: '变频技术', label: '变频技术', details: '通过变频控制节约电能' },
            { id: '余热回收', label: '余热回收', details: '回收利用工业余热' },
            { id: '智能电网', label: '智能电网', details: '集成先进技术的现代化电网' },
            { id: '智能电表', label: '智能电表', details: '具有通信功能的电能计量设备' },
            { id: '储能技术', label: '储能技术', details: '存储电能的技术' },
            { id: '电池储能', label: '电池储能', details: '利用电池存储电能' },
            { id: '抽水蓄能', label: '抽水蓄能', details: '利用水电设施储能' },
            { id: '压缩空气储能', label: '压缩空气储能', details: '利用压缩空气储能' },
            { id: '超临界技术', label: '超临界技术', details: '提高发电效率的先进技术' },
            { id: '超超临界技术', label: '超超临界技术', details: '更高效的发电技术' },
            { id: '循环流化床', label: '循环流化床', details: '清洁煤燃烧技术' },
            { id: 'IGCC', label: 'IGCC', details: '整体煤气化联合循环技术' },
            { id: '燃料电池技术', label: '燃料电池技术', details: '将化学能直接转化为电能' },
            { id: '电解水制氢', label: '电解水制氢', details: '通过电解水生产氢气' },
            { id: '特高压输电', label: '特高压输电', details: '远距离高效电力输送技术' },
            { id: '高压直流输电', label: '高压直流输电', details: '直流方式的高压输电' },
            { id: '柔性直流', label: '柔性直流', details: '基于电力电子技术的直流输电' },
            { id: '碳监测技术', label: '碳监测技术', details: '监测碳排放的技术' },
            { id: '在线监测', label: '在线监测', details: '实时监测技术' },
            { id: 'CEMS', label: 'CEMS', details: '烟气在线监测系统' },
            { id: '数字孪生', label: '数字孪生', details: '物理系统的数字化映射' },
            { id: '人工智能', label: '人工智能', details: '模拟人类智能的技术' },
            { id: '机器学习', label: '机器学习', details: '使计算机具有学习能力的技术' },
            { id: '大数据', label: '大数据', details: '处理大规模数据的技术' }
        ];
        
        technologyTypes.forEach(tech => {
            this.nodes.push({
                id: tech.id,
                type: 'node-technology',
                label: tech.label,
                details: tech.details,
                category: '技术'
            });
        });
    }
    
    // 添加标准规范节点
    addStandardNodes() {
        const standardTypes = [
            { id: '排放标准', label: '排放标准', details: '规定污染物排放限值的标准' },
            { id: 'ISO14064', label: 'ISO14064', details: '温室气体排放量化标准' },
            { id: 'ISO14001', label: 'ISO14001', details: '环境管理体系标准' },
            { id: '碳中和认证', label: '碳中和认证', details: '验证组织碳中和状态的认证' },
            { id: '碳达峰', label: '碳达峰', details: '碳排放达到峰值后逐步降低' },
            { id: '碳中和', label: '碳中和', details: '净碳排放量为零' },
            { id: '双碳目标', label: '双碳目标', details: '碳达峰和碳中和目标' },
            { id: '2030碳达峰', label: '2030碳达峰', details: '中国计划2030年前实现碳达峰' },
            { id: '2060碳中和', label: '2060碳中和', details: '中国计划2060年前实现碳中和' },
            { id: '绿色电力证书', label: '绿色电力证书', details: '证明可再生能源电量的凭证' },
            { id: '绿证', label: '绿证', details: '绿色电力证书的简称' },
            { id: '可再生能源配额', label: '可再生能源配额', details: '要求电网企业收购可再生能源电量的比例' },
            { id: '能效标准', label: '能效标准', details: '规定能源利用效率要求的标准' },
            { id: '能效标识', label: '能效标识', details: '表示产品能效等级的标识' },
            { id: '碳排放配额', label: '碳排放配额', details: '碳交易市场中允许的碳排放额度' },
            { id: '碳排放交易', label: '碳排放交易', details: '碳排放配额的交易活动' },
            { id: '碳市场', label: '碳市场', details: '进行碳排放权交易的市场' },
            { id: '电力市场化', label: '电力市场化', details: '电力资源通过市场机制配置' },
            { id: '电力现货市场', label: '电力现货市场', details: '进行短期电力交易的市场' },
            { id: '中长期交易', label: '中长期交易', details: '进行长期电力交易的市场' }
        ];
        
        standardTypes.forEach(standard => {
            this.nodes.push({
                id: standard.id,
                type: 'node-standard',
                label: standard.label,
                details: standard.details,
                category: '标准规范'
            });
        });
    }
    
    // 添加企业节点
    addCompanyNodes() {
        const companyTypes = [
            { id: '国家能源集团', label: '国家能源集团', details: '中国大型能源企业集团' },
            { id: '国电投', label: '国电投', details: '国家电力投资集团' },
            { id: '华能集团', label: '华能集团', details: '中国华能集团有限公司' },
            { id: '华电集团', label: '华电集团', details: '中国华电集团有限公司' },
            { id: '大唐集团', label: '大唐集团', details: '中国大唐集团有限公司' },
            { id: '中电投', label: '中电投', details: '中国电力投资集团' },
            { id: '三峡集团', label: '三峡集团', details: '中国长江三峡集团有限公司' },
            { id: '华润电力', label: '华润电力', details: '华润集团旗下电力企业' },
            { id: '国家电网', label: '国家电网', details: '负责全国大部分地区的电网运营' },
            { id: '南方电网', label: '南方电网', details: '负责南方五省区的电网运营' },
            { id: '省级电网', label: '省级电网', details: '各省电力公司' },
            { id: '光伏企业', label: '光伏企业', details: '从事光伏产业的企业' },
            { id: '风电企业', label: '风电企业', details: '从事风电产业的企业' },
            { id: '新能源企业', label: '新能源企业', details: '从事新能源开发的企业' },
            { id: '电力设计院', label: '电力设计院', details: '从事电力工程设计的企业' },
            { id: '能源研究院', label: '能源研究院', details: '从事能源研究的机构' },
            { id: '电力科学研究院', label: '电力科学研究院', details: '从事电力科学研究的机构' }
        ];
        
        companyTypes.forEach(company => {
            this.nodes.push({
                id: company.id,
                type: 'node-company',
                label: company.label,
                details: company.details,
                category: '企业'
            });
        });
    }
    
    // 添加地区节点
    addRegionNodes() {
        const regionTypes = [
            { id: '华北', label: '华北', details: '中国北部地区' },
            { id: '华东', label: '华东', details: '中国东部地区' },
            { id: '华南', label: '华南', details: '中国南部地区' },
            { id: '西北', label: '西北', details: '中国西北部地区' },
            { id: '东北', label: '东北', details: '中国东北部地区' },
            { id: '西南', label: '西南', details: '中国西南部地区' },
            { id: '华中', label: '华中', details: '中国中部地区' },
            { id: '北京', label: '北京', details: '中国首都' },
            { id: '上海', label: '上海', details: '中国经济中心' },
            { id: '广东', label: '广东', details: '中国经济发达省份' },
            { id: '江苏', label: '江苏', details: '中国经济发达省份' },
            { id: '浙江', label: '浙江', details: '中国经济发达省份' },
            { id: '山东', label: '山东', details: '中国经济大省' },
            { id: '河南', label: '河南', details: '中国人口大省' },
            { id: '四川', label: '四川', details: '水电资源丰富' },
            { id: '内蒙古', label: '内蒙古', details: '煤炭和风能资源丰富' },
            { id: '新疆', label: '新疆', details: '太阳能和风能资源丰富' },
            { id: '东北电网', label: '东北电网', details: '覆盖东北三省和内蒙古东部' },
            { id: '华北电网', label: '华北电网', details: '覆盖京津冀晋蒙' },
            { id: '华东电网', label: '华东电网', details: '覆盖沪苏浙皖闽赣鲁' },
            { id: '华中电网', label: '华中电网', details: '覆盖豫鄂湘赣皖' },
            { id: '西北电网', label: '西北电网', details: '覆盖陕甘宁青新' },
            { id: '南方电网', label: '南方电网区域', details: '覆盖粤桂滇黔琼' },
            { id: '中国', label: '中国', details: '全球最大的碳排放国之一' },
            { id: '全球', label: '全球', details: '整个地球范围' }
        ];
        
        regionTypes.forEach(region => {
            this.nodes.push({
                id: region.id,
                type: 'node-region',
                label: region.label,
                details: region.details,
                category: '地区'
            });
        });
    }
    
    // 添加设备组件节点
    addEquipmentNodes() {
        const equipmentTypes = [
            { id: '锅炉', label: '锅炉', details: '将燃料化学能转化为热能的设备' },
            { id: '汽轮机', label: '汽轮机', details: '将热能转化为机械能的设备' },
            { id: '发电机', label: '发电机', details: '将机械能转化为电能的设备' },
            { id: '燃气轮机', label: '燃气轮机', details: '以燃气为工质的涡轮发动机' },
            { id: '水轮机', label: '水轮机', details: '将水能转化为机械能的设备' },
            { id: '风机', label: '风机', details: '风力发电的核心设备' },
            { id: '风力发电机', label: '风力发电机', details: '将风能转化为电能的设备' },
            { id: '光伏板', label: '光伏板', details: '太阳能电池组件' },
            { id: '太阳能电池板', label: '太阳能电池板', details: '将光能转化为电能的设备' },
            { id: '逆变器', label: '逆变器', details: '将直流电转换为交流电的设备' },
            { id: '变压器', label: '变压器', details: '改变电压的设备' },
            { id: '断路器', label: '断路器', details: '切断或闭合电路的设备' },
            { id: '隔离开关', label: '隔离开关', details: '隔离电路的设备' },
            { id: '开关柜', label: '开关柜', details: '集中安装开关设备的柜子' },
            { id: '电缆', label: '电缆', details: '电力传输线路' },
            { id: '输电线路', label: '输电线路', details: '电力输送线路' },
            { id: '脱硫装置', label: '脱硫装置', details: '去除烟气中硫氧化物的设备' },
            { id: '脱硝装置', label: '脱硝装置', details: '去除烟气中氮氧化物的设备' },
            { id: '除尘装置', label: '除尘装置', details: '去除烟气中颗粒物的设备' },
            { id: '烟囱', label: '烟囱', details: '排放烟气的通道' },
            { id: '冷却塔', label: '冷却塔', details: '冷却循环水的设备' },
            { id: '核反应堆', label: '核反应堆', details: '进行核裂变反应的装置' },
            { id: '铀燃料', label: '铀燃料', details: '核电站使用的核燃料' },
            { id: '电解槽', label: '电解槽', details: '进行电解反应的装置' },
            { id: '燃料电池', label: '燃料电池', details: '将化学能转化为电能的装置' },
            { id: '储能电池', label: '储能电池', details: '用于电能存储的电池组' }
        ];
        
        equipmentTypes.forEach(equipment => {
            this.nodes.push({
                id: equipment.id,
                type: 'node-equipment',
                label: equipment.label,
                details: equipment.details,
                category: '设备组件'
            });
        });
    }
    
    // 生成关系连接
    generateLinks() {
        // 能源与发电关系
        this.links.push(
            { source: '煤炭', target: '燃煤发电', relation: '作为燃料' },
            { source: '天然气', target: '燃气发电', relation: '作为燃料' },
            { source: '风能', target: '风力发电', relation: '提供动力' },
            { source: '太阳能', target: '光伏发电', relation: '提供能量' },
            { source: '水能', target: '水力发电', relation: '提供动力' },
            { source: '核能', target: '核能发电', relation: '提供能量' },
            { source: '生物质能', target: '发电', relation: '作为燃料' },
            { source: '氢能', target: '发电', relation: '作为燃料' },
            { source: '地热能', target: '发电', relation: '提供热能' },
            { source: '潮汐能', target: '发电', relation: '提供动力' },
            { source: '石油', target: '发电', relation: '作为燃料' }
        );
        
        // 发电与排放关系
        this.links.push(
            { source: '燃煤发电', target: '二氧化碳', relation: '产生' },
            { source: '燃煤发电', target: '二氧化硫', relation: '产生' },
            { source: '燃煤发电', target: '氮氧化物', relation: '产生' },
            { source: '燃煤发电', target: '粉尘', relation: '产生' },
            { source: '燃气发电', target: '二氧化碳', relation: '产生' },
            { source: '燃气发电', target: '氮氧化物', relation: '产生' },
            { source: '火力发电', target: '碳排放', relation: '导致' },
            { source: '风力发电', target: '二氧化碳', relation: '几乎不产生' },
            { source: '光伏发电', target: '碳排放', relation: '几乎不产生' }
        );
        
        // 技术与减排关系
        this.links.push(
            { source: '节能技术', target: '碳排放', relation: '减少' },
            { source: 'CCUS', target: '二氧化碳', relation: '捕获' },
            { source: '碳捕获', target: '二氧化碳', relation: '收集' },
            { source: '碳封存', target: '二氧化碳', relation: '储存' },
            { source: '脱硫', target: '二氧化硫', relation: '去除' },
            { source: '脱硝', target: '氮氧化物', relation: '去除' },
            { source: '除尘', target: '粉尘', relation: '去除' },
            { source: '超超临界技术', target: '能效', relation: '提高' },
            { source: '智能电网', target: '能效', relation: '提高' },
            { source: '储能技术', target: '可再生能源', relation: '促进消纳' }
        );
        
        // 因子与排放关系
        this.links.push(
            { source: '碳排放因子', target: '碳排放', relation: '计算' },
            { source: '煤炭排放因子', target: '煤炭', relation: '关联' },
            { source: '天然气排放因子', target: '天然气', relation: '关联' },
            { source: '电网排放因子', target: '电力', relation: '代表' },
            { source: '能效', target: '碳排放', relation: '影响' },
            { source: '氧化率', target: '碳排放因子', relation: '影响' },
            { source: '热值', target: '碳排放因子', relation: '影响' }
        );
        
        // 地区与企业关系
        this.links.push(
            { source: '华北', target: '华北电网', relation: '包含' },
            { source: '华东', target: '华东电网', relation: '包含' },
            { source: '华中', target: '华中电网', relation: '包含' },
            { source: '西北', target: '西北电网', relation: '包含' },
            { source: '东北', target: '东北电网', relation: '包含' },
            { source: '华南', target: '南方电网区域', relation: '包含' },
            { source: '中国', target: '国家电网', relation: '拥有' },
            { source: '中国', target: '南方电网', relation: '拥有' },
            { source: '北京', target: '国家能源集团', relation: '总部所在地' },
            { source: '上海', target: '华东电网', relation: '覆盖' },
            { source: '内蒙古', target: '风电', relation: '资源丰富' },
            { source: '新疆', target: '太阳能', relation: '资源丰富' },
            { source: '四川', target: '水电', relation: '资源丰富' }
        );
        
        // 企业与技术关系
        this.links.push(
            { source: '国家能源集团', target: '燃煤发电', relation: '经营' },
            { source: '华能集团', target: '火力发电', relation: '经营' },
            { source: '三峡集团', target: '水力发电', relation: '专长' },
            { source: '国家电网', target: '智能电网', relation: '建设' },
            { source: '南方电网', target: '特高压输电', relation: '建设' },
            { source: '电力科学研究院', target: '节能技术', relation: '研发' },
            { source: '光伏企业', target: '光伏', relation: '生产' },
            { source: '风电企业', target: '风电', relation: '开发' },
            { source: '新能源企业', target: '可再生能源', relation: '开发' }
        );
        
        // 标准与排放关系
        this.links.push(
            { source: '排放标准', target: '二氧化碳', relation: '限制' },
            { source: '排放标准', target: '二氧化硫', relation: '限制' },
            { source: '排放标准', target: '氮氧化物', relation: '限制' },
            { source: 'ISO14064', target: '碳排放', relation: '规范' },
            { source: '碳中和', target: '碳排放', relation: '抵消' },
            { source: '碳达峰', target: '碳排放', relation: '峰值控制' },
            { source: '碳排放交易', target: '碳排放', relation: '市场调节' },
            { source: '能效标准', target: '能效', relation: '规定' }
        );
        
        // 设备与技术关系
        this.links.push(
            { source: '锅炉', target: '燃煤发电', relation: '核心设备' },
            { source: '汽轮机', target: '火力发电', relation: '核心设备' },
            { source: '发电机', target: '发电', relation: '核心设备' },
            { source: '风机', target: '风力发电', relation: '核心设备' },
            { source: '光伏板', target: '光伏发电', relation: '核心设备' },
            { source: '水轮机', target: '水力发电', relation: '核心设备' },
            { source: '脱硫装置', target: '脱硫', relation: '实现' },
            { source: '脱硝装置', target: '脱硝', relation: '实现' },
            { source: '除尘装置', target: '除尘', relation: '实现' },
            { source: '变压器', target: '电力传输', relation: '关键设备' },
            { source: '储能电池', target: '储能技术', relation: '实现' },
            { source: '燃料电池', target: '氢能', relation: '应用' },
            { source: '电解槽', target: '电解水制氢', relation: '实现' }
        );
        
        // 流程与流程关系
        this.links.push(
            { source: '燃烧', target: '发电', relation: '能源转换' },
            { source: '发电', target: '电力传输', relation: '输出' },
            { source: '电力传输', target: '电力配送', relation: '下一步' },
            { source: 'CCUS', target: '碳封存', relation: '包含' },
            { source: '并网', target: '电力交易', relation: '前提' },
            { source: '电网调度', target: '电力系统', relation: '控制' }
        );
        
        // 更多技术与排放关系
        this.links.push(
            { source: '余热回收', target: '能效', relation: '提高' },
            { source: '变频技术', target: '节能', relation: '实现' },
            { source: '智能电表', target: '用电管理', relation: '辅助' },
            { source: '数字孪生', target: '电厂管理', relation: '优化' },
            { source: '人工智能', target: '电网调度', relation: '提升' },
            { source: '大数据', target: '电力负荷预测', relation: '实现' },
            { source: 'CEMS', target: '排放监测', relation: '实现' },
            { source: '在线监测', target: '碳排放', relation: '监控' }
        );
        
        // 地区与能源关系
        this.links.push(
            { source: '山西', target: '煤炭', relation: '资源丰富' },
            { source: '陕西', target: '煤炭', relation: '资源丰富' },
            { source: '内蒙古', target: '煤炭', relation: '资源丰富' },
            { source: '云南', target: '水电', relation: '资源丰富' },
            { source: '贵州', target: '水电', relation: '资源丰富' },
            { source: '甘肃', target: '风电', relation: '资源丰富' },
            { source: '青海', target: '太阳能', relation: '资源丰富' }
        );
        
        // 企业与地区关系
        this.links.push(
            { source: '国电集团', target: '火电厂', relation: '运营' },
            { source: '华电集团', target: '水电站', relation: '拥有' },
            { source: '国电投', target: '核电站', relation: '建设' },
            { source: '省级电网', target: '电力配送', relation: '负责' }
        );
        
        // 能源与排放强度关系
        this.links.push(
            { source: '煤炭', target: '碳排放强度', relation: '高' },
            { source: '天然气', target: '碳排放强度', relation: '中等' },
            { source: '可再生能源', target: '碳排放强度', relation: '低' }
        );
        
        // 更多技术与流程关系
        this.links.push(
            { source: '特高压输电', target: '电力传输', relation: '提高效率' },
            { source: '柔性直流', target: '电力传输', relation: '增强灵活性' },
            { source: '抽水蓄能', target: '电网调峰', relation: '实现' },
            { source: '压缩空气储能', target: '电网调峰', relation: '实现' },
            { source: '电池储能', target: '电网调峰', relation: '实现' }
        );
        
        // 标准与政策关系
        this.links.push(
            { source: '2030碳达峰', target: '碳达峰', relation: '时间目标' },
            { source: '2060碳中和', target: '碳中和', relation: '时间目标' },
            { source: '双碳目标', target: '碳达峰', relation: '包含' },
            { source: '双碳目标', target: '碳中和', relation: '包含' },
            { source: '绿色电力证书', target: '可再生能源', relation: '激励' },
            { source: '可再生能源配额', target: '可再生能源', relation: '促进发展' }
        );
    }
}

// 使用示例：
// const graphExample = new LargeKnowledgeGraphExample();
// const graphData = graphExample.generateExampleData();
// console.log(`生成了 ${graphData.nodes.length} 个节点和 ${graphData.links.length} 个关系`);
// 然后可以将graphData传递给KnowledgeGraph类进行渲染

// 添加到window对象，方便在控制台或其他脚本中调用
window.LargeKnowledgeGraphExample = LargeKnowledgeGraphExample;

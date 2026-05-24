(function () {
    'use strict';

    var canvas = document.getElementById('posterCanvas');
    var pageHome = document.getElementById('pageHome');
    var pageEditor = document.getElementById('pageEditor');
    var editorPanel = document.getElementById('editorPanel');
    var panelContent = document.getElementById('panelContent');
    var elementActions = document.getElementById('elementActions');
    var actionBar = document.getElementById('actionBar');
    var propertyPanel = document.getElementById('propertyPanel');
    var propertyBody = document.getElementById('propertyBody');
    var propertyTitle = document.getElementById('propertyTitle');
    var exportModal = document.getElementById('exportModal');
    var loadingOverlay = document.getElementById('loadingOverlay');
    var imageUpload = document.getElementById('imageUpload');
    var bgImageUpload = document.getElementById('bgImageUpload');

    var elements = [];
    var selectedEl = null;
    var elIdCounter = 0;
    var historyStack = [];
    var redoStack = [];
    var maxHistory = 40;
    var isDragging = false;
    var isResizing = false;
    var dragData = {};
    var currentCategory = 'all';
    var currentPanelType = null;
    var panelOpen = false;
    var exportW = 750;
    var exportH = 1334;
    var canvasW = 375;
    var canvasH = 667;

    var bgColors = [
        '#ffffff','#f8f9fa','#f5f5f5','#e8e8e8','#1a1a2e',
        '#0f3460','#16213e','#263238','#fff8e1','#fff3e0',
        '#fce4ec','#f3e5f5','#e8eaf6','#e0f7fa','#e8f5e9',
        '#fff9c4','#ff6b6b','#ff4757','#ffa502','#ffd93d',
        '#2ed573','#1e90ff','#5352ed','#a55eea','#ff6348'
    ];

    var bgGradients = [
        'linear-gradient(135deg,#667eea,#764ba2)',
        'linear-gradient(135deg,#f093fb,#f5576c)',
        'linear-gradient(180deg,#a8edea,#fed6e3)',
        'linear-gradient(135deg,#ffecd2,#fcb69f)',
        'linear-gradient(135deg,#a1c4fd,#c2e9fb)',
        'linear-gradient(135deg,#fbc2eb,#a6c1ee)',
        'linear-gradient(180deg,#0c0c1d,#1a1a3e,#2d1b69)',
        'linear-gradient(135deg,#4facfe,#00f2fe)',
        'linear-gradient(135deg,#43e97b,#38f9d7)',
        'linear-gradient(135deg,#fa709a,#fee140)',
        'linear-gradient(135deg,#ff6a00,#ee0979)',
        'linear-gradient(135deg,#7c4dff,#448aff)',
        'linear-gradient(135deg,#f5af19,#f12711)',
        'linear-gradient(180deg,#b71c1c,#d32f2f)'
    ];

    var stickers = [
        '🎉','🎊','⭐','❤️','🔥','👍','✨','🌟',
        '🎁','🏆','💰','📢','🎯','💡','🚀','💎',
        '🌈','☀️','🌙','🍀','🎵','📸','🎨','📱',
        '💪','👑','🎀','🌸','🍕','☕','🎈','✈️',
        '🔥','💎','🎯','🎪','🎬','🎮','🏆','⚽',
        '🐕','🦋','🌺','🌻','🎂','🍰','🧁','🍩'
    ];

    var textPresets = [
        { label: '大标题', fontSize: 40, bold: true, color: '#333333' },
        { label: '副标题', fontSize: 28, bold: true, color: '#555555' },
        { label: '正文', fontSize: 16, bold: false, color: '#666666' },
        { label: '标注文字', fontSize: 14, bold: false, color: '#999999' },
        { label: '装饰大字', fontSize: 60, bold: true, color: '#4F46E5' },
        { label: '渐变标题', fontSize: 48, bold: true, color: '#ff6b6b' }
    ];

    var aiStyleColorMap = {
        business: { bg: 'linear-gradient(180deg, #1a1a2e 0%, #2d2d5e 100%)', title: '#ffffff', sub: '#a5b4fc', accent: '#4F46E5', cardBg: 'rgba(255,255,255,0.08)' },
        cute: { bg: 'linear-gradient(135deg, #fce4ec 0%, #f8bbd0 100%)', title: '#c2185b', sub: '#e91e63', accent: '#ff4081', cardBg: 'rgba(255,255,255,0.6)' },
        luxury: { bg: 'linear-gradient(180deg, #1a1a1a 0%, #2c2c2c 100%)', title: '#ffd54f', sub: '#ffb74d', accent: '#ffc107', cardBg: 'rgba(255,215,0,0.08)' },
        simple: { bg: 'linear-gradient(180deg, #e8f5e9 0%, #c8e6c9 100%)', title: '#2e7d32', sub: '#43a047', accent: '#4caf50', cardBg: 'rgba(255,255,255,0.7)' },
        festive: { bg: 'linear-gradient(180deg, #b71c1c 0%, #d32f2f 100%)', title: '#ffd54f', sub: '#ffcdd2', accent: '#ff6f00', cardBg: 'rgba(255,255,255,0.1)' },
        fresh: { bg: 'linear-gradient(135deg, #e0f7fa 0%, #b2ebf2 100%)', title: '#00695c', sub: '#00897b', accent: '#26a69a', cardBg: 'rgba(255,255,255,0.7)' }
    };

    var aiColorOverrides = {
        red: { bg: 'linear-gradient(180deg, #b71c1c 0%, #d32f2f 100%)', title: '#ffffff', sub: '#ffcdd2', accent: '#ff5252', cardBg: 'rgba(255,255,255,0.1)' },
        orange: { bg: 'linear-gradient(180deg, #e65100 0%, #ff6d00 100%)', title: '#ffffff', sub: '#ffe0b2', accent: '#ff9800', cardBg: 'rgba(255,255,255,0.1)' },
        green: { bg: 'linear-gradient(180deg, #1b5e20 0%, #2e7d32 100%)', title: '#ffffff', sub: '#c8e6c9', accent: '#4caf50', cardBg: 'rgba(255,255,255,0.1)' },
        blue: { bg: 'linear-gradient(180deg, #0d47a1 0%, #1565c0 100%)', title: '#ffffff', sub: '#bbdefb', accent: '#2196f3', cardBg: 'rgba(255,255,255,0.1)' },
        purple: { bg: 'linear-gradient(180deg, #4a148c 0%, #6a1b9a 100%)', title: '#ffffff', sub: '#e1bee7', accent: '#ab47bc', cardBg: 'rgba(255,255,255,0.1)' },
        pink: { bg: 'linear-gradient(180deg, #c2185b 0%, #e91e63 100%)', title: '#ffffff', sub: '#fce4ec', accent: '#f06292', cardBg: 'rgba(255,255,255,0.1)' },
        gold: { bg: 'linear-gradient(180deg, #1a1a1a 0%, #333333 100%)', title: '#ffd54f', sub: '#ffb74d', accent: '#ffc107', cardBg: 'rgba(255,215,0,0.08)' }
    };

    var aiIndustryKeywords = {
        food: ['餐饮','美食','奶茶','火锅','烧烤','甜品','蛋糕','面包','咖啡','外卖','小吃','快餐','饭店','餐厅','零食','水果','饮料','酒','茶','酒吧','宵夜'],
        beauty: ['美容','护肤','美甲','美睫','化妆','SPA','面部','补水','嫩肤','脱毛','纹绣','半永久','瘦身','减肥','医美','整形'],
        wellness: ['养生','推拿','按摩','足浴','艾灸','拔罐','刮痧','理疗','针灸','中药','足疗','汗蒸','温泉'],
        pediatric: ['小儿推拿','宝宝','婴儿','幼儿','儿童','亲子','育儿','早教','母婴','催乳','产后'],
        education: ['培训','教育','课程','学校','招生','学习','辅导','英语','数学','艺术','音乐','舞蹈','美术'],
        fitness: ['健身','运动','瑜伽','游泳','跑步','减肥','瘦身','武术','跆拳道','篮球','足球'],
        ecommerce: ['促销','打折','秒杀','拼团','优惠券','满减','限时','特价','折扣','抢购','618','双11','年货节'],
        realestate: ['房产','楼盘','新房','二手房','开盘','看房','户型','学区房','别墅','公寓','写字楼'],
        medical: ['医院','诊所','体检','口腔','牙科','眼科','中医','健康','挂号','问诊'],
        auto: ['汽车','购车','4S店','试驾','保养','维修','洗车','二手车','新能源'],
        travel: ['旅游','旅行','机票','酒店','景区','门票','跟团','自由行','度假'],
        festival: ['春节','元宵','清明','五一','端午','中秋','国庆','元旦','圣诞','情人节','母亲节','父亲节','教师节'],
        business: ['商务','企业','公司','招聘','年会','团建','会议','展会','博览会','峰会'],
        fashion: ['时尚','服装','服饰','鞋包','配饰','穿搭','潮流','品牌','新款','上市'],
        invite: ['邀请','婚礼','婚庆','请柬','满月','百日宴','寿宴','乔迁','聚会']
    };

    var aiGreetings = {
        food: ['美味来袭', '舌尖盛宴', '食在必得', '好味挡不住'],
        beauty: ['焕颜新生', '遇见更美的你', '美丽蜕变', '颜值管理专家'],
        wellness: ['养生有道', '健康生活', '身心合一', '康养人生'],
        pediatric: ['守护宝贝健康', '绿色疗法', '健康成长', '用心呵护'],
        education: ['赢在起跑线', '学无止境', '知识改变命运', '未来可期'],
        fitness: ['动出精彩', '活力人生', '挑战自我', '健康塑形'],
        ecommerce: ['限时狂欢', '不容错过', '超值特惠', '好物必囤'],
        realestate: ['品质人居', '理想生活', '安家首选', '城市核心'],
        medical: ['守护健康', '专业医疗', '健康保障', '关爱生命'],
        auto: ['驾驭未来', '尊享出行', '超值购车', '驾驭人生'],
        travel: ['说走就走', '畅游天下', '乐享旅途', '诗和远方'],
        festival: ['佳节快乐', '欢聚时刻', '幸福满溢', '喜乐安康'],
        business: ['合作共赢', '携手前行', '商务精英', '品质之选'],
        fashion: ['时尚前沿', '潮流风向', '穿出自我', '新品首发'],
        invite: ['诚挚邀请', '共襄盛举', '期待您的到来', '诚邀光临']
    };

    function aiDetectIndustry(text) {
        var scores = {};
        for (var ind in aiIndustryKeywords) {
            scores[ind] = 0;
            aiIndustryKeywords[ind].forEach(function (kw) {
                if (text.indexOf(kw) >= 0) scores[ind] += kw.length;
            });
        }
        var best = 'ecommerce';
        var bestScore = 0;
        for (var ind2 in scores) {
            if (scores[ind2] > bestScore) {
                bestScore = scores[ind2];
                best = ind2;
            }
        }
        return best;
    }

    function aiExtractInfo(text) {
        var priceMatch = text.match(/(\d+)[元块]([起]?)|(\d+)折|满(\d+)减(\d+)|第[\d一二三四五六七八九十]+杯半价|半价|免费|(\d+)元/);
        var priceText = '';
        if (priceMatch) {
            if (priceMatch[0].indexOf('半价') >= 0) priceText = '半价';
            else if (priceMatch[0].indexOf('免费') >= 0) priceText = '免费';
            else if (priceMatch[0].indexOf('减') >= 0) priceText = priceMatch[0];
            else priceText = priceMatch[0];
        }
        var phoneMatch = text.match(/[\d\-]{8,}/);
        var phone = phoneMatch ? phoneMatch[0] : '';
        var addrMatch = text.match(/([\u4e00-\u9fa5]{2,}(路|街|道|号|区|广场|大厦|中心))/);
        var addr = addrMatch ? addrMatch[0] : '';
        var sentences = text.replace(/[，。！？、；\n]/g, '|').split('|').filter(function (s) { return s.trim().length > 2; });
        var title = sentences[0] || '活动海报';
        var subtitle = sentences[1] || '';
        var details = sentences.slice(2).filter(function (s) { return s.length > 3; });
        return { title: title, subtitle: subtitle, details: details, price: priceText, phone: phone, addr: addr };
    }

    function aiGenerateTemplate(text, style, colorChoice) {
        var industry = aiDetectIndustry(text);
        var info = aiExtractInfo(text);
        var scheme;
        if (colorChoice && colorChoice !== 'auto' && aiColorOverrides[colorChoice]) {
            scheme = aiColorOverrides[colorChoice];
        } else {
            scheme = aiStyleColorMap[style] || aiStyleColorMap.business;
        }
        var greetings = aiGreetings[industry] || aiGreetings.ecommerce;
        var mainTitle = info.title.length > 10 ? info.title.substring(0, 10) : info.title;
        var cw = 375;
        var ch = 667;
        var els = [];

        els.push({ type: 'shape', shape: 'rect', x: 0, y: 0, width: cw, height: 10, color: scheme.accent });
        els.push({ type: 'shape', shape: 'circle', x: -40, y: -40, width: 160, height: 160, color: 'rgba(255,255,255,0.04)' });
        els.push({ type: 'shape', shape: 'circle', x: cw - 80, y: ch - 120, width: 160, height: 160, color: 'rgba(255,255,255,0.03)' });

        var emojis = { food: '🍜', beauty: '💆', wellness: '🌿', pediatric: '👶', education: '📚', fitness: '💪', ecommerce: '🛒', realestate: '🏠', medical: '🏥', auto: '🚗', travel: '✈️', festival: '🎉', business: '💼', fashion: '👗', invite: '💌' };
        els.push({ type: 'text', text: emojis[industry] || '🎨', x: cw / 2 - 25, y: 30, width: 50, height: 50, fontSize: 36 });

        els.push({ type: 'text', text: mainTitle, x: 20, y: 90, width: cw - 40, fontSize: Math.min(44, Math.max(28, Math.floor(500 / mainTitle.length))), color: scheme.title, bold: true, align: 'center', textShadow: scheme.bg.indexOf('#1a') >= 0 ? '2px 2px 0 rgba(0,0,0,0.2)' : 'none' });

        if (info.subtitle) {
            els.push({ type: 'text', text: info.subtitle, x: 20, y: 155, width: cw - 40, fontSize: 18, color: scheme.sub, align: 'center' });
        }

        els.push({ type: 'shape', shape: 'rect', x: cw / 2 - 50, y: info.subtitle ? 195 : 155, width: 100, height: 3, color: scheme.accent, radius: 2 });

        var greetingText = greetings[Math.floor(Math.random() * greetings.length)];
        els.push({ type: 'text', text: greetingText, x: 20, y: info.subtitle ? 215 : 180, width: cw - 40, fontSize: 22, color: scheme.sub, bold: true, align: 'center' });

        var cardStartY = info.subtitle ? 260 : 225;

        if (info.price) {
            els.push({ type: 'shape', shape: 'rect', x: 25, y: cardStartY, width: cw - 50, height: 70, color: scheme.cardBg, radius: 14 });
            els.push({ type: 'text', text: '💰 ' + info.price, x: 25, y: cardStartY + 15, width: cw - 50, fontSize: 24, color: scheme.title, bold: true, align: 'center' });
            els.push({ type: 'text', text: '限时优惠 活动火热进行中', x: 25, y: cardStartY + 46, width: cw - 50, fontSize: 13, color: scheme.sub, align: 'center' });
            cardStartY += 85;
        }

        if (info.details.length > 0) {
            info.details.slice(0, 3).forEach(function (detail, idx) {
                var dy = cardStartY + idx * 70;
                els.push({ type: 'shape', shape: 'rect', x: 25, y: dy, width: cw - 50, height: 58, color: scheme.cardBg, radius: 12 });
                var iconArr = ['✦', '★', '♥', '✿', '◈', '●'];
                var icon = iconArr[idx % iconArr.length];
                els.push({ type: 'text', text: icon + '  ' + detail, x: 35, y: dy + 16, width: cw - 70, fontSize: 16, color: scheme.title });
            });
        } else {
            var defaultFeatures = [
                { icon: '✦', text: '品质保证 · 专业服务' },
                { icon: '★', text: '限时优惠 · 先到先得' },
                { icon: '♥', text: '满意为止 · 口碑之选' }
            ];
            defaultFeatures.forEach(function (f, idx) {
                var dy = cardStartY + idx * 70;
                els.push({ type: 'shape', shape: 'rect', x: 25, y: dy, width: cw - 50, height: 58, color: scheme.cardBg, radius: 12 });
                els.push({ type: 'text', text: f.icon + '  ' + f.text, x: 35, y: dy + 16, width: cw - 70, fontSize: 16, color: scheme.title });
            });
        }

        var bottomY = ch - 120;
        els.push({ type: 'shape', shape: 'rect', x: 60, y: bottomY, width: cw - 120, height: 44, color: scheme.accent, radius: 22 });
        els.push({ type: 'text', text: '立即参与', x: 60, y: bottomY + 11, width: cw - 120, fontSize: 16, color: '#ffffff', bold: true, align: 'center' });

        if (info.phone) {
            els.push({ type: 'text', text: '📞 ' + info.phone, x: 20, y: ch - 55, width: cw - 40, fontSize: 13, color: scheme.sub, align: 'center' });
        }
        if (info.addr) {
            els.push({ type: 'text', text: '📍 ' + info.addr, x: 20, y: ch - 35, width: cw - 40, fontSize: 12, color: scheme.sub, align: 'center' });
        }

        els.push({ type: 'shape', shape: 'rect', x: 0, y: ch - 10, width: cw, height: 10, color: scheme.accent });

        return {
            id: 'ai_' + Date.now(),
            name: info.title,
            category: [industry, 'marketing'],
            tags: [industry, 'AI生成'],
            canvasW: cw,
            canvasH: ch,
            bg: scheme.bg,
            elements: els
        };
    }

    var HOT_TEMPLATE_URL = 'https://cdn.jsdelivr.net/gh/haibao-templates/hot-templates@main/templates.json';

    function loadHotTemplates(source) {
        var grid = document.getElementById('hotGrid');
        grid.innerHTML = '<div class="hot-loading">正在加载热门海报...</div>';

        var cached = localStorage.getItem('hotTemplates_' + source);
        if (cached) {
            try {
                renderHotGrid(JSON.parse(cached));
                return;
            } catch (e) { /* ignore */ }
        }

        fetchHotFromBuiltIn(source);
    }

    function fetchHotFromBuiltIn(source) {
        var grid = document.getElementById('hotGrid');
        var builtIn = TemplateData.templates.slice();
        var sorted;

        if (source === 'trending') {
            sorted = builtIn.sort(function () { return Math.random() - 0.5; }).slice(0, 12);
        } else if (source === 'newest') {
            sorted = builtIn.slice().reverse().slice(0, 12);
        } else {
            sorted = builtIn.slice(0, 20);
        }

        localStorage.setItem('hotTemplates_' + source, JSON.stringify(sorted));
        renderHotGrid(sorted);
    }

    function renderHotGrid(templates) {
        var grid = document.getElementById('hotGrid');
        var html = '';
        templates.forEach(function (tpl) {
            html += '<div class="hot-card" data-id="' + tpl.id + '">';
            html += '<div class="hot-card-thumb"><div class="tpl-thumb-inner" style="position:relative;overflow:hidden;background:' + getThumbBg(tpl) + ';">';
            html += renderThumbElements(tpl, 0.42);
            html += '</div></div>';
            html += '<div class="hot-card-info">';
            html += '<div class="hot-card-name">' + tpl.name + '</div>';
            html += '<div class="hot-card-meta">' + (tpl.tags || []).slice(0, 2).join(' · ') + '</div>';
            html += '</div></div>';
        });
        grid.innerHTML = html || '<div class="hot-loading">暂无热门海报</div>';
    }

    var DEFAULT_API_KEY = 'sk-9811cd1553914c9a99eee8fc51cdc4c7';

    function getSettings() {
        try {
            var s = JSON.parse(localStorage.getItem('hbSettings') || '{}');
            return {
                apiKey: s.apiKey || DEFAULT_API_KEY,
                baseUrl: s.baseUrl || 'https://api.deepseek.com',
                model: s.model || 'deepseek-chat'
            };
        } catch (e) {
            return { apiKey: DEFAULT_API_KEY, baseUrl: 'https://api.deepseek.com', model: 'deepseek-chat' };
        }
    }

    function saveSettings(s) {
        localStorage.setItem('hbSettings', JSON.stringify(s));
    }

    var sessionUsage = 0;

    function recordUsage(type, usage) {
        sessionUsage++;
        var history = [];
        try { history = JSON.parse(localStorage.getItem('hbUsageHistory') || '[]'); } catch (e) { history = []; }
        var total = parseInt(localStorage.getItem('hbUsageTotal') || '0') + 1;
        var totalTokens = parseInt(localStorage.getItem('hbUsageTokens') || '0');
        var tokens = 0;
        if (usage) {
            tokens = (usage.prompt_tokens || 0) + (usage.completion_tokens || 0);
            totalTokens += tokens;
        }
        history.unshift({ type: type, time: new Date().toLocaleString(), tokens: tokens });
        if (history.length > 50) history = history.slice(0, 50);
        localStorage.setItem('hbUsageHistory', JSON.stringify(history));
        localStorage.setItem('hbUsageTotal', total.toString());
        localStorage.setItem('hbUsageTokens', totalTokens.toString());
    }

    function updateUsageUI() {
        var countEl = document.getElementById('usageCount');
        var totalEl = document.getElementById('usageTotal');
        var balanceEl = document.getElementById('usageBalance');
        var historyEl = document.getElementById('usageHistory');
        if (countEl) countEl.textContent = sessionUsage + ' 次';
        var total = parseInt(localStorage.getItem('hbUsageTotal') || '0');
        var totalTokens = parseInt(localStorage.getItem('hbUsageTokens') || '0');
        if (totalEl) totalEl.textContent = total + ' 次';
        if (balanceEl) {
            var approxCost = (totalTokens / 1000000 * 1).toFixed(4);
            balanceEl.textContent = totalTokens > 0 ? ('约' + totalTokens + ' tokens') : '--';
        }
        if (historyEl) {
            var history = [];
            try { history = JSON.parse(localStorage.getItem('hbUsageHistory') || '[]'); } catch (e) {}
            if (history.length === 0) {
                historyEl.innerHTML = '<div style="text-align:center;color:var(--text-light);font-size:13px;padding:12px;">暂无使用记录</div>';
            } else {
                var html = '';
                history.slice(0, 10).forEach(function (item) {
                    var typeLabel = item.type === 'generate' ? '🤖 AI生成' : '🔥 热门搜索';
                    html += '<div class="usage-history-item">';
                    html += '<span class="usage-history-type">' + typeLabel + '</span>';
                    html += '<span class="usage-history-tokens">' + (item.tokens || '--') + ' tokens</span>';
                    html += '<span class="usage-history-time">' + item.time + '</span>';
                    html += '</div>';
                });
                historyEl.innerHTML = html;
            }
        }
    }

    function callDeepSeek(messages, onDone, onError, usageType) {
        var s = getSettings();
        if (!s.apiKey) {
            onError('请先在设置中配置 DeepSeek API Key');
            return;
        }
        var url = s.baseUrl.replace(/\/+$/, '') + '/chat/completions';
        var body = JSON.stringify({ model: s.model, messages: messages, temperature: 0.8, max_tokens: 2000 });
        var xhr = new XMLHttpRequest();
        xhr.open('POST', url, true);
        xhr.setRequestHeader('Content-Type', 'application/json');
        xhr.setRequestHeader('Authorization', 'Bearer ' + s.apiKey);
        xhr.onload = function () {
            if (xhr.status === 200) {
                try {
                    var data = JSON.parse(xhr.responseText);
                    var content = data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content;
                    recordUsage(usageType || 'generate', data.usage);
                    if (content) { onDone(content); } else { onError('AI返回内容为空'); }
                } catch (e) { onError('解析AI响应失败'); }
            } else {
                try {
                    var errData = JSON.parse(xhr.responseText);
                    onError('API错误: ' + (errData.error && errData.error.message ? errData.error.message : xhr.status));
                } catch (e) { onError('API请求失败 (HTTP ' + xhr.status + ')'); }
            }
        };
        xhr.onerror = function () { onError('网络请求失败，请检查网络连接'); };
        xhr.send(body);
    }

    function aiGenerateWithLLM(text, style, colorChoice) {
        var aiModal = document.getElementById('aiGenerateModal');
        var loadingOverlay = document.getElementById('loadingOverlay');

        var scheme;
        if (colorChoice && colorChoice !== 'auto' && aiColorOverrides[colorChoice]) {
            scheme = aiColorOverrides[colorChoice];
        } else {
            scheme = aiStyleColorMap[style] || aiStyleColorMap.business;
        }

        var schemeDesc = '背景:' + scheme.bg + ', 标题色:' + scheme.title + ', 副色:' + scheme.sub + ', 强调色:' + scheme.accent + ', 卡片背景:' + scheme.cardBg;

        var prompt = '你是一个专业海报设计师。用户想制作一张海报，请根据描述生成海报内容。\n\n' +
            '用户描述: ' + text + '\n' +
            '风格: ' + style + '\n' +
            '配色方案: ' + schemeDesc + '\n\n' +
            '请严格按以下JSON格式返回(不要任何其他文字):\n' +
            '{\n' +
            '  "title": "主标题(不超过10字)",\n' +
            '  "subtitle": "副标题(不超过20字)",\n' +
            '  "greeting": "吸引人的口号(不超过8字)",\n' +
            '  "price_text": "价格或优惠信息(没有则为空字符串)",\n' +
            '  "features": ["特点1(不超过15字)", "特点2", "特点3"],\n' +
            '  "cta": "按钮文字(不超过6字)",\n' +
            '  "phone": "电话(没有则为空)",\n' +
            '  "address": "地址(没有则为空)",\n' +
            '  "emoji": "一个相关emoji表情"\n' +
            '}\n\n' +
            '注意: features数组固定3个元素。所有文字要简洁有力，适合海报展示。';

        loadingOverlay.classList.add('show');
        loadingOverlay.querySelector('p').textContent = 'AI正在设计海报...';

        callDeepSeek([{ role: 'user', content: prompt }], function (content) {
            loadingOverlay.classList.remove('show');
            var jsonStr = content.replace(/```json\s*/g, '').replace(/```\s*/g, '').trim();
            try {
                var data = JSON.parse(jsonStr);
                var tpl = buildTemplateFromAI(data, scheme);
                aiModal.classList.remove('show');
                openEditor(tpl);
            } catch (e) {
                var fallback = aiGenerateTemplate(text, style, colorChoice);
                aiModal.classList.remove('show');
                openEditor(fallback);
            }
        }, function (errMsg) {
            loadingOverlay.classList.remove('show');
            if (errMsg.indexOf('API Key') >= 0 || errMsg.indexOf('设置') >= 0) {
                alert(errMsg + '\n\n点击确定打开设置');
                document.getElementById('settingsModal').classList.add('show');
            } else {
                alert('AI生成失败: ' + errMsg + '\n\n将使用本地智能生成');
                var fallback = aiGenerateTemplate(text, style, colorChoice);
                aiModal.classList.remove('show');
                openEditor(fallback);
            }
        });
    }

    function buildTemplateFromAI(data, scheme) {
        var cw = 375;
        var ch = 667;
        var els = [];

        els.push({ type: 'shape', shape: 'rect', x: 0, y: 0, width: cw, height: 10, color: scheme.accent });
        els.push({ type: 'shape', shape: 'circle', x: -40, y: -40, width: 160, height: 160, color: 'rgba(255,255,255,0.04)' });
        els.push({ type: 'shape', shape: 'circle', x: cw - 80, y: ch - 120, width: 160, height: 160, color: 'rgba(255,255,255,0.03)' });

        if (data.emoji) {
            els.push({ type: 'text', text: data.emoji, x: cw / 2 - 25, y: 30, width: 50, height: 50, fontSize: 36 });
        }

        var titleLen = (data.title || '').length;
        els.push({ type: 'text', text: data.title || '活动海报', x: 20, y: 90, width: cw - 40, fontSize: Math.min(44, Math.max(28, Math.floor(500 / Math.max(titleLen, 1)))), color: scheme.title, bold: true, align: 'center', textShadow: scheme.bg.indexOf('#1a') >= 0 ? '2px 2px 0 rgba(0,0,0,0.2)' : 'none' });

        var nextY = 155;
        if (data.subtitle) {
            els.push({ type: 'text', text: data.subtitle, x: 20, y: nextY, width: cw - 40, fontSize: 18, color: scheme.sub, align: 'center' });
            nextY += 40;
        }

        els.push({ type: 'shape', shape: 'rect', x: cw / 2 - 50, y: nextY, width: 100, height: 3, color: scheme.accent, radius: 2 });
        nextY += 20;

        if (data.greeting) {
            els.push({ type: 'text', text: data.greeting, x: 20, y: nextY, width: cw - 40, fontSize: 22, color: scheme.sub, bold: true, align: 'center' });
            nextY += 45;
        }

        if (data.price_text) {
            els.push({ type: 'shape', shape: 'rect', x: 25, y: nextY, width: cw - 50, height: 70, color: scheme.cardBg, radius: 14 });
            els.push({ type: 'text', text: '💰 ' + data.price_text, x: 25, y: nextY + 15, width: cw - 50, fontSize: 24, color: scheme.title, bold: true, align: 'center' });
            els.push({ type: 'text', text: '限时优惠 活动火热进行中', x: 25, y: nextY + 46, width: cw - 50, fontSize: 13, color: scheme.sub, align: 'center' });
            nextY += 85;
        }

        var features = data.features || ['品质保证 · 专业服务', '限时优惠 · 先到先得', '满意为止 · 口碑之选'];
        var iconArr = ['✦', '★', '♥'];
        features.slice(0, 3).forEach(function (feat, idx) {
            var dy = nextY + idx * 70;
            els.push({ type: 'shape', shape: 'rect', x: 25, y: dy, width: cw - 50, height: 58, color: scheme.cardBg, radius: 12 });
            els.push({ type: 'text', text: iconArr[idx] + '  ' + feat, x: 35, y: dy + 16, width: cw - 70, fontSize: 16, color: scheme.title });
        });

        var bottomY = ch - 120;
        els.push({ type: 'shape', shape: 'rect', x: 60, y: bottomY, width: cw - 120, height: 44, color: scheme.accent, radius: 22 });
        els.push({ type: 'text', text: data.cta || '立即参与', x: 60, y: bottomY + 11, width: cw - 120, fontSize: 16, color: '#ffffff', bold: true, align: 'center' });

        if (data.phone) {
            els.push({ type: 'text', text: '📞 ' + data.phone, x: 20, y: ch - 55, width: cw - 40, fontSize: 13, color: scheme.sub, align: 'center' });
        }
        if (data.address) {
            els.push({ type: 'text', text: '📍 ' + data.address, x: 20, y: ch - 35, width: cw - 40, fontSize: 12, color: scheme.sub, align: 'center' });
        }

        els.push({ type: 'shape', shape: 'rect', x: 0, y: ch - 10, width: cw, height: 10, color: scheme.accent });

        return {
            id: 'ai_' + Date.now(),
            name: data.title || 'AI海报',
            category: ['marketing'],
            tags: ['AI生成'],
            canvasW: cw,
            canvasH: ch,
            bg: scheme.bg,
            elements: els
        };
    }

    function searchHotPosters(keyword) {
        var grid = document.getElementById('hotGrid');
        grid.innerHTML = '<div class="hot-loading"><div class="ai-generating"><div class="spinner"></div><p>AI正在搜索热门海报...</p></div></div>';

        var prompt = '你是一个海报设计专家。请根据关键词搜索并提供当前热门的海报设计灵感和模板信息。\n\n' +
            '搜索关键词: ' + keyword + '\n\n' +
            '请返回6个热门海报设计方案，严格按以下JSON格式(不要任何其他文字):\n' +
            '[\n' +
            '  {\n' +
            '    "name": "海报名称",\n' +
            '    "desc": "设计说明(30字以内，描述这个海报适合什么场景)",\n' +
            '    "tags": ["标签1", "标签2"],\n' +
            '    "title": "主标题文字",\n' +
            '    "subtitle": "副标题文字",\n' +
            '    "price_text": "价格优惠信息",\n' +
            '    "features": ["卖点1", "卖点2", "卖点3"],\n' +
            '    "cta": "按钮文字",\n' +
            '    "emoji": "相关emoji",\n' +
            '    "style": "business|cute|luxury|simple|festive|fresh"\n' +
            '  }\n' +
            ']\n\n' +
            '要求: 设计方案要贴近真实营销场景，标题要有吸引力，风格多样。';

        callDeepSeek([{ role: 'user', content: prompt }], function (content) {
            var jsonStr = content.replace(/```json\s*/g, '').replace(/```\s*/g, '').trim();
            try {
                var designs = JSON.parse(jsonStr);
                renderHotAICards(designs, keyword);
            } catch (e) {
                grid.innerHTML = '<div class="hot-loading">AI搜索结果解析失败，请重试</div>';
            }
        }, function (errMsg) {
            if (errMsg.indexOf('API Key') >= 0 || errMsg.indexOf('设置') >= 0) {
                grid.innerHTML = '<div class="hot-loading">' + errMsg + '<br><br>请先在⚙️设置中配置API Key</div>';
            } else {
                grid.innerHTML = '<div class="hot-loading">搜索失败: ' + errMsg + '</div>';
            }
        }, 'search');
    }

    function renderHotAICards(designs, keyword) {
        var grid = document.getElementById('hotGrid');
        var html = '';
        designs.forEach(function (design, idx) {
            var scheme = aiStyleColorMap[design.style] || aiStyleColorMap.business;
            html += '<div class="hot-ai-card" data-idx="' + idx + '">';
            html += '<div class="hot-ai-title">' + (design.emoji || '🎨') + ' ' + design.name + '</div>';
            html += '<div class="hot-ai-desc">' + design.desc + '</div>';
            html += '<div class="hot-ai-tags">';
            (design.tags || []).forEach(function (t) {
                html += '<span class="hot-ai-tag">' + t + '</span>';
            });
            html += '</div></div>';
        });
        grid.innerHTML = html;

        grid._aiDesigns = designs;
    }

    function initAIFeatures() {
        var aiModal = document.getElementById('aiGenerateModal');
        var hotModal = document.getElementById('hotSyncModal');
        var settingsModal = document.getElementById('settingsModal');
        var aiStyle = 'business';
        var aiColor = 'auto';

        document.getElementById('btnSettings').addEventListener('click', function () {
            var s = getSettings();
            document.getElementById('apiKeyInput').value = s.apiKey;
            document.getElementById('apiBaseUrl').value = s.baseUrl;
            document.querySelectorAll('.model-chip').forEach(function (c) {
                c.classList.toggle('active', c.dataset.model === s.model);
            });
            var status = document.getElementById('apiKeyStatus');
            status.textContent = s.apiKey ? '✅ API Key已配置' : '⚠️ 未配置API Key，AI功能将不可用';
            status.className = 'settings-status ' + (s.apiKey ? 'ok' : 'err');
            updateUsageUI();
            settingsModal.classList.add('show');
        });
        document.getElementById('btnCloseSettings').addEventListener('click', function () {
            settingsModal.classList.remove('show');
        });

        document.getElementById('btnTogglePw').addEventListener('click', function () {
            var input = document.getElementById('apiKeyInput');
            input.type = input.type === 'password' ? 'text' : 'password';
        });

        document.getElementById('modelOptions').addEventListener('click', function (e) {
            var chip = e.target.closest('.model-chip');
            if (!chip) return;
            document.querySelectorAll('.model-chip').forEach(function (c) { c.classList.remove('active'); });
            chip.classList.add('active');
        });

        document.getElementById('btnSaveSettings').addEventListener('click', function () {
            var key = document.getElementById('apiKeyInput').value.trim();
            var url = document.getElementById('apiBaseUrl').value.trim();
            var model = document.querySelector('.model-chip.active');
            saveSettings({
                apiKey: key,
                baseUrl: url || 'https://api.deepseek.com',
                model: model ? model.dataset.model : 'deepseek-chat'
            });
            var status = document.getElementById('apiKeyStatus');
            status.textContent = '✅ 设置已保存';
            status.className = 'settings-status ok';
            setTimeout(function () { settingsModal.classList.remove('show'); }, 800);
        });

        document.getElementById('btnAIGenerate').addEventListener('click', function () {
            aiModal.classList.add('show');
        });
        document.getElementById('qaAIGen').addEventListener('click', function () {
            aiModal.classList.add('show');
        });
        document.getElementById('btnCloseAI').addEventListener('click', function () {
            aiModal.classList.remove('show');
        });

        document.getElementById('aiStyleOptions').addEventListener('click', function (e) {
            var chip = e.target.closest('.ai-style-chip');
            if (!chip) return;
            document.querySelectorAll('.ai-style-chip').forEach(function (c) { c.classList.remove('active'); });
            chip.classList.add('active');
            aiStyle = chip.dataset.style;
        });

        document.getElementById('aiColorOptions').addEventListener('click', function (e) {
            var chip = e.target.closest('.ai-color-chip');
            if (!chip) return;
            document.querySelectorAll('.ai-color-chip').forEach(function (c) { c.classList.remove('active'); });
            chip.classList.add('active');
            aiColor = chip.dataset.color;
        });

        document.getElementById('btnAIGenStart').addEventListener('click', function () {
            var text = document.getElementById('aiInputText').value.trim();
            if (!text) {
                alert('请描述你想要的海报内容');
                return;
            }
            var s = getSettings();
            if (s.apiKey) {
                aiGenerateWithLLM(text, aiStyle, aiColor);
            } else {
                var tpl = aiGenerateTemplate(text, aiStyle, aiColor);
                aiModal.classList.remove('show');
                openEditor(tpl);
            }
        });

        document.getElementById('qaHotSync').addEventListener('click', function () {
            hotModal.classList.add('show');
        });
        document.getElementById('btnCloseHotSync').addEventListener('click', function () {
            hotModal.classList.remove('show');
        });

        document.getElementById('btnHotSearch').addEventListener('click', function () {
            var keyword = document.getElementById('hotSearchInput').value.trim();
            if (!keyword) { alert('请输入搜索关键词'); return; }
            searchHotPosters(keyword);
        });

        document.getElementById('hotSearchInput').addEventListener('keydown', function (e) {
            if (e.key === 'Enter') {
                var keyword = this.value.trim();
                if (keyword) searchHotPosters(keyword);
            }
        });

        document.getElementById('hotTabs').addEventListener('click', function (e) {
            var tab = e.target.closest('.hot-tab');
            if (!tab) return;
            document.querySelectorAll('.hot-tab').forEach(function (t) { t.classList.remove('active'); });
            tab.classList.add('active');
            var source = tab.dataset.source;
            if (source === 'trending') {
                searchHotPosters('2024 2025 热门海报设计趋势 营销海报模板推荐');
            } else {
                searchHotPosters('最新海报设计 新品上市 创意海报');
            }
        });

        document.getElementById('hotGrid').addEventListener('click', function (e) {
            var aiCard = e.target.closest('.hot-ai-card');
            if (aiCard && this._aiDesigns) {
                var idx = parseInt(aiCard.dataset.idx);
                var design = this._aiDesigns[idx];
                if (design) {
                    var scheme = aiStyleColorMap[design.style] || aiStyleColorMap.business;
                    var tpl = buildTemplateFromAI(design, scheme);
                    hotModal.classList.remove('show');
                    openEditor(tpl);
                }
                return;
            }
            var card = e.target.closest('.hot-card');
            if (!card) return;
            var tpl = TemplateData.templates.find(function (t) { return t.id === card.dataset.id; });
            if (tpl) {
                hotModal.classList.remove('show');
                openEditor(tpl);
            }
        });

        document.getElementById('qaBlankCreate').addEventListener('click', function () {
            openEditor(null);
        });

        var tutorialModal = document.getElementById('tutorialModal');

        function showTutorial() {
            tutorialModal.classList.add('show');
        }

        document.getElementById('qaTutorial').addEventListener('click', showTutorial);
        document.getElementById('btnCloseTutorial').addEventListener('click', function () {
            tutorialModal.classList.remove('show');
        });
        document.getElementById('btnEditorHelp').addEventListener('click', showTutorial);

        var firstVisit = localStorage.getItem('hbVisited');
        if (!firstVisit) {
            localStorage.setItem('hbVisited', '1');
            setTimeout(showTutorial, 500);
        }
    }

    function init() {
        renderHomeCategories();
        renderHomeTemplates();
        initBannerSlider();
        initAIFeatures();
        bindGlobalEvents();
    }

    function renderHomeCategories() {
        var scroll = document.getElementById('categoryScroll');
        var html = '<div class="category-wrap">';
        TemplateData.categories.forEach(function (cat) {
            html += '<div class="category-chip' + (cat.id === currentCategory ? ' active' : '') + '" data-id="' + cat.id + '">' + cat.icon + ' ' + cat.name + '</div>';
        });
        html += '</div>';
        scroll.innerHTML = html;
    }

    function renderHomeTemplates() {
        var grid = document.getElementById('templateGrid');
        var title = document.getElementById('sectionTitle');
        var filtered = TemplateData.templates.filter(function (tpl) {
            if (currentCategory === 'all') return true;
            return tpl.category.indexOf(currentCategory) >= 0;
        });
        var catObj = TemplateData.categories.find(function (c) { return c.id === currentCategory; });
        title.textContent = catObj ? catObj.name + '模板' : '全部模板';

        if (filtered.length === 0) {
            grid.innerHTML = '<div class="empty-state">暂无该分类模板</div>';
            return;
        }

        var html = '';
        filtered.forEach(function (tpl) {
            html += '<div class="tpl-card" data-id="' + tpl.id + '">';
            html += '<div class="tpl-thumb"><div class="tpl-thumb-inner" style="position:relative;overflow:hidden;background:' + getThumbBg(tpl) + ';">';
            html += renderThumbElements(tpl);
            html += '</div></div>';
            html += '<div class="tpl-info">';
            html += '<div class="tpl-name">' + tpl.name + '</div>';
            html += '<div class="tpl-tags">';
            tpl.tags.slice(0, 2).forEach(function (t) {
                html += '<span class="tpl-tag">' + t + '</span>';
            });
            html += '</div></div></div>';
        });
        grid.innerHTML = html;
    }

    function getThumbBg(tpl) {
        if (tpl.bg) return tpl.bg;
        if (tpl.thumbnail) return tpl.thumbnail;
        return '#ffffff';
    }

    function renderThumbElements(tpl, customScale) {
        var scale = customScale || 0.48;
        var cw = tpl.canvasW || 375;
        var ch = tpl.canvasH || 667;
        var html = '';
        (tpl.elements || []).forEach(function (el) {
            if (el.type === 'text') {
                var fs = Math.max(5, Math.round((el.fontSize || 16) * scale));
                var c = el.color || '#333';
                var fw = el.bold ? 'bold' : 'normal';
                var fs2 = el.italic ? 'italic' : 'normal';
                var ta = el.align || 'left';
                var ls = el.letterSpacing ? 'letter-spacing:' + Math.round(el.letterSpacing * scale) + 'px;' : '';
                var tsh = el.textShadow ? 'text-shadow:' + el.textShadow + ';' : '';
                var td = el.textDecoration ? 'text-decoration:' + el.textDecoration + ';' : '';
                var lh = el.lineHeight || 1.4;
                var w = el.width ? Math.round(el.width * scale) : 'auto';
                var h = el.height ? Math.round(el.height * scale) : 'auto';
                var op = el.opacity !== undefined ? el.opacity : 1;
                html += '<div class="mini-el" style="left:' + Math.round(el.x * scale) + 'px;top:' + Math.round(el.y * scale) + 'px;width:' + w + (typeof w === 'number' ? 'px' : '') + ';height:' + h + (typeof h === 'number' ? 'px' : '') + ';font-size:' + fs + 'px;color:' + c + ';font-weight:' + fw + ';font-style:' + fs2 + ';text-align:' + ta + ';line-height:' + lh + ';' + ls + tsh + td + 'opacity:' + op + ';white-space:pre-wrap;word-break:break-word;overflow:hidden;">' + escapeHtml(el.text) + '</div>';
            } else if (el.type === 'shape') {
                var w = Math.round((el.width || 50) * scale);
                var h = Math.round((el.height || 50) * scale);
                var bg = el.color || 'transparent';
                var br = '';
                if (el.shape === 'circle') br = 'border-radius:50%;';
                else if (el.radius) br = 'border-radius:' + Math.round(el.radius * scale) + 'px;';
                var bdr = '';
                if (el.borderColor) bdr = 'border:' + (el.borderWidth || 1) + 'px solid ' + el.borderColor + ';';
                var op = el.opacity !== undefined ? el.opacity : 1;
                html += '<div class="mini-el" style="left:' + Math.round(el.x * scale) + 'px;top:' + Math.round(el.y * scale) + 'px;width:' + w + 'px;height:' + h + 'px;background:' + bg + ';' + br + bdr + 'opacity:' + op + ';"></div>';
            } else if (el.type === 'sticker') {
                var w = Math.round((el.width || 50) * scale);
                var h = Math.round((el.height || 50) * scale);
                var fs = Math.round((el.fontSize || 48) * scale);
                html += '<div class="mini-el" style="left:' + Math.round(el.x * scale) + 'px;top:' + Math.round(el.y * scale) + 'px;width:' + w + 'px;height:' + h + 'px;font-size:' + fs + 'px;display:flex;align-items:center;justify-content:center;line-height:1;">' + el.sticker + '</div>';
            } else if (el.type === 'image') {
                var w = Math.round((el.width || 50) * scale);
                var h = Math.round((el.height || 50) * scale);
                html += '<div class="mini-el" style="left:' + Math.round(el.x * scale) + 'px;top:' + Math.round(el.y * scale) + 'px;width:' + w + 'px;height:' + h + 'px;background:#f0f0f0;border-radius:4px;"></div>';
            }
        });
        return html;
    }

    function escapeHtml(str) {
        if (!str) return '';
        return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    }

    function initBannerSlider() {
        var slider = document.getElementById('bannerSlider');
        var dotsContainer = document.getElementById('bannerDots');
        var items = slider.querySelectorAll('.banner-item');
        var current = 0;
        var html = '';
        items.forEach(function (_, i) {
            html += '<div class="banner-dot' + (i === 0 ? ' active' : '') + '"></div>';
        });
        dotsContainer.innerHTML = html;
        var dots = dotsContainer.querySelectorAll('.banner-dot');

        setInterval(function () {
            current = (current + 1) % items.length;
            slider.style.transform = 'translateX(-' + (current * 100) + '%)';
            dots.forEach(function (d, i) { d.classList.toggle('active', i === current); });
        }, 3000);
    }

    function bindGlobalEvents() {
        document.getElementById('categoryScroll').addEventListener('click', function (e) {
            var chip = e.target.closest('.category-chip');
            if (!chip) return;
            currentCategory = chip.dataset.id;
            document.querySelectorAll('.category-chip').forEach(function (c) { c.classList.remove('active'); });
            chip.classList.add('active');
            renderHomeTemplates();
        });

        document.getElementById('templateGrid').addEventListener('click', function (e) {
            var card = e.target.closest('.tpl-card');
            if (!card) return;
            var tpl = TemplateData.templates.find(function (t) { return t.id === card.dataset.id; });
            if (tpl) openEditor(tpl);
        });

        document.getElementById('searchInput').addEventListener('input', function () {
            var q = this.value.trim().toLowerCase();
            var grid = document.getElementById('templateGrid');
            var filtered = TemplateData.templates.filter(function (tpl) {
                if (!q) return currentCategory === 'all' || tpl.category.indexOf(currentCategory) >= 0;
                return tpl.name.toLowerCase().indexOf(q) >= 0 || tpl.tags.join(',').toLowerCase().indexOf(q) >= 0;
            });
            var html = '';
            filtered.forEach(function (tpl) {
                html += '<div class="tpl-card" data-id="' + tpl.id + '">';
                html += '<div class="tpl-thumb"><div class="tpl-thumb-inner" style="position:relative;overflow:hidden;background:' + getThumbBg(tpl) + ';">';
                html += renderThumbElements(tpl);
                html += '</div></div>';
                html += '<div class="tpl-info">';
                html += '<div class="tpl-name">' + tpl.name + '</div>';
                html += '<div class="tpl-tags">';
                tpl.tags.slice(0, 2).forEach(function (t) { html += '<span class="tpl-tag">' + t + '</span>'; });
                html += '</div></div></div>';
            });
            grid.innerHTML = html || '<div class="empty-state">未找到相关模板</div>';
        });

        document.getElementById('btnBlankCanvas').addEventListener('click', function () {
            openEditor(null);
        });

        document.getElementById('btnBackHome').addEventListener('click', function () {
            pageEditor.style.display = 'none';
            pageHome.style.display = '';
            closePanel();
            closePropertyPanel();
        });

        canvas.addEventListener('pointerdown', onCanvasDown);
        document.addEventListener('pointermove', onPointerMove);
        document.addEventListener('pointerup', onPointerUp);

        document.getElementById('toolbarTabs').addEventListener('click', function (e) {
            var tab = e.target.closest('.toolbar-tab');
            if (!tab) return;
            var panelType = tab.dataset.panel;
            document.querySelectorAll('.toolbar-tab').forEach(function (t) { t.classList.remove('active'); });
            tab.classList.add('active');
            togglePanel(panelType);
        });

        document.getElementById('panelHandle').addEventListener('click', closePanel);

        document.getElementById('btnUndo').addEventListener('click', undo);
        document.getElementById('btnRedo').addEventListener('click', redo);

        document.getElementById('btnExport').addEventListener('click', openExport);
        document.getElementById('btnCloseExport').addEventListener('click', function () { exportModal.classList.remove('show'); });
        document.getElementById('btnSaveImg').addEventListener('click', doSaveImage);
        document.getElementById('btnDownloadImg').addEventListener('click', doDownloadImage);

        document.getElementById('btnCloseProperty').addEventListener('click', closePropertyPanel);

        imageUpload.addEventListener('change', handleImageUpload);
        bgImageUpload.addEventListener('change', handleBgImageUpload);

        document.getElementById('formatOptions').addEventListener('click', function (e) {
            var btn = e.target.closest('.format-btn');
            if (!btn) return;
            document.querySelectorAll('.format-btn').forEach(function (b) { b.classList.remove('active'); });
            btn.classList.add('active');
            exportW = parseInt(btn.dataset.w);
            exportH = parseInt(btn.dataset.h);
        });
    }

    function openEditor(tpl) {
        pageHome.style.display = 'none';
        pageEditor.style.display = 'flex';

        clearCanvas();

        if (tpl) {
            canvasW = tpl.canvasW || 375;
            canvasH = tpl.canvasH || 667;
            canvas.style.width = canvasW + 'px';
            canvas.style.height = canvasH + 'px';
            canvas.style.backgroundColor = '';
            canvas.style.backgroundImage = '';
            if (tpl.bg) {
                if (tpl.bg.indexOf('gradient') >= 0) {
                    canvas.style.backgroundImage = tpl.bg;
                } else {
                    canvas.style.backgroundColor = tpl.bg;
                }
            }
            tpl.elements.forEach(function (elData) {
                var el = JSON.parse(JSON.stringify(elData));
                el.id = ++elIdCounter;
                el.zIndex = elements.length + 1;
                if (el.rotation === undefined) el.rotation = 0;
                if (el.opacity === undefined) el.opacity = 1;
                elements.push(el);
                renderElement(el);
            });
        } else {
            canvasW = 375;
            canvasH = 667;
            canvas.style.width = '375px';
            canvas.style.height = '667px';
            canvas.style.backgroundColor = '#ffffff';
            canvas.style.backgroundImage = '';
        }

        fitCanvas();
        saveHistory();
        deselectAll();
    }

    function fitCanvas() {
        var area = document.getElementById('editorCanvasArea');
        if (!area) return;
        var aW = area.clientWidth;
        var aH = area.clientHeight;
        var scale = Math.min(aW / canvasW, aH / canvasH) * 0.92;
        canvas.style.transform = 'scale(' + scale + ')';
    }

    function clearCanvas() {
        canvas.querySelectorAll('.poster-element').forEach(function (d) { d.remove(); });
        elements = [];
        elIdCounter = 0;
        selectedEl = null;
    }

    function renderElement(el) {
        var dom = document.createElement('div');
        dom.className = 'poster-element';
        dom.dataset.id = el.id;

        if (el.type === 'text') {
            var textDiv = document.createElement('div');
            textDiv.className = 'text-content';
            textDiv.textContent = el.text || '';
            dom.appendChild(textDiv);
        } else if (el.type === 'image') {
            var img = document.createElement('img');
            img.src = el.src;
            img.draggable = false;
            dom.appendChild(img);
        } else if (el.type === 'sticker') {
            var span = document.createElement('span');
            span.style.cssText = 'font-size:' + (el.fontSize || 48) + 'px;display:block;text-align:center;line-height:1;pointer-events:none;';
            span.textContent = el.sticker;
            dom.appendChild(span);
        } else if (el.type === 'shape') {
            var shapeDiv = document.createElement('div');
            shapeDiv.style.cssText = 'width:100%;height:100%;';
            if (el.shape === 'rect') {
                shapeDiv.style.backgroundColor = el.color || 'transparent';
                if (el.radius) shapeDiv.style.borderRadius = el.radius + 'px';
                if (el.borderColor) {
                    shapeDiv.style.border = (el.borderWidth || 1) + 'px solid ' + el.borderColor;
                }
            } else if (el.shape === 'circle') {
                shapeDiv.style.backgroundColor = el.color || 'transparent';
                shapeDiv.style.borderRadius = '50%';
                if (el.borderColor) {
                    shapeDiv.style.border = (el.borderWidth || 1) + 'px solid ' + el.borderColor;
                }
            }
            dom.appendChild(shapeDiv);
        }

        var handlesHtml = '<div class="resize-handle rh-tl"></div><div class="resize-handle rh-tr"></div><div class="resize-handle rh-bl"></div><div class="resize-handle rh-br"></div>';
        dom.insertAdjacentHTML('beforeend', handlesHtml);
        canvas.appendChild(dom);
        updateElementDOM(el);
    }

    function updateElementDOM(el) {
        var dom = canvas.querySelector('.poster-element[data-id="' + el.id + '"]');
        if (!dom) return;

        dom.style.left = el.x + 'px';
        dom.style.top = el.y + 'px';
        dom.style.zIndex = el.zIndex;
        dom.style.opacity = el.opacity !== undefined ? el.opacity : 1;

        if (el.rotation) {
            dom.style.transform = 'rotate(' + el.rotation + 'deg)';
        } else {
            dom.style.transform = '';
        }

        if (el.type === 'text') {
            var textDiv = dom.querySelector('.text-content');
            if (textDiv) {
                textDiv.textContent = el.text || '';
                textDiv.style.fontSize = (el.fontSize || 24) + 'px';
                textDiv.style.color = el.color || '#333333';
                textDiv.style.fontWeight = el.bold ? 'bold' : 'normal';
                textDiv.style.fontStyle = el.italic ? 'italic' : 'normal';
                textDiv.style.textAlign = el.align || 'left';
                textDiv.style.lineHeight = el.lineHeight || 1.4;
                if (el.letterSpacing) textDiv.style.letterSpacing = el.letterSpacing + 'px';
                if (el.textShadow) textDiv.style.textShadow = el.textShadow;
                if (el.textDecoration) textDiv.style.textDecoration = el.textDecoration;
            }
            if (el.width) {
                dom.style.width = el.width + 'px';
            } else {
                dom.style.width = 'auto';
            }
            if (el.height) {
                dom.style.height = el.height + 'px';
            } else {
                dom.style.height = 'auto';
            }
        } else if (el.type === 'image') {
            if (el.width) dom.style.width = el.width + 'px';
            if (el.height) dom.style.height = el.height + 'px';
        } else if (el.type === 'sticker') {
            if (el.width) dom.style.width = el.width + 'px';
            if (el.height) dom.style.height = el.height + 'px';
            var span = dom.querySelector('span');
            if (span) span.style.fontSize = (el.fontSize || 48) + 'px';
        } else if (el.type === 'shape') {
            if (el.width) dom.style.width = el.width + 'px';
            if (el.height) dom.style.height = el.height + 'px';
        }
    }

    function getCanvasCoords(e) {
        var rect = canvas.getBoundingClientRect();
        var sx = canvasW / rect.width;
        var sy = canvasH / rect.height;
        return { x: (e.clientX - rect.left) * sx, y: (e.clientY - rect.top) * sy };
    }

    function onCanvasDown(e) {
        var resizeHandle = e.target.closest('.resize-handle');
        var elDom = e.target.closest('.poster-element');

        if (resizeHandle && elDom) {
            e.preventDefault();
            isResizing = true;
            var id = parseInt(elDom.dataset.id);
            var el = findEl(id);
            var handle = resizeHandle.classList.contains('rh-br') ? 'br' :
                         resizeHandle.classList.contains('rh-bl') ? 'bl' :
                         resizeHandle.classList.contains('rh-tr') ? 'tr' : 'tl';
            dragData = { element: el, handle: handle, startX: e.clientX, startY: e.clientY, startW: el.width || 50, startH: el.height || 50, startLeft: el.x, startTop: el.y };
            return;
        }

        if (elDom) {
            e.preventDefault();
            selectElement(parseInt(elDom.dataset.id));
            isDragging = true;
            var id = parseInt(elDom.dataset.id);
            var el = findEl(id);
            var coords = getCanvasCoords(e);
            dragData = { element: el, offsetX: coords.x - el.x, offsetY: coords.y - el.y };
            return;
        }

        deselectAll();
    }

    function onPointerMove(e) {
        if (isDragging && dragData.element) {
            e.preventDefault();
            var coords = getCanvasCoords(e);
            var el = dragData.element;
            var w = el.width || 50;
            var h = el.height || 30;
            el.x = Math.max(-w / 2, Math.min(canvasW - w / 2, coords.x - dragData.offsetX));
            el.y = Math.max(-h / 2, Math.min(canvasH - h / 2, coords.y - dragData.offsetY));
            updateElementDOM(el);
        }
        if (isResizing && dragData.element) {
            e.preventDefault();
            var rect = canvas.getBoundingClientRect();
            var ratio = rect.width / canvasW;
            var dx = (e.clientX - dragData.startX) / ratio;
            var dy = (e.clientY - dragData.startY) / ratio;
            var el = dragData.element;
            var h = dragData.handle;
            if (h === 'br') {
                el.width = Math.max(20, dragData.startW + dx);
                el.height = Math.max(20, dragData.startH + dy);
            } else if (h === 'bl') {
                var nw = Math.max(20, dragData.startW - dx);
                el.x = dragData.startLeft + (dragData.startW - nw);
                el.width = nw;
                el.height = Math.max(20, dragData.startH + dy);
            } else if (h === 'tr') {
                el.width = Math.max(20, dragData.startW + dx);
                var nh = Math.max(20, dragData.startH - dy);
                el.y = dragData.startTop + (dragData.startH - nh);
                el.height = nh;
            } else if (h === 'tl') {
                var nw = Math.max(20, dragData.startW - dx);
                var nh = Math.max(20, dragData.startH - dy);
                el.x = dragData.startLeft + (dragData.startW - nw);
                el.y = dragData.startTop + (dragData.startH - nh);
                el.width = nw;
                el.height = nh;
            }
            updateElementDOM(el);
        }
    }

    function onPointerUp() {
        if (isDragging || isResizing) saveHistory();
        isDragging = false;
        isResizing = false;
        dragData = {};
    }

    function findEl(id) {
        for (var i = 0; i < elements.length; i++) {
            if (elements[i].id === id) return elements[i];
        }
        return null;
    }

    function selectElement(id) {
        deselectAll();
        var el = findEl(id);
        if (!el) return;
        selectedEl = el;
        var dom = canvas.querySelector('.poster-element[data-id="' + id + '"]');
        if (dom) dom.classList.add('selected');
        showElementActions(el);
    }

    function deselectAll() {
        selectedEl = null;
        canvas.querySelectorAll('.poster-element.selected').forEach(function (d) { d.classList.remove('selected'); });
        elementActions.classList.remove('show');
        closePropertyPanel();
    }

    function showElementActions(el) {
        var html = '';
        if (el.type === 'text') {
            html += '<button class="action-btn" data-action="edit" title="编辑">✏️</button>';
        }
        html += '<button class="action-btn" data-action="duplicate" title="复制">📋</button>';
        html += '<button class="action-btn" data-action="up" title="上移">⬆️</button>';
        html += '<button class="action-btn" data-action="down" title="下移">⬇️</button>';
        html += '<button class="action-btn" data-action="property" title="属性">⚙️</button>';
        html += '<button class="action-btn danger" data-action="delete" title="删除">🗑️</button>';
        actionBar.innerHTML = html;
        elementActions.classList.add('show');

        actionBar.onclick = function (e) {
            var btn = e.target.closest('.action-btn');
            if (!btn) return;
            var action = btn.dataset.action;
            if (action === 'edit') openTextProperty(el);
            else if (action === 'duplicate') duplicateEl();
            else if (action === 'up') bringUp();
            else if (action === 'down') sendDown();
            else if (action === 'property') openPropertyForEl(el);
            else if (action === 'delete') deleteEl();
        };
    }

    function duplicateEl() {
        if (!selectedEl) return;
        var copy = JSON.parse(JSON.stringify(selectedEl));
        copy.x += 15;
        copy.y += 15;
        copy.id = ++elIdCounter;
        copy.zIndex = elements.length + 1;
        elements.push(copy);
        renderElement(copy);
        selectElement(copy.id);
        saveHistory();
    }

    function bringUp() {
        if (!selectedEl) return;
        var maxZ = 0;
        elements.forEach(function (e) { if (e.zIndex > maxZ) maxZ = e.zIndex; });
        selectedEl.zIndex = maxZ + 1;
        updateElementDOM(selectedEl);
        saveHistory();
    }

    function sendDown() {
        if (!selectedEl) return;
        selectedEl.zIndex = 0;
        elements.forEach(function (e) { if (e.id !== selectedEl.id) { e.zIndex++; updateElementDOM(e); } });
        updateElementDOM(selectedEl);
        saveHistory();
    }

    function deleteEl() {
        if (!selectedEl) return;
        var dom = canvas.querySelector('.poster-element[data-id="' + selectedEl.id + '"]');
        if (dom) dom.remove();
        elements = elements.filter(function (e) { return e.id !== selectedEl.id; });
        deselectAll();
        saveHistory();
    }

    function openPropertyForEl(el) {
        propertyTitle.textContent = el.type === 'text' ? '文字属性' : el.type === 'image' ? '图片属性' : el.type === 'sticker' ? '贴纸属性' : '形状属性';

        if (el.type === 'text') {
            openTextProperty(el);
            return;
        }

        var html = '';
        html += '<div class="prop-row"><span class="prop-label">透明度</span><input type="range" min="0" max="100" value="' + Math.round((el.opacity || 1) * 100) + '" data-prop="opacity"><span class="prop-value">' + Math.round((el.opacity || 1) * 100) + '%</span></div>';

        if (el.type === 'shape') {
            html += '<div class="prop-row"><span class="prop-label">颜色</span><input type="color" value="' + rgbaToHex(el.color || '#4F46E5') + '" data-prop="shapeColor"></div>';
        }

        if (el.type === 'sticker') {
            html += '<div class="prop-row"><span class="prop-label">大小</span><input type="range" min="20" max="100" value="' + (el.fontSize || 48) + '" data-prop="stickerSize"><span class="prop-value">' + (el.fontSize || 48) + 'px</span></div>';
        }

        propertyBody.innerHTML = html;
        propertyPanel.classList.add('show');
        bindPropertyEvents(el);
    }

    function openTextProperty(el) {
        propertyTitle.textContent = '文字属性';
        var html = '';
        html += '<div class="prop-row"><span class="prop-label">内容</span><textarea class="prop-textarea" data-prop="text">' + (el.text || '') + '</textarea></div>';
        html += '<div class="prop-row"><span class="prop-label">字号</span><input type="range" min="10" max="80" value="' + (el.fontSize || 24) + '" data-prop="fontSize"><span class="prop-value">' + (el.fontSize || 24) + 'px</span></div>';
        html += '<div class="prop-row"><span class="prop-label">颜色</span><input type="color" value="' + (el.color || '#333333') + '" data-prop="color"></div>';
        html += '<div class="prop-row"><span class="prop-label">粗细</span><div class="prop-btn-row"><button class="prop-btn' + (el.bold ? ' active' : '') + '" data-toggle="bold">B</button><button class="prop-btn' + (el.italic ? ' active' : '') + '" data-toggle="italic"><em>I</em></button></div></div>';
        html += '<div class="prop-row"><span class="prop-label">对齐</span><div class="prop-align-btns"><button class="prop-align-btn' + ((el.align || 'left') === 'left' ? ' active' : '') + '" data-align="left">左</button><button class="prop-align-btn' + (el.align === 'center' ? ' active' : '') + '" data-align="center">中</button><button class="prop-align-btn' + (el.align === 'right' ? ' active' : '') + '" data-align="right">右</button></div></div>';
        html += '<div class="prop-row"><span class="prop-label">行高</span><input type="range" min="10" max="30" value="' + Math.round((el.lineHeight || 1.4) * 10) + '" data-prop="lineHeight"><span class="prop-value">' + (el.lineHeight || 1.4) + '</span></div>';
        html += '<div class="prop-row"><span class="prop-label">字距</span><input type="range" min="0" max="20" value="' + (el.letterSpacing || 0) + '" data-prop="letterSpacing"><span class="prop-value">' + (el.letterSpacing || 0) + 'px</span></div>';
        html += '<div class="prop-row"><span class="prop-label">透明度</span><input type="range" min="0" max="100" value="' + Math.round((el.opacity || 1) * 100) + '" data-prop="opacity"><span class="prop-value">' + Math.round((el.opacity || 1) * 100) + '%</span></div>';

        propertyBody.innerHTML = html;
        propertyPanel.classList.add('show');
        bindPropertyEvents(el);
    }

    function bindPropertyEvents(el) {
        var body = propertyBody;
        var newBody = body.cloneNode(false);
        while (body.firstChild) newBody.appendChild(body.firstChild);
        body.parentNode.replaceChild(newBody, body);
        propertyBody = newBody;
        body = newBody;

        body.addEventListener('input', function (e) {
            var input = e.target;
            var prop = input.dataset.prop;
            if (!prop) return;

            var val = input.value;
            var valSpan = input.parentElement.querySelector('.prop-value');

            switch (prop) {
                case 'text':
                    el.text = val;
                    break;
                case 'fontSize':
                    el.fontSize = parseInt(val);
                    if (valSpan) valSpan.textContent = val + 'px';
                    break;
                case 'color':
                    el.color = val;
                    break;
                case 'lineHeight':
                    el.lineHeight = parseInt(val) / 10;
                    if (valSpan) valSpan.textContent = (parseInt(val) / 10).toFixed(1);
                    break;
                case 'letterSpacing':
                    el.letterSpacing = parseInt(val);
                    if (valSpan) valSpan.textContent = val + 'px';
                    break;
                case 'opacity':
                    el.opacity = parseInt(val) / 100;
                    if (valSpan) valSpan.textContent = val + '%';
                    break;
                case 'shapeColor':
                    el.color = val;
                    var shapeDiv = canvas.querySelector('.poster-element[data-id="' + el.id + '"] div');
                    if (shapeDiv) shapeDiv.style.backgroundColor = val;
                    break;
                case 'stickerSize':
                    el.fontSize = parseInt(val);
                    el.width = parseInt(val) + 10;
                    el.height = parseInt(val) + 10;
                    if (valSpan) valSpan.textContent = val + 'px';
                    break;
            }
            updateElementDOM(el);
        });

        body.addEventListener('click', function (e) {
            var toggle = e.target.closest('[data-toggle]');
            if (toggle) {
                var prop = toggle.dataset.toggle;
                el[prop] = !el[prop];
                toggle.classList.toggle('active');
                updateElementDOM(el);
                return;
            }
            var alignBtn = e.target.closest('[data-align]');
            if (alignBtn) {
                el.align = alignBtn.dataset.align;
                body.querySelectorAll('.prop-align-btn').forEach(function (b) { b.classList.remove('active'); });
                alignBtn.classList.add('active');
                updateElementDOM(el);
            }
        });
    }

    function closePropertyPanel() {
        propertyPanel.classList.remove('show');
        if (selectedEl) saveHistory();
    }

    function togglePanel(type) {
        if (panelOpen && currentPanelType === type) {
            closePanel();
            return;
        }
        currentPanelType = type;
        panelOpen = true;
        renderPanel(type);
        editorPanel.classList.add('show');
    }

    function closePanel() {
        panelOpen = false;
        currentPanelType = null;
        editorPanel.classList.remove('show');
    }

    function renderPanel(type) {
        var html = '';
        switch (type) {
            case 'template':
                html = renderPanelTemplates();
                break;
            case 'background':
                html = renderPanelBackground();
                break;
            case 'text':
                html = renderPanelText();
                break;
            case 'image':
                html = renderPanelImage();
                break;
            case 'sticker':
                html = renderPanelSticker();
                break;
            case 'shape':
                html = renderPanelShape();
                break;
        }
        panelContent.innerHTML = html;
        bindPanelEvents(type);
    }

    function renderPanelTemplates() {
        var html = '<div class="panel-section-title">替换模板（将清空当前内容）</div>';
        html += '<div class="panel-template-grid">';
        TemplateData.templates.forEach(function (tpl) {
            html += '<div class="panel-tpl-item" data-id="' + tpl.id + '" style="position:relative;overflow:hidden;background:' + getThumbBg(tpl) + ';">';
            html += renderThumbElements(tpl, 0.2);
            html += '<div class="panel-tpl-name">' + tpl.name + '</div></div>';
        });
        html += '</div>';
        return html;
    }

    function renderPanelBackground() {
        var html = '<div class="panel-section-title">纯色背景</div>';
        html += '<div class="panel-bg-grid">';
        bgColors.forEach(function (c) {
            html += '<div class="panel-bg-item" data-color="' + c + '" style="background:' + c + ';"></div>';
        });
        html += '</div>';
        html += '<div class="panel-section-title" style="margin-top:14px;">渐变背景</div>';
        html += '<div class="panel-bg-grid">';
        bgGradients.forEach(function (g) {
            html += '<div class="panel-bg-item" data-gradient="' + g.replace(/"/g, '&quot;') + '" style="background:' + g + ';"></div>';
        });
        html += '</div>';
        html += '<div class="panel-bg-upload" id="panelBgUpload">📷 上传背景图片</div>';
        return html;
    }

    function renderPanelText() {
        var html = '<div class="panel-section-title">点击添加文字</div>';
        html += '<div class="panel-text-list">';
        textPresets.forEach(function (p, i) {
            html += '<div class="panel-text-item" data-idx="' + i + '"><span style="font-size:' + Math.min(p.fontSize, 26) + 'px;font-weight:' + (p.bold ? 'bold' : 'normal') + ';color:' + p.color + ';">' + p.label + '</span></div>';
        });
        html += '</div>';
        return html;
    }

    function renderPanelImage() {
        return '<div class="panel-image-area"><div class="panel-upload-btn" id="panelImgUpload"><svg viewBox="0 0 24 24" width="40" height="40"><path fill="currentColor" d="M19.35 10.04C18.67 6.59 15.64 4 12 4 9.11 4 6.6 5.64 5.35 8.04 2.34 8.36 0 10.91 0 14c0 3.31 2.69 6 6 6h13c2.76 0 5-2.24 5-5 0-2.64-2.05-4.78-4.65-4.96zM14 13v4h-4v-4H7l5-5 5 5h-3z"/></svg><span>点击上传图片</span></div></div>';
    }

    function renderPanelSticker() {
        var html = '<div class="panel-section-title">选择贴纸</div>';
        html += '<div class="panel-sticker-grid">';
        stickers.forEach(function (s, i) {
            html += '<div class="panel-sticker-item" data-idx="' + i + '">' + s + '</div>';
        });
        html += '</div>';
        return html;
    }

    function renderPanelShape() {
        var html = '<div class="panel-section-title">添加形状</div>';
        html += '<div class="panel-shape-grid">';
        var shapes = [
            { label: '矩形', shape: 'rect', color: '#4F46E5', w: 28, h: 28 },
            { label: '圆形', shape: 'circle', color: '#EF4444', w: 28, h: 28 },
            { label: '圆角', shape: 'rect', color: '#10B981', radius: 6, w: 28, h: 28 },
            { label: '线条', shape: 'rect', color: '#333', w: 40, h: 3 },
            { label: '透明矩形', shape: 'rect', color: 'rgba(79,70,229,0.2)', w: 28, h: 28 },
            { label: '透明圆', shape: 'circle', color: 'rgba(239,68,68,0.2)', w: 28, h: 28 },
            { label: '白色', shape: 'rect', color: '#fff', w: 28, h: 28 },
            { label: '长条', shape: 'rect', color: '#F59E0B', w: 40, h: 10 }
        ];
        shapes.forEach(function (s, i) {
            html += '<div class="panel-shape-item" data-idx="' + i + '">';
            var br = s.shape === 'circle' ? 'border-radius:50%;' : (s.radius ? 'border-radius:' + s.radius + 'px;' : '');
            html += '<div style="width:' + s.w + 'px;height:' + s.h + 'px;background:' + s.color + ';' + br + '"></div>';
            html += '</div>';
        });
        html += '</div>';
        return html;
    }

    function bindPanelEvents(type) {
        switch (type) {
            case 'template':
                panelContent.querySelectorAll('.panel-tpl-item').forEach(function (item) {
                    item.addEventListener('click', function () {
                        var tpl = TemplateData.templates.find(function (t) { return t.id === this.dataset.id; }.bind(this));
                        if (tpl) {
                            openEditor(tpl);
                            closePanel();
                        }
                    });
                });
                break;
            case 'background':
                panelContent.querySelectorAll('.panel-bg-item[data-color]').forEach(function (item) {
                    item.addEventListener('click', function () {
                        canvas.style.backgroundImage = 'none';
                        canvas.style.backgroundColor = this.dataset.color;
                        saveHistory();
                    });
                });
                panelContent.querySelectorAll('.panel-bg-item[data-gradient]').forEach(function (item) {
                    item.addEventListener('click', function () {
                        canvas.style.backgroundImage = this.dataset.gradient;
                        canvas.style.backgroundColor = '';
                        saveHistory();
                    });
                });
                var bgBtn = document.getElementById('panelBgUpload');
                if (bgBtn) bgBtn.addEventListener('click', function () { bgImageUpload.click(); });
                break;
            case 'text':
                panelContent.querySelectorAll('.panel-text-item').forEach(function (item) {
                    item.addEventListener('click', function () {
                        var p = textPresets[parseInt(this.dataset.idx)];
                        addElement({
                            type: 'text',
                            text: p.label,
                            x: 30,
                            y: 100,
                            width: canvasW - 60,
                            fontSize: p.fontSize,
                            color: p.color,
                            bold: p.bold,
                            align: 'left',
                            lineHeight: 1.4
                        });
                        closePanel();
                    });
                });
                break;
            case 'image':
                var imgBtn = document.getElementById('panelImgUpload');
                if (imgBtn) imgBtn.addEventListener('click', function () { imageUpload.click(); });
                break;
            case 'sticker':
                panelContent.querySelectorAll('.panel-sticker-item').forEach(function (item) {
                    item.addEventListener('click', function () {
                        var s = stickers[parseInt(this.dataset.idx)];
                        addElement({
                            type: 'sticker',
                            sticker: s,
                            x: canvasW / 2 - 35,
                            y: canvasH / 2 - 35,
                            width: 70,
                            height: 70,
                            fontSize: 48
                        });
                        closePanel();
                    });
                });
                break;
            case 'shape':
                var shapeDefs = [
                    { shape: 'rect', color: '#4F46E5', width: 120, height: 80 },
                    { shape: 'circle', color: '#EF4444', width: 80, height: 80 },
                    { shape: 'rect', color: '#10B981', width: 120, height: 80, radius: 12 },
                    { shape: 'rect', color: '#333333', width: 200, height: 4 },
                    { shape: 'rect', color: 'rgba(79,70,229,0.2)', width: 120, height: 80 },
                    { shape: 'circle', color: 'rgba(239,68,68,0.2)', width: 100, height: 100 },
                    { shape: 'rect', color: '#ffffff', width: 120, height: 80 },
                    { shape: 'rect', color: '#F59E0B', width: 200, height: 30 }
                ];
                panelContent.querySelectorAll('.panel-shape-item').forEach(function (item) {
                    item.addEventListener('click', function () {
                        var s = shapeDefs[parseInt(this.dataset.idx)];
                        addElement({
                            type: 'shape',
                            shape: s.shape,
                            x: (canvasW - s.width) / 2,
                            y: (canvasH - s.height) / 2,
                            width: s.width,
                            height: s.height,
                            color: s.color,
                            radius: s.radius || 0
                        });
                        closePanel();
                    });
                });
                break;
        }
    }

    function addElement(el) {
        el.id = ++elIdCounter;
        el.zIndex = elements.length + 1;
        if (el.rotation === undefined) el.rotation = 0;
        if (el.opacity === undefined) el.opacity = 1;
        elements.push(el);
        renderElement(el);
        selectElement(el.id);
        saveHistory();
    }

    function handleImageUpload(e) {
        var file = e.target.files[0];
        if (!file) return;
        var reader = new FileReader();
        reader.onload = function (ev) {
            var img = new Image();
            img.onload = function () {
                var ratio = img.width / img.height;
                var w = Math.min(canvasW * 0.8, img.width);
                var h = w / ratio;
                if (h > canvasH * 0.8) { h = canvasH * 0.8; w = h * ratio; }
                addElement({ type: 'image', src: ev.target.result, x: (canvasW - w) / 2, y: (canvasH - h) / 2, width: w, height: h });
                closePanel();
            };
            img.src = ev.target.result;
        };
        reader.readAsDataURL(file);
        e.target.value = '';
    }

    function handleBgImageUpload(e) {
        var file = e.target.files[0];
        if (!file) return;
        var reader = new FileReader();
        reader.onload = function (ev) {
            canvas.style.backgroundImage = 'url(' + ev.target.result + ')';
            canvas.style.backgroundSize = 'cover';
            canvas.style.backgroundPosition = 'center';
            saveHistory();
        };
        reader.readAsDataURL(file);
        e.target.value = '';
    }

    function saveHistory() {
        var state = {
            elements: JSON.parse(JSON.stringify(elements)),
            bgColor: canvas.style.backgroundColor,
            bgImage: canvas.style.backgroundImage,
            counter: elIdCounter,
            cw: canvasW,
            ch: canvasH
        };
        historyStack.push(state);
        if (historyStack.length > maxHistory) historyStack.shift();
        redoStack = [];
    }

    function undo() {
        if (historyStack.length <= 1) return;
        redoStack.push(historyStack.pop());
        restoreState(historyStack[historyStack.length - 1]);
    }

    function redo() {
        if (redoStack.length === 0) return;
        var state = redoStack.pop();
        historyStack.push(state);
        restoreState(state);
    }

    function restoreState(state) {
        clearCanvas();
        canvasW = state.cw;
        canvasH = state.ch;
        canvas.style.width = canvasW + 'px';
        canvas.style.height = canvasH + 'px';
        canvas.style.backgroundColor = state.bgColor;
        canvas.style.backgroundImage = state.bgImage;
        elIdCounter = state.counter;
        state.elements.forEach(function (el) {
            elements.push(el);
            renderElement(el);
        });
        deselectAll();
        fitCanvas();
    }

    function openExport() {
        deselectAll();
        closePanel();
        exportModal.classList.add('show');
        loadingOverlay.classList.add('show');

        var scale = exportW / canvasW;
        setTimeout(function () {
            html2canvas(canvas, {
                scale: scale,
                useCORS: true,
                backgroundColor: null,
                width: canvasW,
                height: canvasH
            }).then(function (cvs) {
                loadingOverlay.classList.remove('show');
                var preview = document.getElementById('exportPreview');
                preview.innerHTML = '';
                var displayScale = Math.min(1, 280 / cvs.width);
                cvs.style.width = (cvs.width * displayScale) + 'px';
                cvs.style.height = (cvs.height * displayScale) + 'px';
                cvs.style.borderRadius = '8px';
                cvs.style.boxShadow = '0 4px 20px rgba(0,0,0,0.15)';
                preview.appendChild(cvs);
                document.getElementById('exportSizeInfo').textContent = '导出尺寸：' + cvs.width + ' × ' + cvs.height + ' px';
            }).catch(function () {
                loadingOverlay.classList.remove('show');
                document.getElementById('exportPreview').innerHTML = '<p style="color:#EF4444;">导出失败，请重试</p>';
            });
        }, 200);
    }

    function doSaveImage() {
        var cvs = document.querySelector('#exportPreview canvas');
        if (!cvs) return;
        if (navigator.share && navigator.canShare) {
            cvs.toBlob(function (blob) {
                var file = new File([blob], 'poster.png', { type: 'image/png' });
                if (navigator.canShare({ files: [file] })) {
                    navigator.share({ files: [file], title: '海报图片' }).catch(function () {});
                    return;
                }
                downloadCanvas(cvs);
            });
        } else {
            downloadCanvas(cvs);
        }
    }

    function doDownloadImage() {
        var cvs = document.querySelector('#exportPreview canvas');
        if (!cvs) return;
        downloadCanvas(cvs);
    }

    function downloadCanvas(cvs) {
        var link = document.createElement('a');
        link.download = 'poster_' + Date.now() + '.png';
        link.href = cvs.toDataURL('image/png');
        link.click();
    }

    function rgbaToHex(color) {
        if (!color) return '#000000';
        if (color.charAt(0) === '#') return color.length > 7 ? color.substring(0, 7) : color;
        if (color.indexOf('rgba') >= 0 || color.indexOf('rgb') >= 0) {
            var m = color.match(/[\d.]+/g);
            if (m && m.length >= 3) {
                var r = parseInt(m[0]).toString(16).padStart(2, '0');
                var g = parseInt(m[1]).toString(16).padStart(2, '0');
                var b = parseInt(m[2]).toString(16).padStart(2, '0');
                return '#' + r + g + b;
            }
        }
        return '#000000';
    }

    window.addEventListener('resize', function () {
        if (pageEditor.style.display !== 'none') fitCanvas();
    });

    init();
})();

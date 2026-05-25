/**
 * 海报设计大师 - AI生成公共模块
 * 行业检测、配色方案、模板生成、LLM调用等
 */
var HBAI = (function () {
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

    function detectIndustry(text) {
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

    function extractInfo(text) {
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

    function getScheme(style, colorChoice) {
        if (colorChoice && colorChoice !== 'auto' && aiColorOverrides[colorChoice]) {
            return aiColorOverrides[colorChoice];
        }
        return aiStyleColorMap[style] || aiStyleColorMap.business;
    }

    function generateTemplate(text, style, colorChoice) {
        var industry = detectIndustry(text);
        var info = extractInfo(text);
        var scheme = getScheme(style, colorChoice);
        var greetings = aiGreetings[industry] || aiGreetings.ecommerce;
        var mainTitle = info.title.length > 10 ? info.title.substring(0, 10) : info.title;
        var cw = HBConfig.CANVAS_WIDTH;
        var ch = HBConfig.CANVAS_HEIGHT;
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

    function buildTemplateFromAI(data, scheme) {
        var cw = HBConfig.CANVAS_WIDTH;
        var ch = HBConfig.CANVAS_HEIGHT;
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

    function _generateWithLLMCore(text, style, colorChoice, cacheKey, onDone, onError) {
        var scheme = getScheme(style, colorChoice);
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

        HBUtils.callDeepSeek([{ role: 'user', content: prompt }], function (content) {
            var jsonStr = content.replace(/```json\s*/g, '').replace(/```\s*/g, '').trim();
            try {
                var data = JSON.parse(jsonStr);
                var tpl = buildTemplateFromAI(data, scheme);
                if (cacheKey) HBCache.set(cacheKey, tpl, 'ai_generate');
                onDone(tpl);
            } catch (e) {
                var fallback = generateTemplate(text, style, colorChoice);
                onDone(fallback);
            }
        }, function (errMsg) {
            onError(errMsg, style, colorChoice);
        });
    }

    function generateWithLLM(text, style, colorChoice, onDone, onError) {
        var cacheKey = HBCache.makeGenKey(text, style, colorChoice);
        HBCache.init().then(function () {
            return HBCache.get(cacheKey);
        }).then(function (cached) {
            if (cached) {
                onDone(cached);
                return;
            }
            _generateWithLLMCore(text, style, colorChoice, cacheKey, onDone, onError);
        }).catch(function () {
            _generateWithLLMCore(text, style, colorChoice, null, onDone, onError);
        });
    }

    function _searchHotPostersCore(keyword, cacheKey, onResults, onError) {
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

        HBUtils.callDeepSeek([{ role: 'user', content: prompt }], function (content) {
            var jsonStr = content.replace(/```json\s*/g, '').replace(/```\s*/g, '').trim();
            try {
                var designs = JSON.parse(jsonStr);
                if (cacheKey) HBCache.set(cacheKey, designs, 'ai_search');
                onResults(designs);
            } catch (e) {
                onError('AI搜索结果解析失败，请重试');
            }
        }, function (errMsg) {
            onError(errMsg);
        }, 'search');
    }

    function searchHotPosters(keyword, onResults, onError) {
        var cacheKey = HBCache.makeSearchKey(keyword);
        HBCache.init().then(function () {
            return HBCache.get(cacheKey);
        }).then(function (cached) {
            if (cached) {
                onResults(cached);
                return;
            }
            _searchHotPostersCore(keyword, cacheKey, onResults, onError);
        }).catch(function () {
            _searchHotPostersCore(keyword, null, onResults, onError);
        });
    }

    return {
        styleColorMap: aiStyleColorMap,
        colorOverrides: aiColorOverrides,
        detectIndustry: detectIndustry,
        extractInfo: extractInfo,
        getScheme: getScheme,
        generateTemplate: generateTemplate,
        buildTemplateFromAI: buildTemplateFromAI,
        generateWithLLM: generateWithLLM,
        searchHotPosters: searchHotPosters
    };
})();

/**
 * 海报设计大师 - 公共工具函数
 * 设置管理、使用量统计、作品管理等
 */
var HBUtils = (function () {
    var K = HBConfig.STORAGE_KEYS;

    function getSettings() {
        try {
            var s = JSON.parse(localStorage.getItem(K.settings) || '{}');
            return {
                apiKey: s.apiKey || HBConfig.DEFAULT_API_KEY,
                baseUrl: s.baseUrl || HBConfig.DEFAULT_API_BASE,
                model: s.model || HBConfig.DEFAULT_MODEL
            };
        } catch (e) {
            return { apiKey: HBConfig.DEFAULT_API_KEY, baseUrl: HBConfig.DEFAULT_API_BASE, model: HBConfig.DEFAULT_MODEL };
        }
    }

    function saveSettings(s) {
        localStorage.setItem(K.settings, JSON.stringify(s));
    }

    function recordUsage(type, usage) {
        var history = [];
        try { history = JSON.parse(localStorage.getItem(K.usageHistory) || '[]'); } catch (e) { history = []; }
        var total = parseInt(localStorage.getItem(K.usageTotal) || '0') + 1;
        var totalTokens = parseInt(localStorage.getItem(K.usageTokens) || '0');
        var tokens = 0;
        if (usage) {
            tokens = (usage.prompt_tokens || 0) + (usage.completion_tokens || 0);
            totalTokens += tokens;
        }
        history.unshift({ type: type, time: new Date().toLocaleString(), tokens: tokens });
        if (history.length > 50) history = history.slice(0, 50);
        localStorage.setItem(K.usageHistory, JSON.stringify(history));
        localStorage.setItem(K.usageTotal, total.toString());
        localStorage.setItem(K.usageTokens, totalTokens.toString());
    }

    function updateUsageUI() {
        var total = parseInt(localStorage.getItem(K.usageTotal) || '0');
        var totalTokens = parseInt(localStorage.getItem(K.usageTokens) || '0');

        var totalEl = document.getElementById('usageTotal');
        var balanceEl = document.getElementById('usageBalance');
        var historyEl = document.getElementById('usageHistory');
        var countEl = document.getElementById('usageCount');
        var mineAIUsage = document.getElementById('mineAIUsage');
        var mineBalance = document.getElementById('mineBalance');

        if (countEl) countEl.textContent = total + ' 次';
        if (totalEl) totalEl.textContent = total + ' 次';
        if (balanceEl) balanceEl.textContent = totalTokens > 0 ? ('约' + totalTokens + ' tokens') : '--';
        if (mineAIUsage) mineAIUsage.textContent = total;
        if (mineBalance) mineBalance.textContent = totalTokens > 0 ? (totalTokens + ' tokens') : '--';

        if (historyEl) {
            var history = [];
            try { history = JSON.parse(localStorage.getItem(K.usageHistory) || '[]'); } catch (e) {}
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

    function getWorks() {
        try {
            return JSON.parse(localStorage.getItem(K.works) || '[]');
        } catch (e) {
            return [];
        }
    }

    function deleteWork(id) {
        var works = getWorks();
        works = works.filter(function (w) { return w.id !== id; });
        localStorage.setItem(K.works, JSON.stringify(works));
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

    return {
        getSettings: getSettings,
        saveSettings: saveSettings,
        recordUsage: recordUsage,
        updateUsageUI: updateUsageUI,
        getWorks: getWorks,
        deleteWork: deleteWork,
        callDeepSeek: callDeepSeek
    };
})();

var HBMine = (function () {
    'use strict';

    function updateMineUI() {
        HBUtils.updateUsageUI();
        var worksCountEl = document.getElementById('mineWorksCount');
        if (worksCountEl) worksCountEl.textContent = HBUtils.getWorks().length;
    }

    function initMenuItems() {
        document.getElementById('mineMenuWorks').addEventListener('click', function () {
            HBRouter.navigateTo('works');
        });

        document.getElementById('mineMenuAIStats').addEventListener('click', function () {
            HBUtils.updateUsageUI();
            var historyEl = document.getElementById('usageHistory');
            if (historyEl) {
                var history = [];
                try { history = JSON.parse(localStorage.getItem(HBConfig.STORAGE_KEYS.usageHistory) || '[]'); } catch (e) {}
                if (history.length === 0) {
                    alert('暂无AI使用记录');
                } else {
                    var msg = 'AI使用统计：\n\n';
                    var total = parseInt(localStorage.getItem(HBConfig.STORAGE_KEYS.usageTotal) || '0');
                    var tokens = parseInt(localStorage.getItem(HBConfig.STORAGE_KEYS.usageTokens) || '0');
                    msg += '累计使用：' + total + ' 次\n';
                    msg += '累计消耗：' + tokens + ' tokens\n\n';
                    msg += '最近记录：\n';
                    history.slice(0, 5).forEach(function (item) {
                        msg += item.time + ' ' + (item.type === 'generate' ? 'AI生成' : '热门搜索') + '\n';
                    });
                    alert(msg);
                }
            }
        });

        document.getElementById('mineMenuTutorial').addEventListener('click', function () {
            document.getElementById('tutorialModal').classList.add('show');
        });

        document.getElementById('mineMenuSettings').addEventListener('click', function () {
            var s = HBUtils.getSettings();
            document.getElementById('apiKeyInput').value = s.apiKey;
            document.getElementById('apiBaseUrl').value = s.baseUrl;
            document.querySelectorAll('.model-chip').forEach(function (c) {
                c.classList.toggle('active', c.dataset.model === s.model);
            });
            var status = document.getElementById('apiKeyStatus');
            status.textContent = s.apiKey ? '✅ API Key已配置' : '⚠️ 未配置API Key，AI功能将不可用';
            status.className = 'settings-status ' + (s.apiKey ? 'ok' : 'err');
            HBUtils.updateUsageUI();
            document.getElementById('settingsModal').classList.add('show');
        });

        document.getElementById('mineMenuSystem').addEventListener('click', function () {
            if (confirm('确定要清除所有缓存数据吗？这将删除所有已保存的作品和使用记录。')) {
                localStorage.removeItem(HBConfig.STORAGE_KEYS.works);
                localStorage.removeItem(HBConfig.STORAGE_KEYS.usageTotal);
                localStorage.removeItem(HBConfig.STORAGE_KEYS.usageTokens);
                localStorage.removeItem(HBConfig.STORAGE_KEYS.usageHistory);
                updateMineUI();
                alert('缓存已清除');
            }
        });

        document.getElementById('mineMenuAbout').addEventListener('click', function () {
            alert('海报设计大师 v1.0\n\n一款基于AI的智能海报设计工具');
        });
    }

    function init() {
        updateMineUI();
        initMenuItems();
    }

    function refresh() {
        updateMineUI();
    }

    return { init: init, refresh: refresh };
})();

(function () {
    'use strict';

    var aiStyle = 'business';
    var aiColor = 'auto';

    function updateMineUI() {
        HBUtils.updateUsageUI();
        var worksCountEl = document.getElementById('mineWorksCount');
        if (worksCountEl) worksCountEl.textContent = HBUtils.getWorks().length;
    }

    function initSettingsModal() {
        var settingsModal = document.getElementById('settingsModal');

        document.getElementById('btnSettings').addEventListener('click', function () {
            var s = HBUtils.getSettings();
            document.getElementById('apiKeyInput').value = s.apiKey;
            document.getElementById('apiBaseUrl').value = s.baseUrl;
            document.querySelectorAll('.model-chip').forEach(function (c) {
                c.classList.toggle('active', c.dataset.model === s.model);
            });
            var status = document.getElementById('apiKeyStatus');
            status.textContent = s.apiKey ? '✅ API Key已配置' : '⚠️ 未配置API Key，AI功能将不可用';
            status.className = 'settings-status ' + (s.apiKey ? 'ok' : 'err');
            updateMineUI();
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
            HBUtils.saveSettings({
                apiKey: key,
                baseUrl: url || 'https://api.deepseek.com',
                model: model ? model.dataset.model : 'deepseek-chat'
            });
            var status = document.getElementById('apiKeyStatus');
            status.textContent = '✅ 设置已保存';
            status.className = 'settings-status ok';
            setTimeout(function () { settingsModal.classList.remove('show'); }, 800);
        });
    }

    function initMenuItems() {
        document.getElementById('menuMyWorks').addEventListener('click', function () {
            window.location.href = 'works.html';
        });

        document.getElementById('menuUsage').addEventListener('click', function () {
            document.getElementById('usageModal').classList.add('show');
        });

        document.getElementById('menuClearCache').addEventListener('click', function () {
            if (confirm('确定要清除所有缓存数据吗？这将删除所有已保存的作品和使用记录。')) {
                localStorage.removeItem(HBConfig.STORAGE_KEYS.works);
                localStorage.removeItem(HBConfig.STORAGE_KEYS.usageTotal);
                localStorage.removeItem(HBConfig.STORAGE_KEYS.usageTokens);
                localStorage.removeItem(HBConfig.STORAGE_KEYS.usageHistory);
                updateMineUI();
                alert('缓存已清除');
            }
        });

        document.getElementById('menuAbout').addEventListener('click', function () {
            alert('海报设计大师 v1.0\n\n一款基于AI的智能海报设计工具');
        });

        document.getElementById('btnCloseUsage').addEventListener('click', function () {
            document.getElementById('usageModal').classList.remove('show');
        });
    }

    function initAIModal() {
        var aiModal = document.getElementById('aiGenerateModal');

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
            var s = HBUtils.getSettings();
            if (s.apiKey) {
                var loadingOverlay = document.getElementById('loadingOverlay');
                loadingOverlay.classList.add('show');
                loadingOverlay.querySelector('p').textContent = 'AI正在设计海报...';
                HBAI.generateWithLLM(text, aiStyle, aiColor, function (tpl) {
                    loadingOverlay.classList.remove('show');
                    aiModal.classList.remove('show');
                    HBCommon.openEditor(tpl);
                }, function (errMsg) {
                    loadingOverlay.classList.remove('show');
                    alert('AI生成失败: ' + errMsg + '\n\n将使用本地智能生成');
                    var fallback = HBAI.generateTemplate(text, aiStyle, aiColor);
                    aiModal.classList.remove('show');
                    HBCommon.openEditor(fallback);
                });
            } else {
                var tpl = HBAI.generateTemplate(text, aiStyle, aiColor);
                aiModal.classList.remove('show');
                HBCommon.openEditor(tpl);
            }
        });
    }

    function initHotModal() {
        var hotModal = document.getElementById('hotSyncModal');

        document.getElementById('btnCloseHotSync').addEventListener('click', function () {
            hotModal.classList.remove('show');
        });

        document.getElementById('btnHotSearch').addEventListener('click', function () {
            var keyword = document.getElementById('hotSearchInput').value.trim();
            if (!keyword) { alert('请输入搜索关键词'); return; }
            doHotSearch(keyword);
        });

        document.getElementById('hotSearchInput').addEventListener('keydown', function (e) {
            if (e.key === 'Enter') {
                var keyword = this.value.trim();
                if (keyword) doHotSearch(keyword);
            }
        });

        document.getElementById('hotTabs').addEventListener('click', function (e) {
            var tab = e.target.closest('.hot-tab');
            if (!tab) return;
            document.querySelectorAll('.hot-tab').forEach(function (t) { t.classList.remove('active'); });
            tab.classList.add('active');
            var source = tab.dataset.source;
            if (source === 'trending') {
                doHotSearch('热门海报设计趋势 营销海报模板推荐');
            } else {
                doHotSearch('最新海报设计 新品上市');
            }
        });

        document.getElementById('hotGrid').addEventListener('click', function (e) {
            var aiCard = e.target.closest('.hot-ai-card');
            if (aiCard && this._aiDesigns) {
                var idx = parseInt(aiCard.dataset.idx);
                var design = this._aiDesigns[idx];
                if (design) {
                    var scheme = HBAI.styleColorMap[design.style] || HBAI.styleColorMap.business;
                    var tpl = HBAI.buildTemplateFromAI(design, scheme);
                    hotModal.classList.remove('show');
                    HBCommon.openEditor(tpl);
                }
            }
        });
    }

    function doHotSearch(keyword) {
        var grid = document.getElementById('hotGrid');
        grid.innerHTML = '<div class="hot-loading"><div class="ai-generating"><div class="spinner"></div><p>AI正在搜索热门海报...</p></div></div>';

        HBAI.searchHotPosters(keyword, function (designs) {
            var html = '';
            designs.forEach(function (design, idx) {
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
        }, function (errMsg) {
            grid.innerHTML = '<div class="hot-loading">搜索失败: ' + errMsg + '</div>';
        });
    }

    function initTutorialModal() {
        document.getElementById('btnCloseTutorial').addEventListener('click', function () {
            document.getElementById('tutorialModal').classList.remove('show');
        });
    }

    function init() {
        updateMineUI();
        HBCommon.initBottomNav();
        initSettingsModal();
        initMenuItems();
        initAIModal();
        initHotModal();
        initTutorialModal();
    }

    document.addEventListener('DOMContentLoaded', init);
})();

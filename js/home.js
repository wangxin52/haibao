(function () {
    'use strict';

    var aiStyle = 'business';
    var aiColor = 'auto';

    var gridClickBound = false;

    function renderHomeTemplates(category) {
        var grid = document.getElementById('templateGrid');
        if (!grid) return;
        var filtered = TemplateData.templates.filter(function (t) {
            if (!category || category === 'all') return true;
            return t.category && t.category.indexOf(category) >= 0;
        });

        var display = filtered.slice(0, 8);

        var html = '';
        display.forEach(function (tpl) {
            html += '<div class="tpl-card" data-id="' + tpl.id + '">';
            html += '<div class="tpl-thumb" style="background:' + HBCommon.getThumbBg(tpl) + ';">';
            html += '<div class="tpl-thumb-inner" style="position:relative;overflow:hidden;width:100%;height:100%;">';
            html += HBCommon.renderThumbElements(tpl, 0.42);
            html += '</div></div>';
            html += '<div class="tpl-info">';
            html += '<div class="tpl-name">' + tpl.name + '</div>';
            html += '<div class="tpl-tags">';
            (tpl.tags || []).slice(0, 2).forEach(function (tag) {
                html += '<span class="tpl-tag">' + tag + '</span>';
            });
            html += '</div>';
            html += '</div></div>';
        });

        grid.innerHTML = html;

        if (!gridClickBound) {
            gridClickBound = true;
            grid.addEventListener('click', function (e) {
                var card = e.target.closest('.tpl-card');
                if (!card) return;
                var tpl = TemplateData.templates.find(function (t) { return t.id === card.dataset.id; });
                if (tpl) HBCommon.openEditor(tpl);
            });
        }
    }

    function initQuickActions() {
        var qaBlank = document.getElementById('qaBlankCreate');
        var qaAI = document.getElementById('qaAIGen');
        var qaHot = document.getElementById('qaHotSync');
        var qaTutorial = document.getElementById('qaTutorial');

        if (qaBlank) qaBlank.addEventListener('click', function () {
            HBCommon.openEditor(null);
        });

        if (qaAI) qaAI.addEventListener('click', function () {
            document.getElementById('aiGenerateModal').classList.add('show');
        });

        if (qaHot) qaHot.addEventListener('click', function () {
            document.getElementById('hotSyncModal').classList.add('show');
        });

        if (qaTutorial) qaTutorial.addEventListener('click', function () {
            document.getElementById('tutorialModal').classList.add('show');
        });
    }

    function initAIFeatures() {
        var aiModal = document.getElementById('aiGenerateModal');
        var hotModal = document.getElementById('hotSyncModal');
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
            HBUtils.updateUsageUI();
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
                    if (errMsg.indexOf('API Key') >= 0 || errMsg.indexOf('设置') >= 0) {
                        alert(errMsg + '\n\n点击确定打开设置');
                        document.getElementById('settingsModal').classList.add('show');
                    } else {
                        alert('AI生成失败: ' + errMsg + '\n\n将使用本地智能生成');
                        var fallback = HBAI.generateTemplate(text, aiStyle, aiColor);
                        aiModal.classList.remove('show');
                        HBCommon.openEditor(fallback);
                    }
                });
            } else {
                var tpl = HBAI.generateTemplate(text, aiStyle, aiColor);
                aiModal.classList.remove('show');
                HBCommon.openEditor(tpl);
            }
        });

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
                doHotSearch('2024 2025 热门海报设计趋势 营销海报模板推荐');
            } else {
                doHotSearch('最新海报设计 新品上市 创意海报');
            }
        });

        var hotGrid = document.getElementById('hotGrid');
        hotGrid.addEventListener('click', function (e) {
            var aiCard = e.target.closest('.hot-ai-card');
            if (aiCard && hotGrid._aiDesigns) {
                var idx = parseInt(aiCard.dataset.idx);
                var design = hotGrid._aiDesigns[idx];
                if (design) {
                    var scheme = HBAI.styleColorMap[design.style] || HBAI.styleColorMap.business;
                    var tpl = HBAI.buildTemplateFromAI(design, scheme);
                    hotModal.classList.remove('show');
                    HBCommon.openEditor(tpl);
                }
                return;
            }
            var card = e.target.closest('.hot-card');
            if (!card) return;
            var tpl = TemplateData.templates.find(function (t) { return t.id === card.dataset.id; });
            if (tpl) {
                hotModal.classList.remove('show');
                HBCommon.openEditor(tpl);
            }
        });

        var tutorialModal = document.getElementById('tutorialModal');
        document.getElementById('btnCloseTutorial').addEventListener('click', function () {
            tutorialModal.classList.remove('show');
        });

        var firstVisit = localStorage.getItem(HBConfig.STORAGE_KEYS.firstVisit);
        if (!firstVisit) {
            localStorage.setItem(HBConfig.STORAGE_KEYS.firstVisit, '1');
            setTimeout(function () { tutorialModal.classList.add('show'); }, 500);
        }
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
            if (errMsg.indexOf('API Key') >= 0 || errMsg.indexOf('设置') >= 0) {
                grid.innerHTML = '<div class="hot-loading">' + errMsg + '<br><br>请先在⚙️设置中配置API Key</div>';
            } else {
                grid.innerHTML = '<div class="hot-loading">搜索失败: ' + errMsg + '</div>';
            }
        });
    }

    function bindGlobalEvents() {
        var searchInput = document.getElementById('searchInput');
        if (searchInput) {
            searchInput.addEventListener('input', function () {
                var keyword = this.value.trim().toLowerCase();
                var grid = document.getElementById('templateGrid');
                if (!grid) return;
                var cards = grid.querySelectorAll('.tpl-card');
                cards.forEach(function (card) {
                    var name = card.querySelector('.tpl-name');
                    if (!keyword || (name && name.textContent.toLowerCase().indexOf(keyword) >= 0)) {
                        card.style.display = '';
                    } else {
                        card.style.display = 'none';
                    }
                });
            });
        }

        document.addEventListener('click', function (e) {
            if (e.target.classList.contains('modal')) {
                e.target.classList.remove('show');
            }
        });
    }

    function init() {
        renderHomeTemplates('all');
        initQuickActions();
        initAIFeatures();
        HBCommon.initBottomNav();
        bindGlobalEvents();
    }

    document.addEventListener('DOMContentLoaded', init);
})();

(function () {
    'use strict';

    var aiStyle = 'business';
    var aiColor = 'auto';

    function renderCategoryTabs() {
        var tabs = document.getElementById('cateTabs');
        var html = '<div class="cate-tab active" data-category="all">全部</div>';
        TemplateData.categories.forEach(function (cat) {
            html += '<div class="cate-tab" data-category="' + cat.id + '">' + cat.name + '</div>';
        });
        tabs.innerHTML = html;

        tabs.addEventListener('click', function (e) {
            var tab = e.target.closest('.cate-tab');
            if (!tab) return;
            document.querySelectorAll('.cate-tab').forEach(function (t) { t.classList.remove('active'); });
            tab.classList.add('active');
            renderCategoryTemplates(tab.dataset.category);
        });
    }

    function renderCategoryTemplates(category) {
        var grid = document.getElementById('cateTplGrid');
        var filtered = TemplateData.templates.filter(function (t) {
            if (!category || category === 'all') return true;
            return t.category && t.category.indexOf(category) >= 0;
        });

        var html = '';
        filtered.forEach(function (tpl) {
            html += '<div class="cate-tpl-card" data-id="' + tpl.id + '">';
            html += '<div class="cate-tpl-thumb"><div class="tpl-thumb-inner" style="position:relative;overflow:hidden;background:' + HBCommon.getThumbBg(tpl) + ';">';
            html += HBCommon.renderThumbElements(tpl, 0.42);
            html += '</div></div>';
            html += '<div class="cate-tpl-info">';
            html += '<div class="cate-tpl-name">' + tpl.name + '</div>';
            html += '<div class="cate-tpl-tags">';
            (tpl.tags || []).slice(0, 2).forEach(function (tag) {
                html += '<span>' + tag + '</span>';
            });
            html += '</div>';
            html += '</div></div>';
        });

        grid.innerHTML = html || '<div class="cate-empty">该分类暂无模板</div>';
    }

    function initSearch() {
        var input = document.getElementById('cateSearchInput');
        input.addEventListener('input', function () {
            var keyword = this.value.toLowerCase();
            var cards = document.querySelectorAll('.cate-tpl-card');
            cards.forEach(function (card) {
                var name = card.querySelector('.cate-tpl-name').textContent.toLowerCase();
                var tags = card.querySelector('.cate-tpl-tags').textContent.toLowerCase();
                card.style.display = (name.indexOf(keyword) >= 0 || tags.indexOf(keyword) >= 0) ? 'block' : 'none';
            });
        });
    }

    function initGridClick() {
        document.getElementById('cateTplGrid').addEventListener('click', function (e) {
            var card = e.target.closest('.cate-tpl-card');
            if (!card) return;
            var tpl = TemplateData.templates.find(function (t) { return t.id === card.dataset.id; });
            if (tpl) HBCommon.openEditor(tpl);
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

    function init() {
        renderCategoryTabs();
        renderCategoryTemplates('all');
        initSearch();
        initGridClick();
        HBCommon.initBottomNav();
        initAIModal();
        initHotModal();
    }

    document.addEventListener('DOMContentLoaded', init);
})();

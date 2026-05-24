(function () {
    'use strict';

    var aiStyle = 'business';
    var aiColor = 'auto';

    function renderWorks() {
        var works = HBUtils.getWorks();
        var grid = document.getElementById('worksGrid');
        var empty = document.getElementById('worksEmpty');
        var countEl = document.getElementById('worksCount');

        countEl.textContent = '共保存了 ' + works.length + ' 个作品';

        if (works.length === 0) {
            grid.style.display = 'none';
            empty.style.display = 'block';
            return;
        }

        grid.style.display = 'grid';
        empty.style.display = 'none';

        var html = '';
        works.reverse().forEach(function (work) {
            var bg = work.bg || '#f5f5f5';
            var thumbHtml = HBCommon.renderThumbElements(work, 0.35);
            html += '<div class="works-card" data-id="' + work.id + '">';
            html += '<div class="works-card-thumb" style="background:' + bg + ';">' + thumbHtml + '</div>';
            html += '<div class="works-card-info">';
            html += '<div class="works-card-name">' + (work.name || '未命名海报') + '</div>';
            html += '<div class="works-card-time">' + (work.saveTime || '未知时间') + '</div>';
            html += '</div>';
            html += '<div class="works-card-actions">';
            html += '<button class="works-btn-edit">编辑</button>';
            html += '<button class="works-btn-delete">删除</button>';
            html += '</div>';
            html += '</div>';
        });

        grid.innerHTML = html;
    }

    function initGridClick() {
        document.getElementById('worksGrid').addEventListener('click', function (e) {
            var card = e.target.closest('.works-card');
            if (!card) return;

            var editBtn = e.target.closest('.works-btn-edit');
            var deleteBtn = e.target.closest('.works-btn-delete');
            var workId = card.dataset.id;
            var works = HBUtils.getWorks();
            var work = works.find(function (w) { return w.id === workId; });

            if (editBtn && work) {
                HBCommon.openEditor(work);
            } else if (deleteBtn) {
                if (confirm('确定要删除这个作品吗？')) {
                    HBUtils.deleteWork(workId);
                    renderWorks();
                }
            } else if (work) {
                HBCommon.openEditor(work);
            }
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
        renderWorks();
        initGridClick();
        HBCommon.initBottomNav();
        initAIModal();
        initHotModal();
    }

    document.addEventListener('DOMContentLoaded', init);
})();

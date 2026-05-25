var HBHome = (function () {
    'use strict';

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

    function bindSearch() {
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
    }

    function init() {
        renderHomeTemplates('all');
        initQuickActions();
        bindSearch();
        initSyncFeature();
    }

    function initSyncFeature() {
        var btnSync = document.getElementById('btnSyncHot');
        var syncProgress = document.getElementById('syncProgress');
        var syncProgressFill = document.getElementById('syncProgressFill');
        var syncProgressText = document.getElementById('syncProgressText');
        var syncStatus = document.getElementById('syncStatus');

        if (!btnSync) return;

        var syncKeywords = [
            '餐饮美食促销', '美容护肤优惠', '养生推拿保健',
            '早教亲子活动', '教育培训招生', '健身运动优惠',
            '618大促秒杀', '房产开盘优惠', '口腔健康体检',
            '汽车4S店优惠', '旅游度假特惠', '节日活动庆典',
            '企业招聘年会', '时尚新品上市', '婚礼邀请函'
        ];

        btnSync.addEventListener('click', function () {
            var s = HBUtils.getSettings();
            if (!s.apiKey) {
                alert('请先在设置中配置 API Key');
                return;
            }

            btnSync.disabled = true;
            btnSync.textContent = '同步中...';
            syncProgress.style.display = 'block';
            syncStatus.textContent = '正在同步热门数据...';

            var completed = 0;
            var total = syncKeywords.length;
            var errors = 0;

            function updateSyncProgress() {
                var pct = Math.round((completed / total) * 100);
                syncProgressFill.style.width = pct + '%';
                syncProgressText.textContent = completed + '/' + total;
                if (completed >= total) {
                    btnSync.disabled = false;
                    btnSync.textContent = '重新同步';
                    syncStatus.textContent = errors > 0
                        ? '同步完成 (' + errors + '项失败)'
                        : '同步完成，热门海报已就绪';
                }
            }

            syncKeywords.forEach(function (keyword) {
                var cacheKey = HBCache.makeSearchKey(keyword);

                HBCache.init().then(function () {
                    return HBCache.get(cacheKey);
                }).then(function (cached) {
                    if (cached) {
                        completed++;
                        updateSyncProgress();
                        return;
                    }
                    HBAI.searchHotPosters(keyword, function (designs) {
                        HBCache.set(cacheKey, designs, 'hot_sync');
                        completed++;
                        updateSyncProgress();
                    }, function () {
                        errors++;
                        completed++;
                        updateSyncProgress();
                    });
                }).catch(function () {
                    errors++;
                    completed++;
                    updateSyncProgress();
                });
            });
        });
    }

    return { init: init };
})();

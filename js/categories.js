var HBCategories = (function () {
    'use strict';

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

    function init() {
        renderCategoryTabs();
        renderCategoryTemplates('all');
        initSearch();
        initGridClick();
    }

    return { init: init };
})();

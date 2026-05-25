var HBWorks = (function () {
    'use strict';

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

    function init() {
        renderWorks();
        initGridClick();
    }

    function refresh() {
        renderWorks();
    }

    return { init: init, refresh: refresh };
})();

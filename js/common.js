/**
 * 海报设计大师 - 公共UI函数
 * openEditor、initBottomNav、renderThumbElements、getThumbBg等
 */
var HBCommon = (function () {

    function openEditor(tpl) {
        if (tpl) {
            localStorage.setItem(HBConfig.STORAGE_KEYS.editTemplate, JSON.stringify(tpl));
            window.location.href = 'editor.html?tpl=1';
        } else {
            window.location.href = 'editor.html';
        }
    }

    function getThumbBg(tpl) {
        if (!tpl || !tpl.bg) return '#f5f5f5';
        return tpl.bg;
    }

    function renderThumbElements(tpl, scale) {
        if (!tpl || !tpl.elements) return '';
        var s = scale || 0.42;
        var html = '';
        tpl.elements.forEach(function (el) {
            if (el.type === 'text') {
                var fs = (el.fontSize || 16) * s;
                var style = 'position:absolute;left:' + (el.x * s) + 'px;top:' + (el.y * s) + 'px;width:' + (el.width * s) + 'px;height:' + (el.height * s) + 'px;color:' + (el.color || '#333') + ';font-size:' + fs + 'px;font-weight:' + (el.bold ? 'bold' : 'normal') + ';text-align:' + (el.align || 'left') + ';overflow:hidden;white-space:nowrap;text-overflow:ellipsis;line-height:1.2;';
                if (el.letterSpacing) style += 'letter-spacing:' + (el.letterSpacing * s) + 'px;';
                if (el.textShadow) style += 'text-shadow:' + el.textShadow + ';';
                html += '<div style="' + style + '">';
                html += el.text || '';
                html += '</div>';
            } else if (el.type === 'shape') {
                var radius = el.radius || 0;
                var bgStyle = 'position:absolute;left:' + (el.x * s) + 'px;top:' + (el.y * s) + 'px;width:' + (el.width * s) + 'px;height:' + (el.height * s) + ';';
                if (el.color && el.color !== 'transparent') {
                    bgStyle += 'background:' + el.color + ';';
                }
                if (el.borderColor) {
                    bgStyle += 'border:' + ((el.borderWidth || 1) * s) + 'px solid ' + el.borderColor + ';';
                }
                if (el.shape === 'circle') {
                    bgStyle += 'border-radius:50%;';
                } else if (radius) {
                    bgStyle += 'border-radius:' + (radius * s) + 'px;';
                }
                html += '<div style="' + bgStyle + '"></div>';
            } else if (el.type === 'sticker') {
                html += '<div style="position:absolute;left:' + (el.x * s) + 'px;top:' + (el.y * s) + 'px;width:' + (el.width * s) + 'px;height:' + (el.height * s) + 'px;font-size:' + ((el.fontSize || 40) * s) + 'px;display:flex;align-items:center;justify-content:center;">';
                html += el.sticker || '';
                html += '</div>';
            }
        });
        return html;
    }

    function initBottomNav() {
        var navItems = document.querySelectorAll('.bottom-nav .nav-item');
        var navCreate = document.getElementById('navCreate');
        var createModal = document.getElementById('createModal');

        navItems.forEach(function (item) {
            item.addEventListener('click', function () {
                var page = this.dataset.page;
                if (!page) return;
                navItems.forEach(function (i) { i.classList.remove('active'); });
                this.classList.add('active');
                if (page === 'home') return;
                window.location.href = page + '.html';
            });
        });

        if (navCreate) {
            navCreate.addEventListener('click', function () {
                if (createModal) {
                    createModal.style.display = 'block';
                    setTimeout(function () {
                        createModal.classList.add('show');
                    }, 10);
                }
            });
        }

        if (createModal) {
            var btnCancel = document.getElementById('btnCreateCancel');
            var createAI = document.getElementById('createAI');
            var createBlank = document.getElementById('createBlank');
            var createHot = document.getElementById('createHot');
            var createTemplate = document.getElementById('createTemplate');

            if (btnCancel) btnCancel.addEventListener('click', function () {
                createModal.classList.remove('show');
                setTimeout(function () { createModal.style.display = 'none'; }, 300);
            });

            if (createAI) createAI.addEventListener('click', function () {
                createModal.classList.remove('show');
                setTimeout(function () {
                    createModal.style.display = 'none';
                    var m = document.getElementById('aiGenerateModal');
                    if (m) m.classList.add('show');
                }, 300);
            });

            if (createBlank) createBlank.addEventListener('click', function () {
                createModal.classList.remove('show');
                setTimeout(function () {
                    createModal.style.display = 'none';
                    openEditor(null);
                }, 300);
            });

            if (createHot) createHot.addEventListener('click', function () {
                createModal.classList.remove('show');
                setTimeout(function () {
                    createModal.style.display = 'none';
                    var m = document.getElementById('hotSyncModal');
                    if (m) m.classList.add('show');
                }, 300);
            });

            if (createTemplate) createTemplate.addEventListener('click', function () {
                createModal.classList.remove('show');
                setTimeout(function () {
                    createModal.style.display = 'none';
                    window.location.href = 'categories.html';
                }, 300);
            });
        }
    }

    return {
        openEditor: openEditor,
        getThumbBg: getThumbBg,
        renderThumbElements: renderThumbElements,
        initBottomNav: initBottomNav
    };
})();

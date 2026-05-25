var HBEditor = (function () {
    'use strict';

    var canvas = document.getElementById('posterCanvas');
    var editorPanel = document.getElementById('editorPanel');
    var panelContent = document.getElementById('panelContent');
    var elementActions = document.getElementById('elementActions');
    var actionBar = document.getElementById('actionBar');
    var propertyPanel = document.getElementById('propertyPanel');
    var propertyBody = document.getElementById('propertyBody');
    var propertyTitle = document.getElementById('propertyTitle');
    var exportModal = document.getElementById('exportModal');
    var loadingOverlay = document.getElementById('loadingOverlay');
    var imageUpload = document.getElementById('imageUpload');
    var bgImageUpload = document.getElementById('bgImageUpload');

    var elements = [];
    var selectedEl = null;
    var elIdCounter = 0;
    var historyStack = [];
    var redoStack = [];
    var maxHistory = 40;
    var isDragging = false;
    var isResizing = false;
    var dragData = {};
    var currentPanelType = null;
    var panelOpen = false;
    var exportW = 750;
    var exportH = 1334;
    var canvasW = 375;
    var canvasH = 667;
    var historyTimer = null;

    var bgColors = [
        '#ffffff','#f8f9fa','#f5f5f5','#e8e8e8','#1a1a2e',
        '#0f3460','#16213e','#263238','#fff8e1','#fff3e0',
        '#fce4ec','#f3e5f5','#e8eaf6','#e0f7fa','#e8f5e9',
        '#fff9c4','#ff6b6b','#ff4757','#ffa502','#ffd93d',
        '#2ed573','#1e90ff','#5352ed','#a55eea','#ff6348'
    ];

    var bgGradients = [
        'linear-gradient(135deg,#667eea,#764ba2)',
        'linear-gradient(135deg,#f093fb,#f5576c)',
        'linear-gradient(180deg,#a8edea,#fed6e3)',
        'linear-gradient(135deg,#ffecd2,#fcb69f)',
        'linear-gradient(135deg,#a1c4fd,#c2e9fb)',
        'linear-gradient(135deg,#fbc2eb,#a6c1ee)',
        'linear-gradient(180deg,#0c0c1d,#1a1a3e,#2d1b69)',
        'linear-gradient(135deg,#4facfe,#00f2fe)',
        'linear-gradient(135deg,#43e97b,#38f9d7)',
        'linear-gradient(135deg,#fa709a,#fee140)',
        'linear-gradient(135deg,#ff6a00,#ee0979)',
        'linear-gradient(135deg,#7c4dff,#448aff)',
        'linear-gradient(135deg,#f5af19,#f12711)',
        'linear-gradient(180deg,#b71c1c,#d32f2f)'
    ];

    var stickers = [
        '🎉','🎊','⭐','❤️','🔥','👍','✨','🌟',
        '🎁','🏆','💰','📢','🎯','💡','🚀','💎',
        '🌈','☀️','🌙','🍀','🎵','📸','🎨','📱',
        '💪','👑','🎀','🌸','🍕','☕','🎈','✈️',
        '🎪','🎬','🎮','⚽','🐕','🦋','🌺','🌻',
        '🎂','🍰','🧁','🍩','🏡','💐','🎃','🎁'
    ];

    var textPresets = [
        { label: '大标题', fontSize: 40, bold: true, color: '#333333' },
        { label: '副标题', fontSize: 28, bold: true, color: '#555555' },
        { label: '正文', fontSize: 16, bold: false, color: '#666666' },
        { label: '标注文字', fontSize: 14, bold: false, color: '#999999' },
        { label: '装饰大字', fontSize: 60, bold: true, color: '#4F46E5' },
        { label: '渐变标题', fontSize: 48, bold: true, color: '#ff6b6b' }
    ];

    var fontFamilies = [
        { value: 'default', label: '默认' },
        { value: "'PingFang SC','Microsoft YaHei',sans-serif", label: '黑体' },
        { value: "'SimSun','Songti SC',serif", label: '宋体' },
        { value: "'KaiTi','STKaiti',serif", label: '楷体' },
        { value: "'FangSong','STFangsong',serif", label: '仿宋' },
        { value: "Georgia,serif", label: 'Georgia' },
        { value: "'Times New Roman',serif", label: 'Times' },
        { value: "'Courier New',monospace", label: 'Courier' },
        { value: "Arial,sans-serif", label: 'Arial' },
        { value: "'Trebuchet MS',sans-serif", label: 'Trebuchet' },
        { value: "Verdana,sans-serif", label: 'Verdana' },
        { value: "Impact,sans-serif", label: 'Impact' }
    ];

    var textShadowPresets = [
        { value: 'none', label: '无' },
        { value: '1px 1px 2px rgba(0,0,0,0.3)', label: '轻阴影' },
        { value: '2px 2px 4px rgba(0,0,0,0.5)', label: '强阴影' },
        { value: '0 0 10px rgba(255,255,255,0.8)', label: '发光' },
        { value: '1px 1px 0 #333,-1px -1px 0 #ccc', label: '浮雕' }
    ];

    function applyElementStyles(dom, el) {
        if (el.opacity !== undefined && el.opacity !== 1) {
            dom.style.opacity = el.opacity;
        }
        if (el.rotation) {
            dom.style.transform = 'rotate(' + el.rotation + 'deg)';
        }
    }

    function debouncedPushHistory() {
        if (historyTimer) clearTimeout(historyTimer);
        historyTimer = setTimeout(function () {
            pushHistory();
            historyTimer = null;
        }, 400);
    }

    function saveWork(name) {
        var work = {
            id: 'work_' + Date.now(),
            name: name || '未命名海报',
            canvasW: canvasW,
            canvasH: canvasH,
            bg: canvas.style.background,
            elements: JSON.parse(JSON.stringify(elements)),
            saveTime: new Date().toLocaleString()
        };

        var works = [];
        try {
            works = JSON.parse(localStorage.getItem(HBConfig.STORAGE_KEYS.works) || '[]');
        } catch (e) {
            works = [];
        }

        works.push(work);
        localStorage.setItem(HBConfig.STORAGE_KEYS.works, JSON.stringify(works));
        return work;
    }

    function pushHistory() {
        var state = {
            elements: JSON.parse(JSON.stringify(elements)),
            canvasW: canvasW,
            canvasH: canvasH,
            bg: canvas.style.background
        };
        historyStack.push(state);
        if (historyStack.length > maxHistory) {
            historyStack.shift();
        }
        redoStack = [];
    }

    function undo() {
        if (historyStack.length === 0) return;
        redoStack.push({
            elements: JSON.parse(JSON.stringify(elements)),
            canvasW: canvasW,
            canvasH: canvasH,
            bg: canvas.style.background
        });
        var prev = historyStack.pop();
        elements = prev.elements;
        canvasW = prev.canvasW;
        canvasH = prev.canvasH;
        canvas.style.background = prev.bg;
        deselectElement();
        renderAll();
    }

    function redo() {
        if (redoStack.length === 0) return;
        historyStack.push({
            elements: JSON.parse(JSON.stringify(elements)),
            canvasW: canvasW,
            canvasH: canvasH,
            bg: canvas.style.background
        });
        var next = redoStack.pop();
        elements = next.elements;
        canvasW = next.canvasW;
        canvasH = next.canvasH;
        canvas.style.background = next.bg;
        deselectElement();
        renderAll();
    }

    function renderAll() {
        canvas.innerHTML = '';
        elements.forEach(function (el) {
            renderElement(el);
        });
        updateCanvasSize();
    }

    function updateCanvasSize() {
        canvas.style.width = canvasW + 'px';
        canvas.style.height = canvasH + 'px';

        var container = document.getElementById('canvasContainer');
        var area = document.getElementById('editorCanvasArea');
        if (!area || !container) return;

        var areaW = area.clientWidth - 20;
        var areaH = area.clientHeight - 20;
        var scaleX = areaW / canvasW;
        var scaleY = areaH / canvasH;
        var scale = Math.min(scaleX, scaleY, 1);

        container.style.transform = 'scale(' + scale + ')';
        container.style.transformOrigin = 'center center';
        container.style.width = canvasW + 'px';
        container.style.height = canvasH + 'px';
    }

    function renderElement(el) {
        var dom = document.createElement('div');
        dom.className = 'element';
        dom.dataset.id = el.id;
        dom.style.left = el.x + 'px';
        dom.style.top = el.y + 'px';
        dom.style.width = el.width + 'px';
        dom.style.height = el.height + 'px';

        if (el.type === 'text') {
            dom.classList.add('element-text');
            dom.contentEditable = false;
            dom.textContent = el.text || '';
            dom.style.fontSize = (el.fontSize || 24) + 'px';
            dom.style.color = el.color || '#333';
            dom.style.fontWeight = el.bold ? 'bold' : 'normal';
            dom.style.textAlign = el.align || 'left';
            dom.style.textShadow = el.textShadow || 'none';
            if (el.italic) dom.style.fontStyle = 'italic';
            if (el.fontFamily && el.fontFamily !== 'default') dom.style.fontFamily = el.fontFamily;
            if (el.textDecoration && el.textDecoration !== 'none') dom.style.textDecoration = el.textDecoration;
            if (el.letterSpacing) dom.style.letterSpacing = el.letterSpacing + 'px';
            if (el.lineHeight) {
                dom.style.lineHeight = el.lineHeight;
                dom.style.whiteSpace = 'pre-wrap';
            } else {
                dom.style.whiteSpace = 'nowrap';
            }
            dom.style.overflow = 'hidden';
            dom.style.textOverflow = 'ellipsis';

            applyElementStyles(dom, el);

            dom.addEventListener('dblclick', function (e) {
                e.stopPropagation();
                dom.contentEditable = true;
                dom.focus();
                var range = document.createRange();
                range.selectNodeContents(dom);
                var sel = window.getSelection();
                sel.removeAllRanges();
                sel.addRange(range);
            });

            dom.addEventListener('blur', function () {
                dom.contentEditable = false;
                var idx = elements.findIndex(function (e) { return e.id === el.id; });
                if (idx >= 0) {
                    elements[idx].text = dom.textContent;
                }
            });
        } else if (el.type === 'image') {
            dom.classList.add('element-image');
            dom.style.backgroundImage = 'url(' + el.src + ')';
            dom.style.backgroundSize = 'cover';
            dom.style.backgroundPosition = 'center';
            if (el.radius) dom.style.borderRadius = el.radius + 'px';
            applyElementStyles(dom, el);
        } else if (el.type === 'shape') {
            dom.classList.add('element-shape');
            if (el.shape === 'circle') {
                dom.style.borderRadius = '50%';
            } else if (el.radius) {
                dom.style.borderRadius = el.radius + 'px';
            }
            if (el.borderColor) {
                dom.style.border = (el.borderWidth || 1) + 'px solid ' + el.borderColor;
            }
            if (el.color === 'transparent' && !el.borderColor) {
                dom.style.background = 'transparent';
            } else {
                dom.style.background = el.color || '#ccc';
            }
            // clip-path shapes
            if (el.shape === 'triangle') dom.style.clipPath = 'polygon(50% 0%, 0% 100%, 100% 100%)';
            else if (el.shape === 'star') dom.style.clipPath = 'polygon(50% 0%, 61% 35%, 98% 35%, 68% 57%, 79% 91%, 50% 70%, 21% 91%, 32% 57%, 2% 35%, 39% 35%)';
            else if (el.shape === 'diamond') dom.style.clipPath = 'polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)';
            else if (el.shape === 'heart') dom.style.clipPath = 'path("M140 20C73 20 20 74 20 140c0 135 136 170 148 268 12-98 148-133 148-268 0-66-53-120-120-120zm0 40c36 0 66 27 80 55-4 48-40 92-80 130-40-38-76-82-80-130 14-28 44-55 80-55z")';
            applyElementStyles(dom, el);
        } else if (el.type === 'sticker') {
            dom.classList.add('element-sticker');
            dom.style.display = 'flex';
            dom.style.alignItems = 'center';
            dom.style.justifyContent = 'center';
            dom.style.fontSize = (el.fontSize || 40) + 'px';
            dom.textContent = el.sticker || '⭐';
            dom.style.userSelect = 'none';
            applyElementStyles(dom, el);
        }

        if (selectedEl && selectedEl.id === el.id) {
            selectElement(el, dom);
        }

        dom.addEventListener('click', function (e) {
            e.stopPropagation();
            selectElement(el, dom);
        });

        initDrag(dom, el);

        canvas.appendChild(dom);
    }

    function selectElement(el, dom) {
        deselectElement();
        selectedEl = el;

        if (dom) {
            dom.classList.add('selected');
            addResizeHandles(dom);
        }

        showElementActions(el);
        showPropertyPanel(el);
    }

    function deselectElement() {
        if (!selectedEl) return;
        var dom = document.querySelector('.element.selected');
        if (dom) {
            dom.classList.remove('selected');
            removeResizeHandles(dom);
        }
        selectedEl = null;
        hideElementActions();
        hidePropertyPanel();
    }

    function addResizeHandles(dom) {
        var handlesHtml = '<div class="resize-handle handle-tl" data-dir="tl"></div>' +
            '<div class="resize-handle handle-tr" data-dir="tr"></div>' +
            '<div class="resize-handle handle-bl" data-dir="bl"></div>' +
            '<div class="resize-handle handle-br" data-dir="br"></div>';
        dom.insertAdjacentHTML('beforeend', handlesHtml);

        var handles = dom.querySelectorAll('.resize-handle');
        handles.forEach(function (h) {
            h.addEventListener('mousedown', function (e) {
                e.stopPropagation();
                startResize(e, h.dataset.dir);
            });
            h.addEventListener('touchstart', function (e) {
                e.stopPropagation();
                startResize(e.touches[0], h.dataset.dir);
            });
        });
    }

    function removeResizeHandles(dom) {
        var handles = dom.querySelectorAll('.resize-handle');
        handles.forEach(function (h) { h.remove(); });
    }

    function getCanvasScale() {
        var container = document.getElementById('canvasContainer');
        if (!container) return 1;
        var transform = container.style.transform;
        var match = transform && transform.match(/scale\(([\d.]+)\)/);
        return match ? parseFloat(match[1]) : 1;
    }

    function initDrag(dom, el) {
        dom.addEventListener('mousedown', function (e) {
            if (e.target.classList.contains('resize-handle')) return;
            startDrag(e, el);
        });
        dom.addEventListener('touchstart', function (e) {
            if (e.target.classList.contains('resize-handle')) return;
            startDrag(e.touches[0], el);
        });
    }

    function startDrag(e, el) {
        isDragging = true;
        dragData = { el: el, startX: e.clientX, startY: e.clientY, elX: el.x, elY: el.y, moved: false };
        document.addEventListener('mousemove', onDrag);
        document.addEventListener('mouseup', stopDrag);
        document.addEventListener('touchmove', onDrag);
        document.addEventListener('touchend', stopDrag);
    }

    function onDrag(e) {
        if (!isDragging) return;
        var clientX = e.clientX || (e.touches && e.touches[0].clientX);
        var clientY = e.clientY || (e.touches && e.touches[0].clientY);
        if (clientX === undefined) return;

        var scale = getCanvasScale();
        var dx = (clientX - dragData.startX) / scale;
        var dy = (clientY - dragData.startY) / scale;
        if (Math.abs(dx) < 2 && Math.abs(dy) < 2) return;
        dragData.moved = true;

        var el = dragData.el;
        var newX = Math.max(0, Math.min(canvasW - (el.width || 50), dragData.elX + dx));
        var newY = Math.max(0, Math.min(canvasH - (el.height || 50), dragData.elY + dy));
        var dom = document.querySelector('.element[data-id="' + el.id + '"]');
        if (dom) { dom.style.left = newX + 'px'; dom.style.top = newY + 'px'; }
        el.x = newX;
        el.y = newY;
    }

    function stopDrag() {
        isDragging = false;
        document.removeEventListener('mousemove', onDrag);
        document.removeEventListener('mouseup', stopDrag);
        document.removeEventListener('touchmove', onDrag);
        document.removeEventListener('touchend', stopDrag);
        if (dragData.moved) pushHistory();
    }

    function startResize(e, dir) {
        isResizing = true;
        dragData = { el: selectedEl, startX: e.clientX, startY: e.clientY, elX: selectedEl.x, elY: selectedEl.y, elW: selectedEl.width, elH: selectedEl.height, dir: dir };
        document.addEventListener('mousemove', onResize);
        document.addEventListener('mouseup', stopResize);
        document.addEventListener('touchmove', onResize);
        document.addEventListener('touchend', stopResize);
    }

    function onResize(e) {
        if (!isResizing) return;
        var clientX = e.clientX || (e.touches && e.touches[0].clientX);
        var clientY = e.clientY || (e.touches && e.touches[0].clientY);
        if (clientX === undefined) return;

        var scale = getCanvasScale();
        var dx = (clientX - dragData.startX) / scale;
        var dy = (clientY - dragData.startY) / scale;
        var el = dragData.el;
        var newX = dragData.elX, newY = dragData.elY, newW = dragData.elW, newH = dragData.elH;

        switch (dragData.dir) {
            case 'br': newW = Math.max(20, dragData.elW + dx); newH = Math.max(20, dragData.elH + dy); break;
            case 'tr': newY = Math.max(0, dragData.elY + dy); newW = Math.max(20, dragData.elW + dx); newH = Math.max(20, dragData.elH - dy); break;
            case 'bl': newX = Math.max(0, dragData.elX + dx); newW = Math.max(20, dragData.elW - dx); newH = Math.max(20, dragData.elH + dy); break;
            case 'tl': newX = Math.max(0, dragData.elX + dx); newY = Math.max(0, dragData.elY + dy); newW = Math.max(20, dragData.elW - dx); newH = Math.max(20, dragData.elH - dy); break;
        }
        newX = Math.min(newX, canvasW - newW);
        newY = Math.min(newY, canvasH - newH);

        var dom = document.querySelector('.element[data-id="' + el.id + '"]');
        if (dom) { dom.style.left = newX + 'px'; dom.style.top = newY + 'px'; dom.style.width = newW + 'px'; dom.style.height = newH + 'px'; }
        el.x = newX; el.y = newY; el.width = newW; el.height = newH;
    }

    function stopResize() {
        isResizing = false;
        document.removeEventListener('mousemove', onResize);
        document.removeEventListener('mouseup', stopResize);
        document.removeEventListener('touchmove', onResize);
        document.removeEventListener('touchend', stopResize);
        pushHistory();
    }

    function showElementActions(el) {
        actionBar.innerHTML = '<button class="action-btn" id="btnCopy">复制</button>' +
            '<button class="action-btn action-btn-danger" id="btnDel">删除</button>' +
            '<button class="action-btn" id="btnUp">上移</button>' +
            '<button class="action-btn" id="btnDown">下移</button>';
        document.getElementById('btnCopy').addEventListener('click', function () { copyElement(el); });
        document.getElementById('btnDel').addEventListener('click', function () { deleteElement(el); });
        document.getElementById('btnUp').addEventListener('click', function () { moveElementUp(el); });
        document.getElementById('btnDown').addEventListener('click', function () { moveElementDown(el); });
        elementActions.classList.add('show');
    }

    function hideElementActions() { elementActions.classList.remove('show'); }

    function copyElement(el) {
        var copy = JSON.parse(JSON.stringify(el));
        copy.id = 'el_' + (++elIdCounter);
        copy.x = Math.min(el.x + 15, canvasW - (copy.width || 50));
        copy.y = Math.min(el.y + 15, canvasH - (copy.height || 50));
        elements.push(copy);
        pushHistory();
        renderAll();
        var newDom = document.querySelector('.element[data-id="' + copy.id + '"]');
        if (newDom) selectElement(copy, newDom);
    }

    function deleteElement(el) {
        var idx = elements.findIndex(function (e) { return e.id === el.id; });
        if (idx >= 0) { elements.splice(idx, 1); deselectElement(); pushHistory(); renderAll(); }
    }

    function moveElementUp(el) {
        var idx = elements.findIndex(function (e) { return e.id === el.id; });
        if (idx < elements.length - 1) { var t = elements[idx]; elements[idx] = elements[idx + 1]; elements[idx + 1] = t; pushHistory(); renderAll(); }
    }

    function moveElementDown(el) {
        var idx = elements.findIndex(function (e) { return e.id === el.id; });
        if (idx > 0) { var t = elements[idx]; elements[idx] = elements[idx - 1]; elements[idx - 1] = t; pushHistory(); renderAll(); }
    }

    // ==================== Property Panels ====================

    function propSection(title) {
        return '<div class="prop-section-divider">' + title + '</div>';
    }

    function showPropertyPanel(el) {
        var html = '';

        if (el.type === 'text') {
            propertyTitle.textContent = '文字属性';
            var curFont = el.fontFamily || 'default';
            var fontOptions = '';
            fontFamilies.forEach(function (f) { fontOptions += '<option value="' + f.value + '"' + (curFont === f.value ? ' selected' : '') + '>' + f.label + '</option>'; });

            var shadowOptions = '';
            var curShadow = el.textShadow || 'none';
            textShadowPresets.forEach(function (s) { shadowOptions += '<option value="' + s.value + '"' + (curShadow === s.value ? ' selected' : '') + '>' + s.label + '</option>'; });

            var curDeco = el.textDecoration || 'none';
            var curAlign = el.align || 'left';

            html = propSection('基础') +
                '<div class="property-item"><label>字号</label><input type="range" min="12" max="120" value="' + (el.fontSize || 24) + '" class="prop-fontsize"><span class="prop-value">' + (el.fontSize || 24) + 'px</span></div>' +
                '<div class="property-item"><label>颜色</label><input type="color" value="' + (el.color || '#333333') + '" class="prop-color"></div>' +
                '<div class="property-item"><label>字体</label><select class="prop-select prop-fontfamily">' + fontOptions + '</select></div>' +
                propSection('样式') +
                '<div class="property-item"><label>粗体</label><input type="checkbox"' + (el.bold ? ' checked' : '') + ' class="prop-bold"></div>' +
                '<div class="property-item"><label>斜体</label><input type="checkbox"' + (el.italic ? ' checked' : '') + ' class="prop-italic"></div>' +
                '<div class="property-item"><label>对齐</label><div class="prop-align">' +
                '<button class="align-btn' + (curAlign === 'left' ? ' active' : '') + '" data-align="left">左</button>' +
                '<button class="align-btn' + (curAlign === 'center' ? ' active' : '') + '" data-align="center">中</button>' +
                '<button class="align-btn' + (curAlign === 'right' ? ' active' : '') + '" data-align="right">右</button></div></div>' +
                '<div class="property-item"><label>下划线</label><input type="checkbox"' + (curDeco === 'underline' ? ' checked' : '') + ' class="prop-underline"></div>' +
                '<div class="property-item"><label>删除线</label><input type="checkbox"' + (curDeco === 'line-through' ? ' checked' : '') + ' class="prop-strike"></div>' +
                propSection('间距') +
                '<div class="property-item"><label>字距</label><input type="range" min="0" max="20" value="' + (el.letterSpacing || 0) + '" class="prop-letterspacing"><span class="prop-value">' + (el.letterSpacing || 0) + 'px</span></div>' +
                '<div class="property-item"><label>行高</label><input type="range" min="10" max="30" step="1" value="' + Math.round((el.lineHeight || 1.4) * 10) + '" class="prop-lineheight"><span class="prop-value">' + (el.lineHeight || 1.4) + '</span></div>' +
                propSection('效果') +
                '<div class="property-item"><label>阴影</label><select class="prop-select prop-shadow">' + shadowOptions + '</select></div>' +
                propSection('通用') +
                '<div class="property-item"><label>透明度</label><input type="range" min="0" max="100" value="' + Math.round((el.opacity !== undefined ? el.opacity : 1) * 100) + '" class="prop-opacity"><span class="prop-value">' + Math.round((el.opacity !== undefined ? el.opacity : 1) * 100) + '%</span></div>' +
                '<div class="property-item"><label>旋转</label><input type="range" min="-180" max="180" value="' + (el.rotation || 0) + '" class="prop-rotation"><span class="prop-value">' + (el.rotation || 0) + '°</span></div>';

        } else if (el.type === 'shape') {
            propertyTitle.textContent = '形状属性';
            var isTransparent = !el.color || el.color === 'transparent';
            html = propSection('填充') +
                '<div class="property-item"><label>颜色</label><input type="color" value="' + (!isTransparent ? (el.color || '#4F46E5') : '#4F46E5') + '" class="prop-color"' + (isTransparent ? ' disabled' : '') + '></div>' +
                '<div class="property-item"><label>透明填充</label><input type="checkbox"' + (isTransparent ? ' checked' : '') + ' class="prop-transparent"></div>' +
                propSection('边框') +
                '<div class="property-item"><label>边框色</label><input type="color" value="' + (el.borderColor || '#000000') + '" class="prop-border-color"></div>' +
                '<div class="property-item"><label>边框宽</label><input type="range" min="0" max="10" value="' + (el.borderWidth || 0) + '" class="prop-border-width"><span class="prop-value">' + (el.borderWidth || 0) + 'px</span></div>' +
                propSection('圆角') +
                '<div class="property-item"><label>半径</label><input type="range" min="0" max="100" value="' + (el.radius || 0) + '" class="prop-radius"><span class="prop-value">' + (el.radius || 0) + 'px</span></div>' +
                propSection('通用') +
                '<div class="property-item"><label>透明度</label><input type="range" min="0" max="100" value="' + Math.round((el.opacity !== undefined ? el.opacity : 1) * 100) + '" class="prop-opacity"><span class="prop-value">' + Math.round((el.opacity !== undefined ? el.opacity : 1) * 100) + '%</span></div>' +
                '<div class="property-item"><label>旋转</label><input type="range" min="-180" max="180" value="' + (el.rotation || 0) + '" class="prop-rotation"><span class="prop-value">' + (el.rotation || 0) + '°</span></div>';

        } else if (el.type === 'image') {
            propertyTitle.textContent = '图片属性';
            html = propSection('样式') +
                '<div class="property-item"><label>圆角</label><input type="range" min="0" max="50" value="' + (el.radius || 0) + '" class="prop-radius"><span class="prop-value">' + (el.radius || 0) + 'px</span></div>' +
                propSection('通用') +
                '<div class="property-item"><label>透明度</label><input type="range" min="0" max="100" value="' + Math.round((el.opacity !== undefined ? el.opacity : 1) * 100) + '" class="prop-opacity"><span class="prop-value">' + Math.round((el.opacity !== undefined ? el.opacity : 1) * 100) + '%</span></div>' +
                '<div class="property-item"><label>旋转</label><input type="range" min="-180" max="180" value="' + (el.rotation || 0) + '" class="prop-rotation"><span class="prop-value">' + (el.rotation || 0) + '°</span></div>' +
                '<div class="property-item"><button class="btn-replace-img" id="btnReplaceImg">替换图片</button></div>';

        } else if (el.type === 'sticker') {
            propertyTitle.textContent = '贴纸属性';
            html = propSection('样式') +
                '<div class="property-item"><label>大小</label><input type="range" min="20" max="100" value="' + (el.fontSize || 40) + '" class="prop-sticker-size"><span class="prop-value">' + (el.fontSize || 40) + '</span></div>' +
                propSection('通用') +
                '<div class="property-item"><label>透明度</label><input type="range" min="0" max="100" value="' + Math.round((el.opacity !== undefined ? el.opacity : 1) * 100) + '" class="prop-opacity"><span class="prop-value">' + Math.round((el.opacity !== undefined ? el.opacity : 1) * 100) + '%</span></div>' +
                '<div class="property-item"><label>旋转</label><input type="range" min="-180" max="180" value="' + (el.rotation || 0) + '" class="prop-rotation"><span class="prop-value">' + (el.rotation || 0) + '°</span></div>';
        }

        if (!html) { propertyPanel.classList.remove('show'); return; }

        propertyBody.innerHTML = html;
        bindPropertyEvents(el);
        propertyPanel.classList.add('show');
    }

    function hidePropertyPanel() { propertyPanel.classList.remove('show'); }

    function bindPropertyEvents(el) {
        function bindSlider(cls, setter) {
            var node = propertyBody.querySelector('.' + cls);
            if (!node) return;
            node.addEventListener('input', function () { setter(this); updateElementDom(el); debouncedPushHistory(); });
        }
        function bindToggle(cls, setter) {
            var node = propertyBody.querySelector('.' + cls);
            if (!node) return;
            node.addEventListener('change', function () { setter(this); updateElementDom(el); pushHistory(); });
        }

        var valSpan = function (cls) { return propertyBody.querySelector('.' + cls); };

        bindSlider('prop-fontsize', function (n) { el.fontSize = parseInt(n.value); var v = valSpan('prop-fontsize') || n.nextElementSibling; if (v) v.textContent = n.value + 'px'; });
        bindSlider('prop-color', function (n) { el.color = n.value; });
        bindToggle('prop-bold', function (n) { el.bold = n.checked; });
        bindToggle('prop-italic', function (n) { el.italic = n.checked; });
        bindToggle('prop-underline', function (n) { el.textDecoration = n.checked ? 'underline' : (propertyBody.querySelector('.prop-strike') && propertyBody.querySelector('.prop-strike').checked ? 'line-through' : 'none'); });
        bindToggle('prop-strike', function (n) { el.textDecoration = n.checked ? 'line-through' : (propertyBody.querySelector('.prop-underline') && propertyBody.querySelector('.prop-underline').checked ? 'underline' : 'none'); });
        bindSlider('prop-letterspacing', function (n) { el.letterSpacing = parseInt(n.value); var v = valSpan('prop-letterspacing') || n.nextElementSibling; if (v) v.textContent = n.value + 'px'; });
        bindSlider('prop-lineheight', function (n) { el.lineHeight = parseInt(n.value) / 10; var v = valSpan('prop-lineheight') || n.nextElementSibling; if (v) v.textContent = (parseInt(n.value) / 10).toFixed(1); });
        bindSlider('prop-opacity', function (n) { el.opacity = parseInt(n.value) / 100; var v = valSpan('prop-opacity') || n.nextElementSibling; if (v) v.textContent = n.value + '%'; });
        bindSlider('prop-rotation', function (n) { el.rotation = parseInt(n.value); var v = valSpan('prop-rotation') || n.nextElementSibling; if (v) v.textContent = n.value + '°'; });
        bindSlider('prop-radius', function (n) { el.radius = parseInt(n.value); var v = valSpan('prop-radius') || n.nextElementSibling; if (v) v.textContent = n.value + 'px'; });
        bindSlider('prop-border-width', function (n) { el.borderWidth = parseInt(n.value); var v = valSpan('prop-border-width') || n.nextElementSibling; if (v) v.textContent = n.value + 'px'; });
        bindSlider('prop-border-color', function (n) { el.borderColor = n.value; });
        bindSlider('prop-sticker-size', function (n) { el.fontSize = parseInt(n.value); var v = valSpan('prop-sticker-size') || n.nextElementSibling; if (v) v.textContent = n.value; });
        bindSlider('prop-transparent', function (n) { el.color = n.checked ? 'transparent' : (propertyBody.querySelector('.prop-color') ? propertyBody.querySelector('.prop-color').value : '#4F46E5'); });

        var fontSelect = propertyBody.querySelector('.prop-fontfamily');
        if (fontSelect) fontSelect.addEventListener('change', function () { el.fontFamily = this.value; updateElementDom(el); pushHistory(); });

        var shadowSelect = propertyBody.querySelector('.prop-shadow');
        if (shadowSelect) shadowSelect.addEventListener('change', function () { el.textShadow = this.value; updateElementDom(el); pushHistory(); });

        var alignBtns = propertyBody.querySelectorAll('.align-btn');
        if (alignBtns.length) {
            alignBtns.forEach(function (btn) {
                btn.addEventListener('click', function () {
                    alignBtns.forEach(function (b) { b.classList.remove('active'); });
                    btn.classList.add('active');
                    el.align = btn.dataset.align;
                    updateElementDom(el);
                    pushHistory();
                });
            });
        }

        var replaceBtn = propertyBody.querySelector('#btnReplaceImg');
        if (replaceBtn) {
            replaceBtn.addEventListener('click', function () {
                var tmpUpload = document.getElementById('imageUpload');
                tmpUpload.onchange = function (ev) {
                    var file = ev.target.files[0];
                    if (!file) return;
                    var reader = new FileReader();
                    reader.onload = function (re) { el.src = re.target.result; updateElementDom(el); pushHistory(); };
                    reader.readAsDataURL(file);
                    tmpUpload.onchange = null;
                };
                tmpUpload.click();
            });
        }
    }

    function updateElementDom(el) {
        var dom = document.querySelector('.element[data-id="' + el.id + '"]');
        if (!dom) return;

        if (el.type === 'text') {
            dom.style.fontSize = (el.fontSize || 24) + 'px';
            dom.style.color = el.color || '#333';
            dom.style.fontWeight = el.bold ? 'bold' : 'normal';
            dom.style.textAlign = el.align || 'left';
            dom.style.textShadow = el.textShadow || 'none';
            dom.style.fontStyle = el.italic ? 'italic' : 'normal';
            dom.style.fontFamily = (el.fontFamily && el.fontFamily !== 'default') ? el.fontFamily : '';
            dom.style.textDecoration = (el.textDecoration && el.textDecoration !== 'none') ? el.textDecoration : '';
            dom.style.letterSpacing = el.letterSpacing ? el.letterSpacing + 'px' : '';
            dom.style.lineHeight = el.lineHeight || '';
        } else if (el.type === 'shape') {
            if (el.color === 'transparent') dom.style.background = 'transparent';
            else dom.style.background = el.color || '#ccc';
            if (el.shape === 'circle') dom.style.borderRadius = '50%';
            else dom.style.borderRadius = (el.radius || 0) + 'px';
            if (el.borderColor) dom.style.border = (el.borderWidth || 1) + 'px solid ' + el.borderColor;
            else dom.style.border = '';
        } else if (el.type === 'image') {
            dom.style.backgroundImage = 'url(' + el.src + ')';
            dom.style.borderRadius = (el.radius || 0) + 'px';
        } else if (el.type === 'sticker') {
            dom.style.fontSize = (el.fontSize || 40) + 'px';
        }

        // Universal: opacity + rotation
        dom.style.opacity = (el.opacity !== undefined) ? el.opacity : 1;
        dom.style.transform = el.rotation ? 'rotate(' + el.rotation + 'deg)' : '';
    }

    // ==================== Toolbar Panels ====================

    var panelClickHandler = null;

    function showPanel(type) {
        if (currentPanelType === type && panelOpen) { hidePanel(); return; }
        currentPanelType = type;
        panelOpen = true;
        if (panelClickHandler) { panelContent.removeEventListener('click', panelClickHandler); panelClickHandler = null; }
        switch (type) {
            case 'template': renderTemplatePanel(); break;
            case 'background': renderBackgroundPanel(); break;
            case 'text': renderTextPanel(); break;
            case 'image': renderImagePanel(); break;
            case 'sticker': renderStickerPanel(); break;
            case 'shape': renderShapePanel(); break;
        }
        editorPanel.classList.add('show');
    }

    function hidePanel() { panelOpen = false; editorPanel.classList.remove('show'); }

    function renderTemplatePanel() {
        var html = '<div class="panel-section"><h4>选择模板</h4><div class="template-list">';
        TemplateData.templates.slice(0, 12).forEach(function (tpl) {
            html += '<div class="template-item" data-id="' + tpl.id + '"><div class="template-thumb" style="background:' + (tpl.bg || '#f5f5f5') + ';">' + renderTemplateThumb(tpl) + '</div><div class="template-name">' + tpl.name + '</div></div>';
        });
        html += '</div></div>';
        panelContent.innerHTML = html;
        panelClickHandler = function (e) {
            var item = e.target.closest('.template-item');
            if (!item) return;
            var tpl = TemplateData.templates.find(function (t) { return t.id === item.dataset.id; });
            if (tpl) { loadTemplate(tpl); hidePanel(); }
        };
        panelContent.addEventListener('click', panelClickHandler);
    }

    function renderTemplateThumb(tpl) {
        if (!tpl.elements) return '';
        var html = '';
        tpl.elements.slice(0, 3).forEach(function (el) {
            if (el.type === 'text') {
                html += '<div style="position:absolute;left:' + (el.x * 0.3) + 'px;top:' + (el.y * 0.3) + 'px;width:' + ((el.width || 100) * 0.3) + 'px;font-size:' + ((el.fontSize || 16) * 0.3) + 'px;color:' + (el.color || '#333') + ';font-weight:' + (el.bold ? 'bold' : 'normal') + ';">' + (el.text || '') + '</div>';
            } else if (el.type === 'shape') {
                var r = (el.radius || 0) * 0.3;
                html += '<div style="position:absolute;left:' + (el.x * 0.3) + 'px;top:' + (el.y * 0.3) + 'px;width:' + ((el.width || 50) * 0.3) + 'px;height:' + ((el.height || 50) * 0.3) + 'px;background:' + (el.color || '#ccc') + ';border-radius:' + r + 'px;"></div>';
            }
        });
        return html;
    }

    function renderBackgroundPanel() {
        var html = '<div class="panel-section"><h4>纯色背景</h4><div class="color-grid">';
        bgColors.forEach(function (c) { html += '<div class="color-chip" style="background:' + c + '" data-color="' + c + '"></div>'; });
        html += '</div></div><div class="panel-section"><h4>渐变背景</h4><div class="gradient-grid">';
        bgGradients.forEach(function (g) { html += '<div class="gradient-chip" style="background:' + g + '" data-gradient="' + g + '"></div>'; });
        html += '</div></div><div class="panel-section"><button class="btn-upload-bg" id="btnUploadBg">上传背景图片</button></div>';
        panelContent.innerHTML = html;
        panelClickHandler = function (e) {
            var cc = e.target.closest('.color-chip');
            if (cc) { canvas.style.background = cc.dataset.color; pushHistory(); return; }
            var gc = e.target.closest('.gradient-chip');
            if (gc) { canvas.style.background = gc.dataset.gradient; pushHistory(); return; }
        };
        panelContent.addEventListener('click', panelClickHandler);
        document.getElementById('btnUploadBg').addEventListener('click', function () { bgImageUpload.click(); });
    }

    function renderTextPanel() {
        var html = '<div class="panel-section"><h4>文字预设</h4><div class="preset-list">';
        textPresets.forEach(function (p, i) {
            html += '<div class="preset-item" data-idx="' + i + '" style="font-size:' + p.fontSize + 'px;color:' + p.color + ';font-weight:' + (p.bold ? 'bold' : 'normal') + ';">' + p.label + '</div>';
        });
        html += '</div></div><div class="panel-section"><input type="text" id="textInput" placeholder="输入文字内容" class="text-input"><button class="btn-add-text" id="btnAddText">添加文字</button></div>';
        panelContent.innerHTML = html;
        panelClickHandler = function (e) {
            var p = e.target.closest('.preset-item');
            if (p) { var idx = parseInt(p.dataset.idx); var pr = textPresets[idx]; addText(pr.label, 100, 150, pr.fontSize, pr.color, pr.bold); hidePanel(); }
        };
        panelContent.addEventListener('click', panelClickHandler);
        document.getElementById('btnAddText').addEventListener('click', function () {
            var text = document.getElementById('textInput').value || '双击编辑文字';
            addText(text, 50, 100, 28, '#333', false);
            hidePanel();
        });
    }

    function addText(text, x, y, fontSize, color, bold) {
        var el = { id: 'el_' + (++elIdCounter), type: 'text', text: text, x: x || 50, y: y || 100, width: 200, height: (fontSize || 24) + 10, fontSize: fontSize || 24, color: color || '#333', bold: bold || false, align: 'left', opacity: 1, rotation: 0, italic: false, fontFamily: 'default', textDecoration: 'none', letterSpacing: 0, lineHeight: '', textShadow: 'none' };
        elements.push(el);
        pushHistory();
        renderAll();
    }

    function renderImagePanel() {
        var html = '<div class="panel-section"><button class="btn-upload-img" id="btnUploadImg">📷 上传图片</button></div>';
        html += '<div class="panel-section"><h4>示例图片</h4><div class="sample-images">';
        ['https://picsum.photos/400/400?random=1','https://picsum.photos/400/400?random=2','https://picsum.photos/400/400?random=3','https://picsum.photos/400/400?random=4'].forEach(function (s) {
            html += '<div class="sample-img" style="background-image:url(' + s + ')" data-src="' + s + '"></div>';
        });
        html += '</div></div>';
        panelContent.innerHTML = html;
        document.getElementById('btnUploadImg').addEventListener('click', function () { imageUpload.click(); });
        panelClickHandler = function (e) {
            var s = e.target.closest('.sample-img');
            if (s) { addImage(s.dataset.src, 50, 50, 150, 150); hidePanel(); }
        };
        panelContent.addEventListener('click', panelClickHandler);
    }

    function addImage(src, x, y, width, height) {
        var el = { id: 'el_' + (++elIdCounter), type: 'image', src: src, x: x || 50, y: y || 50, width: width || 150, height: height || 150, opacity: 1, rotation: 0, radius: 0 };
        elements.push(el);
        pushHistory();
        renderAll();
    }

    function renderStickerPanel() {
        var html = '<div class="panel-section"><h4>表情贴纸</h4><div class="sticker-grid">';
        stickers.forEach(function (s) { html += '<div class="sticker-item">' + s + '</div>'; });
        html += '</div></div>';
        panelContent.innerHTML = html;
        panelClickHandler = function (e) {
            var s = e.target.closest('.sticker-item');
            if (s) addSticker(s.textContent.trim(), 50, 50, 60, 60);
        };
        panelContent.addEventListener('click', panelClickHandler);
    }

    function addSticker(sticker, x, y, width, height) {
        var el = { id: 'el_' + (++elIdCounter), type: 'sticker', sticker: sticker, x: x || 50, y: y || 50, width: width || 60, height: height || 60, fontSize: 40, opacity: 1, rotation: 0 };
        elements.push(el);
        pushHistory();
        renderAll();
    }

    function renderShapePanel() {
        var shapes = [
            { type: 'rect', label: '矩形', icon: '▢' },
            { type: 'rect', label: '圆角矩形', icon: '▣', radius: 10 },
            { type: 'circle', label: '圆形', icon: '◯' },
            { type: 'triangle', label: '三角形', icon: '△', w: 100, h: 80 },
            { type: 'star', label: '五角星', icon: '☆', w: 80, h: 80 },
            { type: 'diamond', label: '菱形', icon: '◇', w: 80, h: 80 },
            { type: 'rect', label: '横线', icon: '—', w: 200, h: 3, isLine: true },
            { type: 'rect', label: '竖线', icon: '│', w: 3, h: 200, isLine: true }
        ];
        var html = '<div class="panel-section"><h4>基础形状</h4><div class="shape-list shape-grid-4">';
        shapes.forEach(function (s, i) {
            html += '<div class="shape-item" data-idx="' + i + '"><span class="shape-icon">' + s.icon + '</span><span class="shape-label">' + s.label + '</span></div>';
        });
        html += '</div></div><div class="panel-section"><input type="color" id="shapeColor" value="#4F46E5" class="color-picker"><span class="color-label">形状颜色</span></div>';
        panelContent.innerHTML = html;

        panelClickHandler = function (e) {
            var si = e.target.closest('.shape-item');
            if (!si) return;
            var idx = parseInt(si.dataset.idx);
            var shape = shapes[idx];
            var color = document.getElementById('shapeColor').value;
            addShape(shape.type, 50, 50, shape.w || 100, shape.h || 60, color, shape.radius || 0, shape.isLine ? 'line' : '');
            hidePanel();
        };
        panelContent.addEventListener('click', panelClickHandler);
    }

    function addShape(type, x, y, width, height, color, radius, shapeName) {
        var el = { id: 'el_' + (++elIdCounter), type: 'shape', shape: shapeName || type, x: x || 50, y: y || 50, width: width || 100, height: height || 60, color: color || '#4F46E5', radius: radius || 0, opacity: 1, rotation: 0, borderColor: '', borderWidth: 0 };
        elements.push(el);
        pushHistory();
        renderAll();
    }

    function loadTemplate(tpl) {
        if (!tpl) tpl = { canvasW: 375, canvasH: 667, bg: '#ffffff', elements: [] };
        pushHistory();
        elements = JSON.parse(JSON.stringify(tpl.elements || []));
        elements.forEach(function (el, idx) {
            if (!el.id) el.id = 'el_' + (idx + 1);
            if (el.opacity === undefined) el.opacity = 1;
            if (el.rotation === undefined) el.rotation = 0;
        });
        elIdCounter = elements.length + 1;
        canvasW = tpl.canvasW || 375;
        canvasH = tpl.canvasH || 667;
        canvas.style.background = tpl.bg || '#ffffff';
        renderAll();
    }

    function initToolbar() {
        var tabs = document.querySelectorAll('.toolbar-tab');
        tabs.forEach(function (tab) {
            tab.addEventListener('click', function () {
                tabs.forEach(function (t) { t.classList.remove('active'); });
                tab.classList.add('active');
                showPanel(tab.dataset.panel);
            });
        });
    }

    function initPanelHandle() {
        document.getElementById('panelHandle').addEventListener('click', hidePanel);
    }

    // ==================== Export ====================

    function initExport() {
        document.getElementById('btnExport').addEventListener('click', showExportModal);
        document.getElementById('btnCloseExport').addEventListener('click', function () { exportModal.classList.remove('show'); });

        document.getElementById('formatOptions').addEventListener('click', function (e) {
            var btn = e.target.closest('.format-btn');
            if (!btn) return;
            document.querySelectorAll('.format-btn').forEach(function (b) { b.classList.remove('active'); });
            btn.classList.add('active');
            exportW = parseInt(btn.dataset.w);
            exportH = parseInt(btn.dataset.h);
            document.getElementById('exportSizeInfo').textContent = '导出尺寸: ' + exportW + ' × ' + exportH;
        });

        document.getElementById('btnDownloadImg').addEventListener('click', exportImage);
        document.getElementById('btnSaveImg').addEventListener('click', saveToAlbum);

        var applyCustom = document.getElementById('btnApplyCustomSize');
        if (applyCustom) {
            applyCustom.addEventListener('click', function () {
                var cw = parseInt(document.getElementById('customW').value);
                var ch = parseInt(document.getElementById('customH').value);
                if (cw >= 100 && cw <= 4096 && ch >= 100 && ch <= 4096) {
                    exportW = cw;
                    exportH = ch;
                    document.querySelectorAll('.format-btn').forEach(function (b) { b.classList.remove('active'); });
                    document.getElementById('exportSizeInfo').textContent = '导出尺寸: ' + exportW + ' × ' + exportH;
                }
            });
        }
    }

    function showExportModal() {
        document.getElementById('exportSizeInfo').textContent = '导出尺寸: ' + exportW + ' × ' + exportH;

        var previewEl = document.getElementById('exportPreview');
        if (previewEl && typeof html2canvas !== 'undefined') {
            html2canvas(canvas, { width: canvasW, height: canvasH, scale: 0.5, backgroundColor: null }).then(function (pc) {
                previewEl.innerHTML = '';
                pc.style.width = '100%';
                pc.style.height = 'auto';
                pc.style.borderRadius = '8px';
                previewEl.appendChild(pc);
            }).catch(function () {});
        }

        exportModal.classList.add('show');
    }

    function exportImage() {
        exportModal.classList.remove('show');
        loadingOverlay.classList.add('show');
        loadingOverlay.querySelector('p').textContent = '正在生成图片...';

        setTimeout(function () {
            html2canvas(canvas, { width: exportW, height: exportH, scale: 2, backgroundColor: null }).then(function (canvasEl) {
                var link = document.createElement('a');
                link.download = 'poster_' + Date.now() + '.png';
                link.href = canvasEl.toDataURL('image/png');
                link.click();
                loadingOverlay.classList.remove('show');
            }).catch(function (err) {
                alert('导出失败: ' + err.message);
                loadingOverlay.classList.remove('show');
            });
        }, 500);
    }

    function saveToAlbum() {
        exportModal.classList.remove('show');
        loadingOverlay.classList.add('show');
        loadingOverlay.querySelector('p').textContent = '正在保存...';

        setTimeout(function () {
            html2canvas(canvas, { width: exportW, height: exportH, scale: 2, backgroundColor: null }).then(function (canvasEl) {
                loadingOverlay.classList.remove('show');
                if (navigator.share && navigator.canShare) {
                    canvasEl.toBlob(function (blob) {
                        var file = new File([blob], 'poster.png', { type: 'image/png' });
                        if (navigator.canShare({ files: [file] })) {
                            navigator.share({ files: [file], title: '海报设计' }).catch(function () {});
                            return;
                        }
                        fallbackDownload(canvasEl);
                    });
                } else {
                    fallbackDownload(canvasEl);
                }
            }).catch(function (err) {
                alert('保存失败: ' + err.message);
                loadingOverlay.classList.remove('show');
            });
        }, 500);
    }

    function fallbackDownload(canvasEl) {
        var link = document.createElement('a');
        link.download = 'poster_' + Date.now() + '.png';
        link.href = canvasEl.toDataURL('image/png');
        link.click();
    }

    // ==================== Image Upload ====================

    function initImageUpload() {
        imageUpload.addEventListener('change', function (e) {
            var file = e.target.files[0];
            if (!file) return;
            var reader = new FileReader();
            reader.onload = function (ev) { addImage(ev.target.result, 50, 50, 150, 150); };
            reader.readAsDataURL(file);
        });
        bgImageUpload.addEventListener('change', function (e) {
            var file = e.target.files[0];
            if (!file) return;
            var reader = new FileReader();
            reader.onload = function (ev) { canvas.style.background = 'url(' + ev.target.result + ') center/cover'; pushHistory(); };
            reader.readAsDataURL(file);
        });
    }

    // ==================== Save/Load ====================

    function initSaveWork() {
        document.getElementById('btnSaveWork').addEventListener('click', function () { document.getElementById('saveModal').classList.add('show'); });
        document.getElementById('btnCloseSave').addEventListener('click', function () { document.getElementById('saveModal').classList.remove('show'); });
        document.getElementById('btnConfirmSave').addEventListener('click', function () {
            var name = document.getElementById('workNameInput').value.trim() || '未命名海报';
            saveWork(name);
            alert('保存成功！');
            document.getElementById('saveModal').classList.remove('show');
            document.getElementById('workNameInput').value = '';
        });
    }

    function initShortcuts() {
        document.getElementById('btnUndo').addEventListener('click', undo);
        document.getElementById('btnRedo').addEventListener('click', redo);

        document.addEventListener('keydown', function (e) {
            if ((e.ctrlKey || e.metaKey) && e.key === 'z') { e.preventDefault(); if (e.shiftKey) redo(); else undo(); }
            if ((e.ctrlKey || e.metaKey) && e.key === 'y') { e.preventDefault(); redo(); }
            if (e.key === 'Delete' && selectedEl) { deleteElement(selectedEl); }
        });
    }

    function initCanvasSize() {
        var btn = document.getElementById('btnCanvasSize');
        if (!btn) return;
        btn.addEventListener('click', function () {
            var modal = document.getElementById('canvasSizeModal');
            if (!modal) return;
            document.getElementById('canvasWInput').value = canvasW;
            document.getElementById('canvasHInput').value = canvasH;
            modal.classList.add('show');
        });

        document.getElementById('btnCloseCanvasSize').addEventListener('click', function () {
            document.getElementById('canvasSizeModal').classList.remove('show');
        });

        document.querySelectorAll('.canvas-size-btn').forEach(function (btn) {
            btn.addEventListener('click', function () {
                canvasW = parseInt(btn.dataset.w);
                canvasH = parseInt(btn.dataset.h);
                document.getElementById('canvasWInput').value = canvasW;
                document.getElementById('canvasHInput').value = canvasH;
            });
        });

        document.getElementById('btnApplyCanvasSize').addEventListener('click', function () {
            var w = parseInt(document.getElementById('canvasWInput').value);
            var h = parseInt(document.getElementById('canvasHInput').value);
            if (w >= 100 && w <= 2000 && h >= 100 && h <= 2000) {
                canvasW = w;
                canvasH = h;
                pushHistory();
                renderAll();
                document.getElementById('canvasSizeModal').classList.remove('show');
            } else {
                alert('尺寸范围：100-2000');
            }
        });
    }

    function initTutorial() {
        document.getElementById('btnEditorHelp').addEventListener('click', function () { document.getElementById('tutorialModal').classList.add('show'); });
        document.getElementById('btnCloseTutorial').addEventListener('click', function () { document.getElementById('tutorialModal').classList.remove('show'); });
    }

    function init() {
        canvas.addEventListener('click', function (e) { if (e.target === canvas) deselectElement(); });
        document.getElementById('btnCloseProperty').addEventListener('click', hidePropertyPanel);

        initToolbar();
        initPanelHandle();
        initExport();
        initImageUpload();
        initSaveWork();
        initShortcuts();
        initTutorial();
        initCanvasSize();

        document.getElementById('btnBackHome').addEventListener('click', function () {
            HBRouter.exitEditor();
        });
    }

    return {
        init: init,
        loadTemplate: loadTemplate
    };
})();

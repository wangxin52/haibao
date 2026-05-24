(function () {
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
        '🔥','💎','🎯','🎪','🎬','🎮','🏆','⚽',
        '🐕','🦋','🌺','🌻','🎂','🍰','🧁','🍩'
    ];

    var textPresets = [
        { label: '大标题', fontSize: 40, bold: true, color: '#333333' },
        { label: '副标题', fontSize: 28, bold: true, color: '#555555' },
        { label: '正文', fontSize: 16, bold: false, color: '#666666' },
        { label: '标注文字', fontSize: 14, bold: false, color: '#999999' },
        { label: '装饰大字', fontSize: 60, bold: true, color: '#4F46E5' },
        { label: '渐变标题', fontSize: 48, bold: true, color: '#ff6b6b' }
    ];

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

        // 计算缩放比例，让画布适应屏幕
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
            dom.contentEditable = true;
            dom.textContent = el.text || '';
            dom.style.fontSize = (el.fontSize || 24) + 'px';
            dom.style.color = el.color || '#333';
            dom.style.fontWeight = el.bold ? 'bold' : 'normal';
            dom.style.textAlign = el.align || 'left';
            dom.style.textShadow = el.textShadow || 'none';
            if (el.letterSpacing) {
                dom.style.letterSpacing = el.letterSpacing + 'px';
            }
            if (el.lineHeight) {
                dom.style.lineHeight = el.lineHeight;
                dom.style.whiteSpace = 'pre-wrap';
            } else {
                dom.style.whiteSpace = 'nowrap';
            }
            dom.style.overflow = 'hidden';
            dom.style.textOverflow = 'ellipsis';

            dom.addEventListener('blur', function () {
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
        } else if (el.type === 'shape') {
            dom.classList.add('element-shape');
            dom.style.background = el.color || '#ccc';
            if (el.radius) {
                dom.style.borderRadius = el.radius + 'px';
            }
            if (el.shape === 'circle') {
                dom.style.borderRadius = '50%';
            }
            if (el.borderColor) {
                dom.style.border = (el.borderWidth || 1) + 'px solid ' + el.borderColor;
            }
            if (el.color === 'transparent' && !el.borderColor) {
                dom.style.background = 'transparent';
            }
        } else if (el.type === 'sticker') {
            dom.classList.add('element-sticker');
            dom.style.display = 'flex';
            dom.style.alignItems = 'center';
            dom.style.justifyContent = 'center';
            dom.style.fontSize = (el.fontSize || 40) + 'px';
            dom.textContent = el.sticker || '⭐';
            dom.style.userSelect = 'none';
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
        var handlesHtml = `
            <div class="resize-handle handle-tl" data-dir="tl"></div>
            <div class="resize-handle handle-tr" data-dir="tr"></div>
            <div class="resize-handle handle-bl" data-dir="bl"></div>
            <div class="resize-handle handle-br" data-dir="br"></div>
        `;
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
        dragData = {
            startX: e.clientX,
            startY: e.clientY,
            elX: el.x,
            elY: el.y
        };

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

        var newX = Math.max(0, Math.min(canvasW - (selectedEl.width || 50), dragData.elX + dx));
        var newY = Math.max(0, Math.min(canvasH - (selectedEl.height || 50), dragData.elY + dy));

        var dom = document.querySelector('.element[data-id="' + selectedEl.id + '"]');
        if (dom) {
            dom.style.left = newX + 'px';
            dom.style.top = newY + 'px';
        }

        selectedEl.x = newX;
        selectedEl.y = newY;
    }

    function stopDrag() {
        isDragging = false;
        document.removeEventListener('mousemove', onDrag);
        document.removeEventListener('mouseup', stopDrag);
        document.removeEventListener('touchmove', onDrag);
        document.removeEventListener('touchend', stopDrag);
        pushHistory();
    }

    function startResize(e, dir) {
        isResizing = true;
        dragData = {
            startX: e.clientX,
            startY: e.clientY,
            elX: selectedEl.x,
            elY: selectedEl.y,
            elW: selectedEl.width,
            elH: selectedEl.height,
            dir: dir
        };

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

        var newX = dragData.elX;
        var newY = dragData.elY;
        var newW = dragData.elW;
        var newH = dragData.elH;

        switch (dragData.dir) {
            case 'br':
                newW = Math.max(20, dragData.elW + dx);
                newH = Math.max(20, dragData.elH + dy);
                break;
            case 'tr':
                newY = Math.max(0, dragData.elY + dy);
                newW = Math.max(20, dragData.elW + dx);
                newH = Math.max(20, dragData.elH - dy);
                break;
            case 'bl':
                newX = Math.max(0, dragData.elX + dx);
                newW = Math.max(20, dragData.elW - dx);
                newH = Math.max(20, dragData.elH + dy);
                break;
            case 'tl':
                newX = Math.max(0, dragData.elX + dx);
                newY = Math.max(0, dragData.elY + dy);
                newW = Math.max(20, dragData.elW - dx);
                newH = Math.max(20, dragData.elH - dy);
                break;
        }

        newX = Math.min(newX, canvasW - newW);
        newY = Math.min(newY, canvasH - newH);

        var dom = document.querySelector('.element[data-id="' + selectedEl.id + '"]');
        if (dom) {
            dom.style.left = newX + 'px';
            dom.style.top = newY + 'px';
            dom.style.width = newW + 'px';
            dom.style.height = newH + 'px';
        }

        selectedEl.x = newX;
        selectedEl.y = newY;
        selectedEl.width = newW;
        selectedEl.height = newH;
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
        actionBar.innerHTML = `
            <button class="action-btn" id="btnCopy">复制</button>
            <button class="action-btn" id="btnDel">删除</button>
            <button class="action-btn" id="btnUp">上移</button>
            <button class="action-btn" id="btnDown">下移</button>
        `;

        document.getElementById('btnCopy').addEventListener('click', function () {
            copyElement(el);
        });

        document.getElementById('btnDel').addEventListener('click', function () {
            deleteElement(el);
        });

        document.getElementById('btnUp').addEventListener('click', function () {
            moveElementUp(el);
        });

        document.getElementById('btnDown').addEventListener('click', function () {
            moveElementDown(el);
        });

        elementActions.classList.add('show');
    }

    function hideElementActions() {
        elementActions.classList.remove('show');
    }

    function copyElement(el) {
        var copy = JSON.parse(JSON.stringify(el));
        copy.id = 'el_' + (++elIdCounter);
        elements.push(copy);
        pushHistory();
        renderAll();
    }

    function deleteElement(el) {
        var idx = elements.findIndex(function (e) { return e.id === el.id; });
        if (idx >= 0) {
            elements.splice(idx, 1);
            deselectElement();
            pushHistory();
            renderAll();
        }
    }

    function moveElementUp(el) {
        var idx = elements.findIndex(function (e) { return e.id === el.id; });
        if (idx < elements.length - 1) {
            var temp = elements[idx];
            elements[idx] = elements[idx + 1];
            elements[idx + 1] = temp;
            pushHistory();
            renderAll();
        }
    }

    function moveElementDown(el) {
        var idx = elements.findIndex(function (e) { return e.id === el.id; });
        if (idx > 0) {
            var temp = elements[idx];
            elements[idx] = elements[idx - 1];
            elements[idx - 1] = temp;
            pushHistory();
            renderAll();
        }
    }

    function showPropertyPanel(el) {
        if (el.type === 'text') {
            propertyTitle.textContent = '文字属性';
            propertyBody.innerHTML = `
                <div class="property-item">
                    <label>字号</label>
                    <input type="range" min="12" max="72" value="${el.fontSize || 24}" class="prop-fontsize">
                    <span class="prop-value">${el.fontSize || 24}px</span>
                </div>
                <div class="property-item">
                    <label>颜色</label>
                    <input type="color" value="${el.color || '#333333'}" class="prop-color">
                </div>
                <div class="property-item">
                    <label>对齐</label>
                    <div class="prop-align">
                        <button class="align-btn ${el.align === 'left' || !el.align ? 'active' : ''}" data-align="left">左</button>
                        <button class="align-btn ${el.align === 'center' ? 'active' : ''}" data-align="center">中</button>
                        <button class="align-btn ${el.align === 'right' ? 'active' : ''}" data-align="right">右</button>
                    </div>
                </div>
                <div class="property-item">
                    <label>加粗</label>
                    <input type="checkbox" ${el.bold ? 'checked' : ''} class="prop-bold">
                </div>
            `;

            bindPropertyEvents(el);
        } else if (el.type === 'shape') {
            propertyTitle.textContent = '形状属性';
            propertyBody.innerHTML = `
                <div class="property-item">
                    <label>颜色</label>
                    <input type="color" value="${el.color || '#cccccc'}" class="prop-color">
                </div>
                <div class="property-item">
                    <label>圆角</label>
                    <input type="range" min="0" max="50" value="${el.radius || 0}" class="prop-radius">
                    <span class="prop-value">${el.radius || 0}px</span>
                </div>
            `;

            bindPropertyEvents(el);
        }

        propertyPanel.classList.add('show');
    }

    function hidePropertyPanel() {
        propertyPanel.classList.remove('show');
    }

    function bindPropertyEvents(el) {
        var fontSize = propertyBody.querySelector('.prop-fontsize');
        var color = propertyBody.querySelector('.prop-color');
        var bold = propertyBody.querySelector('.prop-bold');
        var alignBtns = propertyBody.querySelectorAll('.align-btn');
        var radius = propertyBody.querySelector('.prop-radius');

        if (fontSize) {
            fontSize.addEventListener('input', function () {
                var val = parseInt(this.value);
                el.fontSize = val;
                propertyBody.querySelector('.prop-value').textContent = val + 'px';
                updateElementDom(el);
                pushHistory();
            });
        }

        if (color) {
            color.addEventListener('input', function () {
                el.color = this.value;
                updateElementDom(el);
                pushHistory();
            });
        }

        if (bold) {
            bold.addEventListener('change', function () {
                el.bold = this.checked;
                updateElementDom(el);
                pushHistory();
            });
        }

        if (alignBtns.length > 0) {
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

        if (radius) {
            radius.addEventListener('input', function () {
                var val = parseInt(this.value);
                el.radius = val;
                propertyBody.querySelector('.prop-value').textContent = val + 'px';
                updateElementDom(el);
                pushHistory();
            });
        }
    }

    function updateElementDom(el) {
        var dom = document.querySelector('.element[data-id="' + el.id + '"]');
        if (!dom) return;

        if (el.type === 'text') {
            dom.style.fontSize = el.fontSize + 'px';
            dom.style.color = el.color;
            dom.style.fontWeight = el.bold ? 'bold' : 'normal';
            dom.style.textAlign = el.align;
        } else if (el.type === 'shape') {
            dom.style.background = el.color;
            dom.style.borderRadius = el.radius + 'px';
        }
    }

    var panelClickHandler = null;

    function showPanel(type) {
        if (currentPanelType === type && panelOpen) {
            hidePanel();
            return;
        }

        currentPanelType = type;
        panelOpen = true;

        // 移除旧的事件监听器
        if (panelClickHandler) {
            panelContent.removeEventListener('click', panelClickHandler);
            panelClickHandler = null;
        }

        switch (type) {
            case 'template':
                renderTemplatePanel();
                break;
            case 'background':
                renderBackgroundPanel();
                break;
            case 'text':
                renderTextPanel();
                break;
            case 'image':
                renderImagePanel();
                break;
            case 'sticker':
                renderStickerPanel();
                break;
            case 'shape':
                renderShapePanel();
                break;
        }

        editorPanel.classList.add('show');
    }

    function hidePanel() {
        panelOpen = false;
        editorPanel.classList.remove('show');
    }

    function renderTemplatePanel() {
        var html = '<div class="panel-section"><h4>选择模板</h4>';
        html += '<div class="template-list">';
        TemplateData.templates.slice(0, 12).forEach(function (tpl) {
            html += '<div class="template-item" data-id="' + tpl.id + '">';
            html += '<div class="template-thumb" style="background:' + (tpl.bg || '#f5f5f5') + ';">';
            html += renderTemplateThumb(tpl);
            html += '</div>';
            html += '<div class="template-name">' + tpl.name + '</div>';
            html += '</div>';
        });
        html += '</div></div>';

        panelContent.innerHTML = html;

        panelClickHandler = function (e) {
            var item = e.target.closest('.template-item');
            if (!item) return;
            var tpl = TemplateData.templates.find(function (t) { return t.id === item.dataset.id; });
            if (tpl) {
                loadTemplate(tpl);
                hidePanel();
            }
        };
        panelContent.addEventListener('click', panelClickHandler);
    }

    function renderTemplateThumb(tpl) {
        if (!tpl.elements) return '';
        var html = '';
        tpl.elements.slice(0, 3).forEach(function (el) {
            if (el.type === 'text') {
                html += '<div style="position:absolute;left:' + (el.x * 0.3) + 'px;top:' + (el.y * 0.3) + 'px;width:' + (el.width * 0.3) + 'px;font-size:' + ((el.fontSize || 16) * 0.3) + 'px;color:' + (el.color || '#333') + ';font-weight:' + (el.bold ? 'bold' : 'normal') + ';">';
                html += el.text;
                html += '</div>';
            } else if (el.type === 'shape') {
                html += '<div style="position:absolute;left:' + (el.x * 0.3) + 'px;top:' + (el.y * 0.3) + 'px;width:' + (el.width * 0.3) + 'px;height:' + (el.height * 0.3) + 'px;background:' + (el.color || '#ccc') + ';border-radius:' + (el.radius * 0.3 || 0) + 'px;"></div>';
            }
        });
        return html;
    }

    function renderBackgroundPanel() {
        var html = '<div class="panel-section"><h4>纯色背景</h4><div class="color-grid">';
        bgColors.forEach(function (color) {
            html += '<div class="color-chip" style="background:' + color + '" data-color="' + color + '"></div>';
        });
        html += '</div></div>';

        html += '<div class="panel-section"><h4>渐变背景</h4><div class="gradient-grid">';
        bgGradients.forEach(function (grad) {
            html += '<div class="gradient-chip" style="background:' + grad + '" data-gradient="' + grad + '"></div>';
        });
        html += '</div></div>';

        html += '<div class="panel-section">';
        html += '<button class="btn-upload-bg" id="btnUploadBg">上传背景图片</button>';
        html += '</div>';

        panelContent.innerHTML = html;

        panelClickHandler = function (e) {
            var colorChip = e.target.closest('.color-chip');
            if (colorChip) {
                canvas.style.background = colorChip.dataset.color;
                pushHistory();
                return;
            }

            var gradChip = e.target.closest('.gradient-chip');
            if (gradChip) {
                canvas.style.background = gradChip.dataset.gradient;
                pushHistory();
                return;
            }
        };
        panelContent.addEventListener('click', panelClickHandler);

        document.getElementById('btnUploadBg').addEventListener('click', function () {
            bgImageUpload.click();
        });
    }

    function renderTextPanel() {
        var html = '<div class="panel-section"><h4>文字预设</h4><div class="preset-list">';
        textPresets.forEach(function (preset, idx) {
            html += '<div class="preset-item" data-idx="' + idx + '" style="font-size:' + preset.fontSize + 'px;color:' + preset.color + ';font-weight:' + (preset.bold ? 'bold' : 'normal') + ';">';
            html += preset.label;
            html += '</div>';
        });
        html += '</div></div>';

        html += '<div class="panel-section">';
        html += '<input type="text" id="textInput" placeholder="输入文字内容" class="text-input">';
        html += '<button class="btn-add-text" id="btnAddText">添加文字</button>';
        html += '</div>';

        panelContent.innerHTML = html;

        panelClickHandler = function (e) {
            var preset = e.target.closest('.preset-item');
            if (preset) {
                var idx = parseInt(preset.dataset.idx);
                var p = textPresets[idx];
                addText(p.label, 100, 150, p.fontSize, p.color, p.bold);
                hidePanel();
            }
        };
        panelContent.addEventListener('click', panelClickHandler);

        document.getElementById('btnAddText').addEventListener('click', function () {
            var text = document.getElementById('textInput').value || '双击编辑文字';
            addText(text, 50, 100, 28, '#333', false);
            hidePanel();
        });
    }

    function addText(text, x, y, fontSize, color, bold) {
        var el = {
            id: 'el_' + (++elIdCounter),
            type: 'text',
            text: text,
            x: x || 50,
            y: y || 100,
            width: 200,
            height: fontSize + 10,
            fontSize: fontSize || 24,
            color: color || '#333',
            bold: bold || false,
            align: 'left'
        };
        elements.push(el);
        pushHistory();
        renderAll();
    }

    function renderImagePanel() {
        var html = '<div class="panel-section">';
        html += '<button class="btn-upload-img" id="btnUploadImg">📷 上传图片</button>';
        html += '</div>';

        html += '<div class="panel-section"><h4>示例图片</h4>';
        html += '<div class="sample-images">';
        var samples = [
            'https://picsum.photos/400/400?random=1',
            'https://picsum.photos/400/400?random=2',
            'https://picsum.photos/400/400?random=3',
            'https://picsum.photos/400/400?random=4'
        ];
        samples.forEach(function (src, idx) {
            html += '<div class="sample-img" style="background-image:url(' + src + ')" data-src="' + src + '"></div>';
        });
        html += '</div></div>';

        panelContent.innerHTML = html;

        document.getElementById('btnUploadImg').addEventListener('click', function () {
            imageUpload.click();
        });

        panelClickHandler = function (e) {
            var sample = e.target.closest('.sample-img');
            if (sample) {
                addImage(sample.dataset.src, 50, 50, 150, 150);
                hidePanel();
            }
        };
        panelContent.addEventListener('click', panelClickHandler);
    }

    function addImage(src, x, y, width, height) {
        var el = {
            id: 'el_' + (++elIdCounter),
            type: 'image',
            src: src,
            x: x || 50,
            y: y || 50,
            width: width || 150,
            height: height || 150
        };
        elements.push(el);
        pushHistory();
        renderAll();
    }

    function renderStickerPanel() {
        var html = '<div class="panel-section"><h4>表情贴纸</h4><div class="sticker-grid">';
        stickers.forEach(function (sticker) {
            html += '<div class="sticker-item">' + sticker + '</div>';
        });
        html += '</div></div>';

        panelContent.innerHTML = html;

        panelClickHandler = function (e) {
            var sticker = e.target.closest('.sticker-item');
            if (sticker) {
                addSticker(sticker.textContent.trim(), 50, 50, 60, 60);
            }
        };
        panelContent.addEventListener('click', panelClickHandler);
    }

    function addSticker(sticker, x, y, width, height) {
        var el = {
            id: 'el_' + (++elIdCounter),
            type: 'sticker',
            sticker: sticker,
            x: x || 50,
            y: y || 50,
            width: width || 60,
            height: height || 60,
            fontSize: 40
        };
        elements.push(el);
        pushHistory();
        renderAll();
    }

    function renderShapePanel() {
        var html = '<div class="panel-section"><h4>基础形状</h4><div class="shape-list">';
        var shapes = [
            { type: 'rect', label: '矩形', icon: '▢' },
            { type: 'circle', label: '圆形', icon: '◯' },
            { type: 'rect', label: '圆角矩形', icon: '▣', radius: 10 }
        ];
        shapes.forEach(function (shape, idx) {
            html += '<div class="shape-item" data-idx="' + idx + '">';
            html += '<span class="shape-icon">' + shape.icon + '</span>';
            html += '<span class="shape-label">' + shape.label + '</span>';
            html += '</div>';
        });
        html += '</div></div>';

        html += '<div class="panel-section">';
        html += '<input type="color" id="shapeColor" value="#4F46E5" class="color-picker">';
        html += '<span class="color-label">形状颜色</span>';
        html += '</div>';

        panelContent.innerHTML = html;

        panelClickHandler = function (e) {
            var shapeItem = e.target.closest('.shape-item');
            if (!shapeItem) return;

            var idx = parseInt(shapeItem.dataset.idx);
            var shape = shapes[idx];
            var color = document.getElementById('shapeColor').value;

            addShape(shape.type, 50, 50, 100, 60, color, shape.radius || 0);
            hidePanel();
        };
        panelContent.addEventListener('click', panelClickHandler);
    }

    function addShape(type, x, y, width, height, color, radius) {
        var el = {
            id: 'el_' + (++elIdCounter),
            type: 'shape',
            shape: type,
            x: x || 50,
            y: y || 50,
            width: width || 100,
            height: height || 60,
            color: color || '#4F46E5',
            radius: radius || 0
        };
        elements.push(el);
        pushHistory();
        renderAll();
    }

    function loadTemplate(tpl) {
        pushHistory();
        elements = JSON.parse(JSON.stringify(tpl.elements));
        // 为没有id的元素分配id
        elements.forEach(function (el, idx) {
            if (!el.id) {
                el.id = 'el_' + (idx + 1);
            }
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
        var handle = document.getElementById('panelHandle');
        handle.addEventListener('click', function () {
            hidePanel();
        });
    }

    function initExport() {
        document.getElementById('btnExport').addEventListener('click', function () {
            showExportModal();
        });

        document.getElementById('btnCloseExport').addEventListener('click', function () {
            exportModal.classList.remove('show');
        });

        document.getElementById('formatOptions').addEventListener('click', function (e) {
            var btn = e.target.closest('.format-btn');
            if (!btn) return;
            document.querySelectorAll('.format-btn').forEach(function (b) { b.classList.remove('active'); });
            btn.classList.add('active');
            exportW = parseInt(btn.dataset.w);
            exportH = parseInt(btn.dataset.h);
            document.getElementById('exportSizeInfo').textContent = '导出尺寸: ' + exportW + ' × ' + exportH;
        });

        document.getElementById('btnDownloadImg').addEventListener('click', function () {
            exportImage();
        });

        document.getElementById('btnSaveImg').addEventListener('click', function () {
            exportImage();
        });
    }

    function showExportModal() {
        document.getElementById('exportSizeInfo').textContent = '导出尺寸: ' + exportW + ' × ' + exportH;
        exportModal.classList.add('show');
    }

    function exportImage() {
        exportModal.classList.remove('show');
        loadingOverlay.classList.add('show');
        loadingOverlay.querySelector('p').textContent = '正在生成图片...';

        setTimeout(function () {
            html2canvas(canvas, {
                width: exportW,
                height: exportH,
                scale: 2,
                backgroundColor: null
            }).then(function (canvasEl) {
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

    function initImageUpload() {
        imageUpload.addEventListener('change', function (e) {
            var file = e.target.files[0];
            if (!file) return;

            var reader = new FileReader();
            reader.onload = function (e) {
                addImage(e.target.result, 50, 50, 150, 150);
            };
            reader.readAsDataURL(file);
        });

        bgImageUpload.addEventListener('change', function (e) {
            var file = e.target.files[0];
            if (!file) return;

            var reader = new FileReader();
            reader.onload = function (e) {
                canvas.style.background = 'url(' + e.target.result + ') center/cover';
                pushHistory();
            };
            reader.readAsDataURL(file);
        });
    }

    function initSaveWork() {
        document.getElementById('btnSaveWork').addEventListener('click', function () {
            document.getElementById('saveModal').classList.add('show');
        });

        document.getElementById('btnCloseSave').addEventListener('click', function () {
            document.getElementById('saveModal').classList.remove('show');
        });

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
            if ((e.ctrlKey || e.metaKey) && e.key === 'z') {
                e.preventDefault();
                if (e.shiftKey) {
                    redo();
                } else {
                    undo();
                }
            }
            if ((e.ctrlKey || e.metaKey) && e.key === 'y') {
                e.preventDefault();
                redo();
            }
            if (e.key === 'Delete' && selectedEl) {
                deleteElement(selectedEl);
            }
        });
    }

    function loadTemplateFromUrl() {
        var urlParams = new URLSearchParams(window.location.search);
        var hasTpl = urlParams.get('tpl');
        if (hasTpl) {
            try {
                var tplStr = localStorage.getItem(HBConfig.STORAGE_KEYS.editTemplate);
                if (tplStr) {
                    var tpl = JSON.parse(tplStr);
                    localStorage.removeItem(HBConfig.STORAGE_KEYS.editTemplate);
                    if (tpl) {
                        loadTemplate(tpl);
                        return;
                    }
                }
            } catch (e) {
                console.error('Failed to load template:', e);
            }
        }

        // 兼容旧的URL参数方式
        var templateStr = urlParams.get('template');
        if (templateStr) {
            try {
                var tpl2 = JSON.parse(decodeURIComponent(templateStr));
                if (tpl2) {
                    loadTemplate(tpl2);
                    return;
                }
            } catch (e) {
                console.error('Failed to load template from URL:', e);
            }
        }

        loadTemplate({
            canvasW: 375,
            canvasH: 667,
            bg: '#ffffff',
            elements: []
        });
    }

    function initTutorial() {
        document.getElementById('btnEditorHelp').addEventListener('click', function () {
            document.getElementById('tutorialModal').classList.add('show');
        });

        document.getElementById('btnCloseTutorial').addEventListener('click', function () {
            document.getElementById('tutorialModal').classList.remove('show');
        });
    }

    function init() {
        canvas.addEventListener('click', function (e) {
            if (e.target === canvas) {
                deselectElement();
            }
        });

        // 关闭属性面板
        document.getElementById('btnCloseProperty').addEventListener('click', function () {
            hidePropertyPanel();
        });

        initToolbar();
        initPanelHandle();
        initExport();
        initImageUpload();
        initSaveWork();
        initShortcuts();
        initTutorial();
        loadTemplateFromUrl();

        document.getElementById('btnBackHome').addEventListener('click', function () {
            window.location.href = 'index.html';
        });

        pushHistory();
    }

    document.addEventListener('DOMContentLoaded', init);
})();
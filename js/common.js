var HBCommon = (function () {

    var aiStyle = 'business';
    var aiColor = 'auto';

    function openEditor(tpl) {
        HBRouter.enterEditor(tpl || null);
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
                HBRouter.navigateTo(page);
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
    }

    function initCreateModal() {
        var createModal = document.getElementById('createModal');
        if (!createModal) return;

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
                document.getElementById('aiGenerateModal').classList.add('show');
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
                document.getElementById('hotSyncModal').classList.add('show');
            }, 300);
        });

        if (createTemplate) createTemplate.addEventListener('click', function () {
            createModal.classList.remove('show');
            setTimeout(function () {
                createModal.style.display = 'none';
                HBRouter.navigateTo('categories');
            }, 300);
        });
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
                    openEditor(tpl);
                }, function (errMsg) {
                    loadingOverlay.classList.remove('show');
                    if (errMsg.indexOf('API Key') >= 0 || errMsg.indexOf('设置') >= 0) {
                        alert(errMsg + '\n\n点击确定打开设置');
                        document.getElementById('settingsModal').classList.add('show');
                    } else {
                        alert('AI生成失败: ' + errMsg + '\n\n将使用本地智能生成');
                        var fallback = HBAI.generateTemplate(text, aiStyle, aiColor);
                        aiModal.classList.remove('show');
                        openEditor(fallback);
                    }
                });
            } else {
                var tpl = HBAI.generateTemplate(text, aiStyle, aiColor);
                aiModal.classList.remove('show');
                openEditor(tpl);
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
                    openEditor(tpl);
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
            if (errMsg.indexOf('API Key') >= 0 || errMsg.indexOf('设置') >= 0) {
                grid.innerHTML = '<div class="hot-loading">' + errMsg + '<br><br>请先在⚙️设置中配置API Key</div>';
            } else {
                grid.innerHTML = '<div class="hot-loading">搜索失败: ' + errMsg + '</div>';
            }
        });
    }

    function initTutorialModal() {
        document.getElementById('btnCloseTutorial').addEventListener('click', function () {
            document.getElementById('tutorialModal').classList.remove('show');
        });
    }

    function initSharedModals() {
        initCreateModal();
        initSettingsModal();
        initAIModal();
        initHotModal();
        initTutorialModal();

        document.getElementById('btnViewAll').addEventListener('click', function () {
            HBRouter.navigateTo('categories');
        });

        document.addEventListener('click', function (e) {
            if (e.target.classList.contains('modal')) {
                e.target.classList.remove('show');
            }
        });
    }

    return {
        openEditor: openEditor,
        getThumbBg: getThumbBg,
        renderThumbElements: renderThumbElements,
        initBottomNav: initBottomNav,
        initSharedModals: initSharedModals
    };
})();

var HBRouter = (function () {
    var currentPage = 'home';
    var previousPage = 'home';
    var initialized = {};

    var tabPages = ['home', 'categories', 'works', 'mine'];
    var pageInits = {
        home: function () { if (window.HBHome) HBHome.init(); },
        categories: function () { if (window.HBCategories) HBCategories.init(); },
        works: function () { if (window.HBWorks) HBWorks.init(); },
        mine: function () { if (window.HBMine) HBMine.init(); }
    };

    function navigateTo(page) {
        if (page === currentPage && page !== 'editor') return;
        if (tabPages.indexOf(page) < 0) return;

        previousPage = currentPage;
        currentPage = page;

        tabPages.forEach(function (p) {
            var el = document.getElementById('page' + p.charAt(0).toUpperCase() + p.slice(1));
            if (el) el.style.display = p === page ? '' : 'none';
        });

        document.getElementById('pageEditor').style.display = 'none';
        showBottomNav(true);

        document.querySelectorAll('.bottom-nav .nav-item').forEach(function (item) {
            item.classList.toggle('active', item.dataset.page === page);
        });

        if (!initialized[page] && pageInits[page]) {
            pageInits[page]();
            initialized[page] = true;
        }

        if (page === 'works' && window.HBWorks && HBWorks.refresh) HBWorks.refresh();
        if (page === 'mine' && window.HBMine && HBMine.refresh) HBMine.refresh();
    }

    function enterEditor(tpl) {
        previousPage = currentPage;
        currentPage = 'editor';

        tabPages.forEach(function (p) {
            var el = document.getElementById('page' + p.charAt(0).toUpperCase() + p.slice(1));
            if (el) el.style.display = 'none';
        });

        document.getElementById('pageEditor').style.display = '';
        showBottomNav(false);

        if (window.HBEditor) {
            if (!initialized['editor']) {
                HBEditor.init();
                initialized['editor'] = true;
            }
            HBEditor.loadTemplate(tpl || { canvasW: 375, canvasH: 667, bg: '#ffffff', elements: [] });
        }
    }

    function exitEditor() {
        navigateTo(previousPage === 'editor' ? 'home' : previousPage);
    }

    function showBottomNav(show) {
        var nav = document.getElementById('bottomNav');
        if (nav) nav.style.display = show ? '' : 'none';
    }

    function init() {
        tabPages.forEach(function (p) {
            var el = document.getElementById('page' + p.charAt(0).toUpperCase() + p.slice(1));
            if (el) el.style.display = p === 'home' ? '' : 'none';
        });
        document.getElementById('pageEditor').style.display = 'none';

        HBCommon.initBottomNav();
        HBCommon.initSharedModals();

        navigateTo('home');
    }

    return {
        navigateTo: navigateTo,
        enterEditor: enterEditor,
        exitEditor: exitEditor,
        init: init
    };
})();

document.addEventListener('DOMContentLoaded', function () {
    HBRouter.init();
});

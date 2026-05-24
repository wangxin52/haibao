/**
 * 海报设计大师 - 全局配置
 * 所有公共常量集中管理
 */
var HBConfig = {
    // DeepSeek API 默认配置
    DEFAULT_API_KEY: 'sk-9811cd1553914c9a99eee8fc51cdc4c7',
    DEFAULT_API_BASE: 'https://api.deepseek.com',
    DEFAULT_MODEL: 'deepseek-chat',

    // localStorage 键名
    STORAGE_KEYS: {
        settings: 'hbSettings',
        works: 'hbWorks',
        usageTotal: 'hbUsageTotal',
        usageTokens: 'hbUsageTokens',
        usageHistory: 'hbUsageHistory',
        editTemplate: 'hbEditTemplate',
        firstVisit: 'hbFirstVisit'
    },

    // 画布默认尺寸
    CANVAS_WIDTH: 375,
    CANVAS_HEIGHT: 667,

    // 导出尺寸
    EXPORT_SIZES: [
        { label: '手机海报', w: 750, h: 1334 },
        { label: '高清海报', w: 1080, h: 1920 },
        { label: '标准', w: 375, h: 667 }
    ]
};

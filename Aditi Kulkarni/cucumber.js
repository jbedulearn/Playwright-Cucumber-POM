const htmlReport = process.env.CUCUMBER_REPORT || 'reports/cucumber-report.html';

module.exports = {
    default: {
        paths: ['BDD/features/**/*.feature'],
        require: [
            'BDD/StepDefinitions/**/*.js',
            'BDD/Hooks/**/*.js'
        ],
        format: [
            'progress',
            `html:${htmlReport}`
        ],
        retry: 1,
    },
    ebook: {
        paths: ['BDD/features/Ebook.feature'],
        require: [
            'BDD/StepDefinitions/EbookSteps.js',
            'BDD/Hooks/Ebook.js'
        ],
        format: [
            'progress',
            `html:${htmlReport}`
        ],
        retry: 1,
    },
    visible: {
        paths: ['BDD/features/VisibleAccessible.feature'],
        require: [
            'BDD/StepDefinitions/VisibleAccessibleSteps.js',
            'BDD/Hooks/VisibleAccessible.js'
        ],
        format: [
            'progress',
            `html:${htmlReport}`
        ],
        retry: 1,
    },
    category: {
        paths: ['BDD/features/ResourcesCategory.feature'],
        require: [
            'BDD/StepDefinitions/ResourcesCategorySteps.js',
            'BDD/Hooks/ResourcesCategory.js'
        ],
        format: [
            'progress',
            `html:${htmlReport}`
        ],
        retry: 1,
    },
    community: {
        paths: ['BDD/features/ResourcesCommunity.feature'],
        require: [
            'BDD/StepDefinitions/ResourcesCommunitySteps.js',
            'BDD/Hooks/ResourcesCommunity.js'
        ],
        format: [
            'progress',
            `html:${htmlReport}`
        ],
        retry: 1,
    },
    s5: {
        paths: ['BDD/features/Resources_S5.feature'],
        require: [
            'BDD/StepDefinitions/Resources_S5_Steps.js',
            'BDD/Hooks/Resources_S5.js'
        ],
        format: [
            'progress',
            `html:${htmlReport}`
        ],
        retry: 1,
    },
    s6: {
        paths: ['BDD/features/Resources_S6.feature'],
        require: [
            'BDD/StepDefinitions/Resources_S6_Steps.js',
            'BDD/Hooks/Resources_S6.js'
        ],
        format: [
            'progress',
            `html:${htmlReport}`
        ],
        retry: 1,
    },
};
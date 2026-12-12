module.exports = {
    default: {
        paths: ['BDD/features/**/*.feature'],
        require: [
            'BDD/StepDefinitions/**/*.js',
            'BDD/Hooks/**/*.js'
        ],
        format: [
            'progress',
            'html:reports/cucumber-report.html'
        ],
    },
};

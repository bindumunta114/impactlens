const { analyzeJavaFile } = require('./javaAnalyzer');

const analyzers = {
    java: analyzeJavaFile
};

function getAnalyzer(language) {
    return analyzers[language];
}

module.exports = {
    getAnalyzer
};
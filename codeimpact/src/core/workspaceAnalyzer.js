
const vscode = require('vscode');

const { scanWorkspace } = require('./workspaceScanner');
const { detectLanguage } = require('./languageDetector');
const { getAnalyzer } = require('../analyzers/analyzerRegistry');
const { resolveJavaImport } = require('./javaDependencyResolver');

async function analyzeWorkspace() {
    const files = await scanWorkspace();
    const results = [];

    // Use all workspace folders rather than assuming there is only one.
    const workspaceFolders = vscode.workspace.workspaceFolders || [];

    for (const file of files) {
        const language = detectLanguage(file.path);
        const analyzer = getAnalyzer(language);

        if (!analyzer) {
            results.push({
                ...file,
                language
            });
            continue;
        }

        const document = await vscode.workspace.openTextDocument(file.uri);

        const result = analyzer(file.path, document.getText());

        if (language === 'java') {
            const resolvedDependencies = [];

            for (const dependency of result.dependencies || []) {
                for (const folder of workspaceFolders) {
                    const resolvedPath = resolveJavaImport(
                        dependency,
                        folder.uri.fsPath
                    );

                    if (resolvedPath) {
                        resolvedDependencies.push(resolvedPath);
                        break;
                    }
                }
            }

            result.dependencies = [...new Set(resolvedDependencies)];
        }

        results.push(result);
    }

    return results;
}

module.exports = {
    analyzeWorkspace
};

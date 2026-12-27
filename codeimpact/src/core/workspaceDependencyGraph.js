
const path = require('path');

const { analyzeWorkspace } = require('./workspaceAnalyzer');
const { DependencyGraph } = require('./dependencyGraph');

/**
 * Normalize file paths for reliable comparison across platforms.
 */
function normalizePath(filePath) {
    return path.resolve(filePath).toLowerCase();
}

/**
 * Builds a dependency graph from the currently opened workspace.
 */
async function buildWorkspaceDependencyGraph() {
    const files = await analyzeWorkspace();
    const graph = new DependencyGraph();

    const workspacePaths = new Set();

    // Add every analyzed workspace file.
    for (const file of files) {
        const filePath = file.filePath || file.path;

        if (!filePath) {
            continue;
        }

        graph.addFile(filePath);
        workspacePaths.add(normalizePath(filePath));
    }

    // Connect files to dependencies that exist in this workspace.
    for (const file of files) {
        const filePath = file.filePath || file.path;

        if (!filePath) {
            continue;
        }

        for (const dependency of file.dependencies || []) {
            if (typeof dependency !== 'string') {
                continue;
            }

            const normalizedDependency = normalizePath(dependency);

            if (workspacePaths.has(normalizedDependency)) {
                graph.addDependency(filePath, dependency);
            }
        }
    }

    return graph;
}

module.exports = {
    buildWorkspaceDependencyGraph
};

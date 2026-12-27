
const path = require('path');

const { buildWorkspaceDependencyGraph } =
    require('./workspaceDependencyGraph');

const { findImpact } = require('./impactAnalyzer');

/**
 * Finds files affected by a changed file in the user's workspace.
 */
async function analyzeWorkspaceImpact(changedFilePath) {
    if (!changedFilePath) {
        throw new Error('Please select a file to analyze.');
    }

    const graph = await buildWorkspaceDependencyGraph();

    // Resolve relative paths and normalize separators.
    const normalizedPath = path.resolve(changedFilePath);

    return findImpact(graph, normalizedPath);
}

module.exports = {
    analyzeWorkspaceImpact
};
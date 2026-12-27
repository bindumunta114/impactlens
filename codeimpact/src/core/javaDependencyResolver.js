const path = require('path');
const fs = require('fs');

function resolveJavaImport(importText, workspaceRoot) {

    const match = importText.match(
        /^import\s+([\w.]+);$/
    );

    if (!match) {
        return null;
    }

    const classPath = match[1]
        .replace(/\./g, path.sep);

    const filePath = path.join(
        workspaceRoot,
        `${classPath}.java`
    );

    if (fs.existsSync(filePath)) {
        return filePath;
    }

    return null;
}

module.exports = {
    resolveJavaImport
};
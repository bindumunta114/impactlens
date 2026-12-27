const Parser = require('tree-sitter');
const Java = require('tree-sitter-java');

const parser = new Parser();
parser.setLanguage(Java);

function analyzeJavaFile(filePath, sourceCode) {
    const tree = parser.parse(sourceCode);

    const result = {
        filePath,
        language: 'java',
        symbols: [],
        dependencies: [],
        references: []
    };

    walkTree(tree.rootNode, result);

    return result;
}

function walkTree(node, result) {

    // Find Java classes
    if (node.type === 'class_declaration') {
        const nameNode = node.childForFieldName('name');

        if (nameNode) {
            result.symbols.push({
                type: 'class',
                name: nameNode.text
            });
        }
    }

    // Find Java interfaces
    if (node.type === 'interface_declaration') {
        const nameNode = node.childForFieldName('name');

        if (nameNode) {
            result.symbols.push({
                type: 'interface',
                name: nameNode.text
            });
        }
    }

    // Find Java methods
    if (node.type === 'method_declaration') {
        const nameNode = node.childForFieldName('name');

        if (nameNode) {
            result.symbols.push({
                type: 'method',
                name: nameNode.text
            });
        }
    }

    // Find Java imports
    if (node.type === 'import_declaration') {
        const importText = node.text.trim();

        result.dependencies.push(importText);
    }

    // Continue through child nodes
    for (const child of node.namedChildren) {
        walkTree(child, result);
    }
}

module.exports = {
    analyzeJavaFile
};
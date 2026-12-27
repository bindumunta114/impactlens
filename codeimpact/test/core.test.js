const assert = require('assert');
const { describe, it } = require('mocha');
const vscode = require('vscode');

const {
    analyzeWorkspace
} = require('../src/core/workspaceAnalyzer');

const {
    DependencyGraph
} = require('../src/core/dependencyGraph');

const {
    findImpact
} = require('../src/core/impactAnalyzer');

const {
    analyzeJavaFile
} = require('../src/analyzers/javaAnalyzer');


describe('Dependency Graph and Impact Analyzer', function () {

    it('should parse Java using Tree-sitter', function () {

        const sourceCode = `
            import java.util.List;

            public class UserService {

                public void getUser() {
                    System.out.println("Hello");
                }
            }
        `;

        const result = analyzeJavaFile(
            'UserService.java',
            sourceCode
        );

        assert.strictEqual(
            result.language,
            'java'
        );

        assert.ok(
            result.symbols.some(
                symbol =>
                    symbol.type === 'class' &&
                    symbol.name === 'UserService'
            )
        );

        assert.ok(
            result.symbols.some(
                symbol =>
                    symbol.type === 'method' &&
                    symbol.name === 'getUser'
            )
        );

        assert.ok(
            result.dependencies.includes(
                'import java.util.List;'
            )
        );
    });


    it('should find direct and indirect affected files', function () {

        const graph = new DependencyGraph();

        graph.addDependency(
            'service.py',
            'database.py'
        );

        graph.addDependency(
            'app.py',
            'service.py'
        );

        const result = findImpact(
            graph,
            'database.py'
        );

        assert.deepStrictEqual(
            result.affectedFiles,
            [
                'service.py',
                'app.py'
            ]
        );
    });


    it('should detect languages in workspace files', async function () {

        const workspaceFolder = vscode.workspace.workspaceFolders;

        assert.ok(workspaceFolder);

        const files = await analyzeWorkspace();

        assert.ok(Array.isArray(files));

        for (const file of files) {
            assert.ok(file.language);
        }
    });


    it('should detect Java imports as dependencies', function () {

        const sourceCode = `
            import com.example.DatabaseService;

            public class UserService {

                public void getUser() {
                    DatabaseService database = new DatabaseService();
                }
            }
        `;

        const result = analyzeJavaFile(
            'UserService.java',
            sourceCode
        );

        assert.ok(
            result.dependencies.includes(
                'import com.example.DatabaseService;'
            )
        );
    });
        it('should add Java dependencies to the dependency graph', function () {

        const sourceCode = `
            import com.example.DatabaseService;

            public class UserService {

                public void getUser() {
                    DatabaseService database =
                        new DatabaseService();
                }
            }
        `;

        const result = analyzeJavaFile(
            'UserService.java',
            sourceCode
        );

        const graph = new DependencyGraph();

        graph.addFile(result.filePath);

        for (const dependency of result.dependencies) {
            graph.addDependency(
                result.filePath,
                dependency
            );
        }

        assert.ok(
            graph.getDependencies('UserService.java').includes(
                'import com.example.DatabaseService;'
            )
        );
    });
        it('should find impacted Java files', function () {

        const graph = new DependencyGraph();

        graph.addDependency(
            'UserService.java',
            'DatabaseService.java'
        );

        graph.addDependency(
            'Application.java',
            'UserService.java'
        );

        const result = findImpact(
            graph,
            'DatabaseService.java'
        );

        assert.deepStrictEqual(
            result.affectedFiles,
            [
                'UserService.java',
                'Application.java'
            ]
        );
    });

});
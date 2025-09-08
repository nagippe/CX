/**
 * CX言語 ASTノード定義
 * 44言語を統合したASTノード体系
 */

/**
 * ベースASTノードクラス
 */
class ASTNode {
    constructor() {
        this.location = null;
        this.typeInfo = null;
        this.languageMode = null;
    }

    accept(visitor) {
        const methodName = `visit${this.constructor.name}`;
        if (typeof visitor[methodName] === 'function') {
            return visitor[methodName](this);
        }
        throw new Error(`Visitor method ${methodName} not found`);
    }

    setLocation(line, column, file) {
        this.location = { line, column, file };
        return this;
    }

    setTypeInfo(type) {
        this.typeInfo = type;
        return this;
    }

    setLanguageMode(mode) {
        this.languageMode = mode;
        return this;
    }
}

/**
 * プログラムノード（ルート）
 */
class ProgramNode extends ASTNode {
    constructor() {
        super();
        this.statements = [];
        this.imports = [];
        this.exports = [];
    }

    addStatement(statement) {
        this.statements.push(statement);
    }

    addImport(importNode) {
        this.imports.push(importNode);
    }

    addExport(exportNode) {
        this.exports.push(exportNode);
    }
}

/**
 * 式ノードベースクラス
 */
class ExpressionNode extends ASTNode {
    constructor() {
        super();
        this.expressionType = null;
    }

    setExpressionType(type) {
        this.expressionType = type;
        return this;
    }
}

/**
 * 文ノードベースクラス
 */
class StatementNode extends ASTNode {
    constructor() {
        super();
        this.children = [];
    }

    addChild(child) {
        this.children.push(child);
        return this;
    }
}

/**
 * 宣言ノードベースクラス
 */
class DeclarationNode extends StatementNode {
    constructor(name) {
        super();
        this.name = name;
        this.scope = null;
        this.visibility = 'public';
        this.annotations = [];
    }

    setScope(scope) {
        this.scope = scope;
        return this;
    }

    setVisibility(visibility) {
        this.visibility = visibility;
        return this;
    }

    addAnnotation(annotation) {
        this.annotations.push(annotation);
        return this;
    }
}

// ===== 式ノード =====

/**
 * リテラル式ノード
 */
class LiteralExpressionNode extends ExpressionNode {
    constructor(value) {
        super();
        this.value = value;
        this.literalType = this.inferLiteralType(value);
    }

    inferLiteralType(value) {
        if (typeof value === 'number') {
            return Number.isInteger(value) ? 'int' : 'double';
        }
        if (typeof value === 'string') return 'string';
        if (typeof value === 'boolean') return 'boolean';
        if (value === null) return 'null';
        return 'unknown';
    }
}

/**
 * 変数参照式ノード
 */
class VariableExpressionNode extends ExpressionNode {
    constructor(name) {
        super();
        this.name = name;
        this.declaration = null;
    }

    setDeclaration(declaration) {
        this.declaration = declaration;
        return this;
    }
}

/**
 * 二項演算式ノード
 */
class BinaryExpressionNode extends ExpressionNode {
    constructor(left, operator, right) {
        super();
        this.left = left;
        this.operator = operator;
        this.right = right;
        this.operatorType = this.categorizeOperator(operator.lexeme);
    }

    categorizeOperator(op) {
        const arithmetic = ['+', '-', '*', '/', '%', '**'];
        const comparison = ['==', '!=', '<', '<=', '>', '>='];
        const logical = ['&&', '||', '&', '|', '^'];
        const bitwise = ['<<', '>>', '>>>'];
        
        if (arithmetic.includes(op)) return 'arithmetic';
        if (comparison.includes(op)) return 'comparison';
        if (logical.includes(op)) return 'logical';
        if (bitwise.includes(op)) return 'bitwise';
        return 'unknown';
    }
}

/**
 * 単項演算式ノード
 */
class UnaryExpressionNode extends ExpressionNode {
    constructor(operator, operand) {
        super();
        this.operator = operator;
        this.operand = operand;
        this.operatorType = this.categorizeOperator(operator.lexeme);
    }

    categorizeOperator(op) {
        const prefix = ['-', '+', '!', '~', '++', '--'];
        const postfix = ['++', '--'];
        
        if (prefix.includes(op)) return 'prefix';
        if (postfix.includes(op)) return 'postfix';
        return 'unknown';
    }
}

/**
 * 代入式ノード
 */
class AssignmentExpressionNode extends ExpressionNode {
    constructor(target, value, operator = '=') {
        super();
        this.target = target;
        this.value = value;
        this.operator = operator;
        this.assignmentType = this.categorizeAssignment(operator);
    }

    categorizeAssignment(op) {
        const compound = ['+=', '-=', '*=', '/=', '%=', '&=', '|=', '^=', '<<=', '>>='];
        
        if (op === '=') return 'simple';
        if (compound.includes(op)) return 'compound';
        return 'unknown';
    }
}

/**
 * 関数呼び出し式ノード
 */
class CallExpressionNode extends ExpressionNode {
    constructor(callee, args, callType = 'function') {
        super();
        this.callee = callee;
        this.arguments = args;
        this.callType = callType; // 'function', 'method', 'constructor', 'quantum'
        this.generics = [];
    }

    addGeneric(type) {
        this.generics.push(type);
        return this;
    }
}

/**
 * メンバーアクセス式ノード
 */
class GetExpressionNode extends ExpressionNode {
    constructor(object, name) {
        super();
        this.object = object;
        this.name = name;
    }
}

/**
 * グルーピング式ノード
 */
class GroupingExpressionNode extends ExpressionNode {
    constructor(expression) {
        super();
        this.expression = expression;
    }
}

/**
 * 無名関数式ノード（ラムダ）
 */
class LambdaExpressionNode extends ExpressionNode {
    constructor(parameters, body, isAsync = false) {
        super();
        this.parameters = parameters;
        this.body = body;
        this.isAsync = isAsync;
        this.capturedVariables = [];
    }

    addCapturedVariable(variable) {
        this.capturedVariables.push(variable);
        return this;
    }
}

/**
 * 配列リテラル式ノード
 */
class ArrayLiteralExpressionNode extends ExpressionNode {
    constructor(elements) {
        super();
        this.elements = elements;
        this.arrayType = null;
    }

    setArrayType(type) {
        this.arrayType = type;
        return this;
    }
}

/**
 * オブジェクトリテラル式ノード
 */
class ObjectLiteralExpressionNode extends ExpressionNode {
    constructor(properties) {
        super();
        this.properties = properties; // Array of {key, value} pairs
        this.objectType = null;
    }

    setObjectType(type) {
        this.objectType = type;
        return this;
    }
}

// ===== 文ノード =====

/**
 * 式文ノード
 */
class ExpressionStatementNode extends StatementNode {
    constructor(expression) {
        super();
        this.expression = expression;
    }
}

/**
 * ブロック文ノード
 */
class BlockStatementNode extends StatementNode {
    constructor(statements) {
        super();
        this.statements = statements;
        this.scope = null;
    }

    setScope(scope) {
        this.scope = scope;
        return this;
    }
}

/**
 * If文ノード
 */
class IfStatementNode extends StatementNode {
    constructor(condition, thenBranch, elseBranch = null) {
        super();
        this.condition = condition;
        this.thenBranch = thenBranch;
        this.elseBranch = elseBranch;
    }
}

/**
 * Whileループ文ノード
 */
class WhileStatementNode extends StatementNode {
    constructor(condition, body) {
        super();
        this.condition = condition;
        this.body = body;
        this.loopType = 'while';
    }
}

/**
 * Forループ文ノード
 */
class ForStatementNode extends StatementNode {
    constructor(initializer, condition, increment, body) {
        super();
        this.initializer = initializer;
        this.condition = condition;
        this.increment = increment;
        this.body = body;
        this.loopType = 'for';
    }
}

/**
 * ForEachループ文ノード（複数言語対応）
 */
class ForEachStatementNode extends StatementNode {
    constructor(variable, iterable, body, syntax = 'java') {
        super();
        this.variable = variable;
        this.iterable = iterable;
        this.body = body;
        this.syntax = syntax; // 'java', 'python', 'rust', etc.
        this.loopType = 'foreach';
    }
}

/**
 * Return文ノード
 */
class ReturnStatementNode extends StatementNode {
    constructor(value = null) {
        super();
        this.value = value;
        this.isAsync = false;
    }

    setAsync(isAsync) {
        this.isAsync = isAsync;
        return this;
    }
}

/**
 * Break文ノード
 */
class BreakStatementNode extends StatementNode {
    constructor(label = null) {
        super();
        this.label = label;
    }
}

/**
 * Continue文ノード
 */
class ContinueStatementNode extends StatementNode {
    constructor(label = null) {
        super();
        this.label = label;
    }
}

/**
 * Try-Catch文ノード
 */
class TryCatchStatementNode extends StatementNode {
    constructor(tryBlock, catchClauses, finallyBlock = null) {
        super();
        this.tryBlock = tryBlock;
        this.catchClauses = catchClauses; // Array of CatchClauseNode
        this.finallyBlock = finallyBlock;
    }
}

/**
 * Catch節ノード
 */
class CatchClauseNode extends StatementNode {
    constructor(exceptionType, exceptionName, body) {
        super();
        this.exceptionType = exceptionType;
        this.exceptionName = exceptionName;
        this.body = body;
    }
}

/**
 * Throw文ノード
 */
class ThrowStatementNode extends StatementNode {
    constructor(exception) {
        super();
        this.exception = exception;
    }
}

// ===== 宣言ノード =====

/**
 * 変数宣言ノード
 */
class VariableDeclarationNode extends DeclarationNode {
    constructor(name, type, initializer = null) {
        super(name);
        this.type = type;
        this.initializer = initializer;
        this.isMutable = true;
        this.isStatic = false;
        this.isConst = false;
        this.memoryStrategy = 'auto'; // 'auto', 'gc', 'manual', 'raii', 'ownership'
    }

    setMutable(mutable) {
        this.isMutable = mutable;
        return this;
    }

    setStatic(isStatic) {
        this.isStatic = isStatic;
        return this;
    }

    setConst(isConst) {
        this.isConst = isConst;
        this.isMutable = !isConst;
        return this;
    }

    setMemoryStrategy(strategy) {
        this.memoryStrategy = strategy;
        return this;
    }
}

/**
 * パラメーターノード
 */
class ParameterNode extends ASTNode {
    constructor(type, name, defaultValue = null) {
        super();
        this.type = type;
        this.name = name;
        this.defaultValue = defaultValue;
        this.isVariadic = false;
        this.passingMode = 'value'; // 'value', 'reference', 'pointer', 'ownership'
    }

    setVariadic(variadic) {
        this.isVariadic = variadic;
        return this;
    }

    setPassingMode(mode) {
        this.passingMode = mode;
        return this;
    }
}

/**
 * 関数宣言ノード
 */
class FunctionDeclarationNode extends DeclarationNode {
    constructor(returnType, name, parameters, body) {
        super(name);
        this.returnType = returnType;
        this.parameters = parameters;
        this.body = body;
        this.isAsync = false;
        this.isStatic = false;
        this.isVirtual = false;
        this.isOverride = false;
        this.generics = [];
        this.throws = [];
    }

    setAsync(isAsync) {
        this.isAsync = isAsync;
        return this;
    }

    setStatic(isStatic) {
        this.isStatic = isStatic;
        return this;
    }

    setVirtual(isVirtual) {
        this.isVirtual = isVirtual;
        return this;
    }

    setOverride(isOverride) {
        this.isOverride = isOverride;
        return this;
    }

    addGeneric(generic) {
        this.generics.push(generic);
        return this;
    }

    addThrows(exceptionType) {
        this.throws.push(exceptionType);
        return this;
    }
}

/**
 * クラス宣言ノード
 */
class ClassDeclarationNode extends DeclarationNode {
    constructor(name, superclass = null, interfaces = []) {
        super(name);
        this.superclass = superclass;
        this.interfaces = interfaces;
        this.fields = [];
        this.methods = [];
        this.constructors = [];
        this.isAbstract = false;
        this.isFinal = false;
        this.isStatic = false;
        this.generics = [];
        this.classType = 'class'; // 'class', 'interface', 'trait', 'struct', 'enum'
    }

    addField(field) {
        this.fields.push(field);
        return this;
    }

    addMethod(method) {
        this.methods.push(method);
        return this;
    }

    addConstructor(constructor) {
        this.constructors.push(constructor);
        return this;
    }

    setAbstract(isAbstract) {
        this.isAbstract = isAbstract;
        return this;
    }

    setFinal(isFinal) {
        this.isFinal = isFinal;
        return this;
    }

    setClassType(type) {
        this.classType = type;
        return this;
    }
}

/**
 * インターフェース宣言ノード
 */
class InterfaceDeclarationNode extends DeclarationNode {
    constructor(name, extends_ = []) {
        super(name);
        this.extends = extends_;
        this.methods = [];
        this.constants = [];
        this.generics = [];
    }

    addMethod(method) {
        this.methods.push(method);
        return this;
    }

    addConstant(constant) {
        this.constants.push(constant);
        return this;
    }
}

/**
 * 列挙宣言ノード
 */
class EnumDeclarationNode extends DeclarationNode {
    constructor(name, values) {
        super(name);
        this.values = values; // Array of EnumValueNode
        this.methods = [];
    }

    addMethod(method) {
        this.methods.push(method);
        return this;
    }
}

/**
 * 列挙値ノード
 */
class EnumValueNode extends ASTNode {
    constructor(name, value = null, parameters = []) {
        super();
        this.name = name;
        this.value = value;
        this.parameters = parameters;
    }
}

// ===== 特定言語特有ノード =====

/**
 * 言語モード切り替えノード
 */
class LanguageModeSwitchNode extends StatementNode {
    constructor(previousMode, newMode) {
        super();
        this.previousMode = previousMode;
        this.newMode = newMode;
    }
}

/**
 * 量子ビット宣言ノード
 */
class QubitDeclarationNode extends DeclarationNode {
    constructor(name, initialState = '|0⟩') {
        super(name);
        this.initialState = initialState;
        this.entanglements = [];
        this.qubitType = 'single'; // 'single', 'register', 'classical'
    }

    addEntanglement(qubit) {
        this.entanglements.push(qubit);
        return this;
    }

    setQubitType(type) {
        this.qubitType = type;
        return this;
    }
}

/**
 * 量子演算ノード
 */
class QuantumOperationNode extends StatementNode {
    constructor(operation, qubits, parameters = []) {
        super();
        this.operation = operation; // 'H', 'CNOT', 'X', 'Y', 'Z', 'RX', 'RY', 'RZ', etc.
        this.qubits = qubits;
        this.parameters = parameters; // For parametric gates
        this.isControlled = false;
        this.controlQubits = [];
    }

    setControlled(controlQubits) {
        this.isControlled = true;
        this.controlQubits = controlQubits;
        return this;
    }
}

/**
 * 量子測定ノード
 */
class QuantumMeasurementNode extends StatementNode {
    constructor(qubits, classicalRegister = null) {
        super();
        this.qubits = qubits;
        this.classicalRegister = classicalRegister;
        this.measurementType = 'computational'; // 'computational', 'x', 'y', 'z'
    }

    setMeasurementType(type) {
        this.measurementType = type;
        return this;
    }
}

/**
 * Rust固有所有権ノード
 */
class OwnershipTransferNode extends ExpressionNode {
    constructor(expression, transferType) {
        super();
        this.expression = expression;
        this.transferType = transferType; // 'move', 'borrow', 'mut_borrow'
    }
}

/**
 * Pythonデコレーターノード
 */
class DecoratorNode extends ASTNode {
    constructor(name, arguments_ = []) {
        super();
        this.name = name;
        this.arguments = arguments_;
    }
}

/**
 * JavaScript/TypeScript非同期ノード
 */
class AsyncAwaitNode extends ExpressionNode {
    constructor(expression, isAwait = false) {
        super();
        this.expression = expression;
        this.isAwait = isAwait;
    }
}

/**
 * Goチャンネルノード
 */
class ChannelNode extends DeclarationNode {
    constructor(name, type, channelType = 'unbuffered') {
        super(name);
        this.type = type;
        this.channelType = channelType; // 'unbuffered', 'buffered'
        this.bufferSize = 0;
    }

    setBufferSize(size) {
        this.bufferSize = size;
        this.channelType = size > 0 ? 'buffered' : 'unbuffered';
        return this;
    }
}

/**
 * Go Goroutineノード
 */
class GoroutineNode extends StatementNode {
    constructor(functionCall) {
        super();
        this.functionCall = functionCall;
    }
}

/**
 * SQLクエリノード
 */
class SqlQueryNode extends ExpressionNode {
    constructor(queryType, query) {
        super();
        this.queryType = queryType; // 'SELECT', 'INSERT', 'UPDATE', 'DELETE'
        this.query = query;
        this.parameters = [];
    }

    addParameter(parameter) {
        this.parameters.push(parameter);
        return this;
    }
}

// ===== ユーティリティクラス =====

/**
 * ASTビジターパターン
 */
class ASTVisitor {
    visit(node) {
        return node.accept(this);
    }

    // デフォルトビジターメソッド
    visitProgramNode(node) {
        return node;
    }

    visitExpressionNode(node) {
        return node;
    }

    visitStatementNode(node) {
        return node;
    }

    visitDeclarationNode(node) {
        return node;
    }

    // 各ノード型に対するビジターメソッドはサブクラスで実装
}

/**
 * ASTトランスフォーマーパターン
 */
class ASTTransformer extends ASTVisitor {
    transform(node) {
        return this.visit(node);
    }

    // デフォルト変換は同じノードを返す
    visitProgramNode(node) {
        return new ProgramNode(
            node.statements.map(stmt => this.visit(stmt))
        );
    }
}

/**
 * ASTユーティリティ関数
 */
class ASTUtils {
    /**
     * ASTの深さ優先探索
     */
    static walkDFS(node, callback) {
        callback(node);
        
        if (node.statements) {
            node.statements.forEach(stmt => this.walkDFS(stmt, callback));
        }
        if (node.body && Array.isArray(node.body)) {
            node.body.forEach(stmt => this.walkDFS(stmt, callback));
        }
        if (node.expression) {
            this.walkDFS(node.expression, callback);
        }
        if (node.left) this.walkDFS(node.left, callback);
        if (node.right) this.walkDFS(node.right, callback);
    }

    /**
     * 特定のノードタイプを検索
     */
    static findNodes(root, nodeType) {
        const nodes = [];
        this.walkDFS(root, (node) => {
            if (node instanceof nodeType) {
                nodes.push(node);
            }
        });
        return nodes;
    }

    /**
     * ASTをJSONに変換
     */
    static toJSON(node, includeLocation = false) {
        const result = {
            type: node.constructor.name
        };

        for (const [key, value] of Object.entries(node)) {
            if (!includeLocation && key === 'location') continue;
            
            if (value instanceof ASTNode) {
                result[key] = this.toJSON(value, includeLocation);
            } else if (Array.isArray(value)) {
                result[key] = value.map(item => 
                    item instanceof ASTNode ? this.toJSON(item, includeLocation) : item
                );
            } else {
                result[key] = value;
            }
        }

        return result;
    }

    /**
     * ASTの統計情報を取得
     */
    static getStatistics(root) {
        const stats = {
            totalNodes: 0,
            nodeTypes: {},
            maxDepth: 0,
            functionCount: 0,
            classCount: 0,
            variableCount: 0,
            languageModes: new Set()
        };

        let currentDepth = 0;

        this.walkDFS(root, (node) => {
            stats.totalNodes++;
            
            const typeName = node.constructor.name;
            stats.nodeTypes[typeName] = (stats.nodeTypes[typeName] || 0) + 1;
            
            if (node instanceof FunctionDeclarationNode) stats.functionCount++;
            if (node instanceof ClassDeclarationNode) stats.classCount++;
            if (node instanceof VariableDeclarationNode) stats.variableCount++;
            
            if (node.languageMode) {
                stats.languageModes.add(node.languageMode);
            }
        });

        stats.languageModes = Array.from(stats.languageModes);
        return stats;
    }
}

// エクスポート
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        // ベースクラス
        ASTNode,
        ProgramNode,
        ExpressionNode,
        StatementNode,
        DeclarationNode,
        
        // 式ノード
        LiteralExpressionNode,
        VariableExpressionNode,
        BinaryExpressionNode,
        UnaryExpressionNode,
        AssignmentExpressionNode,
        CallExpressionNode,
        GetExpressionNode,
        GroupingExpressionNode,
        LambdaExpressionNode,
        ArrayLiteralExpressionNode,
        ObjectLiteralExpressionNode,
        
        // 文ノード
        ExpressionStatementNode,
        BlockStatementNode,
        IfStatementNode,
        WhileStatementNode,
        ForStatementNode,
        ForEachStatementNode,
        ReturnStatementNode,
        BreakStatementNode,
        ContinueStatementNode,
        TryCatchStatementNode,
        CatchClauseNode,
        ThrowStatementNode,
        
        // 宣言ノード
        VariableDeclarationNode,
        ParameterNode,
        FunctionDeclarationNode,
        ClassDeclarationNode,
        InterfaceDeclarationNode,
        EnumDeclarationNode,
        EnumValueNode,
        
        // 特定言語ノード
        LanguageModeSwitchNode,
        QubitDeclarationNode,
        QuantumOperationNode,
        QuantumMeasurementNode,
        OwnershipTransferNode,
        DecoratorNode,
        AsyncAwaitNode,
        ChannelNode,
        GoroutineNode,
        SqlQueryNode,
        
        // ユーティリティ
        ASTVisitor,
        ASTTransformer,
        ASTUtils
    };
}
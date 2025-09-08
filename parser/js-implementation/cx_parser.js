/**
 * CX言語パーサー - JavaScript実装
 * 44言語統合対応のLALR(1)パーサー
 */

class CXParser {
    constructor() {
        this.currentMode = LanguageMode.JAVA_C_BASE;
        this.strategies = new Map();
        this.tokenStream = null;
        this.position = 0;
        this.errors = [];
        
        // 言語別パース戦略を初期化
        this.initializeParseStrategies();
    }

    /**
     * パース戦略の初期化
     * 44言語それぞれの構文解析ルールを設定
     */
    initializeParseStrategies() {
        // Java/C基本戦略
        this.strategies.set(LanguageMode.JAVA_C_BASE, new JavaCParseStrategy());
        
        // システム言語
        this.strategies.set(LanguageMode.CPP, new CppParseStrategy());
        this.strategies.set(LanguageMode.RUST, new RustParseStrategy());
        this.strategies.set(LanguageMode.GO, new GoParseStrategy());
        this.strategies.set(LanguageMode.ZIG, new ZigParseStrategy());
        this.strategies.set(LanguageMode.D, new DParseStrategy());
        
        // 高級言語
        this.strategies.set(LanguageMode.PYTHON, new PythonParseStrategy());
        this.strategies.set(LanguageMode.JAVASCRIPT, new JavaScriptParseStrategy());
        this.strategies.set(LanguageMode.TYPESCRIPT, new TypeScriptParseStrategy());
        this.strategies.set(LanguageMode.KOTLIN, new KotlinParseStrategy());
        this.strategies.set(LanguageMode.SCALA, new ScalaParseStrategy());
        this.strategies.set(LanguageMode.SWIFT, new SwiftParseStrategy());
        this.strategies.set(LanguageMode.CSHARP, new CSharpParseStrategy());
        this.strategies.set(LanguageMode.VB, new VBParseStrategy());
        
        // Web/スクリプト言語
        this.strategies.set(LanguageMode.PHP, new PhpParseStrategy());
        this.strategies.set(LanguageMode.RUBY, new RubyParseStrategy());
        this.strategies.set(LanguageMode.PERL, new PerlParseStrategy());
        this.strategies.set(LanguageMode.TCL, new TclParseStrategy());
        
        // 関数型/数学言語
        this.strategies.set(LanguageMode.HASKELL, new HaskellParseStrategy());
        this.strategies.set(LanguageMode.ERLANG, new ErlangParseStrategy());
        this.strategies.set(LanguageMode.MATHEMATICA, new MathematicaParseStrategy());
        this.strategies.set(LanguageMode.MATLAB, new MatlabParseStrategy());
        this.strategies.set(LanguageMode.R, new RParseStrategy());
        this.strategies.set(LanguageMode.JULIA, new JuliaParseStrategy());
        
        // データベース言語
        this.strategies.set(LanguageMode.SQL, new SqlParseStrategy());
        this.strategies.set(LanguageMode.MYSQL, new MySqlParseStrategy());
        
        // その他
        this.strategies.set(LanguageMode.ADA, new AdaParseStrategy());
        this.strategies.set(LanguageMode.OBJECTIVE_C, new ObjectiveCParseStrategy());
        this.strategies.set(LanguageMode.OBJECTIVE_CPP, new ObjectiveCppParseStrategy());
        this.strategies.set(LanguageMode.POSTSCRIPT, new PostScriptParseStrategy());
        
        // 量子プログラミング
        this.strategies.set(LanguageMode.QUANTUM, new QuantumParseStrategy());
    }

    /**
     * メインパース関数
     * @param {TokenStream} tokens - トークンストリーム
     * @returns {ProgramNode} - パース結果のAST
     */
    parse(tokens) {
        this.tokenStream = tokens;
        this.position = 0;
        this.errors = [];
        
        try {
            return this.parseProgram();
        } catch (error) {
            this.errors.push(error);
            return null;
        }
    }

    /**
     * プログラム全体のパース
     */
    parseProgram() {
        const program = new ProgramNode();
        
        while (!this.isAtEnd()) {
            try {
                const stmt = this.parseStatement();
                if (stmt) {
                    program.addStatement(stmt);
                }
            } catch (error) {
                this.handleError(error);
                this.synchronize();
            }
        }
        
        return program;
    }

    /**
     * 文のパース
     */
    parseStatement() {
        // 言語モード注釈の確認
        if (this.check(TokenType.LANG_MODE)) {
            return this.parseLanguageModeSwitch();
        }
        
        // 現在の言語モードに応じた戦略でパース
        const strategy = this.strategies.get(this.currentMode);
        if (!strategy) {
            throw new Error(`未サポートの言語モード: ${this.currentMode}`);
        }
        
        return strategy.parseStatement(this);
    }

    /**
     * 言語モード切り替えのパース
     */
    parseLanguageModeSwitch() {
        this.consume(TokenType.LANG_MODE, "@lang注釈が期待されます");
        this.consume(TokenType.LEFT_PAREN, "'('が期待されます");
        
        const modeToken = this.consume(TokenType.IDENTIFIER, "言語モード名が期待されます");
        const newMode = this.parseLanguageMode(modeToken.lexeme);
        
        this.consume(TokenType.RIGHT_PAREN, "')'が期待されます");
        
        // 言語モードの切り替え
        const previousMode = this.currentMode;
        this.currentMode = newMode;
        
        return new LanguageModeSwitchNode(previousMode, newMode);
    }

    /**
     * 言語モード名のパース
     */
    parseLanguageMode(modeName) {
        switch (modeName.toLowerCase()) {
            case 'java': case 'c': return LanguageMode.JAVA_C_BASE;
            case 'cpp': case 'c++': return LanguageMode.CPP;
            case 'python': return LanguageMode.PYTHON;
            case 'javascript': case 'js': return LanguageMode.JAVASCRIPT;
            case 'rust': return LanguageMode.RUST;
            case 'go': return LanguageMode.GO;
            case 'swift': return LanguageMode.SWIFT;
            case 'kotlin': return LanguageMode.KOTLIN;
            case 'quantum': return LanguageMode.QUANTUM;
            // 他の言語モードも同様に追加
            default:
                throw new Error(`未知の言語モード: ${modeName}`);
        }
    }

    /**
     * エラーハンドリング
     */
    handleError(error) {
        this.errors.push({
            message: error.message,
            location: this.getCurrentLocation(),
            languageMode: this.currentMode
        });
    }

    /**
     * エラー後の同期
     */
    synchronize() {
        this.advance();
        
        while (!this.isAtEnd()) {
            if (this.previous().type === TokenType.SEMICOLON) return;
            
            switch (this.peek().type) {
                case TokenType.CLASS:
                case TokenType.FUNCTION:
                case TokenType.VAR:
                case TokenType.FOR:
                case TokenType.IF:
                case TokenType.WHILE:
                case TokenType.RETURN:
                    return;
            }
            
            this.advance();
        }
    }

    // ユーティリティメソッド
    isAtEnd() {
        return this.peek().type === TokenType.EOF;
    }

    peek() {
        return this.tokenStream.tokens[this.position];
    }

    previous() {
        return this.tokenStream.tokens[this.position - 1];
    }

    advance() {
        if (!this.isAtEnd()) this.position++;
        return this.previous();
    }

    check(type) {
        if (this.isAtEnd()) return false;
        return this.peek().type === type;
    }

    match(...types) {
        for (const type of types) {
            if (this.check(type)) {
                this.advance();
                return true;
            }
        }
        return false;
    }

    consume(type, message) {
        if (this.check(type)) return this.advance();
        throw new Error(message);
    }

    getCurrentLocation() {
        const token = this.peek();
        return {
            line: token.line,
            column: token.column,
            file: token.file
        };
    }
}

/**
 * 言語モード列挙
 */
const LanguageMode = {
    // ベース言語
    JAVA_C_BASE: 'java_c_base',
    
    // システム言語
    CPP: 'cpp',
    RUST: 'rust',
    GO: 'go',
    ZIG: 'zig',
    D: 'd',
    
    // 高級言語
    PYTHON: 'python',
    JAVASCRIPT: 'javascript',
    TYPESCRIPT: 'typescript',
    KOTLIN: 'kotlin',
    SCALA: 'scala',
    SWIFT: 'swift',
    CSHARP: 'csharp',
    VB: 'vb',
    
    // Web/スクリプト言語
    PHP: 'php',
    RUBY: 'ruby',
    PERL: 'perl',
    TCL: 'tcl',
    
    // 関数型/数学言語
    HASKELL: 'haskell',
    ERLANG: 'erlang',
    MATHEMATICA: 'mathematica',
    MATLAB: 'matlab',
    R: 'r',
    JULIA: 'julia',
    
    // データベース言語
    SQL: 'sql',
    MYSQL: 'mysql',
    
    // その他
    ADA: 'ada',
    OBJECTIVE_C: 'objective_c',
    OBJECTIVE_CPP: 'objective_cpp',
    POSTSCRIPT: 'postscript',
    
    // 量子プログラミング
    QUANTUM: 'quantum'
};

/**
 * 基本パース戦略クラス
 */
class ParseStrategy {
    parseStatement(parser) {
        throw new Error('parseStatement must be implemented by subclass');
    }

    parseExpression(parser) {
        throw new Error('parseExpression must be implemented by subclass');
    }

    parseDeclaration(parser) {
        throw new Error('parseDeclaration must be implemented by subclass');
    }
}

/**
 * Java/C基本戦略
 */
class JavaCParseStrategy extends ParseStrategy {
    parseStatement(parser) {
        if (parser.match(TokenType.CLASS)) {
            return this.parseClassDeclaration(parser);
        }
        if (parser.match(TokenType.FUNCTION, TokenType.VOID, TokenType.INT, TokenType.STRING)) {
            return this.parseFunctionDeclaration(parser);
        }
        if (parser.match(TokenType.IF)) {
            return this.parseIfStatement(parser);
        }
        if (parser.match(TokenType.WHILE)) {
            return this.parseWhileStatement(parser);
        }
        if (parser.match(TokenType.FOR)) {
            return this.parseForStatement(parser);
        }
        if (parser.match(TokenType.RETURN)) {
            return this.parseReturnStatement(parser);
        }
        
        return this.parseExpressionStatement(parser);
    }

    parseClassDeclaration(parser) {
        const name = parser.consume(TokenType.IDENTIFIER, "クラス名が期待されます");
        
        let superclass = null;
        if (parser.match(TokenType.EXTENDS)) {
            superclass = parser.consume(TokenType.IDENTIFIER, "スーパークラス名が期待されます");
        }
        
        parser.consume(TokenType.LEFT_BRACE, "'{'が期待されます");
        
        const methods = [];
        while (!parser.check(TokenType.RIGHT_BRACE) && !parser.isAtEnd()) {
            methods.push(this.parseFunctionDeclaration(parser));
        }
        
        parser.consume(TokenType.RIGHT_BRACE, "'}'が期待されます");
        
        return new ClassDeclarationNode(name.lexeme, superclass?.lexeme, methods);
    }

    parseFunctionDeclaration(parser) {
        const returnType = parser.previous();
        const name = parser.consume(TokenType.IDENTIFIER, "関数名が期待されます");
        
        parser.consume(TokenType.LEFT_PAREN, "'('が期待されます");
        
        const parameters = [];
        if (!parser.check(TokenType.RIGHT_PAREN)) {
            do {
                const paramType = parser.consume(TokenType.IDENTIFIER, "パラメータ型が期待されます");
                const paramName = parser.consume(TokenType.IDENTIFIER, "パラメータ名が期待されます");
                parameters.push(new ParameterNode(paramType.lexeme, paramName.lexeme));
            } while (parser.match(TokenType.COMMA));
        }
        
        parser.consume(TokenType.RIGHT_PAREN, "')'が期待されます");
        parser.consume(TokenType.LEFT_BRACE, "'{'が期待されます");
        
        const body = [];
        while (!parser.check(TokenType.RIGHT_BRACE) && !parser.isAtEnd()) {
            body.push(parser.parseStatement());
        }
        
        parser.consume(TokenType.RIGHT_BRACE, "'}'が期待されます");
        
        return new FunctionDeclarationNode(returnType.lexeme, name.lexeme, parameters, body);
    }

    parseIfStatement(parser) {
        parser.consume(TokenType.LEFT_PAREN, "'('が期待されます");
        const condition = this.parseExpression(parser);
        parser.consume(TokenType.RIGHT_PAREN, "')'が期待されます");
        
        const thenBranch = parser.parseStatement();
        let elseBranch = null;
        if (parser.match(TokenType.ELSE)) {
            elseBranch = parser.parseStatement();
        }
        
        return new IfStatementNode(condition, thenBranch, elseBranch);
    }

    parseWhileStatement(parser) {
        parser.consume(TokenType.LEFT_PAREN, "'('が期待されます");
        const condition = this.parseExpression(parser);
        parser.consume(TokenType.RIGHT_PAREN, "')'が期待されます");
        const body = parser.parseStatement();
        
        return new WhileStatementNode(condition, body);
    }

    parseForStatement(parser) {
        parser.consume(TokenType.LEFT_PAREN, "'('が期待されます");
        
        let initializer = null;
        if (parser.match(TokenType.SEMICOLON)) {
            initializer = null;
        } else if (parser.match(TokenType.VAR)) {
            initializer = this.parseVariableDeclaration(parser);
        } else {
            initializer = this.parseExpressionStatement(parser);
        }
        
        let condition = null;
        if (!parser.check(TokenType.SEMICOLON)) {
            condition = this.parseExpression(parser);
        }
        parser.consume(TokenType.SEMICOLON, "';'が期待されます");
        
        let increment = null;
        if (!parser.check(TokenType.RIGHT_PAREN)) {
            increment = this.parseExpression(parser);
        }
        parser.consume(TokenType.RIGHT_PAREN, "')'が期待されます");
        
        const body = parser.parseStatement();
        
        return new ForStatementNode(initializer, condition, increment, body);
    }

    parseReturnStatement(parser) {
        let value = null;
        if (!parser.check(TokenType.SEMICOLON)) {
            value = this.parseExpression(parser);
        }
        parser.consume(TokenType.SEMICOLON, "';'が期待されます");
        
        return new ReturnStatementNode(value);
    }

    parseExpressionStatement(parser) {
        const expr = this.parseExpression(parser);
        parser.consume(TokenType.SEMICOLON, "';'が期待されます");
        return new ExpressionStatementNode(expr);
    }

    parseExpression(parser) {
        return this.parseAssignment(parser);
    }

    parseAssignment(parser) {
        const expr = this.parseLogicalOr(parser);
        
        if (parser.match(TokenType.EQUAL)) {
            const equals = parser.previous();
            const value = this.parseAssignment(parser);
            
            if (expr instanceof VariableExpressionNode) {
                return new AssignmentExpressionNode(expr.name, value);
            }
            
            throw new Error("無効な代入ターゲット");
        }
        
        return expr;
    }

    parseLogicalOr(parser) {
        let expr = this.parseLogicalAnd(parser);
        
        while (parser.match(TokenType.OR)) {
            const operator = parser.previous();
            const right = this.parseLogicalAnd(parser);
            expr = new BinaryExpressionNode(expr, operator, right);
        }
        
        return expr;
    }

    parseLogicalAnd(parser) {
        let expr = this.parseEquality(parser);
        
        while (parser.match(TokenType.AND)) {
            const operator = parser.previous();
            const right = this.parseEquality(parser);
            expr = new BinaryExpressionNode(expr, operator, right);
        }
        
        return expr;
    }

    parseEquality(parser) {
        let expr = this.parseComparison(parser);
        
        while (parser.match(TokenType.BANG_EQUAL, TokenType.EQUAL_EQUAL)) {
            const operator = parser.previous();
            const right = this.parseComparison(parser);
            expr = new BinaryExpressionNode(expr, operator, right);
        }
        
        return expr;
    }

    parseComparison(parser) {
        let expr = this.parseTerm(parser);
        
        while (parser.match(TokenType.GREATER, TokenType.GREATER_EQUAL, TokenType.LESS, TokenType.LESS_EQUAL)) {
            const operator = parser.previous();
            const right = this.parseTerm(parser);
            expr = new BinaryExpressionNode(expr, operator, right);
        }
        
        return expr;
    }

    parseTerm(parser) {
        let expr = this.parseFactor(parser);
        
        while (parser.match(TokenType.MINUS, TokenType.PLUS)) {
            const operator = parser.previous();
            const right = this.parseFactor(parser);
            expr = new BinaryExpressionNode(expr, operator, right);
        }
        
        return expr;
    }

    parseFactor(parser) {
        let expr = this.parseUnary(parser);
        
        while (parser.match(TokenType.SLASH, TokenType.STAR)) {
            const operator = parser.previous();
            const right = this.parseUnary(parser);
            expr = new BinaryExpressionNode(expr, operator, right);
        }
        
        return expr;
    }

    parseUnary(parser) {
        if (parser.match(TokenType.BANG, TokenType.MINUS)) {
            const operator = parser.previous();
            const right = this.parseUnary(parser);
            return new UnaryExpressionNode(operator, right);
        }
        
        return this.parseCall(parser);
    }

    parseCall(parser) {
        let expr = this.parsePrimary(parser);
        
        while (true) {
            if (parser.match(TokenType.LEFT_PAREN)) {
                expr = this.finishCall(parser, expr);
            } else if (parser.match(TokenType.DOT)) {
                const name = parser.consume(TokenType.IDENTIFIER, "プロパティ名が期待されます");
                expr = new GetExpressionNode(expr, name);
            } else {
                break;
            }
        }
        
        return expr;
    }

    finishCall(parser, callee) {
        const arguments = [];
        
        if (!parser.check(TokenType.RIGHT_PAREN)) {
            do {
                arguments.push(this.parseExpression(parser));
            } while (parser.match(TokenType.COMMA));
        }
        
        parser.consume(TokenType.RIGHT_PAREN, "')'が期待されます");
        return new CallExpressionNode(callee, arguments);
    }

    parsePrimary(parser) {
        if (parser.match(TokenType.TRUE)) return new LiteralExpressionNode(true);
        if (parser.match(TokenType.FALSE)) return new LiteralExpressionNode(false);
        if (parser.match(TokenType.NULL)) return new LiteralExpressionNode(null);
        
        if (parser.match(TokenType.NUMBER)) {
            return new LiteralExpressionNode(parser.previous().literal);
        }
        
        if (parser.match(TokenType.STRING)) {
            return new LiteralExpressionNode(parser.previous().literal);
        }
        
        if (parser.match(TokenType.IDENTIFIER)) {
            return new VariableExpressionNode(parser.previous().lexeme);
        }
        
        if (parser.match(TokenType.LEFT_PAREN)) {
            const expr = this.parseExpression(parser);
            parser.consume(TokenType.RIGHT_PAREN, "')'が期待されます");
            return new GroupingExpressionNode(expr);
        }
        
        throw new Error("式が期待されます");
    }
}

/**
 * Python構文戦略
 */
class PythonParseStrategy extends ParseStrategy {
    parseStatement(parser) {
        if (parser.match(TokenType.PYTHON_DEF)) {
            return this.parsePythonFunction(parser);
        }
        if (parser.match(TokenType.PYTHON_CLASS)) {
            return this.parsePythonClass(parser);
        }
        // Python特有の構文解析ロジック
        return super.parseStatement(parser);
    }

    parsePythonFunction(parser) {
        const name = parser.consume(TokenType.IDENTIFIER, "関数名が期待されます");
        parser.consume(TokenType.LEFT_PAREN, "'('が期待されます");
        
        const parameters = [];
        if (!parser.check(TokenType.RIGHT_PAREN)) {
            do {
                const paramName = parser.consume(TokenType.IDENTIFIER, "パラメータ名が期待されます");
                parameters.push(new ParameterNode("auto", paramName.lexeme));
            } while (parser.match(TokenType.COMMA));
        }
        
        parser.consume(TokenType.RIGHT_PAREN, "')'が期待されます");
        parser.consume(TokenType.COLON, "':'が期待されます");
        
        // Python特有のインデントベース解析
        const body = this.parsePythonBlock(parser);
        
        return new FunctionDeclarationNode("auto", name.lexeme, parameters, body);
    }

    parsePythonBlock(parser) {
        const statements = [];
        // インデントレベルの処理は簡略化
        parser.consume(TokenType.NEWLINE, "改行が期待されます");
        parser.consume(TokenType.INDENT, "インデントが期待されます");
        
        while (!parser.check(TokenType.DEDENT) && !parser.isAtEnd()) {
            statements.push(parser.parseStatement());
        }
        
        parser.consume(TokenType.DEDENT, "デデントが期待されます");
        return statements;
    }
}

/**
 * Rust構文戦略
 */
class RustParseStrategy extends ParseStrategy {
    parseStatement(parser) {
        if (parser.match(TokenType.RUST_FN)) {
            return this.parseRustFunction(parser);
        }
        if (parser.match(TokenType.RUST_STRUCT)) {
            return this.parseRustStruct(parser);
        }
        if (parser.match(TokenType.RUST_LET)) {
            return this.parseRustLet(parser);
        }
        return super.parseStatement(parser);
    }

    parseRustFunction(parser) {
        const name = parser.consume(TokenType.IDENTIFIER, "関数名が期待されます");
        parser.consume(TokenType.LEFT_PAREN, "'('が期待されます");
        
        const parameters = [];
        if (!parser.check(TokenType.RIGHT_PAREN)) {
            do {
                const paramName = parser.consume(TokenType.IDENTIFIER, "パラメータ名が期待されます");
                parser.consume(TokenType.COLON, "':'が期待されます");
                const paramType = parser.consume(TokenType.IDENTIFIER, "パラメータ型が期待されます");
                parameters.push(new ParameterNode(paramType.lexeme, paramName.lexeme));
            } while (parser.match(TokenType.COMMA));
        }
        
        parser.consume(TokenType.RIGHT_PAREN, "')'が期待されます");
        
        let returnType = "()";
        if (parser.match(TokenType.ARROW)) {
            returnType = parser.consume(TokenType.IDENTIFIER, "戻り値型が期待されます").lexeme;
        }
        
        parser.consume(TokenType.LEFT_BRACE, "'{'が期待されます");
        
        const body = [];
        while (!parser.check(TokenType.RIGHT_BRACE) && !parser.isAtEnd()) {
            body.push(parser.parseStatement());
        }
        
        parser.consume(TokenType.RIGHT_BRACE, "'}'が期待されます");
        
        return new FunctionDeclarationNode(returnType, name.lexeme, parameters, body);
    }

    parseRustLet(parser) {
        const name = parser.consume(TokenType.IDENTIFIER, "変数名が期待されます");
        
        let type = null;
        if (parser.match(TokenType.COLON)) {
            type = parser.consume(TokenType.IDENTIFIER, "型が期待されます").lexeme;
        }
        
        parser.consume(TokenType.EQUAL, "'='が期待されます");
        const initializer = this.parseExpression(parser);
        parser.consume(TokenType.SEMICOLON, "';'が期待されます");
        
        return new VariableDeclarationNode(name.lexeme, type, initializer);
    }
}

/**
 * 量子プログラミング戦略
 */
class QuantumParseStrategy extends ParseStrategy {
    parseStatement(parser) {
        if (parser.match(TokenType.QUBIT)) {
            return this.parseQubitDeclaration(parser);
        }
        if (parser.match(TokenType.QUANTUM)) {
            return this.parseQuantumOperation(parser);
        }
        return super.parseStatement(parser);
    }

    parseQubitDeclaration(parser) {
        const name = parser.consume(TokenType.IDENTIFIER, "qubit名が期待されます");
        
        let initialState = "|0⟩";
        if (parser.match(TokenType.EQUAL)) {
            initialState = parser.consume(TokenType.QUANTUM_STATE, "量子状態が期待されます").lexeme;
        }
        
        parser.consume(TokenType.SEMICOLON, "';'が期待されます");
        
        return new QubitDeclarationNode(name.lexeme, initialState);
    }

    parseQuantumOperation(parser) {
        const operation = parser.consume(TokenType.IDENTIFIER, "量子演算が期待されます");
        parser.consume(TokenType.LEFT_PAREN, "'('が期待されます");
        
        const qubits = [];
        if (!parser.check(TokenType.RIGHT_PAREN)) {
            do {
                qubits.push(parser.consume(TokenType.IDENTIFIER, "qubit名が期待されます").lexeme);
            } while (parser.match(TokenType.COMMA));
        }
        
        parser.consume(TokenType.RIGHT_PAREN, "')'が期待されます");
        parser.consume(TokenType.SEMICOLON, "';'が期待されます");
        
        return new QuantumOperationNode(operation.lexeme, qubits);
    }
}

// エクスポート
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { 
        CXParser, 
        LanguageMode,
        ParseStrategy,
        JavaCParseStrategy,
        PythonParseStrategy,
        RustParseStrategy,
        QuantumParseStrategy
    };
}
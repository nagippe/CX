/**
 * CX言語字句解析器 (JavaScript実装)
 * 44言語統合対応トークナイザー
 */

class CXLexer {
    constructor(source) {
        this.source = source;
        this.position = 0;
        this.line = 1;
        this.column = 1;
        this.tokens = [];
        this.currentLanguageMode = 'java'; // デフォルトはJava風
    }

    // トークン型定義
    static TokenType = {
        // リテラル
        INTEGER: 'INTEGER',
        FLOAT: 'FLOAT',
        STRING: 'STRING',
        BOOLEAN: 'BOOLEAN',
        
        // 識別子・キーワード
        IDENTIFIER: 'IDENTIFIER',
        KEYWORD: 'KEYWORD',
        
        // 演算子
        PLUS: 'PLUS',
        MINUS: 'MINUS',
        MULTIPLY: 'MULTIPLY',
        DIVIDE: 'DIVIDE',
        ASSIGN: 'ASSIGN',
        EQUAL: 'EQUAL',
        NOT_EQUAL: 'NOT_EQUAL',
        LESS_THAN: 'LESS_THAN',
        GREATER_THAN: 'GREATER_THAN',
        
        // 区切り文字
        SEMICOLON: 'SEMICOLON',
        COMMA: 'COMMA',
        DOT: 'DOT',
        COLON: 'COLON',
        
        // 括弧
        LPAREN: 'LPAREN',
        RPAREN: 'RPAREN',
        LBRACE: 'LBRACE',
        RBRACE: 'RBRACE',
        LBRACKET: 'LBRACKET',
        RBRACKET: 'RBRACKET',
        
        // 特殊
        ANNOTATION: 'ANNOTATION',
        QUANTUM_STATE: 'QUANTUM_STATE',
        LAMBDA_ARROW: 'LAMBDA_ARROW',
        OWNERSHIP: 'OWNERSHIP',
        
        // 制御
        EOF: 'EOF',
        NEWLINE: 'NEWLINE',
        WHITESPACE: 'WHITESPACE'
    };

    // 44言語統合キーワード
    static Keywords = {
        // Java/C#/C++共通
        'class': 'CLASS',
        'interface': 'INTERFACE',
        'public': 'PUBLIC',
        'private': 'PRIVATE',
        'protected': 'PROTECTED',
        'static': 'STATIC',
        'final': 'FINAL',
        'abstract': 'ABSTRACT',
        'extends': 'EXTENDS',
        'implements': 'IMPLEMENTS',
        'new': 'NEW',
        'this': 'THIS',
        'super': 'SUPER',
        'void': 'VOID',
        'return': 'RETURN',
        'if': 'IF',
        'else': 'ELSE',
        'while': 'WHILE',
        'for': 'FOR',
        'do': 'DO',
        'switch': 'SWITCH',
        'case': 'CASE',
        'default': 'DEFAULT',
        'break': 'BREAK',
        'continue': 'CONTINUE',
        'try': 'TRY',
        'catch': 'CATCH',
        'finally': 'FINALLY',
        'throw': 'THROW',
        'throws': 'THROWS',
        
        // Rust風
        'fn': 'FN',
        'let': 'LET',
        'mut': 'MUT',
        'match': 'MATCH',
        'impl': 'IMPL',
        'trait': 'TRAIT',
        'own': 'OWN',
        'borrow': 'BORROW',
        
        // Go風
        'go': 'GO',
        'chan': 'CHAN',
        'select': 'SELECT',
        'defer': 'DEFER',
        
        // Python風
        'def': 'DEF',
        'lambda': 'LAMBDA',
        'yield': 'YIELD',
        'with': 'WITH',
        'as': 'AS',
        'import': 'IMPORT',
        'from': 'FROM',
        
        // JavaScript風
        'var': 'VAR',
        'const': 'CONST',
        'function': 'FUNCTION',
        'async': 'ASYNC',
        'await': 'AWAIT',
        'promise': 'PROMISE',
        
        // 量子プログラミング
        'quantum': 'QUANTUM',
        'qubit': 'QUBIT',
        'measure': 'MEASURE',
        'circuit': 'CIRCUIT',
        
        // メモリ管理
        'gc_managed': 'GC_MANAGED',
        'manual_managed': 'MANUAL_MANAGED',
        'smart_pointer': 'SMART_POINTER',
        'unique': 'UNIQUE',
        'shared': 'SHARED',
        'weak': 'WEAK',
        
        // 型システム
        'int': 'INT',
        'long': 'LONG',
        'float': 'FLOAT',
        'double': 'DOUBLE',
        'boolean': 'BOOLEAN',
        'string': 'STRING',
        'char': 'CHAR',
        'byte': 'BYTE',
        'any': 'ANY',
        'dynamic': 'DYNAMIC'
    };

    // メイン字句解析メソッド
    tokenize() {
        while (this.position < this.source.length) {
            this.skipWhitespace();
            
            if (this.position >= this.source.length) break;

            const char = this.source[this.position];
            
            // コメント処理
            if (char === '/' && this.peek() === '/') {
                this.skipLineComment();
                continue;
            }
            
            if (char === '/' && this.peek() === '*') {
                this.skipBlockComment();
                continue;
            }

            // アノテーション
            if (char === '@') {
                this.readAnnotation();
                continue;
            }

            // 量子状態記法
            if (char === '|' && this.isQuantumState()) {
                this.readQuantumState();
                continue;
            }

            // 文字列リテラル
            if (char === '"' || char === "'") {
                this.readStringLiteral(char);
                continue;
            }

            // 数値リテラル
            if (this.isDigit(char)) {
                this.readNumberLiteral();
                continue;
            }

            // 識別子・キーワード
            if (this.isLetter(char) || char === '_') {
                this.readIdentifier();
                continue;
            }

            // 演算子・区切り文字
            this.readOperatorOrPunctuation();
        }

        this.addToken(CXLexer.TokenType.EOF, '');
        return this.tokens;
    }

    // 識別子読み取り
    readIdentifier() {
        const start = this.position;
        
        while (this.position < this.source.length && 
               (this.isLetterOrDigit(this.source[this.position]) || this.source[this.position] === '_')) {
            this.advance();
        }
        
        const text = this.source.substring(start, this.position);
        const tokenType = CXLexer.Keywords[text] || CXLexer.TokenType.IDENTIFIER;
        
        this.addToken(tokenType, text);
    }

    // 数値リテラル読み取り
    readNumberLiteral() {
        const start = this.position;
        
        // 整数部分
        while (this.isDigit(this.source[this.position])) {
            this.advance();
        }
        
        // 小数点チェック
        if (this.source[this.position] === '.' && this.isDigit(this.peek())) {
            this.advance(); // '.'をスキップ
            
            // 小数部分
            while (this.isDigit(this.source[this.position])) {
                this.advance();
            }
            
            const text = this.source.substring(start, this.position);
            this.addToken(CXLexer.TokenType.FLOAT, text);
        } else {
            const text = this.source.substring(start, this.position);
            this.addToken(CXLexer.TokenType.INTEGER, text);
        }
    }

    // 文字列リテラル読み取り
    readStringLiteral(quote) {
        const start = this.position;
        this.advance(); // 開始クォートをスキップ
        
        while (this.position < this.source.length && this.source[this.position] !== quote) {
            if (this.source[this.position] === '\\') {
                this.advance(); // エスケープ文字をスキップ
            }
            this.advance();
        }
        
        if (this.position >= this.source.length) {
            throw new Error(`Unterminated string at line ${this.line}`);
        }
        
        this.advance(); // 終了クォートをスキップ
        
        const text = this.source.substring(start, this.position);
        this.addToken(CXLexer.TokenType.STRING, text);
    }

    // 量子状態記法読み取り
    readQuantumState() {
        const start = this.position;
        this.advance(); // '|'をスキップ
        
        while (this.position < this.source.length && this.source[this.position] !== '⟩') {
            this.advance();
        }
        
        if (this.position < this.source.length) {
            this.advance(); // '⟩'をスキップ
        }
        
        const text = this.source.substring(start, this.position);
        this.addToken(CXLexer.TokenType.QUANTUM_STATE, text);
    }

    // アノテーション読み取り
    readAnnotation() {
        const start = this.position;
        this.advance(); // '@'をスキップ
        
        // アノテーション名
        while (this.position < this.source.length && 
               (this.isLetterOrDigit(this.source[this.position]) || this.source[this.position] === '_')) {
            this.advance();
        }
        
        const text = this.source.substring(start, this.position);
        this.addToken(CXLexer.TokenType.ANNOTATION, text);
        
        // 言語モード切り替え
        if (text.endsWith('_mode')) {
            const language = text.substring(1, text.length - 5); // @と_modeを除去
            this.currentLanguageMode = language;
        }
    }

    // 演算子・区切り文字読み取り
    readOperatorOrPunctuation() {
        const char = this.source[this.position];
        
        switch (char) {
            case '+': this.addToken(CXLexer.TokenType.PLUS, char); break;
            case '-': 
                if (this.peek() === '>') {
                    this.advance();
                    this.addToken(CXLexer.TokenType.LAMBDA_ARROW, '->');
                } else {
                    this.addToken(CXLexer.TokenType.MINUS, char);
                }
                break;
            case '*': this.addToken(CXLexer.TokenType.MULTIPLY, char); break;
            case '/': this.addToken(CXLexer.TokenType.DIVIDE, char); break;
            case '=':
                if (this.peek() === '=') {
                    this.advance();
                    this.addToken(CXLexer.TokenType.EQUAL, '==');
                } else {
                    this.addToken(CXLexer.TokenType.ASSIGN, char);
                }
                break;
            case '!':
                if (this.peek() === '=') {
                    this.advance();
                    this.addToken(CXLexer.TokenType.NOT_EQUAL, '!=');
                }
                break;
            case '<': this.addToken(CXLexer.TokenType.LESS_THAN, char); break;
            case '>': this.addToken(CXLexer.TokenType.GREATER_THAN, char); break;
            case ';': this.addToken(CXLexer.TokenType.SEMICOLON, char); break;
            case ',': this.addToken(CXLexer.TokenType.COMMA, char); break;
            case '.': this.addToken(CXLexer.TokenType.DOT, char); break;
            case ':': this.addToken(CXLexer.TokenType.COLON, char); break;
            case '(': this.addToken(CXLexer.TokenType.LPAREN, char); break;
            case ')': this.addToken(CXLexer.TokenType.RPAREN, char); break;
            case '{': this.addToken(CXLexer.TokenType.LBRACE, char); break;
            case '}': this.addToken(CXLexer.TokenType.RBRACE, char); break;
            case '[': this.addToken(CXLexer.TokenType.LBRACKET, char); break;
            case ']': this.addToken(CXLexer.TokenType.RBRACKET, char); break;
            default:
                throw new Error(`Unexpected character '${char}' at line ${this.line}, column ${this.column}`);
        }
        
        this.advance();
    }

    // ユーティリティメソッド
    advance() {
        if (this.position < this.source.length) {
            if (this.source[this.position] === '\n') {
                this.line++;
                this.column = 1;
            } else {
                this.column++;
            }
            this.position++;
        }
    }

    peek() {
        return this.position + 1 < this.source.length ? this.source[this.position + 1] : '\0';
    }

    isDigit(char) {
        return char >= '0' && char <= '9';
    }

    isLetter(char) {
        return (char >= 'a' && char <= 'z') || (char >= 'A' && char <= 'Z');
    }

    isLetterOrDigit(char) {
        return this.isLetter(char) || this.isDigit(char);
    }

    isQuantumState() {
        // |0⟩, |1⟩, |+⟩, |-⟩ などの量子状態記法をチェック
        let pos = this.position + 1;
        while (pos < this.source.length && this.source[pos] !== '⟩') {
            pos++;
        }
        return pos < this.source.length && this.source[pos] === '⟩';
    }

    skipWhitespace() {
        while (this.position < this.source.length) {
            const char = this.source[this.position];
            if (char === ' ' || char === '\t' || char === '\r') {
                this.advance();
            } else if (char === '\n') {
                this.addToken(CXLexer.TokenType.NEWLINE, char);
                this.advance();
                break;
            } else {
                break;
            }
        }
    }

    skipLineComment() {
        while (this.position < this.source.length && this.source[this.position] !== '\n') {
            this.advance();
        }
    }

    skipBlockComment() {
        this.advance(); // '/'
        this.advance(); // '*'
        
        while (this.position < this.source.length - 1) {
            if (this.source[this.position] === '*' && this.source[this.position + 1] === '/') {
                this.advance(); // '*'
                this.advance(); // '/'
                break;
            }
            this.advance();
        }
    }

    addToken(type, text) {
        this.tokens.push({
            type: type,
            text: text,
            line: this.line,
            column: this.column - text.length,
            languageMode: this.currentLanguageMode
        });
    }
}

// 使用例
const sourceCode = `
@java_mode
public class Example {
    @quantum
    fn quantum_hello() {
        Qubit q = |0⟩;
        println("Hello Quantum!");
    }
}
`;

const lexer = new CXLexer(sourceCode);
const tokens = lexer.tokenize();

console.log('CX言語字句解析結果:');
tokens.forEach(token => {
    console.log(`${token.type}: "${token.text}" (${token.line}:${token.column}) [${token.languageMode}]`);
});

module.exports = CXLexer;
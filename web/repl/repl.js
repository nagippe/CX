/**
 * CX言語 オンライン REPL - JavaScript実装
 * 44言語統合プロトタイプのWebインターフェース
 */

class CXWebREPL {
    constructor() {
        this.currentMode = 'java_c_base';
        this.history = [];
        this.historyIndex = 0;
        this.interpreter = null;
        
        this.initializeElements();
        this.initializeEventListeners();
        this.initializeInterpreter();
        
        // デモ用のサンプル実行環境（実際のインタープリターは別実装）
        this.sampleOutputs = this.initializeSampleOutputs();
    }

    initializeElements() {
        this.replInput = document.getElementById('replInput');
        this.replHistory = document.getElementById('replHistory');
        this.currentModeEl = document.getElementById('currentMode');
        this.executeBtn = document.getElementById('executeBtn');
        this.clearBtn = document.getElementById('clearBtn');
        this.examplesBtn = document.getElementById('examplesBtn');
        this.helpBtn = document.getElementById('helpBtn');
        this.modal = document.getElementById('modal');
        this.modalTitle = document.getElementById('modalTitle');
        this.modalContent = document.getElementById('modalContent');
        this.closeModal = document.getElementById('closeModal');
    }

    initializeEventListeners() {
        // Enter キーでの実行
        this.replInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                if (e.ctrlKey || e.metaKey) {
                    this.executeCode();
                } else {
                    this.executeCode();
                }
                e.preventDefault();
            } else if (e.key === 'ArrowUp') {
                this.navigateHistory(-1);
                e.preventDefault();
            } else if (e.key === 'ArrowDown') {
                this.navigateHistory(1);
                e.preventDefault();
            } else if (e.ctrlKey && e.key === 'l') {
                this.clearHistory();
                e.preventDefault();
            }
        });

        // ボタンイベント
        this.executeBtn.addEventListener('click', () => this.executeCode());
        this.clearBtn.addEventListener('click', () => this.clearHistory());
        this.examplesBtn.addEventListener('click', () => this.showExamples());
        this.helpBtn.addEventListener('click', () => this.showHelp());
        this.closeModal.addEventListener('click', () => this.hideModal());

        // 言語セレクター
        document.querySelectorAll('.language-selector').forEach(selector => {
            selector.addEventListener('click', (e) => {
                const lang = e.target.dataset.lang;
                this.switchLanguageMode(lang);
            });
        });

        // サンプルコード
        document.querySelectorAll('.sample-code').forEach(sample => {
            sample.addEventListener('click', (e) => {
                const code = e.currentTarget.dataset.code;
                this.replInput.value = code;
                this.replInput.focus();
            });
        });

        // モーダル外クリックで閉じる
        this.modal.addEventListener('click', (e) => {
            if (e.target === this.modal) {
                this.hideModal();
            }
        });
    }

    initializeInterpreter() {
        // 実際のCXインタープリターの初期化
        // プロトタイプ版では簡略化されたシミュレーション
        console.log('CX Interpreter initialized in demo mode');
    }

    initializeSampleOutputs() {
        return {
            'println("Hello, CX World!");': {
                output: 'Hello, CX World!',
                type: 'success'
            },
            'print("Hello, CX World!");': {
                output: 'Hello, CX World!',
                type: 'success'
            },
            '@lang(python)\nprint("Python mode!")': {
                output: 'Python mode!\nLanguage mode switched: java_c_base -> python',
                type: 'success'
            },
            '@lang(rust)\nprintln!("Rust style!");': {
                output: 'Rust style!\nLanguage mode switched: java_c_base -> rust',
                type: 'success'
            },
            '@lang(quantum)\nqubit q = |0⟩;\nquantum H(q);\nprint(q);': {
                output: 'Qubit created: |0⟩\nHadamard gate applied\nQuantum state: 0.707|0⟩ + 0.707|1⟩',
                type: 'success'
            },
            'int x = 10;\nint y = 20;\nprintln(x + y);': {
                output: '30',
                type: 'success'
            },
            '@lang(javascript)\nconsole.log("JS style!");': {
                output: 'JS style!\nLanguage mode switched: java_c_base -> javascript',
                type: 'success'
            },
            'help': {
                output: this.getHelpText(),
                type: 'info'
            },
            'version': {
                output: 'CX Language v0.1.0-prototype\n44-Language Integration System\nBuild: 2025.09.08',
                type: 'info'
            },
            'modes': {
                output: 'Available language modes:\njava, c, cpp, csharp, python, javascript, rust, go, swift, kotlin, scala, haskell, erlang, sql, matlab, r, julia, php, ruby, perl, quantum',
                type: 'info'
            }
        };
    }

    executeCode() {
        const code = this.replInput.value.trim();
        if (!code) return;

        // 履歴に追加
        this.history.push(code);
        this.historyIndex = this.history.length;

        // 入力を表示
        this.addToHistory(`CX> ${code}`, 'input');

        // コマンド処理
        if (this.isSpecialCommand(code)) {
            this.executeSpecialCommand(code);
        } else {
            this.executeUserCode(code);
        }

        // 入力をクリア
        this.replInput.value = '';
        this.scrollToBottom();
    }

    isSpecialCommand(code) {
        const commands = ['help', 'clear', 'version', 'modes', 'exit'];
        return commands.includes(code.toLowerCase());
    }

    executeSpecialCommand(code) {
        switch (code.toLowerCase()) {
            case 'help':
                this.addToHistory(this.getHelpText(), 'info');
                break;
            case 'clear':
                this.clearHistory();
                break;
            case 'version':
                this.addToHistory('CX Language v0.1.0-prototype\\n44-Language Integration System\\nBuild: 2025.09.08', 'info');
                break;
            case 'modes':
                this.addToHistory('Available language modes:\\njava, c, cpp, csharp, python, javascript, rust, go, swift, kotlin, scala, haskell, erlang, sql, matlab, r, julia, php, ruby, perl, quantum', 'info');
                break;
            case 'exit':
                this.addToHistory('Thank you for using CX Language REPL!', 'info');
                break;
        }
    }

    executeUserCode(code) {
        try {
            // 言語モード切り替えの検出
            if (code.includes('@lang(')) {
                this.handleLanguageModeSwitch(code);
                return;
            }

            // サンプル出力の検索
            let output = null;
            let matchedKey = null;
            
            for (const [key, value] of Object.entries(this.sampleOutputs)) {
                if (this.codesMatch(code, key)) {
                    output = value;
                    matchedKey = key;
                    break;
                }
            }

            if (output) {
                this.addToHistory(output.output, output.type);
            } else {
                // デフォルトの処理（実際の実装では本物のインタープリター）
                this.simulateExecution(code);
            }
            
        } catch (error) {
            this.addToHistory(`Error: ${error.message}`, 'error');
        }
    }

    codesMatch(input, pattern) {
        // 簡単なコードマッチング（改行やスペースを正規化）
        const normalize = (str) => str.replace(/\\s+/g, ' ').trim();
        return normalize(input) === normalize(pattern);
    }

    handleLanguageModeSwitch(code) {
        const langMatch = code.match(/@lang\\((\\w+)\\)/);
        if (langMatch) {
            const newMode = langMatch[1];
            const previousMode = this.currentMode;
            this.switchLanguageMode(newMode);
            
            this.addToHistory(`Language mode switched: ${previousMode} -> ${newMode}`, 'info');
            
            // 残りのコードがあれば実行
            const remainingCode = code.replace(/@lang\\(\\w+\\)\\s*\\n?/, '').trim();
            if (remainingCode) {
                setTimeout(() => {
                    this.addToHistory(`CX> ${remainingCode}`, 'input');
                    this.executeUserCode(remainingCode);
                }, 100);
            }
        }
    }

    switchLanguageMode(mode) {
        this.currentMode = mode;
        
        // UIの更新
        const modeNames = {
            'java': 'Java',
            'c': 'C',
            'cpp': 'C++',
            'csharp': 'C#',
            'python': 'Python',
            'javascript': 'JavaScript',
            'rust': 'Rust',
            'go': 'Go',
            'swift': 'Swift',
            'kotlin': 'Kotlin',
            'scala': 'Scala',
            'haskell': 'Haskell',
            'erlang': 'Erlang',
            'sql': 'SQL',
            'matlab': 'MATLAB',
            'r': 'R',
            'julia': 'Julia',
            'php': 'PHP',
            'ruby': 'Ruby',
            'perl': 'Perl',
            'quantum': 'Quantum',
            'java_c_base': 'Java/C Base'
        };
        
        this.currentModeEl.textContent = modeNames[mode] || mode;
        
        // 言語セレクターの更新
        document.querySelectorAll('.language-selector').forEach(selector => {
            selector.classList.remove('bg-blue-600');
            if (selector.dataset.lang === mode) {
                selector.classList.add('bg-blue-600');
            }
        });
    }

    simulateExecution(code) {
        // 簡単な式の評価
        if (this.isSimpleExpression(code)) {
            try {
                const result = this.evaluateSimpleExpression(code);
                this.addToHistory(result.toString(), 'success');
                return;
            } catch (e) {
                // 評価できない場合は下に続く
            }
        }

        // パターンベースの応答
        if (code.includes('println') || code.includes('print')) {
            const messageMatch = code.match(/println?\\(["'](.+?)["']\\)/);
            if (messageMatch) {
                this.addToHistory(messageMatch[1], 'success');
                return;
            }
        }

        if (code.includes('qubit')) {
            this.addToHistory('Quantum bit created in superposition state', 'success');
            return;
        }

        if (code.includes('SELECT') || code.includes('select')) {
            this.addToHistory('Query executed successfully\\nRows affected: 3', 'success');
            return;
        }

        // デフォルト応答
        this.addToHistory(`Code executed: ${code}\\n(Note: This is a prototype REPL. Full CX interpreter is under development.)`, 'info');
    }

    isSimpleExpression(code) {
        // 単純な算術式かどうかをチェック
        return /^[\\d\\s\\+\\-\\*\\/\\(\\)]+$/.test(code);
    }

    evaluateSimpleExpression(code) {
        // 安全でない eval を避けて、簡単な式のみを評価
        try {
            // 危険な文字が含まれていないかチェック
            if (/[a-zA-Z_$]/.test(code)) {
                throw new Error('Invalid expression');
            }
            return Function(`"use strict"; return (${code})`)();
        } catch (e) {
            throw new Error('Invalid expression');
        }
    }

    addToHistory(text, type = 'output') {
        const div = document.createElement('div');
        div.className = `output-${type}`;
        
        if (type === 'input') {
            div.innerHTML = `<span class="terminal-prompt">${text}</span>`;
        } else {
            div.textContent = text;
        }
        
        this.replHistory.appendChild(div);
        this.scrollToBottom();
    }

    clearHistory() {
        this.replHistory.innerHTML = `
            <div class="output-info">
                <i class="fas fa-rocket mr-2"></i>CX言語 オンラインREPLへようこそ！
            </div>
            <div class="text-gray-400 text-sm">
                44の言語パラダイムを統合した革新的プログラミング言語を体験してください。
            </div>
            <div class="text-gray-400 text-sm">
                使用可能な言語モード: java, c, python, rust, javascript, quantum, sql, go, haskell, matlab
            </div>
            <div class="text-gray-400 text-sm mb-4">
                例: <code class="bg-gray-800 px-1 rounded">@lang(python)</code> でPythonモードに切り替え
            </div>
        `;
    }

    navigateHistory(direction) {
        if (this.history.length === 0) return;
        
        this.historyIndex += direction;
        
        if (this.historyIndex < 0) {
            this.historyIndex = 0;
        } else if (this.historyIndex >= this.history.length) {
            this.historyIndex = this.history.length;
            this.replInput.value = '';
            return;
        }
        
        this.replInput.value = this.history[this.historyIndex] || '';
    }

    scrollToBottom() {
        this.replHistory.scrollTop = this.replHistory.scrollHeight;
    }

    showExamples() {
        this.modalTitle.textContent = 'CX言語サンプルコード';
        this.modalContent.innerHTML = `
            <div class="space-y-4">
                <div>
                    <h4 class="font-semibold mb-2">基本的なHello World</h4>
                    <pre class="bg-gray-900 p-3 rounded text-sm"><code>println("Hello, CX World!");</code></pre>
                </div>
                
                <div>
                    <h4 class="font-semibold mb-2">Pythonスタイルのリスト処理</h4>
                    <pre class="bg-gray-900 p-3 rounded text-sm"><code>@lang(python)
numbers = [1, 2, 3, 4, 5]
squares = [x**2 for x in numbers]
print(f"Squares: {squares}")</code></pre>
                </div>
                
                <div>
                    <h4 class="font-semibold mb-2">Rustスタイルの所有権管理</h4>
                    <pre class="bg-gray-900 p-3 rounded text-sm"><code>@lang(rust)
let mut data: Vec&lt;i32&gt; = vec![1, 2, 3];
data.push(4);
println!("Data: {:?}", data);</code></pre>
                </div>
                
                <div>
                    <h4 class="font-semibold mb-2">量子プログラミング</h4>
                    <pre class="bg-gray-900 p-3 rounded text-sm"><code>@lang(quantum)
qubit q1 = |0⟩;
qubit q2 = |0⟩;
quantum H(q1);
quantum CNOT(q1, q2);
int result = measure(q1);</code></pre>
                </div>
                
                <div>
                    <h4 class="font-semibold mb-2">SQLスタイルのデータクエリ</h4>
                    <pre class="bg-gray-900 p-3 rounded text-sm"><code>@lang(sql)
SELECT name, age 
FROM users 
WHERE age > 25 
ORDER BY name;</code></pre>
                </div>
                
                <div>
                    <h4 class="font-semibold mb-2">JavaScriptスタイルの非同期処理</h4>
                    <pre class="bg-gray-900 p-3 rounded text-sm"><code>@lang(javascript)
async function fetchData() {
    const result = await fetch('/api/data');
    console.log('Data received:', result);
}
fetchData();</code></pre>
                </div>
            </div>
        `;
        this.showModal();
    }

    showHelp() {
        this.modalTitle.textContent = 'CX言語 REPL ヘルプ';
        this.modalContent.innerHTML = `
            <div class="space-y-4">
                <div>
                    <h4 class="font-semibold mb-2">基本的な使い方</h4>
                    <ul class="list-disc list-inside text-sm space-y-1">
                        <li>コードを入力してEnterキーで実行</li>
                        <li>Ctrl+Enterでも実行可能</li>
                        <li>↑↓キーで履歴を移動</li>
                        <li>Ctrl+Lで画面をクリア</li>
                    </ul>
                </div>
                
                <div>
                    <h4 class="font-semibold mb-2">言語モード切り替え</h4>
                    <p class="text-sm mb-2">@lang(言語名) で言語モードを切り替え：</p>
                    <ul class="list-disc list-inside text-sm space-y-1">
                        <li><code>@lang(python)</code> - Pythonモード</li>
                        <li><code>@lang(rust)</code> - Rustモード</li>
                        <li><code>@lang(javascript)</code> - JavaScriptモード</li>
                        <li><code>@lang(quantum)</code> - 量子プログラミングモード</li>
                        <li><code>@lang(sql)</code> - SQLモード</li>
                    </ul>
                </div>
                
                <div>
                    <h4 class="font-semibold mb-2">特殊コマンド</h4>
                    <ul class="list-disc list-inside text-sm space-y-1">
                        <li><code>help</code> - このヘルプを表示</li>
                        <li><code>clear</code> - 画面をクリア</li>
                        <li><code>version</code> - バージョン情報を表示</li>
                        <li><code>modes</code> - 利用可能な言語モードを表示</li>
                    </ul>
                </div>
                
                <div>
                    <h4 class="font-semibold mb-2">44言語統合機能</h4>
                    <p class="text-sm">CX言語は以下の特徴を持ちます：</p>
                    <ul class="list-disc list-inside text-sm space-y-1 mt-2">
                        <li>Java/Cをベースとした構文</li>
                        <li>動的言語モード切り替え</li>
                        <li>量子コンピューティング対応</li>
                        <li>メモリ安全性とパフォーマンスの両立</li>
                        <li>クロスプラットフォーム対応</li>
                    </ul>
                </div>
            </div>
        `;
        this.showModal();
    }

    getHelpText() {
        return `CX Language REPL Help
====================

Basic Commands:
- Enter: Execute code
- ↑↓: Navigate history  
- Ctrl+L: Clear screen
- help: Show this help
- clear: Clear history
- version: Show version
- modes: Show language modes

Language Switching:
- @lang(python): Switch to Python mode
- @lang(rust): Switch to Rust mode  
- @lang(javascript): Switch to JavaScript mode
- @lang(quantum): Switch to Quantum mode
- @lang(sql): Switch to SQL mode

Example:
CX> @lang(python)
CX> print("Hello from Python!")
CX> @lang(rust)
CX> println!("Hello from Rust!");

Type 'examples' for more code samples.`;
    }

    showModal() {
        this.modal.classList.remove('hidden');
        this.modal.classList.add('flex');
    }

    hideModal() {
        this.modal.classList.add('hidden');
        this.modal.classList.remove('flex');
    }
}

// REPL初期化
document.addEventListener('DOMContentLoaded', () => {
    window.cxRepl = new CXWebREPL();
    console.log('CX Language REPL initialized');
});
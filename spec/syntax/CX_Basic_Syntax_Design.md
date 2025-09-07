# CX言語基本構文設計

## 概要
CX言語は44言語の優れた構文要素を統合し、JavaとC言語をベースとした読みやすく強力な構文を提供します。

---

## 1. 基本構文原則

### 1.1 設計原則
- **Javaベース**: 親しみやすさと可読性を重視
- **C言語互換**: 低レベル制御とパフォーマンス
- **モダン機能**: 現代的プログラミング言語機能
- **多様性**: 複数の記述スタイルサポート
- **統合性**: 44言語機能の自然な統合

### 1.2 文法の階層
1. **Core Syntax**: Java/C ベース構文
2. **Extension Syntax**: 他言語からの拡張構文
3. **Domain Specific**: 特定領域向け構文
4. **Meta Syntax**: メタプログラミング構文

---

## 2. 変数宣言と型システム

### 2.1 基本変数宣言
```cx
// Java風型宣言
int age = 25;
String name = "Alice";
double pi = 3.14159;
boolean is_active = true;

// C風ポインタ（低レベル制御用）
int* ptr = &age;
char buffer[256];

// 型推論（Kotlin/Swift風）
var count = 42;        // int推論
var message = "hello"; // String推論
val PI = 3.14159;      // 不変（Kotlin風）

// 動的型（Python/JavaScript風）
dynamic any_value = 42;
any_value = "string";  // 型変更可能
```

### 2.2 修飾子・スコープ
```cx
// アクセス修飾子（Java風）
public int global_var = 100;
private String secret = "password";
protected double rate = 0.05;
internal int module_var = 0;  // C#風

// ストレージ修飾子（C/Rust風）
static int counter = 0;       // 静的変数
const double E = 2.71828;     // 定数
final String app_name = "CX"; // 不変（Java風）
volatile int signal = 0;      // volatile（C風）

// 所有権修飾子（Rust風）
own String owned_text = "hello";     // 所有
borrow &String text_ref = &owned_text; // 借用
shared String shared_text = "world"; // 共有
```

### 2.3 配列・コレクション
```cx
// 静的配列（C風）
int numbers[10];
int matrix[3][3] = {{1,2,3}, {4,5,6}, {7,8,9}};

// 動的配列（Java/C++風）
int[] dynamic_array = new int[size];
List<String> names = new ArrayList<>();
Vector<int> vec = {1, 2, 3, 4, 5};

// 配列リテラル（多言語統合）
var array1 = [1, 2, 3, 4, 5];        // JavaScript風
var array2 = {1, 2, 3, 4, 5};        // C風初期化
var slice = numbers[1..4];            // Rust/Go風スライス

// 連想配列・マップ（PHP/JavaScript風）
Map<String, int> ages = {
    "Alice" => 25,
    "Bob" => 30,
    "Charlie" => 35
};

// Python風辞書記法（オプション）
dict<String, int> scores = {
    "math": 95,
    "english": 88,
    "science": 92
};
```

---

## 3. 関数定義

### 3.1 基本関数構文
```cx
// Java風メソッド
public int add(int a, int b) {
    return a + b;
}

// C風関数
int multiply(int x, int y) {
    return x * y;
}

// 関数型言語風（Kotlin/Swift）
fn square(x: int) -> int {
    return x * x;
}

// 短縮形（Scala/Rust風）
fn cube(x: int) -> int = x * x * x;

// ラムダ・クロージャ（多言語統合）
var add_lambda = (int a, int b) -> int { return a + b; };
var multiply_closure = |x: int, y: int| -> int { x * y };
var simple_func = x => x * 2;  // JavaScript風アロー関数
```

### 3.2 高度な関数機能
```cx
// デフォルト引数（Python/C++風）
fn greet(String name, String prefix = "Hello") -> String {
    return prefix + " " + name;
}

// 可変長引数（Java/C風）
fn sum(int... numbers) -> int {
    int total = 0;
    for (int num : numbers) {
        total += num;
    }
    return total;
}

// 名前付き引数（Python/Kotlin風）
fn create_user(name: String, age: int, email: String = "") -> User {
    return new User(name, age, email);
}
var user = create_user(name: "Alice", age: 25);

// 関数オーバーロード（Java/C++風）
fn process(int value) -> String { return "Integer: " + value; }
fn process(String text) -> String { return "String: " + text; }
fn process(double number) -> String { return "Double: " + number; }

// ジェネリック関数（Java/C++風）
<T> fn swap(T a, T b) -> Tuple<T, T> {
    return Tuple(b, a);
}
```

### 3.3 非同期・並行関数
```cx
// async/await（C#/JavaScript風）
async fn fetch_data(String url) -> Promise<String> {
    Response response = await http.get(url);
    return await response.text();
}

// コルーチン（Kotlin風）
suspend fn expensive_operation() -> Result {
    yield; // 他のタスクに制御を譲る
    return compute_result();
}

// 並列実行（Go風）
fn concurrent_process() {
    go process_task_1();  // ゴルーチン風
    go process_task_2();
    
    // チャンネル通信
    Channel<int> ch = make_channel();
    go producer(ch);
    go consumer(ch);
}
```

---

## 4. クラス・オブジェクト指向

### 4.1 基本クラス定義
```cx
// Java風クラス
public class Person {
    // フィールド
    private String name;
    private int age;
    private String email;
    
    // コンストラクタ
    public Person(String name, int age) {
        this.name = name;
        this.age = age;
    }
    
    // メソッド
    public String getName() {
        return name;
    }
    
    public void setName(String name) {
        this.name = name;
    }
    
    public void greet() {
        System.out.println("Hello, I'm " + name);
    }
}
```

### 4.2 モダンクラス機能
```cx
// プロパティ（C#/Kotlin風）
public class Rectangle {
    public double Width { get; set; }
    public double Height { get; set; }
    
    public double Area {
        get => Width * Height;
    }
    
    // 自動プロパティ初期化（C#風）
    public String Color { get; set; } = "White";
}

// データクラス（Kotlin風）
data class Point(x: double, y: double) {
    // 自動生成: equals, hashCode, toString, copy
    
    fn distance_to(Point other) -> double {
        double dx = x - other.x;
        double dy = y - other.y;
        return Math.sqrt(dx*dx + dy*dy);
    }
}

// レコードクラス（Java 14風）
record User(String name, int age, String email) {
    // イミュータブル、自動実装
}
```

### 4.3 継承・ポリモーフィズム
```cx
// 継承（Java/C++風）
public abstract class Animal {
    protected String species;
    
    public Animal(String species) {
        this.species = species;
    }
    
    public abstract void make_sound();
    
    public void sleep() {
        System.out.println(species + " is sleeping");
    }
}

public class Dog extends Animal {
    private String breed;
    
    public Dog(String breed) {
        super("Canine");
        this.breed = breed;
    }
    
    @Override
    public void make_sound() {
        System.out.println("Woof! Woof!");
    }
    
    public void fetch() {
        System.out.println(breed + " is fetching");
    }
}

// 多重継承（C++風） - インターフェース経由
interface Flyable {
    void fly();
}

interface Swimmable {
    void swim();
}

class Duck extends Animal implements Flyable, Swimmable {
    public Duck() {
        super("Waterfowl");
    }
    
    public void make_sound() {
        System.out.println("Quack!");
    }
    
    public void fly() {
        System.out.println("Flying in the sky");
    }
    
    public void swim() {
        System.out.println("Swimming in the pond");
    }
}
```

### 4.4 インターフェース・トレイト
```cx
// インターフェース（Java風）
public interface Drawable {
    void draw();
    void move(int x, int y);
    
    // デフォルト実装（Java 8風）
    default void highlight() {
        System.out.println("Highlighting object");
    }
}

// トレイト（Rust/Scala風）
trait Serializable {
    fn serialize() -> String;
    fn deserialize(String data) -> Self;
    
    // デフォルト実装
    fn to_json() -> String {
        return "{\"data\": \"" + serialize() + "\"}";
    }
}

// ミックスイン（Ruby風）
mixin Timestamped {
    private DateTime created_at;
    private DateTime updated_at;
    
    fn touch() {
        updated_at = DateTime.now();
    }
}

class Document implements Drawable, Serializable with Timestamped {
    private String content;
    
    public void draw() {
        // 描画実装
    }
    
    public String serialize() {
        return content;
    }
}
```

---

## 5. 制御構文

### 5.1 条件分岐
```cx
// if文（Java/C風）
if (age >= 18) {
    System.out.println("Adult");
} else if (age >= 13) {
    System.out.println("Teenager");
} else {
    System.out.println("Child");
}

// 三項演算子（C/Java風）
String status = age >= 18 ? "Adult" : "Minor";

// switch文（Java/C風）
switch (day_of_week) {
    case MONDAY:
        System.out.println("Start of work week");
        break;
    case FRIDAY:
        System.out.println("TGIF!");
        break;
    default:
        System.out.println("Regular day");
        break;
}

// match式（Rust/Scala風）
String message = match day_of_week {
    MONDAY => "Start of work week",
    TUESDAY, WEDNESDAY, THURSDAY => "Weekday",
    FRIDAY => "TGIF!",
    SATURDAY, SUNDAY => "Weekend",
    _ => "Unknown day"
};

// パターンマッチング（Rust/Haskell風）
fn process_result(Result<String, Error> result) -> String {
    match result {
        Ok(value) => "Success: " + value,
        Err(error) => "Error: " + error.message(),
    }
}
```

### 5.2 ループ構文
```cx
// for文（Java/C風）
for (int i = 0; i < 10; i++) {
    System.out.println(i);
}

// 拡張for文（Java風）
int[] numbers = {1, 2, 3, 4, 5};
for (int num : numbers) {
    System.out.println(num);
}

// レンジベースfor（C++/Python風）
for (int i in 0..10) {
    System.out.println(i);
}

// forEach（JavaScript/Kotlin風）
numbers.forEach(num -> System.out.println(num));

// while文（Java/C風）
int count = 0;
while (count < 5) {
    System.out.println(count);
    count++;
}

// do-while文（Java/C風）
do {
    System.out.println("At least once");
} while (false);

// ループ内包表記（Python風）
List<int> squares = [x*x for x in range(1, 11) if x % 2 == 0];
Map<String, int> lengths = {key: key.length() for key in names};
```

---

## 6. 演算子

### 6.1 基本演算子
```cx
// 算術演算子（C/Java共通）
int a = 10, b = 3;
int sum = a + b;        // 加算: 13
int diff = a - b;       // 減算: 7
int product = a * b;    // 乗算: 30
int quotient = a / b;   // 除算: 3
int remainder = a % b;  // 剰余: 1
int power = a ** b;     // 累乗: 1000 (Python風)

// 代入演算子
a += 5;   // a = a + 5
a -= 3;   // a = a - 3
a *= 2;   // a = a * 2
a /= 4;   // a = a / 4
a %= 3;   // a = a % 3

// インクリメント・デクリメント（C/Java風）
int x = 5;
x++;      // 後置インクリメント: x = 6
++x;      // 前置インクリメント: x = 7
x--;      // 後置デクリメント: x = 6
--x;      // 前置デクリメント: x = 5
```

### 6.2 比較・論理演算子
```cx
// 比較演算子
boolean eq = (a == b);   // 等価
boolean ne = (a != b);   // 不等価
boolean lt = (a < b);    // 小なり
boolean le = (a <= b);   // 小なりイコール
boolean gt = (a > b);    // 大なり
boolean ge = (a >= b);   // 大なりイコール

// 三方比較（C++風）
int cmp = a <=> b;       // -1, 0, 1

// 論理演算子
boolean and_result = (a > 0) && (b > 0);  // 論理積
boolean or_result = (a > 0) || (b > 0);   // 論理和
boolean not_result = !(a > 0);            // 論理否定

// null安全演算子（Kotlin/Swift風）
String? nullable_text = get_nullable_string();
int length = nullable_text?.length() ?? 0;  // nullなら0
nullable_text?.print();                      // nullでなければ実行

// Elvis演算子（Kotlin風）
String name = user.getName() ?: "Unknown";
```

### 6.3 ビット演算子・特殊演算子
```cx
// ビット演算子（C風）
int bit_and = a & b;     // ビット積
int bit_or = a | b;      // ビット和
int bit_xor = a ^ b;     // ビット排他的論理和
int bit_not = ~a;        // ビット否定
int left_shift = a << 2; // 左シフト
int right_shift = a >> 1; // 右シフト
int unsigned_shift = a >>> 1; // 符号なし右シフト（Java風）

// 型演算子
boolean is_string = obj instanceof String;  // Java風
boolean is_type = obj is String;           // C#風
String? as_string = obj as String;         // C#風キャスト

// レンジ演算子（Ruby/Swift風）
Range<int> range1 = 1..10;      // 1から10まで（10含む）
Range<int> range2 = 1..<10;     // 1から10まで（10含まない）

// パイプ演算子（F#/Elixir風）
String result = "hello"
    |> String.toUpperCase()
    |> String.reverse();

// スプレッド演算子（JavaScript風）
int[] arr1 = {1, 2, 3};
int[] arr2 = {4, 5, 6};
int[] combined = {...arr1, ...arr2};  // {1,2,3,4,5,6}
```

---

## 7. 特殊構文・マクロ

### 7.1 文字列処理
```cx
// 文字列リテラル
String simple = "Hello World";
String escaped = "Line1\nLine2\tTabbed";
String raw = @"C:\Users\Name\Documents";  // C#風rawストリング

// 文字列補間（多言語統合）
String name = "Alice";
int age = 25;
String message1 = $"Hello {name}, you are {age}";        // C#風
String message2 = "Hello ${name}, you are ${age}";       // Kotlin風
String message3 = f"Hello {name}, you are {age}";        // Python風
String message4 = `Hello ${name}, you are ${age}`;       // JavaScript風

// ヒアドキュメント（PHP/Ruby風）
String html = """
<!DOCTYPE html>
<html>
<head>
    <title>CX Language</title>
</head>
<body>
    <h1>Hello ${name}</h1>
</body>
</html>
""";

// 正規表現（Perl風）
Regex pattern = /\d{4}-\d{2}-\d{2}/;  // YYYY-MM-DD
boolean matches = text =~ pattern;
String replaced = text.replace(/old/g, "new");
```

### 7.2 メタプログラミング
```cx
// マクロ（Rust/C風）
macro_rules! debug_print {
    ($val:expr) => {
        println!("DEBUG: {} = {}", stringify!($val), $val);
    }
}

debug_print!(user.name);  // DEBUG: user.name = Alice

// アノテーション・属性（Java/C#風）
@Override
@Deprecated("Use new_method instead")
public void old_method() {
    // 実装
}

@Entity
@Table(name = "users")
public class User {
    @Id
    @GeneratedValue
    private Long id;
    
    @Column(length = 100)
    private String name;
}

// コンパイル時計算（Zig/D風）
comptime {
    const BUFFER_SIZE = calculate_optimal_size();
}

// テンプレート（C++/D風）
template<typename T, int N>
class FixedArray {
    private T data[N];
    
public:
    T& operator[](int index) {
        return data[index];
    }
    
    constexpr int size() {
        return N;
    }
}
```

### 7.3 ドメイン固有言語(DSL)
```cx
// SQL統合DSL
@database_query
var users = SELECT name, age FROM User 
           WHERE age >= 18 
           ORDER BY name ASC;

// HTML DSL（JSX風）
@ui_component
fn render_profile(User user) -> UIElement {
    return (
        <div class="profile">
            <h2>{user.name}</h2>
            <p>Age: {user.age}</p>
            <button onclick={() => edit_user(user.id)}>
                Edit
            </button>
        </div>
    );
}

// CSS統合DSL
@stylesheet
Style profile_style = css {
    .profile {
        background: white;
        border: 1px solid #ccc;
        padding: 20px;
        
        h2 {
            color: #333;
            margin: 0 0 10px 0;
        }
        
        button {
            background: #007bff;
            color: white;
            border: none;
            padding: 8px 16px;
            cursor: pointer;
            
            &:hover {
                background: #0056b3;
            }
        }
    }
};

// 設定DSL（Gradle/Kotlin風）
@build_config
project {
    name = "cx-application"
    version = "1.0.0"
    
    dependencies {
        compile "org.junit:junit:4.12"
        runtime "org.slf4j:slf4j-api:1.7.25"
    }
    
    tasks {
        compile {
            source_dirs = ["src/main/cx"]
            output_dir = "build/classes"
        }
    }
}
```

---

## 8. モジュール・パッケージシステム

### 8.1 モジュール宣言
```cx
// モジュール宣言（Java/Kotlin風）
module com.example.myapp {
    // 依存モジュール
    requires java.base;
    requires cx.stdlib;
    requires cx.quantum;
    
    // エクスポート
    exports com.example.myapp.api;
    exports com.example.myapp.util;
    
    // 内部使用のみ
    uses com.example.myapp.internal.ServiceProvider;
}

// パッケージ宣言
package com.example.myapp.model;

// インポート（Java/Python風）
import java.util.List;
import java.util.Map;
import cx.stdlib.collections.*;
import cx.quantum.Circuit as QuantumCircuit;

// 静的インポート（Java風）
import static java.lang.Math.*;
import static cx.stdlib.Strings.format;
```

### 8.2 可視性制御
```cx
// アクセス修飾子の詳細制御
public class PublicClass {          // どこからでもアクセス可
    private int private_field;      // 同じクラスのみ
    protected int protected_field;  // サブクラス・同パッケージ
    internal int internal_field;    // 同モジュール内（C#風）
    package int package_field;      // 同パッケージ内（Java風）
    
    public void public_method() { }
    private void private_method() { }
}

// Friend機能（C++風）
class ClassA {
    friend class ClassB;  // ClassBからprivateメンバーにアクセス可
    
    private void secret_method() { }
}

class ClassB {
    void access_friend() {
        ClassA a = new ClassA();
        a.secret_method();  // アクセス可能
    }
}
```

---

## 9. エラーハンドリング

### 9.1 例外処理
```cx
// try-catch（Java/C#風）
try {
    String data = read_file("config.txt");
    Config config = parse_config(data);
    return config;
} catch (IOException e) {
    System.err.println("File error: " + e.getMessage());
} catch (ParseException e) {
    System.err.println("Parse error: " + e.getMessage());
} finally {
    cleanup_resources();
}

// try-with-resources（Java風）
try (FileInputStream fis = new FileInputStream("data.txt")) {
    return fis.read();
}  // 自動的にclose()が呼ばれる

// Result型（Rust風）
fn divide(int a, int b) -> Result<double, String> {
    if (b == 0) {
        return Err("Division by zero");
    }
    return Ok(a / b);
}

// 使用例
match divide(10, 2) {
    Ok(result) => println("Result: " + result),
    Err(error) => println("Error: " + error)
}
```

### 9.2 Option/Maybe型
```cx
// Option型（Rust/Scala風）
fn find_user(int id) -> Option<User> {
    User user = database.get_user(id);
    if (user != null) {
        return Some(user);
    } else {
        return None;
    }
}

// 使用例
Option<User> user_opt = find_user(123);
match user_opt {
    Some(user) => println("Found: " + user.name),
    None => println("User not found")
}

// チェーン操作
String user_name = find_user(123)
    .map(user -> user.name)
    .filter(name -> name.length() > 0)
    .or_else("Anonymous");
```

---

## まとめ

CX言語の基本構文は以下の特徴を持ちます：

1. **親しみやすさ**: JavaとCをベースとした読みやすい構文
2. **柔軟性**: 多様な記述スタイルをサポート
3. **モダン機能**: 現代的プログラミング言語の機能を統合
4. **統合性**: 44言語の優れた構文要素を自然に統合
5. **段階的学習**: 基本から高度な機能まで段階的に習得可能

これにより、既存の言語経験を活かしながら、CX言語の強力な機能を使用できます。

---

**更新履歴:**
- v1.0 (2025-09-07): 基本構文設計完成
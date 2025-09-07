# CX言語データ型システム設計

## 概要
CX言語は44言語の型システムを統合し、静的型付けを基本としながら動的型付けもサポートする柔軟で安全な型システムを提供します。

---

## 1. 型システムの基本原則

### 1.1 設計原則
- **安全性第一**: コンパイル時型チェックによる安全性確保
- **柔軟性**: 静的・動的型付けの選択可能
- **互換性**: 既存言語との相互運用性
- **表現力**: 複雑なドメインモデルの正確な表現
- **効率性**: 実行時オーバーヘッド最小化

### 1.2 型システム階層
```
型システム階層:
├── プリミティブ型 (Primitive Types)
├── 参照型 (Reference Types)  
├── ジェネリック型 (Generic Types)
├── 関数型 (Function Types)
├── ユニオン型 (Union Types)
├── インターセクション型 (Intersection Types)
├── 量子型 (Quantum Types)
└── メタ型 (Meta Types)
```

---

## 2. プリミティブ型

### 2.1 数値型
```cx
// 整数型（サイズ明示・プラットフォーム依存）
byte    value_8  = 127;          // 8bit符号付き (-128〜127)
ubyte   uvalue_8 = 255;          // 8bit符号なし (0〜255)
short   value_16 = 32767;        // 16bit符号付き
ushort  uvalue_16 = 65535;       // 16bit符号なし
int     value_32 = 2147483647;   // 32bit符号付き
uint    uvalue_32 = 4294967295;  // 32bit符号なし
long    value_64 = 9223372036854775807L; // 64bit符号付き
ulong   uvalue_64 = 18446744073709551615UL; // 64bit符号なし

// 128bit整数（C++/__int128風）
int128  huge_int = 170141183460469231731687303715884105727;
uint128 huge_uint = 340282366920938463463374607431768211455;

// プラットフォーム依存型（C風）
size_t   array_size = 1024;      // ポインタサイズ
ptrdiff_t pointer_diff = ptr2 - ptr1; // ポインタ差分
intptr_t  ptr_as_int = (intptr_t)ptr;  // ポインタ値保持可能整数

// 浮動小数点型
float    f32 = 3.14159f;         // IEEE754 32bit
double   f64 = 3.141592653589793; // IEEE754 64bit
ldouble  f80 = 3.141592653589793238L; // 拡張精度 (80/128bit)

// 任意精度型（Python/BigDecimal風）
BigInteger big_int = 123456789012345678901234567890;
BigDecimal big_dec = 0.123456789012345678901234567890;

// 固定小数点型（金融計算用）
decimal money = 1234.56m;        // 固定小数点
currency usd = $1234.56;         // 通貨型
```

### 2.2 文字・文字列型
```cx
// 文字型
char     ascii_char = 'A';       // ASCII文字 (8bit)
wchar    wide_char = L'あ';      // ワイド文字 (16/32bit)
char32   unicode_char = U'🚀';   // Unicode文字 (32bit)

// 文字列型（多様なエンコーディング対応）
String   utf8_string = "Hello World";     // UTF-8（デフォルト）
String16 utf16_string = u"Hello World";   // UTF-16
String32 utf32_string = U"Hello World";   // UTF-32
AsciiString ascii_str = ascii"Hello";     // ASCII限定（高速）

// 不変文字列（Java/C#風）
final String immutable = "Cannot change";
const char* c_string = "C-style string"; // Cスタイル

// 文字列バッファ（効率的文字列操作用）
StringBuilder builder = new StringBuilder();
StringBuffer buffer = new StringBuffer(256);

// 文字列ビュー（Rust/C++風 - コピーなし参照）
StringView view = "Large text"[5..9];  // "text"を参照
StringSlice slice = full_string[10..20];
```

### 2.3 論理・その他型
```cx
// 論理型
bool flag = true;               // 基本論理型
boolean java_bool = false;      // Java互換
Bool capital_bool = True;       // Python風

// Void型（C/Java風）
void no_return() { }           // 戻り値なし
Void explicit_void = Void;     // 明示的void値

// Null型・Unit型
null null_value = null;        // null値
unit unit_value = ();          // ユニット値（Rust風）
Unit explicit_unit = Unit;     // 明示的ユニット

// 底型（Never型 - 到達不可能）
never infinite_loop() {       // 決して戻らない関数
    while (true) { }
}
```

---

## 3. 参照型・ポインタ型

### 3.1 ポインタ型（C/C++風）
```cx
// 基本ポインタ
int value = 42;
int* ptr = &value;             // 生ポインタ
int** double_ptr = &ptr;       // ダブルポインタ
const int* const_ptr = &value; // const指す値
int* const ptr_const = &value; // constポインタ

// 関数ポインタ
int (*func_ptr)(int, int) = &add_function;
auto lambda_ptr = &[](int x) -> int { return x * 2; };

// 配列ポインタ
int array[10];
int (*array_ptr)[10] = &array; // 配列へのポインタ

// void*汎用ポインタ
void* generic_ptr = &value;
```

### 3.2 参照型（C++/Rust風）
```cx
// C++風参照
int value = 42;
int& ref = value;              // 参照（エイリアス）
const int& const_ref = value;  // const参照

// Rust風借用
int owned_value = 42;
&int shared_ref = &owned_value;     // 共有借用
&mut int exclusive_ref = &mut owned_value; // 排他借用

// 参照の有効性チェック（コンパイル時）
fn use_reference(data: &String) -> usize {
    return data.length();  // data の有効性は保証済み
}
```

### 3.3 スマートポインタ（C++/Rust風）
```cx
// 一意所有権（unique_ptr/Box風）
unique<String> unique_str = make_unique<String>("Hello");
Box<User> boxed_user = Box::new(User("Alice"));

// 共有所有権（shared_ptr/Rc風）
shared<Resource> shared_res = make_shared<Resource>();
Rc<Data> rc_data = Rc::new(Data::new());

// 弱参照（weak_ptr風）
weak<Resource> weak_res = shared_res.downgrade();
Weak<Data> weak_data = Rc::downgrade(&rc_data);

// 原子参照カウント（Arc風 - スレッドセーフ）
Arc<SharedData> atomic_rc = Arc::new(SharedData::new());

// 循環参照解決
struct Node {
    value: int,
    children: Vec<Rc<RefCell<Node>>>,
    parent: Weak<RefCell<Node>>,  // 弱参照で循環を防ぐ
}
```

---

## 4. コレクション型

### 4.1 配列・リスト型
```cx
// 固定サイズ配列（C風）
int fixed_array[10];                    // スタック配列
int matrix[3][3];                      // 多次元配列
int initialized[] = {1, 2, 3, 4, 5};  // 初期化付き

// 動的配列（Java/C++風）
List<int> dynamic_list = new ArrayList<>();
Vector<String> cpp_vector = {\"a\", \"b\", \"c\"};
Array<double> cx_array = Array.of(1.0, 2.0, 3.0);

// スライス（Go/Rust風）
Slice<int> slice = array[1..4];        // 配列の部分参照
&[int] rust_slice = &array[1..4];      // Rust風スライス

// 配列ビュー（効率的部分アクセス）
ArrayView<int> view = array.view(1, 3); // インデックス1から3要素

// 不変配列
ImmutableList<String> immutable = ImmutableList.of("a", "b", "c");
FrozenArray<int> frozen = array.freeze(); // 既存配列を不変化
```

### 4.2 連想配列・マップ型
```cx
// ハッシュマップ（Java/C++風）
Map<String, int> hash_map = new HashMap<>();
Dictionary<String, User> dict = new Dictionary<>();
unordered_map<int, String> cpp_map;

// ソート済みマップ
TreeMap<String, int> tree_map = new TreeMap<>();
SortedDictionary<int, String> sorted_dict;
BTreeMap<String, Value> btree_map = BTreeMap::new();

// 連想配列リテラル（多言語統合）
var php_style = [
    "name" => "Alice",
    "age" => 30,
    "city" => "Tokyo"
];

var js_style = {
    name: "Bob",
    age: 25,
    city: "Osaka"
};

var python_style = {
    "name": "Charlie",
    "age": 35,
    "city": "Kyoto"
};

// 不変マップ
ImmutableMap<String, int> immutable_map = 
    ImmutableMap.of("a", 1, "b", 2, "c", 3);
```

### 4.3 セット・マルチコレクション
```cx
// セット型
Set<String> hash_set = new HashSet<>();
TreeSet<int> sorted_set = new TreeSet<>();
unordered_set<String> cpp_set;

// マルチセット（重複許可）
MultiSet<String> multi_set = new MultiSet<>();
unordered_multiset<int> cpp_multiset;

// マルチマップ（一対多）
MultiMap<String, int> multi_map = new MultiMap<>();
unordered_multimap<String, Value> cpp_multimap;

// 特殊コレクション
Deque<int> double_ended_queue;          // 両端キュー
Stack<String> stack;                    // スタック（LIFO）
Queue<Task> queue;                      // キュー（FIFO）
PriorityQueue<Event> priority_queue;    // 優先度付きキュー
```

---

## 5. ジェネリック型・テンプレート

### 5.1 基本ジェネリック
```cx
// 基本ジェネリッククラス（Java風）
class Container<T> {
    private T value;
    
    public Container(T initial) {
        this.value = initial;
    }
    
    public T getValue() { return value; }
    public void setValue(T new_value) { this.value = new_value; }
}

// 複数型パラメータ
class Pair<T, U> {
    private T first;
    private U second;
    
    public Pair(T first, U second) {
        this.first = first;
        this.second = second;
    }
}

// ジェネリック関数
<T> T identity(T value) {
    return value;
}

<T, U> Pair<T, U> make_pair(T first, U second) {
    return new Pair<>(first, second);
}
```

### 5.2 制約付きジェネリック
```cx
// 境界制約（Java風）
class NumberContainer<T extends Number> {
    private T value;
    
    public double getDoubleValue() {
        return value.doubleValue(); // Numberのメソッド使用可能
    }
}

// インターフェース制約
class SerializableContainer<T> where T : Serializable {
    public String serialize() {
        return value.serialize(); // Serializableメソッド使用可能
    }
}

// 複数制約
class ComplexContainer<T> where T : Comparable<T> & Serializable & Cloneable {
    // TはComparable、Serializable、Cloneableを全て実装
}

// 関数制約（Haskell風型クラス）
fn sort_items<T>(items: List<T>) -> List<T> where T: Comparable<T> {
    return items.sorted();
}
```

### 5.3 高度なジェネリック機能
```cx
// 共変・反変（C#/Scala風）
interface Producer<out T> {        // 共変（Tを出力のみ）
    T produce();
}

interface Consumer<in T> {         // 反変（Tを入力のみ）
    void consume(T item);
}

// 型推論とワイルドカード（Java風）
List<? extends Number> numbers = new ArrayList<Integer>();
List<? super Integer> integers = new ArrayList<Number>();

// 依存型（部分的サポート）
Array<T, N> where N : compile_time_constant<int> {
    private T[N] data;
    
    public compile_time_constant<int> size() {
        return N;
    }
}

// 関連型（Rust風）
trait Iterator {
    type Item;
    fn next() -> Option<Self::Item>;
}

// 高階種類型（Haskell風）
template<template<typename> class Container, typename T>
class Wrapper {
    Container<T> data;
};
```

---

## 6. ユニオン型・インターセクション型

### 6.1 ユニオン型（TypeScript/Rust風）
```cx
// 基本ユニオン型
String | int value = "hello";
value = 42;  // 型変更可能

// null許可型（Kotlin風）
String? nullable_string = null;
int? nullable_int = 100;

// Result型（Rust風）
Result<String, Error> file_result = read_file("config.txt");
match file_result {
    Ok(content) => process_content(content),
    Err(error) => handle_error(error)
}

// Option/Maybe型
Option<User> user_opt = find_user_by_id(123);
if let Some(user) = user_opt {
    println("Found user: " + user.name);
} else {
    println("User not found");
}

// 列挙ユニオン（Rust/Swift風）
enum Shape {
    Circle(radius: double),
    Rectangle(width: double, height: double),
    Triangle(a: double, b: double, c: double)
}

fn calculate_area(shape: Shape) -> double {
    match shape {
        Circle(r) => PI * r * r,
        Rectangle(w, h) => w * h,
        Triangle(a, b, c) => heron_formula(a, b, c)
    }
}
```

### 6.2 インターセクション型（TypeScript風）
```cx
// インターセクション型（複数インターフェース実装）
interface Flyable {
    void fly();
}

interface Swimmable {
    void swim();
}

// Flyable & Swimmable を実装する型
Duck duck = new Duck();  // Duck implements Flyable & Swimmable

// 型エイリアス
type AmphibiousAnimal = Flyable & Swimmable;

fn handle_amphibious(animal: AmphibiousAnimal) {
    animal.fly();   // Flyableのメソッド
    animal.swim();  // Swimmableのメソッド
}

// 構造的型付け（TypeScript風）
type Point2D = { x: double, y: double };
type Point3D = Point2D & { z: double };  // 拡張

fn process_3d_point(point: Point3D) {
    println("x: ${point.x}, y: ${point.y}, z: ${point.z}");
}
```

---

## 7. 関数型・クロージャ型

### 7.1 関数型
```cx
// 関数型定義
type BinaryOperation = (int, int) -> int;
type Predicate<T> = (T) -> boolean;
type Consumer<T> = (T) -> void;
type Supplier<T> = () -> T;

// 関数型変数
BinaryOperation add = (a, b) -> a + b;
BinaryOperation multiply = (a, b) -> a * b;

Predicate<String> is_empty = str -> str.length() == 0;
Consumer<String> print_upper = str -> println(str.toUpperCase());

// 高階関数
<T, U> List<U> map<T, U>(List<T> list, (T) -> U mapper) {
    List<U> result = new ArrayList<>();
    for (T item : list) {
        result.add(mapper(item));
    }
    return result;
}

// 使用例
List<int> numbers = [1, 2, 3, 4, 5];
List<String> strings = map(numbers, x -> "Number: " + x);
```

### 7.2 クロージャ・ラムダ
```cx
// ラムダ式（Java 8風）
List<String> names = ["Alice", "Bob", "Charlie"];
names.stream()
     .filter(name -> name.length() > 3)
     .map(name -> name.toUpperCase())
     .forEach(name -> println(name));

// クロージャ（変数キャプチャ）
int multiplier = 10;
(int x) -> int closure = x -> x * multiplier; // multiplier をキャプチャ

// 可変クロージャ（Rust風）
mut int counter = 0;
() -> int increment = || {
    counter += 1;
    return counter;
};

// 非同期クロージャ
async (String url) -> String fetch_closure = async url -> {
    return await http_get(url);
};
```

---

## 8. 特殊型システム

### 8.1 量子型（量子コンピューティング統合）
```cx
// 量子ビット型
Qubit q1 = |0⟩;  // 基底状態0
Qubit q2 = |1⟩;  // 基底状態1
Qubit superposition = (|0⟩ + |1⟩) / √2;  // 重ね合わせ

// 量子レジスタ
QRegister<3> qreg = |000⟩;  // 3量子ビットレジスタ
QRegister<n> dynamic_qreg where n : compile_time_constant;

// 量子状態型
QuantumState<2> bell_state = (|00⟩ + |11⟩) / √2;  // ベル状態

// 量子演算型
QuantumGate hadamard = H;
QuantumGate cnot = CNOT;
QuantumCircuit<3> circuit;

// 量子測定型
MeasurementResult<boolean> result = measure(q1);
ClassicalRegister<8> classical_bits;
```

### 8.2 依存型（部分サポート）
```cx
// 長さ依存配列型
Array<T, n> where n : NonNegativeInteger {
    compile_time_assert(n >= 0);
    private T[n] data;
}

// 範囲制約型
type Percentage = int where value >= 0 && value <= 100;
type PositiveInt = int where value > 0;

// 証明型（形式検証）
fn safe_divide(dividend: int, divisor: NonZeroInt) -> int
    requires divisor != 0
    ensures result * divisor <= dividend < (result + 1) * divisor
{
    return dividend / divisor;
}
```

### 8.3 ライフタイム・所有権型（Rust風）
```cx
// ライフタイム注釈
fn longest<'a>(s1: &'a str, s2: &'a str) -> &'a str {
    if s1.length() > s2.length() { s1 } else { s2 }
}

// 所有権型
own String owned_text = "hello";        // 所有
borrow &String borrowed_text = &owned_text;  // 借用
shared Rc<String> shared_text;          // 共有所有

// 移動セマンティクス
fn take_ownership(text: own String) {
    // textの所有権を受け取る
    println(text);  // 使用後、自動的に解放
}

String original = "test";
take_ownership(move original);  // 所有権移動
// original はもう使用不可
```

---

## 9. 型変換・キャスト

### 9.1 暗黙的変換
```cx
// 数値型の暗黙的変換（安全な方向のみ）
byte b = 100;
short s = b;    // byte -> short (OK)
int i = s;      // short -> int (OK)  
long l = i;     // int -> long (OK)
float f = l;    // long -> float (精度注意)
double d = f;   // float -> double (OK)

// 参照型の暗黙的変換（共変性）
List<String> strings = new ArrayList<String>();
List<? extends Object> objects = strings;  // OK（共変）

// null許可型への変換
String non_null = "hello";
String? nullable = non_null;  // 非null -> null許可 (OK)
```

### 9.2 明示的キャスト
```cx
// プリミティブ型キャスト
double d = 3.14;
int i = (int)d;           // 3 (切り捨て)
float f = (float)d;       // 精度低下
byte b = (byte)i;         // 値域チェックなし

// 参照型キャスト（Java風）
Object obj = "hello";
String str = (String)obj;  // ダウンキャスト（実行時チェック）

if (obj instanceof String) {
    String safe_str = (String)obj;  // 安全なキャスト
}

// as演算子（C#風）
String? maybe_str = obj as String;  // 失敗時null
if (maybe_str != null) {
    // 安全に使用
}

// 型安全キャスト関数
<T> Option<T> safe_cast<T>(Object obj, Class<T> type) {
    if (type.isInstance(obj)) {
        return Some((T)obj);
    } else {
        return None;
    }
}
```

### 9.3 ユーザー定義変換
```cx
// 変換演算子（C#風）
class Temperature {
    private double celsius;
    
    public Temperature(double celsius) {
        this.celsius = celsius;
    }
    
    // 暗黙的変換
    public static implicit operator double(Temperature temp) {
        return temp.celsius;
    }
    
    // 明示的変換  
    public static explicit operator int(Temperature temp) {
        return (int)temp.celsius;
    }
}

// From/Into トレイト（Rust風）
trait From<T> {
    fn from(T value) -> Self;
}

trait Into<T> {
    fn into(self) -> T;
}

impl From<int> for String {
    fn from(value: int) -> String {
        return value.toString();
    }
}

// 使用例
String str = String::from(42);  // "42"
String str2 = 42.into();        // 型推論で変換
```

---

## 10. 型推論・型チェック

### 10.1 型推論
```cx
// 基本型推論
var number = 42;           // int推論
var text = "hello";        // String推論  
var list = [1, 2, 3];      // List<int>推論
var map = {"a": 1, "b": 2}; // Map<String, int>推論

// ジェネリック型推論
var container = new Container(42);  // Container<int>推論
var pair = make_pair("hello", 123); // Pair<String, int>推論

// ラムダ型推論
List<String> names = ["Alice", "Bob"];
var filtered = names.filter(name -> name.length() > 3);  // List<String>推論

// 部分型推論（明示的型ヒント）
List<Number> numbers = new ArrayList<>();  // Diamond operator
Map<String, ? extends List<Integer>> complex = new HashMap<>();
```

### 10.2 型チェック
```cx
// コンパイル時型チェック
int x = 42;
// String s = x;  // コンパイルエラー！

// 実行時型チェック
Object obj = get_some_object();
if (obj instanceof String str) {  // パターンマッチング（Java 14風）
    println("Length: " + str.length());
}

// 型ガード関数
fn is_string(value: any) -> value is String {
    return typeof value === "string";
}

if (is_string(obj)) {
    // obj は String として扱える
    obj.toUpperCase();
}
```

---

## 11. 型エイリアス・新型

### 11.1 型エイリアス
```cx
// 基本型エイリアス
type UserId = int;
type UserName = String;
type Coordinate = double;

// ジェネリック型エイリアス
type Result<T> = T | Error;
type HashMap<K, V> = Map<K, V>;
type StringMap<T> = Map<String, T>;

// 関数型エイリアス
type EventHandler<T> = (T) -> void;
type Validator<T> = (T) -> boolean;
type Transformer<T, U> = (T) -> U;

// 複雑な型エイリアス
type DatabaseConfig = {
    host: String,
    port: int,
    username: String,
    password: String,
    ssl_enabled: boolean
};
```

### 11.2 新型（Newtype Pattern）
```cx
// 強い型付け（型安全性向上）
newtype UserId = int;
newtype ProductId = int;
newtype EmailAddress = String;

// UserId と ProductId は異なる型
UserId user_id = UserId(123);
ProductId product_id = ProductId(456);
// user_id = product_id;  // コンパイルエラー！

// 新型のメソッド定義
impl UserId {
    fn is_valid(self) -> boolean {
        return self.value > 0;
    }
    
    fn to_string(self) -> String {
        return "User#" + self.value;
    }
}

// 単位型（物理計算等）
newtype Meter = double;
newtype Second = double;
newtype MeterPerSecond = double;

fn calculate_velocity(distance: Meter, time: Second) -> MeterPerSecond {
    return MeterPerSecond(distance.value / time.value);
}
```

---

## 12. 動的型・リフレクション

### 12.1 動的型付け
```cx
// dynamic型（C#風）
dynamic flexible_var = 42;
flexible_var = "hello";
flexible_var = new ArrayList<String>();
flexible_var.add("item");  // 実行時メソッド解決

// any型（TypeScript風）
any anything = get_unknown_value();
String str = anything as String;  // キャスト必要

// Object型（Java風）
Object generic_obj = "hello";
String str2 = (String)generic_obj;  // キャスト必要

// Variant型（多言語統合）
Variant value = Variant.from_int(42);
value = Variant.from_string("hello");

match value.get_type() {
    Type.INT => println("Integer: " + value.as_int()),
    Type.STRING => println("String: " + value.as_string())
}
```

### 12.2 リフレクション
```cx
// 型情報取得
Class<?> string_class = String.class;
Type int_type = typeof(int);
TypeInfo user_type = TypeInfo.of<User>();

// メタデータアクセス
Method[] methods = string_class.getMethods();
Field[] fields = user_type.getFields();
Constructor<User> ctor = User.class.getConstructor(String.class, int.class);

// 動的インスタンス生成
User user = ctor.newInstance("Alice", 30);
Object generic = string_class.newInstance();

// 動的メソッド呼び出し
Method length_method = string_class.getMethod("length");
int len = (int)length_method.invoke("hello");

// 属性・アノテーション
@Entity
@Table("users")
class User {
    @Column("user_name")
    String name;
}

Annotation[] annotations = User.class.getAnnotations();
Entity entity_annotation = User.class.getAnnotation(Entity.class);
```

---

## まとめ

CX言語の型システムは以下の特徴を提供します：

1. **包括性**: プリミティブからメタ型まで全領域をカバー
2. **安全性**: コンパイル時型チェックによる高い安全性
3. **柔軟性**: 静的・動的型付けの選択可能
4. **表現力**: 複雑なドメインモデルの正確な表現
5. **互換性**: 既存44言語との相互運用性
6. **効率性**: 実行時オーバーヘッドの最小化
7. **革新性**: 量子型など先端技術への対応

これにより、システムプログラミングから量子コンピューティングまで、あらゆる領域で型安全かつ効率的な開発が可能になります。

---

**更新履歴:**
- v1.0 (2025-09-07): データ型システム設計完成
# Chapter 16: ES6+ Features Complete Guide

ECMAScript 2015 (ES6) introduced a massive set of new features that fundamentally changed how we write JavaScript. Subsequent releases (ES2016–ES2025) continued to add powerful capabilities. This chapter covers every major ES6+ feature with detailed explanations, complete code examples, real-world patterns, and guidance on when and how to use each feature.

> **Note:** For variable declaration basics (`var`, `let`, `const` fundamentals) and operator overviews, see Chapter 2. This chapter focuses on advanced usage patterns, common mistakes, and production-ready techniques.

The patterns in this chapter represent what experienced JavaScript developers use daily. Each section includes a "Common Mistakes" subsection to help you avoid the pitfalls that even intermediate developers encounter, and a "Real-World Patterns" subsection showing how these features are used in production code.

---

## 16.1 let and const — Advanced Patterns

### Before/After ES6 Comparison

```
┌─────────────────────────────────────────────────────────────────┐
│                    Variable Declaration                         │
├──────────────────────────┬──────────────────────────────────────┤
│        ES5 (var)         │        ES6+ (let/const)              │
├──────────────────────────┼──────────────────────────────────────┤
│ Function-scoped          │ Block-scoped                        │
│ Hoisted to top           │ TDZ (temporal dead zone)            │
│ Can redeclare            │ Cannot redeclare in same scope      │
│ Window/global property   │ No global property leak             │
│ Loop closure bug         │ New binding per iteration           │
│ var x = 1; var x = 2;   │ let x = 1; // let x = 2; is error  │
└──────────────────────────┴──────────────────────────────────────┘
```

### Common Mistakes

```javascript
// MISTAKE 1: Using const for values you need to reassign
const count = 0;
// count += 1; // TypeError: Assignment to constant variable
// FIX: Use let when reassignment is needed
let count2 = 0;
count2 += 1; // OK

// MISTAKE 2: Thinking const makes objects immutable
const user = { name: "Alice" };
user.name = "Bob"; // This works! const only prevents reassignment
// FIX: Use Object.freeze() or structuredClone() for immutability
const frozen = Object.freeze({ name: "Alice" });
frozen.name = "Bob"; // Silently fails (or throws in strict mode)
console.log(frozen.name); // "Alice"

// MISTAKE 3: Redeclaring with let in same scope
let x = 1;
// let x = 2; // SyntaxError: Identifier 'x' has already been declared

// MISTAKE 4: Using var in for loops (classic bug)
for (var i = 0; i < 3; i++) {
  setTimeout(() => console.log(i), 100);
}
// Output: 3, 3, 3 — all share same `i`

// FIX with let:
for (let i = 0; i < 3; i++) {
  setTimeout(() => console.log(i), 100);
}
// Output: 0, 1, 2 — each iteration has its own `i`
```

### Real-World Patterns

```javascript
// Pattern 1: Loop variable isolation
function processItems(items) {
  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    const index = i; // Capture for closures
    setTimeout(() => {
      console.log(`Processing item ${index}: ${item}`);
    }, i * 100);
  }
}

// Pattern 2: Block-scoped temporary variables
function processData(data) {
  // Temp validation block
  {
    const isValid = data && data.length > 0;
    if (!isValid) throw new Error("Invalid data");
  }
  // isValid is not accessible here — clean scoping

  return data.map(item => item * 2);
}

// Pattern 3: Conditional initialization with TDZ awareness
function getDiscount(price) {
  // Both variables declared before any logic
  let discount;
  let message;

  if (price > 100) {
    discount = 0.2;
    message = "20% discount applied";
  } else if (price > 50) {
    discount = 0.1;
    message = "10% discount applied";
  } else {
    discount = 0;
    message = "No discount";
  }

  return { finalPrice: price * (1 - discount), message };
}

// Pattern 4: const for configuration that never changes
const API_ENDPOINTS = Object.freeze({
  users: "/api/users",
  posts: "/api/posts",
  comments: "/api/comments",
});

const HTTP_METHODS = Object.freeze({
  GET: "GET",
  POST: "POST",
  PUT: "PUT",
  DELETE: "DELETE",
});
```

### When to Use

| Scenario | Recommendation |
|----------|---------------|
| Value never changes | `const` |
| Loop counter | `let` |
| Temporary variable in block | `let` |
| Configuration constants | `const` with `Object.freeze()` |
| Default parameter mutation | `let` |
| Module-level constants | `const` |

---

## 16.2 Arrow Functions — Advanced Patterns

Arrow functions are more than just shorter syntax. Understanding their lexical `this` binding, when NOT to use them, and how they interact with functional programming patterns will make you a significantly more effective JavaScript developer. The key insight is: arrow functions trade flexibility (dynamic `this`) for predictability (lexical `this`), which is almost always the right trade-off for callbacks and functional patterns.

### Comparison Table

```
┌──────────────────────────────────────────────────────────────────────┐
│                   Arrow Functions vs Regular Functions                │
├──────────────────────┬──────────────────────┬────────────────────────┤
│     Feature          │   Regular Function   │    Arrow Function      │
├──────────────────────┼──────────────────────┼────────────────────────┤
│ this binding         │ Dynamic (call site)  │ Lexical (enclosing)    │
│ arguments object     │ Available            │ Not available          │
│ Constructor (new)    │ Works                │ TypeError              │
│ Prototype methods    │ Suitable             │ Not suitable           │
│ Object methods       │ Suitable             │ Avoid                  │
│ Short syntax         │ No                   │ Yes                    │
│ Implicit return      │ No                   │ Single expression      │
│ Hoisting             │ Yes                  │ No (const binding)     │
│ Generator function   │ function*            │ Not supported          │
└──────────────────────┴──────────────────────┴────────────────────────┘
```

### Common Mistakes

```javascript
// MISTAKE 1: Using arrow function for object methods
const calculator = {
  value: 0,
  // BAD: arrow function — `this` is outer scope
  add: (n) => { this.value += n; }, // `this` is NOT calculator
  // GOOD: shorthand method
  addGood(n) { this.value += n; },
};

// MISTAKE 2: Using arrow for prototype methods
function Person(name) {
  this.name = name;
}
// BAD:
Person.prototype.getName = () => this.name; // `this` is wrong
// GOOD:
Person.prototype.getName = function() { return this.name; };

// MISTAKE 3: Using arrow for constructors
const Dog = (name) => { this.name = name; };
// new Dog("Rex"); // TypeError: Dog is not a constructor

// MISTAKE 4: Arrow function in event listeners (unexpected this)
class Button {
  constructor(label) {
    this.label = label;
  }
  // BAD: `this` in arrow is the class, but if passed as callback
  // to external API that rebinds `this`, behavior differs
  setupBad(element) {
    element.addEventListener("click", () => {
      console.log(this.label); // Works, but subtle for debugging
    });
  }
  // GOOD: Explicit is better for readability
  setupGood(element) {
    element.addEventListener("click", () => {
      console.log(this.label);
    });
  }
}

// MISTAKE 5: Chaining arrow functions incorrectly
const processArray = (arr) =>
  arr
    .filter(x => x > 0)
    .map(x => x * 2)
    .reduce((sum, x) => sum + x, 0);
// This is fine, but deeply chained arrows hurt readability
```

### Real-World Patterns

```javascript
// Pattern 1: Callback-heavy code (where arrows shine)
const users = [
  { name: "Alice", age: 30, active: true },
  { name: "Bob", age: 25, active: false },
  { name: "Charlie", age: 35, active: true },
  { name: "Diana", age: 28, active: true },
];

const activeUserNames = users
  .filter(u => u.active)
  .map(u => u.name)
  .join(", ");
// "Alice, Charlie, Diana"

// Pattern 2: Currying with arrows
const add = (a) => (b) => a + b;
const add5 = add(5);
console.log(add5(3)); // 8

const log = (level) => (message) => console.log(`[${level}] ${message}`);
const logError = log("ERROR");
logError("Something failed");

// Pattern 3: Function composition
const compose = (...fns) => (x) => fns.reduceRight((acc, fn) => fn(acc), x);
const trim = (s) => s.trim();
const toLower = (s) => s.toLowerCase();
const slugify = compose(toLower, trim);

console.log(slugify("  Hello World  ")); // "hello world"

// Pattern 4: Array method chaining
const result = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
  .filter(n => n % 2 === 0)
  .map(n => n * n)
  .reduce((acc, n) => acc + n, 0);
// 4 + 16 + 36 + 64 + 100 = 220

// Pattern 5: Promise chains
const fetchUserData = (userId) =>
  fetch(`/api/users/${userId}`)
    .then(res => res.json())
    .then(data => ({ ...data, fetchedAt: Date.now() }))
    .catch(err => ({ error: err.message }));

// Pattern 6: Higher-order functions
const createMultiplier = (factor) => (number) => number * factor;
const double = createMultiplier(2);
const triple = createMultiplier(3);
console.log([1, 2, 3].map(double)); // [2, 4, 6]
console.log([1, 2, 3].map(triple)); // [3, 6, 9]
```

### When to Use

| Scenario | Recommendation |
|----------|---------------|
| Array callbacks (map, filter, reduce) | Arrow function |
| Promise chains (.then) | Arrow function |
| Event handlers in classes | Arrow function (lexically bound `this`) |
| Object methods needing `this` | Regular function / shorthand method |
| Constructor functions | Regular function |
| Prototype methods | Regular function |
| Need `arguments` object | Regular function |
| Need hoisting | Regular function declaration |
| Generator functions | `function*` (not arrow) |

---

## 16.3 Template Literals — Advanced Patterns

### Before/After ES6 Comparison

```javascript
// BEFORE ES5: String concatenation
const name = "Alice";
const age = 30;
const msg1 = "Hello, " + name + "! You are " + age + " years old.";
const multiLine1 = "Line 1\nLine 2\nLine 3";
const html1 = '<div class="card">\n' +
  '  <h2>' + name + '</h2>\n' +
  '  <p>Age: ' + age + '</p>\n' +
  '</div>';

// AFTER ES6: Template literals
const msg2 = `Hello, ${name}! You are ${age} years old.`;
const multiLine2 = `Line 1
Line 2
Line 3`;
const html2 = `
  <div class="card">
    <h2>${name}</h2>
    <p>Age: ${age}</p>
  </div>
`;
```

### Common Mistakes

```javascript
// MISTAKE 1: Forgetting to wrap object returns in parentheses
const createUser = (name, age) => ({ name, age }); // Correct
// const createUser = (name, age) => { name, age }; // Returns undefined!

// MISTAKE 2: Using template literals with untrusted data (XSS)
const userInput = '<script>alert("xss")</script>';
// BAD:
document.innerHTML = `<div>${userInput}</div>`; // XSS vulnerability!
// GOOD: Use textContent or a sanitizer
const safeDiv = document.createElement("div");
safeDiv.textContent = userInput; // Safely escaped

// MISTAKE 3: Nested template literals getting confusing
// BAD: Too deeply nested
const bad = `${arr.map(x => `${x.values.map(v => `<span>${v}</span>`).join("")}`)}`;
// GOOD: Break into variables
const renderValue = (v) => `<span>${v}</span>`;
const renderValues = (values) => values.map(renderValue).join("");
const renderItem = (x) => renderValues(x.values);
const good = arr.map(renderItem).join("");

// MISTAKE 4: Using ${} with expressions that produce undefined
const value = undefined;
const str = `Value: ${value}`; // "Value: undefined"
// Use nullish coalescing for defaults
const safe = `Value: ${value ?? "N/A"}`;
```

### Real-World Patterns

```javascript
// Pattern 1: SQL query builder (with escaping)
function sql(strings, ...values) {
  const escaped = values.map(v =>
    typeof v === "string" ? v.replace(/'/g, "''") : v
  );
  let result = "";
  strings.forEach((str, i) => {
    result += str;
    if (i < escaped.length) result += `'${escaped[i]}'`;
  });
  return result;
}

const table = "users";
const userId = "1' OR 1=1--";
const query = sql`SELECT * FROM ${table} WHERE id = ${userId}`;
// SELECT * FROM users WHERE id = '1'' OR 1=1--'

// Pattern 2: HTML component builder
function card(title, content, footer) {
  return `
    <div class="card">
      <div class="card-header">
        <h3>${title}</h3>
      </div>
      <div class="card-body">
        ${content}
      </div>
      ${footer ? `<div class="card-footer">${footer}</div>` : ""}
    </div>
  `;
}

const page = card("Welcome", "<p>Hello World</p>", "<button>OK</button>");

// Pattern 3: Internationalization helper
function i18n(template, ...values) {
  return (translations) => {
    let result = "";
    template.forEach((str, i) => {
      result += str;
      if (i < values.length) {
        const key = values[i];
        result += translations[key] ?? `[${key}]`;
      }
    });
    return result;
  };
}

const greeting = i18n`Hello, ${"name"}! You have ${"count"} messages.`;
console.log(greeting({ name: "Alice", count: 5 }));
// "Hello, Alice! You have 5 messages."

// Pattern 4: Debug logging with colors
const debug = (label) => (msg) =>
  `\x1b[36m[${label}]\x1b[0m ${msg}`;

const serverLog = debug("SERVER");
console.log(serverLog("Started on port 3000"));

// Pattern 5: CSS-in-JS
const css = (strings, ...values) =>
  strings.reduce((result, str, i) =>
    result + str + (values[i] || ""), "");

const buttonStyle = css`
  background: ${"blue"};
  color: ${"white"};
  padding: ${"10px 20px"};
  border-radius: ${"4px"};
`;

// Pattern 6: JSON string formatting
function prettyJSON(obj, indent = 2) {
  return JSON.stringify(obj, null, indent);
}

const data = { users: [{ name: "Alice" }, { name: "Bob" }] };
console.log(`Data:\n${prettyJSON(data)}`);
```

### When to Use

| Scenario | Recommendation |
|----------|---------------|
| String concatenation (2+ parts) | Template literal |
| Multi-line strings | Template literal |
| HTML generation | Template literal |
| SQL queries (with sanitization) | Tagged template |
| i18n / localization | Tagged template |
| Single string, no interpolation | Regular string is fine |
| Performance-critical hot paths | Regular string (slightly faster) |

---

## 16.4 Destructuring — Advanced Patterns

### Before/After ES6 Comparison

```javascript
// BEFORE ES5
const user = { name: "Alice", age: 30, address: { city: "NYC", zip: "10001" } };
const name5 = user.name;
const age5 = user.age;
const city5 = user.address.city;
const zip5 = user.address.zip;

const colors = ["red", "green", "blue"];
const first5 = colors[0];
const second5 = colors[1];
const rest5 = colors.slice(2);

// AFTER ES6
const { name: n, age: a, address: { city, zip } } = user;
const [first, second, ...rest] = colors;
```

### Common Mistakes

```javascript
// MISTAKE 1: Destructuring null/undefined without defaults
const data = null;
// const { name } = data; // TypeError: Cannot destructure property 'name' of null
// FIX: Provide defaults or use optional chaining
const { name: n2 = "Unknown" } = data ?? {};

// MISTAKE 2: Over-nesting destructuring (hurts readability)
// BAD: Too deep
const { a: { b: { c: { d } } } } = deeplyNested;
// GOOD: Step by step
const { a } = deeplyNested;
const { b } = a;
const { c } = b;
const d = c.d;

// MISTAKE 3: Confusing object and array destructuring
const { x, y } = [1, 2, 3]; // x=undefined, y=undefined (arrays use indices!)
const [p, q] = { p: 1, q: 2 }; // TypeError (objects use keys!)

// MISTAKE 4: Renaming conflicts
const firstName = "Alice";
const lastName = "Smith";
// const { firstName, lastName } = person; // Overwrites outer variables!
// FIX: Rename during destructuring
const { firstName: fn, lastName: ln } = person;

// MISTAKE 5: Not using defaults for optional properties
function processUser({ name, role = "viewer", settings = {} } = {}) {
  // Without defaults, role would be undefined if not in object
  return { name, role, settings };
}
```

### Real-World Patterns

```javascript
// Pattern 1: React-style props
function UserProfile({ name, email, avatar, isAdmin = false }) {
  return `
    <div class="profile">
      <img src="${avatar}" alt="${name}" />
      <h2>${name}</h2>
      <p>${email}</p>
      ${isAdmin ? '<span class="badge">Admin</span>' : ""}
    </div>
  `;
}

// Pattern 2: API response handling
function handleResponse({ data, status, headers, error }) {
  if (error) {
    console.error(`Error ${status}: ${error.message}`);
    return null;
  }
  return { data, contentType: headers?.["content-type"] };
}

// Pattern 3: Configuration merging
function createConfig({
  host = "localhost",
  port = 3000,
  ssl = false,
  maxRetries = 3,
  timeout = 5000,
} = {}) {
  return { host, port, ssl, maxRetries, timeout };
}

const devConfig = createConfig();
const prodConfig = createConfig({ host: "0.0.0.0", ssl: true });

// Pattern 4: Switching variables (no temp variable needed)
let a = 1, b = 2;
[a, b] = [b, a];
console.log(a, b); // 2, 1

// Pattern 5: Function return value destructuring
function getUser() {
  return {
    name: "Alice",
    age: 30,
    email: "alice@example.com",
  };
}

const { name: userName, email: userEmail } = getUser();

// Pattern 6: Array destructuring for iteration
const matrix = [
  [1, 2, 3],
  [4, 5, 6],
  [7, 8, 9],
];

for (const [row, col, val] of matrix) {
  // Actually: destructuring the inner arrays
}
// Better:
for (const row of matrix) {
  const [a, b, c] = row;
  console.log(a, b, c);
}

// Pattern 7: Extracting from nested API responses
const response = {
  data: {
    user: {
      profile: { name: "Alice", avatar: "url" },
      settings: { theme: "dark" },
    },
  },
};

const { data: { user: { profile: { name, avatar }, settings: { theme } } } } = response;

// Pattern 8: Rest element for "the rest"
const [firstItem, secondItem, ...remainingItems] = [1, 2, 3, 4, 5];
// firstItem=1, secondItem=2, remainingItems=[3,4,5]

const { id, ...otherProps } = { id: 1, name: "Alice", age: 30 };
// id=1, otherProps={name:"Alice", age:30}
```

### When to Use

| Scenario | Recommendation |
|----------|---------------|
| Extracting multiple properties | Object destructuring |
| Swapping variables | Array destructuring |
| Function parameters (config objects) | Destructuring with defaults |
| API response processing | Destructuring |
| Importing specific exports | Destructuring |
| Single property access | Direct access is clearer |
| Deeply nested (>2 levels) | Step-by-step extraction |

---

## 16.5 Spread and Rest — Advanced Patterns

The spread operator and rest parameters are among the most versatile ES6 features. In advanced patterns, they enable immutable state management (critical in frameworks like React/Redux), elegant configuration merging, and variadic function designs. The key concept to internalize: spread is for *expanding* existing data into new structures, while rest is for *collecting* multiple values into a single structure.

### Before/After ES6 Comparison

```javascript
// BEFORE ES5
const arr1 = [1, 2, 3];
const arr2 = [4, 5, 6];
const merged = arr1.concat(arr2);
const copy = arr1.slice();
const withNew = [0].concat(arr1).concat([4, 5]);

const obj1 = { a: 1, b: 2 };
const obj2 = { c: 3, d: 4 };
const mergedObj = Object.assign({}, obj1, obj2);

function sum() {
  var args = Array.prototype.slice.call(arguments);
  return args.reduce(function(total, n) { return total + n; }, 0);
}

// AFTER ES6
const merged2 = [...arr1, ...arr2];
const copy2 = [...arr1];
const withNew2 = [0, ...arr1, 4, 5];
const mergedObj2 = { ...obj1, ...obj2 };

function sum2(...numbers) {
  return numbers.reduce((total, n) => total + n, 0);
}
```

### Common Mistakes

```javascript
// MISTAKE 1: Shallow copy with spread (nested objects are references)
// Spread only copies the top level. Nested objects/arrays are still references to the same memory.
const original = { name: "Alice", address: { city: "NYC" } };
const shallowCopy = { ...original };
shallowCopy.address.city = "Boston"; // This MUTATES original.address too!
console.log(original.address.city); // "Boston" — not what we wanted!
// Both original.address and shallowCopy.address point to the SAME object in memory.

// FIX: Deep clone using structuredClone (modern, handles most types)
const deepCopy = structuredClone(original);
// Or for simple cases, manually spread one level deeper:
const deepCopy2 = { ...original, address: { ...original.address } };

// MISTAKE 2: Using spread for large arrays (performance)
const hugeArray = new Array(1000000).fill(0);
// BAD: Creates new array, O(n) memory
const copy3 = [...hugeArray];
// BETTER for large arrays: Use Array.from or slice
const copy4 = hugeArray.slice();
// or if you just need to iterate:
// Just iterate the original without copying

// MISTAKE 3: Spread with getter properties triggers the getter
const objWithGetter = {
  get name() {
    console.log("Getter called!");
    return "Alice";
  }
};
// const copy5 = { ...objWithGetter }; // Logs "Getter called!"
// The value is evaluated during spread

// MISTAKE 4: Forgetting rest must be last parameter
// function bad(a, ...rest, b) {} // SyntaxError: Rest element must be last
function good(a, ...rest) {} // Correct

// MISTAKE 5: Rest parameters are arrays (not arguments object)
function test(...args) {
  console.log(args); // [1, 2, 3] — real array
  console.log(typeof args); // "object"
  console.log(Array.isArray(args)); // true
}
```

### Real-World Patterns

```javascript
// Pattern 1: Immutability in Redux-style state
function todosReducer(state = [], action) {
  switch (action.type) {
    case "ADD_TODO":
      return [...state, { id: action.id, text: action.text, done: false }];
    case "TOGGLE_TODO":
      return state.map(todo =>
        todo.id === action.id ? { ...todo, done: !todo.done } : todo
      );
    case "DELETE_TODO":
      return state.filter(todo => todo.id !== action.id);
    default:
      return state;
  }
}

// Pattern 2: Merging configuration with defaults
const defaultConfig = {
  apiUrl: "https://api.example.com",
  timeout: 5000,
  retries: 3,
  headers: { "Content-Type": "application/json" },
};

const userConfig = {
  timeout: 10000,
  headers: { Authorization: "Bearer token123" },
};

const finalConfig = {
  ...defaultConfig,
  ...userConfig,
  headers: { ...defaultConfig.headers, ...userConfig.headers },
};
// headers correctly merged

// Pattern 3: Variadic functions
function createQueryBuilder(table) {
  return {
    table,
    select(...columns) {
      this._columns = columns;
      return this;
    },
    where(...conditions) {
      this._conditions = conditions;
      return this;
    },
    build() {
      const cols = this._columns?.join(", ") || "*";
      const conds = this._conditions?.join(" AND ") || "1=1";
      return `SELECT ${cols} FROM ${this.table} WHERE ${conds}`;
    },
  };
}

const query = createQueryBuilder("users")
  .select("name", "email", "age")
  .where("age > 18", "active = true")
  .build();
// "SELECT name, email, age FROM users WHERE age > 18 AND active = true"

// Pattern 4: Currying with rest
const pipe = (...fns) => (x) => fns.reduce((v, fn) => fn(v), x);
const transform = pipe(
  (s) => s.trim(),
  (s) => s.toLowerCase(),
  (s) => s.replace(/\s+/g, "-")
);
console.log(transform("  Hello World  ")); // "hello-world"

// Pattern 5: Cloning typed objects
class User {
  constructor(name, age) {
    this.name = name;
    this.age = age;
  }
  greet() {
    return `Hi, I'm ${this.name}`;
  }
}

const user1 = new User("Alice", 30);
const user2 = Object.assign(Object.create(User.prototype), user1);
// Spread doesn't work for class instances with methods:
// const user3 = { ...user1 }; // Missing prototype methods

// Pattern 6: Combining Sets
const setA = new Set([1, 2, 3]);
const setB = new Set([3, 4, 5]);
const union = new Set([...setA, ...setB]); // {1,2,3,4,5}
const intersection = new Set([...setA].filter(x => setB.has(x))); // {3}

// Pattern 7: Function argument forwarding
function log(level, timestamp, ...messages) {
  console.log(`[${level}] ${new Date(timestamp).toISOString()}:`, ...messages);
}

log("INFO", Date.now(), "Server started", "on port 3000");
```

### When to Use

| Scenario | Recommendation |
|----------|---------------|
| Copying arrays/objects (shallow) | Spread |
| Merging configurations | Spread |
| Immutability patterns | Spread |
| Variadic functions | Rest parameters |
| Extracting "the rest" | Rest destructuring |
| Passing array as arguments | Spread in function call |
| Large arrays (>10k items) | `slice()` or `Array.from()` for performance |

---

## 16.6 Default Parameters — Advanced Patterns

### Common Mistakes

```javascript
// MISTAKE 1: Default values are evaluated at call time
let counter = 0;
function getValue(x = ++counter) {
  return x;
}
console.log(getValue()); // 1 (counter becomes 1)
console.log(getValue()); // 2 (counter becomes 2)
console.log(getValue(10)); // 10 (default not triggered, counter stays 2)

// MISTAKE 2: Using default params with destructuring incorrectly
// BAD:
function bad({ a, b } = { a: 1, b: 2 }) {
  return { a, b };
}
bad();        // { a: 1, b: 2 } — works
bad({});      // { a: undefined, b: undefined } — default NOT applied!
bad({ a: 5 }); // { a: 5, b: undefined } — default NOT applied!

// GOOD: Use defaults inside destructuring
function good({ a = 1, b = 2 } = {}) {
  return { a, b };
}
good();        // { a: 1, b: 2 }
good({});      // { a: 1, b: 2 }
good({ a: 5 }); // { a: 5, b: 2 }

// MISTAKE 3: Default parameter creates new object each call
// BAD for performance in hot paths:
function process(obj = {}) { return obj; }
// BETTER: Check inside
function process2(obj) {
  obj = obj ?? {};
  return obj;
}

// MISTAKE 4: Default values can reference earlier parameters
function createUser(name, role = name.toLowerCase()) {
  return { name, role };
}
// This works, but can be confusing. Be explicit if role is truly independent.
```

### Real-World Patterns

```javascript
// Pattern 1: Configuration with nested defaults
function createServer({
  host = "localhost",
  port = 3000,
  ssl = false,
  db = {},
} = {}) {
  return {
    host,
    port,
    ssl,
    db: {
      host: db.host ?? "localhost",
      port: db.port ?? 5432,
      name: db.name ?? "mydb",
    },
  };
}

// Pattern 2: Date formatting with defaults
function formatDate(date = new Date(), format = "YYYY-MM-DD") {
  const d = date instanceof Date ? date : new Date(date);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");

  if (format === "YYYY-MM-DD") return `${year}-${month}-${day}`;
  if (format === "DD/MM/YYYY") return `${day}/${month}/${year}`;
  if (format === "MM/DD/YYYY") return `${month}/${day}/${year}`;
  return `${year}-${month}-${day}`;
}

console.log(formatDate()); // "2026-06-06"
console.log(formatDate(new Date(2025, 0, 15), "DD/MM/YYYY")); // "15/01/2025"

// Pattern 3: Retry logic with defaults
async function fetchWithRetry(url, { retries = 3, delay = 1000 } = {}) {
  for (let i = 0; i < retries; i++) {
    try {
      const response = await fetch(url);
      if (response.ok) return await response.json();
    } catch (error) {
      if (i === retries - 1) throw error;
    }
    await new Promise(r => setTimeout(r, delay * (i + 1)));
  }
}

// Pattern 4: Array chunking with defaults
function chunk(array, size = 1) {
  const chunks = [];
  for (let i = 0; i < array.length; i += size) {
    chunks.push(array.slice(i, i + size));
  }
  return chunks;
}

console.log(chunk([1, 2, 3, 4, 5], 2)); // [[1,2], [3,4], [5]]
console.log(chunk([1, 2, 3, 4, 5])); // [[1], [2], [3], [4], [5]]

// Pattern 5: Debounce with defaults
function debounce(fn, delay = 300) {
  let timer;
  return function (...args) {
    clearTimeout(timer);
    timer = setTimeout(() => fn.apply(this, args), delay);
  };
}

// Pattern 6: Pagination defaults
function paginate(items, { page = 1, perPage = 10 } = {}) {
  const start = (page - 1) * perPage;
  const end = start + perPage;
  return {
    data: items.slice(start, end),
    page,
    perPage,
    total: items.length,
    totalPages: Math.ceil(items.length / perPage),
    hasNext: end < items.length,
    hasPrev: page > 1,
  };
}

const items = Array.from({ length: 50 }, (_, i) => i + 1);
console.log(paginate(items)); // Page 1, 10 items
console.log(paginate(items, { page: 3, perPage: 5 })); // Page 3, 5 items
```

---

## 16.7 Optional Chaining (?.) — Advanced Patterns

Optional chaining is one of the most impactful ES2020 features for everyday code. It eliminates verbose null-checking boilerplate and makes code significantly more readable. However, there are subtle behaviors that can trip you up -- for example, it cannot be used on the left side of assignments, and it short-circuits the entire chain when it encounters nullish values. Understanding these nuances will help you use it effectively in production code.

### Comparison Table

```
┌─────────────────────────────────────────────────────────────────────┐
│              Optional Chaining vs Traditional Checks                │
├──────────────────────────────┬──────────────────────────────────────┤
│       ES5 Way                │       ES6+ Way (?.)                  │
├──────────────────────────────┼──────────────────────────────────────┤
│ obj && obj.a && obj.a.b      │ obj?.a?.b                           │
│ obj && obj.fn && obj.fn()    │ obj.fn?.()                          │
│ arr && arr[0]                │ arr?.[0]                            │
│ err && err.message           │ err?.message                        │
│ Multiple lines               │ Single expression                   │
└──────────────────────────────┴──────────────────────────────────────┘
```

### Common Mistakes

```javascript
// MISTAKE 1: Optional chaining short-circuits the whole chain
const user = { address: { street: "123 Main" } };
const zip = user?.address?.zipCode; // undefined (zipCode doesn't exist)
// This is correct behavior, but some expect an error

// MISTAKE 2: Using ?. with assignment
// user?.address.city = "NYC"; // SyntaxError: Invalid left-hand side
// FIX: Use traditional check or conditional
if (user?.address) {
  user.address.city = "NYC";
}

// MISTAKE 3: ?. on primitives behaves unexpectedly
const str = "hello";
console.log(str?.length); // 5 (works)
console.log(str?.[0]); // "h" (works)

const num = 42;
console.log(num?.toString()); // "42" (works)
console.log(num?.toFixed(2)); // "42.00" (works)

const nil = null;
console.log(nil?.anything); // undefined (correct)

// MISTAKE 4: ?. doesn't make properties writable
const frozen = Object.freeze({ a: { b: 1 } });
// frozen?.a?.b = 2; // SyntaxError
// frozen.a.b = 2; // TypeError (strict mode)

// MISTAKE 5: Using ?. when you actually need to handle the undefined
// BAD: Silently ignoring missing data
const name = user?.profile?.name; // Might be undefined, code continues
// GOOD: Provide fallback or handle explicitly
const name2 = user?.profile?.name ?? "Anonymous";
```

### Real-World Patterns

```javascript
// Pattern 1: Safe property access in API responses
function getUserName(response) {
  return response?.data?.user?.name ?? "Unknown";
}

// Pattern 2: Chaining with nullish coalescing
const config = {
  database: {
    host: "localhost",
    // port: undefined — will use default
  },
};

const port = config?.database?.port ?? 5432; // 5432
const host = config?.database?.host ?? "0.0.0.0"; // "localhost"

// Pattern 3: Safe method calls
const items = null;
const count = items?.filter?.(x => x > 0)?.length ?? 0;

// Pattern 4: Safe array access
const matrix = [[1, 2], [3, 4]];
const value = matrix?.[1]?.[0]; // 3
const missing = matrix?.[5]?.[0]; // undefined (no error)

// Pattern 5: Safe property access with dynamic keys
const obj = { a: { b: { c: 42 } } };
const key1 = "a";
const key2 = "b";
const key3 = "c";
const deepVal = obj?.[key1]?.[key2]?.[key3]; // 42

// Pattern 6: Safe DOM access
function getElementText(selector) {
  return document.querySelector(selector)?.textContent ?? "";
}

// Pattern 7: Combining with methods
function processUser(user) {
  return {
    name: user?.name?.trim() ?? "Anonymous",
    email: user?.email?.toLowerCase() ?? null,
    roles: user?.roles?.filter(Boolean) ?? [],
    lastLogin: user?.lastLogin?.toISOString?.() ?? "Never",
  };
}

// Pattern 8: Optional chaining in conditions
if (user?.settings?.notifications?.email?.enabled) {
  sendEmail(user.email);
}
```

### When to Use

| Scenario | Recommendation |
|----------|---------------|
| Deeply nested property access | `?.` |
| Method that might not exist | `.method?.()` |
| Array access that might be undefined | `arr?.[index]` |
| Need default for null/undefined | `?.` combined with `??` |
| Need to assign a value | Traditional `if` check |
| Need to handle missing data explicitly | Check + throw/handle |

---

## 16.8 Nullish Coalescing (??) — Advanced Patterns

The nullish coalescing operator (`??`) is often paired with optional chaining (`?.`) to provide safe defaults. The critical distinction between `??` and `||` is that `??` only treats `null` and `undefined` as "missing," while `||` treats ALL falsy values (including `0`, `""`, `false`, and `NaN`) as missing. This makes `??` the correct choice when `0` or `""` are valid values you want to preserve.

### Before/After ES6 Comparison

```javascript
// BEFORE: Using || for defaults (problematic for falsy values)
const port = config.port || 3000; // 0 would become 3000!
const name = user.name || "Anonymous"; // "" would become "Anonymous"!

// AFTER: Using ?? for nullish-only defaults
const port2 = config.port ?? 3000; // 0 stays 0
const name2 = user.name ?? "Anonymous"; // "" stays ""
```

### Common Mistakes

```javascript
// MISTAKE 1: ?? has lower precedence than most operators
// BAD: Syntax error without parentheses
// const value = x || y ?? z; // SyntaxError
const value = x || (y ?? z); // Correct

// MISTAKE 2: Confusing || and ?? behavior
const count = 0;
console.log(count || 10); // 10 (0 is falsy)
console.log(count ?? 10); // 0 (0 is not nullish)

const label = "";
console.log(label || "default"); // "default" (empty string is falsy)
console.log(label ?? "default"); // "" (empty string is not nullish)

// MISTAKE 3: Using ?? with && (precedence issue)
// const result = a ?? b && c; // Ambiguous!
const result = a ?? (b && c); // Explicit

// MISTAKE 4: Not understanding nullish values
// nullish = only null or undefined
// falsy = null, undefined, 0, "", false, NaN
// ?? only triggers on null/undefined, not on 0, "", false, NaN
```

### Real-World Patterns

```javascript
// Pattern 1: API response defaults
function processApiResponse(response) {
  const { data, status, error, pagination } = response ?? {};
  return {
    data: data ?? [],
    status: status ?? 500,
    error: error ?? null,
    page: pagination?.page ?? 1,
    totalPages: pagination?.totalPages ?? 1,
  };
}

// Pattern 2: Configuration merging
function mergeConfig(defaults, overrides) {
  return {
    host: overrides.host ?? defaults.host,
    port: overrides.port ?? defaults.port,
    debug: overrides.debug ?? defaults.debug ?? false,
    timeout: overrides.timeout ?? defaults.timeout ?? 5000,
  };
}

// Pattern 3: Form field defaults
function getFieldValue(field) {
  return field.value ?? field.defaultValue ?? field.placeholder ?? "";
}

// Pattern 4: Math operations where 0 is valid
function calculateAverage(numbers) {
  if (!numbers || numbers.length === 0) return 0;
  const sum = numbers.reduce((a, b) => a + b, 0);
  return sum / numbers.length;
}

const avg = calculateAverage([0, 10, 20]); // 10, not some wrong default

// Pattern 5: Chaining multiple nullish coalescing
const a = null;
const b = undefined;
const c = "";
const d = 0;
const e = "hello";
const result2 = a ?? b ?? c ?? d ?? e;
console.log(result2); // "" (empty string, first non-nullish)

// Pattern 6: Default with optional chaining
function getUserColor(user) {
  return user?.preferences?.color ?? "#000000";
}

// Pattern 7: Switch statements with nullish defaults
function getHttpStatus(error) {
  const code = error?.statusCode ?? error?.code ?? 500;
  return code;
}

// Pattern 8: Lazy initialization
class Service {
  constructor() {
    this._cache = null;
  }
  get cache() {
    this._cache ??= new Map(); // Logical nullish assignment (ES2021)
    return this._cache;
  }
}
```

---

## 16.9 Object Enhancements — Advanced Patterns

### Before/After ES6 Comparison

```javascript
// BEFORE ES5
var name5 = "Alice";
var age5 = 30;
var user5 = {
  name: name5,
  age: age5,
  greet: function() {
    return "Hello, " + this.name;
  },
  getAge: function() {
    return this.age;
  }
};
var key = "email";
var user5b = {};
user5b[key] = "alice@example.com";

// AFTER ES6
const name6 = "Alice";
const age6 = 30;
const user6 = {
  name: name6,
  age: age6,
  greet() {
    return `Hello, ${this.name}`;
  },
  getAge() {
    return this.age;
  },
  [key]: "alice@example.com",
};
```

### Common Mistakes

```javascript
// MISTAKE 1: Shorthand property names shadowing outer scope
const name = "global";
const obj = { name }; // { name: "global" } — uses outer `name`
// If you wanted different, use explicit:
const obj2 = { name: "local" };

// MISTAKE 2: Computed property names evaluate once
const propName = "a";
const obj3 = {
  [propName]: 1,
  [`${propName}2`]: 2,
};
// propName is evaluated at object creation time

// MISTAKE 3: Method shorthand doesn't get `new`
const obj4 = {
  method() {}
};
// new obj4.method(); // TypeError

// MISTAKE 4: Shorthand methods and `this` with destructuring
const person = {
  name: "Alice",
  // BAD: Destructured `this` is lost
  greet: () => {
    return `Hello, ${this.name}`; // `this` is NOT person!
  },
  // GOOD: Regular method
  greetGood() {
    return `Hello, ${this.name}`;
  },
};
```

### Real-World Patterns

```javascript
// Pattern 1: Object literal in class
class EventEmitter2 {
  #listeners = new Map();

  on(event, callback) {
    if (!this.#listeners.has(event)) {
      this.#listeners.set(event, []);
    }
    this.#listeners.get(event).push(callback);
    return this;
  }

  emit(event, ...args) {
    const callbacks = this.#listeners.get(event) ?? [];
    callbacks.forEach(cb => cb(...args));
    return this;
  }
}

// Pattern 2: Factory function with shorthand
function createPoint(x, y, z = 0) {
  return {
    x,
    y,
    z,
    distanceTo(other) {
      return Math.sqrt(
        (this.x - other.x) ** 2 +
        (this.y - other.y) ** 2 +
        (this.z - other.z) ** 2
      );
    },
    toString() {
      return `(${this.x}, ${this.y}, ${this.z})`;
    },
  };
}

// Pattern 3: Dynamic property creation
function createRouter(routes) {
  const router = {};
  for (const [method, path] of Object.entries(routes)) {
    router[method] = (path2, handler) => {
      console.log(`Registering ${method.toUpperCase()} ${path2}`);
    };
  }
  return router;
}

// Pattern 4: Object.fromEntries for transformation
const searchParams = new URLSearchParams("name=Alice&age=30&active=true");
const params = Object.fromEntries(searchParams);
// { name: "Alice", age: "30", active: "true" }

// Pattern 5: Computed property names for enums
function createEnum(values) {
  return Object.fromEntries(
    values.map((value, index) => [value, index])
  );
}

const Status = createEnum(["PENDING", "ACTIVE", "INACTIVE", "DELETED"]);
console.log(Status.ACTIVE); // 1

// Pattern 6: Shorthand in map operations
const users = [
  { firstName: "Alice", lastName: "Smith" },
  { firstName: "Bob", lastName: "Jones" },
];

const fullNames = users.map(({ firstName, lastName }) => ({
  name: `${firstName} ${lastName}`,
  firstName,
  lastName,
}));
```

---

## 16.10 Array Methods — Advanced Patterns

### includes() vs indexOf()

```javascript
// includes() is cleaner and handles NaN
const arr = [1, 2, NaN, 4, 5];

console.log(arr.includes(NaN)); // true
console.log(arr.indexOf(NaN)); // -1 (can't find NaN)

console.log(arr.includes(3)); // false
console.log(arr.indexOf(3)); // -1

// includes() with fromIndex
console.log([1, 2, 3, 4, 5].includes(3, 2)); // true (search from index 2)
console.log([1, 2, 3, 4, 5].includes(3, 3)); // false (search from index 3)
```

### Array.from() Patterns

```javascript
// Generate sequence
const range = Array.from({ length: 10 }, (_, i) => i + 1);
// [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]

// Generate alphabet
const alphabet = Array.from({ length: 26 }, (_, i) =>
  String.fromCharCode(97 + i)
);
// ['a', 'b', 'c', ..., 'z']

// Unique values
const arr = [1, 1, 2, 2, 3, 3];
const unique = Array.from(new Set(arr)); // [1, 2, 3]

// Matrix creation
const matrix = Array.from({ length: 3 }, (_, i) =>
  Array.from({ length: 3 }, (_, j) => i * 3 + j + 1)
);
// [[1,2,3], [4,5,6], [7,8,9]]

// Convert string to character count
const word = "hello";
const charCount = Array.from(word).reduce((acc, char) => {
  acc[char] = (acc[char] || 0) + 1;
  return acc;
}, {});
// { h: 1, e: 1, l: 2, o: 1 }

// Generate random colors
const colors = Array.from({ length: 5 }, () =>
  `#${Math.floor(Math.random() * 0xFFFFFF).toString(16).padStart(6, "0")}`
);
```

### Object.entries(), Object.keys(), Object.values()

```javascript
// Object.entries() for iteration
const config = { host: "localhost", port: 3000, debug: true };

for (const [key, value] of Object.entries(config)) {
  console.log(`${key}: ${value}`);
}

// Object.entries() + Array methods
const largeValues = Object.entries(config)
  .filter(([_, value]) => typeof value === "number" && value > 100)
  .map(([key, value]) => `${key}=${value}`);

// Object.fromEntries() for transformation
const params = new URLSearchParams("a=1&b=2&c=3");
const obj = Object.fromEntries(params); // { a: "1", b: "2", c: "3" }

// Transform object
const doubled = Object.fromEntries(
  Object.entries({ a: 1, b: 2, c: 3 }).map(([k, v]) => [k, v * 2])
);
// { a: 2, b: 4, c: 6 }

// Object.values() for aggregation
const scores = { math: 90, science: 85, english: 92 };
const average = Object.values(scores).reduce((a, b) => a + b, 0) / Object.values(scores).length;
// 89
```

---

## 16.11 Symbols — Advanced Patterns

Symbols solve a specific problem in JavaScript: property name collisions. When different parts of a codebase (or different libraries) add properties to the same object, they might accidentally overwrite each other's properties. Because every Symbol is unique, two different pieces of code can create Symbol-keyed properties on the same object without any risk of collision. Symbols are also used extensively by JavaScript's internal mechanisms (like `Symbol.iterator` for custom iteration) and are the closest thing to true private properties in pre-ES2022 JavaScript.

### Real-World Use Cases

```javascript
// Pattern 1: Private properties (convention-based)
const _private = Symbol("private");
const _internal = Symbol("internal");

class BankAccount {
  constructor(owner, balance) {
    this.owner = owner;
    this[_private] = balance;
    this[_internal] = { transactions: [], created: Date.now() };
  }

  deposit(amount) {
    if (amount <= 0) throw new Error("Invalid amount");
    this[_private] += amount;
    this[_internal].transactions.push({ type: "deposit", amount, date: Date.now() });
    return this.balance;
  }

  get balance() {
    return this[_private];
  }

  get statement() {
    return [...this[_internal].transactions];
  }
}

// Pattern 2: Non-colliding property names (libraries/mixins)
const MixinAction = Symbol("MixinAction");

const jumpMixin = {
  [MixinAction]() {
    return "jumping";
  },
};

const runMixin = {
  [MixinAction]() {
    return "running";
  },
};

// Both can coexist without collision
const actor = { ...jumpMixin, ...runMixin };
// Last one wins for same symbol, but in real use you'd use different symbols

// Pattern 3: Well-defined constants (no string collision)
const STATES = {
  IDLE: Symbol("IDLE"),
  LOADING: Symbol("LOADING"),
  SUCCESS: Symbol("SUCCESS"),
  ERROR: Symbol("ERROR"),
};

function handleState(state) {
  switch (state) {
    case STATES.IDLE:
      return "idle";
    case STATES.LOADING:
      return "loading";
    case STATES.SUCCESS:
      return "success";
    case STATES.ERROR:
      return "error";
  }
}

// Pattern 4: Symbol.iterator for custom iteration
class FibonacciSequence {
  constructor(limit) {
    this.limit = limit;
  }

  [Symbol.iterator]() {
    let a = 0, b = 1, count = 0;
    const limit = this.limit;

    return {
      next() {
        if (count >= limit) return { done: true };
        const value = a;
        [a, b] = [b, a + b];
        count++;
        return { value, done: false };
      },
    };
  }
}

const fib = new FibonacciSequence(10);
console.log([...fib]); // [0, 1, 1, 2, 3, 5, 8, 13, 21, 34]

// Pattern 5: Symbol.toPrimitive for custom type conversion
class Temperature {
  constructor(celsius) {
    this.celsius = celsius;
  }

  [Symbol.toPrimitive](hint) {
    switch (hint) {
      case "number":
        return this.celsius;
      case "string":
        return `${this.celsius}°C`;
      default:
        return this.celsius;
    }
  }
}

const temp = new Temperature(25);
console.log(+temp); // 25
console.log(`${temp}`); // "25°C"
console.log(temp + 5); // 30

// Pattern 6: Symbol.toStringTag for custom toString
class Collection2 {
  #items;

  constructor(items) {
    this.#items = items;
  }

  get [Symbol.toStringTag]() {
    return "Collection";
  }

  get size() {
    return this.#items.length;
  }
}

const col = new Collection2([1, 2, 3]);
console.log(Object.prototype.toString.call(col)); // "[object Collection]"

// Pattern 7: Symbol.match, Symbol.replace for custom regex behavior
class Version {
  constructor(major, minor, patch) {
    this.major = major;
    this.minor = minor;
    this.patch = patch;
  }

  [Symbol.match](string) {
    const match = string.match(/^v?(\d+)\.(\d+)\.(\d+)$/);
    if (match) {
      return {
        major: parseInt(match[1]),
        minor: parseInt(match[2]),
        patch: parseInt(match[3]),
      };
    }
    return null;
  }
}
```

---

## 16.12 Iterators and for...of — Advanced Patterns

### Built-in Iterables

```javascript
// All of these are iterables:
const arr = [1, 2, 3];            // Array
const str = "hello";              // String
const map = new Map([["a", 1]]);  // Map
const set = new Set([1, 2, 3]);   // Set
const typedArr = new Uint8Array([1, 2, 3]); // TypedArray
const nodeList = document.querySelectorAll("div"); // NodeList
const args = (function() { return arguments; })("a", "b"); // Arguments

// All work with for...of:
for (const item of arr) console.log(item);
for (const char of str) console.log(char);
for (const [key, val] of map) console.log(key, val);
for (const val of set) console.log(val);
for (const val of typedArr) console.log(val);
```

### for...of vs for...in

```javascript
const arr2 = ["a", "b", "c"];
arr2.custom = "d";

// for...in: iterates over ALL enumerable properties (including inherited)
for (const key in arr2) {
  console.log(key); // "0", "1", "2", "custom"
}

// for...of: iterates over VALUES using iterator protocol
for (const val of arr2) {
  console.log(val); // "a", "b", "c" (no "custom")
}

// for...in is for objects, for...of is for iterables
const obj = { a: 1, b: 2, c: 3 };
for (const key in obj) {
  console.log(`${key}: ${obj[key]}`);
}
// Use Object.keys/values/entries with for...of for objects:
for (const [key, val] of Object.entries(obj)) {
  console.log(`${key}: ${val}`);
}
```

### Real-World Patterns

```javascript
// Pattern 1: Custom iterable with filtering
class FilteredRange {
  constructor(start, end, predicate) {
    this.start = start;
    this.end = end;
    this.predicate = predicate;
  }

  [Symbol.iterator]() {
    let current = this.start;
    const end = this.end;
    const predicate = this.predicate;

    return {
      next() {
        while (current <= end) {
          const value = current++;
          if (predicate(value)) {
            return { value, done: false };
          }
        }
        return { done: true };
      },
    };
  }
}

const evenNumbers = new FilteredRange(1, 20, n => n % 2 === 0);
console.log([...evenNumbers]); // [2, 4, 6, 8, 10, 12, 14, 16, 18, 20]

// Pattern 2: Chaining iterables
class MappedIterable {
  constructor(iterable, fn) {
    this.iterable = iterable;
    this.fn = fn;
  }

  [Symbol.iterator]() {
    const iterator = this.iterable[Symbol.iterator]();
    const fn = this.fn;

    return {
      next() {
        const { value, done } = iterator.next();
        if (done) return { done: true };
        return { value: fn(value), done: false };
      },
    };
  }
}

class FilteredIterable {
  constructor(iterable, predicate) {
    this.iterable = iterable;
    this.predicate = predicate;
  }

  [Symbol.iterator]() {
    const iterator = this.iterable[Symbol.iterator]();
    const predicate = this.predicate;

    return {
      next() {
        let result;
        do {
          result = iterator.next();
          if (result.done) return { done: true };
        } while (!predicate(result.value));
        return result;
      },
    };
  }
}

// Usage: lazy evaluation chain
const numbers = new FilteredIterable(
  new MappedIterable(
    new FilteredRange(1, 100, n => n % 2 === 0),
    n => n * n
  ),
  n => n > 100
);
console.log([...numbers]); // [144, 196, 256, 324, 400, 484, 576, 676, 784, 900]

// Pattern 3: Break and return from generators
function* infiniteCounter(start = 0) {
  let current = start;
  while (true) {
    yield current++;
  }
}

for (const n of infiniteCounter()) {
  if (n > 10) break;
  console.log(n); // 0, 1, 2, ..., 10
}

// Pattern 4: for...of with early exit
function findFirst(arr, predicate) {
  for (const item of arr) {
    if (predicate(item)) return item;
  }
  return undefined;
}

const result3 = findFirst([1, 2, 3, 4, 5], n => n > 3);
console.log(result3); // 4

// Pattern 5: Parallel iteration
function* zip(...iterables) {
  const iterators = iterables.map(iter => iter[Symbol.iterator]());
  while (true) {
    const results = iterators.map(iter => iter.next());
    if (results.some(r => r.done)) return;
    yield results.map(r => r.value);
  }
}

const names = ["Alice", "Bob", "Charlie"];
const ages = [30, 25, 35];
const cities = ["NYC", "Boston", "Chicago"];

for (const [name, age, city] of zip(names, ages, cities)) {
  console.log(`${name} (${age}) lives in ${city}`);
}
// Alice (30) lives in NYC
// Bob (25) lives in Boston
// Charlie (35) lives in Chicago
```

---

## 16.13 Logical Assignment Operators — Advanced Patterns

### Comparison Table

```
┌─────────────────────────────────────────────────────────────────────┐
│                 Logical Assignment Operators                        │
├───────────┬──────────────────┬──────────────────────────────────────┤
│  Operator │     Equivalent   │            Behavior                  │
├───────────┼──────────────────┼──────────────────────────────────────┤
│   x ??= y │  x ?? (x = y)   │ Assign if x is null/undefined       │
│   x ||= y │  x || (x = y)   │ Assign if x is falsy                │
│   x &&= y │  x && (x = y)   │ Assign if x is truthy               │
└───────────┴──────────────────┴──────────────────────────────────────┘
```

### Real-World Patterns

```javascript
// Pattern 1: Configuration defaults with ??
function setupApp(config = {}) {
  config.host ??= "localhost";
  config.port ??= 3000;
  config.debug ??= false;
  config.logLevel ??= "info";
  return config;
}

// Pattern 2: Caching with ||=
const cache = new Map();
function getCached(key, computeFn) {
  cache[key] ||= computeFn();
  return cache[key];
}

// Pattern 3: Conditional property update with &&=
class User {
  #permissions = new Set();

  grantPermission(permission) {
    this.#permissions.add(permission);
    return this;
  }

  revokePermission(permission) {
    this.#permissions.delete(permission);
    return this;
  }

  hasPermission(permission) {
    return this.#permissions.has(permission);
  }

  // Only update if user exists
  updateRole(user, newRole) {
    user &&= { ...user, role: newRole };
    return user;
  }
}

// Pattern 4: Counter with ||=
let counter = 0;
counter ||= 1; // Becomes 1 (0 is falsy)
counter ||= 2; // Stays 1 (1 is truthy)

// Pattern 5: Array push with ||=
let items = null;
items ||= [];
items.push("first");

// Pattern 6: Conditional string building
let message = "";
message &&= `${message}, `;
message &&= `${message}second`;

// Pattern 7: Database record update
function updateUserRecord(existing, updates) {
  return {
    ...existing,
    name: updates.name ?? existing.name,
    email: updates.email ?? existing.email,
    // Only update timestamps if there are actual changes
    updatedAt: (updates.name || updates.email) ? Date.now() : existing.updatedAt,
  };
}
```

---

## 16.14 Promise.allSettled() and Other ES2020+ Features

### Promise.allSettled() Patterns

```javascript
// Pattern 1: Batch API calls with mixed results
async function fetchAllUsers(userIds) {
  const results = await Promise.allSettled(
    userIds.map(id => fetch(`/api/users/${id}`).then(r => r.json()))
  );

  const successful = results
    .filter(r => r.status === "fulfilled")
    .map(r => r.value);

  const failed = results
    .filter(r => r.status === "rejected")
    .map(r => r.reason.message);

  return { successful, failed, total: userIds.length };
}

// Pattern 2: Parallel operations with error tracking
async function processItems(items) {
  const results = await Promise.allSettled(
    items.map(async (item) => {
      const processed = await heavyComputation(item);
      return { original: item, processed };
    })
  );

  return results.map((result, index) => ({
    item: items[index],
    status: result.status,
    value: result.status === "fulfilled" ? result.value : null,
    error: result.status === "rejected" ? result.reason.message : null,
  }));
}

// Pattern 3: Retry logic with allSettled
async function fetchWithPartialSuccess(urls) {
  const results = await Promise.allSettled(
    urls.map(url => fetch(url).then(r => r.json()))
  );

  return {
    data: results
      .filter(r => r.status === "fulfilled")
      .map(r => r.value),
    errors: results
      .map((r, i) => ({ url: urls[i], error: r.status === "rejected" ? r.reason : null }))
      .filter(r => r.error),
  };
}
```

### Top-level await

```javascript
// module.js — top-level await
const response = await fetch("https://api.example.com/config");
const config = await response.json();

export default config;

// Dynamic imports with await
const module = await import("./heavy-module.js");
module.doSomething();

// Sequential async operations at module level
const db = await connectToDatabase();
const migrations = await import("./migrations.js");
await migrations.run(db);
```

### Other ES2020+ Features

```javascript
// Optional chaining with method calls
const result4 = someObject?.someMethod?.();

// Optional chaining with dynamic property
const prop = "name";
const value2 = someObject?.[prop];

// Promise.allSettled vs Promise.all
// Promise.all: Rejects immediately on first rejection
// Promise.allSettled: Waits for all, never rejects

// BigInt (ES2020)
const big = 9007199254740991n;
const regular = 9007199254740991;
console.log(typeof big); // "bigint"
console.log(big === regular); // false

// globalThis (ES2020)
// Works in browser (window), Node.js (global), Web Worker (self)
console.log(globalThis);

// String.prototype.matchAll (ES2020)
const string = "test1test2test3";
const regex = /test(\d)/g;
for (const match of string.matchAll(regex)) {
  console.log(match[0], match[1]);
}
// test1 1, test2 2, test3 3

// Dynamic import()
async function loadFeature(featureName) {
  try {
    const module = await import(`./features/${featureName}.js`);
    return module.default;
  } catch (err) {
    console.error(`Failed to load feature: ${featureName}`);
    return null;
  }
}

// structuredClone (ES2022)
const original2 = { a: 1, b: { c: 2 }, d: [3, 4] };
const deep = structuredClone(original2);
deep.b.c = 99;
console.log(original2.b.c); // 2 (unchanged)

// Error cause (ES2022)
try {
  JSON.parse("invalid");
} catch (err) {
  throw new Error("Failed to parse config", { cause: err });
}

// Class fields and private methods (ES2022)
class Counter2 {
  #count = 0;
  #validate(n) {
    if (typeof n !== "number") throw new TypeError("Expected number");
  }
  increment(n = 1) {
    this.#validate(n);
    this.#count += n;
  }
  get value() {
    return this.#count;
  }
}
```

---

## 16.15 Common Mistakes — Complete Reference

This section consolidates the most frequent mistakes across all ES6+ features. Even experienced developers encounter these issues. Bookmark this section as a quick reference when you encounter unexpected behavior.

```javascript
// MISTAKE 1: Using var in closures
// The var variable is shared across ALL iterations, so setTimeout callbacks
// all see the same value of `i` (which is 3 when the callbacks execute).
for (var i = 0; i < 3; i++) {
  setTimeout(() => console.log(i), 100);
}
// Output: 3, 3, 3
// FIX: Use let — each iteration gets its own `i`
for (let i = 0; i < 3; i++) {
  setTimeout(() => console.log(i), 100);
}
// Output: 0, 1, 2

// MISTAKE 2: Arrow functions losing `this`
const obj5 = {
  value: 42,
  getValue: () => this.value, // `this` is NOT obj5
};

// MISTAKE 3: Spread doesn't deep clone
const original2 = { a: { b: 1 } };
const copy6 = { ...original2 };
copy6.a.b = 2; // Also changes original2!

// MISTAKE 4: Destructuring null without default
const response2 = null;
// const { data } = response2; // TypeError
const { data: d = [] } = response2 ?? {}; // Safe

// MISTAKE 5: || vs ?? confusion
const count2 = 0;
const a1 = count2 || 10; // 10 (wrong!)
const b1 = count2 ?? 10; // 0 (correct)

// MISTAKE 6: Template literal XSS
const userInput2 = '<script>alert("xss")</script>';
// document.innerHTML = `<div>${userInput2}</div>`; // DANGEROUS!
// Use textContent or a sanitizer

// MISTAKE 7: Not using const for values that don't change
// BAD: let API_URL = "https://api.example.com";
// GOOD: const API_URL = "https://api.example.com";

// MISTAKE 8: Over-nesting destructuring
// BAD: const { a: { b: { c } } } = deep;
// GOOD: Extract step by step for readability

// MISTAKE 9: Using for...in on arrays
const arr3 = ["a", "b", "c"];
arr3.custom = "d";
for (const key in arr3) {
  console.log(key); // "0", "1", "2", "custom" — includes non-index!
}
// FIX: Use for...of or arr.forEach()

// MISTAKE 10: Forgetting that const doesn't make objects immutable
const config2 = { theme: "dark" };
config2.theme = "light"; // This works! Use Object.freeze() for immutability
```

---

## Summary

| Feature | Before ES5 | After ES6+ | When to Use | Common Pitfall |
|---------|-----------|------------|-------------|----------------|
| `let` / `const` | `var` | Block-scoped declarations | Always prefer over `var` | `const` doesn't make objects immutable |
| Arrow functions | `function` | Lexical `this`, short syntax | Callbacks, short functions | Don't use as object methods needing `this` |
| Template literals | String concatenation | Interpolation, tagged templates | String building | Sanitize untrusted data (XSS risk) |
| Destructuring | Manual extraction | `const { a, b } = obj` | Unpacking data | Provide defaults for null/undefined inputs |
| Spread / Rest | `.concat()`, `arguments` | `...` syntax | Arrays, objects, functions | Shallow copy only (nested refs shared) |
| Default params | Manual checks | `param = default` | Function parameters | Defaults trigger on `undefined`, not `null` |
| Optional chaining | `obj && obj.a && obj.a.b` | `obj?.a?.b` | Safe access | Can't use on left side of assignment |
| Nullish coalescing | `x \|\| default` | `x ?? default` | Null/undefined defaults | Lower precedence than most operators |
| Object enhancements | Verbose syntax | Shorthand, computed keys | Object literals | Arrow methods lose `this` binding |
| `Array.from` | `[].slice.call()` | `Array.from()` | Array creation | Accepts array-like objects and iterables |
| Symbols | N/A | Unique identifiers | Metadata, private-like props | Not enumerable in `Object.keys()` |
| Iterators / `for...of` | `for` loops | Iterator protocol | Custom iteration | `for...of` (values) vs `for...in` (keys) |
| Logical assignment | Manual conditionals | `??=`, `\|\|=`, `&&=` | Conditional assignment | `??=` only triggers on null/undefined |
| `Promise.allSettled` | Manual tracking | Built-in | Mixed success/failure | Returns status objects, not raw values |
| Top-level await | Async IIFE | Direct `await` at module level | Module initialization | Blocks module loading -- use sparingly |

---

*End of Chapter 16*

# Chapter 30: JavaScript Quick Reference Cheat Sheet

> Dense reference for daily use. Print this page.

This chapter is designed as a quick lookup reference, not a tutorial. Each section includes the most commonly used patterns, with concise notes on *why* certain approaches are preferred. Keep this page bookmarked for daily coding sessions.

---

## 30.1 Variables & Types

### var / let / const Comparison

**Why this matters**: `var` has function-level scoping which leads to unexpected behavior in loops and conditionals. `let` and `const` have block-level scoping, which is what you almost always want. Use `const` by default and `let` only when you need to reassign.

| Feature | var | let | const |
|---------|-----|-----|-------|
| Scope | Function | Block | Block |
| Hoisting | Yes (init `undefined`) | Yes (TDZ) | Yes (TDZ) |
| Reassign | Yes | Yes | No |
| Redeclare | Yes | No | No |
| Global prop | Yes (adds to window) | No | No |

```js
var x = 1;    // function-scoped, hoisted -- AVOID in modern code
let y = 2;    // block-scoped, TDZ before decl
const z = 3;  // block-scoped, cannot reassign -- PREFER this
```

### Type Checking Methods

**Why this matters**: JavaScript's type system is quirky. `typeof null` returns `"object"` due to a historical bug, and `typeof []` also returns `"object"`. Knowing the right method for each type prevents subtle bugs.

| Method | Returns | Use Case |
|--------|---------|----------|
| `typeof x` | `"string"`, `"number"`, `"boolean"`, `"undefined"`, `"object"`, `"function"`, `"symbol"`, `"bigint"` | Primitives (but not reliable for `null`, arrays, or objects) |
| `x instanceof Obj` | `true` / `false` | Object instances (breaks across iframes) |
| `Array.isArray(x)` | `true` / `false` | Arrays (the correct way) |
| `Object.prototype.toString.call(x)` | `"[object Type]"` | Precise type detection |
| `Number.isNaN(x)` | `true` / `false` | Strict NaN check (unlike global `isNaN`) |
| `Number.isFinite(x)` | `true` / `false` | Strict finite check (unlike global `isFinite`) |

```js
typeof null          // "object" (known bug -- always has been, never fixed)
typeof []            // "object" (arrays are objects)
Array.isArray([])    // true (the correct way to check for arrays)
Object.prototype.toString.call([]) // "[object Array]" (most precise)
Number.isNaN(NaN)    // true
isNaN("hello")       // true -- global isNaN coerces first (misleading!)
```

### Type Conversion Table

**Why this matters**: JavaScript's implicit type coercion rules are complex and counterintuitive. Knowing these conversions prevents bugs like `"5" + 3` returning `"53"` instead of `8`. When in doubt, use explicit conversion.

| Input | `Boolean()` | `Number()` | `String()` |
|-------|-------------|------------|------------|
| `""` | `false` | `0` | `""` |
| `"0"` | `true` | `0` | `"0"` |
| `"1"` | `true` | `1` | `"1"` |
| `"abc"` | `true` | `NaN` | `"abc"` |
| `0` | `false` | `0` | `"0"` |
| `-0` | `false` | `-0` | `"0"` |
| `1` | `true` | `1` | `"1"` |
| `NaN` | `false` | `NaN` | `"NaN"` |
| `Infinity` | `true` | `Infinity` | `"Infinity"` |
| `null` | `false` | `0` | `"null"` |
| `undefined` | `false` | `NaN` | `"undefined"` |
| `false` | `false` | `0` | `"false"` |
| `true` | `true` | `1` | `"true"` |
| `[]` | `true` | `0` | `""` |
| `[1]` | `true` | `1` | `"1"` |
| `[1,2]` | `true` | `NaN` | `"1,2"` |
| `{}` | `true` | `NaN` | `"[object Object]"` |

```js
!!0           // false
!!""          // false
!!"0"         // true (non-empty string)
+""           // 0
+"123"        // 123
+"abc"        // NaN
```

---

## 30.2 Operators

### Arithmetic Operators

| Operator | Description | Example |
|----------|-------------|---------|
| `+` | Addition | `5 + 3` → `8` |
| `-` | Subtraction | `5 - 3` → `2` |
| `*` | Multiplication | `5 * 3` → `15` |
| `/` | Division | `5 / 3` → `1.666...` |
| `%` | Modulus | `5 % 3` → `2` |
| `**` | Exponentiation | `5 ** 3` → `125` |
| `++` | Increment | `x++` (post), `++x` (pre) |
| `--` | Decrement | `x--` (post), `--x` (pre) |

### Comparison Operators

| Operator | Description | `"5" == 5` | `"5" === 5` |
|----------|-------------|------------|-------------|
| `==` | Loose equality (type coercion) | `true` | — |
| `===` | Strict equality (no coercion) | — | `false` |
| `!=` | Loose inequality | `false` | — |
| `!==` | Strict inequality | — | `true` |
| `>` | Greater than | — | — |
| `<` | Less than | — | — |
| `>=` | Greater or equal | — | — |
| `<=` | Less or equal | — | — |

**Special comparisons:**

```js
null == undefined   // true
null === undefined  // false
NaN === NaN         // false (use Number.isNaN())
0 == false          // true
"" == false         // true
```

### Logical Operators

| Operator | Description | Short-circuit |
|----------|-------------|---------------|
| `&&` | Logical AND | Returns first falsy or last value |
| `\|\|` | Logical OR | Returns first truthy or last value |
| `!` | Logical NOT | Always returns boolean |
| `??` | Nullish coalescing | Returns first defined (non-null/undefined) |
| `?.` | Optional chaining | Short-circuits on null/undefined |

```js
// && returns value, not necessarily boolean
"hello" && "world"  // "world"
0 && "hello"        // 0

// || returns value
"hello" || "world"  // "hello"
"" || "world"       // "world"

// ?? only checks null/undefined
0 ?? "default"      // 0
"" ?? "default"     // ""
null ?? "default"   // "default"
```

### Nullish Coalescing vs OR

**Why this matters**: `||` treats `0`, `""`, and `false` as falsy, which means it replaces valid values with defaults. `??` only treats `null` and `undefined` as "missing," which is usually what you want for default values. Use `??` when `0`, `""`, or `false` are valid values.

| Expression | `\|\|` | `??` |
|------------|--------|------|
| `0 ?? "d"` | `"d"` | `0` |
| `"" ?? "d"` | `"d"` | `""` |
| `false ?? "d"` | `"d"` | `false` |
| `null ?? "d"` | `"d"` | `"d"` |
| `undefined ?? "d"` | `"d"` | `"d"` |

```js
const port = config.port ?? 3000;  // 0 is valid, use ?? to preserve it
const port = config.port || 3000;  // 0 would be replaced with 3000 (bug!)
```

### Assignment Operators

| Operator | Equivalent To |
|----------|---------------|
| `x += y` | `x = x + y` |
| `x -= y` | `x = x - y` |
| `x *= y` | `x = x * y` |
| `x /= y` | `x = x / y` |
| `x %= y` | `x = x % y` |
| `x **= y` | `x = x ** y` |
| `x &&= y` | `x = x && y` |
| `x \|\|= y` | `x = x \|\| y` |
| `x ??= y` | `x = x ?? y` |

---

## 30.3 Arrays

### Complete Array Methods Reference

| Method | Returns | Mutates? | Description |
|--------|---------|----------|-------------|
| `push()` | new length | Yes | Add to end |
| `pop()` | removed element | Yes | Remove from end |
| `shift()` | removed element | Yes | Remove from start |
| `unshift()` | new length | Yes | Add to start |
| `splice()` | removed elements | Yes | Add/remove at index |
| `sort()` | sorted array | Yes | Sort in place |
| `reverse()` | reversed array | Yes | Reverse in place |
| `fill()` | modified array | Yes | Fill with value |
| `copyWithin()` | modified array | Yes | Copy within array |
| `flat()` | new array | No | Flatten nested |
| `flatMap()` | new array | No | Map then flatten |
| `concat()` | new array | No | Merge arrays |
| `slice()` | new array | No | Extract section |
| `map()` | new array | No | Transform each |
| `filter()` | new array | No | Keep matching |
| `reduce()` | single value | No | Accumulate |
| `reduceRight()` | single value | No | Accumulate right-to-left |
| `find()` | element | No | First match |
| `findIndex()` | index | No | Index of first match |
| `findLast()` | element | No | Last match |
| `findLastIndex()` | index | No | Index of last match |
| `includes()` | boolean | No | Has value? |
| `indexOf()` | index | No | First index of value |
| `lastIndexOf()` | index | No | Last index of value |
| `every()` | boolean | No | All match? |
| `some()` | boolean | No | Any match? |
| `join()` | string | No | Join to string |
| `keys()` | iterator | No | Array keys |
| `values()` | iterator | No | Array values |
| `entries()` | iterator | No | Key-value pairs |
| `at()` | element | No | Index (negative ok) |
| `isArray()` | boolean | No | Static: is array? |
| `from()` | new array | No | Static: iterable to array |
| `of()` | new array | No | Static: args to array |

### Common Array Patterns

```js
// Remove duplicates
[...new Set(arr)]

// Flatten one level
arr.flat()

// Deep flatten
arr.flat(Infinity)

// Chunk array
const chunk = (arr, size) =>
  Array.from({ length: Math.ceil(arr.length / size) }, (_, i) =>
    arr.slice(i * size, i * size + size)
  );

// Intersection
const inter = (a, b) => a.filter(x => b.includes(x));

// Difference
const diff = (a, b) => a.filter(x => !b.includes(x));

// Unique from both
const unique = (a, b) => [...new Set([...a, ...b])];

// Group by
const groupBy = (arr, fn) =>
  arr.reduce((acc, val) => {
    (acc[fn(val)] ||= []).push(val);
    return acc;
  }, {});

// Sort numbers
arr.sort((a, b) => a - b);

// Shuffle
arr.sort(() => Math.random() - 0.5);

// Get random item
arr[Math.floor(Math.random() * arr.length)];

// Compact (remove falsy)
arr.filter(Boolean);

// Partition
const partition = (arr, fn) =>
  arr.reduce(([pass, fail], item) =>
    (fn(item) ? pass : fail).push(item) ? [pass, fail] : [pass, fail],
    [[], []]
  );

// Zip
const zip = (...arrs) =>
  Array.from({ length: Math.max(...arrs.map(a => a.length)) }, (_, i) =>
    arrs.map(a => a[i])
  );

// Max / Min
Math.max(...arr)
Math.min(...arr)

// Sum
arr.reduce((a, b) => a + b, 0)

// Average
arr.reduce((a, b) => a + b, 0) / arr.length

// Flat map shorthand
arr.flatMap(x => [x, x * 2])

// Chained transforms
arr
  .filter(x => x > 0)
  .map(x => x * 2)
  .sort((a, b) => a - b)
```

---

## 30.4 Objects

### Object Methods

| Method | Description |
|--------|-------------|
| `Object.keys(obj)` | Array of keys |
| `Object.values(obj)` | Array of values |
| `Object.entries(obj)` | Array of [key, value] |
| `Object.assign(target, ...sources)` | Merge into target |
| `Object.fromEntries(entries)` | Entries to object |
| `Object.freeze(obj)` | Prevent changes |
| `Object.seal(obj)` | Prevent add/remove |
| `Object.create(proto)` | Create with prototype |
| `Object.defineProperty(obj, key, desc)` | Define property |
| `Object.defineProperties(obj, props)` | Define multiple |
| `Object.getOwnPropertyDescriptor(obj, key)` | Get descriptor |
| `Object.getOwnPropertyDescriptors(obj)` | All descriptors |
| `Object.getPrototypeOf(obj)` | Get prototype |
| `Object.setPrototypeOf(obj, proto)` | Set prototype |
| `Object.hasOwn(obj, key)` | Has own property |
| `Object.is(a, b)` | Same value |
| `Object.groupBy(arr, fn)` | Group array into object |

### Destructuring Patterns

```js
// Basic
const { a, b } = obj;

// Rename
const { a: x, b: y } = obj;

// Default
const { a = 1, b = 2 } = obj;

// Rest
const { a, ...rest } = obj;

// Nested
const { a: { b, c } } = obj;

// Computed keys
const key = "a";
const { [key]: val } = obj;

// Function parameter destructuring
function fn({ a, b = 10, ...rest }) { /* ... */ }

// Array destructuring
const [a, b, ...rest] = arr;

// Skip elements
const [a, , c] = arr;

// Swap variables
[a, b] = [b, a];

// Default values
const [a = 1, b = 2] = arr;

// Deep nested
const { a: { b: { c } } } = deepObj;
```

### Spread / Rest Usage

```js
// Spread: arrays
const merged = [...arr1, ...arr2];
const copy = [...arr];

// Spread: objects
const merged = { ...obj1, ...obj2 };
const copy = { ...obj };

// Spread: function args
Math.max(...numbers);

// Rest: function params
function fn(...args) { /* args is array */ }

// Rest: object destructuring
const { a, ...rest } = obj;

// Rest: array destructuring
const [first, ...rest] = arr;

// Spread overrides (right wins)
const obj = { a: 1, b: 2, a: 3 }; // { a: 3, b: 2 }

// Shallow copy
const copy = { ...original };
const arrCopy = [...original];
```

---

## 30.5 Strings

### String Methods Reference

| Method | Returns | Description |
|--------|---------|-------------|
| `charAt(i)` | string | Character at index |
| `charCodeAt(i)` | number | UTF-16 code unit |
| `codePointAt(i)` | number | Unicode code point |
| `concat(s2, s3)` | string | Concatenate |
| `includes(s)` | boolean | Contains substring? |
| `startsWith(s)` | boolean | Starts with? |
| `endsWith(s)` | boolean | Ends with? |
| `indexOf(s)` | number | First index (-1 if none) |
| `lastIndexOf(s)` | number | Last index (-1 if none) |
| `search(regex)` | number | Match index (-1 if none) |
| `match(regex)` | array/null | Match result |
| `matchAll(regex)` | iterator | All matches |
| `replace(s, r)` | string | Replace first |
| `replaceAll(s, r)` | string | Replace all |
| `slice(start, end)` | string | Extract section |
| `substring(start, end)` | string | Extract (no neg) |
| `split(sep)` | array | Split to array |
| `toLowerCase()` | string | Lowercase |
| `toUpperCase()` | string | Uppercase |
| `trim()` | string | Trim whitespace |
| `trimStart()` | string | Trim start |
| `trimEnd()` | string | Trim end |
| `padStart(len, ch)` | string | Pad start |
| `padEnd(len, ch)` | string | Pad end |
| `repeat(n)` | string | Repeat n times |
| `normalize(form)` | string | Unicode normalize |
| `at(i)` | string | Index (negative ok) |
| `length` | number | String length |

### Template Literals

```js
// Basic interpolation
`Hello, ${name}!`

// Expressions
`${a + b}`
`${fn()}`
`${condition ? 'yes' : 'no'}`

// Nested templates
`${`inner ${value}`}`

// Tagged templates
const tag = (strings, ...values) => {
  return strings.reduce((result, str, i) =>
    result + str + (values[i] ?? ''), ''
  );
};
tag`Hello ${name}!`;

// Multiline
`
  line 1
  line 2
`;

// Raw strings (via tag)
String.raw`C:\new\folder`;  // "C:\\new\\folder"
```

### Common String Patterns

```js
// Check if empty/whitespace
str.trim() === ""

// Capitalize first letter
str.charAt(0).toUpperCase() + str.slice(1)

// Title case
str.replace(/\b\w/g, c => c.toUpperCase())

// Camel case
str.replace(/-([a-z])/g, (_, c) => c.toUpperCase())

// Snake case
str.replace(/([A-Z])/g, "_$1").toLowerCase()

// Kebab case
str.replace(/([A-Z])/g, "-$1").toLowerCase()

// Reverse string
[...str].reverse().join("")

// Count occurrences
(str.match(/a/g) || []).length

// Truncate with ellipsis
str.length > max ? str.slice(0, max - 1) + "\u2026" : str

// Extract numbers
str.match(/\d+/g).map(Number)

// Remove whitespace
str.replace(/\s+/g, "")

// Escape HTML
str.replace(/[&<>"']/g, c =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]
);

// Escape regex
str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")

// Parse query string
Object.fromEntries(new URLSearchParams(queryString))

// To camelCase from snake_case
str.replace(/_([a-z])/g, (_, c) => c.toUpperCase())
```

---

## 30.6 Functions

### Function Types Comparison

**Why this matters**: Each function type has different behavior for `this` binding, hoisting, and the `arguments` object. Arrow functions lexically bind `this` (inherit from enclosing scope), which makes them ideal for callbacks but unusable as constructors.

| Feature | Declaration | Expression | Arrow | Async |
|---------|-------------|------------|-------|-------|
| Name | Required | Optional | N/A | N/A |
| Hoist | Yes (usable before declaration) | No | No | No |
| `this` | Dynamic (call-site) | Dynamic (call-site) | Lexical (enclosing scope) | Lexical |
| `arguments` | Yes | Yes | No (use rest params) | Yes (async fn) |
| Constructor | Yes (can use `new`) | Yes | No (throws TypeError) | No |
| `prototype` | Yes | Yes | No | No |

```js
// Declaration
function add(a, b) { return a + b; }

// Expression
const add = function(a, b) { return a + b; };

// Arrow
const add = (a, b) => a + b;

// Async
async function fetchData() { /* ... */ }
const fetchData = async () => { /* ... */ };
```

### Arrow Function Rules

```js
// Single param: no parens
const f = x => x * 2;

// Multiple params: parens required
const f = (x, y) => x + y;

// No params: empty parens
const f = () => 42;

// Single expression: implicit return
const f = x => x * 2;

// Block body: explicit return needed
const f = x => {
  const y = x * 2;
  return y;
};

// Return object literal: wrap in parens
const f = (a, b) => ({ a, b });

// Cannot use as constructor
const f = () => {};
new f(); // TypeError
```

### Default / Rest Parameters

```js
// Default parameters
function fn(a = 1, b = 2) { return a + b; }
const fn = (a = 1, b = 2) => a + b;

// Default can reference earlier params
function fn(a = 1, b = a * 2) { return a + b; }

// Rest parameters (must be last)
function fn(a, b, ...rest) {
  console.log(rest); // array of remaining args
}

// Use with spread
const numbers = [1, 2, 3, 4, 5];
fn(...numbers);

// Named defaults via destructuring
function createUser({ name = "anon", age = 0, role = "user" } = {}) {
  return { name, age, role };
}

// Arguments object (avoid, use rest instead)
function fn() {
  const args = Array.from(arguments);
}
```

---

## 30.7 DOM

### Selector Methods

| Method | Returns | Static? | Speed |
|--------|---------|---------|-------|
| `getElementById(id)` | Element | Yes | Fastest |
| `querySelector(sel)` | Element | Yes | Fast |
| `querySelectorAll(sel)` | NodeList | Yes | Moderate |
| `getElementsByClassName(cls)` | HTMLCollection | No (live) | Fast |
| `getElementsByTagName(tag)` | HTMLCollection | No (live) | Fast |
| `getElementsByName(name)` | NodeList | No (live) | Fast |

### DOM Manipulation

```js
// Create element
const el = document.createElement("div");

// Clone
const clone = el.cloneNode(true);

// Append / Prepend
parent.appendChild(child);
parent.append(child1, child2, "text");
parent.prepend(child);

// Insert
parent.insertBefore(newNode, refNode);
parent.insertAdjacentElement("beforeend", el);
el.after(refEl);
el.before(refEl);

// Remove
el.remove();
parent.removeChild(child);

// Replace
parent.replaceChild(newChild, oldChild);
el.replaceWith(newEl);

// Attributes
el.setAttribute("class", "active");
el.getAttribute("class");
el.removeAttribute("class");
el.hasAttribute("class");
el.dataset.id;  // data-id
el.dataset.fooBar;  // data-foo-bar

// Classes
el.classList.add("a", "b");
el.classList.remove("a");
el.classList.toggle("active");
el.classList.contains("active");
el.classList.replace("old", "new");

// Styles
el.style.color = "red";
el.style.cssText = "color: red; font-size: 14px";
getComputedStyle(el).color;

// Content
el.textContent = "text";  // plain text
el.innerHTML = "<b>bold</b>";  // HTML (XSS risk!)
el.innerText = "text";  // visible text

// Dimensions
el.offsetWidth;
el.offsetHeight;
el.clientWidth;
el.clientHeight;
el.getBoundingClientRect();

// Scroll
el.scrollIntoView();
el.scrollTo(0, 100);
el.scrollBy(0, -50);
```

### Event Methods

```js
// Add / Remove
el.addEventListener("click", handler);
el.removeEventListener("click", handler);

// Once
el.addEventListener("click", handler, { once: true });

// Passive (scroll performance)
el.addEventListener("scroll", handler, { passive: true });

// Capture phase
el.addEventListener("click", handler, { capture: true });

// Event object
function handler(e) {
  e.target;           // element that triggered
  e.currentTarget;    // element handler attached to
  e.type;             // "click"
  e.preventDefault(); // stop default
  e.stopPropagation(); // stop bubbling
  e.stopImmediatePropagation();
  e.timeStamp;
  e.detail;           // click count
  e.clientX, e.clientY;
  e.pageX, e.pageY;
  e.key;              // keyboard key
  e.code;             // physical key code
  e.shiftKey;
  e.ctrlKey;
  e.altKey;
  e.metaKey;
}

// Delegation pattern
document.addEventListener("click", (e) => {
  if (e.target.matches(".btn")) {
    // handle button click
  }
});

// Custom events
const event = new CustomEvent("myEvent", { detail: { key: "value" } });
el.dispatchEvent(event);
el.addEventListener("myEvent", (e) => {
  console.log(e.detail.key);
});
```

---

## 30.8 Async

### Callback vs Promise vs Async/Await

**Why this matters**: JavaScript's async patterns evolved over time. Callbacks led to "callback hell" (deeply nested code). Promises flattened the nesting with chaining. Async/await makes async code look synchronous, which is the easiest to read and debug. Always prefer async/await for new code.

| Feature | Callbacks | Promises | Async/Await |
|---------|-----------|----------|-------------|
| Readability | Nested (callback hell) | Chainable | Synchronous-like (easiest to read) |
| Error handling | Manual (error-first callbacks) | `.catch()` | `try/catch` (familiar syntax) |
| Composition | Difficult | `.all()/.race()` | Sequential/parallel with variables |
| Debugging | Hard (broken stack traces) | Better (stack traces work) | Best (step through like sync code) |
| Return value | None | Promise | Promise (must be awaited) |

### Promise Methods

| Method | Description |
|--------|-------------|
| `Promise.resolve(val)` | Create resolved promise |
| `Promise.reject(reason)` | Create rejected promise |
| `Promise.all(promises)` | All must resolve; first reject fails all |
| `Promise.allSettled(promises)` | Wait for all; returns status objects |
| `Promise.race(promises)` | First to settle (resolve or reject) |
| `Promise.any(promises)` | First to resolve; AggregateError if all reject |
| `Promise.delay(ms)` | Custom: wait ms then resolve |

```js
// Promise.all - all must succeed
const [a, b] = await Promise.all([fetchA(), fetchB()]);

// Promise.allSettled - always resolves
const results = await Promise.allSettled([fetchA(), fetchB()]);
results.forEach(r => {
  if (r.status === "fulfilled") console.log(r.value);
  else console.log(r.reason);
});

// Promise.race - first wins
const fastest = await Promise.race([fetch1(), fetch2()]);

// Promise.any - first success wins
const first = await Promise.any([fetch1(), fetch2()]);
```

### Common Async Patterns

```js
// Sequential -- each await waits for the previous one to complete
// Use when: the second operation depends on the first's result
async function sequential() {
  const a = await fetchA();
  const b = await fetchB(a); // depends on a
  return b;
}

// Parallel -- both operations run simultaneously
// Use when: operations are independent and you want maximum speed
async function parallel() {
  const [a, b] = await Promise.all([fetchA(), fetchB()]);
  return { a, b };
}

// Error handling -- always wrap async code in try/catch
// The finally block runs whether or not an error occurred
async function safe() {
  try {
    const data = await fetch("/api");
    if (!data.ok) throw new Error(`HTTP ${data.status}`);
    return data;
  } catch (err) {
    console.error(err);
    return null;
  } finally {
    // always runs -- use for cleanup (hide loading spinners, close connections)
  }
}

// Retry with exponential backoff -- handles transient network failures
// Each retry waits longer than the previous one to avoid overwhelming the server
async function retry(fn, retries = 3, delay = 1000) {
  for (let i = 0; i < retries; i++) {
    try {
      return await fn();
    } catch (err) {
      if (i === retries - 1) throw err; // Last retry failed, give up
      await new Promise(r => setTimeout(r, delay));
    }
  }
}

// Timeout -- prevents a slow request from hanging forever
// Promise.race resolves with whichever promise settles first
async function withTimeout(promise, ms) {
  const timeout = new Promise((_, reject) =>
    setTimeout(() => reject(new Error("Timeout")), ms)
  );
  return Promise.race([promise, timeout]);
}

// Debounce async -- delays execution until a pause in calls
function debounce(fn, ms) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    return new Promise(resolve => {
      timer = setTimeout(() => resolve(fn(...args)), ms);
    });
  };
}

// Async iteration -- process items one at a time (sequential)
async function processAll(items) {
  for (const item of items) {
    await processItem(item); // waits for each to finish before starting next
  }
}

// Parallel map -- process all items simultaneously
async function mapAsync(items, fn) {
  return Promise.all(items.map(fn)); // all items start immediately
}
```

---

## 30.9 ES6+ Features Quick Reference

| Feature | ES | Syntax |
|---------|-----|--------|
| `let` / `const` | ES6 | Block-scoped variables |
| Arrow functions | ES6 | `() => {}` |
| Template literals | ES6 | `` `Hello ${name}` `` |
| Destructuring | ES6 | `const { a } = obj` |
| Rest/Spread | ES6 | `...args` / `{ ...obj }` |
| Default params | ES6 | `function(a = 1)` |
| Modules | ES6 | `import` / `export` |
| Classes | ES6 | `class Foo { }` |
| `Symbol` | ES6 | `Symbol("id")` |
| `Iterator` / `for..of` | ES6 | `for (const x of iter)` |
| `Map` / `Set` | ES6 | `new Map()` / `new Set()` |
| `WeakMap` / `WeakSet` | ES6 | `new WeakMap()` |
| `Promise` | ES6 | `new Promise()` |
| `Proxy` | ES6 | `new Proxy(target, handler)` |
| `Reflect` | ES6 | `Reflect.get()` etc. |
| `Array.from()` | ES6 | `Array.from(iter)` |
| `Array.of()` | ES6 | `Array.of(1, 2, 3)` |
| `Object.assign()` | ES6 | `Object.assign(target, src)` |
| `Object.is()` | ES6 | `Object.is(a, b)` |
| `String.includes()` | ES6 | `str.includes(s)` |
| `String.startsWith()` | ES6 | `str.startsWith(s)` |
| `String.endsWith()` | ES6 | `str.endsWith(s)` |
| `String.repeat()` | ES6 | `str.repeat(n)` |
| `Number.isNaN()` | ES6 | `Number.isNaN(x)` |
| `Number.isFinite()` | ES6 | `Number.isFinite(x)` |
| `Number.parseInt()` | ES6 | `Number.parseInt(s)` |
| `Number.parseFloat()` | ES6 | `Number.parseFloat(s)` |
| `Math.trunc()` | ES6 | `Math.trunc(x)` |
| `Math.sign()` | ES6 | `Math.sign(x)` |
| `Math.cbrt()` | ES6 | `Math.cbrt(x)` |
| `Math.hypot()` | ES6 | `Math.hypot(x, y)` |
| Computed property names | ES6 | `{ [key]: val }` |
| Shorthand properties | ES6 | `{ a, b }` |
| Shorthand methods | ES6 | `{ method() {} }` |
| `for..of` loop | ES6 | `for (const x of arr)` |
| `find()` / `findIndex()` | ES6 | `arr.find(fn)` |
| `keys()` / `values()` / `entries()` | ES6 | `Object.keys(obj)` |
| Trailing commas | ES6 | `[1, 2, 3,]` |
| Binary / Octal literals | ES6 | `0b101`, `0o777` |
| `String.raw` tag | ES6 | `` String.raw`\n` `` |
| `new.target` | ES6 | `new.target === Foo` |
| `Object.setPrototypeOf()` | ES6 | `Object.setPrototypeOf()` |
| `Array.prototype.includes()` | ES6+ | `[1,2].includes(2)` |
| `Object.entries()` / `Object.fromEntries()` | ES2017 | `Object.entries(obj)` |
| `Object.values()` | ES2017 | `Object.values(obj)` |
| `async` / `await` | ES2017 | `async fn() { await x; } |
| `SharedArrayBuffer` | ES2017 | Shared memory |
| `Rest/Spread properties` | ES2018 | `{ ...obj }` |
| `Promise.finally()` | ES2018 | `promise.finally()` |
| `Async iteration` | ES2018 | `for await (const x of iter)` |
| `RegExp` named groups | ES2018 | `(?<name>...)` |
| `Array.prototype.flat()` | ES2019 | `arr.flat()` |
| `Array.prototype.flatMap()` | ES2019 | `arr.flatMap()` |
| `Object.fromEntries()` | ES2019 | `Object.fromEntries()` |
| `String.trimStart()` / `trimEnd()` | ES2019 | `str.trimStart()` |
| `Optional catch binding` | ES2019 | `try {} catch {}` |
| `Promise.allSettled()` | ES2020 | `Promise.allSettled()` |
| `BigInt` | ES2020 | `123n` |
| `globalThis` | ES2020 | `globalThis` |
| `Optional chaining` | ES2020 | `obj?.prop` |
| `Nullish coalescing` | ES2020 | `val ?? "default"` |
| `String.matchAll()` | ES2020 | `str.matchAll(regex)` |
| `Dynamic import()` | ES2020 | `import("./mod")` |
| `import.meta` | ES2020 | `import.meta.url` |
| `AggregateError` | ES2021 | `new AggregateError()` |
| `Promise.any()` | ES2021 | `Promise.any()` |
| `String.replaceAll()` | ES2021 | `str.replaceAll(s, r)` |
| `WeakRef` | ES2021 | `new WeakRef()` |
| `FinalizationRegistry` | ES2021 | Cleanup registry |
| Logical assignment | ES2021 | `x ??= 1` |
| `at()` | ES2022 | `arr.at(-1)` |
| `Object.hasOwn()` | ES2022 | `Object.hasOwn(obj, key)` |
| `Error.cause` | ES2022 | `new Error(msg, { cause })` |
| Top-level await | ES2022 | `await fetch()` at module level |
| `Array.prototype.findLast()` | ES2023 | `arr.findLast()` |
| `Array.prototype.findLastIndex()` | ES2023 | `arr.findLastIndex()` |
| `Array.prototype.toSorted()` | ES2023 | `arr.toSorted()` |
| `Array.prototype.toReversed()` | ES2023 | `arr.toReversed()` |
| `Array.prototype.toSpliced()` | ES2023 | `arr.toSpliced()` |
| `Array.prototype.with()` | ES2023 | `arr.with(i, val)` |
| `Object.groupBy()` | ES2024 | `Object.groupBy()` |
| `Map.groupBy()` | ES2024 | `Map.groupBy()` |
| `Promise.withResolvers()` | ES2024 | `Promise.withResolvers()` |
| `String.isWellFormed()` | ES2024 | `str.isWellFormed()` |
| `String.toWellFormed()` | ES2024 | `str.toWellFormed()` |
| `Atomics.waitAsync()` | ES2024 | Async wait on SharedArrayBuffer |
| `Set.prototype.union()` | ES2025 | `setA.union(setB)` |
| `Set.prototype.intersection()` | ES2025 | `setA.intersection(setB)` |
| `Set.prototype.difference()` | ES2025 | `setA.difference(setB)` |
| `Set.prototype.symmetricDifference()` | ES2025 | `setA.symmetricDifference(setB)` |
| `Set.prototype.isSubsetOf()` | ES2025 | `setA.isSubsetOf(setB)` |
| `Set.prototype.isSupersetOf()` | ES2025 | `setA.isSupersetOf(setB)` |
| `Set.prototype.isDisjointFrom()` | ES2025 | `setA.isDisjointFrom(setB)` |
| `Map.prototype.getOrInsert()` | ES2025 | `map.getOrInsert(key, val)` |
| `Map.prototype.getOrInsertComputed()` | ES2025 | `map.getOrInsertComputed(key, fn)` |

### Before / After Comparisons

```js
// var vs let/const
var x = 1;       // function-scoped, reassignable
let y = 2;       // block-scoped, reassignable
const z = 3;     // block-scoped, not reassignable

// function vs arrow
function add(a, b) { return a + b; }     // own this, hoisted
const add = (a, b) => a + b;              // lexical this, not hoisted

// concat vs spread
const merged = arr1.concat(arr2);          // old
const merged = [...arr1, ...arr2];         // new

// arguments vs rest
function fn() {
  var args = Array.prototype.slice.call(arguments);  // old
}
function fn(...args) { /* args is array */ }          // new

// apply vs spread
Math.max.apply(null, numbers);            // old
Math.max(...numbers);                     // new

// bind this
var self = this;
setTimeout(function() { self.x; }, 1);    // old
setTimeout(() => { this.x; }, 1);         // new (arrow)

// template vs concatenation
"Hello " + name + ", you are " + age;     // old
`Hello ${name}, you are ${age}`;          // new

// Object.keys vs for..in
for (var key in obj) {
  if (obj.hasOwnProperty(key)) { }        // old
}
Object.keys(obj).forEach(key => { });     // new

// Promise constructor vs async/await
fetch(url)
  .then(res => res.json())
  .then(data => { /* ... */ })
  .catch(err => { /* ... */ });           // old

const res = await fetch(url);
const data = await res.json();            // new

// includes vs indexOf
arr.indexOf(x) !== -1                     // old
arr.includes(x)                          // new

// Object spread vs Object.assign
const copy = Object.assign({}, original); // old
const copy = { ...original };             // new

// default params vs manual check
function fn(a) {
  a = a === undefined ? 1 : a;           // old
}
function fn(a = 1) { /* ... */ }          // new
```

---

## 30.10 Error Handling

### Error Types

| Error | Cause |
|-------|-------|
| `Error` | General error |
| `TypeError` | Wrong type (`null.foo`) |
| `ReferenceError` | Undefined variable |
| `SyntaxError` | Invalid syntax |
| `RangeError` | Out of range (`Number.MAX_VALUE + 1`) |
| `URIError` | Invalid URI encoding |
| `EvalError` | `eval()` error (deprecated) |
| `AggregateError` | Multiple errors (`Promise.any`) |

### try / catch / finally Patterns

```js
// Basic
try {
  riskyOperation();
} catch (err) {
  console.error(err.message);
} finally {
  cleanup();
}

// Catch binding without variable (ES2019)
try {
  riskyOperation();
} catch {
  console.error("Something went wrong");
}

// Custom errors
class ValidationError extends Error {
  constructor(message, field) {
    super(message);
    this.name = "ValidationError";
    this.field = field;
  }
}

throw new ValidationError("Invalid email", "email");

// Error cause (ES2022)
try {
  parse(input);
} catch (err) {
  throw new Error("Parse failed", { cause: err });
}

// Async error handling
async function fetchData() {
  try {
    const res = await fetch("/api");
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } catch (err) {
    console.error("Fetch failed:", err.message);
    return null;
  } finally {
    loading = false;
  }
}

// Error boundary pattern
function safe(fn) {
  try {
    return { ok: true, value: fn() };
  } catch (err) {
    return { ok: false, error: err };
  }
}
const result = safe(() => JSON.parse(str));
if (result.ok) {
  console.log(result.value);
}
```

---

## 30.11 RegExp

### Common Patterns

| Pattern | Matches |
|---------|---------|
| `.` | Any character except newline |
| `\d` | Digit: `[0-9]` |
| `\D` | Non-digit: `[^0-9]` |
| `\w` | Word char: `[a-zA-Z0-9_]` |
| `\W` | Non-word: `[^a-zA-Z0-9_]` |
| `\s` | Whitespace |
| `\S` | Non-whitespace |
| `\b` | Word boundary |
| `\B` | Non-word boundary |

### Quantifiers

| Pattern | Meaning |
|---------|---------|
| `*` | 0 or more |
| `+` | 1 or more |
| `?` | 0 or 1 |
| `{n}` | Exactly n |
| `{n,}` | n or more |
| `{n,m}` | Between n and m |
| `*?` | Lazy: 0+ (fewest) |
| `+?` | Lazy: 1+ (fewest) |
| `??` | Lazy: 0 or 1 |

### Anchors & Groups

| Pattern | Meaning |
|---------|---------|
| `^` | Start of string |
| `$` | End of string |
| `(?=...)` | Positive lookahead |
| `(?!...)` | Negative lookahead |
| `(?<=...)` | Positive lookbehind |
| `(?<!...)` | Negative lookbehind |
| `(?:...)` | Non-capturing group |
| `(?<name>...)` | Named capturing group |
| `\1` | Backreference |

### Flags Reference

| Flag | Description |
|------|-------------|
| `g` | Global: all matches |
| `i` | Case-insensitive |
| `m` | Multiline: `^`/`$` per line |
| `s` | Dotall: `.` matches `\n` |
| `u` | Unicode mode |
| `y` | Sticky: match from `lastIndex` |
| `d` | Has indices (ES2022) |
| `v` | Unicode sets (ES2024) |

### Common Regex Patterns

```js
// Email (simplified)
/^[^\s@]+@[^\s@]+\.[^\s@]+$/

// URL
/^https?:\/\/[^\s/$.?#].[^\s]*$/

// Phone (US)
/\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/

// Strong password
/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/

// IP address (simplified)
/\b\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}\b/

// Date (YYYY-MM-DD)
/\d{4}-(?:0[1-9]|1[0-2])-(?:0[1-9]|[12]\d|3[01])/

// HTML tag
/<([a-z]+)([^<]*)>(.*?)<\/\1>/i

// Word count
/\b\w+\b/g

// Extract numbers
/-?\d+(\.\d+)?/g

// Validate hex color
/^#([0-9a-f]{3}|[0-9a-f]{6})$/i

// Camel to snake
str.replace(/([A-Z])/g, "_$1").toLowerCase()

// Snake to camel
str.replace(/_([a-z])/g, (_, c) => c.toUpperCase())

// Remove HTML tags
str.replace(/<[^>]*>/g, "")

// Trim multiline
str.replace(/^\s+|\s+$/gm, "")
```

### RegExp Methods

| Method | Returns | Description |
|--------|---------|-------------|
| `regex.test(str)` | boolean | Any match? |
| `str.match(regex)` | array/null | First match or all if `g` flag |
| `str.matchAll(regex)` | iterator | All matches with groups |
| `str.search(regex)` | number | Index of first match |
| `str.replace(regex, rep)` | string | Replace (first or all with `g`) |
| `str.split(regex)` | array | Split by pattern |

---

## 30.12 Node.js

### Core Modules

| Module | Purpose |
|--------|---------|
| `fs` | File system operations |
| `path` | Path manipulation |
| `http` | HTTP server/client |
| `https` | HTTPS server/client |
| `os` | Operating system info |
| `events` | Event emitter |
| `stream` | Stream processing |
| `crypto` | Cryptography |
| `buffer` | Binary data |
| `child_process` | Spawn child processes |
| `cluster` | Multi-process scaling |
| `url` | URL parsing |
| `querystring` | Query string parsing |
| `util` | Utility functions |
| `assert` | Assertions |
| `timers` | setTimeout/setInterval |
| `readline` | Read line from stream |
| `net` | TCP/IPC sockets |
| `dns` | DNS resolution |
| `zlib` | Compression |

### Common Patterns

```js
// Read file (async)
const { readFile } = require("fs/promises");
const data = await readFile("file.txt", "utf8");

// Read file (sync)
const fs = require("fs");
const data = fs.readFileSync("file.txt", "utf8");

// Write file
const { writeFile } = require("fs/promises");
await writeFile("file.txt", content);

// Append
const { appendFile } = require("fs/promises");
await appendFile("log.txt", "line\n");

// Check file exists
const { access } = require("fs/promises");
await access("file.txt").then(() => true).catch(() => false);

// Path operations
const path = require("path");
path.join(__dirname, "file.txt");
path.resolve("file.txt");
path.extname("file.txt");
path.basename("file.txt");
path.dirname("file.txt");
path.parse("file.txt");

// HTTP server
const http = require("http");
const server = http.createServer((req, res) => {
  res.writeHead(200, { "Content-Type": "application/json" });
  res.end(JSON.stringify({ ok: true }));
});
server.listen(3000);

// HTTP request
const { get } = require("https");
const data = await new Promise((resolve, reject) => {
  get("https://api.example.com", (res) => {
    let body = "";
    res.on("data", chunk => body += chunk);
    res.on("end", () => resolve(JSON.parse(body)));
  }).on("error", reject);
});

// Environment variables
process.env.NODE_ENV
process.env.PORT || "3000"

// Process info
process.pid
process.cwd()
process.argv
process.exit(0)

// Event emitter
const { EventEmitter } = require("events");
const emitter = new EventEmitter();
emitter.on("event", (data) => { /* ... */ });
emitter.emit("event", { key: "value" });

// Child process
const { exec, spawn } = require("child_process");
exec("ls -la", (err, stdout) => { console.log(stdout); });
const child = spawn("ls", ["-la"]);
child.stdout.pipe(process.stdout);

// Streams
const { createReadStream, createWriteStream } = require("fs");
createReadStream("input.txt").pipe(createWriteStream("output.txt"));

// Crypto
const crypto = require("crypto");
const hash = crypto.createHash("sha256").update("data").digest("hex");
const uuid = crypto.randomUUID();

// Buffer
const buf = Buffer.from("hello", "utf8");
buf.toString("hex");
Buffer.alloc(1024);
Buffer.concat([buf1, buf2]);

// Process events
process.on("uncaughtException", (err) => { /* ... */ });
process.on("unhandledRejection", (reason) => { /* ... */ });

// Signal handling
process.on("SIGINT", () => {
  server.close(() => process.exit(0));
});
```

### package.json Scripts

```json
{
  "scripts": {
    "start": "node server.js",
    "dev": "node --watch server.js",
    "build": "tsc",
    "test": "node --test",
    "lint": "eslint .",
    "format": "prettier --write .",
    "typecheck": "tsc --noEmit"
  }
}
```

### Module System

```js
// CommonJS
const fs = require("fs");
module.exports = { fn };
exports.fn = fn;

// ESM
import fs from "node:fs";
import { readFile } from "node:fs/promises";
export default fn;
export { fn };
export const x = 1;

// Dynamic import
const mod = await import("./module.js");

// Conditional
if (typeof fetch !== "undefined") {
  // ESM browser
}

// __dirname / __filename (ESM workaround)
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
```

---

## Quick Lookup: Common One-Liners

These are the most frequently used utility patterns. Each includes a brief note on when to use it.

```js
// Sleep -- pause execution for N milliseconds (use in async functions)
await new Promise(r => setTimeout(r, 1000));

// Deep clone (modern) -- handles Dates, Maps, Sets, circular references
// Preferred over JSON.parse(JSON.stringify()) which loses many types
structuredClone(obj);

// Generate random ID -- two approaches for different use cases
crypto.randomUUID(); // UUID v4, cryptographically secure, hyphenated format
Math.random().toString(36).slice(2); // Short random string, not guaranteed unique

// Check if object is empty
Object.keys(obj).length === 0;

// Deep equal -- two approaches with different trade-offs
structuredClone(a) === structuredClone(b); // false (reference comparison, always wrong)
JSON.stringify(a) === JSON.stringify(b); // fast but fragile (loses functions, undefined, etc.)
// Better: use a library like lodash isEqual, or write a recursive compare

// Get URL params
new URLSearchParams(location.search).get("key");

// Debounce -- delays execution until a pause in calls
// Use for: search-as-you-type, resize handlers, input validation
const debounce = (fn, ms) => {
  let t;
  return (...args) => {
    clearTimeout(t);
    t = setTimeout(() => fn(...args), ms);
  };
};

// Throttle -- limits execution to once per interval
// Use for: scroll handlers, mousemove, button clicks to prevent spamming
const throttle = (fn, ms) => {
  let last = 0;
  return (...args) => {
    const now = Date.now();
    if (now - last >= ms) {
      last = now;
      return fn(...args);
    }
  };
};

// Clamp -- restrict a value to a range
Math.max(min, Math.min(max, value));

// Random int -- inclusive range [min, max]
Math.floor(Math.random() * (max - min + 1)) + min;

// Random from array
arr[Math.floor(Math.random() * arr.length)];

// Measure execution time -- useful for performance profiling
console.time("op");
await heavyOperation();
console.timeEnd("op");

// Flatten object -- converts nested object to dot-notation keys
// { a: { b: 1 } } becomes { "a.b": 1 }
const flatten = (obj, prefix = "") =>
  Object.keys(obj).reduce((acc, k) => {
    const pre = prefix ? prefix + "." : k;
    return typeof obj[k] === "object" && obj[k] !== null && !Array.isArray(obj[k])
      ? { ...acc, ...flatten(obj[k], pre) }
      : { ...acc, [pre]: obj[k] };
  }, {});
```

---

> **Print Tip:** Use browser print (Ctrl+P) or export to PDF. Adjust margins to "None" for best density.

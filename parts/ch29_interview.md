# Chapter 29: JavaScript Interview Questions & Answers

> 100 questions organized by topic to help you prepare for JavaScript technical interviews.

This chapter covers the most frequently asked JavaScript interview questions, organized from beginner to advanced. For each question, you will find not just the answer, but also context about why interviewers ask it and what they are looking for. Use this as a study guide, not a script -- interviewers can tell when you are reciting memorized answers versus demonstrating genuine understanding.

---

## Table of Contents

- [Fundamentals (1–20)](#fundamentals)
- [Intermediate (21–40)](#intermediate)
- [Advanced (41–60)](#advanced)
- [Coding Challenges (61–70)](#coding-challenges)
- [Framework-Specific (71–80)](#framework-specific)
- [System Design (81–90)](#system-design)
- [Behavioral (91–100)](#behavioral)

---

## Fundamentals

The fundamentals section tests your core understanding of JavaScript. Interviewers start here to establish a baseline -- if you struggle with these concepts, it signals that deeper questions will be difficult. The key to answering well is to be concise but precise, and to give examples when possible.

### 1. What is JavaScript?

**Answer:** JavaScript is a high-level, interpreted programming language that runs in browsers and on servers via Node.js. It supports multiple paradigms including imperative, functional, and object-oriented programming.

**Why interviewers ask this:** This is a warm-up question to ease you into the interview. They are looking for confidence and clarity, not a textbook definition. Mentioning that JavaScript is event-driven and single-threaded shows deeper understanding.

```js
console.log("Hello, world!");
```

**Difficulty:** Beginner

---

### 2. What is the difference between `==` and `===`?

**Answer:** `==` performs type coercion before comparing values, while `===` (strict equality) compares both value and type without coercion. Always prefer `===` to avoid unexpected results.

**Why interviewers ask this:** This tests whether you understand JavaScript's type coercion rules, which are a common source of bugs. It also reveals whether you follow modern best practices (always using `===`).

```js
0 == false   // true  -- both coerced to 0
0 === false  // false -- different types (number vs boolean)
"5" == 5     // true  -- string "5" is coerced to number 5
"5" === 5    // false -- different types (string vs number)
```

**Tip:** A good follow-up answer is to mention that `===` is preferred because it is predictable and avoids subtle bugs. You might also mention `Object.is()` for special cases like `NaN === NaN`.

**Difficulty:** Beginner

---

### 3. What are `var`, `let`, and `const`?

**Answer:** `var` is function-scoped and hoisted, `let` is block-scoped and not hoisted for initialization, and `const` is block-scoped and cannot be reassigned after declaration.

```js
var a = 1;    // function scoped
let b = 2;    // block scoped
const c = 3;  // block scoped, immutable binding
```

**Difficulty:** Beginner

---

### 4. What is hoisting?

**Answer:** Hoisting is JavaScript's behavior of moving declarations to the top of their scope during compilation. Function declarations are fully hoisted, but `let` and `const` are in the temporal dead zone until their declaration.

**Why interviewers ask this:** Hoisting reveals whether you understand JavaScript's compilation phase versus execution phase. Many bugs come from assuming code runs exactly top-to-bottom without understanding how declarations are processed first.

```js
console.log(x); // undefined (var is hoisted, initialized to undefined)
var x = 5;

// console.log(y); // ReferenceError (let is in TDZ)
// let y = 10;

// Function declarations are fully hoisted -- you can call them before they appear
sayHi(); // "Hi!" -- works because function declarations are hoisted
function sayHi() { console.log("Hi!"); }

// Function expressions are NOT fully hoisted
// sayBye(); // TypeError: sayBye is not a function
var sayBye = function() { console.log("Bye!"); };
```

**Common mistake:** Beginners often think `let` and `const` are not hoisted at all. They are hoisted, but accessing them before the declaration throws a ReferenceError due to the "temporal dead zone" (TDZ). This is a safety feature that prevents using uninitialized variables.

**Difficulty:** Beginner

---

### 5. What is the DOM?

**Answer:** The Document Object Model (DOM) is a tree-structured API that represents the HTML document. JavaScript interacts with the DOM to read and modify page content, structure, and styles dynamically.

```js
document.getElementById("app").innerHTML = "Hello!";
```

**Difficulty:** Beginner

---

### 6. What is event bubbling/capturing?

**Answer:** Event bubbling means an event on a child element propagates upward to parents. Capturing is the reverse: the event travels from the root down to the target. `addEventListener` uses capturing when its third argument is `true`.

```js
document.querySelector("div").addEventListener("click", () => {
  console.log("div clicked");
}, true); // capturing phase
```

**Difficulty:** Beginner

---

### 7. What are closures?

**Answer:** A closure is a function that retains access to variables from its outer (lexical) scope even after the outer function has returned. Closures enable data encapsulation and factory patterns.

**Why interviewers ask this:** Closures are one of the most important concepts in JavaScript. They underpin callbacks, modules, event handlers, and async patterns. If you cannot explain closures, you cannot truly understand how JavaScript works.

```js
function counter() {
  let count = 0; // This variable is "closed over" by the inner function
  return function () {
    return ++count; // Accesses `count` from the outer scope
  };
}

const inc = counter(); // counter() returns, but `count` is still alive
inc(); // 1  -- count is now 1
inc(); // 2  -- count is now 2
// The inner function "closes over" the `count` variable,
// keeping it alive even after counter() has finished executing
```

**How to explain it in an interview:** Say that a closure is created every time a function is created inside another function. The inner function "remembers" the variables from its parent scope, even after the parent function has returned. This is because JavaScript keeps references to the outer scope (called the lexical environment) alive as long as the inner function exists.

**Difficulty:** Beginner

---

### 8. What is the difference between `null` and `undefined`?

**Answer:** `undefined` means a variable has been declared but not assigned a value. `null` is an intentional assignment of "no value." `null` is type `object` in JavaScript due to a historical bug.

```js
let a;
console.log(a);      // undefined

let b = null;
console.log(b);      // null
console.log(typeof b); // "object"
```

**Difficulty:** Beginner

---

### 9. What is type coercion?

**Answer:** Type coercion is the automatic conversion of values from one type to another. JavaScript uses implicit coercion in operations like string concatenation and numeric comparisons.

```js
"5" + 3     // "53" (number coerced to string)
"5" - 3     // 2   (string coerced to number)
true + 1    // 2   (true coerced to 1)
"" == false  // true
```

**Difficulty:** Beginner

---

### 10. What is the event loop?

**Answer:** The event loop is a mechanism that continuously checks the call stack and task queue. When the call stack is empty, the event loop pushes the next task from the queue onto the stack for execution.

**Why interviewers ask this:** The event loop explains why JavaScript is single-threaded yet can handle asynchronous operations. Understanding it is essential for writing non-blocking code and debugging timing issues.

```js
setTimeout(() => console.log("async"), 0);
console.log("sync");
// Output: "sync" then "async"
// Even with 0ms delay, setTimeout goes to the task queue.
// The synchronous code on the call stack must finish first.
```

**Key concept to mention:** There are two types of tasks -- macrotasks (setTimeout, setInterval, I/O) and microtasks (Promise.then, queueMicrotask). Microtasks always run before macrotasks after the current task completes. This is why `Promise.resolve().then(...)` runs before `setTimeout(..., 0)`.

**Difficulty:** Beginner

---

### 11. What are Promises?

**Answer:** A Promise is an object representing the eventual completion or failure of an asynchronous operation. It has three states: pending, fulfilled, and rejected.

```js
const p = new Promise((resolve, reject) => {
  resolve("done");
});

p.then((val) => console.log(val)); // "done"
```

**Difficulty:** Beginner

---

### 12. What is async/await?

**Answer:** `async/await` is syntactic sugar over Promises. An `async` function always returns a Promise, and `await` pauses execution until the awaited Promise settles.

```js
async function fetchData() {
  const res = await fetch("/api/data");
  return res.json();
}
```

**Difficulty:** Beginner

---

### 13. What is the difference between `function` and arrow function?

**Answer:** Arrow functions have a concise syntax, lexically bind `this`, and cannot be used as constructors. Regular functions have their own `this` binding and can be hoisted.

```js
const add = (a, b) => a + b;

function addRegular(a, b) {
  return a + b;
}
```

**Difficulty:** Beginner

---

### 14. What is the `this` keyword?

**Answer:** `this` refers to the object that is executing the current function. In a regular function, `this` depends on how the function is called (dynamic binding). In an arrow function, `this` is inherited from the enclosing scope (lexical binding).

**Why interviewers ask this:** The `this` keyword is one of the most confusing parts of JavaScript. Understanding it shows you can handle object-oriented patterns, event handlers, and callbacks correctly.

```js
const obj = {
  name: "Alice",
  greet() {
    console.log(this.name); // "Alice" -- `this` is the calling object
  },
};

obj.greet(); // "Alice"

// Four binding rules for `this`:
// 1. Default: `this` is the global object (or undefined in strict mode)
// 2. Implicit: `this` is the object before the dot (obj.greet() -> obj)
// 3. Explicit: `this` is set by call/apply/bind
// 4. Lexical: `this` is from the enclosing scope (arrow functions)
```

**Common mistake:** Beginners often assume `this` always refers to the object where the function is defined. This is only true for arrow functions. For regular functions, `this` depends on *how the function is called*, not where it is defined.

**Difficulty:** Beginner

---

### 15. What is prototypal inheritance?

**Answer:** JavaScript objects inherit from other objects via the prototype chain. Each object has an internal link to another object called its prototype, and lookups traverse this chain until `null` is reached.

```js
const animal = { eats: true };
const rabbit = Object.create(animal);
rabbit.jumps = true;

console.log(rabbit.eats); // true (inherited)
```

**Difficulty:** Beginner

---

### 16. What are higher-order functions?

**Answer:** A higher-order function is a function that takes a function as an argument or returns a function. They are fundamental to functional programming patterns in JavaScript.

```js
const applyTwice = (fn, x) => fn(fn(x));
const double = (x) => x * 2;

applyTwice(double, 3); // 12
```

**Difficulty:** Beginner

---

### 17. What is the difference between `map`, `filter`, `reduce`?

**Answer:** `map` transforms each element and returns a new array. `filter` returns elements that pass a test. `reduce` accumulates elements into a single value.

```js
const nums = [1, 2, 3, 4];

nums.map((n) => n * 2);       // [2, 4, 6, 8]
nums.filter((n) => n > 2);    // [3, 4]
nums.reduce((acc, n) => acc + n, 0); // 10
```

**Difficulty:** Beginner

---

### 18. Give a practical example of a closure.

**Answer:** Closures are used for data privacy, partial application, and memoization. A common use case is creating private counters or configuration stores.

```js
function createWallet(balance) {
  return {
    getBalance() {
      return balance;
    },
    spend(amount) {
      if (amount <= balance) {
        balance -= amount;
        return true;
      }
      return false;
    },
  };
}

const wallet = createWallet(100);
wallet.spend(30);
wallet.getBalance(); // 70
```

**Difficulty:** Beginner

---

### 19. What is the difference between `let` and `var`?

**Answer:** `var` is function-scoped and can be redeclared. `let` is block-scoped and cannot be redeclared in the same scope. `let` also has a temporal dead zone preventing use before declaration.

```js
if (true) {
  var x = 1;
  let y = 2;
}
console.log(x); // 1
// console.log(y); // ReferenceError
```

**Difficulty:** Beginner

---

### 20. What is strict mode?

**Answer:** Strict mode is a restricted variant of JavaScript that catches common mistakes and prevents unsafe actions. It is enabled by adding `"use strict"` at the top of a script or function.

```js
"use strict";
x = 10; // ReferenceError: x is not defined
```

**Difficulty:** Beginner

---

## Intermediate

The intermediate section tests whether you can apply your knowledge to practical scenarios. Interviewers expect you to go beyond definitions and explain *how* and *why* things work, with real-world context.

### 21. Explain closures in depth with a real-world use case.

**Answer:** Closures capture variables by reference from the enclosing scope. A real-world use case is the module pattern, where private state is encapsulated inside an IIFE.

```js
// The module pattern uses closures to create private state
// that cannot be accessed directly from outside
const Counter = (function () {
  let count = 0; // Private -- only accessible via the returned methods
  return {
    increment: () => ++count,  // Closure over `count`
    getCount: () => count,     // Closure over `count`
  };
})();

Counter.increment();
Counter.getCount(); // 1
// Counter.count; // undefined -- `count` is private
```

**Why interviewers ask this:** This tests whether you can apply closures to real design patterns, not just academic examples. The module pattern was the primary way to encapsulate code before ES6 modules existed, and it is still used in libraries and legacy codebases.

**Difficulty:** Intermediate

---

### 22. What are the three ways `this` can be bound?

**Answer:** `this` can be bound by the calling context (implicit), explicitly via `call`/`apply`/`bind`, or lexically via arrow functions. The global object is the default binding in non-strict mode.

```js
function greet() {
  console.log(this.name);
}

const user = { name: "Bob" };

greet.call(user);           // "Bob"
greet.apply(user);          // "Bob"
const bound = greet.bind(user);
bound();                    // "Bob"
```

**Difficulty:** Intermediate

---

### 23. What is event delegation?

**Answer:** Event delegation attaches a single event listener to a parent element to handle events from all its children. It leverages event bubbling to reduce memory usage and simplify dynamic element handling.

```js
document.querySelector("ul").addEventListener("click", (e) => {
  if (e.target.tagName === "LI") {
    console.log("Clicked:", e.target.textContent);
  }
});
```

**Difficulty:** Intermediate

---

### 24. How does Promise chaining work?

**Answer:** `.then()` returns a new Promise, allowing you to chain asynchronous operations. Each `.then()` receives the resolved value from the previous one. Errors propagate to the nearest `.catch()`.

```js
fetch("/user")
  .then((res) => res.json())
  .then((user) => fetch(`/posts/${user.id}`))
  .then((res) => res.json())
  .then((posts) => console.log(posts))
  .catch((err) => console.error(err));
```

**Difficulty:** Intermediate

---

### 25. What is the difference between `Promise.all`, `Promise.race`, and `Promise.allSettled`?

**Answer:** `Promise.all` resolves when all promises resolve (rejects on first reject). `Promise.race` resolves/rejects with the first settled promise. `Promise.allSettled` waits for all promises regardless of outcome.

```js
const p1 = Promise.resolve(1);
const p2 = Promise.resolve(2);

Promise.all([p1, p2]);        // [1, 2]
Promise.race([p1, p2]);       // 1
Promise.allSettled([
  Promise.resolve(1),
  Promise.reject("err"),
]); // [{status: "fulfilled", value: 1}, {status: "rejected", reason: "err"}]
```

**Difficulty:** Intermediate

---

### 26. What is the module pattern?

**Answer:** The module pattern uses closures to encapsulate private state and expose a public API. It is commonly implemented with an IIFE or ES modules.

```js
const Logger = (function () {
  let logs = [];
  return {
    log(msg) {
      logs.push(msg);
    },
    getLogs() {
      return [...logs];
    },
  };
})();

Logger.log("hello");
Logger.getLogs(); // ["hello"]
```

**Difficulty:** Intermediate

---

### 27. What is the observer pattern?

**Answer:** The observer pattern defines a one-to-many dependency so that when one object changes state, all dependents are notified. It is the foundation of event-driven architectures.

```js
class EventEmitter {
  constructor() {
    this.listeners = {};
  }
  on(event, fn) {
    (this.listeners[event] = this.listeners[event] || []).push(fn);
  }
  emit(event, ...args) {
    (this.listeners[event] || []).forEach((fn) => fn(...args));
  }
}

const emitter = new EventEmitter();
emitter.on("data", (d) => console.log(d));
emitter.emit("data", "hello"); // "hello"
```

**Difficulty:** Intermediate

---

### 28. What is the difference between `call`, `apply`, and `bind`?

**Answer:** `call` invokes a function with a given `this` and individual arguments. `apply` is similar but takes an array of arguments. `bind` returns a new function with `this` permanently bound.

```js
function greet(greeting, punctuation) {
  return `${greeting}, ${this.name}${punctuation}`;
}

const user = { name: "Sara" };

greet.call(user, "Hello", "!");   // "Hello, Sara!"
greet.apply(user, ["Hi", "."]);   // "Hi, Sara."
const bound = greet.bind(user, "Hey");
bound("?");                        // "Hey, Sara?"
```

**Difficulty:** Intermediate

---

### 29. What are Iterators and Iterables?

**Answer:** An iterable is an object that implements `[Symbol.iterator]()`, returning an iterator with a `next()` method. Arrays, strings, and Maps are built-in iterables.

```js
const nums = [10, 20, 30];
const iter = nums[Symbol.iterator]();

iter.next(); // { value: 10, done: false }
iter.next(); // { value: 20, done: false }
iter.next(); // { value: 30, done: false }
iter.next(); // { value: undefined, done: true }
```

**Difficulty:** Intermediate

---

### 30. What is destructuring?

**Answer:** Destructuring extracts values from arrays or properties from objects into distinct variables. It supports default values, renaming, and nested patterns.

```js
const [a, , c] = [1, 2, 3];    // a=1, c=3
const { name: n, age = 25 } = { name: "Tom" }; // n="Tom", age=25

function greet({ name, age }) {
  console.log(`${name} is ${age}`);
}
```

**Difficulty:** Intermediate

---

### 31. What is the spread operator and rest parameter?

**Answer:** Spread (`...`) expands an iterable into individual elements. Rest (`...`) collects remaining elements into an array. Both use the same syntax but serve opposite purposes.

```js
const arr1 = [1, 2];
const arr2 = [...arr1, 3, 4]; // [1, 2, 3, 4]

function sum(...nums) {
  return nums.reduce((a, b) => a + b, 0);
}
sum(1, 2, 3); // 6
```

**Difficulty:** Intermediate

---

### 32. What is a WeakMap and when would you use it?

**Answer:** A `WeakMap` holds weak references to its keys, meaning the keys can be garbage collected if no other references exist. It is useful for storing private data or caching without preventing garbage collection.

```js
let obj = { data: 42 };
const weak = new WeakMap();
weak.set(obj, "metadata");

obj = null; // the entry is now eligible for garbage collection
```

**Difficulty:** Intermediate

---

### 33. What is the difference between `for...in` and `for...of`?

**Answer:** `for...in` iterates over an object's enumerable property keys. `for...of` iterates over an iterable's values (arrays, strings, Maps, Sets, etc.).

```js
const arr = ["a", "b", "c"];

for (const i in arr) {
  console.log(i); // "0", "1", "2"
}

for (const v of arr) {
  console.log(v); // "a", "b", "c"
}
```

**Difficulty:** Intermediate

---

### 34. What is currying?

**Answer:** Currying transforms a function that takes multiple arguments into a sequence of functions each taking a single argument. It is useful for creating specialized functions from general ones.

```js
function curry(fn) {
  return function curried(...args) {
    if (args.length >= fn.length) {
      return fn.apply(this, args);
    }
    return (...args2) => curried(...args, ...args2);
  };
}

const add = curry((a, b, c) => a + b + c);
add(1)(2)(3);  // 6
add(1, 2)(3);  // 6
```

**Difficulty:** Intermediate

---

### 35. What is memoization?

**Answer:** Memoization caches the results of expensive function calls based on their arguments, returning the cached result when the same inputs occur again. It is a form of dynamic programming that trades memory for computation time.

**Why interviewers ask this:** This tests your understanding of closures, higher-order functions, and performance optimization. It also shows you can think about trade-offs (memory vs. speed).

```js
function memoize(fn) {
  const cache = new Map(); // Store results keyed by arguments
  return function (...args) {
    const key = JSON.stringify(args); // Serialize args to create a cache key
    if (!cache.has(key)) {
      cache.set(key, fn.apply(this, args)); // Compute and cache the result
    }
    return cache.get(key); // Return cached result if available
  };
}

// Recursive factorial with memoization
// Each call reuses previous results instead of recomputing
const factorial = memoize((n) => (n <= 1 ? 1 : n * factorial(n - 1)));
factorial(5); // 120 (computes: 5*4*3*2*1)
factorial(5); // 120 (from cache -- instant)
```

**Common mistake:** Memoization is not always beneficial. It adds memory overhead and works best for pure functions with deterministic outputs. If the function has side effects or the arguments are complex objects, memoization may cause bugs or excessive memory use.

**Difficulty:** Intermediate

---

### 36. What is a generator function?

**Answer:** A generator function (`function*`) can pause and resume execution using `yield`. It returns an iterator that produces values on demand, enabling lazy evaluation.

```js
function* range(start, end) {
  for (let i = start; i <= end; i++) {
    yield i;
  }
}

const gen = range(1, 3);
gen.next(); // { value: 1, done: false }
gen.next(); // { value: 2, done: false }
gen.next(); // { value: 3, done: false }
gen.next(); // { value: undefined, done: true }
```

**Difficulty:** Intermediate

---

### 37. What is tail call optimization?

**Answer:** Tail call optimization (TCO) allows a recursive call in tail position to reuse the current stack frame, preventing stack overflow. ES6 spec mandates TCO, but only Safari fully implements it.

```js
function factorial(n, acc = 1) {
  if (n <= 1) return acc;
  return factorial(n - 1, n * acc); // tail call
}
```

**Difficulty:** Intermediate

---

### 38. What are template literals?

**Answer:** Template literals use backticks and `${expression}` syntax for string interpolation and multi-line strings. They are more readable than concatenation and support embedded expressions.

```js
const name = "World";
const msg = `Hello, ${name}!
This is line two.`;
```

**Difficulty:** Intermediate

---

### 39. What is the Optional Chaining operator (`?.`)?

**Answer:** Optional chaining short-circuits and returns `undefined` if a property is `null` or `undefined`, preventing `TypeError` when accessing deeply nested properties.

```js
const user = { address: { city: "NYC" } };

user?.address?.city;   // "NYC"
user?.phone?.number;   // undefined (no error)
```

**Difficulty:** Intermediate

---

### 40. What is the Nullish Coalescing operator (`??`)?

**Answer:** `??` returns the right-hand operand only when the left-hand operand is `null` or `undefined`. Unlike `||`, it does not treat `0`, `""`, or `false` as falsy values to skip.

```js
const value = null ?? "default"; // "default"
const value2 = 0 ?? "default";   // 0
const value3 = "" ?? "default";  // ""
```

**Difficulty:** Intermediate

---

## Advanced

### 41. How does the event loop handle microtasks and macrotasks?

**Answer:** Microtasks (Promises, `queueMicrotask`) run after the current task completes, before the next macrotask. Macrotasks (`setTimeout`, `setInterval`, I/O) run one per loop iteration. Microtasks always have priority over macrotasks.

**Why interviewers ask this:** This is a deeper version of the event loop question. It tests whether you understand the *priority system* within the event loop, which is critical for debugging async code and understanding why certain operations run before others.

```js
setTimeout(() => console.log("macro"), 0);
Promise.resolve().then(() => console.log("micro"));
// Output: "micro" then "macro"
// Promise callbacks are microtasks, setTimeout callbacks are macrotasks.
// Microtasks always drain completely before the next macrotask runs.
```

**Key insight to mention:** The event loop works like this: (1) run the current task to completion, (2) drain ALL microtasks from the microtask queue, (3) pick ONE macrotask from the macrotask queue and run it, (4) repeat. This is why microtasks can starve macrotasks if the microtask queue keeps growing.

**Difficulty:** Advanced

---

### 42. What is garbage collection in JavaScript?

**Answer:** JavaScript uses automatic garbage collection via mark-and-sweep. Objects are periodically checked; any object unreachable from the root (global, current stack) is freed from memory.

```js
function createUser() {
  const user = { name: "Alice" };
  return user;
}
let u = createUser(); // { name: "Alice" } is reachable
u = null;             // eligible for garbage collection
```

**Difficulty:** Advanced

---

### 43. What is the `Proxy` object?

**Answer:** A `Proxy` wraps an object and intercepts fundamental operations like property access, assignment, and function calls. It enables metaprogramming patterns such as validation and logging.

```js
const handler = {
  get(target, prop) {
    return prop in target ? target[prop] : "not found";
  },
};

const proxy = new Proxy({ a: 1 }, handler);
proxy.a;    // 1
proxy.b;    // "not found"
```

**Difficulty:** Advanced

---

### 44. What is the `Reflect` API?

**Answer:** `Reflect` provides methods that correspond to Proxy handler traps. It offers a clean way to perform default object operations like `get`, `set`, `has`, and `deleteProperty`.

```js
const obj = { x: 1 };
Reflect.set(obj, "y", 2);
Reflect.get(obj, "y");  // 2
Reflect.has(obj, "x");  // true
```

**Difficulty:** Advanced

---

### 45. Explain the concept of event loop phases in Node.js.

**Answer:** Node.js has a libuv event loop with phases: timers (setTimeout/setInterval), pending callbacks, idle/prepare, poll (I/O), check (setImmediate), and close callbacks. Each phase processes its own queue.

```js
setImmediate(() => console.log("immediate"));
setTimeout(() => console.log("timeout"), 0);
// Order may vary depending on the phase the code enters
```

**Difficulty:** Advanced

---

### 46. What is the `WeakRef` proposal?

**Answer:** `WeakRef` creates a weak reference to an object, allowing the garbage collector to collect it while still permitting explicit access via `deref()`. It is useful for caches and object pools.

```js
let obj = { heavy: true };
const ref = new WeakRef(obj);

console.log(obj);           // { heavy: true }
console.log(ref.deref());   // { heavy: true }

obj = null;
// ref.deref() may return undefined eventually
```

**Difficulty:** Advanced

---

### 47. What is `FinalizationRegistry`?

**Answer:** `FinalizationRegistry` registers a callback that fires when an object is garbage collected. It is used for cleanup logic like releasing external resources or removing associated cache entries.

```js
const registry = new FinalizationRegistry((heldValue) => {
  console.log(`Cleaned up: ${heldValue}`);
});

let obj = { data: 42 };
registry.register(obj, "my-obj");
obj = null; // callback fires when collected
```

**Difficulty:** Advanced

---

### 48. What is a `Symbol` and why is it useful?

**Answer:** `Symbol` creates a unique, immutable identifier. It is used to define well-known behaviors (via `Symbol.iterator`, `Symbol.toPrimitive`), create private-like object keys, and avoid property name collisions.

```js
const id = Symbol("id");
const user = { [id]: 123, name: "Alice" };

console.log(user[id]); // 123
console.log(Object.keys(user)); // ["name"] (symbol hidden)
```

**Difficulty:** Advanced

---

### 49. What is `for await...of`?

**Answer:** `for await...of` iterates over async iterables, awaiting each value before continuing. It works with async generators and any object implementing `Symbol.asyncIterator`.

```js
async function* generate() {
  yield 1;
  yield 2;
  yield 3;
}

async function main() {
  for await (const val of generate()) {
    console.log(val); // 1, 2, 3
  }
}
```

**Difficulty:** Advanced

---

### 50. What is the difference between `Object.freeze` and `Object.seal`?

**Answer:** `Object.seal` prevents adding or removing properties but allows modifying existing values. `Object.freeze` prevents all modifications, including value changes.

```js
const sealed = Object.seal({ a: 1 });
sealed.a = 2;     // works
sealed.b = 3;     // fails silently (or throws in strict mode)

const frozen = Object.freeze({ a: 1 });
frozen.a = 2;     // fails silently (or throws in strict mode)
```

**Difficulty:** Advanced

---

### 51. How does `structuredClone` differ from `JSON.parse(JSON.stringify())`?

**Answer:** `structuredClone` handles circular references, `Date`, `Map`, `Set`, `RegExp`, and typed arrays. `JSON.parse(JSON.stringify())` loses functions, undefined, circular refs, and many built-in types.

```js
const original = { date: new Date(), data: new Map([["key", "val"]]) };
const clone = structuredClone(original);
clone.date instanceof Date; // true
clone.data instanceof Map;  // true
```

**Difficulty:** Advanced

---

### 52. What is a `SharedArrayBuffer`?

**Answer:** `SharedArrayBuffer` allows multiple Web Workers to share the same block of memory. `Atomics` provides low-level operations for synchronization and atomic access to shared data.

```js
// In main thread
const buffer = new SharedArrayBuffer(1024);
const view = new Int32Array(buffer);
view[0] = 42;
// Pass buffer to a worker
```

**Difficulty:** Advanced

---

### 53. What is a Web Worker?

**Answer:** Web Workers run JavaScript in a background thread, keeping the main thread responsive. They communicate via `postMessage` and share no memory (unless using `SharedArrayBuffer`).

```js
// worker.js
self.onmessage = (e) => {
  self.postMessage(e.data * 2);
};

// main.js
const worker = new Worker("worker.js");
worker.onmessage = (e) => console.log(e.data);
worker.postMessage(5); // receives 10
```

**Difficulty:** Advanced

---

### 54. What is `Service Worker` caching strategy?

**Answer:** Service Workers act as network proxies and can intercept fetch events. Common strategies include cache-first, network-first, and stale-while-revalidate, each trading freshness for speed.

```js
self.addEventListener("fetch", (event) => {
  event.respondWith(
    caches.match(event.request).then((cached) => cached || fetch(event.request))
  );
});
```

**Difficulty:** Advanced

---

### 55. What is tree shaking?

**Answer:** Tree shaking is a build optimization that removes unused exports from bundled code. It relies on ES module static analysis (`import`/`export`) and dead code elimination. The name comes from the idea of "shaking" a tree to remove dead leaves (unused code).

**Why interviewers ask this:** This tests your understanding of ES modules, bundlers, and performance optimization. It also reveals whether you know the practical difference between CommonJS and ES modules.

```js
// math.js
export const add = (a, b) => a + b;
export const sub = (a, b) => a - b;

// main.js — only add is imported
import { add } from "./math";
// `sub` is never used, so the bundler removes it from the final bundle.
// This only works with ES modules (import/export), NOT CommonJS (require).
```

**Important detail:** Tree shaking works because ES modules are statically analyzable -- the import/export structure can be determined at build time without running the code. CommonJS `require()` is dynamic (you can put it inside an if statement), so bundlers cannot safely remove unused CommonJS exports.

**Difficulty:** Advanced

---

### 56. What are Typed Arrays?

**Answer:** Typed Arrays (`Int8Array`, `Float32Array`, etc.) provide a raw binary data view over `ArrayBuffer`. They are used for WebGL, WebAssembly, and high-performance numeric computation.

```js
const buffer = new ArrayBuffer(8);
const view = new Float64Array(buffer);
view[0] = 3.14;
console.log(view[0]); // 3.14
```

**Difficulty:** Advanced

---

### 57. What is `import.meta`?

**Answer:** `import.meta` is a module-level object containing metadata about the current module. Its `url` property provides the module's URL, useful for resolving relative paths at runtime.

```js
console.log(import.meta.url); // file:///path/to/module.js
```

**Difficulty:** Advanced

---

### 58. What is the Temporal Proposal?

**Answer:** The Temporal API is a modern replacement for `Date`, providing immutable, timezone-aware date/time types with precise nanosecond resolution and no mutable methods.

```js
const now = Temporal.Now.zonedDateTimeISO();
const date = now.toPlainDate();
date.add({ days: 7 });
```

**Difficulty:** Advanced

---

### 59. How do you prevent prototype pollution?

**Answer:** Prototype pollution occurs when user input modifies `Object.prototype`. Prevent it by freezing prototypes, validating input, using `Map` instead of plain objects for untrusted keys, and using `Object.create(null)`.

```js
const safeObj = Object.create(null);
// no prototype chain to pollute
```

**Difficulty:** Advanced

---

### 60. What is the `Array` species pattern?

**Answer:** `Symbol.species` lets a subclass override the constructor used by methods like `map` and `slice`. By default, derived array-like classes use their own constructor for returned arrays.

```js
class MyArray extends Array {
  static get [Symbol.species]() {
    return Array;
  }
}
const a = new MyArray(1, 2, 3);
const b = a.map((x) => x * 2);
b instanceof MyArray; // false (uses Array)
```

**Difficulty:** Advanced

---

## Coding Challenges

### 61. Flatten a nested array

```js
// Write a function to flatten an arbitrarily nested array
function flatten(arr) {
  return arr.reduce((acc, val) => {
    return acc.concat(Array.isArray(val) ? flatten(val) : val);
  }, []);
}

flatten([1, [2, [3, [4]], 5]]); // [1, 2, 3, 4, 5]
```

**Difficulty:** Intermediate

---

### 62. Deep clone an object

```js
function deepClone(obj) {
  if (obj === null || typeof obj !== "object") return obj;
  if (obj instanceof Date) return new Date(obj);
  if (obj instanceof Array) return obj.map((item) => deepClone(item));

  const clone = {};
  for (const key in obj) {
    if (obj.hasOwnProperty(key)) {
      clone[key] = deepClone(obj[key]);
    }
  }
  return clone;
}

const original = { a: 1, b: { c: 2 } };
const cloned = deepClone(original);
cloned.b.c = 99;
console.log(original.b.c); // 2
```

**Difficulty:** Intermediate

---

### 63. Implement debounce

```js
function debounce(fn, delay) {
  let timer;
  return function (...args) {
    clearTimeout(timer);
    timer = setTimeout(() => fn.apply(this, args), delay);
  };
}

const search = debounce((query) => console.log("Searching:", query), 300);
```

**Difficulty:** Intermediate

---

### 64. Implement throttle

```js
function throttle(fn, limit) {
  let inThrottle = false;
  return function (...args) {
    if (!inThrottle) {
      fn.apply(this, args);
      inThrottle = true;
      setTimeout(() => (inThrottle = false), limit);
    }
  };
}

const scroll = throttle(() => console.log("scrolled"), 1000);
```

**Difficulty:** Intermediate

---

### 65. Implement `Promise.all` from scratch

```js
function promiseAll(promises) {
  return new Promise((resolve, reject) => {
    const results = [];
    let completed = 0;

    if (promises.length === 0) return resolve([]);

    promises.forEach((p, i) => {
      Promise.resolve(p).then(
        (val) => {
          results[i] = val;
          completed++;
          if (completed === promises.length) resolve(results);
        },
        (err) => reject(err)
      );
    });
  });
}

promiseAll([Promise.resolve(1), Promise.resolve(2)]).then(console.log); // [1, 2]
```

**Difficulty:** Advanced

---

### 66. Implement a simple `EventEmitter`

```js
class EventEmitter {
  constructor() {
    this.events = {};
  }

  on(event, callback) {
    if (!this.events[event]) this.events[event] = [];
    this.events[event].push(callback);
    return this;
  }

  off(event, callback) {
    this.events[event] = (this.events[event] || []).filter(
      (cb) => cb !== callback
    );
    return this;
  }

  emit(event, ...args) {
    (this.events[event] || []).forEach((cb) => cb(...args));
    return this;
  }
}

const ee = new EventEmitter();
ee.on("data", (msg) => console.log(msg));
ee.emit("data", "hello");
```

**Difficulty:** Intermediate

---

### 67. Implement `Array.prototype.reduce` from scratch

```js
function reduce(arr, reducer, initial) {
  let accumulator = initial !== undefined ? initial : arr[0];
  const startIndex = initial !== undefined ? 0 : 1;

  for (let i = startIndex; i < arr.length; i++) {
    accumulator = reducer(accumulator, arr[i], i, arr);
  }
  return accumulator;
}

reduce([1, 2, 3, 4], (acc, n) => acc + n, 0); // 10
```

**Difficulty:** Intermediate

---

### 68. Implement a `LRU Cache`

```js
class LRUCache {
  constructor(capacity) {
    this.capacity = capacity;
    this.cache = new Map();
  }

  get(key) {
    if (!this.cache.has(key)) return -1;
    const val = this.cache.get(key);
    this.cache.delete(key);
    this.cache.set(key, val);
    return val;
  }

  put(key, value) {
    if (this.cache.has(key)) this.cache.delete(key);
    this.cache.set(key, value);
    if (this.cache.size > this.capacity) {
      this.cache.delete(this.cache.keys().next().value);
    }
  }
}

const lru = new LRUCache(2);
lru.put(1, "a");
lru.put(2, "b");
lru.get(1);    // "a"
lru.put(3, "c"); // evicts key 2
lru.get(2);    // -1
```

**Difficulty:** Advanced

---

### 69. Implement `async/await` using generators

```js
function asyncToGenerator(fn) {
  return function (...args) {
    const gen = fn.apply(this, args);

    return new Promise((resolve, reject) => {
      function step(key, arg) {
        let result;
        try {
          result = gen[key](arg);
        } catch (error) {
          return reject(error);
        }
        const { value, done } = result;
        if (done) return resolve(value);
        Promise.resolve(value).then(
          (val) => step("next", val),
          (err) => step("throw", err)
        );
      }

      step("next");
    });
  };
}

// Usage
const fetchData = asyncToGenerator(function* () {
  const res = yield fetch("/api/data");
  return yield res.json();
});
```

**Difficulty:** Advanced

---

### 70. Implement a task scheduler with concurrency limit

```js
class TaskScheduler {
  constructor(concurrency) {
    this.concurrency = concurrency;
    this.running = 0;
    this.queue = [];
  }

  async add(task) {
    if (this.running >= this.concurrency) {
      await new Promise((resolve) => this.queue.push(resolve));
    }
    this.running++;
    try {
      return await task();
    } finally {
      this.running--;
      if (this.queue.length > 0) {
        this.queue.shift()();
      }
    }
  }
}

const scheduler = new TaskScheduler(2);
scheduler.add(() => fetch("/a"));
scheduler.add(() => fetch("/b"));
scheduler.add(() => fetch("/c"));
```

**Difficulty:** Advanced

---

## Framework-Specific

### 71. What is the virtual DOM in React?

**Answer:** The virtual DOM is an in-memory representation of the real DOM. React uses it to diff the previous and current states, then applies only the minimal changes to the real DOM, improving performance.

```jsx
// JSX compiles to virtual DOM elements
const element = <h1>Hello</h1>;
```

**Difficulty:** Intermediate

---

### 72. What are React hooks and why were they introduced?

**Answer:** Hooks let function components use state and lifecycle features without classes. They were introduced to simplify component logic, share stateful logic between components, and avoid wrapper hell.

```jsx
import { useState, useEffect } from "react";

function Counter() {
  const [count, setCount] = useState(0);
  useEffect(() => document.title = `Count: ${count}`, [count]);
  return <button onClick={() => setCount(count + 1)}>{count}</button>;
}
```

**Difficulty:** Intermediate

---

### 73. What is React.memo and when should you use it?

**Answer:** `React.memo` memoizes a component to skip re-renders when props haven't changed. Use it for expensive rendering components where props are frequently the same reference.

```jsx
const Expensive = React.memo(({ data }) => {
  return <div>{data.map((item) => <span key={item.id}>{item.name}</span>)}</div>;
});
```

**Difficulty:** Intermediate

---

### 74. What is the difference between `useCallback` and `useMemo`?

**Answer:** `useCallback` memoizes a function, preventing unnecessary re-creation on each render. `useMemo` memoizes a computed value, recalculating only when dependencies change.

```jsx
const memoizedFn = useCallback(() => doSomething(a, b), [a, b]);
const memoizedValue = useMemo(() => expensiveComputation(a, b), [a, b]);
```

**Difficulty:** Intermediate

---

### 75. What is prop drilling and how do you avoid it?

**Answer:** Prop drilling is passing props through multiple intermediate components that don't use them. Avoid it with React Context, state management libraries (Redux, Zustand), or composition patterns.

```jsx
// Using Context to avoid prop drilling
const ThemeContext = createContext("light");

function App() {
  return (
    <ThemeContext.Provider value="dark">
      <Child />
    </ThemeContext.Provider>
  );
}
```

**Difficulty:** Intermediate

---

### 76. What are Vue.js reactivity proxies?

**Answer:** Vue 3 uses `Proxy` to track property access and mutations on reactive objects. When you access a reactive property, Vue tracks it as a dependency; when you mutate it, all dependent effects re-run.

```js
import { reactive, effect } from "vue";

const state = reactive({ count: 0 });
effect(() => console.log(state.count)); // runs when count changes
state.count++; // triggers effect
```

**Difficulty:** Intermediate

---

### 77. What is the Composition API in Vue 3?

**Answer:** The Composition API groups logic by feature rather than by option type. It uses `setup()`, `ref()`, `computed()`, and `watch()` to organize reusable, testable code.

```js
import { ref, computed } from "vue";

export function useCounter() {
  const count = ref(0);
  const doubled = computed(() => count.value * 2);
  const increment = () => count.value++;
  return { count, doubled, increment };
}
```

**Difficulty:** Intermediate

---

### 78. What is React Suspense?

**Answer:** Suspense lets components "wait" for something before rendering, displaying a fallback in the meantime. It works with lazy-loaded components and data fetching via frameworks like Next.js or React Query.

```jsx
import { Suspense, lazy } from "react";

const LazyComponent = lazy(() => import("./Heavy"));

function App() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <LazyComponent />
    </Suspense>
  );
}
```

**Difficulty:** Intermediate

---

### 79. What is Next.js Server-Side Rendering (SSR)?

**Answer:** SSR renders React components on the server before sending HTML to the client. It improves SEO and initial load performance. Next.js automates SSR via `getServerSideProps` or App Router server components.

```jsx
// pages/posts.js (Pages Router)
export async function getServerSideProps() {
  const res = await fetch("https://api.example.com/posts");
  const posts = await res.json();
  return { props: { posts } };
}
```

**Difficulty:** Intermediate

---

### 80. What is Vue's `Teleport` component?

**Answer:** `Teleport` renders its children at a different DOM node, typically used for modals, tooltips, and notifications that need to escape a parent's `overflow: hidden` or stacking context.

```html
<template>
  <button @click="show = true">Open</button>
  <Teleport to="body">
    <div v-if="show" class="modal">Modal content</div>
  </Teleport>
</template>
```

**Difficulty:** Intermediate

---

## System Design

### 81. How would you design a scalable front-end application architecture?

**Answer:** Use a modular architecture with clear separation of concerns: feature-based folder structure, shared UI components, centralized state management, and API abstraction layers. Implement code splitting, lazy loading, and a proper error boundary strategy.

```
src/
  features/
    auth/
    dashboard/
  shared/
    components/
    hooks/
    utils/
  core/
    api/
    store/
    router/
```

**Difficulty:** Advanced

---

### 82. How do you handle authentication in a single-page application?

**Answer:** Store JWT tokens in HttpOnly cookies for security. Implement refresh token rotation. Use middleware or route guards to protect authenticated routes. Handle token expiration gracefully with silent refresh.

```js
// Token refresh pattern
async function fetchWithAuth(url, options) {
  let res = await fetch(url, { ...options, credentials: "include" });
  if (res.status === 401) {
    await fetch("/api/refresh", { method: "POST", credentials: "include" });
    res = await fetch(url, { ...options, credentials: "include" });
  }
  return res;
}
```

**Difficulty:** Advanced

---

### 83. How would you optimize a slow web application?

**Answer:** Profile with Chrome DevTools, implement code splitting, lazy-load images and routes, enable caching (Service Workers), compress assets, use a CDN, reduce JavaScript bundle size, and optimize critical rendering path.

```
1. Bundle analysis → remove unused code
2. Image optimization → WebP, lazy loading
3. Caching → Cache-Control headers, Service Worker
4. CDN → serve static assets from edge
5. Compression → Brotli/Gzip
```

**Difficulty:** Advanced

---

### 84. How would you implement real-time features?

**Answer:** Use WebSockets for bidirectional communication, Server-Sent Events (SSE) for server-to-client updates, or polling as a fallback. Libraries like Socket.io handle reconnection and fallbacks automatically.

```js
// WebSocket example
const ws = new WebSocket("wss://api.example.com/ws");
ws.onmessage = (event) => {
  const data = JSON.parse(event.data);
  updateUI(data);
};
ws.send(JSON.stringify({ type: "subscribe", channel: "updates" }));
```

**Difficulty:** Advanced

---

### 85. How do you design a micro-frontend architecture?

**Answer:** Split the application into independently deployable frontend modules. Use Module Federation (Webpack 5), iframe-based isolation, or Web Components. Each team owns their micro-frontend end-to-end.

```js
// Webpack Module Federation
new ModuleFederationPlugin({
  name: "app",
  remotes: {
    dashboard: "dashboard@https://dashboard.example.com/remoteEntry.js",
  },
});
```

**Difficulty:** Advanced

---

### 86. How would you design a form library?

**Answer:** Support field-level validation, form-level validation, async validation, dirty/pristine tracking, and field state (touched, errors). Use a schema (Zod, Yup) for declarative validation rules.

```js
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
});

function LoginForm() {
  const { register, handleSubmit } = useForm({
    resolver: zodResolver(schema),
  });
}
```

**Difficulty:** Advanced

---

### 87. How do you manage state in a large React application?

**Answer:** Use local state for UI-only state, Context for infrequently changing global state, and a dedicated store (Redux Toolkit, Zustand, Jotai) for complex business logic. Keep state close to where it's used and normalize nested data.

```js
// Zustand example
import { create } from "zustand";

const useStore = create((set) => ({
  users: [],
  addUser: (user) => set((state) => ({ users: [...state.users, user] })),
}));
```

**Difficulty:** Advanced

---

### 88. How would you implement internationalization (i18n)?

**Answer:** Extract translatable strings into resource files (JSON). Use a library like `react-intl` or `vue-i18n` to manage locale changes. Handle plurals, date/number formatting, and RTL layouts.

```js
// react-intl
<FormattedMessage
  id="greeting"
  defaultMessage="Hello, {name}!"
  values={{ name: user.name }}
/>
```

**Difficulty:** Advanced

---

### 89. How do you approach testing a JavaScript application?

**Answer:** Use unit tests (Jest/Vitest) for logic, integration tests (Testing Library) for component behavior, and E2E tests (Playwright/Cypress) for user flows. Aim for a testing pyramid with many unit tests, fewer integration tests, and minimal E2E tests.

```js
// Testing Library example
test("submits the form", async () => {
  render(<LoginForm />);
  await userEvent.type(screen.getByLabelText(/email/i), "test@example.com");
  await userEvent.click(screen.getByRole("button", { name: /submit/i }));
  expect(screen.getByText(/success/i)).toBeInTheDocument();
});
```

**Difficulty:** Advanced

---

### 90. How would you design a notification system?

**Answer:** Create a notification queue with configurable timeouts, stacking behavior, and position. Use a context provider for global access. Support different notification types (success, error, info) and action buttons.

```jsx
function Notifications({ notifications, remove }) {
  return (
    <div className="notification-container">
      {notifications.map((n) => (
        <div key={n.id} className={`notification ${n.type}`}>
          {n.message}
          <button onClick={() => remove(n.id)}>×</button>
        </div>
      ))}
    </div>
  );
}
```

**Difficulty:** Advanced

---

## Behavioral

Behavioral questions assess how you work with others, handle challenges, and approach problem-solving. Use the STAR method (Situation, Task, Action, Result) to structure your answers. Be specific about what *you* did, not what the team did.

### 91. Tell me about a time you solved a difficult bug.

**Answer:** Focus on the debugging process: how you reproduced the issue, the tools you used (DevTools, logging, breakpoints), what you learned, and the fix you implemented. Emphasize persistence and systematic thinking.

**Tip:** A strong answer follows this structure: (1) describe the bug and its impact, (2) explain how you isolated the root cause step by step, (3) describe the fix and why it worked, (4) mention what you learned or how you prevented similar bugs in the future.

**Difficulty:** Behavioral

---

### 92. How do you prioritize tasks when working on multiple projects?

**Answer:** Discuss using task management tools (Jira, GitHub Projects), breaking work into smaller chunks, communicating deadlines with stakeholders, and using time-boxing or Pomodoro techniques to maintain focus.

**Difficulty:** Behavioral

---

### 93. Describe a project you're most proud of.

**Answer:** Choose a project where you made a measurable impact. Discuss the technical challenges you overcame, the architecture decisions you made, and the outcomes (performance improvements, user growth, reduced bugs).

**Difficulty:** Behavioral

---

### 94. How do you handle disagreements with teammates about technical decisions?

**Answer:** Listen to all perspectives, evaluate trade-offs objectively, reference documentation or benchmarks, propose a time-boxed experiment, and document the decision for future reference. Prioritize the team's goals over personal preferences.

**Difficulty:** Behavioral

---

### 95. How do you stay current with JavaScript developments?

**Answer:** Read official documentation, follow TC39 proposals, subscribe to newsletters (JavaScript Weekly), attend meetups or conferences, contribute to open source, and build side projects to experiment with new features.

**Difficulty:** Behavioral

---

### 96. Tell me about a time you improved code performance.

**Answer:** Describe how you identified the bottleneck (profiling, monitoring), the optimization strategy (algorithmic changes, caching, lazy loading), and the measurable result (reduced load time, lower memory usage).

**Difficulty:** Behavioral

---

### 97. How do you approach code reviews?

**Answer:** Review for correctness, readability, performance, and security. Leave constructive, specific comments. Check edge cases and error handling. Approve when standards are met and suggest improvements without being prescriptive.

**Difficulty:** Behavioral

---

### 98. Describe your experience with agile methodologies.

**Answer:** Discuss sprint planning, daily standups, retrospectives, and continuous integration. Explain how you estimate work, handle scope changes, and collaborate with product and design teams.

**Difficulty:** Behavioral

---

### 99. How do you handle working with legacy code?

**Answer:** Understand the existing behavior before making changes, write tests first to establish a safety net, refactor incrementally, document your findings, and use techniques like the Strangler Fig pattern to gradually replace legacy modules.

**Tip:** Mention that you read the existing code and tests before making changes. Explain that you write characterization tests (tests that capture current behavior) before refactoring. This shows you are methodical and risk-aware.

**Difficulty:** Behavioral

---

### 100. Where do you see yourself growing as a developer?

**Answer:** Discuss specific technical skills you want to deepen (e.g., system design, performance engineering), leadership goals (mentoring, tech leads), and how you plan to contribute to the broader developer community.

**Difficulty:** Behavioral

---

## Quick Reference

| Category | Questions | Difficulty Range |
|---|---|---|
| Fundamentals | 1–20 | Beginner |
| Intermediate | 21–40 | Intermediate |
| Advanced | 41–60 | Advanced |
| Coding Challenges | 61–70 | Intermediate–Advanced |
| Framework-Specific | 71–80 | Intermediate |
| System Design | 81–90 | Advanced |
| Behavioral | 91–100 | Behavioral |

---

*Next chapter: [Chapter 30 — Building Your Portfolio](ch30_portfolio.md)*

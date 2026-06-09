# Chapter: JavaScript Diagrams & Visual Explanations

> Understanding JavaScript internals through visual representations.

---

## Table of Contents

1. [The Event Loop](#1-the-event-loop)
2. [Prototype Chain](#2-prototype-chain)
3. [Scope Chain](#3-scope-chain)
4. [DOM Tree](#4-dom-tree)
5. [Async Flow](#5-async-flow)
6. [Execution Context](#6-execution-context)
7. [JavaScript Engine Pipeline](#7-javascript-engine-pipeline)
8. [Closure Diagram](#8-closure-diagram)

---

## 1. The Event Loop

The Event Loop is the heart of JavaScript's concurrency model. Since JavaScript is single-threaded, it relies on the event loop to handle asynchronous operations without blocking.

```
+-----------------------+
|   Call Stack           |
|   (synchronous code)   |
+-----------+-----------+
            |
            v
+-----------------------+
|   Web APIs / Node.js   |
|   (setTimeout, fetch)  |
+-----------+-----------+
            |
            v
+-----------------------+
|   Microtask Queue      |
|   (Promises, queueMT)  |
+-----------+-----------+
            |
            v
+-----------------------+
|   Macrotask Queue      |
|   (setTimeout, I/O)    |
+-----------+-----------+
            |
            v
+-----------------------+
|   Event Loop           |
|   (checks & dispatches)|
+-----------------------+
```

### Component Breakdown

#### Call Stack
The Call Stack is where synchronous JavaScript code executes. It follows a Last-In-First-Out (LIFO) structure. When a function is called, it is pushed onto the stack. When it returns, it is popped off.

```javascript
function first() {
  console.log("first");
}
function second() {
  first();
  console.log("second");
}
second();
// Call Stack:
// 1. second() pushed
// 2. first() pushed
// 3. first() popped
// 4. second() popped
```

#### Web APIs / Node.js Layer
When asynchronous operations are encountered (like `setTimeout`, `fetch`, or DOM events), they are handed off to the browser's Web APIs (or Node.js APIs). These APIs run outside the Call Stack and execute in parallel.

```javascript
setTimeout(() => {
  console.log("Timer done");
}, 1000);
// setTimeout is sent to Web APIs
// The callback waits in the Macrotask Queue
```

#### Microtask Queue
The Microtask Queue has the highest priority among task queues. It contains:
- Promise `.then()` / `.catch()` / `.finally()` callbacks
- `queueMicrotask()` calls
- `MutationObserver` callbacks

Microtasks are processed **completely** before moving to macrotasks.

```javascript
Promise.resolve().then(() => console.log("micro"));
setTimeout(() => console.log("macro"), 0);
// Output: "micro" then "macro"
```

#### Macrotask Queue
The Macrotask Queue holds callbacks from:
- `setTimeout` / `setInterval`
- I/O operations
- `requestAnimationFrame`
- UI rendering events

Only one macrotask is processed per event loop iteration, and the browser may render between iterations.

#### Event Loop (Dispatcher)
The Event Loop continuously checks:
1. Is the Call Stack empty?
2. Are there microtasks? Process ALL of them.
3. Are there macrotasks? Process ONE, then check microtasks again.
4. Render if needed (browser only).

### Execution Order Example

```javascript
console.log("1 - Start");

setTimeout(() => {
  console.log("2 - setTimeout");
}, 0);

Promise.resolve().then(() => {
  console.log("3 - Promise");
});

queueMicrotask(() => {
  console.log("4 - Microtask");
});

console.log("5 - End");

// Output:
// 1 - Start
// 5 - End
// 3 - Promise
// 4 - Microtask
// 2 - setTimeout
```

**Why it matters:** Understanding the Event Loop prevents common bugs related to async timing, race conditions, and UI blocking.

---

## 2. Prototype Chain

JavaScript uses prototypal inheritance. Every object has an internal link to another object called its prototype. This chain continues until `null` is reached.

```
+-----------+     +----------------+     +--------+
|   object   | -->| Object.prototype| -->|  null  |
+-----------+     +----------------+     +--------+

+-----------+     +----------------+     +----------------+     +--------+
|   array    | -->| Array.prototype | -->| Object.prototype| -->|  null  |
+-----------+     +----------------+     +----------------+     +--------+

+-----------+     +----------------+     +----------------+     +--------+
|  function  | -->|Function.prototype|->| Object.prototype| -->|  null  |
+-----------+     +----------------+     +----------------+     +--------+
```

### Detailed Chain View

```
myObject { name: "Alice" }
    |
    v
MyClass.prototype { greet: function() {} }
    |
    v
Object.prototype { toString: function() {}, hasOwnProperty: function() {} }
    |
    v
   null  (end of chain)
```

### Property Lookup Mechanism

When you access a property on an object, JavaScript performs this search:

```
Step 1: Check the object itself
  - Does obj have the property? -> YES: use it
  - NO: proceed to Step 2

Step 2: Check obj.__proto__ (prototype)
  - Does prototype have the property? -> YES: use it
  - NO: proceed to Step 3

Step 3: Check prototype's prototype
  - Continue up the chain...

Step 4: Reach null
  - Property not found -> return undefined
```

### Example: Property Resolution

```javascript
const animal = { eats: true };
const rabbit = { jumps: true };

rabbit.__proto__ = animal;

console.log(rabbit.jumps);   // true  (found on rabbit)
console.log(rabbit.eats);    // true  (found on animal via prototype)
console.log(rabbit.runs);    // undefined (not in chain)
```

### Constructor Function Prototype Chain

```javascript
function Person(name) {
  this.name = name;
}

Person.prototype.greet = function() {
  return `Hello, I'm ${this.name}`;
};

const alice = new Person("Alice");

// Chain:
// alice
//   -> Person.prototype { greet: function }
//     -> Object.prototype { toString, valueOf, ... }
//       -> null
```

### Class Syntax (ES6+) Prototype Chain

```javascript
class Animal {
  constructor(name) {
    this.name = name;
  }
  speak() {
    return `${this.name} makes a noise`;
  }
}

class Dog extends Animal {
  speak() {
    return `${this.name} barks`;
  }
}

const rex = new Dog("Rex");

// Chain:
// rex
//   -> Dog.prototype { speak: function }
//     -> Animal.prototype { constructor, speak }
//       -> Object.prototype
//         -> null
```

### hasOwnProperty vs in Operator

```
+-------------------+------------------------------------------+
|    Method          |    Behavior                               |
+-------------------+------------------------------------------+
| hasOwnProperty()  | Only checks OWN properties                |
| in operator       | Checks own + inherited (prototype chain) |
+-------------------+------------------------------------------+
```

```javascript
console.log(alice.hasOwnProperty("name"));  // true  (own)
console.log(alice.hasOwnProperty("greet")); // false (inherited)
console.log("greet" in alice);              // true  (in + prototype)
```

**Why it matters:** Prototypal inheritance is fundamental to JavaScript. Understanding the chain helps debug property lookup issues, avoid prototype pollution, and design proper inheritance hierarchies.

---

## 3. Scope Chain

Scope determines where variables are accessible. JavaScript uses lexical scoping, meaning scope is determined by the physical location of code in the source file.

```
Global Scope
  └── Function Scope
        └── Block Scope
              └── Nested Scope
```

### Detailed Scope Diagram

```
+----------------------------------------------------------+
| Global Scope                                              |
|   - var globalVar = "I'm global"                          |
|   - function outerFunction() {                            |
|       |                                                   |
|       +-- Function Scope (outerFunction)                  |
|       |   - var outerVar = "I'm outer"                    |
|       |   - function innerFunction() {                    |
|       |       |                                           |
|       |       +-- Function Scope (innerFunction)          |
|       |       |   - var innerVar = "I'm inner"            |
|       |       |   - {                                     |
|       |       |       |                                   |
|       |       |       +-- Block Scope                     |
|       |       |       |   - let blockVar = "I'm block"   |
|       |       |       |   - (can access inner, outer,     |
|       |       |       |      global)                      |
|       |       |     }                                     |
|       |     }                                             |
|     }                                                     |
+----------------------------------------------------------+
```

### Variable Lookup Direction

```
Innermost Scope
      |
      v
  Check current scope for variable
      |
      v (not found)
  Check parent scope
      |
      v (not found)
  Check grandparent scope
      |
      v (not found)
  Check global scope
      |
      v (not found)
  ReferenceError: variable is not defined
```

### Example: Scope Chain in Action

```javascript
var x = 10;                    // Global scope

function outer() {
  var y = 20;                  // outer's scope

  function inner() {
    var z = 30;                // inner's scope

    console.log(x + y + z);   // 60 (found in global, outer, inner)
  }

  inner();
  console.log(x + y);          // 30 (z is not accessible here)
}

outer();
```

### Block Scope vs Function Scope

```javascript
// var is function-scoped
function example() {
  if (true) {
    var functionScoped = "I leak out of blocks";
  }
  console.log(functionScoped); // "I leak out of blocks"
}

// let/const are block-scoped
function example2() {
  if (true) {
    let blockScoped = "I stay in my block";
    const alsoBlock = "Me too";
  }
  // console.log(blockScoped);  // ReferenceError
  // console.log(alsoBlock);    // ReferenceError
}
```

### Lexical Scope Diagram

```javascript
const global = "global";

function outer() {
  const outerVar = "outer";

  function middle() {
    const middleVar = "middle";

    function inner() {
      const innerVar = "inner";

      // inner can access: innerVar, middleVar, outerVar, global
      // middle can access: middleVar, outerVar, global
      // outer can access: outerVar, global
      // global can access: global
    }

    inner();
  }

  middle();
}

outer();
```

### Scope Chain Visualization

```
inner() scope
  |-- innerVar
  |-- looks up to -->

middle() scope
  |-- middleVar
  |-- looks up to -->

outer() scope
  |-- outerVar
  |-- looks up to -->

global scope
  |-- global
  |-- end of chain
```

**Why it matters:** Lexical scoping determines variable accessibility and prevents naming conflicts. Understanding scope chains is essential for closures, debugging, and writing clean code.

---

## 4. DOM Tree

The Document Object Model (DOM) is a tree-structured representation of an HTML document. Each HTML element becomes a node in this tree.

```
document
  └── html
        ├── head
        │     ├── meta
        │     ├── title
        │     └── link/script
        └── body
              ├── header
              ├── main
              │     ├── article
              │     └── aside
              └── footer
```

### Detailed DOM Tree

```
                        document
                           |
                          html
                +----------+----------+
                |                     |
              head                  body
        +------+------+     +------+------+
        |      |      |     |      |      |
      meta  title  link    header main   footer
                        +------+------+
                        |             |
                     article        aside
```

### Node Types

```
+----------------+------------------------------------------+
| Node Type       | Description                              |
+----------------+------------------------------------------+
| Element Node    | HTML tags (div, p, span, etc.)           |
| Text Node       | Text content between tags                |
| Attribute Node  | Attributes (class, id, href, etc.)       |
| Document Node   | The root document object                 |
| Comment Node    | HTML comments                            |
+----------------+------------------------------------------+
```

### DOM Traversal Methods

```
Parent Traversal:
  element.parentNode
  element.parentElement
  element.closest(selector)    // walks UP the tree

Child Traversal:
  element.childNodes           // NodeList (includes text nodes)
  element.children             // HTMLCollection (elements only)
  element.firstChild
  element.lastChild
  element.firstElementChild
  element.lastElementChild

Sibling Traversal:
  element.nextSibling
  element.previousSibling
  element.nextElementSibling
  element.previousElementSibling
```

### Example: Building and Traversing

```html
<div id="app">
  <header>
    <h1>Title</h1>
    <nav>
      <a href="#">Link</a>
    </nav>
  </header>
  <main>
    <article>
      <p>Content</p>
    </article>
  </main>
</div>
```

```javascript
const app = document.getElementById("app");

// Traversal
app.children;                    // [header, main]
app.firstElementChild;           // <header>
app.lastElementChild;            // <main>

const header = app.querySelector("header");
header.nextElementSibling;       // <main>
header.parentElement;            // <div id="app">

// Building
const newSection = document.createElement("section");
newSection.textContent = "New content";
app.appendChild(newSection);
```

### DOM Manipulation Flow

```
1. SELECT element(s)
   - getElementById()
   - querySelector() / querySelectorAll()
   - getElementsByClassName()
   -getElementsByTagName()
       |
       v
2. CREATE / MODIFY
   - element.innerHTML
   - element.textContent
   - element.setAttribute()
   - element.classList.add()
   - element.style.property
       |
       v
3. INSERT / REMOVE
   - appendChild()
   - prepend()
   - insertBefore()
   - removeChild()
   - replaceChild()
   - element.remove()
       |
       v
4. LISTEN for events
   - addEventListener()
   - removeEventListener()
```

### DOM Performance Tips

```
BAD (causes reflow/repaint):
  for (let i = 0; i < 1000; i++) {
    document.getElementById("list").innerHTML += `<li>${i}</li>`;
  }

GOOD (batch updates):
  const fragment = document.createDocumentFragment();
  for (let i = 0; i < 1000; i++) {
    const li = document.createElement("li");
    li.textContent = i;
    fragment.appendChild(li);
  }
  document.getElementById("list").appendChild(fragment);
```

**Why it matters:** The DOM is the bridge between JavaScript and the browser. Understanding its tree structure is essential for efficient manipulation, event handling, and building interactive web applications.

---

## 5. Async Flow

JavaScript handles asynchronous operations through different patterns. This diagram shows the evolution and differences.

### Synchronous vs Asynchronous Flow

```
SYNCHRONOUS (blocking):
  Line 1  -----------------> done
  Line 2  -----------------> done
  Line 3  -----------------> done
  (Each line waits for the previous one)

ASYNCHRONOUS (non-blocking):
  Line 1  -----------------> done
  Line 2  -----> (registers callback, moves on)
  Line 3  -----------------> done
  Line 4  -----------------> done
  (callback for line 2 runs later)
```

### Callback-Based Async

```
                    +-----------+
  startFetch() ---> |  fetch    |
                    +-----+-----+
                          |
                    +-----v-----+
  callback() <---- |  callback  |
                    |   queue    |
                    +-----------+

  Flow:
  1. Call startFetch()
  2. Start fetch operation (non-blocking)
  3. Continue executing next lines
  4. When fetch completes, callback is queued
  5. Callback executes when call stack is empty
```

```javascript
function fetchData(callback) {
  setTimeout(() => {
    const data = { name: "Alice" };
    callback(data);
  }, 1000);
}

fetchData((data) => {
  console.log(data); // { name: "Alice" }
});

console.log("This runs first");
// Output: "This runs first" then "{ name: 'Alice' }"
```

### Promise-Based Async

```
  +-------------------+
  | Promise created   |
  +--------+----------+
           |
     +-----v-----+
     |  Pending   |
     +-----+------+
           |
     +-----v------+     +-----------+
     |  Resolved   | --> | .then()   |
     +-------------+     +-----------+
           |
     +-----v------+     +-----------+
     |  Rejected   | --> | .catch()  |
     +-------------+     +-----------+
           |
     +-----v------+     +-----------+
     |  Finally    | --> | .finally()|
     +-------------+     +-----------+

  Promise States:
  pending -> fulfilled (resolved)
  pending -> rejected
```

```javascript
function fetchData() {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const success = true;
      if (success) {
        resolve({ name: "Alice" });
      } else {
        reject(new Error("Failed"));
      }
    }, 1000);
  });
}

fetchData()
  .then((data) => console.log(data))
  .catch((err) => console.error(err))
  .finally(() => console.log("Done"));
```

### Async/Await Flow

```
  async function getData() {
    |
    v
  const data = await fetchData();  // Pauses here
    |                               // (non-blocking pause)
    v
  console.log(data);               // Resumes here
    |
    v
  return data;                     // Returns resolved value
  }

  async/await is syntactic sugar over Promises.
  Under the hood, it compiles to Promise chains.
```

```javascript
async function getData() {
  try {
    const data = await fetchData();
    console.log(data);
    return data;
  } catch (err) {
    console.error(err);
  } finally {
    console.log("Done");
  }
}

getData();
console.log("This runs while waiting");
```

### Comparison Table

```
+-------------------+-------------------+-------------------+-------------------+
| Pattern           | Readability       | Error Handling    | Composability     |
+-------------------+-------------------+-------------------+-------------------+
| Callbacks         | Poor (nesting)    | Manual (err)      | Difficult         |
| Promises          | Good (.then)      | .catch()          | Promise.all/race  |
| Async/Await       | Best (linear)     | try/catch         | Sequential/parallel|
+-------------------+-------------------+-------------------+-------------------+
```

### Async Execution Timeline

```
Time 0ms:   console.log("Start")
            fetchData() called
            console.log("Fetching...")

Time 1000ms: Promise resolves
             .then() callback queued

Time ~1000ms: Callback executes
              console.log(data)
              console.log("End")

Timeline:
  0ms:    |--- Start --- Fetching... ---|
  1000ms: |--- data logged --- End ---|
```

**Why it matters:** Modern JavaScript is heavily async. Choosing the right pattern affects code readability, error handling, and maintainability.

---

## 6. Execution Context

An Execution Context is the environment in which JavaScript code is evaluated. It contains all the information needed to manage the code's execution.

```
Creation Phase:
  - this binding
  - Variable environment
  - Lexical environment

Execution Phase:
  - Code execution
  - Variable assignment
```

### Detailed Execution Context Diagram

```
+==========================================================+
|                 Execution Context                        |
+==========================================================|
|                                                          |
|  +----------------------------------------------------+  |
|  | This Binding                                        |  |
|  | - Global context: window (browser) / global (Node)  |  |
|  | - Function context: object that called the function |  |
|  | - Class context: the class instance                 |  |
|  +----------------------------------------------------+  |
|                                                          |
|  +----------------------------------------------------+  |
|  | Variable Environment (var declarations)             |  |
|  | - Stores var declarations                           |  |
|  | - Initialized as undefined during creation phase    |  |
|  | - Function declarations are hoisted (full)          |  |
|  +----------------------------------------------------+  |
|                                                          |
|  +----------------------------------------------------+  |
|  | Lexical Environment (let/const + scope chain)       |  |
|  | - Stores let/const declarations                     |  |
|  | - NOT initialized (temporal dead zone)               |  |
|  | - Reference to outer environment (scope chain)      |  |
|  +----------------------------------------------------+  |
|                                                          |
+==========================================================+
```

### Execution Context Lifecycle

```
1. CREATION Phase (before code runs)
   ┌──────────────────────────────────────────┐
   │ - Create the execution context object    │
   │ - Bind 'this' value                      │
   │ - Create Variable Environment            │
   │   (var declarations = undefined)         │
   │ - Create Lexical Environment             │
   │   (let/const = uninitialized)            │
   │ - Store function declarations            │
   │   (full function body stored)            │
   └──────────────────────────────────────────┘
                    |
                    v
2. EXECUTION Phase (code runs line by line)
   ┌──────────────────────────────────────────┐
   │ - Execute code line by line              │
   │ - Assign values to variables             │
   │ - Evaluate expressions                   │
   │ - Execute function calls                  │
   │   (create new execution contexts)         │
   └──────────────────────────────────────────┘
                    |
                    v
3. CLEANUP Phase
   ┌──────────────────────────────────────────┐
   │ - Pop execution context from stack       │
   │ - Return value passed to caller          │
   │ - Variables go out of scope              │
   └──────────────────────────────────────────┘
```

### Hoisting Behavior

```javascript
// var hoisting (creation phase: undefined)
console.log(a); // undefined
var a = 5;

// let/const hoisting (creation phase: TDZ)
// console.log(b); // ReferenceError (TDZ)
let b = 10;

// Function hoisting (creation phase: full function)
greet(); // "Hello!" - works!
function greet() {
  console.log("Hello!");
}

// Function expression hoisting
sayHi(); // TypeError: sayHi is not a function
var sayHi = function() {
  console.log("Hi!");
};
```

### Function Execution Context

```javascript
function multiply(a, b) {
  const result = a * b;
  return result;
}

const product = multiply(3, 4);

// Execution Context for multiply(3, 4):
// +------------------------------------------+
// | This: window/global (called normally)    |
// | Variables: { result: undefined }         |
// | Arguments: { a: 3, b: 4 }               |
// | Lexical Env: references global scope     |
// +------------------------------------------+
//
// After execution:
// result = 12
// return 12 to caller
```

### Call Stack with Execution Contexts

```javascript
function first() {
  console.log("first");
  second();
  console.log("first end");
}

function second() {
  console.log("second");
}

first();

// Call Stack:
// 1. [Global Context]          <-- pushed first
// 2. [first() Context]         <-- pushed when first() called
// 3. [second() Context]        <-- pushed when second() called
// 4. [second() Context]        <-- popped when second() returns
// 5. [first() Context]         <-- continues
// 6. [first() Context]         <-- popped when first() returns
// 7. [Global Context]          <-- back to global
```

**Why it matters:** Understanding execution contexts explains hoisting, `this` binding, scope, and how JavaScript manages code execution at runtime.

---

## 7. JavaScript Engine Pipeline

Modern JavaScript engines (V8, SpiderMonkey, JavaScriptCore) optimize code through a multi-stage pipeline.

```
Source Code -> Parser -> AST -> Interpreter -> Bytecode -> JIT Compiler -> Machine Code
```

### Detailed Pipeline Diagram

```
+-------------+
| Source Code  |  (JavaScript text)
+------+------+
       |
       v
+------+------+
|   Lexer     |  (Tokenization)
+------+------+
       |
       v
+------+------+
|   Parser    |  (Syntax analysis)
+------+------+
       |
       v
+------+------+
|    AST      |  (Abstract Syntax Tree)
+------+------+
       |
       v
+------+------+
| Interpreter |  (Bytecode generation)
+------+------+
       |
       v
+------+------+
|  Bytecode   |  (Platform-independent instructions)
+------+------+
       |
       v
+------+------+
| Profiler    |  (Hot spot detection)
+------+------+
       |
       v
+------+------+
| JIT Compiler|  (Optimization)
+------+------+
       |
       v
+------+------+
|Machine Code |  (Optimized native code)
+------+------+
       |
       v
+------+------+
|   Execute   |  (Run on CPU)
+------+------+
```

### Stage Breakdown

#### 1. Lexer (Tokenization)
Breaks source code into tokens.

```javascript
// Source: const x = 10 + 20;
// Tokens:
// [const] [x] [=] [10] [+] [20] [;]
// keyword identifier operator number operator number punctuator
```

#### 2. Parser (AST Generation)
Converts tokens into an Abstract Syntax Tree.

```
const x = 10 + 20;

AST:
        VariableDeclaration
        /        |        \
   const    Identifier    BinaryExpression
              |           /       |       \
              x        Number   +      Number
                              10            20
```

#### 3. Interpreter (Bytecode Generation)
Converts AST to bytecode - an intermediate representation.

```
// Pseudocode bytecode for: const x = 10 + 20;
LdaConstant [10]
Star r0
LdaConstant [20]
Add r0
Star r1
StoreVariable [x]
```

#### 4. Profiler (Hot Spot Detection)
Monitors which code runs frequently and how it's called.

```
Function calls:     1000x  <-- Hot (optimize!)
Conditional branches:
  - if (a > 0):      950x  <-- Mostly true (optimize for true)
  - else:              50x  <-- Rarely executed
```

#### 5. JIT Compiler (Optimization)
Converts hot bytecode to optimized machine code.

```
Before Optimization:
  function add(a, b) {
    return a + b;  // Checks types every time
  }

After Optimization (type-specialized):
  function add(a, b) {
    // Assume integers
    return a + b;  // Direct integer addition
  }

Optimization Techniques:
  - Inline caching
  - Type specialization
  - Dead code elimination
  - Loop unrolling
  - Constant folding
```

#### 6. Deoptimization
When assumptions are violated, code is deoptimized.

```javascript
function add(a, b) {
  return a + b;
}

add(1, 2);       // Optimized: integers
add("a", "b");   // Deoptimized: now strings!
// Engine falls back to interpreter or re-optimizes
```

### V8 Engine Specifics

```
V8 Architecture:
+--------------------------------------------------+
|                                                    |
|  JavaScript Source                                |
|       |                                           |
|       v                                           |
|  +--------+    +--------+                         |
|  | Parser  |--->|  AST   |                         |
|  +--------+    +--------+                         |
|       |                                           |
|       v                                           |
|  +------------+                                   |
|  | Ignition   |  (Interpreter)                    |
|  | (Bytecode) |                                   |
|  +-----+------+                                   |
|        |                                          |
|        v                                          |
|  +------------+                                   |
|  | TurboFan   |  (JIT Compiler)                   |
|  | (Machine)  |                                   |
|  +-----+------+                                   |
|        |                                          |
|        v                                          |
|     Execute                                      |
+--------------------------------------------------+
```

**Why it matters:** Understanding the engine pipeline helps write performant code, avoid deoptimizations, and understand why certain patterns are faster than others.

---

## 8. Closure Diagram

A closure is a function that retains access to its lexical scope even when the function is executed outside that scope.

```
Global Scope
  └── outerFunction (scope A)
        └── innerFunction (scope B)
              └── accesses variables from scope A and B
```

### Detailed Closure Diagram

```
+----------------------------------------------------------+
| Global Scope                                              |
|   - globalVar = "global"                                  |
|   - outerFunction() {                                     |
|       |                                                   |
|       +-- Scope A                                         |
|       |   - outerVar = "outer"                            |
|       |   - innerFunction() {                             |
|       |       |                                           |
|       |       +-- Scope B                                 |
|       |       |   - innerVar = "inner"                    |
|       |       |                                           |
|       |       |   CLOSURE:                                |
|       |       |   innerFunction "closes over" Scope A     |
|       |       |   and has access to:                      |
|       |       |   - innerVar (Scope B)                    |
|       |       |   - outerVar (Scope A) via closure        |
|       |       |   - globalVar (Global) via scope chain    |
|       |       |                                           |
|       |       |   return innerFunction;                   |
|       |     }                                             |
|       |                                                   |
|       |   return innerFunction;                           |
|     }                                                     |
+----------------------------------------------------------+
```

### Closure Creation Timeline

```
1. outerFunction() is called
   ┌────────────────────────────────────┐
   │ Scope A is created                 │
   │ - outerVar = "outer"               │
   │ - innerFunction is defined         │
   │ - innerFunction closes over Scope A│
   └────────────────────────────────────┘
                    |
                    v
2. outerFunction() returns innerFunction
   ┌────────────────────────────────────┐
   │ Scope A is NOT destroyed           │
   │ (innerFunction still references it)│
   │ - innerFunction = [closure]        │
   └────────────────────────────────────┘
                    |
                    v
3. innerFunction() is called elsewhere
   ┌────────────────────────────────────┐
   │ Scope A is STILL accessible        │
   │ - innerFunction can read/write     │
   │   outerVar via closure             │
   └────────────────────────────────────┘
```

### Practical Closure Examples

```javascript
// Counter (private state via closure)
function createCounter() {
  let count = 0;  // Private variable

  return {
    increment() { return ++count; },
    decrement() { return --count; },
    getCount() { return count; }
  };
}

const counter = createCounter();
counter.increment(); // 1
counter.increment(); // 2
counter.getCount();  // 2
// count is NOT directly accessible (encapsulated)
```

### Closure Memory Diagram

```
createCounter() scope:
+-------------------+
| count: 0          |  <-- Persisted in memory
+-------------------+
|                   |
|   closure         |
|   +-----------+   |
|   | increment |   |--- references count
|   | decrement |   |--- references count
|   | getCount  |   |--- references count
|   +-----------+   |
+-------------------+

Even after createCounter() returns:
- The scope object is retained
- count is still accessible via closure
- No memory leak (garbage collected when no references remain)
```

### Closure Pitfalls

```javascript
// Problem: Loop closure with var
for (var i = 0; i < 3; i++) {
  setTimeout(() => console.log(i), 100);
}
// Output: 3, 3, 3 (all share same 'i')

// Solution 1: let (block scope)
for (let i = 0; i < 3; i++) {
  setTimeout(() => console.log(i), 100);
}
// Output: 0, 1, 2

// Solution 2: IIFE closure
for (var i = 0; i < 3; i++) {
  (function(j) {
    setTimeout(() => console.log(j), 100);
  })(i);
}
// Output: 0, 1, 2
```

### Closure Use Cases

```
+-------------------+------------------------------------------+
| Use Case           | Description                              |
+-------------------+------------------------------------------+
| Data Privacy       | Encapsulate variables (module pattern)   |
| Function Factories | Create functions with preset parameters  |
| Event Handlers     | Maintain state across event invocations  |
| Memoization        | Cache results using closure state        |
| Iterators          | Maintain position state                   |
+-------------------+------------------------------------------+
```

### Module Pattern (Closure)

```javascript
const module = (function() {
  // Private scope
  let privateVar = 0;

  function privateMethod() {
    return privateVar;
  }

  // Public API (returned object)
  return {
    publicMethod() {
      privateVar++;
      return privateMethod();
    }
  };
})();

module.publicMethod(); // 1
module.publicMethod(); // 2
// privateVar is not directly accessible
```

**Why it matters:** Closures are one of JavaScript's most powerful features. They enable data privacy, function factories, and are the foundation of many design patterns.

---

## Summary

These diagrams cover the core concepts of JavaScript:

| Diagram | Key Concept |
|---------|-------------|
| Event Loop | How async operations are processed |
| Prototype Chain | Object inheritance mechanism |
| Scope Chain | Variable accessibility rules |
| DOM Tree | Document structure representation |
| Async Flow | Different async patterns compared |
| Execution Context | How code is evaluated |
| Engine Pipeline | How JS code becomes machine code |
| Closure | Scope persistence mechanism |

Understanding these concepts is essential for writing efficient, maintainable, and bug-free JavaScript code.

---

*Next: [Event Handling](ch_events.md) | Previous: [Functions](ch_functions.md)*

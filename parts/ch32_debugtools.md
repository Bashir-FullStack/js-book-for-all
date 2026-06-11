# Chapter 32: Developer Tools & Debugging Mastery

Debugging is the art and science of finding and fixing defects in software. Modern browsers ship with incredibly powerful developer tools that most developers barely scratch the surface of. This chapter dives deep into every corner of the debugging toolkit, transforming you from someone who sprinkles `console.log` randomly into a surgical precision debugger.

**Why this matters:** The difference between a junior and senior developer often comes down to debugging speed. A developer who masters breakpoints, profiling, and memory analysis can fix in minutes what might take hours of guesswork. Every minute spent debugging is a minute not spent building features.

---

## 32.1 Console Methods Deep Dive

The `console` object is far more than a logging utility. It is a full-featured debugging interface that most developers use at about 10% of its capability.

**Key insight:** The console is not just for printing values. It supports formatting, grouping, timing, profiling, and even interactive inspection. Understanding these capabilities lets you instrument your code without adding external debugging tools.

### 32.1.1 The Basics: log, info, warn, error

These four methods look similar but carry different semantic meaning and visual styling in most browser consoles. Using the right method matters because:
- `console.warn` and `console.error` are flagged in the console's filtering system, making it easy to isolate warnings and errors from general logs
- `console.error` automatically includes a stack trace, showing you exactly where the error occurred
- Browser DevTools can filter by log level, so using the right level helps you find relevant output faster

```javascript
console.log("Standard message");
console.info("Informational message");
console.warn("Warning message");
console.error("Error message");

// Output levels in the console:
// log    → default styling
// info   → blue "i" icon
// warn   → yellow triangle icon
// error  → red "x" icon with stack trace
```

A powerful but lesser-known feature is **substitution strings**. The console supports printf-style formatting:

```javascript
const user = { name: "Alice", age: 30, role: "admin" };

console.log("User: %s, Age: %d", user.name, user.age);
// Output: User: Alice, Age: 30

console.log("User object: %o", user);
// Output: User object: { name: "Alice", age: 30, role: "admin" }

console.log("User element: %c%s%c", "color: green;", user.name, "");
// Output: "Alice" rendered in green
```

**Substitution tokens:**

Substitution strings let you format console output without string concatenation. This is faster because the console can lazily format the values and provides better inspection (clicking an object in the console expands it, whereas concatenated strings are just flat text).

| Token | Description |
|-------|-------------|
| `%s`  | String |
| `%d`  | Integer |
| `%f`  | Float |
| `%o`  | Object |
| `%c`  | CSS styling |
| `%O`  | Object with full expansion |
| `%i`  | Integer (alias for %d) |
| `%e`  | Error object |

**Common gotcha:** Using `%o` vs `%O` matters. `%o` shows a basic summary, while `%O` shows the full expandable object tree. For debugging complex objects, always use `%O`.

### 32.1.2 console.table

Display tabular data as a formatted table. This is invaluable when working with arrays of objects. Unlike `console.log`, which shows `[Array]` or `[Object]`, `console.table` renders a visual grid you can scan quickly. It also sorts by column when you click the header in the console.

```javascript
const users = [
  { id: 1, name: "Alice", email: "alice@example.com", role: "admin" },
  { id: 2, name: "Bob", email: "bob@example.com", role: "user" },
  { id: 3, name: "Charlie", email: "charlie@example.com", role: "moderator" },
];

console.table(users);
```

Output in the console:

```
┌─────────┬────┬───────────┬─────────────────────┬────────────┐
│ (index) │ id │   name    │        email        │    role    │
├─────────┼────┼───────────┼─────────────────────┼────────────┤
│    0    │  1 │  'Alice'  │ 'alice@example.com' │  'admin'   │
│    1    │  2 │   'Bob'   │  'bob@example.com'  │   'user'   │
│    2    │  3 │ 'Charlie' │ 'charlie@example.com'│ 'moderator'│
└─────────┴────┴───────────┴─────────────────────┴────────────┘
```

You can also select specific columns:

```javascript
console.table(users, ["name", "role"]);
```

This outputs only the `name` and `role` columns, reducing noise.

**console.table with nested objects:**

```javascript
const orders = [
  { id: 101, customer: "Alice", total: 59.99, items: ["Book", "Pen"] },
  { id: 102, customer: "Bob", total: 124.50, items: ["Shirt", "Pants", "Hat"] },
];

console.table(orders);
// Note: nested arrays/objects show as type summary, not full content
// To see full content, inspect individual rows
```

### 32.1.3 console.group / groupEnd

Group related log messages together for collapsible, hierarchical output.

```javascript
console.group("User Registration");
console.log("Validating email...");
console.log("Checking username availability...");
console.group("Database Operations");
console.log("INSERT INTO users VALUES (...)");
console.log("Generating confirmation token...");
console.groupEnd();
console.log("Sending welcome email...");
console.groupEnd();

// The output forms a tree:
// ▸ User Registration
//     Validating email...
//     Checking username availability...
//   ▸ Database Operations
//       INSERT INTO users VALUES (...)
//       Generating confirmation token...
//     Sending welcome email...
```

**Using console.groupCollapsed** for auto-collapsed groups:

```javascript
console.groupCollapsed("Large Dataset Processing");
for (let i = 0; i < 1000; i++) {
  console.log(`Processing item ${i}`);
}
console.groupEnd();
// Group starts collapsed, click to expand
```

### 32.1.4 console.time / timeEnd

Measure execution time of code blocks with high precision.

```javascript
console.time("Array processing");

const arr = new Array(1_000_000).fill(0).map(() => Math.random());
const sorted = arr.sort((a, b) => a - b);

console.timeEnd("Array processing");
// Output: Array processing: 847.234ms
```

You can run multiple concurrent timers:

```javascript
console.time("filter");
const filtered = arr.filter((n) => n > 0.5);
console.timeEnd("filter");

console.time("map");
const mapped = arr.map((n) => n * 2);
console.timeEnd("map");
```

**console.timeLog** lets you log intermediate values without stopping the timer:

```javascript
console.time("buildApp");

console.timeLog("buildApp", "Initializing modules...");
initModules();

console.timeLog("buildApp", "Compiling source...");
compileSource();

console.timeLog("buildApp", "Bundling assets...");
bundleAssets();

console.timeEnd("buildApp");
// buildApp: 120.5ms Initializing modules...
// buildApp: 890.2ms Compiling source...
// buildApp: 1245.7ms Bundling assets...
// buildApp: 1890.3ms
```

### 32.1.5 console.trace

Print a stack trace to the current point of execution without throwing an error.

```javascript
function a() {
  b();
}

function b() {
  c();
}

function c() {
  console.trace("Called from:");
}

a();
```

Output:

```
console.trace Called from:
    c          ch32_debugtools.html:15
    b          ch32_debugtools.html:11
    a          ch32_debugtools.html:7
    (anonymous) ch32_debugtools.html:18
```

### 32.1.6 console.assert

Log a message only when the condition is falsy. Does NOT throw an error.

```javascript
const user = null;

console.assert(user, "User object is required");
// Output: ✖ Assertion failed: User object is required

const count = 0;
console.assert(count > 0, "Count must be positive, got: %d", count);
// Output: ✖ Assertion failed: Count must be positive, got: 0
```

This is perfect for defensive programming checks:

```javascript
function processOrder(order) {
  console.assert(order && order.id, "Order must have an id");
  console.assert(order.items.length > 0, "Order must have at least one item");
  console.assert(order.total > 0, "Order total must be positive");

  // Process the order...
}
```

### 32.1.7 console.dir

Display a JavaScript object in an interactive tree format. Unlike `console.log`, it does not call `toString()` on the object.

```javascript
const element = document.querySelector("div.container");

console.log(element);      // Outputs DOM node representation
console.dir(element);      // Explores the full JavaScript object tree
console.dirxml(element);   // Outputs HTML/XML representation
```

`console.dir` is especially useful for inspecting objects that `console.log` flattens:

```javascript
const complexObj = {
  nested: { deeply: { value: 42, fn: () => "hello" } },
  arr: [1, 2, 3, { a: 1 }],
};

console.log(complexObj);  // May show [Object] depending on depth
console.dir(complexObj);  // Shows full expandable tree
```

### 32.1.8 console.profile / profileEnd

Start and stop the JavaScript CPU profiler programmatically.

```javascript
console.profile("Heavy Computation");

// ... expensive code ...
function heavyComputation() {
  let result = 0;
  for (let i = 0; i < 10_000_000; i++) {
    result += Math.sqrt(i) * Math.sin(i);
  }
  return result;
}
heavyComputation();

console.profileEnd("Heavy Computation");
```

This creates a profiler entry visible in the Performance tab, showing function-level CPU time breakdown.

### 32.1.9 console.count / countReset

Count how many times a line of code has been executed.

```javascript
function processItems(items) {
  console.count("processItems called");
  items.forEach((item) => {
    console.count("item processed");
    // ...
  });
}

processItems(["a", "b"]);
// processItems called: 1
// item processed: 1
// item processed: 2

processItems(["c"]);
// processItems called: 2
// item processed: 1  ← resets per call to countReset or new label
// Wait, actually count is global, so it would be:
// item processed: 3
```

**Using countReset:**

```javascript
console.count("loop iteration");
console.count("loop iteration");
console.count("loop iteration");
// loop iteration: 1
// loop iteration: 2
// loop iteration: 3

console.countReset("loop iteration");
console.count("loop iteration");
// loop iteration: 1
```

### 32.1.10 console.clear

Clear the console entirely. Also fires a "clear" event if other tools are listening.

```javascript
console.clear();
console.log("Console has been cleared");
```

### 32.1.11 Styled Console Output with %c

Apply CSS styles to console output using the `%c` substitution token.

```javascript
console.log(
  "%cSTOP",
  "color: white; background: red; font-size: 24px; padding: 4px 8px; font-weight: bold;"
);

console.log(
  "%cImportant:%c Server is running in %cproduction mode",
  "color: red; font-weight: bold;",
  "color: inherit;",
  "color: orange; font-weight: bold;"
);

console.log(
  "%cGradient text%c is possible too",
  "background: linear-gradient(90deg, red, blue); color: white; padding: 2px 4px;",
  ""
);
```

**Practical styled logging for debugging:**

```javascript
function debugLog(category, message) {
  const styles = {
    API: "background: #2196F3; color: white; padding: 2px 6px; border-radius: 3px;",
    AUTH: "background: #4CAF50; color: white; padding: 2px 6px; border-radius: 3px;",
    ERROR: "background: #f44336; color: white; padding: 2px 6px; border-radius: 3px;",
    WARN: "background: #FF9800; color: white; padding: 2px 6px; border-radius: 3px;",
  };

  console.log(`%c${category}%c ${message}`, styles[category] || "", "");
}

debugLog("API", "GET /api/users 200 OK");
debugLog("AUTH", "Token refreshed");
debugLog("ERROR", "Connection timeout");
```

---

## 32.2 Chrome DevTools

Chrome DevTools is the most comprehensive debugging environment available in any browser. Let's explore each tab in detail.

### 32.2.1 Elements Tab

The Elements tab lets you inspect and manipulate the DOM and CSS in real time. Understanding how the browser renders your HTML is essential for debugging layout issues, style conflicts, and dynamic DOM changes.

**Key features:**
- Click any element on the page to select it in the DOM tree
- Double-click attribute values to edit them — changes apply immediately, letting you test fixes before writing code
- Right-click elements for options: Edit as HTML, Delete element, Copy selector
- The **Box Model** panel shows margin, border, padding, and content dimensions — this is the most useful tool for debugging spacing and alignment issues
- CSS changes apply immediately — experiment live without touching source code
- The **Computed** tab shows which CSS rules are actually applied after the cascade, inheritance, and specificity rules are resolved

**Practical debugging scenario:**

```html
<div class="card" id="user-card">
  <h2 class="card-title">User Profile</h2>
  <p class="card-body">Content here</p>
</div>
```

In Elements tab:
1. Select `.card-title` element
2. In the Styles panel, add `border: 2px solid red;` — see it live
3. Check the Computed tab to see which styles are actually applied
4. Toggle checkboxes next to CSS rules to enable/disable them
5. Use the Box Model diagram to identify why spacing looks wrong

### 32.2.2 Console Tab

The Console tab is not just for viewing logs — it's an interactive JavaScript REPL.

**Powerful shortcuts:**

```javascript
// $0 through $4 reference recently inspected elements
// $0 = most recently selected element in Elements tab
// $1 = second most recent
// etc.

$0;              // Returns the currently selected DOM element
$0.style;        // Access its style object
$0.outerHTML;    // Get its full HTML

// $$() — querySelectorAll shorthand
$$("div.active");     // Returns array of all div.active elements
$$("a[href]");        // All links with href attribute

// $_ — last expression result
2 + 2;          // 4
$_;             // 4

// copy() — copy to clipboard
copy($0.outerHTML);   // Copies element HTML to clipboard

// monitor() — logs function calls with arguments
function fetchData(url, options) { /* ... */ }
monitor(fetchData);
fetchData("/api/users", { method: "GET" });
// Output: fetch( /api/users, { method: "GET" } )

// monitorEvents() — logs DOM events on an element
monitorEvents($0, "click");
// Every click on $0 is logged with the event object

// undemonitorEvents() to stop
```

### 32.2.3 Sources Tab

The Sources tab is where serious debugging happens.

**Breakpoint types supported:**
- **Line breakpoints**: Click the line number gutter
- **Conditional breakpoints**: Right-click a breakpoint → "Edit breakpoint" → enter condition
- **Logpoints**: Right-click gutter → "Add logpoint" → enter expression (logs without pausing)
- **DOM breakpoints**: Right-click DOM node in Elements tab → Break on → subtree/attribute/removal
- **XHR/fetch breakpoints**: In Sources → XHR Fetch Breakpoints → enter URL substring
- **Event listener breakpoints**: In Sources → Event Listener Breakpoints → check event types

**Watch expressions:**

```
In the Watch panel, add expressions to monitor:
- user.name
- items.length
- response.status
- Array.isArray(data)
- Object.keys(obj)
```

**Debugging scenario — conditional breakpoint:**

```javascript
function processItems(items) {
  items.forEach((item, index) => {
    // Set conditional breakpoint at line 3:
    // Condition: index === 47
    // This pauses only when processing the 48th item
    const processed = transform(item);
    save(processed);
  });
}
```

### 32.2.4 Network Tab

Monitor all network activity with granular detail.

**Key features:**
- Filter by type: JS, CSS, Img, XHR, Font, Doc, WS, etc.
- Search by URL, response content, or header values
- Throttle connection speed (Slow 3G, Fast 3G, Offline)
- Preview response bodies
- View request/response headers
- Copy as cURL, Fetch, Node.js fetch, Python requests

**HAR export for sharing:**

```
1. Open Network tab
2. Reproduce the issue
3. Right-click in the request list → Save all as HAR with content
4. Share the .har file — others can import it to see the same data
```

**Practical scenario — finding slow requests:**

```javascript
// Filter by "waterfall" to see request timing visually
// Sort by "Time" column to find the slowest requests
// Look for yellow segments (waiting/TTFB) vs green (downloading)

// Use the Timing tab on a request to see breakdown:
// - Stalled
// - DNS Lookup
// - Initial Connection
// - Request Sent
// - Waiting (TTFB)
// - Content Download
```

### 32.2.5 Performance Tab

Record and analyze runtime performance.

**Recording workflow:**
1. Click record button (or Ctrl+E)
2. Interact with the page (click, scroll, type)
3. Stop recording
4. Analyze the flame chart

**What the flame chart shows:**
- X-axis: time
- Y-axis: call stack depth
- Each bar = one function call
- Wider bars = more CPU time
- Color coding: yellow = scripting, purple = rendering, green = painting

**Memory checkbox** enables heap size tracking during the recording.

### 32.2.6 Application Tab

Inspect all client-side storage mechanisms.

- **Local Storage** / **Session Storage**: Key-value pairs, edit directly
- **IndexedDB**: Database contents with object stores
- **Cookies**: All cookies with attributes, can delete individually
- **Cache Storage**: Service worker caches
- **Service Workers**: Status, update, unregister
- **Manifest**: PWA manifest details
- **Frames**: Application cache and other frame data

### 32.2.7 Lighthouse Tab

Run automated audits for performance, accessibility, SEO, and best practices.

```
Click "Analyze page load" → generates report with scores 0-100 for:
- Performance
- Accessibility
- Best Practices
- SEO
- (Optional) Progressive Web App
```

---

## 32.3 Breakpoint Strategies

Strategic breakpoint placement is what separates novice debuggers from experts. Instead of randomly adding `console.log` statements, breakpoints let you pause execution at the exact point where things go wrong and inspect the full state of your application.

**Why breakpoints beat console.log:** A breakpoint pauses execution so you can inspect variables, the call stack, and the DOM in real time. You can even change variable values while paused to test fixes. Console.log only shows you what you thought to print, and you have to re-run the code after each change.

### 32.3.1 Line Breakpoints

The simplest form — click the line number in Sources. Execution pauses just before that line runs, so you can see the state before the computation happens.

```javascript
function calculateTotal(items) {
  let total = 0;          // ← Breakpoint here
  for (const item of items) {
    total += item.price * item.quantity;
  }
  return total;           // ← Breakpoint here too
}
```

**Tip:** Place breakpoints on the line AFTER the problematic line to see the result of the computation.

### 32.3.2 Conditional Breakpoints

Right-click a breakpoint → "Edit breakpoint" → enter a condition.

```javascript
function findUser(users, targetId) {
  for (const user of users) {
    // Condition: user.id === targetId && user.id === 42
    // Only pauses when finding user #42
    if (user.id === targetId) {
      return user;        // Pause here only for user 42
    }
  }
  return null;
}
```

**Expressions that can be used as conditions:**

```javascript
// Pause when array length exceeds threshold
items.length > 100

// Pause when error count reaches limit
errorCount >= 5

// Pause when a specific property changes
previousValue !== currentValue

// Pause inside a loop iteration
i === Math.floor(arr.length / 2)  // Middle of array

// Pause when a value is NaN
isNaN(result)
```

### 32.3.3 DOM Breakpoints

Set via Elements tab → right-click element → Break on:

- **Subtree modifications**: Fires when any child is added/removed
- **Attribute modifications**: Fires when any attribute changes
- **Node removal**: Fires when the element is removed from DOM

```html
<div id="container">
  <!-- DOM breakpoint on "subtree modifications" here -->
  <p>Initial content</p>
</div>

<script>
// This triggers the subtree modification breakpoint:
document.getElementById("container").innerHTML = "<p>Updated content</p>";
</script>
```

### 32.3.4 XHR/Fetch Breakpoints

In Sources tab → XHR Breakpoints → click "+":

```
Enter URL substring to break on:
- "api/users"    → breaks on any request containing this path
- "/graphql"     → breaks on GraphQL requests
- "" (empty)     → breaks on ALL XHR/fetch requests
```

### 32.3.5 Event Listener Breakpoints

In Sources tab → Event Listener Breakpoints:

- Click → all click handlers
- Load → page load events
- Keyboard → keydown, keyup
- Mouse → mousedown, mouseup, mousemove
- Touch → touchstart, touchend
- Timer → setTimeout, setInterval callbacks
- Animation → requestAnimationFrame

### 32.3.6 Exception Breakpoints

In Sources tab → "Pause on exceptions" button (⚡ icon):

- **Pause on caught exceptions**: Breaks even inside try/catch blocks
- **Pause on uncaught exceptions**: Only breaks on unhandled errors

```javascript
try {
  riskyOperation();
} catch (error) {
  // With "Pause on caught exceptions" enabled,
  // execution pauses HERE where the error was caught
  console.error(error);
}
```

### 32.3.7 Logpoints

Right-click gutter → "Add logpoint" → enter expression:

```
Logpoint: "User: ${user.name}, ID: ${user.id}"
```

This logs to the console without pausing execution — like a permanent `console.log` that you can set and remove through the debugger.

---

## 32.4 Debugging Patterns

These are systematic approaches to finding bugs, not just random exploration.

### 32.4.1 Binary Search Debugging

When you know a bug exists but not where, use binary search on your code. This technique works because if you divide your code in half and test each half, you can eliminate half the possibilities with each check. It is the same principle as binary search on a sorted array — log2(N) steps to find any bug in N lines of code.

```javascript
function processLargeDataset(data) {
  // Step 1: Log midpoint
  console.log("Checkpoint 1 - Start");
  const step1 = data.filter((d) => d.active);
  console.log("Checkpoint 2 - After filter");

  const step2 = step1.map((d) => ({ ...d, score: calculateScore(d) }));
  console.log("Checkpoint 3 - After map");

  const step3 = step2.sort((a, b) => b.score - a.score);
  console.log("Checkpoint 4 - After sort");

  const step4 = step3.slice(0, 10);
  console.log("Checkpoint 5 - After slice");

  return step4;
}

// If the bug appears at step 4, the problem is between checkpoint 3 and 4
// Now add checkpoints between those two:
const step3b = step2.sort((a, b) => b.score - a.score);
console.log("Checkpoint 3.5 - sort result:", step3b);
const step3c = step2.sort((a, b) => b.score - a.score);
console.log("Checkpoint 3.75 - verify sort:", step3c);
```

### 32.4.2 Rubber Duck Debugging

Explain your code, line by line, to an inanimate object (or a patient colleague). The act of articulating forces you to examine assumptions.

```javascript
// "Okay duck, let me walk you through this function..."
// "This function takes a user object and returns their display name."
// "Line 1: We check if user exists. Good."
// "Line 2: We check if user.profile exists. Good."
// "Line 3: We access user.profile.firstName..."
// "Wait, what if profile exists but firstName doesn't?"
// "THAT'S the bug! We need a fallback."
function getDisplayName(user) {
  if (user && user.profile) {
    return user.profile.firstName || user.profile.lastName || "Anonymous";
  }
  return "Anonymous";
}
```

### 32.4.3 Strategic console.log

Instead of scattering logs everywhere, use a structured approach:

```javascript
// Create a debug namespace
const DEBUG = {
  enabled: true,
  log(component, message, data) {
    if (!this.enabled) return;
    const timestamp = new Date().toISOString().slice(11, 23);
    const prefix = `[${timestamp}] [${component}]`;
    if (data !== undefined) {
      console.log(prefix, message, data);
    } else {
      console.log(prefix, message);
    }
  },
};

// Usage
DEBUG.log("Auth", "Login attempt", { email: "user@test.com" });
DEBUG.log("API", "Request sent", { url: "/api/users", method: "GET" });
DEBUG.log("API", "Response received", { status: 200, time: "145ms" });

// Toggle globally
DEBUG.enabled = false;
```

### 32.4.4 Assert-Based Debugging

Use assertions as self-documenting debug checks:

```javascript
function divide(a, b) {
  console.assert(typeof a === "number", "a must be a number", a);
  console.assert(typeof b === "number", "b must be a number", b);
  console.assert(b !== 0, "Cannot divide by zero", b);

  return a / b;
}

function processUser(user) {
  console.assert(user !== null, "user cannot be null");
  console.assert(typeof user.email === "string", "email must be a string");
  console.assert(user.email.includes("@"), "email must be valid");

  // If we reach here, all preconditions are satisfied
}
```

### 32.4.5 Time-Travel Debugging

Some tools (like Redux DevTools) let you step backward and forward through state changes.

```javascript
// Simulating time-travel debugging with Redux DevTools:
const store = createStore(rootReducer, window.__REDUX_DEVTOOLS_EXTENSION__);

// Every dispatched action is recorded
// You can:
// 1. Click on any action to jump to that state
// 2. "Revert" to any previous state
// 3. "Reset" to initial state
// 4. "Commit" current state as new baseline

// For non-Redux apps, you can build a simple version:
const stateHistory = [];
let currentState = {};

function setState(newState) {
  stateHistory.push(JSON.parse(JSON.stringify(currentState)));
  currentState = { ...currentState, ...newState };
}

function undo() {
  if (stateHistory.length > 0) {
    currentState = stateHistory.pop();
    render(currentState);
  }
}
```

---

## 32.5 Network Debugging

Most bugs in modern web applications involve network requests. Here's how to debug them systematically.

### 32.5.1 Monitoring Requests

Request interception is a powerful debugging technique. By monkey-patching `fetch` and `XMLHttpRequest`, you can log every network request without modifying your application code. This is useful for identifying failed requests, slow endpoints, and unexpected API calls.

**Why this works:** JavaScript functions are first-class values, so you can replace `window.fetch` with your own wrapper that calls the original. The wrapper adds logging before and after the real request.

```javascript
// Intercept all fetch requests globally
// The wrapper preserves the original fetch by storing a reference before overwriting
const originalFetch = window.fetch;
window.fetch = async function (...args) {
  const [url, options] = args;
  // Log the outgoing request with its HTTP method and URL
  console.log(`%c Fetch → ${options?.method || "GET"} ${url}`, "color: cyan;");

  const start = performance.now(); // Record start time for duration calculation
  const response = await originalFetch.apply(this, args); // Call the real fetch
  const duration = performance.now() - start; // Calculate how long the request took

  // Log the response status and duration — color green for success, red for failure
  console.log(`%c ← ${response.status} ${url} (${duration.toFixed(0)}ms)`,
    `color: ${response.ok ? "green" : "red"};`);

  return response; // Return the real response so the application works normally
};

// Intercept XMLHttpRequest
const originalXHROpen = XMLHttpRequest.prototype.open;
XMLHttpRequest.prototype.open = function (method, url) {
  this._debugInfo = { method, url, start: performance.now() };
  console.log(`%c XHR → ${method} ${url}`, "color: orange;");
  return originalXHROpen.apply(this, arguments);
};

const originalXHRSend = XMLHttpRequest.prototype.send;
XMLHttpRequest.prototype.send = function (body) {
  this.addEventListener("load", () => {
    const duration = performance.now() - this._debugInfo.start;
    console.log(`%c ← XHR ${this._debugInfo.url} ${this.status} (${duration.toFixed(0)}ms)`,
      `color: ${this.status < 400 ? "green" : "red"};`);
  });
  return originalXHRSend.apply(this, arguments);
};
```

### 32.5.2 Filtering by Type

In the Network tab, use the filter bar:

```
Status codes: 200, 304, 404, 500
Content types: js, css, img, font, json, html
Domains: api.example.com, cdn.example.com
```

**Using the Filter text field:**

```
-url:static         → exclude URLs containing "static"
domain:api.example  → only show requests to this domain
-larger-than:100k   → exclude responses larger than 100KB
mime-type:application/json → only JSON responses
```

### 32.5.3 Request/Response Inspection

Click any request to see:

- **Headers**: Request and response headers
- **Preview**: Formatted JSON/HTML/image preview
- **Response**: Raw response body
- **Cookies**: Cookies sent and received
- **Timing**: Detailed timing waterfall
- **Initiator**: What triggered this request (call stack)

### 32.5.4 Simulating Slow Networks

```
Network tab → Throttling dropdown:
- Fast 3G:   1.7 Mbps down, 750 Kbps up, 150ms RTT
- Slow 3G:   400 Kbps down, 400 Kbps up, 2000ms RTT
- Offline:    No network connectivity
```

**Programmatic throttling with DevTools Protocol:**

```javascript
// Through CDP (Chrome DevTools Protocol) via Puppeteer or Playwright
const client = await page.createCDPSession();

// Slow 3G simulation
await client.send("Network.emulateNetworkConditions", {
  offline: false,
  downloadThroughput: (1.6 * 1024 * 1024) / 8,  // 1.6 Mbps
  uploadThroughput: (750 * 1024) / 8,             // 750 Kbps
  latency: 150,                                    // 150ms RTT
});

// Offline
await client.send("Network.emulateNetworkConditions", {
  offline: true,
  downloadThroughput: 0,
  uploadThroughput: 0,
  latency: 0,
});
```

### 32.5.5 CORS Debugging

CORS errors appear as opaque errors. Here's how to debug them:

```javascript
// Common CORS error messages and their causes:
// "No 'Access-Control-Allow-Origin' header is present"
//   → Server didn't include CORS headers

// "Origin 'http://localhost:3000' is not allowed by Access-Control-Allow-Origin"
//   → Server doesn't allow your origin

// "Method PUT is not allowed by Access-Control-Allow-Methods"
//   → Server doesn't allow this HTTP method

// Debugging checklist:
// 1. Check the actual request in Network tab
// 2. Verify the preflight OPTIONS request succeeds
// 3. Check response headers for CORS headers
// 4. Verify your origin matches exactly (including port)
// 5. Check if credentials mode requires specific headers

// Server-side fix example (Express):
// app.use((req, res, next) => {
//   res.header("Access-Control-Allow-Origin", "http://localhost:3000");
//   res.header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE");
//   res.header("Access-Control-Allow-Headers", "Content-Type, Authorization");
//   if (req.method === "OPTIONS") return res.sendStatus(204);
//   next();
// });

// Client-side workaround for development:
// Use a proxy in your dev server:
// In vite.config.js:
// export default { server: { proxy: { "/api": "http://localhost:8080" } } }
```

---

## 32.6 Memory Debugging

Memory leaks in JavaScript cause applications to slow down and eventually crash. Unlike languages with manual memory management, JavaScript uses garbage collection — but that does not mean leaks are impossible. Any object that is still referenced cannot be collected, and those references can be subtle (event listeners, closures, global variables).

**Why memory leaks matter:** In a short-running script, a leak might not matter. But in a Single Page Application that runs for hours or days, a small leak compounds over time. Users will notice the tab becoming sluggish and eventually consuming gigabytes of RAM.

### 32.6.1 Memory Snapshots

Take snapshots in the Memory tab to compare memory usage over time. A heap snapshot captures every object currently in memory, its size, and the chain of references keeping it alive. Comparing two snapshots shows you what was allocated between them.

**Workflow:**
1. Open Memory tab
2. Take a heap snapshot (click camera icon) — this is your baseline
3. Perform the action you suspect causes a leak (e.g., open/close a modal)
4. Take another heap snapshot
5. Select "Comparison" view to see what was added/removed — focus on objects that grew in count

### 32.6.2 Heap Snapshots

A heap snapshot shows every object in memory, its size, and who references it.

```javascript
// Objects retained in memory:

// 1. Global variables (never garbage collected)
const leakedData = [];
function addToLeaked() {
  leakedData.push(new Array(1000).fill("*"));
  // leakedData grows forever — memory leak
}

// 2. Forgotten event listeners
function setup() {
  const element = document.getElementById("button");
  element.addEventListener("click", handleClick);
  // If element is removed but listener isn't removed,
  // both the element and handler stay in memory
}

// 3. Closures retaining references
function createHeavyClosure() {
  const hugeData = new Array(10000).fill({ key: "value" });
  return function () {
    // This closure retains hugeData even if only using a small part
    console.log(hugeData.length);
  };
}
```

### 32.6.3 Allocation Timeline

The Allocation timeline shows memory allocation over time in real-time.

**Workflow:**
1. Click the record button
2. Perform actions
3. Stop recording
4. See a timeline graph with allocation spikes

**Key areas to look for:**
- Sawtooth pattern: normal (GC collecting periodically)
- Flat line at top: memory leak
- Sudden spike: large allocation

### 32.6.4 Identifying Memory Leaks

Common signs of memory leaks:

```javascript
// 1. Detached DOM elements
let detachedElement;
function createAndDetach() {
  const div = document.createElement("div");
  document.body.appendChild(div);
  detachedElement = div;  // Reference keeps it alive
  document.body.removeChild(div);
  // div is detached but still in memory due to detachedElement
}

// 2. Accumulating arrays/objects
const cache = {};
function addToCache(key, value) {
  cache[key] = value;  // Grows forever
}

// 3. Timers not cleared
function startPolling() {
  setInterval(() => {
    fetchUpdates();
  }, 1000);
  // If called multiple times, multiple intervals run simultaneously
}

// 4. Event listeners on removed elements
function initElement() {
  const el = document.createElement("div");
  el.addEventListener("click", handler);
  document.body.appendChild(el);
  // Later, when el is removed:
  el.removeEventListener("click", handler); // Must clean up!
  el.remove();
}
```

### 32.6.5 Common Leak Patterns

Understanding common leak patterns helps you recognize them before they become problems. The key principle: any object that is still reachable (referenced) cannot be garbage collected, even if it is no longer needed.

```javascript
// Pattern 1: Forgotten setTimeout/setInterval
// Timers keep their callback in memory until cleared.
// If you never store the timer ID, you can never stop it.
let leakyTimeout;
function start() {
  leakyTimeout = setTimeout(() => {
    doSomething();
    start(); // Recursive timeout — but not the leak itself
  }, 1000);
}
function stop() {
  clearTimeout(leakyTimeout); // Must clear to stop
}

// Pattern 2: Closures in loops
// Each closure captures a reference to the variable, not the value.
// With var, all closures share the same variable — each sees the final value.
function createHandlers() {
  const handlers = [];
  for (var i = 0; i < 100; i++) {
    handlers.push(function () {
      console.log(i); // All closures share same `i` — they all see 100
    });
  }
  return handlers;
}

// Fix: Use let instead of var — let creates a new binding per iteration
function createHandlersFixed() {
  const handlers = [];
  for (let i = 0; i < 100; i++) {
    handlers.push(function () {
      console.log(i); // Each closure has its own `i` binding
    });
  }
  return handlers;
}

// Pattern 3: Detached DOM references
// When you remove an element from the DOM but keep a JavaScript reference to it,
// the entire DOM subtree (and its event listeners) stays in memory.
function processData() {
  const largeTable = document.getElementById("data-table");
  // Process data using largeTable...
  // largeTable goes out of scope but may be retained
  // if any closure references it
}

// Pattern 4: Maps/Sets with object keys
// Regular Map holds strong references to its keys — objects cannot be garbage collected
// while they are in the map, even if nothing else references them.
const map = new Map();
function addToMap(obj) {
  map.set(obj, "some value");
  // obj is retained as long as it's in the map
}
// Use WeakMap if keys should be garbage collected when no other references exist.
// WeakMap keys must be objects (not primitives) because WeakMap uses weak references.
const weakMap = new WeakMap();
function addWeak(obj) {
  weakMap.set(obj, "some value");
  // obj can be garbage collected when no other references exist
}
```

**Detecting leaks programmatically:**

```javascript
// Simple leak detection using Performance API
if (performance.memory) {
  setInterval(() => {
    const { usedJSHeapSize, jsHeapSizeLimit } = performance.memory;
    const usagePercent = (usedJSHeapSize / jsHeapSizeLimit) * 100;
    if (usagePercent > 80) {
      console.warn(`%c HIGH MEMORY USAGE: ${usagePercent.toFixed(1)}%`,
        "background: red; color: white;");
    }
  }, 5000);
}
```

---

## 32.7 Performance Profiling

Performance debugging goes beyond making code "faster" — it is about identifying where time is actually spent. Most performance problems are not where you think they are. Intuition about bottlenecks is wrong more often than right, which is why measurement is essential before optimization.

**The golden rule of optimization:** Measure first, optimize second. Without profiling data, you are guessing. Profile to find the real bottleneck, fix it, then measure again to confirm the improvement.

### 32.7.1 Recording Performance

**Using the Performance tab:**
1. Check "Screenshots" checkbox to see visual changes
2. Check "Memory" checkbox to track heap size
3. Click "Record"
4. Interact with the page (click buttons, type, scroll)
5. Stop recording
6. Analyze the results

**Programmatic performance measurement:**

```javascript
// Using Performance API
performance.mark("start-fetch");
const response = await fetch("/api/data");
performance.mark("end-fetch");
performance.measure("fetch-duration", "start-fetch", "end-fetch");

const measure = performance.getEntriesByName("fetch-duration")[0];
console.log(`Fetch took ${measure.duration.toFixed(2)}ms`);

// Using User Timing API for complex measurements
function profileOperation(name, fn) {
  performance.mark(`${name}-start`);
  const result = fn();
  performance.mark(`${name}-end`);
  performance.measure(name, `${name}-start`, `${name}-end`);
  const measure = performance.getEntriesByName(name)[0];
  console.log(`${name}: ${measure.duration.toFixed(2)}ms`);
  return result;
}

// Usage
const sorted = profileOperation("sort-10k", () => {
  return Array.from({ length: 10000 }, () => Math.random()).sort((a, b) => a - b);
});
```

### 32.7.2 Flame Charts

The flame chart is the primary tool for visualizing performance data. It shows you exactly which functions consumed CPU time and how they relate to each other in the call stack. Think of it as a timeline that stacks function calls vertically — the wider the bar, the more time that function took.

**Reading a flame chart:**
- **X-axis**: Time (left to right) — the entire recording spans left to right
- **Y-axis**: Call stack depth (bottom = top-level, up = nested calls) — each level deeper is a function called by the one below it
- **Bar width**: Proportional to time spent — wide bars are your optimization targets
- **Colors**: Scripting (yellow), Rendering (purple), Painting (green) — yellow means JavaScript is the bottleneck, purple means layout/style recalculation is slow, green means painting pixels is expensive

**Using the flame chart:**
1. Click a bar to select it
2. The Details panel shows function name, self time, total time
3. "Self" time = time in that function excluding children — this is where the actual work happens
4. "Total" time = time in that function including all children — useful for understanding which call path is slow
5. Look for "tall" stacks — deep nesting often indicates recursive calls or complex pipelines

```javascript
// Example: Finding the bottleneck
function renderList(items) {
  performance.mark("render-start");

  const fragment = document.createDocumentFragment();
  for (const item of items) {
    const li = document.createElement("li");
    li.textContent = item.name;
    fragment.appendChild(li);  // This triggers layout if done in DOM
  }

  document.getElementById("list").appendChild(fragment);

  performance.mark("render-end");
  performance.measure("render", "render-start", "render-end");
}
// If render is slow, flame chart shows exactly which sub-operation is costly
```

### 32.7.3 Identifying Bottlenecks

```javascript
// Common bottleneck patterns:

// 1. Layout thrashing
function readAndWrite() {
  const elements = document.querySelectorAll(".box");
  elements.forEach((el) => {
    // Reading layout property forces layout recalculation
    const height = el.offsetHeight;  // READ — triggers layout
    // Writing after reading causes layout thrashing
    el.style.height = height + 10 + "px";  // WRITE — triggers layout again
  });
}

// Fix: Batch reads, then batch writes
function readAndWriteFixed() {
  const elements = document.querySelectorAll(".box");
  const heights = [];
  elements.forEach((el) => {
    heights.push(el.offsetHeight);  // All reads first
  });
  elements.forEach((el, i) => {
    el.style.height = heights[i] + 10 + "px";  // All writes second
  });
}

// 2. Expensive DOM manipulation in loops
function slowRender(items) {
  items.forEach((item) => {
    document.body.innerHTML += `<div>${item}</div>`;  // Re-parses entire DOM
  });
}

function fastRender(items) {
  const fragment = document.createDocumentFragment();
  items.forEach((item) => {
    const div = document.createElement("div");
    div.textContent = item;
    fragment.appendChild(div);
  });
  document.body.appendChild(fragment);  // Single DOM update
}
```

### 32.7.4 Long Tasks

Any task exceeding 50ms is considered a "long task" and can cause jank.

```javascript
// Monitor long tasks
const observer = new PerformanceObserver((list) => {
  for (const entry of list.getEntries()) {
    if (entry.duration > 50) {
      console.warn(
        `Long task: ${entry.duration.toFixed(1)}ms at ${entry.startTime.toFixed(1)}ms`,
        entry
      );
    }
  }
});
observer.observe({ type: "longtask", buffered: true });

// Break up long tasks using scheduling
function processLargeArray(items) {
  const CHUNK_SIZE = 100;

  function processChunk(startIndex) {
    const end = Math.min(startIndex + CHUNK_SIZE, items.length);

    for (let i = startIndex; i < end; i++) {
      processItem(items[i]);
    }

    if (end < items.length) {
      // Yield to the browser, then continue
      requestAnimationFrame(() => processChunk(end));
    }
  }

  processChunk(0);
}

// Or using scheduler API (if available)
async function processWithScheduler(items) {
  for (let i = 0; i < items.length; i++) {
    processItem(items[i]);

    // Yield periodically
    if (i % 100 === 0) {
      await new Promise((resolve) => scheduler.postTask(resolve));
    }
  }
}
```

### 32.7.5 First Paint, First Contentful Paint, Largest Contentful Paint

These are critical user experience metrics.

```javascript
// Measuring paint metrics
const paintObserver = new PerformanceObserver((list) => {
  for (const entry of list.getEntries()) {
    console.log(`${entry.name}: ${entry.startTime.toFixed(1)}ms`);
  }
});
paintObserver.observe({ type: "paint", buffered: true });

// Measuring LCP (Largest Contentful Paint)
const lcpObserver = new PerformanceObserver((list) => {
  const entries = list.getEntries();
  const lastEntry = entries[entries.length - 1];
  console.log(`LCP: ${lastEntry.startTime.toFixed(1)}ms`);
  console.log(`LCP element:`, lastEntry.element);
  console.log(`LCP URL:`, lastEntry.url);
});
lcpObserver.observe({ type: "largest-contentful-paint", buffered: true });

// Measuring FID (First Input Delay)
const fidObserver = new PerformanceObserver((list) => {
  for (const entry of list.getEntries()) {
    const delay = entry.processingStart - entry.startTime;
    console.log(`FID: ${delay.toFixed(1)}ms (event: ${entry.name})`);
  }
});
fidObserver.observe({ type: "first-input", buffered: true });

// Measuring CLS (Cumulative Layout Shift)
let clsValue = 0;
const clsObserver = new PerformanceObserver((list) => {
  for (const entry of list.getEntries()) {
    if (!entry.hadRecentInput) {
      clsValue += entry.value;
    }
  }
  console.log(`CLS: ${clsValue.toFixed(4)}`);
});
clsObserver.observe({ type: "layout-shift", buffered: true });
```

**Optimizing paint metrics:**

```javascript
// Improve FCP: Inline critical CSS
// <head>
// <style>/* Critical above-the-fold CSS here */</style>
// <link rel="preload" href="styles.css" as="style">
// </head>

// Improve LCP: Preload hero images
// <link rel="preload" as="image" href="hero.webp">

// Improve LCP: Remove render-blocking resources
// <link rel="preload" href="fonts.woff2" as="font" crossorigin>
// <link rel="preconnect" href="https://fonts.googleapis.com">

// Improve CLS: Set explicit dimensions for images
// <img src="photo.jpg" width="800" height="600" alt="...">
```

---

## 32.8 Advanced Debugging Techniques

### 32.8.1 Source Maps

Source maps let you debug original source code even when using minified or transpiled code.

```javascript
// In your build tool (webpack, vite, rollup):
// vite.config.js
export default {
  build: {
    sourcemap: true, // Generate source maps
  },
};

// Source map comment in built file:
// //# sourceMappingURL=main.js.map

// In development, Chrome automatically uses source maps
// In production, you can keep source maps server-side
// and use them with error tracking services
```

### 32.8.2 Debugging Async Code

```javascript
// Promise debugging
async function fetchUserData() {
  console.time("fetchUserData");

  try {
    const response = await fetch("/api/user");
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    const data = await response.json();
    console.log("User data:", data);
    console.timeEnd("fetchUserData");
    return data;
  } catch (error) {
    console.error("Failed to fetch user data:", error);
    console.timeEnd("fetchUserData");
    throw error;
  }
}

// Async iterator debugging
async function* streamData(url) {
  const response = await fetch(url);
  const reader = response.body.getReader();
  const decoder = new TextDecoder();

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    const chunk = decoder.decode(value);
    console.debug("Received chunk:", chunk.length, "bytes");
    yield chunk;
  }
}
```

### 32.8.3 Debugging with the Debugger Statement

The `debugger` statement acts as a programmatic breakpoint.

```javascript
function complexCalculation(data) {
  debugger; // Execution pauses here when DevTools is open

  const processed = data
    .filter((item) => {
      debugger; // Pause on each filter check if needed
      return item.active;
    })
    .map((item) => {
      debugger; // Pause on each transformation
      return transform(item);
    });

  return processed;
}
```

**Conditional debugger:**

```javascript
function processRequest(request) {
  const shouldDebug = request.url.includes("/api/admin");

  if (shouldDebug) {
    debugger; // Only pauses for admin requests
  }

  // ... rest of processing
}
```

### 32.8.4 Using the DevTools Protocol (CDP)

For advanced automation and debugging:

```javascript
// Puppeteer example — taking heap snapshots programmatically
const puppeteer = require("puppeteer");
const browser = await puppeteer.launch();
const page = await browser.newPage();

// Enable heap profiling
const client = await page.createCDPSession();
await client.send("HeapProfiler.enable");

// Take heap snapshot
const { profile } = await client.send("HeapProfiler.takeHeapSnapshot", {
  reportProgress: false,
});

// Analyze snapshot
const chunks = [];
client.on("HeapProfiler.addHeapSnapshotChunk", ({ chunk }) => {
  chunks.push(chunk);
});

// Save snapshot for analysis
const fs = require("fs");
fs.writeFileSync("snapshot.heapsnapshot", chunks.join(""));
```

---

## 32.9 Debugging Checklist

When facing a tough bug, work through this checklist:

```
1. Reproduce the bug consistently
2. Check the console for errors and warnings
3. Inspect the Network tab for failed or slow requests
4. Use Elements tab to verify DOM state
5. Set strategic breakpoints
6. Check the call stack when paused
7. Examine variable values in the Scope panel
8. Use Watch expressions to monitor values
9. Check for CORS issues if requests fail
10. Verify the source map is loaded correctly
11. Check memory usage if the app feels slow
12. Profile performance if there's jank
13. Test in incognito mode to rule out extensions
14. Test with throttled network/CPU
15. Check for race conditions in async code
```

---

## 32.10 Quick Reference

### Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `F8` | Resume / Pause |
| `F10` | Step over |
| `F11` | Step into |
| `Shift+F11` | Step out |
| `Ctrl+\` | Pause execution |
| `Ctrl+Shift+I` | Open DevTools |
| `Ctrl+Shift+C` | Inspect element |
| `Ctrl+L` | Clear console |
| `Ctrl+K` | Clear console |
| `Ctrl+Shift+M` | Toggle device toolbar |
| `Ctrl+Shift+P` | Command menu |

### Console API Quick Reference

| Method | Purpose |
|--------|---------|
| `console.log()` | General output |
| `console.warn()` | Warning messages |
| `console.error()` | Error messages |
| `console.table()` | Tabular data display |
| `console.group()` | Group messages |
| `console.time()` | Start timer |
| `console.timeEnd()` | Stop timer |
| `console.timeLog()` | Log timer value |
| `console.trace()` | Stack trace |
| `console.assert()` | Conditional logging |
| `console.dir()` | Object inspector |
| `console.profile()` | Start CPU profile |
| `console.count()` | Execution counter |
| `console.clear()` | Clear console |
| `console.debug()` | Debug-level output |

---

## Summary

This chapter covered the complete debugging toolkit available in modern browsers. Master these techniques and you will spend less time fighting bugs and more time shipping features. The key takeaways:

1. **Use the right console method** for each situation — `console.table` for data, `console.group` for related logs, `console.time` for performance. The right tool makes your debugging output scannable instead of overwhelming
2. **Set strategic breakpoints** — conditional breakpoints and logpoints save enormous time. A well-placed conditional breakpoint can replace hours of random console.log insertion
3. **Understand the Performance tab** — flame charts reveal exactly where time is spent. Learn to read the colors (yellow = JS, purple = layout, green = paint) and focus on the widest bars
4. **Monitor memory** — take heap snapshots and compare to find leaks. Use the comparison view to spot objects that grew between snapshots
5. **Learn the keyboard shortcuts** — efficient navigation multiplies your debugging speed. F8/F10/F11 are the most important for stepping through code
6. **Use the debugger statement** — sometimes a programmatic breakpoint is the fastest way to find a bug, especially in code that is hard to reach with manual breakpoints
7. **Profile paint metrics** — FCP, LCP, and CLS directly impact user experience. These metrics are what real users see, so optimize based on measurement, not assumptions

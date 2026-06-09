# Exercises: Chapters 16-24

## Table of Contents

- [Chapter 16: ES6+ Features](#chapter-16-es6-features)
- [Chapter 17: Modules](#chapter-17-modules)
- [Chapter 18: Object-Oriented Programming](#chapter-18-object-oriented-programming)
- [Chapter 19: Functional Programming](#chapter-19-functional-programming)
- [Chapter 20-21: Iterators & Design Patterns](#chapter-20-21-iterators--design-patterns)
- [Chapter 22-23: Performance & Testing](#chapter-22-23-performance--testing)
- [Chapter 24: Projects](#chapter-24-projects)

---

## Chapter 16: ES6+ Features

### Exercise 16.1: Rewrite ES5 Code Using ES6+ Features

**Difficulty:** Beginner

**Problem:**
Rewrite the following ES5 code using modern ES6+ features including arrow functions, template literals, `const`/`let`, destructuring, default parameters, and spread syntax.

```javascript
// ES5 Code
var name = "John";
var age = 30;

var person = {
  name: name,
  age: age,
  greet: function() {
    return "Hello, my name is " + this.name + " and I am " + this.age + " years old.";
  }
};

var numbers = [1, 2, 3, 4, 5];
var doubled = numbers.map(function(n) {
  return n * 2;
});

function multiply(a, b) {
  b = b || 1;
  return a * b;
}

var rest = numbers.slice(1);
```

**Solution:**

```javascript
const name = "John";
const age = 30;

const person = {
  name,
  age,
  greet() {
    return `Hello, my name is ${this.name} and I am ${this.age} years old.`;
  }
};

const numbers = [1, 2, 3, 4, 5];
const doubled = numbers.map(n => n * 2);

const multiply = (a, b = 1) => a * b;

const [, ...rest] = numbers;
```

---

### Exercise 16.2: Implement Optional Chaining Polyfill

**Difficulty:** Intermediate

**Problem:**
Implement a polyfill function `safeAccess` that mimics optional chaining (`?.`) for environments that don't support it. The function should safely access deeply nested properties without throwing errors.

```javascript
// Should work like: obj?.a?.b?.c
const obj = { a: { b: { c: 42 } } };
const obj2 = { a: null };

console.log(safeAccess(obj, 'a', 'b', 'c')); // 42
console.log(safeAccess(obj2, 'a', 'b', 'c')); // undefined
console.log(safeAccess(null, 'a')); // undefined
```

**Solution:**

```javascript
function safeAccess(obj, ...keys) {
  return keys.reduce((current, key) => {
    return (current != null && current !== undefined) ? current[key] : undefined;
  }, obj);
}

// Advanced version supporting bracket notation
function safeAccessAdvanced(obj, path) {
  const keys = path.match(/[^.\[\]]+/g) || [];
  return keys.reduce((current, key) => {
    return (current != null && current !== undefined) ? current[key] : undefined;
  }, obj);
}

// Test cases
const obj = { a: { b: { c: 42 } } };
const obj2 = { a: null };
const obj3 = { a: { b: [{ c: 100 }] } };

console.log(safeAccess(obj, 'a', 'b', 'c'));           // 42
console.log(safeAccess(obj2, 'a', 'b', 'c'));          // undefined
console.log(safeAccess(null, 'a'));                      // undefined
console.log(safeAccess(obj3, 'a', 'b', '0', 'c'));     // 100

// Bracket notation version
console.log(safeAccessAdvanced(obj3, 'a.b[0].c'));     // 100
console.log(safeAccessAdvanced(obj, 'a.b.c'));         // 42
console.log(safeAccessAdvanced(obj2, 'a.b.c'));        // undefined
```

---

### Exercise 16.3: Use Destructuring to Extract Nested Data

**Difficulty:** Intermediate

**Problem:**
Given the following API response structure, use destructuring to extract specific values. Create a function that transforms the raw data into a flat, usable format.

```javascript
const apiResponse = {
  status: 200,
  data: {
    user: {
      id: 12345,
      profile: {
        firstName: "Alice",
        lastName: "Smith",
        addresses: [
          { type: "home", street: "123 Main St", city: "Portland", zip: "97201" },
          { type: "work", street: "456 Oak Ave", city: "Seattle", zip: "98101" }
        ]
      },
      preferences: {
        theme: "dark",
        notifications: { email: true, sms: false, push: true }
      }
    },
    metadata: { timestamp: 1234567890, version: "2.1" }
  }
};
```

**Solution:**

```javascript
const apiResponse = {
  status: 200,
  data: {
    user: {
      id: 12345,
      profile: {
        firstName: "Alice",
        lastName: "Smith",
        addresses: [
          { type: "home", street: "123 Main St", city: "Portland", zip: "97201" },
          { type: "work", street: "456 Oak Ave", city: "Seattle", zip: "98101" }
        ]
      },
      preferences: {
        theme: "dark",
        notifications: { email: true, sms: false, push: true }
      }
    },
    metadata: { timestamp: 1234567890, version: "2.1" }
  }
};

function extractUserInfo(response) {
  const {
    status,
    data: {
      user: {
        id,
        profile: {
          firstName,
          lastName,
          addresses: [
            { street: homeStreet, city: homeCity },
            { street: workStreet, city: workCity }
          ]
        },
        preferences: {
          theme,
          notifications: { email: emailNotif, sms: smsNotif, push: pushNotif }
        }
      },
      metadata: { timestamp, version }
    }
  } = response;

  return {
    id,
    fullName: `${firstName} ${lastName}`,
    addresses: {
      home: { street: homeStreet, city: homeCity },
      work: { street: workStreet, city: workCity }
    },
    theme,
    notifications: { email: emailNotif, sms: smsNotif, push: pushNotif },
    meta: { timestamp, version }
  };
}

// Using array destructuring with rename
function getFirstAndLast(items) {
  const [first, ...rest] = items;
  const last = rest[rest.length - 1];
  return { first, last, count: items.length };
}

console.log(extractUserInfo(apiResponse));
// {
//   id: 12345,
//   fullName: "Alice Smith",
//   addresses: {
//     home: { street: "123 Main St", city: "Portland" },
//     work: { street: "456 Oak Ave", city: "Seattle" }
//   },
//   theme: "dark",
//   notifications: { email: true, sms: false, push: true },
//   meta: { timestamp: 1234567890, version: "2.1" }
// }

const letters = ['a', 'b', 'c', 'd', 'e'];
console.log(getFirstAndLast(letters));
// { first: 'a', last: 'e', count: 5 }
```

---

### Exercise 16.4: Create Tagged Template Literal for SQL Queries

**Difficulty:** Intermediate

**Problem:**
Create a tagged template literal function `sql` that generates parameterized SQL queries to prevent SQL injection. The function should handle string interpolation safely and return an object with the query string and parameter values.

```javascript
const userId = "admin'; DROP TABLE users;--";
const age = 25;

const query = sql`SELECT * FROM users WHERE name = ${userId} AND age > ${age}`;
console.log(query);
// {
//   text: "SELECT * FROM users WHERE name = $1 AND age > $2",
//   values: ["admin'; DROP TABLE users;--", 25]
// }
```

**Solution:**

```javascript
function sql(strings, ...values) {
  let query = '';
  const params = [];

  strings.forEach((str, i) => {
    query += str;
    if (i < values.length) {
      const value = values[i];
      if (value && typeof value === 'object' && value._unsafe) {
        query += value.text;
      } else {
        params.push(value);
        query += `$${params.length}`;
      }
    }
  });

  return { text: query, values: params, toString: () => query };
}

// Allow raw SQL when absolutely necessary
sql.raw = (text) => ({ _unsafe: true, text });

// Advanced version with type coercion
function sqlAdvanced(strings, ...values) {
  let query = '';
  const params = [];
  const paramTypes = [];

  strings.forEach((str, i) => {
    query += str;
    if (i < values.length) {
      const value = values[i];

      if (value && typeof value === 'object' && value._unsafe) {
        query += value.text;
      } else if (value === null || value === undefined) {
        params.push(null);
        paramTypes.push('null');
        query += `$${params.length}`;
      } else if (typeof value === 'boolean') {
        params.push(value);
        paramTypes.push('boolean');
        query += `$${params.length}`;
      } else if (Array.isArray(value)) {
        const placeholders = value.map(v => {
          params.push(v);
          return `$${params.length}`;
        }).join(', ');
        query += `(${placeholders})`;
        paramTypes.push('array');
      } else {
        params.push(value);
        paramTypes.push(typeof value);
        query += `$${params.length}`;
      }
    }
  });

  return { text: query, values: params, paramTypes, toString: () => query };
}

// Test
const userId = "admin'; DROP TABLE users;--";
const age = 25;
const active = true;
const roles = ['admin', 'editor'];

const query = sqlAdvanced`SELECT * FROM users WHERE name = ${userId} AND age > ${age} AND active = ${active} AND role IN ${roles}`;
console.log(query);
// {
//   text: "SELECT * FROM users WHERE name = $1 AND age > $2 AND active = $3 AND role IN ($4, $5)",
//   values: ["admin'; DROP TABLE users;--", 25, true, "admin", "editor"],
//   paramTypes: ["string", "number", "boolean", "array"]
// }
```

---

### Exercise 16.5: Implement Logical Assignment Operators

**Difficulty:** Beginner

**Problem:**
Implement the ES2021 logical assignment operators (`??=`, `||=`, `&&=`) as functions, since some environments may not support them yet. Then demonstrate their use in a configuration system.

```javascript
// Implement these as functions:
// x ??= y  =>  x ?? (x = y)
// x ||= y  =>  x || (x = y)
// x &&= y  =>  x && (x = y)
```

**Solution:**

```javascript
// Logical Nullish Assignment: assigns y to x only if x is null or undefined
function nullishAssign(x, y) {
  return x ?? y;
}

// Logical OR Assignment: assigns y to x only if x is falsy
function orAssign(x, y) {
  return x || y;
}

// Logical AND Assignment: assigns y to x only if x is truthy
function andAssign(x, y) {
  return x && y;
}

// Modifier versions (mutate x)
function nullishAssignMut(x, y, obj, key) {
  if (obj[key] == null) obj[key] = y;
  return obj[key];
}

function orAssignMut(obj, key, y) {
  if (!obj[key]) obj[key] = y;
  return obj[key];
}

function andAssignMut(obj, key, y) {
  if (obj[key]) obj[key] = y;
  return obj[key];
}

// Practical usage: Configuration system
function createConfig(userConfig = {}) {
  const defaults = {
    host: 'localhost',
    port: 3000,
    debug: false,
    logLevel: 'info',
    maxRetries: 3,
    timeout: 5000
  };

  const config = { ...defaults };

  // Using logical assignment pattern
  config.host = userConfig.host ?? config.host;
  config.port = userConfig.port ?? config.port;
  config.debug = userConfig.debug ?? config.debug;
  config.logLevel = userConfig.logLevel ?? config.logLevel;
  config.maxRetries = userConfig.maxRetries ?? config.maxRetries;
  config.timeout = userConfig.timeout ?? config.timeout;

  // With ||=
  config.cacheDir = userConfig.cacheDir || '/tmp/cache';

  // With &&=
  if (config.debug) {
    config.logLevel = 'debug';
  }

  return config;
}

// Test
console.log(createConfig({ host: 'example.com', debug: true }));
// {
//   host: 'example.com',
//   port: 3000,
//   debug: true,
//   logLevel: 'debug',
//   maxRetries: 3,
//   timeout: 5000,
//   cacheDir: '/tmp/cache'
// }
```

---

## Chapter 17: Modules

### Exercise 17.1: Convert CommonJS to ES Modules

**Difficulty:** Beginner

**Problem:**
Convert the following CommonJS module code to ES Modules format, maintaining the same functionality.

```javascript
// CommonJS: mathUtils.js
const PI = 3.14159;

function add(a, b) { return a + b; }
function subtract(a, b) { return a - b; }
function multiply(a, b) { return a * b; }
function divide(a, b) {
  if (b === 0) throw new Error('Division by zero');
  return a / b;
}

module.exports = { add, subtract, multiply, divide, PI };

// CommonJS: app.js
const math = require('./mathUtils');
console.log(math.add(2, 3));
console.log(math.PI);
```

**Solution:**

```javascript
// ES Modules: mathUtils.js
export const PI = 3.14159;

export function add(a, b) { return a + b; }
export function subtract(a, b) { return a - b; }
export function multiply(a, b) { return a * b; }
export function divide(a, b) {
  if (b === 0) throw new Error('Division by zero');
  return a / b;
}

// Default export
export default { add, subtract, multiply, divide, PI };

// ES Modules: app.js
import { add, PI } from './mathUtils.js';
import math from './mathUtils.js';

console.log(add(2, 3));  // 5
console.log(PI);          // 3.14159
console.log(math.PI);     // 3.14159

// Re-export example: index.js
export { add, subtract, multiply, divide } from './mathUtils.js';
export { PI as PI_VALUE } from './mathUtils.js';

// Dynamic import
async function loadMath() {
  const { multiply } = await import('./mathUtils.js');
  return multiply(4, 5);
}
```

---

### Exercise 17.2: Create a Module with Named and Default Exports

**Difficulty:** Beginner

**Problem:**
Create a comprehensive utility module that demonstrates both named exports and a default export. The module should handle string, array, and number utilities.

**Solution:**

```javascript
// utils/index.js

// ===== String Utilities =====
export const capitalize = (str) =>
  str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();

export const camelCase = (str) =>
  str.replace(/[-_\s]+(.)?/g, (_, c) => c ? c.toUpperCase() : '');

export const kebabCase = (str) =>
  str.replace(/([a-z])([A-Z])/g, '$1-$2')
     .replace(/[\s_]+/g, '-')
     .toLowerCase();

export const truncate = (str, maxLength, suffix = '...') =>
  str.length > maxLength ? str.slice(0, maxLength - suffix.length) + suffix : str;

// ===== Array Utilities =====
export const chunk = (arr, size) => {
  const chunks = [];
  for (let i = 0; i < arr.length; i += size) {
    chunks.push(arr.slice(i, i + size));
  }
  return chunks;
};

export const unique = (arr) => [...new Set(arr)];

export const groupBy = (arr, keyFn) =>
  arr.reduce((groups, item) => {
    const key = keyFn(item);
    groups[key] = groups[key] || [];
    groups[key].push(item);
    return groups;
  }, {});

export const flatten = (arr, depth = 1) =>
  depth > 0
    ? arr.reduce((acc, val) =>
        acc.concat(Array.isArray(val) ? flatten(val, depth - 1) : val), [])
    : arr.slice();

// ===== Number Utilities =====
export const clamp = (num, min, max) => Math.min(Math.max(num, min), max);

export const lerp = (start, end, t) => start + (end - start) * t;

export const randomInt = (min, max) =>
  Math.floor(Math.random() * (max - min + 1)) + min;

export const formatNumber = (num, decimals = 0) =>
  num.toLocaleString(undefined, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  });

// ===== Default Export: Combined utility object =====
const utils = {
  string: { capitalize, camelCase, kebabCase, truncate },
  array: { chunk, unique, groupBy, flatten },
  number: { clamp, lerp, randomInt, formatNumber }
};

export default utils;

// Usage:
// import utils from './utils/index.js';
// import { capitalize, chunk } from './utils/index.js';
```

---

### Exercise 17.3: Implement Dynamic Imports for Lazy Loading

**Difficulty:** Intermediate

**Problem:**
Create a module lazy-loading system that loads modules on demand and caches them after the first load. Implement error handling and timeout support.

**Solution:**

```javascript
// lazyLoader.js

const moduleCache = new Map();

/**
 * Dynamically import a module with caching and timeout
 */
export async function lazyLoad(modulePath, options = {}) {
  const { timeout = 10000, cache = true } = options;

  if (cache && moduleCache.has(modulePath)) {
    return moduleCache.get(modulePath);
  }

  const loadPromise = import(modulePath);

  const timeoutPromise = new Promise((_, reject) => {
    setTimeout(() => reject(new Error(`Timeout loading ${modulePath}`)), timeout);
  });

  try {
    const module = await Promise.race([loadPromise, timeoutPromise]);

    if (cache) {
      moduleCache.set(modulePath, module);
    }

    return module;
  } catch (error) {
    console.error(`Failed to load module ${modulePath}:`, error.message);
    throw error;
  }
}

/**
 * Preload a module without executing it
 */
export function preload(modulePath) {
  return import(/* webpackPrefetch: true */ modulePath);
}

/**
 * Create a lazy-loaded component wrapper
 */
export function createLazyComponent(loader) {
  let componentPromise = null;
  let Component = null;

  return {
    async render(props) {
      if (!Component) {
        if (!componentPromise) {
          componentPromise = loader();
        }
        const module = await componentPromise;
        Component = module.default || module;
      }
      return Component(props);
    },

    preload() {
      if (!componentPromise) {
        componentPromise = loader();
      }
      return componentPromise;
    }
  };
}

// Usage examples:
const lazyChart = createLazyComponent(() => import('./charts/HeavyChart.js'));
const lazyModal = createLazyComponent(() => import('./ui/Modal.js'));

// Route-based lazy loading
const routes = {
  '/dashboard': () => import('./pages/Dashboard.js'),
  '/settings': () => import('./pages/Settings.js'),
  '/profile': () => import('./pages/Profile.js')
};

async function loadRoute(path) {
  const loader = routes[path];
  if (!loader) throw new Error(`Route ${path} not found`);

  const module = await lazyLoad(path, { cache: false });
  return module.default;
}

// Clear cache when needed
export function clearCache() {
  moduleCache.clear();
}
```

---

### Exercise 17.4: Create a Simple Module Bundler Concept

**Difficulty:** Advanced

**Problem:**
Create a conceptual module bundler that reads a main entry file, resolves dependencies, and produces a single bundled output. Focus on the dependency resolution algorithm.

**Solution:**

```javascript
// simpleBundler.js

import fs from 'fs';
import path from 'path';

class ModuleBundler {
  constructor(entry, options = {}) {
    this.entry = entry;
    this.output = options.output || 'bundle.js';
    this.modules = new Map();
    this.resolved = new Set();
  }

  /**
   * Parse imports from source code
   */
  parseImports(source) {
    const importRegex = /(?:import\s+.*?\s+from\s+['"](.+?)['"]|require\s*\(\s*['"](.+?)['"]\s*\))/g;
    const imports = [];
    let match;

    while ((match = importRegex.exec(source)) !== null) {
      imports.push(match[1] || match[2]);
    }

    return imports;
  }

  /**
   * Resolve module path
   */
  resolvePath(importPath, fromFile) {
    let resolved = path.resolve(path.dirname(fromFile), importPath);

    if (!path.extname(resolved)) {
      resolved += '.js';
    }

    if (!fs.existsSync(resolved)) {
      throw new Error(`Module not found: ${importPath} from ${fromFile}`);
    }

    return resolved;
  }

  /**
   * Build dependency graph
   */
  async buildGraph(filePath, depth = 0) {
    if (this.resolved.has(filePath)) return;
    this.resolved.add(filePath);

    const source = fs.readFileSync(filePath, 'utf-8');
    const imports = this.parseImports(source);

    const module = {
      id: filePath,
      source,
      dependencies: [],
      depth
    };

    for (const imp of imports) {
      const depPath = this.resolvePath(imp, filePath);
      module.dependencies.push(depPath);
      await this.buildGraph(depPath, depth + 1);
    }

    this.modules.set(filePath, module);
  }

  /**
   * Wrap module for bundling
   */
  wrapModule(module) {
    const id = JSON.stringify(module.id);
    return `
    ${id}: function(module, exports, require) {
      ${module.source}
    },`;
  }

  /**
   * Generate bundle
   */
  generate() {
    const moduleEntries = Array.from(this.modules.values())
      .map(m => this.wrapModule(m))
      .join('\n');

    return `
(function(modules) {
  const cache = {};

  function require(moduleId) {
    if (cache[moduleId]) return cache[moduleId].exports;

    const module = cache[moduleId] = { exports: {} };
    modules[moduleId].call(module.exports, module, module.exports, require);
    return module.exports;
  }

  return require(${JSON.stringify(this.entry)});
})({
  ${moduleEntries}
});
    `.trim();
  }

  /**
   * Bundle the project
   */
  async bundle() {
    await this.buildGraph(this.entry);
    const bundle = this.generate();

    fs.writeFileSync(this.output, bundle, 'utf-8');
    console.log(`Bundle created: ${this.output}`);
    console.log(`Modules included: ${this.modules.size}`);

    return bundle;
  }
}

// Usage
const bundler = new ModuleBundler('./src/index.js', {
  output: './dist/bundle.js'
});

// bundler.bundle();
```

---

## Chapter 18: Object-Oriented Programming

### Exercise 18.1: Create a Class Hierarchy (Animal -> Dog, Cat)

**Difficulty:** Beginner

**Problem:**
Create an `Animal` base class and derive `Dog` and `Cat` subclasses. Implement proper constructor chaining, method overriding, and use `super` appropriately.

**Solution:**

```javascript
class Animal {
  #name;
  #age;
  #sounds = [];

  constructor(name, age, sounds = []) {
    if (new.target === Animal) {
      throw new Error('Animal is abstract and cannot be instantiated directly');
    }
    this.#name = name;
    this.#age = age;
    this.#sounds = sounds;
  }

  get name() { return this.#name; }
  get age() { return this.#age; }

  speak() {
    return `${this.#name} says: ${this.#sounds[Math.floor(Math.random() * this.#sounds.length)]}`;
  }

  toString() {
    return `${this.constructor.name}(${this.#name}, age: ${this.#age})`;
  }

  inspect() {
    return `[${this.constructor.name}] ${this.#name} (${this.#age} years old)`;
  }
}

class Dog extends Animal {
  #breed;
  #tricks = [];

  constructor(name, age, breed, sounds = ['Woof!', 'Bark!']) {
    super(name, age, sounds);
    this.#breed = breed;
  }

  get breed() { return this.#breed; }

  learn(trick) {
    if (!this.#tricks.includes(trick)) {
      this.#tricks.push(trick);
    }
    return this;
  }

  perform(trick) {
    if (this.#tricks.includes(trick)) {
      return `${this.name} performs: ${trick}!`;
    }
    return `${this.name} doesn't know ${trick}`;
  }

  fetch(item) {
    return `${this.name} fetches the ${item}!`;
  }

  speak() {
    return `${this.name} barks: ${super.speak().split(': ')[1]}`;
  }

  toString() {
    return `${super.toString()} [Breed: ${this.#breed}]`;
  }
}

class Cat extends Animal {
  #indoor;
  #mood = 'content';

  constructor(name, age, indoor = true, sounds = ['Meow!', 'Purr!']) {
    super(name, age, sounds);
    this.#indoor = indoor;
  }

  get isIndoor() { return this.#indoor; }
  get mood() { return this.#mood; }

  pet() {
    this.#mood = 'happy';
    return `${this.name} purrs happily!`;
  }

  startle() {
    this.#mood = 'annoyed';
    return `${this.name} hisses and runs away!`;
  }

  speak() {
    const sound = this.#mood === 'annoyed' ? 'Hiss!' : super.speak().split(': ')[1];
    return `${this.name} (${this.#mood}): ${sound}`;
  }
}

// Test
const buddy = new Dog('Buddy', 5, 'Golden Retriever');
buddy.learn('sit').learn('shake').learn('roll over');

console.log(buddy.speak());          // Buddy barks: Woof!
console.log(buddy.perform('sit'));   // Buddy performs: sit!
console.log(buddy.fetch('ball'));    // Buddy fetches the ball!
console.log(buddy.toString());       // Dog(Buddy, age: 5) [Breed: Golden Retriever]

const whiskers = new Cat('Whiskers', 3);
console.log(whiskers.speak());       // Whiskers (content): Meow!
console.log(whiskers.pet());         // Whiskers purrs happily!
console.log(whiskers.startle());     // Whiskers hisses and runs away!
console.log(whiskers.speak());       // Whiskers (annoyed): Hiss!
```

---

### Exercise 18.2: Implement Singleton Pattern

**Difficulty:** Intermediate

**Problem:**
Implement a Singleton pattern for a database connection manager. Ensure only one instance can exist and provide methods for connecting, querying, and disconnecting.

**Solution:**

```javascript
class DatabaseConnection {
  #connection = null;
  #config;
  static #instance = null;

  constructor(config) {
    if (DatabaseConnection.#instance) {
      throw new Error('Use DatabaseConnection.getInstance() instead of new');
    }

    this.#config = config;
    this.#connected = false;
    DatabaseConnection.#instance = this;
  }

  static getInstance(config = {}) {
    if (!DatabaseConnection.#instance) {
      DatabaseConnection.#instance = new DatabaseConnection(config);
    }
    return DatabaseConnection.#instance;
  }

  static resetInstance() {
    DatabaseConnection.#instance = null;
  }

  async connect() {
    if (this.#connected) {
      console.log('Already connected');
      return;
    }

    console.log(`Connecting to ${this.#config.host}:${this.#config.port}...`);
    this.#connection = {
      id: Math.random().toString(36).substr(2, 9),
      connectedAt: new Date()
    };
    this.#connected = true;
    console.log('Connected!');
  }

  async query(sql, params = []) {
    if (!this.#connected) {
      throw new Error('Not connected to database');
    }

    console.log(`Executing: ${sql}`, params);
    return { rows: [], affectedRows: 0, connectionId: this.#connection.id };
  }

  async disconnect() {
    if (!this.#connected) return;

    console.log('Disconnecting...');
    this.#connection = null;
    this.#connected = false;
    console.log('Disconnected');
  }

  get isConnected() {
    return this.#connected;
  }

  get connectionInfo() {
    if (!this.#connection) return null;
    return { id: this.#connection.id, connectedAt: this.#connection.connectedAt };
  }
}

// Alternative: Class-based singleton without static
class Logger {
  static #instance;
  #logs = [];

  constructor() {
    if (Logger.#instance) {
      return Logger.#instance;
    }
    Logger.#instance = this;
  }

  log(message, level = 'info') {
    const entry = { timestamp: new Date(), level, message };
    this.#logs.push(entry);
    console.log(`[${level.toUpperCase()}] ${message}`);
  }

  getLogs(level) {
    if (level) return this.#logs.filter(l => l.level === level);
    return [...this.#logs];
  }

  clear() {
    this.#logs = [];
  }
}

// Test
const config = { host: 'localhost', port: 5432, database: 'mydb' };

const db1 = DatabaseConnection.getInstance(config);
const db2 = DatabaseConnection.getInstance();

console.log(db1 === db2); // true

await db1.connect();
console.log(db1.isConnected); // true

const result = await db1.query('SELECT * FROM users');
console.log(result);

await db1.disconnect();

// Logger singleton test
const logger1 = new Logger();
const logger2 = new Logger();
console.log(logger1 === logger2); // true

logger1.log('Application started');
logger1.log('Error occurred', 'error');
console.log(logger1.getLogs()); // All logs
console.log(logger1.getLogs('error')); // Only errors
```

---

### Exercise 18.3: Build a Factory for Creating UI Elements

**Difficulty:** Intermediate

**Problem:**
Create a Factory pattern implementation for building UI elements. The factory should create different types of elements (Button, Input, Card) with consistent interfaces.

**Solution:**

```javascript
// Base UI Element
class UIElement {
  #children = [];
  #attributes = {};

  constructor(type, options = {}) {
    this.type = type;
    this.id = options.id || this.#generateId();
    this.className = options.className || '';
    this.textContent = options.textContent || '';
  }

  #generateId() {
    return `${this.type}_${Math.random().toString(36).substr(2, 9)}`;
  }

  setAttribute(key, value) {
    this.#attributes[key] = value;
    return this;
  }

  getAttribute(key) {
    return this.#attributes[key];
  }

  addChild(child) {
    this.#children.push(child);
    return this;
  }

  render() {
    const attrs = Object.entries(this.#attributes)
      .map(([key, value]) => `${key}="${value}"`)
      .join(' ');

    const children = this.#children
      .map(child => child.render ? child.render() : child)
      .join('\n');

    return `<${this.type} id="${this.id}" class="${this.className}" ${attrs}>
      ${this.textContent}${children}
    </${this.type}>`;
  }
}

// Button Element
class Button extends UIElement {
  #variant;
  #onClick;

  constructor(options = {}) {
    super('button', options);
    this.#variant = options.variant || 'primary';
    this.#onClick = options.onClick || null;
    this.setAttribute('data-variant', this.#variant);
  }

  setVariant(variant) {
    this.#variant = variant;
    this.setAttribute('data-variant', variant);
    return this;
  }

  onClick(handler) {
    this.#onClick = handler;
    return this;
  }

  render() {
    const base = super.render();
    return base.replace('class="', `class="btn btn-${this.#variant} `);
  }
}

// Input Element
class Input extends UIElement {
  #inputType;
  #value;
  #placeholder;
  #validation;

  constructor(options = {}) {
    super('input', options);
    this.#inputType = options.inputType || 'text';
    this.#value = options.value || '';
    this.#placeholder = options.placeholder || '';
    this.#validation = options.validation || null;

    this.setAttribute('type', this.#inputType);
    this.setAttribute('value', this.#value);
    this.setAttribute('placeholder', this.#placeholder);
  }

  setValue(value) {
    if (this.#validation && !this.#validation(value)) {
      throw new Error(`Validation failed for value: ${value}`);
    }
    this.#value = value;
    this.setAttribute('value', value);
    return this;
  }

  render() {
    return super.render().replace('>', ' />');
  }
}

// Card Element
class Card extends UIElement {
  #title;
  #footer;

  constructor(options = {}) {
    super('div', options);
    this.#title = options.title || '';
    this.#footer = options.footer || '';
    this.className = `card ${options.className || ''}`.trim();
  }

  setTitle(title) {
    this.#title = title;
    return this;
  }

  setFooter(footer) {
    this.#footer = footer;
    return this;
  }

  render() {
    const header = this.#title ? `<div class="card-header">${this.#title}</div>` : '';
    const body = `<div class="card-body">${this.textContent}</div>`;
    const footer = this.#footer ? `<div class="card-footer">${this.#footer}</div>` : '';
    return `<div id="${this.id}" class="${this.className}">
      ${header}${body}${footer}
    </div>`;
  }
}

// Factory
class UIElementFactory {
  static create(type, options) {
    const elements = { Button, Input, Card };

    const ElementClass = elements[type];
    if (!ElementClass) {
      throw new Error(`Unknown element type: ${type}`);
    }

    return new ElementClass(options);
  }

  static createBatch(configs) {
    return configs.map(({ type, options }) => this.create(type, options));
  }
}

// Usage
const submitButton = UIElementFactory.create('Button', {
  textContent: 'Submit',
  variant: 'success',
  className: 'mt-3'
});

const emailInput = UIElementFactory.create('Input', {
  inputType: 'email',
  placeholder: 'Enter your email',
  validation: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)
});

const userCard = UIElementFactory.create('Card', {
  title: 'User Profile',
  textContent: 'Welcome, John!',
  footer: 'Last login: Today'
});

console.log(submitButton.render());
console.log(emailInput.render());
console.log(userCard.render());
```

---

### Exercise 18.4: Implement Observer Pattern

**Difficulty:** Intermediate

**Problem:**
Implement the Observer pattern for a event system that supports subscribing, unsubscribing, and emitting events with wildcard support.

**Solution:**

```javascript
class EventEmitter {
  #listeners = new Map();
  #onceListeners = new Map();
  #maxListeners = 10;

  on(event, callback, options = {}) {
    this.#validateEvent(event);
    this.#addListener(this.#listeners, event, callback, options);

    if (!options.persistent) {
      const count = this.#getListenerCount(event);
      if (count > this.#maxListeners) {
        console.warn(`Max listeners (${this.#maxListeners}) exceeded for "${event}"`);
      }
    }

    return () => this.off(event, callback);
  }

  once(event, callback) {
    const wrapper = (...args) => {
      this.off(event, wrapper);
      callback(...args);
    };

    this.#addListener(this.#onceListeners, event, wrapper);
    return () => this.off(event, wrapper);
  }

  off(event, callback) {
    if (this.#listeners.has(event)) {
      const listeners = this.#listeners.get(event);
      const filtered = listeners.filter(cb => cb !== callback && cb._original !== callback);

      if (filtered.length === 0) {
        this.#listeners.delete(event);
      } else {
        this.#listeners.set(event, filtered);
      }
    }

    if (this.#onceListeners.has(event)) {
      const listeners = this.#onceListeners.get(event);
      const filtered = listeners.filter(cb => cb !== callback);
      if (filtered.length === 0) {
        this.#onceListeners.delete(event);
      } else {
        this.#onceListeners.set(event, filtered);
      }
    }
  }

  emit(event, ...args) {
    const emitted = [];

    // Exact match
    if (this.#listeners.has(event)) {
      this.#listeners.get(event).forEach(cb => {
        cb(...args);
        emitted.push(event);
      });
    }

    // Once listeners
    if (this.#onceListeners.has(event)) {
      const listeners = [...this.#onceListeners.get(event)];
      this.#onceListeners.delete(event);
      listeners.forEach(cb => {
        cb(...args);
        emitted.push(event);
      });
    }

    // Wildcard matching (e.g., 'user.*' matches 'user.created')
    if (event.includes('.')) {
      const wildcardEvent = event.replace(/[^.]+$/, '*');
      if (this.#listeners.has(wildcardEvent)) {
        this.#listeners.get(wildcardEvent).forEach(cb => {
          cb(event, ...args);
          emitted.push(wildcardEvent);
        });
      }
    }

    return emitted.length > 0;
  }

  listeners(event) {
    const regular = this.#listeners.get(event) || [];
    const once = this.#onceListeners.get(event) || [];
    return [...regular, ...once];
  }

  listenerCount(event) {
    return this.listeners(event).length;
  }

  removeAllListeners(event) {
    if (event) {
      this.#listeners.delete(event);
      this.#onceListeners.delete(event);
    } else {
      this.#listeners.clear();
      this.#onceListeners.clear();
    }
  }

  setMaxListeners(n) {
    this.#maxListeners = n;
    return this;
  }

  #addListener(store, event, callback, options = {}) {
    if (!store.has(event)) {
      store.set(event, []);
    }
    store.get(event).push(callback);
  }

  #validateEvent(event) {
    if (typeof event !== 'string') {
      throw new TypeError('Event must be a string');
    }
  }

  #getListenerCount(event) {
    return this.listenerCount(event);
  }
}

// Usage
const emitter = new EventEmitter();

// Subscribe
const unsub = emitter.on('user.created', (user) => {
  console.log('User created:', user);
});

emitter.on('user.*', (eventType, data) => {
  console.log(`Event ${eventType} occurred:`, data);
});

// Once listener
emitter.once('app.ready', () => {
  console.log('App is ready!');
});

// Emit events
emitter.emit('user.created', { id: 1, name: 'John' });
emitzer.emit('user.updated', { id: 1, name: 'Jane' });
emitter.emit('app.ready');  // Fires once
emitter.emit('app.ready');  // Won't fire

// Unsubscribe
unsub();
emitter.emit('user.created', { id: 2 }); // Won't log
```

---

### Exercise 18.5: Create a Decorator for Logging

**Difficulty:** Intermediate

**Problem:**
Create a decorator system that adds logging, timing, and caching functionality to methods. Implement both class-based and functional decorator approaches.

**Solution:**

```javascript
// Functional Decorator Approach
function log(target, name, descriptor) {
  const original = descriptor.value;

  descriptor.value = function (...args) {
    console.log(`Calling ${name} with args:`, args);
    const result = original.apply(this, args);
    console.log(`${name} returned:`, result);
    return result;
  };

  return descriptor;
}

function timing(target, name, descriptor) {
  const original = descriptor.value;

  descriptor.value = function (...args) {
    console.time(name);
    const result = original.apply(this, args);
    console.timeEnd(name);
    return result;
  };

  return descriptor;
}

function memoize(target, name, descriptor) {
  const original = descriptor.value;
  const cache = new Map();

  descriptor.value = function (...args) {
    const key = JSON.stringify(args);
    if (cache.has(key)) {
      console.log(`Cache hit for ${name}`);
      return cache.get(key);
    }

    const result = original.apply(this, args);
    cache.set(key, result);
    return result;
  };

  return descriptor;
}

// Class-based Decorator System
class Decorator {
  static log(fn) {
    return function (...args) {
      console.log(`Calling ${fn.name || 'anonymous'} with args:`, args);
      const result = fn.apply(this, args);
      console.log(`${fn.name || 'anonymous'} returned:`, result);
      return result;
    };
  }

  static timing(fn) {
    return function (...args) {
      const start = performance.now();
      const result = fn.apply(this, args);
      const end = performance.now();
      console.log(`${fn.name || 'anonymous'} took ${(end - start).toFixed(2)}ms`);
      return result;
    };
  }

  static memoize(fn) {
    const cache = new Map();

    return function (...args) {
      const key = JSON.stringify(args);
      if (cache.has(key)) {
        return cache.get(key);
      }

      const result = fn.apply(this, args);
      cache.set(key, result);
      return result;
    };
  }

  static debounce(fn, delay) {
    let timeoutId;

    return function (...args) {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => fn.apply(this, args), delay);
    };
  }

  static throttle(fn, limit) {
    let inThrottle;

    return function (...args) {
      if (!inThrottle) {
        fn.apply(this, args);
        inThrottle = true;
        setTimeout(() => inThrottle = false, limit);
      }
    };
  }

  static retry(fn, attempts = 3) {
    return async function (...args) {
      for (let i = 0; i < attempts; i++) {
        try {
          return await fn.apply(this, args);
        } catch (error) {
          console.log(`Attempt ${i + 1} failed:`, error.message);
          if (i === attempts - 1) throw error;
          await new Promise(r => setTimeout(r, 1000 * (i + 1)));
        }
      }
    };
  }
}

// Usage Examples
class Calculator {
  @log
  add(a, b) {
    return a + b;
  }

  @timing
  @memoize
  fibonacci(n) {
    if (n <= 1) return n;
    return this.fibonacci(n - 1) + this.fibonacci(n - 2);
  }
}

const calc = new Calculator();
calc.add(2, 3);  // Logs call and return
calc.fibonacci(30); // Cached and timed

// Functional approach
class UserService {
  async fetchUser(id) {
    const response = await fetch(`/api/users/${id}`);
    return response.json();
  }
}

const userService = new UserService();
const debouncedFetch = Decorator.debounce(
  (id) => userService.fetchUser(id),
  300
);

const throttledLog = Decorator.throttle(
  (message) => console.log(message),
  1000
);
```

---

## Chapter 19: Functional Programming

### Exercise 19.1: Implement pipe() and compose() Functions

**Difficulty:** Beginner

**Problem:**
Implement `pipe()` and `compose()` functions that combine multiple functions into a single function. `pipe()` applies functions left-to-right, while `compose()` applies them right-to-left.

**Solution:**

```javascript
// pipe: left-to-right composition
function pipe(...fns) {
  return function (input) {
    return fns.reduce((acc, fn) => fn(acc), input);
  };
}

// compose: right-to-left composition
function compose(...fns) {
  return function (input) {
    return fns.reduceRight((acc, fn) => fn(acc), input);
  };
}

// Async versions
async function pipeAsync(...fns) {
  return async function (input) {
    let result = input;
    for (const fn of fns) {
      result = await fn(result);
    }
    return result;
  };
}

async function composeAsync(...fns) {
  return async function (input) {
    let result = input;
    for (const fn of [...fns].reverse()) {
      result = await fn(result);
    }
    return result;
  };
}

// Utility functions for composition
const add = (x) => (y) => x + y;
const multiply = (x) => (y) => x * y;
const subtract = (x) => (y) => y - x;
const divide = (x) => (y) => y / x;

const toUpperCase = (s) => s.toUpperCase();
const exclaim = (s) => s + '!';
const repeat = (s) => s + ' ' + s;

// Usage
const add5 = add(5);
const multiplyBy3 = multiply(3);
const subtract2 = subtract(2);

const transform = pipe(
  add5,
  multiplyBy3,
  subtract2,
  String
);

console.log(transform(10)); // "29" -> (10+5)*3-2 = 43... wait let me recalc
// (10+5) = 15, 15*3 = 45, 45-2 = 43 -> "43"

const shout = compose(
  exclaim,
  toUpperCase,
  repeat
);

console.log(shout('hello')); // "HELLO HELLO!"

// Practical example: data transformation pipeline
const users = [
  { name: 'john', age: 25, active: true },
  { name: 'jane', age: 30, active: false },
  { name: 'bob', age: 35, active: true },
  { name: 'alice', age: 28, active: true }
];

const processUsers = pipe(
  (users) => users.filter(u => u.active),
  (users) => users.map(u => ({ ...u, name: u.name.toUpperCase() })),
  (users) => users.sort((a, b) => a.age - b.age),
  (users) => users.map(u => `${u.name} (${u.age})`)
);

console.log(processUsers(users));
// ['JOHN (25)', 'ALICE (28)', 'BOB (35)']
```

---

### Exercise 19.2: Create a memoize() Function

**Difficulty:** Intermediate

**Problem:**
Create a `memoize()` function that caches the results of function calls. Support custom cache keys, TTL (time-to-live), and cache size limits.

**Solution:**

```javascript
function memoize(fn, options = {}) {
  const {
    maxSize = Infinity,
    ttl = Infinity,
    keyFn = (...args) => JSON.stringify(args),
    onCache = null,
    onHit = null,
    onMiss = null
  } = options;

  const cache = new Map();
  const timestamps = new Map();

  function memoized(...args) {
    const key = keyFn(...args);

    if (cache.has(key)) {
      const timestamp = timestamps.get(key);

      if (ttl === Infinity || Date.now() - timestamp < ttl) {
        if (onHit) onHit(key);
        return cache.get(key);
      }

      cache.delete(key);
      timestamps.delete(key);
    }

    const result = fn.apply(this, args);

    cache.set(key, result);
    timestamps.set(key, Date.now());

    // Evict oldest if over max size
    if (cache.size > maxSize) {
      const oldestKey = cache.keys().next().value;
      cache.delete(oldestKey);
      timestamps.delete(oldestKey);
    }

    if (onCache) onCache(key);
    if (onMiss) onMiss(key);

    return result;
  }

  memoized.cache = cache;
  memoized.clear = () => {
    cache.clear();
    timestamps.clear();
  };
  memoized.delete = (key) => {
    cache.delete(key);
    timestamps.delete(key);
  };
  memoized.has = (key) => cache.has(key);
  memoized.size = () => cache.size;

  return memoized;
}

// Advanced memoize with WeakRef-like behavior
function memoizeWeak(fn) {
  const cache = new WeakMap();
  const refs = new Map();

  return function (...args) {
    const key = args[0];

    if (cache.has(key)) {
      return cache.get(key);
    }

    const result = fn.apply(this, args);
    cache.set(key, result);

    // Track for cleanup
    const refId = Math.random();
    refs.set(refId, new WeakRef({ key }));

    return result;
  };
}

// Usage
const expensiveCalc = memoize((n) => {
  console.log(`Computing for ${n}...`);
  let result = 0;
  for (let i = 0; i < n * 1000000; i++) {
    result += Math.sqrt(i);
  }
  return result;
}, {
  maxSize: 100,
  ttl: 60000, // 1 minute
  onHit: (key) => console.log(`Cache hit: ${key}`),
  onMiss: (key) => console.log(`Cache miss: ${key}`)
});

console.time('First call');
expensiveCalc(1000);
console.timeEnd('First call');

console.time('Second call (cached)');
expensiveCalc(1000);
console.timeEnd('Second call (cached)');

// Cache info
console.log('Cache size:', expensiveCalc.size());
expensiveCalc.clear();
```

---

### Exercise 19.3: Implement debounce and throttle

**Difficulty:** Intermediate

**Problem:**
Implement both debounce and throttle functions with leading/trailing edge options.

**Solution:**

```javascript
// Debounce: delays execution until after wait ms of inactivity
function debounce(fn, wait, options = {}) {
  const { leading = false, trailing = true, maxWait } = options;

  let timeoutId;
  let lastArgs;
  let lastCallTime = 0;
  let lastInvokeTime = 0;

  function invokeFunc(time) {
    const args = lastArgs;
    lastArgs = null;
    lastInvokeTime = time;
    return fn.apply(this, args);
  }

  function startTimer(pendingTimer, wait, time) {
    return setTimeout(pendingTimer, wait - (time - lastCallTime));
  }

  function remainingWait(time) {
    const timeSinceLastCall = time - lastCallTime;
    const timeSinceLastInvoke = time - lastInvokeTime;
    const timeWaiting = wait - timeSinceLastCall;

    return maxWait !== undefined
      ? Math.min(timeWaiting, maxWait - timeSinceLastInvoke)
      : timeWaiting;
  }

  function timerExpired() {
    const time = Date.now();
    if (shouldInvoke(time)) {
      return trailingEdge(time);
    }
    timeoutId = startTimer(timerExpired, remainingWait(time), time);
  }

  function shouldInvoke(time) {
    const timeSinceLastCall = time - lastCallTime;
    const timeSinceLastInvoke = time - lastInvokeTime;

    return (
      lastCallTime === 0 ||
      timeSinceLastCall >= wait ||
      timeSinceLastInvoke >= wait ||
      (maxWait !== undefined && timeSinceLastInvoke >= maxWait)
    );
  }

  function trailingEdge(time) {
    timeoutId = null;
    if (trailing && lastArgs) {
      return invokeFunc(time);
    }
    lastArgs = null;
    return undefined;
  }

  function cancel() {
    if (timeoutId !== null) {
      clearTimeout(timeoutId);
      timeoutId = null;
    }
    lastCallTime = 0;
    lastInvokeTime = 0;
    lastArgs = null;
  }

  function flush() {
    return timeoutId === null ? undefined : trailingEdge(Date.now());
  }

  function debounced(...args) {
    const time = Date.now();
    const isInvoking = shouldInvoke(time);

    lastArgs = args;
    lastCallTime = time;

    if (isInvoking && timeoutId === null && leading) {
      return invokeFunc(time);
    }

    if (timeoutId === null) {
      timeoutId = startTimer(timerExpired, wait, time);
    }

    return undefined;
  }

  debounced.cancel = cancel;
  debounced.flush = flush;

  return debounced;
}

// Throttle: limits execution to at most once per wait ms
function throttle(fn, wait, options = {}) {
  const { leading = true, trailing = true } = options;

  return debounce(fn, wait, {
    leading,
    trailing,
    maxWait: wait
  });
}

// Usage
function handleScroll(event) {
  console.log('Scroll event at:', Date.now());
}

function handleResize(width, height) {
  console.log(`Window resized to ${width}x${height}`);
}

function search(query) {
  console.log('Searching for:', query);
}

// Debounced search (300ms delay, trailing edge)
const debouncedSearch = debounce(search, 300);

// Throttled scroll (once per 200ms)
const throttledScroll = throttle(handleScroll, 200, {
  leading: true,
  trailing: false
});

// Resize with both edges
const debouncedResize = debounce(handleResize, 250, {
  leading: true,
  trailing: true
});

// Event listeners
document.addEventListener('scroll', throttledScroll);
window.addEventListener('resize', (e) => debouncedResize(e.target.innerWidth, e.target.innerHeight));

// Cancel if needed
// debouncedSearch.cancel();
// throttledScroll.flush();
```

---

### Exercise 19.4: Convert Imperative Code to Declarative

**Difficulty:** Intermediate

**Problem:**
Convert the following imperative code to declarative functional style, eliminating all mutable state and loops.

**Solution:**

```javascript
// Imperative code to convert:
// function processSalesData(salesData) {
//   let totalRevenue = 0;
//   const productCounts = {};
//   const highValueSales = [];
//   const monthlyTotals = {};
//
//   for (let i = 0; i < salesData.length; i++) {
//     const sale = salesData[i];
//     const revenue = sale.price * sale.quantity;
//     totalRevenue += revenue;
//
//     if (!productCounts[sale.product]) {
//       productCounts[sale.product] = 0;
//     }
//     productCounts[sale.product] += sale.quantity;
//
//     if (revenue > 1000) {
//       highValueSales.push({
//         ...sale,
//         revenue,
//         category: revenue > 5000 ? 'premium' : 'high'
//       });
//     }
//
//     const month = sale.date.substring(0, 7);
//     if (!monthlyTotals[month]) {
//       monthlyTotals[month] = 0;
//     }
//     monthlyTotals[month] += revenue;
//   }
//
//   return { totalRevenue, productCounts, highValueSales, monthlyTotals };
// }

// Declarative version:
const processSalesData = (salesData) => {
  const calculateRevenue = (sale) => ({
    ...sale,
    revenue: sale.price * sale.quantity
  });

  const categorizeSale = (sale) => ({
    ...sale,
    category: sale.revenue > 5000 ? 'premium' : sale.revenue > 1000 ? 'high' : 'normal'
  });

  const extractMonth = (sale) => sale.date.substring(0, 7);

  const salesWithRevenue = salesData.map(calculateRevenue);

  const totalRevenue = salesWithRevenue
    .reduce((sum, sale) => sum + sale.revenue, 0);

  const productCounts = salesWithRevenue
    .reduce((counts, sale) => ({
      ...counts,
      [sale.product]: (counts[sale.product] || 0) + sale.quantity
    }), {});

  const highValueSales = salesWithRevenue
    .filter(sale => sale.revenue > 1000)
    .map(categorizeSale);

  const monthlyTotals = salesWithRevenue
    .reduce((totals, sale) => ({
      ...totals,
      [extractMonth(sale)]: (totals[extractMonth(sale)] || 0) + sale.revenue
    }), {});

  return { totalRevenue, productCounts, highValueSales, monthlyTotals };
};

// Additional declarative conversions
const declarativeUtils = {
  // Find all users older than 18
  findAdults: (users) => users.filter(user => user.age >= 18),

  // Get unique tags from posts
  getUniqueTags: (posts) =>
    [...new Set(posts.flatMap(post => post.tags))],

  // Group items by key
  groupBy: (items, keyFn) =>
    items.reduce((groups, item) => {
      const key = keyFn(item);
      return { ...groups, [key]: [...(groups[key] || []), item] };
    }, {}),

  // Chunk array into groups of size n
  chunk: (arr, size) =>
    Array.from({ length: Math.ceil(arr.length / size) }, (_, i) =>
      arr.slice(i * size, (i + 1) * size)
    ),

  // Flatten nested array
  flatten: (arr) => arr.reduce((acc, val) =>
    Array.isArray(val) ? [...acc, ...declarativeUtils.flatten(val)] : [...acc, val], []
  ),

  // Object from pairs
  fromPairs: (pairs) =>
    pairs.reduce((obj, [key, value]) => ({ ...obj, [key]: value }), {}),

  // Deep clone
  deepClone: (obj) => JSON.parse(JSON.stringify(obj)),

  // Pipe with error handling
  pipeSafe: (...fns) => (input) =>
    fns.reduce((acc, fn) => {
      try {
        return fn(acc);
      } catch (error) {
        throw new Error(`Error in pipe at ${fn.name}: ${error.message}`);
      }
    }, input)
};

// Usage
const salesData = [
  { product: 'Widget', price: 25, quantity: 10, date: '2024-01-15' },
  { product: 'Gadget', price: 150, quantity: 5, date: '2024-01-20' },
  { product: 'Widget', price: 25, quantity: 20, date: '2024-02-10' }
];

const result = processSalesData(salesData);
console.log(result);
```

---

### Exercise 19.5: Build a Simple Lens Implementation

**Difficulty:** Advanced

**Problem:**
Implement a simple lens system for functional updates of nested data structures. A lens focuses on a particular part of a data structure and allows getting and setting without mutating the original.

**Solution:**

```javascript
// Lens: a pair of getter and setter functions
const Lens = {
  create: (getter, setter) => ({
    get: getter,
    set: setter,
    over: (fn, obj) => setter(fn(getter(obj)), obj),
    compose: (other) => Lens.compose(Lens.create(getter, setter), other)
  }),

  prop: (key) => Lens.create(
    (obj) => obj[key],
    (value, obj) => ({ ...obj, [key]: value })
  ),

  lensPath: (path) => path.reduce(
    (lens, key) => Lens.compose(lens, Lens.prop(key)),
    Lens.create((obj) => obj, (obj) => obj)
  ),

  compose: (outer, inner) => Lens.create(
    (obj) => inner.get(outer.get(obj)),
    (value, obj) => outer.set(inner.set(value, outer.get(obj)), obj)
  ),

  value: (targetValue) => Lens.create(
    (obj) => obj === targetValue,
    (_, obj) => targetValue
  ),

  index: (i) => Lens.create(
    (arr) => arr[i],
    (value, arr) => [...arr.slice(0, i), value, ...arr.slice(i + 1)]
  ),

  filtered: (predicate) => Lens.create(
    (arr) => arr.filter(predicate),
    (newItems, arr) => [...arr.filter(item => !predicate(item)), ...newItems]
  ),

  nullable: (defaultValue) => Lens.create(
    (obj) => obj ?? defaultValue,
    (value) => value
  )
};

// Utility functions
const view = (lens, obj) => lens.get(obj);
const set = (lens, value, obj) => lens.set(value, obj);
const over = (lens, fn, obj) => lens.over(fn, obj);

// Usage examples
const user = {
  name: 'John',
  address: {
    street: '123 Main St',
    city: 'Portland',
    state: 'OR',
    zip: '97201'
  },
  orders: [
    { id: 1, product: 'Widget', quantity: 5, price: 25 },
    { id: 2, product: 'Gadget', quantity: 2, price: 100 }
  ],
  settings: {
    theme: 'dark',
    notifications: null
  }
};

// Create lenses
const nameLens = Lens.prop('name');
const addressLens = Lens.prop('address');
const cityLens = Lens.compose(addressLens, Lens.prop('city'));
const zipLens = Lens.compose(addressLens, Lens.prop('zip'));
const themeLens = Lens.compose(Lens.prop('settings'), Lens.prop('theme'));
const firstOrderLens = Lens.compose(Lens.prop('orders'), Lens.index(0));

// Get values
console.log(view(nameLens, user));           // 'John'
console.log(view(cityLens, user));           // 'Portland'
console.log(view(themeLens, user));          // 'dark'
console.log(view(firstOrderLens, user));     // { id: 1, product: 'Widget', ... }

// Set values (creates new object, original unchanged)
const updatedUser = set(nameLens, 'Jane', user);
console.log(updatedUser.name);              // 'Jane'
console.log(user.name);                     // 'John' (unchanged)

const updatedCity = set(cityLens, 'Seattle', user);
console.log(updatedCity.address.city);      // 'Seattle'
console.log(user.address.city);             // 'Portland' (unchanged)

// Transform with over
const lowerCaseCity = over(cityLens, (city) => city.toLowerCase());
console.log(view(cityLens, lowerCaseCity)); // 'portland'

// Complex nested update
const addQuantity = (amount, item) => ({
  ...item,
  quantity: item.quantity + amount
});

const updatedFirstOrder = over(firstOrderLens, (order) => addQuantity(3, order));
console.log(view(firstOrderLens, updatedFirstOrder).quantity); // 8

// Lens for arrays
const numbersLens = Lens.prop('numbers');
const evenNumbers = Lens.compose(numbersLens, Lens.filtered(n => n % 2 === 0));

const data = { numbers: [1, 2, 3, 4, 5, 6] };
console.log(view(evenNumbers, data));        // [2, 4, 6]
```

---

## Chapter 20-21: Iterators & Design Patterns

### Exercise 20.1: Create a Custom Iterable Object

**Difficulty:** Intermediate

**Problem:**
Create a `Range` class that is iterable and supports various iteration modes: forward, backward, step-by-step, and filtered iteration using Symbol.iterator and generator methods.

**Solution:**

```javascript
class Range {
  #start;
  #end;
  #step;

  constructor(start, end, step = 1) {
    this.#start = start;
    this.#end = end;
    this.#step = step;
  }

  get start() { return this.#start; }
  get end() { return this.#end; }
  get step() { return this.#step; }

  // Default iterator (forward)
  [Symbol.iterator]() {
    let current = this.#start;
    const end = this.#end;
    const step = this.#step;

    return {
      next() {
        if (current <= end) {
          const value = current;
          current += step;
          return { value, done: false };
        }
        return { done: true };
      }
    };
  }

  // Reverse iterator
  reverse() {
    const self = this;
    return {
      [Symbol.iterator]() {
        let current = self.#end;
        const start = self.#start;
        const step = self.#step;

        return {
          next() {
            if (current >= start) {
              const value = current;
              current -= step;
              return { value, done: false };
            }
            return { done: true };
          }
        };
      }
    };
  }

  // Filter iterator
  filter(predicate) {
    const self = this;
    return {
      [Symbol.iterator]() {
        const iterator = self[Symbol.iterator]();

        return {
          next() {
            let result;
            do {
              result = iterator.next();
              if (result.done) return result;
            } while (!predicate(result.value));

            return result;
          }
        };
      }
    };
  }

  // Map iterator
  map(fn) {
    const self = this;
    return {
      [Symbol.iterator]() {
        const iterator = self[Symbol.iterator]();

        return {
          next() {
            const result = iterator.next();
            if (result.done) return result;
            return { value: fn(result.value), done: false };
          }
        };
      }
    };
  }

  // Take first n elements
  take(n) {
    const self = this;
    return {
      [Symbol.iterator]() {
        const iterator = self[Symbol.iterator]();
        let count = 0;

        return {
          next() {
            if (count >= n) return { done: true };
            count++;
            return iterator.next();
          }
        };
      }
    };
  }

  // Skip first n elements
  skip(n) {
    const self = this;
    return {
      [Symbol.iterator]() {
        const iterator = self[Symbol.iterator]();
        let skipped = 0;

        return {
          next() {
            while (skipped < n) {
              const result = iterator.next();
              if (result.done) return result;
              skipped++;
            }
            return iterator.next();
          }
        };
      }
    };
  }

  // Convert to array
  toArray() {
    return [...this];
  }

  // Reduce
  reduce(fn, initial) {
    let accumulator = initial;
    for (const value of this) {
      accumulator = fn(accumulator, value);
    }
    return accumulator;
  }

  // Static factory methods
  static from(iterable) {
    return new Range(...iterable);
  }

  static count(start = 0, step = 1) {
    let current = start;
    return {
      [Symbol.iterator]() {
        return {
          next() {
            const value = current;
            current += step;
            return { value, done: false };
          }
        };
      }
    };
  }
}

// Usage
const range = new Range(1, 10);
console.log([...range]);                  // [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
console.log([...range.reverse()]);        // [10, 9, 8, 7, 6, 5, 4, 3, 2, 1]

const evens = range.filter(n => n % 2 === 0);
console.log([...evens]);                  // [2, 4, 6, 8, 10]

const doubled = range.map(n => n * 2);
console.log([...doubled]);                // [2, 4, 6, 8, 10, 12, 14, 16, 18, 20]

console.log([...range.take(5)]);          // [1, 2, 3, 4, 5]
console.log([...range.skip(7)]);          // [8, 9, 10]

// Chaining
const result = range
  .filter(n => n > 3)
  .map(n => n * 10)
  .take(3);

console.log([...result]);                 // [40, 50, 60]

// Infinite range
const naturals = Range.count(1);
console.log([...naturals.take(10)]);      // [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]

// Sum using reduce
const sum = new Range(1, 100).reduce((acc, n) => acc + n, 0);
console.log(sum);                         // 5050
```

---

### Exercise 20.2: Implement a Generator-Based State Machine

**Difficulty:** Advanced

**Problem:**
Implement a state machine using generators that can transition between states, emit events on transitions, and support async state entry/exit actions.

**Solution:**

```javascript
class StateMachine {
  #current;
  #states;
  #history = [];
  #listeners = [];

  constructor(config) {
    this.#states = config.states;
    this.#current = config.initial;

    if (this.#states[this.#current]?.onEntry) {
      this.#states[this.#current].onEntry();
    }
  }

  get state() {
    return this.#current;
  }

  get history() {
    return [...this.#history];
  }

  *transitions() {
    const stateNames = Object.keys(this.#states);

    for (const name of stateNames) {
      const state = this.#states[name];

      if (state.transitions) {
        for (const [event, target] of Object.entries(state.transitions)) {
          yield { from: name, event, to: target };
        }
      }
    }
  }

  async send(event, payload = null) {
    const currentState = this.#states[this.#current];

    if (!currentState?.transitions?.[event]) {
      console.warn(`No transition for event "${event}" in state "${this.#current}"`);
      return false;
    }

    const targetState = currentState.transitions[event];

    // Exit current state
    if (currentState.onExit) {
      await currentState.onExit();
    }

    this.#history.push({
      from: this.#current,
      event,
      to: targetState,
      timestamp: Date.now()
    });

    this.#current = targetState;

    // Enter new state
    const newState = this.#states[targetState];
    if (newState?.onEntry) {
      await newState.onEntry(payload);
    }

    // Notify listeners
    this.#notifyListeners({ from: this.#history.at(-1).from, event, to: targetState });

    return true;
  }

  onTransition(listener) {
    this.#listeners.push(listener);
    return () => {
      this.#listeners = this.#listeners.filter(l => l !== listener);
    };
  }

  #notifyListeners(transition) {
    this.#listeners.forEach(listener => listener(transition));
  }

  *eventStream() {
    let transition;

    while (true) {
      transition = yield this.#current;
      if (transition === null) break;
    }
  }

  canTransition(event) {
    const currentState = this.#states[this.#current];
    return !!currentState?.transitions?.[event];
  }

  getAvailableEvents() {
    const currentState = this.#states[this.#current];
    return currentState?.transitions ? Object.keys(currentState.transitions) : [];
  }
}

// Usage: Traffic Light State Machine
const trafficLight = new StateMachine({
  initial: 'green',
  states: {
    green: {
      onEntry: () => console.log('🟢 Green light - Go!'),
      onExit: () => console.log('Exiting green state'),
      transitions: {
        TIMER: 'yellow',
        POWER_OFF: 'red'
      }
    },
    yellow: {
      onEntry: () => console.log('🟡 Yellow light - Caution!'),
      transitions: {
        TIMER: 'red',
        POWER_OFF: 'red'
      }
    },
    red: {
      onEntry: () => console.log('🔴 Red light - Stop!'),
      transitions: {
        TIMER: 'green',
        POWER_ON: 'green'
      }
    }
  }
});

// Subscribe to transitions
const unsub = trafficLight.onTransition(({ from, event, to }) => {
  console.log(`Transition: ${from} --(${event})--> ${to}`);
});

// Drive the traffic light
async function runTrafficLight() {
  for (let i = 0; i < 6; i++) {
    console.log(`\nCurrent: ${trafficLight.state}`);
    console.log('Available:', trafficLight.getAvailableEvents());
    await trafficLight.send('TIMER');
    await new Promise(r => setTimeout(r, 500));
  }
}

runTrafficLight();

// Usage: Game State Machine
const gameState = new StateMachine({
  initial: 'menu',
  states: {
    menu: {
      onEntry: () => console.log('Loading main menu...'),
      transitions: {
        START_GAME: 'playing',
        SETTINGS: 'settings',
        QUIT: 'exited'
      }
    },
    playing: {
      onEntry: () => console.log('Game started!'),
      onExit: () => console.log('Pausing game...'),
      transitions: {
        PAUSE: 'paused',
        GAME_OVER: 'gameover',
        WIN: 'menu'
      }
    },
    paused: {
      onEntry: () => console.log('Game paused'),
      transitions: {
        RESUME: 'playing',
        QUIT: 'menu'
      }
    },
    gameover: {
      onEntry: () => console.log('Game Over!'),
      transitions: {
        RETRY: 'playing',
        MENU: 'menu'
      }
    },
    settings: {
      onEntry: () => console.log('Settings menu'),
      transitions: {
        BACK: 'menu'
      }
    },
    exited: {
      onEntry: () => console.log('Goodbye!')
    }
  }
});
```

---

### Exercise 20.3: Build a Tree Iterator Using Generators

**Difficulty:** Intermediate

**Problem:**
Create a tree data structure with iterators for different traversal orders (depth-first, breadth-first, level-order) using generators.

**Solution:**

```javascript
class TreeNode {
  #children = [];

  constructor(value, ...children) {
    this.value = value;
    this.#children = children;
  }

  get children() {
    return [...this.#children];
  }

  addChild(child) {
    if (typeof child === 'string' || typeof child === 'number') {
      child = new TreeNode(child);
    }
    this.#children.push(child);
    return this;
  }

  removeChild(value) {
    this.#children = this.#children.filter(c => c.value !== value);
    return this;
  }

  find(value) {
    if (this.value === value) return this;

    for (const child of this.#children) {
      const found = child.find(value);
      if (found) return found;
    }

    return null;
  }

  // Depth-first (pre-order)
  *preOrder() {
    yield this.value;
    for (const child of this.#children) {
      yield* child.preOrder();
    }
  }

  // Depth-first (in-order)
  *inOrder() {
    if (this.#children.length > 0) {
      yield* this.#children[0].inOrder();
    }

    yield this.value;

    for (let i = 1; i < this.#children.length; i++) {
      yield* this.#children[i].inOrder();
    }
  }

  // Depth-first (post-order)
  *postOrder() {
    for (const child of this.#children) {
      yield* child.postOrder();
    }
    yield this.value;
  }

  // Breadth-first (level-order)
  *levelOrder() {
    const queue = [this];

    while (queue.length > 0) {
      const current = queue.shift();
      yield current.value;

      for (const child of current.#children) {
        queue.push(child);
      }
    }
  }

  // Reverse level order
  *reverseLevelOrder() {
    const result = [...this.levelOrder()];
    for (let i = result.length - 1; i >= 0; i--) {
      yield result[i];
    }
  }

  // Iterator protocol
  [Symbol.iterator]() {
    return this.preOrder();
  }

  // Get depth
  get depth() {
    if (this.#children.length === 0) return 1;
    return 1 + Math.max(...this.#children.map(c => c.depth));
  }

  // Get size (number of nodes)
  get size() {
    return 1 + this.#children.reduce((sum, child) => sum + child.size, 0);
  }

  // Transform tree
  map(fn) {
    return new TreeNode(
      fn(this.value),
      ...this.#children.map(child => child.map(fn))
    );
  }

  // Filter tree (returns new tree with matching nodes and their ancestors)
  filter(predicate) {
    if (predicate(this.value)) return this;

    const filteredChildren = this.#children
      .map(child => child.filter(predicate))
      .filter(Boolean);

    if (filteredChildren.length > 0) {
      return new TreeNode(this.value, ...filteredChildren);
    }

    return null;
  }

  // Convert to nested object
  toObject() {
    const children = this.#children.map(c => c.toObject());
    return {
      value: this.value,
      ...(children.length > 0 ? { children } : {})
    };
  }

  // Build from nested object
  static fromObject(obj) {
    if (typeof obj !== 'object' || obj === null) {
      return new TreeNode(obj);
    }

    const children = (obj.children || []).map(TreeNode.fromObject);
    return new TreeNode(obj.value, ...children);
  }
}

// Usage
const tree = new TreeNode('root',
  new TreeNode('A',
    new TreeNode('A1'),
    new TreeNode('A2')
  ),
  new TreeNode('B',
    new TreeNode('B1'),
    new TreeNode('B2')
  ),
  new TreeNode('C')
);

console.log('Pre-order:', [...tree.preOrder()]);     // [root, A, A1, A2, B, B1, B2, C]
console.log('In-order:', [...tree.inOrder()]);       // [A1, A, A2, root, B1, B, B2, C]
console.log('Post-order:', [...tree.postOrder()]);   // [A1, A2, A, B1, B2, B, C, root]
console.log('Level-order:', [...tree.levelOrder()]); // [root, A, B, C, A1, A2, B1, B2]

console.log('Depth:', tree.depth);    // 3
console.log('Size:', tree.size);      // 8

// Find node
const nodeB = tree.find('B');
console.log('Found:', nodeB.value);   // B

// Transform
const upperTree = tree.map(v => v.toUpperCase());
console.log([...upperTree.levelOrder()]); // [ROOT, A, B, C, A1, A2, B1, B2]
```

---

### Exercise 20.4: Implement the Strategy Pattern for Sorting

**Difficulty:** Intermediate

**Problem:**
Implement the Strategy pattern to create a flexible sorting system that supports multiple sorting strategies (by name, by date, by price, etc.) that can be swapped at runtime.

**Solution:**

```javascript
// Sorting strategies
const SortStrategies = {
  byName: {
    compare: (a, b) => a.name.localeCompare(b.name),
    name: 'Name (A-Z)'
  },

  byNameDesc: {
    compare: (a, b) => b.name.localeCompare(a.name),
    name: 'Name (Z-A)'
  },

  byPrice: {
    compare: (a, b) => a.price - b.price,
    name: 'Price (Low to High)'
  },

  byPriceDesc: {
    compare: (a, b) => b.price - a.price,
    name: 'Price (High to Low)'
  },

  byDate: {
    compare: (a, b) => new Date(a.date) - new Date(b.date),
    name: 'Date (Oldest)'
  },

  byDateDesc: {
    compare: (a, b) => new Date(b.date) - new Date(a.date),
    name: 'Date (Newest)'
  },

  byRating: {
    compare: (a, b) => b.rating - a.rating,
    name: 'Rating (Highest)'
  },

  // Composite strategy: try primary, then secondary
  composite: (primary, secondary) => ({
    compare: (a, b) => {
      const primaryResult = primary.compare(a, b);
      return primaryResult !== 0 ? primaryResult : secondary.compare(a, b);
    },
    name: `${primary.name} then ${secondary.name}`
  }),

  // Custom field sort
  byField: (field, order = 'asc') => ({
    compare: (a, b) => {
      const aVal = a[field];
      const bVal = b[field];

      if (typeof aVal === 'string') {
        return order === 'asc'
          ? aVal.localeCompare(bVal)
          : bVal.localeCompare(aVal);
      }

      return order === 'asc' ? aVal - bVal : bVal - aVal;
    },
    name: `${field} (${order === 'asc' ? 'Ascending' : 'Descending'})`
  })
};

// Sorter class using Strategy pattern
class Sorter {
  #strategy;
  #listeners = [];

  constructor(strategy = SortStrategies.byName) {
    this.#strategy = strategy;
  }

  setStrategy(strategy) {
    this.#strategy = strategy;
    this.#notifyListeners();
    return this;
  }

  get strategy() {
    return this.#strategy;
  }

  sort(items) {
    return [...items].sort(this.#strategy.compare);
  }

  onStrategyChange(listener) {
    this.#listeners.push(listener);
    return () => {
      this.#listeners = this.#listeners.filter(l => l !== listener);
    };
  }

  #notifyListeners() {
    this.#listeners.forEach(l => l(this.#strategy));
  }

  // Chain multiple sorts
  sortMultiple(items, ...strategies) {
    return items.sort((a, b) => {
      for (const strategy of strategies) {
        const result = strategy.compare(a, b);
        if (result !== 0) return result;
      }
      return 0;
    });
  }
}

// FilterableProductList with sorting
class ProductList {
  #products;
  #sorter;
  #filters = [];

  constructor(products) {
    this.#products = products;
    this.#sorter = new Sorter();
  }

  setSortStrategy(strategy) {
    this.#sorter.setStrategy(strategy);
    return this;
  }

  addFilter(filterFn) {
    this.#filters.push(filterFn);
    return this;
  }

  clearFilters() {
    this.#filters = [];
    return this;
  }

  getProducts() {
    let filtered = this.#products;

    for (const filter of this.#filters) {
      filtered = filtered.filter(filter);
    }

    return this.#sorter.sort(filtered);
  }
}

// Usage
const products = [
  { name: 'Laptop', price: 999, rating: 4.5, date: '2024-01-15' },
  { name: 'Phone', price: 699, rating: 4.8, date: '2024-02-20' },
  { name: 'Tablet', price: 449, rating: 4.2, date: '2024-03-10' },
  { name: 'Watch', price: 299, rating: 4.6, date: '2024-01-25' },
  { name: 'Headphones', price: 149, rating: 4.3, date: '2024-04-05' }
];

const list = new ProductList(products);

// Default sort (by name)
console.log('By Name:', list.getProducts().map(p => p.name));
// ['Headphones', 'Laptop', 'Phone', 'Tablet', 'Watch']

// Sort by price
list.setSortStrategy(SortStrategies.byPrice);
console.log('By Price:', list.getProducts().map(p => `${p.name}: $${p.price}`));

// Sort by rating
list.setSortStrategy(SortStrategies.byRating);
console.log('By Rating:', list.getProducts().map(p => `${p.name}: ${p.rating}`));

// Composite sort
list.setSortStrategy(
  SortStrategies.composite(SortStrategies.byRating, SortStrategies.byPrice)
);
console.log('By Rating then Price:', list.getProducts().map(p => p.name));

// With filters
list.clearFilters()
  .addFilter(p => p.price < 500)
  .setSortStrategy(SortStrategies.byField('rating', 'desc'));

console.log('Under $500 by Rating:', list.getProducts().map(p => p.name));
// ['Watch', 'Headphones', 'Tablet']
```

---

### Exercise 20.5: Create a Proxy-Based Validation System

**Difficulty:** Advanced

**Problem:**
Create a validation system using Proxy that automatically validates data on property access and modification, supports custom validators, and provides detailed error messages.

**Solution:**

```javascript
class ValidationSchema {
  #rules = new Map();

  constructor(schema) {
    for (const [field, rules] of Object.entries(schema)) {
      this.#rules.set(field, rules);
    }
  }

  addRule(field, rule) {
    if (!this.#rules.has(field)) {
      this.#rules.set(field, []);
    }
    this.#rules.get(field).push(rule);
    return this;
  }

  removeRule(field) {
    this.#rules.delete(field);
    return this;
  }

  getRules(field) {
    return this.#rules.get(field) || [];
  }

  hasRules(field) {
    return this.#rules.has(field);
  }
}

// Built-in validators
const Validators = {
  required: (msg = 'Field is required') => ({
    validate: (value) => value !== undefined && value !== null && value !== '',
    message: msg
  }),

  minLength: (min, msg) => ({
    validate: (value) => typeof value === 'string' && value.length >= min,
    message: msg || `Minimum length is ${min}`
  }),

  maxLength: (max, msg) => ({
    validate: (value) => typeof value === 'string' && value.length <= max,
    message: msg || `Maximum length is ${max}`
  }),

  min: (min, msg) => ({
    validate: (value) => typeof value === 'number' && value >= min,
    message: msg || `Minimum value is ${min}`
  }),

  max: (max, msg) => ({
    validate: (value) => typeof value === 'number' && value <= max,
    message: msg || `Maximum value is ${max}`
  }),

  pattern: (regex, msg = 'Invalid format') => ({
    validate: (value) => regex.test(value),
    message: msg
  }),

  email: (msg = 'Invalid email') => ({
    validate: (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value),
    message: msg
  }),

  oneOf: (values, msg) => ({
    validate: (value) => values.includes(value),
    message: msg || `Must be one of: ${values.join(', ')}`
  }),

  custom: (fn, msg = 'Validation failed') => ({
    validate: fn,
    message: msg
  })
};

// Validation Proxy
class ValidatedObject {
  #errors = new Map();
  #data;
  #schema;
  #onError;

  constructor(data, schema, options = {}) {
    this.#data = {};
    this.#schema = schema;
    this.#onError = options.onError || null;

    // Initialize with validation
    const proxy = new Proxy(this, {
      get(target, prop) {
        if (prop === '_errors') return target.#errors;
        if (prop === '_data') return target.#data;
        if (prop === '_validate') return target.#validate.bind(target);
        if (prop === '_isValid') return target.#isValid.bind(target);
        if (prop === '_getErrors') return target.#getErrors.bind(target);
        if (prop === '_clearErrors') return target.#clearErrors.bind(target);
        if (prop === '_toJSON') return target.#toJSON.bind(target);

        return target.#data[prop];
      },

      set(target, prop, value) {
        const schema = target.#schema;
        const errors = [];

        if (schema.hasRules(prop)) {
          const rules = schema.getRules(prop);

          for (const rule of rules) {
            if (!rule.validate(value)) {
              errors.push(rule.message);
            }
          }
        }

        if (errors.length > 0) {
          target.#errors.set(prop, errors);

          if (target.#onError) {
            target.#onError(prop, errors);
          }

          throw new ValidationError(prop, errors);
        }

        target.#errors.delete(prop);
        target.#data[prop] = value;
        return true;
      }
    });

    // Set initial values
    for (const [key, value] of Object.entries(data)) {
      try {
        proxy[key] = value;
      } catch (e) {
        // Errors collected during initialization
      }
    }

    return proxy;
  }

  #validate(prop, value) {
    const errors = [];

    if (this.#schema.hasRules(prop)) {
      const rules = this.#schema.getRules(prop);

      for (const rule of rules) {
        if (!rule.validate(value)) {
          errors.push(rule.message);
        }
      }
    }

    return {
      valid: errors.length === 0,
      errors
    };
  }

  #isValid() {
    return this.#errors.size === 0;
  }

  #getErrors() {
    const result = {};
    for (const [key, errors] of this.#errors) {
      result[key] = [...errors];
    }
    return result;
  }

  #clearErrors() {
    this.#errors.clear();
  }

  #toJSON() {
    return { ...this.#data };
  }
}

// Custom error class
class ValidationError extends Error {
  constructor(field, errors) {
    super(`Validation failed for "${field}": ${errors.join(', ')}`);
    this.field = field;
    this.errors = errors;
    this.name = 'ValidationError';
  }
}

// Usage
const userSchema = new ValidationSchema({
  name: [
    Validators.required(),
    Validators.minLength(2),
    Validators.maxLength(50)
  ],
  email: [
    Validators.required(),
    Validators.email()
  ],
  age: [
    Validators.min(13, 'Must be at least 13'),
    Validators.max(120, 'Invalid age')
  ],
  role: [
    Validators.required(),
    Validators.oneOf(['user', 'admin', 'moderator'])
  ],
  password: [
    Validators.required(),
    Validators.minLength(8),
    Validators.pattern(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
      'Must contain uppercase, lowercase, and number'
    )
  ]
});

// Create validated object
const user = new ValidatedObject({}, userSchema, {
  onError: (field, errors) => console.log(`Error on ${field}:`, errors)
});

try {
  user.name = 'John';
  user.email = 'john@example.com';
  user.age = 25;
  user.role = 'admin';
  user.password = 'SecurePass1';

  console.log('User:', user._toJSON());
  console.log('Valid:', user._isValid());

  // Invalid values
  user.age = 10;  // Throws ValidationError
} catch (e) {
  console.log(e.message);
  console.log(user._getErrors());
}
```

---

## Chapter 22-23: Performance & Testing

### Exercise 22.1: Identify and Fix Memory Leaks

**Difficulty:** Intermediate

**Problem:**
The following code has several memory leaks. Identify and fix them.

**Solution:**

```javascript
// Buggy code with memory leaks
class BuggyEventManager {
  constructor() {
    this.events = {};
    this.elements = [];
    this.data = [];
  }

  // LEAK 1: Event listeners not removed
  addListener(element, event, handler) {
    element.addEventListener(event, handler);
    // Never stores handler reference for cleanup
  }

  // LEAK 2: Array grows indefinitely
  addData(item) {
    this.data.push(item);
  }

  // LEAK 3: Closure captures reference
  createHandler() {
    const largeObject = new Array(1000000).fill('*');
    return function () {
      console.log(largeObject.length);
    };
  }

  // LEAK 4: DOM references not cleaned
  addElement(selector) {
    const element = document.querySelector(selector);
    this.elements.push(element);
  }
}

// Fixed version
class FixedEventManager {
  #listeners = new Map();
  #data = [];
  #elements = new WeakSet();
  #observer = null;
  #maxDataSize = 10000;

  constructor() {
    this.#observer = new FinalizationRegistry((key) => {
      this.#listeners.delete(key);
    });
  }

  // Fix 1: Store listener references for cleanup
  addListener(element, event, handler) {
    const key = `${event}-${Math.random()}`;
    const boundHandler = handler.bind(null);

    element.addEventListener(event, boundHandler);
    this.#listeners.set(key, { element, event, handler: boundHandler });

    return () => {
      element.removeEventListener(event, boundHandler);
      this.#listeners.delete(key);
    };
  }

  // Fix 2: Implement bounded data storage
  addData(item) {
    this.#data.push(item);
    if (this.#data.length > this.#maxDataSize) {
      this.#data.splice(0, this.#data.length - this.#maxDataSize);
    }
  }

  getData() {
    return [...this.#data];
  }

  // Fix 3: Don't capture large objects in closures
  createHandler() {
    return () => {
      // Only access what's needed, not the large object
      console.log('Handler called');
    };
  }

  createHandlerWithData(largeData) {
    // Use WeakRef for large objects
    const ref = new WeakRef(largeData);
    return () => {
      const data = ref.deref();
      if (data) {
        console.log(data.length);
      } else {
        console.log('Data has been garbage collected');
      }
    };
  }

  // Fix 4: Use WeakSet for DOM elements
  addElement(selector) {
    const element = document.querySelector(selector);
    if (element) {
      this.#elements.add(element);
    }
  }

  // Cleanup all listeners
  removeAllListeners() {
    for (const [key, { element, event, handler }] of this.#listeners) {
      element.removeEventListener(event, handler);
    }
    this.#listeners.clear();
  }

  // Cleanup specific listener
  removeListener(key) {
    const listener = this.#listeners.get(key);
    if (listener) {
      listener.element.removeEventListener(listener.event, listener.handler);
      this.#listeners.delete(key);
    }
  }

  // Get memory stats
  getStats() {
    return {
      listeners: this.#listeners.size,
      dataSize: this.#data.length,
      elements: 'WeakSet (count not available)'
    };
  }

  // Destroy everything
  destroy() {
    this.removeAllListeners();
    this.#data = [];
    this.#elements = new WeakSet();
  }
}

// Additional memory leak patterns and fixes

// LEAK: Timer not cleared
class TimerManager {
  #timers = new Map();

  start(key, callback, delay) {
    const id = setTimeout(() => {
      callback();
      this.#timers.delete(key);
    }, delay);

    this.#timers.set(key, id);
  }

  stop(key) {
    const id = this.#timers.get(key);
    if (id) {
      clearTimeout(id);
      this.#timers.delete(key);
    }
  }

  stopAll() {
    for (const id of this.#timers.values()) {
      clearTimeout(id);
    }
    this.#timers.clear();
  }
}

// LEAK: Observable not unsubscribed
class Observable {
  #observers = new Set();

  subscribe(observer) {
    this.#observers.add(observer);
    return () => this.#observers.delete(observer);
  }

  notify(data) {
    for (const observer of this.#observers) {
      observer(data);
    }
  }

  clear() {
    this.#observers.clear();
  }
}

// Usage
const manager = new FixedEventManager();
const cleanup = manager.addListener(document.body, 'click', () => {
  console.log('clicked');
});

// Later: cleanup()
cleanup();

// Monitor memory usage
if (performance.memory) {
  setInterval(() => {
    console.log('Memory:', performance.memory.usedJSHeapSize / 1024 / 1024, 'MB');
  }, 5000);
}
```

---

### Exercise 22.2: Write Unit Tests for a Utility Function

**Difficulty:** Beginner

**Problem:**
Write comprehensive unit tests for a `deepClone` utility function using a simple test framework.

**Solution:**

```javascript
// Simple test framework
class TestRunner {
  #tests = [];
  #beforeEach = null;
  #afterEach = null;

  describe(name, fn) {
    console.log(`\n  ${name}`);
    fn();
  }

  it(name, fn) {
    this.#tests.push({ name, fn });
  }

  beforeEach(fn) {
    this.#beforeEach = fn;
  }

  afterEach(fn) {
    this.#afterEach = fn;
  }

  async run() {
    let passed = 0;
    let failed = 0;
    const failures = [];

    for (const test of this.#tests) {
      try {
        if (this.#beforeEach) this.#beforeEach();
        await test.fn();
        passed++;
        console.log(`    ✓ ${test.name}`);
      } catch (error) {
        failed++;
        failures.push({ name: test.name, error });
        console.log(`    ✗ ${test.name}`);
        console.log(`      ${error.message}`);
      } finally {
        if (this.#afterEach) this.#afterEach();
      }
    }

    console.log(`\n  ${passed + failed} tests, ${passed} passed, ${failed} failed`);
    return failures;
  }
}

function expect(value) {
  return {
    toBe(expected) {
      if (value !== expected) {
        throw new Error(`Expected ${expected}, got ${value}`);
      }
    },
    toEqual(expected) {
      if (JSON.stringify(value) !== JSON.stringify(expected)) {
        throw new Error(`Expected ${JSON.stringify(expected)}, got ${JSON.stringify(value)}`);
      }
    },
    toBeTruthy() {
      if (!value) {
        throw new Error(`Expected truthy, got ${value}`);
      }
    },
    toBeFalsy() {
      if (value) {
        throw new Error(`Expected falsy, got ${value}`);
      }
    },
    toThrow() {
      if (typeof value !== 'function') {
        throw new Error('Expected a function');
      }
      try {
        value();
        throw new Error('Expected function to throw');
      } catch (e) {
        if (e.message === 'Expected function to throw') throw e;
      }
    },
    toContain(item) {
      if (Array.isArray(value)) {
        if (!value.includes(item)) {
          throw new Error(`Expected array to contain ${item}`);
        }
      } else if (typeof value === 'string') {
        if (!value.includes(item)) {
          throw new Error(`Expected string to contain ${item}`);
        }
      }
    },
    toBeInstanceOf(type) {
      if (!(value instanceof type)) {
        throw new Error(`Expected instance of ${type.name}`);
      }
    },
    toHaveProperty(prop) {
      if (!(prop in value)) {
        throw new Error(`Expected object to have property "${prop}"`);
      }
    },
    toBeNull() {
      if (value !== null) {
        throw new Error(`Expected null, got ${value}`);
      }
    },
    toBeDefined() {
      if (value === undefined) {
        throw new Error('Expected defined value');
      }
    }
  };
}

// Function to test
function deepClone(obj, hash = new WeakMap()) {
  if (Object(obj) !== obj || obj === null) return obj;
  if (obj instanceof Date) return new Date(obj);
  if (obj instanceof RegExp) return new RegExp(obj);

  if (hash.has(obj)) return hash.get(obj);

  const result = Array.isArray(obj) ? [] : {};
  hash.set(obj, result);

  for (const key of Object.keys(obj)) {
    result[key] = deepClone(obj[key], hash);
  }

  return result;
}

// Tests
const runner = new TestRunner();

runner.describe('deepClone', () => {
  runner.it('should clone primitive values', () => {
    expect(deepClone(42)).toBe(42);
    expect(deepClone('hello')).toBe('hello');
    expect(deepClone(true)).toBe(true);
    expect(deepClone(null)).toBe(null);
    expect(deepClone(undefined)).toBe(undefined);
  });

  runner.it('should clone simple objects', () => {
    const obj = { a: 1, b: 2, c: 3 };
    const cloned = deepClone(obj);

    expect(cloned).toEqual(obj);
    expect(cloned).not.toBe(obj);
  });

  runner.it('should clone nested objects', () => {
    const obj = {
      a: 1,
      b: { c: 2, d: { e: 3 } }
    };
    const cloned = deepClone(obj);

    expect(cloned.b.d.e).toBe(3);
    expect(cloned).not.toBe(obj);
    expect(cloned.b).not.toBe(obj.b);
    expect(cloned.b.d).not.toBe(obj.b.d);
  });

  runner.it('should clone arrays', () => {
    const arr = [1, 2, [3, 4], { a: 5 }];
    const cloned = deepClone(arr);

    expect(cloned).toEqual(arr);
    expect(cloned).not.toBe(arr);
    expect(cloned[2]).not.toBe(arr[2]);
    expect(cloned[3]).not.toBe(arr[3]);
  });

  runner.it('should clone Date objects', () => {
    const date = new Date('2024-01-01');
    const cloned = deepClone(date);

    expect(cloned).toBeInstanceOf(Date);
    expect(cloned.getTime()).toBe(date.getTime());
    expect(cloned).not.toBe(date);
  });

  runner.it('should clone RegExp objects', () => {
    const regex = /test/gi;
    const cloned = deepClone(regex);

    expect(cloned).toBeInstanceOf(RegExp);
    expect(cloned.source).toBe(regex.source);
    expect(cloned.flags).toBe(regex.flags);
    expect(cloned).not.toBe(regex);
  });

  runner.it('should handle circular references', () => {
    const obj = { a: 1 };
    obj.self = obj;

    const cloned = deepClone(obj);

    expect(cloned.a).toBe(1);
    expect(cloned.self).toBe(cloned);
    expect(cloned.self).not.toBe(obj);
  });

  runner.it('should clone objects with Symbol keys', () => {
    const sym = Symbol('test');
    const obj = { [sym]: 'value', a: 1 };
    const cloned = deepClone(obj);

    expect(cloned[sym]).toBe('value');
    expect(cloned).not.toBe(obj);
  });
});

runner.run();
```

---

### Exercise 22.3: Optimize a Slow Rendering Function

**Difficulty:** Intermediate

**Problem:**
The following rendering function is slow for large lists. Optimize it using techniques like virtualization, memoization, and batching.

**Solution:**

```javascript
// Slow rendering function
function renderListSlow(items) {
  const container = document.createElement('div');
  items.forEach((item, index) => {
    const element = document.createElement('div');
    element.className = 'list-item';
    element.innerHTML = `
      <span>${index + 1}</span>
      <span>${item.name}</span>
      <span>${item.value}</span>
      <button onclick="handleClick(${item.id})">Select</button>
    `;
    container.appendChild(element);
  });
  return container;
}

// Optimized version with virtualization
class VirtualList {
  #items = [];
  #container;
  #viewport;
  #itemHeight = 50;
  #visibleCount;
  #scrollTop = 0;
  #renderedRange = { start: 0, end: 0 };
  #itemCache = new Map();

  constructor(container, options = {}) {
    this.#container = container;
    this.#itemHeight = options.itemHeight || 50;
    this.#visibleCount = Math.ceil(container.clientHeight / this.#itemHeight) + 2;

    this.#viewport = document.createElement('div');
    this.#viewport.className = 'virtual-list-viewport';
    this.#viewport.style.height = '100%';
    this.#viewport.style.overflow = 'auto';
    this.#viewport.style.position = 'relative';

    this.#container.appendChild(this.#viewport);

    this.#viewport.addEventListener('scroll', this.#onScroll.bind(this));
  }

  setItems(items) {
    this.#items = items;
    this.#itemCache.clear();

    const totalHeight = items.length * this.#itemHeight;
    this.#viewport.style.height = `${totalHeight}px`;

    this.#render();
  }

  #onScroll() {
    this.#scrollTop = this.#viewport.scrollTop;
    this.#render();
  }

  #render() {
    const start = Math.floor(this.#scrollTop / this.#itemHeight);
    const end = Math.min(start + this.#visibleCount, this.#items.length);

    if (start === this.#renderedRange.start && end === this.#renderedRange.end) {
      return;
    }

    // Clear and re-render only visible items
    this.#viewport.innerHTML = '';

    const fragment = document.createDocumentFragment();

    for (let i = start; i < end; i++) {
      const element = this.#createItemElement(i);
      element.style.position = 'absolute';
      element.style.top = `${i * this.#itemHeight}px`;
      fragment.appendChild(element);
    }

    this.#viewport.appendChild(fragment);
    this.#renderedRange = { start, end };
  }

  #createItemElement(index) {
    if (this.#itemCache.has(index)) {
      return this.#itemCache.get(index).cloneNode(true);
    }

    const item = this.#items[index];
    const element = document.createElement('div');
    element.className = 'list-item';
    element.innerHTML = `
      <span>${index + 1}</span>
      <span>${item.name}</span>
      <span>${item.value}</span>
      <button data-id="${item.id}">Select</button>
    `;

    this.#itemCache.set(index, element);
    return element;
  }

  scrollTo(index) {
    this.#viewport.scrollTop = index * this.#itemHeight;
  }

  destroy() {
    this.#viewport.remove();
    this.#itemCache.clear();
  }
}

// Debounced rendering with requestAnimationFrame
class BatchRenderer {
  #queue = [];
  #isScheduled = false;
  #container;

  constructor(container) {
    this.#container = container;
  }

  add(element) {
    this.#queue.push(element);

    if (!this.#isScheduled) {
      this.#isScheduled = true;
      requestAnimationFrame(() => this.#flush());
    }
  }

  #flush() {
    const fragment = document.createDocumentFragment();

    while (this.#queue.length > 0) {
      fragment.appendChild(this.#queue.shift());
    }

    this.#container.appendChild(fragment);
    this.#isScheduled = false;
  }
}

// Memoized rendering
function memoize(fn, options = {}) {
  const { maxSize = 100, keyFn = JSON.stringify } = options;
  const cache = new Map();

  return function (...args) {
    const key = keyFn(args);

    if (cache.has(key)) {
      return cache.get(key);
    }

    const result = fn.apply(this, args);

    if (cache.size >= maxSize) {
      const firstKey = cache.keys().next().value;
      cache.delete(firstKey);
    }

    cache.set(key, result);
    return result;
  };
}

// Optimized render function
const optimizedRenderItem = memoize(
  (item, index) => {
    const element = document.createElement('div');
    element.className = 'list-item';
    element.innerHTML = `
      <span>${index + 1}</span>
      <span>${item.name}</span>
      <span>${item.value}</span>
    `;
    return element;
  },
  { maxSize: 500, keyFn: (args) => `${args[0].id}-${args[1]}` }
);

// Usage
const container = document.getElementById('list-container');
const virtualList = new VirtualList(container, { itemHeight: 60 });

const items = Array.from({ length: 10000 }, (_, i) => ({
  id: i,
  name: `Item ${i}`,
  value: Math.random().toFixed(2)
}));

virtualList.setItems(items);

// Scroll to item
virtualList.scrollTo(500);

// Cleanup when done
// virtualList.destroy();
```

---

### Exercise 22.4: Implement a Simple Test Runner

**Difficulty:** Intermediate

**Problem:**
Build a simple test runner that supports assertions, test grouping, setup/teardown hooks, and produces a summary report.

**Solution:**

```javascript
class TestRunner {
  #suites = [];
  #currentSuite = null;
  #results = { passed: 0, failed: 0, skipped: 0, errors: [] };

  describe(name, fn) {
    this.#currentSuite = {
      name,
      tests: [],
      beforeEach: null,
      afterEach: null,
      beforeAll: null,
      afterAll: null
    };

    fn();

    this.#suites.push(this.#currentSuite);
    this.#currentSuite = null;
  }

  it(name, fn, skip = false) {
    if (!this.#currentSuite) throw new Error('it() must be inside describe()');
    this.#currentSuite.tests.push({ name, fn, skip });
  }

  xit(name, fn) {
    this.it(name, fn, true);
  }

  beforeAll(fn) {
    if (this.#currentSuite) this.#currentSuite.beforeAll = fn;
  }

  afterAll(fn) {
    if (this.#currentSuite) this.#currentSuite.afterAll = fn;
  }

  beforeEach(fn) {
    if (this.#currentSuite) this.#currentSuite.beforeEach = fn;
  }

  afterEach(fn) {
    if (this.#currentSuite) this.#currentSuite.afterEach = fn;
  }

  async run() {
    console.log('\n🧪 Test Results\n');

    for (const suite of this.#suites) {
      console.log(`📦 ${suite.name}`);

      if (suite.beforeAll) {
        await suite.beforeAll();
      }

      for (const test of suite.tests) {
        if (test.skip) {
          this.#results.skipped++;
          console.log(`  ⏭ ${test.name} (skipped)`);
          continue;
        }

        try {
          if (suite.beforeEach) {
            await suite.beforeEach();
          }

          await test.fn();

          this.#results.passed++;
          console.log(`  ✓ ${test.name}`);
        } catch (error) {
          this.#results.failed++;
          this.#results.errors.push({
            suite: suite.name,
            test: test.name,
            error
          });
          console.log(`  ✗ ${test.name}`);
          console.log(`    Error: ${error.message}`);
        } finally {
          if (suite.afterEach) {
            await suite.afterEach();
          }
        }
      }

      if (suite.afterAll) {
        await suite.afterAll();
      }

      console.log('');
    }

    this.#printSummary();
    return this.#results;
  }

  #printSummary() {
    const total = this.#results.passed + this.#results.failed + this.#results.skipped;

    console.log('━'.repeat(50));
    console.log('📊 Summary');
    console.log('━'.repeat(50));
    console.log(`Total: ${total}`);
    console.log(`✓ Passed: ${this.#results.passed}`);
    console.log(`✗ Failed: ${this.#results.failed}`);
    console.log(`⏭ Skipped: ${this.#results.skipped}`);

    if (this.#results.errors.length > 0) {
      console.log('\n❌ Failures:');
      for (const { suite, test, error } of this.#results.errors) {
        console.log(`  ${suite} > ${test}`);
        console.log(`    ${error.message}`);
      }
    }

    console.log('━'.repeat(50));
    console.log(this.#results.failed === 0 ? '✅ All tests passed!' : '❌ Some tests failed');
  }
}

// Assertion library
class Assert {
  static equal(actual, expected, message = '') {
    if (actual !== expected) {
      throw new Error(
        `${message ? message + ': ' : ''}Expected ${expected}, got ${actual}`
      );
    }
  }

  static deepEqual(actual, expected, message = '') {
    if (JSON.stringify(actual) !== JSON.stringify(expected)) {
      throw new Error(
        `${message ? message + ': ' : ''}Expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`
      );
    }
  }

  static ok(value, message = '') {
    if (!value) {
      throw new Error(`${message ? message + ': ' : ''}Expected truthy value`);
    }
  }

  static throws(fn, message = '') {
    try {
      fn();
      throw new Error(`${message ? message + ': ' : ''}Expected function to throw`);
    } catch (e) {
      if (e.message.includes('Expected function to throw')) throw e;
    }
  }

  static async asyncEqual(actualFn, expected, message = '') {
    const actual = await actualFn();
    this.equal(actual, expected, message);
  }
}

// Usage
const runner = new TestRunner();
const { equal, deepEqual, ok, throws } = Assert;

// Test a function
function add(a, b) {
  return a + b;
}

function divide(a, b) {
  if (b === 0) throw new Error('Division by zero');
  return a / b;
}

runner.describe('Math Operations', () => {
  runner.it('should add two numbers', () => {
    equal(add(2, 3), 5);
    equal(add(-1, 1), 0);
    equal(add(0, 0), 0);
  });

  runner.it('should divide numbers', () => {
    equal(divide(10, 2), 5);
    equal(divide(9, 3), 3);
  });

  runner.it('should throw on division by zero', () => {
    throws(() => divide(1, 0), 'Division by zero');
  });

  runner.xit('should handle very large numbers', () => {
    equal(add(Number.MAX_SAFE_INTEGER, 1), Number.MAX_SAFE_INTEGER + 1);
  });
});

runner.describe('Array Operations', () => {
  let arr;

  runner.beforeEach(() => {
    arr = [1, 2, 3, 4, 5];
  });

  runner.it('should find elements', () => {
    ok(arr.includes(3));
    ok(!arr.includes(6));
  });

  runner.it('should filter elements', () => {
    const evens = arr.filter(n => n % 2 === 0);
    deepEqual(evens, [2, 4]);
  });
});

runner.run();
```

---

### Exercise 22.5: Profile and Optimize a Hot Loop

**Difficulty:** Advanced

**Problem:**
Profile and optimize the following slow loop that processes a large dataset. Implement multiple optimization strategies and compare their performance.

**Solution:**

```javascript
// Slow function to optimize
function processUserData(users) {
  const results = [];

  for (let i = 0; i < users.length; i++) {
    const user = users[i];

    // Multiple iterations over same data
    const hasActive = users.some(u => u.active && u.department === user.department);
    const averageAge = users
      .filter(u => u.department === user.department)
      .reduce((sum, u) => sum + u.age, 0) / users.filter(u => u.department === user.department).length;

    results.push({
      ...user,
      hasActiveColleague: hasActive,
      departmentAverageAge: averageAge,
      score: user.age * 0.3 + (user.active ? 50 : 0)
    });
  }

  return results;
}

// Profiling utility
class Profiler {
  #marks = new Map();

  mark(name) {
    this.#marks.set(name, performance.now());
  }

  measure(name, startMark) {
    const start = this.#marks.get(startMark);
    const end = performance.now();
    const duration = end - start;
    console.log(`${name}: ${duration.toFixed(2)}ms`);
    return duration;
  }

  async profileAsync(name, fn) {
    const start = performance.now();
    const result = await fn();
    const duration = performance.now() - start;
    console.log(`${name}: ${duration.toFixed(2)}ms`);
    return { result, duration };
  }
}

// Optimized version 1: Pre-compute department data
function processUserDataV1(users) {
  const departments = {};

  // First pass: group by department
  for (const user of users) {
    if (!departments[user.department]) {
      departments[user.department] = {
        users: [],
        activeCount: 0,
        totalAge: 0,
        count: 0
      };
    }

    const dept = departments[user.department];
    dept.users.push(user);
    dept.count++;

    if (user.active) {
      dept.activeCount++;
    }

    dept.totalAge += user.age;
  }

  // Calculate averages
  for (const dept of Object.values(departments)) {
    dept.averageAge = dept.totalAge / dept.count;
    dept.hasActive = dept.activeCount > 0;
  }

  // Second pass: build results
  const results = [];
  for (const user of users) {
    const dept = departments[user.department];
    results.push({
      ...user,
      hasActiveColleague: dept.hasActive,
      departmentAverageAge: dept.averageAge,
      score: user.age * 0.3 + (user.active ? 50 : 0)
    });
  }

  return results;
}

// Optimized version 2: Using Map for O(1) lookups
function processUserDataV2(users) {
  const deptStats = new Map();

  // Single pass to compute stats
  for (const user of users) {
    let stats = deptStats.get(user.department);

    if (!stats) {
      stats = { activeCount: 0, totalAge: 0, count: 0 };
      deptStats.set(user.department, stats);
    }

    stats.count++;

    if (user.active) {
      stats.activeCount++;
    }

    stats.totalAge += user.age;
  }

  // Pre-compute averages
  const deptAverages = new Map();
  const deptHasActive = new Map();

  for (const [dept, stats] of deptStats) {
    deptAverages.set(dept, stats.totalAge / stats.count);
    deptHasActive.set(dept, stats.activeCount > 0);
  }

  // Build results
  return users.map(user => ({
    ...user,
    hasActiveColleague: deptHasActive.get(user.department),
    departmentAverageAge: deptAverages.get(user.department),
    score: user.age * 0.3 + (user.active ? 50 : 0)
  }));
}

// Optimized version 3: Typed arrays for numeric data
function processUserDataV3(users) {
  const deptIndex = new Map();
  let deptCount = 0;

  // Assign numeric indices to departments
  for (const user of users) {
    if (!deptIndex.has(user.department)) {
      deptIndex.set(user.department, deptCount++);
    }
  }

  // Use typed arrays for stats
  const totalAge = new Float64Array(deptCount);
  const activeCounts = new Uint32Array(deptCount);
  const counts = new Uint32Array(deptCount);

  // Single pass
  for (const user of users) {
    const idx = deptIndex.get(user.department);
    totalAge[idx] += user.age;
    counts[idx]++;

    if (user.active) {
      activeCounts[idx]++;
    }
  }

  // Build results
  const results = new Array(users.length);

  for (let i = 0; i < users.length; i++) {
    const user = users[i];
    const idx = deptIndex.get(user.department);

    results[i] = {
      id: user.id,
      name: user.name,
      age: user.age,
      department: user.department,
      active: user.active,
      hasActiveColleague: activeCounts[idx] > 0,
      departmentAverageAge: totalAge[idx] / counts[idx],
      score: user.age * 0.3 + (user.active ? 50 : 0)
    };
  }

  return results;
}

// Generate test data
function generateTestData(count) {
  const departments = ['Engineering', 'Marketing', 'Sales', 'HR', 'Finance'];
  const names = ['John', 'Jane', 'Bob', 'Alice', 'Charlie', 'Diana'];

  return Array.from({ length: count }, (_, i) => ({
    id: i,
    name: `${names[i % names.length]} ${i}`,
    age: 20 + Math.floor(Math.random() * 40),
    department: departments[i % departments.length],
    active: Math.random() > 0.3
  }));
}

// Benchmark
async function benchmark() {
  const profiler = new Profiler();
  const testData = generateTestData(100000);

  console.log('Benchmarking with', testData.length, 'users\n');

  profiler.mark('v0-start');
  processUserData(testData.slice(0, 10000)); // Smaller set for slow version
  profiler.measure('Original (10k)', 'v0-start');

  profiler.mark('v1-start');
  processUserDataV1(testData);
  profiler.measure('V1 - Pre-compute', 'v1-start');

  profiler.mark('v2-start');
  processUserDataV2(testData);
  profiler.measure('V2 - Map lookups', 'v2-start');

  profiler.mark('v3-start');
  processUserDataV3(testData);
  profiler.measure('V3 - Typed arrays', 'v3-start');
}

benchmark();
```

---

## Chapter 24: Projects

### Project Guidelines

For Chapter 24, refer to the existing project implementations in the `projects/` directory:

1. **Calculator Project** (`projects/calculator/`)
   - DOM manipulation, event handling, state management
   - Focus: UI design, input validation, keyboard support

2. **Todo Application** (`projects/todo-app/`)
   - CRUD operations, localStorage, filtering
   - Focus: Data persistence, component architecture

3. **Weather App** (`projects/weather-app/`)
   - API integration, async/await, error handling
   - Focus: HTTP requests, data transformation, UI updates

4. **Quiz Application** (`projects/quiz/`)
   - State machines, scoring, timers
   - Focus: Game logic, user interaction, progress tracking

5. **Chat Application** (`projects/chat/`)
   - WebSockets, real-time updates, message queuing
   - Focus: Real-time communication, connection management

### Project Extension Exercises

**Exercise 24.1: Extend the Calculator**

Add history tracking, keyboard shortcuts, and scientific functions to the calculator project.

**Exercise 24.2: Add Offline Support to Todo App**

Implement service workers and sync when connection is restored.

**Exercise 24.3: Add Caching to Weather App**

Implement a cache-first strategy for weather data with TTL.

**Exercise 24.4: Add Multiplayer to Quiz**

Use WebSockets to allow multiple players to compete in real-time.

**Exercise 24.5: Add File Sharing to Chat**

Implement drag-and-drop file sharing with progress indicators.

---

## Summary

These exercises cover:

- **Chapter 16**: Modern ES6+ syntax and features
- **Chapter 17**: Module systems, imports/exports, lazy loading
- **Chapter 18**: OOP patterns including Singleton, Factory, Observer
- **Chapter 19**: Functional programming concepts like pipe, memoize, currying
- **Chapter 20-21**: Iterators, generators, and design patterns
- **Chapter 22-23**: Performance optimization and testing strategies
- **Chapter 24**: Practical project applications

Each exercise builds upon previous concepts and provides practical, real-world scenarios for applying JavaScript knowledge.

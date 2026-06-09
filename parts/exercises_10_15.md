# JavaScript Exercises: Chapters 10-15

## Chapter 10: Closures and Scope

### Exercise 1: Counter with Closure

**Problem Statement:**
Create a function `createCounter()` that returns an object with `increment()`, `decrement()`, and `reset()` methods. The counter should maintain its state using closure.

**Input/Output:**
```js
const counter = createCounter();
counter.increment(); // 1
counter.increment(); // 2
counter.decrement(); // 1
counter.reset();     // 0
```

**Difficulty:** Easy

**Solution:**
```js
function createCounter() {
  let count = 0;

  return {
    increment() {
      return ++count;
    },
    decrement() {
      return --count;
    },
    reset() {
      count = 0;
      return count;
    }
  };
}
```

---

### Exercise 2: Private Variable Holder

**Problem Statement:**
Create a function `createBankAccount(initialBalance)` that returns an object with methods to `deposit(amount)`, `withdraw(amount)`, and `getBalance()`. The balance should be private and not directly accessible.

**Input/Output:**
```js
const account = createBankAccount(100);
account.deposit(50);       // "Deposited: $50"
account.withdraw(30);      // "Withdrawn: $30"
account.getBalance();      // 120
account.balance;           // undefined
```

**Difficulty:** Easy

**Solution:**
```js
function createBankAccount(initialBalance) {
  let balance = initialBalance;

  return {
    deposit(amount) {
      if (amount <= 0) return "Invalid amount";
      balance += amount;
      return `Deposited: $${amount}`;
    },
    withdraw(amount) {
      if (amount <= 0) return "Invalid amount";
      if (amount > balance) return "Insufficient funds";
      balance -= amount;
      return `Withdrawn: $${amount}`;
    },
    getBalance() {
      return balance;
    }
  };
}
```

---

### Exercise 3: Function Factory (Adders)

**Problem Statement:**
Create a function `makeAdder(x)` that returns a new function which adds `x` to any value passed to it.

**Input/Output:**
```js
const add5 = makeAdder(5);
add5(3);    // 8
add5(10);   // 15

const add10 = makeAdder(10);
add10(3);   // 13
```

**Difficulty:** Easy

**Solution:**
```js
function makeAdder(x) {
  return function(y) {
    return x + y;
  };
}
```

---

### Exercise 4: Memoization with Closure

**Problem Statement:**
Create a function `memoize(fn)` that returns a memoized version of `fn`. The memoized function should cache results based on arguments.

**Input/Output:**
```js
const expensiveSquare = memoize((n) => {
  console.log("Computing...");
  return n * n;
});

expensiveSquare(4);  // "Computing..." -> 16
expensiveSquare(4);  // 16 (no "Computing...")
```

**Difficulty:** Medium

**Solution:**
```js
function memoize(fn) {
  const cache = new Map();

  return function(...args) {
    const key = JSON.stringify(args);

    if (cache.has(key)) {
      return cache.get(key);
    }

    const result = fn.apply(this, args);
    cache.set(key, result);
    return result;
  };
}
```

---

### Exercise 5: Once Function

**Problem Statement:**
Create a function `once(fn)` that returns a wrapper that calls `fn` only on the first invocation. Subsequent calls return the result of the first call without executing `fn` again.

**Input/Output:**
```js
let callCount = 0;
const onceFn = once(() => {
  callCount++;
  return "called";
});

onceFn(); // "called"
onceFn(); // "called"
callCount; // 1
```

**Difficulty:** Medium

**Solution:**
```js
function once(fn) {
  let called = false;
  let result;

  return function(...args) {
    if (!called) {
      called = true;
      result = fn.apply(this, args);
    }
    return result;
  };
}
```

---

### Exercise 6: Currying with Closure

**Problem Statement:**
Create a function `curry(fn)` that curries a function of any arity. The curried function should accept arguments one at a time until enough arguments are provided, then execute the original function.

**Input/Output:**
```js
const add = (a, b, c) => a + b + c;
const curriedAdd = curry(add);

curriedAdd(1)(2)(3);   // 6
curriedAdd(1, 2)(3);   // 6
curriedAdd(1)(2, 3);   // 6
```

**Difficulty:** Medium

**Solution:**
```js
function curry(fn) {
  return function curried(...args) {
    if (args.length >= fn.length) {
      return fn.apply(this, args);
    }

    return function(...args2) {
      return curried.apply(this, args.concat(args2));
    };
  };
}
```

---

## Chapter 11: Event Loop

### Exercise 1: Predict Output

**Problem Statement:**
Predict the output of the following code and explain why:

```js
console.log("1");

setTimeout(() => {
  console.log("2");
}, 0);

Promise.resolve().then(() => {
  console.log("3");
});

console.log("4");
```

**Input/Output:**
```
1
4
3
2
```

**Difficulty:** Easy

**Solution:**
```js
// Output order: 1, 4, 3, 2
// Explanation:
// 1. Synchronous code executes first: "1"
// 2. setTimeout callback goes to macrotask queue: "2"
// 3. Promise.then goes to microtask queue: "3"
// 4. Synchronous code executes: "4"
// 5. Microtasks execute before macrotasks: "3"
// 6. Macrotasks execute last: "2"
```

---

### Exercise 2: Task Scheduler with Priorities

**Problem Statement:**
Implement a `TaskScheduler` that queues tasks with priorities (1-5, where 5 is highest). Tasks should execute in priority order.

**Input/Output:**
```js
const scheduler = new TaskScheduler();
scheduler.add(() => console.log("Low priority"), 1);
scheduler.add(() => console.log("High priority"), 5);
scheduler.add(() => console.log("Medium priority"), 3);
scheduler.process();
// Output: "High priority", "Medium priority", "Low priority"
```

**Difficulty:** Medium

**Solution:**
```js
class TaskScheduler {
  constructor() {
    this.tasks = [];
  }

  add(task, priority) {
    this.tasks.push({ task, priority });
  }

  process() {
    this.tasks.sort((a, b) => b.priority - a.priority);

    const processNext = () => {
      if (this.tasks.length === 0) return;

      const { task } = this.tasks.shift();
      task();
      processNext();
    };

    processNext();
  }
}
```

---

### Exercise 3: Sleep Function

**Problem Statement:**
Create a `sleep(ms)` function that returns a Promise which resolves after `ms` milliseconds.

**Input/Output:**
```js
async function run() {
  console.log("Start");
  await sleep(1000);
  console.log("End (after 1 second)");
}
```

**Difficulty:** Easy

**Solution:**
```js
function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}
```

---

### Exercise 4: Rate Limiter

**Problem Statement:**
Implement a `RateLimiter` that limits function calls to `maxCalls` within a `timeWindow` in milliseconds.

**Input/Output:**
```js
const limiter = new RateLimiter(3, 1000);
limiter.call(() => console.log("1")); // true
limiter.call(() => console.log("2")); // true
limiter.call(() => console.log("3")); // true
limiter.call(() => console.log("4")); // false (rate limited)
```

**Difficulty:** Medium

**Solution:**
```js
class RateLimiter {
  constructor(maxCalls, timeWindow) {
    this.maxCalls = maxCalls;
    this.timeWindow = timeWindow;
    this.calls = [];
  }

  call(fn) {
    const now = Date.now();
    this.calls = this.calls.filter(time => now - time < this.timeWindow);

    if (this.calls.length < this.maxCalls) {
      this.calls.push(now);
      fn();
      return true;
    }

    return false;
  }
}
```

---

### Exercise 5: Promise-Based Queue

**Problem Statement:**
Create a `PromiseQueue` that processes items sequentially with an async processor function.

**Input/Output:**
```js
const queue = new PromiseQueue();
queue.enqueue(1);
queue.enqueue(2);
queue.enqueue(3);
const results = await queue.processAll();
// results: [1, 2, 3] processed sequentially
```

**Difficulty:** Hard

**Solution:**
```js
class PromiseQueue {
  constructor() {
    this.items = [];
  }

  enqueue(item) {
    this.items.push(item);
  }

  async processAll() {
    const results = [];

    for (const item of this.items) {
      const result = await this.processItem(item);
      results.push(result);
    }

    return results;
  }

  processItem(item) {
    return new Promise(resolve => {
      setTimeout(() => resolve(item), 10);
    });
  }
}
```

---

## Chapter 12: Error Handling

### Exercise 1: Custom Error Classes

**Problem Statement:**
Create custom error classes `ValidationError` and `NotFoundError` with meaningful messages and status codes.

**Input/Output:**
```js
throw new ValidationError("Email is required", "email");
// error.message: "Email is required"
// error.field: "email"
// error.statusCode: 400

throw new NotFoundError("User", 123);
// error.message: "User not found"
// error.resource: "User"
// error.id: 123
// error.statusCode: 404
```

**Difficulty:** Easy

**Solution:**
```js
class ValidationError extends Error {
  constructor(message, field) {
    super(message);
    this.name = "ValidationError";
    this.field = field;
    this.statusCode = 400;
  }
}

class NotFoundError extends Error {
  constructor(resource, id) {
    super(`${resource} not found`);
    this.name = "NotFoundError";
    this.resource = resource;
    this.id = id;
    this.statusCode = 404;
  }
}
```

---

### Exercise 2: Retry with Exponential Backoff

**Problem Statement:**
Create a `retry(fn, maxAttempts, baseDelay)` function that retries a function up to `maxAttempts` times with exponential backoff between attempts.

**Input/Output:**
```js
let attempts = 0;
const unstableFunction = () => {
  attempts++;
  if (attempts < 3) throw new Error("Not ready");
  return "Success!";
};

const result = await retry(unstableFunction, 5, 100);
// result: "Success!" after 3 attempts
```

**Difficulty:** Medium

**Solution:**
```js
async function retry(fn, maxAttempts = 3, baseDelay = 100) {
  let lastError;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;

      if (attempt < maxAttempts) {
        const delay = baseDelay * Math.pow(2, attempt - 1);
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
  }

  throw lastError;
}
```

---

### Exercise 3: Async Error Boundary

**Problem Statement:**
Create an `asyncBoundary(fn)` function that wraps an async function and catches any errors, returning a tuple of `[result, error]`.

**Input/Output:**
```js
const [result, error] = await asyncBoundary(async () => {
  throw new Error("Something went wrong");
});
// result: undefined
// error: Error("Something went wrong")

const [result2, error2] = await asyncBoundary(async () => {
  return 42;
});
// result2: 42
// error2: null
```

**Difficulty:** Medium

**Solution:**
```js
async function asyncBoundary(fn) {
  try {
    const result = await fn();
    return [result, null];
  } catch (error) {
    return [undefined, error];
  }
}
```

---

### Exercise 4: Safe JSON Parser

**Problem Statement:**
Create a `safeJsonParse(json, defaultValue)` function that parses JSON safely and returns a default value if parsing fails.

**Input/Output:**
```js
safeJsonParse('{"name":"John"}', {});
// { name: "John" }

safeJsonParse("invalid json", {});
// {}

safeJsonParse(null, []);
// []
```

**Difficulty:** Easy

**Solution:**
```js
function safeJsonParse(json, defaultValue = null) {
  try {
    if (json === null || json === undefined) {
      return defaultValue;
    }
    return JSON.parse(json);
  } catch (error) {
    return defaultValue;
  }
}
```

---

### Exercise 5: Timeout Wrapper for Promises

**Problem Statement:**
Create a `withTimeout(promise, ms)` function that rejects if the promise doesn't resolve within `ms` milliseconds.

**Input/Output:**
```js
const slowPromise = new Promise(resolve => setTimeout(resolve, 5000));
const result = await withTimeout(slowPromise, 1000);
// Rejects with TimeoutError after 1 second
```

**Difficulty:** Medium

**Solution:**
```js
function withTimeout(promise, ms) {
  return new Promise((resolve, reject) => {
    const timeoutId = setTimeout(() => {
      reject(new Error(`Operation timed out after ${ms}ms`));
    }, ms);

    promise
      .then(result => {
        clearTimeout(timeoutId);
        resolve(result);
      })
      .catch(error => {
        clearTimeout(timeoutId);
        reject(error);
      });
  });
}
```

---

## Chapter 13: Callbacks

### Exercise 1: Callback to Promise

**Problem Statement:**
Convert a callback-based `fetchData(url, callback)` function to return a Promise.

**Input/Output:**
```js
// Original callback version
fetchData("/api/users", (error, data) => {
  if (error) console.error(error);
  else console.log(data);
});

// Promise version
const data = await fetchDataPromise("/api/users");
```

**Difficulty:** Easy

**Solution:**
```js
function fetchDataPromise(url) {
  return new Promise((resolve, reject) => {
    fetchData(url, (error, data) => {
      if (error) reject(error);
      else resolve(data);
    });
  });
}

// Wrapper for demonstration
function fetchData(url, callback) {
  setTimeout(() => {
    if (url) callback(null, { users: [] });
    else callback(new Error("Invalid URL"));
  }, 100);
}
```

---

### Exercise 2: Parallel Callback Executor

**Problem Statement:**
Create a `parallelExec(tasks, callback)` function that executes multiple callback-based tasks in parallel and calls the callback when all complete.

**Input/Output:**
```js
const tasks = [
  (done) => setTimeout(() => done(null, "task1"), 100),
  (done) => setTimeout(() => done(null, "task2"), 200),
  (done) => setTimeout(() => done(null, "task3"), 150),
];

parallelExec(tasks, (error, results) => {
  console.log(results); // ["task1", "task2", "task3"]
});
```

**Difficulty:** Medium

**Solution:**
```js
function parallelExec(tasks, callback) {
  const results = [];
  let completed = 0;
  let hasError = false;

  if (tasks.length === 0) {
    return callback(null, []);
  }

  tasks.forEach((task, index) => {
    task((error, result) => {
      if (hasError) return;

      if (error) {
        hasError = true;
        return callback(error);
      }

      results[index] = result;
      completed++;

      if (completed === tasks.length) {
        callback(null, results);
      }
    });
  });
}
```

---

### Exercise 3: Serial Task Runner

**Problem Statement:**
Create a `serialRun(tasks, callback)` function that executes tasks sequentially, passing each result to the next task.

**Input/Output:**
```js
const tasks = [
  (done) => done(null, 1),
  (prev, done) => done(null, prev + 10),
  (prev, done) => done(null, prev * 2),
];

serialRun(tasks, (error, result) => {
  console.log(result); // (1 + 10) * 2 = 22
});
```

**Difficulty:** Medium

**Solution:**
```js
function serialRun(tasks, callback) {
  let index = 0;

  function runNext(prevResult) {
    if (index >= tasks.length) {
      return callback(null, prevResult);
    }

    const task = tasks[index++];
    task(prevResult, (error, result) => {
      if (error) return callback(error);
      runNext(result);
    });
  }

  runNext(null);
}
```

---

### Exercise 4: Callback-Based Event Emitter

**Problem Statement:**
Create an `EventEmitter` class with `on(event, callback)`, `off(event, callback)`, and `emit(event, ...args)` methods.

**Input/Output:**
```js
const emitter = new EventEmitter();
const handler = (msg) => console.log(msg);

emitter.on("message", handler);
emitter.emit("message", "Hello"); // "Hello"
emitter.off("message", handler);
emitter.emit("message", "World"); // (nothing logged)
```

**Difficulty:** Medium

**Solution:**
```js
class EventEmitter {
  constructor() {
    this.events = {};
  }

  on(event, callback) {
    if (!this.events[event]) {
      this.events[event] = [];
    }
    this.events[event].push(callback);
    return this;
  }

  off(event, callback) {
    if (!this.events[event]) return this;

    this.events[event] = this.events[event].filter(cb => cb !== callback);
    return this;
  }

  emit(event, ...args) {
    if (!this.events[event]) return false;

    this.events[event].forEach(callback => callback(...args));
    return true;
  }
}
```

---

### Exercise 5: Simple Middleware System

**Problem Statement:**
Create a `Middleware` class that allows adding middleware functions and executing them in order with a final handler.

**Input/Output:**
```js
const mw = new Middleware();
mw.use((data, next) => {
  data.timestamp = Date.now();
  next();
});
mw.use((data, next) => {
  data.validated = true;
  next();
});

mw.execute({ name: "test" }, (result) => {
  console.log(result);
  // { name: "test", timestamp: 1234567890, validated: true }
});
```

**Difficulty:** Hard

**Solution:**
```js
class Middleware {
  constructor() {
    this.middlewares = [];
  }

  use(fn) {
    this.middlewares.push(fn);
    return this;
  }

  execute(data, finalHandler) {
    let index = 0;

    const next = () => {
      if (index >= this.middlewares.length) {
        return finalHandler(data);
      }

      const middleware = this.middlewares[index++];
      middleware(data, next);
    };

    next();
  }
}
```

---

## Chapter 14: Promises

### Exercise 1: Implement Promise.all

**Problem Statement:**
Implement `promiseAll(promises)` that takes an array of promises and resolves when all promises resolve, or rejects if any reject.

**Input/Output:**
```js
const p1 = Promise.resolve(1);
const p2 = Promise.resolve(2);
const p3 = Promise.resolve(3);

const result = await promiseAll([p1, p2, p3]);
// result: [1, 2, 3]
```

**Difficulty:** Medium

**Solution:**
```js
function promiseAll(promises) {
  return new Promise((resolve, reject) => {
    const results = [];
    let completed = 0;

    if (promises.length === 0) {
      return resolve([]);
    }

    promises.forEach((promise, index) => {
      Promise.resolve(promise)
        .then(value => {
          results[index] = value;
          completed++;

          if (completed === promises.length) {
            resolve(results);
          }
        })
        .catch(reject);
    });
  });
}
```

---

### Exercise 2: Implement Promise.race

**Problem Statement:**
Implement `promiseRace(promises)` that resolves or rejects with the first settled promise.

**Input/Output:**
```js
const p1 = new Promise(resolve => setTimeout(() => resolve("slow"), 200));
const p2 = new Promise(resolve => setTimeout(() => resolve("fast"), 100));

const result = await promiseRace([p1, p2]);
// result: "fast"
```

**Difficulty:** Medium

**Solution:**
```js
function promiseRace(promises) {
  return new Promise((resolve, reject) => {
    promises.forEach(promise => {
      Promise.resolve(promise).then(resolve, reject);
    });
  });
}
```

---

### Exercise 3: Promise-Based Delay

**Problem Statement:**
Create a `delay(ms, value)` function that returns a promise resolving to `value` after `ms` milliseconds.

**Input/Output:**
```js
const result = await delay(1000, "hello");
// result: "hello" after 1 second
```

**Difficulty:** Easy

**Solution:**
```js
function delay(ms, value) {
  return new Promise(resolve => {
    setTimeout(() => resolve(value), ms);
  });
}
```

---

### Exercise 4: Promise Pool with Concurrency Limit

**Problem Statement:**
Create a `promisePool(tasks, concurrency)` function that executes up to `concurrency` promises at a time from an array of promise-returning functions.

**Input/Output:**
```js
const tasks = [
  () => delay(100, "task1"),
  () => delay(50, "task2"),
  () => delay(150, "task3"),
  () => delay(75, "task4"),
];

const results = await promisePool(tasks, 2);
// Only 2 tasks run at a time
```

**Difficulty:** Hard

**Solution:**
```js
async function promisePool(tasks, concurrency) {
  const results = [];
  const executing = new Set();

  for (let i = 0; i < tasks.length; i++) {
    const task = tasks[i];
    const promise = task().then(result => {
      executing.delete(promise);
      results[i] = result;
    });

    executing.add(promise);

    if (executing.size >= concurrency) {
      await Promise.race(executing);
    }
  }

  await Promise.all(executing);
  return results;
}
```

---

### Exercise 5: Cancellable Promise

**Problem Statement:**
Create a `cancellablePromise(promise)` function that returns a promise with a `cancel()` method. When cancelled, the promise should reject with a `CancelledError`.

**Input/Output:**
```js
const { promise, cancel } = cancellablePromise(
  new Promise(resolve => setTimeout(() => resolve("done"), 5000))
);

cancel();
// promise rejects with CancelledError
```

**Difficulty:** Hard

**Solution:**
```js
function cancellablePromise(promise) {
  let cancel;

  const wrappedPromise = new Promise((resolve, reject) => {
    cancel = () => reject(new Error("Promise cancelled"));
    promise.then(resolve, reject);
  });

  return { promise: wrappedPromise, cancel };
}

class CancelledError extends Error {
  constructor() {
    super("Promise cancelled");
    this.name = "CancelledError";
  }
}
```

---

### Exercise 6: Promise with Timeout

**Problem Statement:**
Create a `withTimeout(promise, ms)` function that rejects with a `TimeoutError` if the promise doesn't resolve within `ms` milliseconds.

**Input/Output:**
```js
const slowPromise = new Promise(resolve => setTimeout(resolve, 5000));
const result = await withTimeout(slowPromise, 1000);
// Rejects with TimeoutError
```

**Difficulty:** Medium

**Solution:**
```js
function withTimeout(promise, ms) {
  return new Promise((resolve, reject) => {
    const timeoutId = setTimeout(() => {
      reject(new Error(`Timeout after ${ms}ms`));
    }, ms);

    promise
      .then(value => {
        clearTimeout(timeoutId);
        resolve(value);
      })
      .catch(error => {
        clearTimeout(timeoutId);
        reject(error);
      });
  });
}
```

---

## Chapter 15: Async/Await

### Exercise 1: Convert Promise Exercises to Async/Await

**Problem Statement:**
Rewrite the `retry` function from Chapter 12 using async/await syntax instead of raw Promises.

**Input/Output:**
```js
let attempts = 0;
const unstableFn = async () => {
  attempts++;
  if (attempts < 3) throw new Error("Not ready");
  return "Success!";
};

const result = await retryAsync(unstableFn, 5, 100);
// result: "Success!"
```

**Difficulty:** Easy

**Solution:**
```js
async function retryAsync(fn, maxAttempts = 3, baseDelay = 100) {
  let lastError;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;

      if (attempt < maxAttempts) {
        const delay = baseDelay * Math.pow(2, attempt - 1);
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
  }

  throw lastError;
}
```

---

### Exercise 2: Sequential API Calls

**Problem Statement:**
Create an async function that fetches data from multiple endpoints sequentially, passing each result to the next.

**Input/Output:**
```js
const result = await sequentialFetch([
  (prev) => fetch(`/api/user/${prev || "default"}`),
  (prev) => fetch(`/api/posts?userId=${prev.id}`),
  (prev) => fetch(`/api/comments?postId=${prev[0].id}`),
]);
```

**Difficulty:** Medium

**Solution:**
```js
async function sequentialFetch(fetchers) {
  let result = null;

  for (const fetcher of fetchers) {
    result = await fetcher(result);
  }

  return result;
}
```

---

### Exercise 3: Parallel Data Fetcher with Error Handling

**Problem Statement:**
Create a `parallelFetch(urls)` function that fetches multiple URLs in parallel and returns results with individual error handling.

**Input/Output:**
```js
const results = await parallelFetch([
  "/api/users",
  "/api/posts",
  "/api/invalid-endpoint",
]);
// results: [
//   { status: "fulfilled", value: {...} },
//   { status: "fulfilled", value: {...} },
//   { status: "rejected", reason: Error }
// ]
```

**Difficulty:** Medium

**Solution:**
```js
async function parallelFetch(urls) {
  const promises = urls.map(async url => {
    try {
      const response = await fetch(url);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return { status: "fulfilled", value: await response.json() };
    } catch (error) {
      return { status: "rejected", reason: error };
    }
  });

  return Promise.all(promises);
}
```

---

### Exercise 4: Async Generator for Paginated Data

**Problem Statement:**
Create an async generator `fetchPages(baseUrl, pageSize)` that yields pages of data until no more pages are available.

**Input/Output:**
```js
for await (const page of fetchPages("/api/items", 10)) {
  console.log(page);
  // Yields: { data: [...], page: 1 }
  // Yields: { data: [...], page: 2 }
  // Stops when no more data
}
```

**Difficulty:** Hard

**Solution:**
```js
async function* fetchPages(baseUrl, pageSize) {
  let page = 1;

  while (true) {
    const response = await fetch(`${baseUrl}?page=${page}&limit=${pageSize}`);
    const data = await response.json();

    if (data.length === 0) break;

    yield { data, page };
    page++;
  }
}
```

---

### Exercise 5: Async Retry with Backoff

**Problem Statement:**
Create an `asyncRetry(fn, options)` function that retries with exponential backoff, max attempts, and custom delay calculation.

**Input/Output:**
```js
let count = 0;
const fn = async () => {
  count++;
  if (count < 4) throw new Error("Fail");
  return "Success";
};

const result = await asyncRetry(fn, {
  maxAttempts: 5,
  baseDelay: 100,
  maxDelay: 2000,
});
// result: "Success" after 4 attempts
```

**Difficulty:** Hard

**Solution:**
```js
async function asyncRetry(fn, options = {}) {
  const {
    maxAttempts = 3,
    baseDelay = 100,
    maxDelay = 5000,
  } = options;

  let lastError;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;

      if (attempt < maxAttempts) {
        const delay = Math.min(
          baseDelay * Math.pow(2, attempt - 1),
          maxDelay
        );
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
  }

  throw lastError;
}
```

---

## Summary

This exercise set covers:

- **Chapter 10:** Closures, scope, and data privacy patterns
- **Chapter 11:** Event loop, microtasks, and async scheduling
- **Chapter 12:** Error handling, custom errors, and resilience patterns
- **Chapter 13:** Callback patterns and async control flow
- **Chapter 14:** Promise implementation and advanced patterns
- **Chapter 15:** Async/await, generators, and modern async code

Practice these exercises to master JavaScript's asynchronous patterns and closure-based designs.

# Chapter 20: Iterators, Generators & Iterables

JavaScript provides powerful abstractions for working with sequences of data through iterators, iterables, and generators. These patterns enable custom iteration logic, lazy evaluation, and clean interfaces for traversing collections.

---

## 20.1 Iterator Protocol — Visual Guide

### How Iteration Works

```
+-------------------------------------------------------------------+
|                    ITERATION FLOW                                   |
|                                                                     |
|   +----------+    [Symbol.iterator]()    +----------+              |
|   | Iterable | -----------------------> | Iterator |              |
|   +----------+                          +----+-----+              |
|                                          |                         |
|                                +---------v---------+              |
|                                |   .next() call    |              |
|                                +---------+---------+              |
|                                          |                         |
|                                +---------v---------+              |
|                                |  { value, done }  |              |
|                                +---------+---------+              |
|                                          |                         |
|                                +---------v---------+              |
|                                |  done === false?  |              |
|                                +--+--------------+-+              |
|                                   |              |                 |
|                               YES |          NO  |                 |
|                                   v              v                 |
|                          +----------+    +----------+            |
|                          | Use value|    |  STOP    |            |
|                          | call .next   +----------+            |
|                          |   again  |                           |
|                          +----------+                           |
+-------------------------------------------------------------------+
```

### The Iterator Protocol

An iterator is an object that defines a sequence and potentially a return value upon completion. The iterator protocol requires implementing a `next()` method that returns an object with two properties:

- `value`: The current value in the sequence
- `done`: A boolean indicating whether the sequence is complete

### next() Method

```javascript
// Basic iterator
function createIterator(array) {
  let index = 0;

  return {
    next() {
      if (index < array.length) {
        return { value: array[index++], done: false };
      }
      return { value: undefined, done: true };
    }
  };
}

const numbers = [10, 20, 30, 40, 50];
const iterator = createIterator(numbers);

console.log(iterator.next()); // { value: 10, done: false }
console.log(iterator.next()); // { value: 20, done: false }
console.log(iterator.next()); // { value: 30, done: false }
console.log(iterator.next()); // { value: 40, done: false }
console.log(iterator.next()); // { value: 50, done: false }
console.log(iterator.next()); // { value: undefined, done: true }
```

### value and done

```javascript
// Range iterator with value and done
function rangeIterator(start, end, step = 1) {
  let current = start;

  return {
    next() {
      if (current <= end) {
        const value = current;
        current += step;
        return { value, done: false };
      }
      return { value: undefined, done: true };
    }
  };
}

const range = rangeIterator(1, 10, 2);
console.log(range.next()); // { value: 1, done: false }
console.log(range.next()); // { value: 3, done: false }
console.log(range.next()); // { value: 5, done: false }
console.log(range.next()); // { value: 7, done: false }
console.log(range.next()); // { value: 9, done: false }
console.log(range.next()); // { value: undefined, done: true }
```

### Custom Iterators

```javascript
// Object property iterator
function objectIterator(obj) {
  const keys = Object.keys(obj);
  let index = 0;

  return {
    next() {
      if (index < keys.length) {
        const key = keys[index++];
        return { value: [key, obj[key]], done: false };
      }
      return { value: undefined, done: true };
    }
  };
}

const person = { name: 'Alice', age: 30, city: 'New York' };
const iter = objectIterator(person);

console.log(iter.next()); // { value: ['name', 'Alice'], done: false }
console.log(iter.next()); // { value: ['age', 30], done: false }
console.log(iter.next()); // { value: ['city', 'New York'], done: false }
console.log(iter.next()); // { value: undefined, done: true }
```

```javascript
// Reverse array iterator
function reverseIterator(array) {
  let index = array.length - 1;

  return {
    next() {
      if (index >= 0) {
        return { value: array[index--], done: false };
      }
      return { value: undefined, done: true };
    }
  };
}

const colors = ['red', 'green', 'blue', 'yellow'];
const reverseIter = reverseIterator(colors);

console.log(reverseIter.next()); // { value: 'yellow', done: false }
console.log(reverseIter.next()); // { value: 'blue', done: false }
console.log(reverseIter.next()); // { value: 'green', done: false }
console.log(reverseIter.next()); // { value: 'red', done: false }
console.log(reverseIter.next()); // { value: undefined, done: true }
```

```javascript
// Windowed iterator (sliding window)
function windowedIterator(array, size) {
  let index = 0;

  return {
    next() {
      if (index + size <= array.length) {
        const value = array.slice(index, index + size);
        index++;
        return { value, done: false };
      }
      return { value: undefined, done: true };
    }
  };
}

const nums = [1, 2, 3, 4, 5, 6];
const windows = windowedIterator(nums, 3);
console.log(windows.next().value); // [1, 2, 3]
console.log(windows.next().value); // [2, 3, 4]
console.log(windows.next().value); // [3, 4, 5]
console.log(windows.next().value); // [4, 5, 6]
console.log(windows.next().value); // undefined
```

### Infinite Iterators

```javascript
// Infinite counter iterator
function counterIterator(start = 0, step = 1) {
  let current = start;

  return {
    next() {
      const value = current;
      current += step;
      return { value, done: false };
    }
  };
}

const counter = counterIterator(1, 1);
console.log(counter.next()); // { value: 1, done: false }
console.log(counter.next()); // { value: 2, done: false }
console.log(counter.next()); // { value: 3, done: false }
// Never ends...
```

```javascript
// Fibonacci iterator
function fibonacciIterator() {
  let a = 0;
  let b = 1;

  return {
    next() {
      const value = a;
      [a, b] = [b, a + b];
      return { value, done: false };
    }
  };
}

const fib = fibonacciIterator();
console.log(fib.next().value);  // 0
console.log(fib.next().value);  // 1
console.log(fib.next().value);  // 1
console.log(fib.next().value);  // 2
console.log(fib.next().value);  // 3
console.log(fib.next().value);  // 5
console.log(fib.next().value);  // 8
```

```javascript
// Primes iterator
function primesIterator() {
  let num = 2;

  function isPrime(n) {
    if (n < 2) return false;
    for (let i = 2; i <= Math.sqrt(n); i++) {
      if (n % i === 0) return false;
    }
    return true;
  }

  return {
    next() {
      while (!isPrime(num)) {
        num++;
      }
      const value = num;
      num++;
      return { value, done: false };
    }
  };
}

const primes = primesIterator();
for (let i = 0; i < 10; i++) {
  console.log(primes.next().value); // 2, 3, 5, 7, 11, 13, 17, 19, 23, 29
}
```

```javascript
// Alternating iterator
function alternatingIterator(...iterables) {
  const iterators = iterables.map(iter => iter[Symbol.iterator]());
  let currentIndex = 0;
  let exhaustCount = 0;

  return {
    next() {
      while (exhaustCount < iterators.length) {
        const result = iterators[currentIndex].next();
        if (!result.done) {
          currentIndex = (currentIndex + 1) % iterators.length;
          return result;
        }
        exhaustCount++;
        currentIndex = (currentIndex + 1) % iterators.length;
      }
      return { value: undefined, done: true };
    }
  };
}

const alt = alternatingIterator([1, 2, 3], ['a', 'b', 'c']);
console.log(alt.next().value); // 1
console.log(alt.next().value); // 'a'
console.log(alt.next().value); // 2
console.log(alt.next().value); // 'b'
console.log(alt.next().value); // 3
console.log(alt.next().value); // 'c'
console.log(alt.next().done);  // true
```

---

## 20.2 Iterable Protocol — Visual Guide

### Iterable vs Iterator

```
+-------------------------------------------------------------------+
|              ITERABLE vs ITERATOR                                   |
|                                                                     |
|  ITERABLE (has Symbol.iterator method)                             |
|  +------------------------------------------+                      |
|  |  class Range {                           |                      |
|  |    [Symbol.iterator]() {                 |                      |
|  |      return {  // returns ITERATOR       |                      |
|  |        next() { ... },                   |                      |
|  |        [Symbol.iterator]() { return this }|                     |
|  |      };                                  |                      |
|  |    }                                     |                      |
|  |  }                                       |                      |
|  +------------------------------------------+                      |
|                                                                     |
|  ITERATOR (has next() method)                                      |
|  +------------------------------------------+                      |
|  |  {                                       |                      |
|  |    next() {                              |                      |
|  |      return { value, done };             |                      |
|  |    }                                     |                      |
|  |  }                                       |                      |
|  +------------------------------------------+                      |
|                                                                     |
|  BUILT-IN ITERABLES:                                               |
|  Array, String, Map, Set, TypedArray, NodeList, Arguments,        |
|  generators, RegExp (matchAll), Int8Array...                       |
+-------------------------------------------------------------------+
```

### Symbol.iterator

An iterable is an object that implements the `Symbol.iterator` method, which returns an iterator. This is the protocol that enables objects to be used with `for...of` loops and the spread operator.

```javascript
// Making a range object iterable
class Range {
  constructor(start, end, step = 1) {
    this.start = start;
    this.end = end;
    this.step = step;
  }

  [Symbol.iterator]() {
    let current = this.start;
    const end = this.end;
    const step = this.step;

    return {
      next() {
        if (current <= end) {
          const value = current;
          current += step;
          return { value, done: false };
        }
        return { value: undefined, done: true };
      }
    };
  }
}

const range = new Range(1, 5);
for (const num of range) {
  console.log(num); // 1, 2, 3, 4, 5
}
```

### Making Objects Iterable

```javascript
// Iterable string class
class ReversableString {
  constructor(str) {
    this.str = str;
  }

  [Symbol.iterator]() {
    let index = this.str.length - 1;

    return {
      next() {
        if (index >= 0) {
          return { value: this.str[index--], done: false };
        }
        return { value: undefined, done: true };
      }
    };
  }
}

const reversed = new ReversableString('Hello');
for (const char of reversed) {
  process.stdout.write(char + ' '); // o l l e H
}
```

```javascript
// Iterable queue
class Queue {
  constructor() {
    this.items = [];
  }

  enqueue(item) {
    this.items.push(item);
  }

  dequeue() {
    return this.items.shift();
  }

  get size() {
    return this.items.length;
  }

  [Symbol.iterator]() {
    let index = 0;
    const items = [...this.items];

    return {
      next() {
        if (index < items.length) {
          return { value: items[index++], done: false };
        }
        return { value: undefined, done: true };
      }
    };
  }
}

const queue = new Queue();
queue.enqueue('A');
queue.enqueue('B');
queue.enqueue('C');

for (const item of queue) {
  console.log(item); // A, B, C
}

// Spread into array
const asArray = [...queue];
console.log(asArray); // ['A', 'B', 'C']
```

```javascript
// Iterable linked list
class LinkedList {
  #head = null;
  #size = 0;

  add(value) {
    const node = { value, next: null };
    if (!this.#head) {
      this.#head = node;
    } else {
      let current = this.#head;
      while (current.next) current = current.next;
      current.next = node;
    }
    this.#size++;
    return this;
  }

  get size() {
    return this.#size;
  }

  [Symbol.iterator]() {
    let current = this.#head;

    return {
      next() {
        if (current) {
          const value = current.value;
          current = current.next;
          return { value, done: false };
        }
        return { value: undefined, done: true };
      }
    };
  }
}

const list = new LinkedList();
list.add(1).add(2).add(3).add(4);
console.log([...list]); // [1, 2, 3, 4]
```

```javascript
// Iterable tree with multiple traversal orders
class Tree {
  constructor(value) {
    this.value = value;
    this.children = [];
  }

  addChild(value) {
    const child = new Tree(value);
    this.children.push(child);
    return child;
  }

  // Default: depth-first
  [Symbol.iterator]() {
    return this.depthFirst();
  }

  *depthFirst() {
    yield this.value;
    for (const child of this.children) {
      yield* child.depthFirst();
    }
  }

  *breadthFirst() {
    const queue = [this];
    while (queue.length > 0) {
      const node = queue.shift();
      yield node.value;
      for (const child of node.children) {
        queue.push(child);
      }
    }
  }

  *leaves() {
    if (this.children.length === 0) {
      yield this.value;
    } else {
      for (const child of this.children) {
        yield* child.leaves();
      }
    }
  }
}

const tree = new Tree('root');
const child1 = tree.addChild('child1');
const child2 = tree.addChild('child2');
child1.addChild('leaf1');
child1.addChild('leaf2');
child2.addChild('leaf3');

console.log('Default:', [...tree]);             // depth-first
console.log('DFS:', [...tree.depthFirst()]);     // depth-first
console.log('BFS:', [...tree.breadthFirst()]);   // breadth-first
console.log('Leaves:', [...tree.leaves()]);       // leaf nodes only
```

### Built-in Iterables

```javascript
// Arrays are iterables
const arr = [1, 2, 3];
for (const item of arr) {
  console.log(item); // 1, 2, 3
}

// Strings are iterables
const str = 'Hello';
for (const char of str) {
  console.log(char); // H, e, l, l, o
}

// Maps are iterables
const map = new Map([['a', 1], ['b', 2], ['c', 3]]);
for (const [key, value] of map) {
  console.log(`${key}: ${value}`); // a: 1, b: 2, c: 3
}

// Sets are iterables
const set = new Set([1, 2, 3, 4, 5]);
for (const value of set) {
  console.log(value); // 1, 2, 3, 4, 5
}

// TypedArrays are iterables
const typedArr = new Uint8Array([10, 20, 30]);
for (const val of typedArr) {
  console.log(val); // 10, 20, 30
}

// Arguments object is iterable
function test() {
  for (const arg of arguments) {
    console.log(arg);
  }
}
test('a', 'b', 'c');
```

```javascript
// Spread operator with iterables
const numbers = [1, 2, 3];
const doubled = [...numbers].map(n => n * 2);
console.log(doubled); // [2, 4, 6]

const stringChars = [...'Hello'];
console.log(stringChars); // ['H', 'e', 'l', 'l', 'o']

const mapCopy = new Map([['x', 1]]);
const mapEntries = [...mapCopy];
console.log(mapEntries); // [['x', 1]]

const setValues = [...new Set([1, 1, 2, 2, 3])];
console.log(setValues); // [1, 2, 3]
```

### Building Custom Iterables

```javascript
// Pattern 1: Paginated iterable
class PaginatedIterable {
  constructor(fetchFn, pageSize = 10) {
    this.fetchFn = fetchFn;
    this.pageSize = pageSize;
  }

  async *[Symbol.asyncIterator]() {
    let page = 1;
    let hasMore = true;

    while (hasMore) {
      const { items, total } = await this.fetchFn(page, this.pageSize);
      for (const item of items) {
        yield item;
      }
      hasMore = page * this.pageSize < total;
      page++;
    }
  }
}

// Pattern 2: Repeat iterable
class RepeatingIterable {
  constructor(iterable, times) {
    this.iterable = iterable;
    this.times = times;
  }

  *[Symbol.iterator]() {
    for (let i = 0; i < this.times; i++) {
      yield* this.iterable;
    }
  }
}

const repeated = new RepeatingIterable([1, 2, 3], 2);
console.log([...repeated]); // [1, 2, 3, 1, 2, 3]

// Pattern 3: Chained iterables
class ChainedIterable {
  constructor(...iterables) {
    this.iterables = iterables;
  }

  *[Symbol.iterator]() {
    for (const iterable of this.iterables) {
      yield* iterable;
    }
  }
}

const chained = new ChainedIterable([1, 2], [3, 4], [5, 6]);
console.log([...chained]); // [1, 2, 3, 4, 5, 6]

// Pattern 4: Peekable iterable
class PeekableIterable {
  constructor(iterable) {
    this.iterable = iterable;
    this.iterator = iterable[Symbol.iterator]();
    this.peeked = null;
  }

  peek() {
    if (this.peeked === null) {
      this.peeked = this.iterator.next();
    }
    return this.peeked;
  }

  next() {
    if (this.peeked !== null) {
      const result = this.peeked;
      this.peeked = null;
      return result;
    }
    return this.iterator.next();
  }

  [Symbol.iterator]() {
    return this;
  }
}

const peekable = new PeekableIterable([1, 2, 3, 4, 5]);
console.log(peekable.peek().value); // 1
console.log(peekable.next().value); // 1
console.log(peekable.peek().value); // 2

// Pattern 5: Buffered iterable (batched)
class BufferedIterable {
  constructor(iterable, bufferSize) {
    this.iterable = iterable;
    this.bufferSize = bufferSize;
  }

  *[Symbol.iterator]() {
    const iterator = this.iterable[Symbol.iterator]();
    let buffer = [];

    for (const item of iterator) {
      buffer.push(item);
      if (buffer.length === this.bufferSize) {
        yield [...buffer];
        buffer = [];
      }
    }

    if (buffer.length > 0) {
      yield buffer;
    }
  }
}

const buffered = new BufferedIterable([1, 2, 3, 4, 5, 6, 7], 3);
console.log([...buffered]); // [[1,2,3], [4,5,6], [7]]
```

---

## 20.3 Generators — Visual Guide

### Generator Flow

```
+-------------------------------------------------------------------+
|                    GENERATOR FLOW                                   |
|                                                                     |
|   function* myGen() {                                              |
|     console.log('start');                                          |
|     yield 1;         --------> returns { value: 1, done: false }  |
|     console.log('resume');                                         |
|     yield 2;         --------> returns { value: 2, done: false }  |
|     console.log('end');                                            |
|     return 3;        --------> returns { value: 3, done: true }   |
|   }                                                                |
|                                                                     |
|   const gen = myGen();                                             |
|   gen.next()  --> 'start'  --> { value: 1, done: false }          |
|   gen.next()  --> 'resume' --> { value: 2, done: false }          |
|   gen.next()  --> 'end'    --> { value: 3, done: true }           |
|                                                                     |
|   +----------+    .next()     +----------+    yield value          |
|   | PAUSED   | -----------> | RUNNING  | ------------->           |
|   | (yield)  | <----------- |          |                          |
|   +----------+    yield      +----------+                          |
|       ^                                                               |
|       |              .next() / return / throw                        |
|       +---------------------------------------+                     |
+-------------------------------------------------------------------+
```

### Function* Syntax

Generators are functions that can be paused and resumed. They are written with an asterisk (`*`) after the `function` keyword.

```javascript
// Basic generator function
function* numberGenerator() {
  yield 1;
  yield 2;
  yield 3;
}

const gen = numberGenerator();
console.log(gen.next()); // { value: 1, done: false }
console.log(gen.next()); // { value: 2, done: false }
console.log(gen.next()); // { value: 3, done: false }
console.log(gen.next()); // { value: undefined, done: true }
```

```javascript
// Generator with loop
function* countUpTo(max) {
  for (let i = 1; i <= max; i++) {
    yield i;
  }
}

const counter = countUpTo(5);
for (const num of counter) {
  console.log(num); // 1, 2, 3, 4, 5
}
```

### yield Keyword

The `yield` keyword pauses the generator function and returns a value. When `next()` is called again, execution resumes from where it left off.

```javascript
// Yield with expressions
function* calculator(a, b) {
  const add = yield `What is ${a} + ${b}?`;
  const subtract = yield `What is ${a} - ${b}?`;
  const multiply = yield `What is ${a} * ${b}?`;
  return { add, subtract, multiply };
}

const calc = calculator(10, 5);
console.log(calc.next());          // { value: 'What is 10 + 5?', done: false }
console.log(calc.next(15));        // { value: 'What is 10 - 5?', done: false }
console.log(calc.next(5));         // { value: 'What is 10 * 5?', done: false }
console.log(calc.next(50));        // { value: { add: 15, subtract: 5, multiply: 50 }, done: true }
```

```javascript
// Yield in a loop
function* filterIterator(array, predicate) {
  for (const item of array) {
    if (predicate(item)) {
      yield item;
    }
  }
}

const numbers = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
const evens = filterIterator(numbers, n => n % 2 === 0);
console.log([...evens]); // [2, 4, 6, 8, 10]
```

```javascript
// Bidirectional communication with yield
function* dialog() {
  let input = yield "What is your name?";
  console.log(`Hello, ${input}!`);

  input = yield "How old are you?";
  console.log(`You are ${input} years old.`);

  input = yield "What is your favorite color?";
  console.log(`Your favorite color is ${input}.`);
}

const d = dialog();
console.log(d.next().value);        // "What is your name?"
console.log(d.next("Alice").value);  // "How old are you?"
console.log(d.next("30").value);     // "What is your favorite color?"
console.log(d.next("blue").value);   // undefined (done: true)
```

### yield* Delegation

The `yield*` expression delegates to another iterable or generator, allowing you to compose generators.

```javascript
// Delegating to another generator
function* innerGenerator() {
  yield 'a';
  yield 'b';
  yield 'c';
}

function* outerGenerator() {
  yield 1;
  yield* innerGenerator();
  yield 2;
}

const gen = outerGenerator();
console.log([...gen]); // [1, 'a', 'b', 'c', 2]
```

```javascript
// Delegating to arrays
function* combinedGenerator() {
  yield* [1, 2, 3];
  yield* ['a', 'b', 'c'];
  yield* new Set([10, 20, 30]);
}

console.log([...combinedGenerator()]); // [1, 2, 3, 'a', 'b', 'c', 10, 20, 30]
```

```javascript
// Recursive tree traversal
class TreeNode {
  constructor(value, children = []) {
    this.value = value;
    this.children = children;
  }

  *traverse() {
    yield this.value;
    for (const child of this.children) {
      yield* child.traverse();
    }
  }
}

const tree = new TreeNode(1, [
  new TreeNode(2, [
    new TreeNode(4),
    new TreeNode(5)
  ]),
  new TreeNode(3, [
    new TreeNode(6)
  ])
]);

console.log([...tree.traverse()]); // [1, 2, 4, 5, 3, 6]
```

```javascript
// Flatten nested arrays
function* flatten(array) {
  for (const item of array) {
    if (Array.isArray(item)) {
      yield* flatten(item);
    } else {
      yield item;
    }
  }
}

const nested = [1, [2, 3], [4, [5, 6]], 7];
console.log([...flatten(nested)]); // [1, 2, 3, 4, 5, 6, 7]
```

### Generator Methods (next, return, throw)

```javascript
// Generator return
function* genWithReturn() {
  yield 1;
  yield 2;
  yield 3;
}

const gen1 = genWithReturn();
console.log(gen1.next());       // { value: 1, done: false }
console.log(gen1.return(100));  // { value: 100, done: true }
console.log(gen1.next());       // { value: undefined, done: true }
```

```javascript
// Generator throw
function* genWithThrow() {
  try {
    yield 1;
    yield 2;
    yield 3;
  } catch (error) {
    console.log('Caught:', error.message);
    yield 'recovered';
  }
}

const gen2 = genWithThrow();
console.log(gen2.next());                                // { value: 1, done: false }
console.log(gen2.next());                                // { value: 2, done: false }
console.log(gen2.throw(new Error('Oops')));              // Caught: Oops -> { value: 'recovered', done: false }
console.log(gen2.next());                                // { value: undefined, done: true }
```

### State Machines with Generators

```javascript
// Traffic light state machine
function* trafficLight() {
  while (true) {
    yield 'RED';
    yield 'YELLOW';
    yield 'GREEN';
  }
}

const light = trafficLight();
console.log(light.next().value); // RED
console.log(light.next().value); // YELLOW
console.log(light.next().value); // GREEN
console.log(light.next().value); // RED (cycles)
```

```javascript
// Game state machine
function* gameState() {
  let score = 0;
  let lives = 3;
  let level = 1;

  while (lives > 0) {
    const action = yield { score, lives, level };

    switch (action) {
      case 'collect':
        score += 100;
        break;
      case 'hit':
        lives--;
        break;
      case 'levelup':
        level++;
        score += 500;
        break;
      case 'restart':
        score = 0;
        lives = 3;
        level = 1;
        break;
    }
  }

  yield { score, lives, level, gameOver: true };
}

const game = gameState();
console.log(game.next());           // { score: 0, lives: 3, level: 1 }
console.log(game.next('collect'));  // { score: 100, lives: 3, level: 1 }
console.log(game.next('collect'));  // { score: 200, lives: 3, level: 1 }
console.log(game.next('hit'));      // { score: 200, lives: 2, level: 1 }
console.log(game.next('levelup'));  // { score: 700, lives: 2, level: 2 }
console.log(game.next('hit'));      // { score: 700, lives: 1, level: 2 }
console.log(game.next('hit'));      // { score: 700, lives: 0, level: 2 }
console.log(game.next());          // { score: 700, lives: 0, level: 2, gameOver: true }
```

### More Generator Use Cases

```javascript
// Use Case 1: Infinite sequence with take
function* naturals() {
  let n = 0;
  while (true) yield n++;
}

function* take(iterable, count) {
  let taken = 0;
  for (const item of iterable) {
    if (taken >= count) return;
    yield item;
    taken++;
  }
}

console.log([...take(naturals(), 5)]); // [0, 1, 2, 3, 4]

// Use Case 2: Generator-based pipeline
function* map(iterable, fn) {
  for (const item of iterable) {
    yield fn(item);
  }
}

function* filter(iterable, predicate) {
  for (const item of iterable) {
    if (predicate(item)) yield item;
  }
}

function reduce(iterable, fn, initial) {
  let acc = initial;
  for (const item of iterable) {
    acc = fn(acc, item);
  }
  return acc;
}

const pipeline = reduce(
  filter(
    map(naturals(), x => x * x),
    x => x > 10
  ),
  (sum, x) => sum + x,
  0
);
console.log(pipeline); // 38 (16 + 25 + 36 + 49 + ...)

// Use Case 3: Memoized generator
function* memoizedGenerator(seed, fn) {
  let current = seed;
  while (true) {
    yield current;
    current = fn(current);
  }
}

const powers = memoizedGenerator(2, x => x * 2);
console.log([...take(powers, 8)]); // [2, 4, 8, 16, 32, 64, 128, 256]

// Use Case 4: Parallel generators
function* zip(...iterables) {
  const iterators = iterables.map(i => i[Symbol.iterator]());
  while (true) {
    const results = iterators.map(i => i.next());
    if (results.some(r => r.done)) return;
    yield results.map(r => r.value);
  }
}

const names = (function* () { yield 'Alice'; yield 'Bob'; yield 'Charlie'; })();
const ages = (function* () { yield 30; yield 25; yield 35; })();

for (const [name, age] of zip(names, ages)) {
  console.log(`${name}: ${age}`);
}
// Alice: 30, Bob: 25, Charlie: 35

// Use Case 5: Coroutine pattern
function* coroutine() {
  const a = yield 'First input';
  const b = yield 'Second input';
  return `Got: ${a} and ${b}`;
}

const co = coroutine();
console.log(co.next().value);      // 'First input'
console.log(co.next('hello').value); // 'Second input'
console.log(co.next('world').value); // 'Got: hello and world'
```

---

## 20.4 for...of Loop Internals

### How for...of Works

The `for...of` loop automatically calls `[Symbol.iterator]()` on the iterable, gets an iterator, and calls `next()` repeatedly until `done` is `true`.

```javascript
// for...of desugared
const arr = [10, 20, 30];

// This:
for (const item of arr) {
  console.log(item);
}

// Is equivalent to:
const iterator = arr[Symbol.iterator]();
let result = iterator.next();
while (!result.done) {
  const item = result.value;
  console.log(item);
  result = iterator.next();
}
```

```javascript
// Custom iterable with for...of
class WordCollection {
  constructor(...words) {
    this.words = words;
  }

  [Symbol.iterator]() {
    let index = 0;
    const words = this.words;

    return {
      next() {
        if (index < words.length) {
          return { value: words[index++].toUpperCase(), done: false };
        }
        return { value: undefined, done: true };
      }
    };
  }
}

const words = new WordCollection('hello', 'world', 'foo', 'bar');
for (const word of words) {
  console.log(word); // HELLO, WORLD, FOO, BAR
}
```

### Custom Iteration

```javascript
// Matrix iterator
class Matrix {
  constructor(rows, cols, initializer) {
    this.rows = rows;
    this.cols = cols;
    this.data = [];
    for (let i = 0; i < rows; i++) {
      this.data[i] = [];
      for (let j = 0; j < cols; j++) {
        this.data[i][j] = initializer(i, j);
      }
    }
  }

  // Row-major iteration
  [Symbol.iterator]() {
    let row = 0;
    let col = 0;
    const data = this.data;

    return {
      next() {
        if (row < data.length) {
          const value = data[row][col];
          col++;
          if (col >= data[row].length) {
            col = 0;
            row++;
          }
          return { value, done: false };
        }
        return { value: undefined, done: true };
      }
    };
  }

  // Custom row iterator
  *rows() {
    for (let i = 0; i < this.rows; i++) {
      yield this.data[i];
    }
  }

  // Custom column iterator
  *columns() {
    for (let j = 0; j < this.cols; j++) {
      yield this.data.map(row => row[j]);
    }
  }
}

const matrix = new Matrix(2, 3, (i, j) => i * 3 + j + 1);
console.log([...matrix]); // [1, 2, 3, 4, 5, 6]

for (const row of matrix.rows()) {
  console.log(row); // [1, 2, 3], [4, 5, 6]
}

for (const col of matrix.columns()) {
  console.log(col); // [1, 4], [2, 5], [3, 6]
}
```

### Break and Return from Generators

```javascript
// Breaking from for...of with generator
function* evenNumbers() {
  let n = 0;
  while (true) {
    yield n;
    n += 2;
  }
}

for (const num of evenNumbers()) {
  if (num > 20) break;
  console.log(num); // 0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20
}
```

```javascript
// Generator with cleanup
function* resourceGenerator() {
  try {
    let resource = acquireResource();
    while (resource) {
      yield processResource(resource);
      resource = acquireResource();
    }
  } finally {
    console.log('Cleanup: releasing resources');
    releaseResources();
  }
}

function acquireResource() { return Math.random() > 0.3 ? {} : null; }
function processResource(r) { return 'processed'; }
function releaseResources() { console.log('Resources released'); }
```

---

## 20.5 Async Iteration

### for await...of

The `for await...of` loop works with async iterables, allowing you to iterate over promises or asynchronous data sources.

```javascript
// Async iterable array
async function* asyncNumbers() {
  for (let i = 1; i <= 5; i++) {
    await new Promise(resolve => setTimeout(resolve, 100));
    yield i;
  }
}

async function main() {
  for await (const num of asyncNumbers()) {
    console.log(num); // 1, 2, 3, 4, 5 (with delays)
  }
}

main();
```

```javascript
// Async iteration over promises
async function processItems() {
  const urls = [
    'https://api.example.com/data1',
    'https://api.example.com/data2',
    'https://api.example.com/data3'
  ];

  async function* fetchAll(urls) {
    for (const url of urls) {
      try {
        const response = await fetch(url);
        const data = await response.json();
        yield data;
      } catch (error) {
        yield { error: error.message };
      }
    }
  }

  for await (const data of fetchAll(urls)) {
    console.log(data);
  }
}
```

### Async Generators

```javascript
// Async generator for paginated data
async function* paginate(baseUrl, pageSize = 10) {
  let page = 1;
  let hasMore = true;

  while (hasMore) {
    const response = await fetch(`${baseUrl}?page=${page}&size=${pageSize}`);
    const data = await response.json();

    for (const item of data.items) {
      yield item;
    }

    hasMore = data.hasMore;
    page++;
  }
}

// Usage
async function fetchAllUsers() {
  for await (const user of paginate('/api/users')) {
    console.log(user);
  }
}
```

```javascript
// Async generator for file reading
async function* readLines(filePath) {
  const fs = require('fs');
  const readline = require('readline');

  const fileStream = fs.createReadStream(filePath);
  const rl = readline.createInterface({
    input: fileStream,
    crlfDelay: Infinity
  });

  let lineNumber = 0;
  for await (const line of rl) {
    yield { lineNumber: lineNumber++, content: line };
  }
}

async function processFile() {
  for await (const { lineNumber, content } of readLines('data.txt')) {
    console.log(`Line ${lineNumber}: ${content}`);
  }
}
```

### Streaming Data Processing

```javascript
// Stream processing with async generators
async function* transformStream(readable) {
  const iterator = readable[Symbol.asyncIterator]();

  while (true) {
    const { value, done } = await iterator.next();
    if (done) break;

    const transformed = value.toString().toUpperCase().trim();
    if (transformed.length > 0) {
      yield transformed;
    }
  }
}
```

```javascript
// WebSocket async iterator
async function* websocketIterator(url) {
  const ws = new WebSocket(url);

  const messages = [];
  let resolve;
  let connected = true;

  ws.onmessage = (event) => {
    if (resolve) {
      resolve({ value: event.data, done: false });
      resolve = null;
    } else {
      messages.push(event.data);
    }
  };

  ws.onclose = () => {
    connected = false;
    if (resolve) {
      resolve({ value: undefined, done: true });
    }
  };

  ws.onerror = (error) => {
    ws.close();
  };

  while (connected || messages.length > 0) {
    if (messages.length > 0) {
      yield messages.shift();
    } else {
      const result = await new Promise(r => {
        resolve = r;
      });
      if (!result.done) {
        yield result.value;
      }
    }
  }
}
```

```javascript
// Async generator for event listening
async function* eventListener(element, eventName) {
  let resolve;
  const handler = (event) => {
    if (resolve) {
      resolve(event);
      resolve = null;
    }
  };

  element.addEventListener(eventName, handler);

  try {
    while (true) {
      const event = await new Promise(r => {
        resolve = r;
      });
      yield event;
    }
  } finally {
    element.removeEventListener(eventName, handler);
  }
}

// Usage
async function trackClicks(button) {
  for await (const event of eventListener(button, 'click')) {
    console.log('Clicked at:', event.clientX, event.clientY);
  }
}
```

### More Async Generator Use Cases

```javascript
// Use Case 1: Rate-limited API polling
async function* pollApi(url, interval, maxAttempts) {
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const response = await fetch(url);
    const data = await response.json();
    yield { data, attempt, timestamp: Date.now() };

    if (data.status === 'complete') return;
    await new Promise(resolve => setTimeout(resolve, interval));
  }
}

// Use Case 2: Async queue consumer
class AsyncQueue {
  #items = [];
  #resolvers = [];

  enqueue(item) {
    if (this.#resolvers.length > 0) {
      const resolve = this.#resolvers.shift();
      resolve({ value: item, done: false });
    } else {
      this.#items.push(item);
    }
  }

  close() {
    for (const resolve of this.#resolvers) {
      resolve({ value: undefined, done: true });
    }
    this.#resolvers = [];
  }

  [Symbol.asyncIterator]() {
    return {
      next: () => {
        if (this.#items.length > 0) {
          return Promise.resolve({ value: this.#items.shift(), done: false });
        }
        return new Promise(resolve => this.#resolvers.push(resolve));
      }
    };
  }
}

// Use Case 3: Batch processor
async function* batchProcess(items, batchSize, processFn) {
  for (let i = 0; i < items.length; i += batchSize) {
    const batch = items.slice(i, i + batchSize);
    const results = await Promise.all(batch.map(processFn));
    yield { batch: i / batchSize + 1, results };
  }
}

// Use Case 4: Async merge of multiple sources
async function* mergeAsync(...asyncIterables) {
  const iterators = asyncIterables.map(i => i[Symbol.asyncIterator]());
  const promises = iterators.map(it => it.next());

  while (promises.length > 0) {
    const { index, result } = await Promise.race(
      promises.map((p, i) => p.then(r => ({ index: i, result: r })))
    );

    if (result.done) {
      promises.splice(index, 1);
      iterators.splice(index, 1);
    } else {
      yield result.value;
      promises[index] = iterators[index].next();
    }
  }
}

// Use Case 5: Async generator with error retry
async function* fetchWithRetry(urls, maxRetries = 3) {
  for (const url of urls) {
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        const response = await fetch(url);
        const data = await response.json();
        yield { url, data, attempt };
        break;
      } catch (error) {
        if (attempt === maxRetries) {
          yield { url, error: error.message, attempt };
        } else {
          await new Promise(r => setTimeout(r, 1000 * attempt));
        }
      }
    }
  }
}
```

---

## 20.6 When to Use & Common Mistakes

### When to Use Each

| Scenario | Recommendation |
|----------|---------------|
| Simple sequential access | for...of with built-in iterable |
| Lazy evaluation | Generator function |
| Infinite sequences | Generator function with break |
| Async data sources | Async generator + for await...of |
| Custom data structure | Implement Symbol.iterator |
| Tree/graph traversal | Generator with yield* |
| Pipeline processing | Generator composition |
| State machine | Generator with yield |
| Paginated API | Async generator |

### Common Mistakes

```javascript
// MISTAKE 1: Not implementing Symbol.iterator for for...of
class BadCollection {
  constructor() { this.items = [1, 2, 3]; }
}
// for (const item of new BadCollection()) {} // TypeError: not iterable

// FIX: Implement Symbol.iterator
class GoodCollection {
  constructor() { this.items = [1, 2, 3]; }
  *[Symbol.iterator]() { yield* this.items; }
}

// MISTAKE 2: Forgetting generators are lazy
function* generateNumbers() {
  console.log('Generating...');
  yield 1;
  yield 2;
  yield 3;
}

const gen = generateNumbers(); // Nothing logged yet!
// Must call .next() or iterate to execute

// MISTAKE 3: Using next() after done
const gen2 = (function* () { yield 1; })();
gen2.next(); // { value: 1, done: false }
gen2.next(); // { value: undefined, done: true }
gen2.next(); // { value: undefined, done: true } — no error, but wasteful

// MISTAKE 4: Mixing async and sync iterators
async function* asyncGen() { yield 1; }
const syncArr = [1, 2, 3];

// WRONG: Can't use for...of on async iterator
// for (const x of asyncGen()) {} // TypeError

// RIGHT: Use for await...of
async function example() {
  for await (const x of asyncGen()) {
    console.log(x);
  }
}

// MISTAKE 5: Not handling generator cleanup
// BAD: Resource leak
function* badGenerator() {
  const resource = acquireResource();
  yield processResource(resource);
  // resource never released!
}

// GOOD: Use try/finally
function* goodGenerator() {
  const resource = acquireResource();
  try {
    yield processResource(resource);
  } finally {
    releaseResource(resource);
  }
}
```

---
---

# Chapter 21: Design Patterns in JavaScript

Design patterns are reusable solutions to common problems in software design. JavaScript, with its flexible nature, supports many classic and modern design patterns.

---

## 21.1 Singleton Pattern

### UML Diagram

```
+-------------------------------------------------------------------+
|                        SINGLETON                                    |
|                                                                     |
|  +------------------+       +------------------+                  |
|  |    Singleton     |       |    Client(s)     |                  |
|  +------------------+       +------------------+                  |
|  | -instance: static|<------|                  |                  |
|  +------------------+       +------------------+                  |
|  | +getInstance()   |       | uses singleton   |                  |
|  +------------------+       +------------------+                  |
|                                                                     |
|  Ensures a class has only ONE instance and provides a global      |
|  point of access to it.                                            |
+-------------------------------------------------------------------+
```

### Implementation

```javascript
// Classic Singleton
class Singleton {
  static #instance = null;

  constructor() {
    if (Singleton.#instance) {
      return Singleton.#instance;
    }
    this.timestamp = Date.now();
    Singleton.#instance = this;
  }

  static getInstance() {
    if (!Singleton.#instance) {
      Singleton.#instance = new Singleton();
    }
    return Singleton.#instance;
  }
}

const s1 = new Singleton();
const s2 = Singleton.getInstance();
console.log(s1 === s2); // true
```

```javascript
// Singleton with closure
const DatabaseConnection = (function () {
  let instance = null;

  class DatabaseConnection {
    constructor(host, port) {
      this.host = host;
      this.port = port;
      this.connected = false;
    }

    connect() {
      this.connected = true;
      console.log(`Connected to ${this.host}:${this.port}`);
    }

    disconnect() {
      this.connected = false;
      console.log('Disconnected');
    }
  }

  return {
    getInstance(host = 'localhost', port = 5432) {
      if (!instance) {
        instance = new DatabaseConnection(host, port);
      }
      return instance;
    }
  };
})();

const db1 = DatabaseConnection.getInstance('db.example.com', 5432);
const db2 = DatabaseConnection.getInstance('other.host', 3000);
console.log(db1 === db2); // true (same instance, port is still 5432)
db1.connect(); // Connected to db.example.com:5432
```

### Use Cases

```javascript
// Configuration singleton
class Config {
  static #instance = null;
  #settings = {};

  constructor() {
    if (Config.#instance) {
      return Config.#instance;
    }
    Config.#instance = this;
  }

  set(key, value) {
    this.#settings[key] = value;
    return this;
  }

  get(key, defaultValue = undefined) {
    return this.#settings[key] ?? defaultValue;
  }

  getAll() {
    return { ...this.#settings };
  }
}

const config = new Config();
config.set('theme', 'dark').set('language', 'en').set('debug', true);

const config2 = new Config();
console.log(config2.get('theme')); // 'dark'
console.log(config === config2);   // true
```

### Module Singleton

```javascript
// Module as singleton (Node.js style)
// logger.js
const Logger = (function () {
  let instance = null;
  const logs = [];

  class Logger {
    constructor(prefix = 'APP') {
      this.prefix = prefix;
    }

    log(message) {
      const entry = `[${this.prefix}] ${new Date().toISOString()}: ${message}`;
      logs.push(entry);
      console.log(entry);
    }

    getLogs() {
      return [...logs];
    }
  }

  return {
    getInstance(prefix) {
      if (!instance) {
        instance = new Logger(prefix);
      }
      return instance;
    }
  };
})();

const logger1 = Logger.getInstance('SERVER');
const logger2 = Logger.getInstance('CLIENT');
logger1.log('Server started'); // [SERVER] 2024-...: Server started
logger2.log('Client connected'); // [SERVER] 2024-...: Client connected
console.log(logger1 === logger2); // true
```

### When to Use / When NOT to Use

| Use When | Avoid When |
|----------|------------|
| Exactly one instance needed | Testing (hard to mock) |
| Shared resource (DB connection) | Dependency injection is preferred |
| Global coordination point | Multiple instances might be needed later |
| Configuration management | Overkill for simple utilities |
| Logging service | Tight coupling is a concern |

---

## 21.2 Factory Pattern

### UML Diagram

```
+-------------------------------------------------------------------+
|                        FACTORY PATTERN                              |
|                                                                     |
|  +------------------+                                              |
|  |  Factory         |                                              |
|  +------------------+       +------------------+                  |
|  | +create(type)    |------>|  Product (base)  |                  |
|  +------------------+       +------------------+                  |
|                               |       |       |                   |
|                          +----+--+ +--+----+ +------+             |
|                          |ProductA| |ProductB| |ProductC|         |
|                          +--------+ +--------+ +--------+         |
|                                                                     |
|  Creates objects without specifying their exact class.            |
|  The creation logic is encapsulated in the factory.               |
+-------------------------------------------------------------------+
```

### Simple Factory

```javascript
// Simple factory
class Car {
  constructor(make, model, year) {
    this.make = make;
    this.model = model;
    this.year = year;
    this.type = 'car';
  }
}

class Truck {
  constructor(make, model, year, payload) {
    this.make = make;
    this.model = model;
    this.year = year;
    this.payload = payload;
    this.type = 'truck';
  }
}

class Motorcycle {
  constructor(make, model, year) {
    this.make = make;
    this.model = model;
    this.year = year;
    this.type = 'motorcycle';
  }
}

class VehicleFactory {
  static create(type, make, model, year, payload) {
    switch (type) {
      case 'car':
        return new Car(make, model, year);
      case 'truck':
        return new Truck(make, model, year, payload);
      case 'motorcycle':
        return new Motorcycle(make, model, year);
      default:
        throw new Error(`Unknown vehicle type: ${type}`);
    }
  }
}

const car = VehicleFactory.create('car', 'Toyota', 'Camry', 2024);
const truck = VehicleFactory.create('truck', 'Ford', 'F-150', 2024, 1000);
const motorcycle = VehicleFactory.create('motorcycle', 'Honda', 'CBR', 2024);

console.log(car.type);       // 'car'
console.log(truck.payload);  // 1000
console.log(motorcycle.type); // 'motorcycle'
```

```javascript
// Factory with configuration
class NotificationFactory {
  static create(type, message, options = {}) {
    const notification = { type, message, timestamp: Date.now(), ...options };

    switch (type) {
      case 'email':
        return { ...notification, to: options.to, subject: options.subject };
      case 'sms':
        return { ...notification, phone: options.phone };
      case 'push':
        return { ...notification, deviceId: options.deviceId };
      default:
        throw new Error(`Unknown notification type: ${type}`);
    }
  }
}

const email = NotificationFactory.create('email', 'Hello!', {
  to: 'user@example.com',
  subject: 'Welcome'
});

const sms = NotificationFactory.create('sms', 'Your code is 1234', {
  phone: '+1234567890'
});

console.log(email); // { type: 'email', message: 'Hello!', to: 'user@example.com', subject: 'Welcome', timestamp: ... }
console.log(sms);   // { type: 'sms', message: 'Your code is 1234', phone: '+1234567890', timestamp: ... }
```

### Abstract Factory

```javascript
// Abstract factory for UI components
class Button {
  render() { throw new Error('Abstract method'); }
}

class Input {
  render() { throw new Error('Abstract method'); }
}

class DarkButton extends Button {
  render() {
    return '<button class="dark-btn">Dark Button</button>';
  }
}

class LightButton extends Button {
  render() {
    return '<button class="light-btn">Light Button</button>';
  }
}

class DarkInput extends Input {
  render() {
    return '<input class="dark-input" />';
  }
}

class LightInput extends Input {
  render() {
    return '<input class="light-input" />';
  }
}

class UIFactory {
  createButton() { throw new Error('Abstract method'); }
  createInput() { throw new Error('Abstract method'); }
}

class DarkThemeFactory extends UIFactory {
  createButton() { return new DarkButton(); }
  createInput() { return new DarkInput(); }
}

class LightThemeFactory extends UIFactory {
  createButton() { return new LightButton(); }
  createInput() { return new LightInput(); }
}

function buildUI(factory) {
  const button = factory.createButton();
  const input = factory.createInput();
  return { button: button.render(), input: input.render() };
}

const darkUI = buildUI(new DarkThemeFactory());
const lightUI = buildUI(new LightThemeFactory());
console.log(darkUI);  // { button: '<button class="dark-btn">Dark Button</button>', input: '<input class="dark-input" />' }
console.log(lightUI); // { button: '<button class="light-btn">Light Button</button>', input: '<input class="light-input" />' }
```

### When to Use / When NOT to Use

| Use When | Avoid When |
|----------|------------|
| Object creation is complex | Simple object creation (just use `new`) |
| Many similar object types | Only one product type exists |
| Need to decouple creation from usage | Creation logic is trivial |
| Runtime type selection needed | Compile-time type is known |
| Object pool management | Performance-critical inner loops |

---

## 21.3 Observer Pattern

### UML Diagram

```
+-------------------------------------------------------------------+
|                     OBSERVER PATTERN                                |
|                                                                     |
|  +------------------+       +------------------+                  |
|  |     Subject      |       |    Observer      |                  |
|  +------------------+       +------------------+                  |
|  | -observers: []   |------>| +update(data)    |                  |
|  | +subscribe(obs)  |       +------------------+                  |
|  | +unsubscribe(obs)|              ^   ^                          |
|  | +notify(data)    |              |   |                          |
|  +------------------+       +------+ +------+                    |
|                              |Obs1  | |Obs2  |                    |
|                              +------+ +------+                    |
|                                                                     |
|  Defines a one-to-many dependency between objects so that when     |
|  one object changes state, all dependents are notified.           |
+-------------------------------------------------------------------+
```

### Subject/Observer Implementation

```javascript
// Classic Observer pattern
class Subject {
  constructor() {
    this.observers = [];
  }

  subscribe(observer) {
    this.observers.push(observer);
    return () => this.unsubscribe(observer);
  }

  unsubscribe(observer) {
    this.observers = this.observers.filter(obs => obs !== observer);
  }

  notify(data) {
    this.observers.forEach(observer => observer.update(data));
  }
}

class Observer {
  constructor(name) {
    this.name = name;
  }

  update(data) {
    console.log(`${this.name} received: ${data}`);
  }
}

const subject = new Subject();
const observer1 = new Observer('Observer 1');
const observer2 = new Observer('Observer 2');

const unsub1 = subject.subscribe(observer1);
subject.subscribe(observer2);

subject.notify('Hello!'); // Observer 1 received: Hello! / Observer 2 received: Hello!

unsub1();
subject.notify('World!'); // Only Observer 2 received: World!
```

### Event Emitter

```javascript
// Custom Event Emitter
class EventEmitter {
  constructor() {
    this.events = new Map();
  }

  on(event, listener) {
    if (!this.events.has(event)) {
      this.events.set(event, []);
    }
    this.events.get(event).push(listener);
    return () => this.off(event, listener);
  }

  off(event, listener) {
    if (this.events.has(event)) {
      const listeners = this.events.get(event);
      this.events.set(event, listeners.filter(l => l !== listener));
    }
  }

  emit(event, ...args) {
    if (this.events.has(event)) {
      this.events.get(event).forEach(listener => {
        listener(...args);
      });
    }
  }

  once(event, listener) {
    const wrapper = (...args) => {
      listener(...args);
      this.off(event, wrapper);
    };
    return this.on(event, wrapper);
  }
}

const emitter = new EventEmitter();
const unsub = emitter.on('data', (msg) => console.log('Received:', msg));

emitter.emit('data', 'First message'); // Received: First message
emitter.emit('data', 'Second message'); // Received: Second message

unsub();
emitter.emit('data', 'Third message'); // (nothing logged)
```

### Pub/Sub

```javascript
// Pub/Sub with channels
class PubSub {
  constructor() {
    this.channels = new Map();
  }

  subscribe(channel, callback) {
    if (!this.channels.has(channel)) {
      this.channels.set(channel, new Set());
    }
    this.channels.get(channel).add(callback);

    return () => this.unsubscribe(channel, callback);
  }

  unsubscribe(channel, callback) {
    if (this.channels.has(channel)) {
      this.channels.get(channel).delete(callback);
    }
  }

  publish(channel, data) {
    if (this.channels.has(channel)) {
      this.channels.get(channel).forEach(callback => {
        callback(data);
      });
    }
  }
}

const pubsub = new PubSub();
pubsub.subscribe('news', (article) => console.log('News:', article.title));
pubsub.subscribe('news', (article) => console.log('Breaking:', article.title));

pubsub.publish('news', { title: 'JavaScript Update', body: '...' });
// News: JavaScript Update
// Breaking: JavaScript Update
```

### When to Use / When NOT to Use

| Use When | Avoid When |
|----------|------------|
| Many objects need notification | Simple one-to-one relationship |
| Loose coupling desired | Tight coupling is acceptable |
| Event-driven architecture | Synchronous processing is fine |
| Dynamic subscriptions needed | All dependencies are static |
| GUI event handling | Overkill for simple callbacks |

---

## 21.4 Strategy Pattern

### UML Diagram

```
+-------------------------------------------------------------------+
|                     STRATEGY PATTERN                                |
|                                                                     |
|  +------------------+       +------------------+                  |
|  |     Context      |       | Strategy (interface)|                |
|  +------------------+       +------------------+                  |
|  | -strategy        |<------| +execute(data)   |                  |
|  | +setStrategy(s)  |       +------------------+                  |
|  | +execute()       |              ^   ^   ^                      |
|  +------------------+              |   |   |                      |
|                              +-----+ +-----+ +------+            |
|                              |StratA | |StratB | |StratC|        |
|                              +-------+ +-------+ +------+        |
|                                                                     |
|  Defines a family of algorithms, encapsulates each one, and       |
|  makes them interchangeable.                                      |
+-------------------------------------------------------------------+
```

### Implementation

```javascript
// Basic strategy pattern
class Sorter {
  constructor(strategy) {
    this.strategy = strategy;
  }

  setStrategy(strategy) {
    this.strategy = strategy;
  }

  sort(array) {
    return this.strategy.sort(array);
  }
}

const bubbleSort = {
  name: 'bubble',
  sort(arr) {
    const result = [...arr];
    for (let i = 0; i < result.length; i++) {
      for (let j = 0; j < result.length - i - 1; j++) {
        if (result[j] > result[j + 1]) {
          [result[j], result[j + 1]] = [result[j + 1], result[j]];
        }
      }
    }
    return result;
  }
};

const quickSort = {
  name: 'quick',
  sort(arr) {
    if (arr.length <= 1) return arr;
    const pivot = arr[Math.floor(arr.length / 2)];
    const left = arr.filter(x => x < pivot);
    const middle = arr.filter(x => x === pivot);
    const right = arr.filter(x => x > pivot);
    return [...quickSort.sort(left), ...middle, ...quickSort.sort(right)];
  }
};

const sorter = new Sorter(bubbleSort);
console.log(sorter.sort([3, 1, 4, 1, 5, 9, 2, 6])); // [1, 1, 2, 3, 4, 5, 6, 9]

sorter.setStrategy(quickSort);
console.log(sorter.sort([3, 1, 4, 1, 5, 9, 2, 6])); // [1, 1, 2, 3, 4, 5, 6, 9]
```

### Payment Processing Example

```javascript
// Payment strategies
const PaymentStrategies = {
  creditCard: {
    name: 'Credit Card',
    process(amount, details) {
      console.log(`Processing credit card: $${amount}`);
      return {
        success: true,
        transactionId: `CC-${Date.now()}`,
        amount,
        method: 'creditCard'
      };
    }
  },

  paypal: {
    name: 'PayPal',
    process(amount, details) {
      console.log(`Processing PayPal: $${amount}`);
      return {
        success: true,
        transactionId: `PP-${Date.now()}`,
        amount,
        method: 'paypal',
        email: details.email
      };
    }
  },

  crypto: {
    name: 'Cryptocurrency',
    process(amount, details) {
      console.log(`Processing crypto: $${amount}`);
      return {
        success: true,
        transactionId: `CRYPTO-${Date.now()}`,
        amount,
        method: 'crypto',
        wallet: details.walletAddress
      };
    }
  }
};

class PaymentProcessor {
  constructor(strategy = 'creditCard') {
    this.strategy = PaymentStrategies[strategy];
    this.history = [];
  }

  setStrategy(strategy) {
    this.strategy = PaymentStrategies[strategy];
    return this;
  }

  processPayment(amount, details = {}) {
    const result = this.strategy.process(amount, details);
    this.history.push(result);
    return result;
  }

  getHistory() {
    return [...this.history];
  }
}

const processor = new PaymentProcessor('creditCard');
processor.processPayment(99.99, { cardNumber: '****1234' });
processor.setStrategy('paypal');
processor.processPayment(49.99, { email: 'user@example.com' });
console.log(processor.getHistory());
```

### Validation Strategies

```javascript
// Validation strategies
const ValidationStrategies = {
  required: (value) => {
    if (value === null || value === undefined || value === '') {
      return { valid: false, message: 'Field is required' };
    }
    return { valid: true };
  },

  email: (value) => {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!regex.test(value)) {
      return { valid: false, message: 'Invalid email format' };
    }
    return { valid: true };
  },

  minLength: (min) => (value) => {
    if (value && value.length < min) {
      return { valid: false, message: `Minimum length is ${min}` };
    }
    return { valid: true };
  },

  maxLength: (max) => (value) => {
    if (value && value.length > max) {
      return { valid: false, message: `Maximum length is ${max}` };
    }
    return { valid: true };
  },

  pattern: (regex, message) => (value) => {
    if (!regex.test(value)) {
      return { valid: false, message };
    }
    return { valid: true };
  },

  custom: (fn, message) => (value) => {
    if (!fn(value)) {
      return { valid: false, message };
    }
    return { valid: true };
  }
};

class Validator {
  constructor() {
    this.rules = new Map();
  }

  addField(fieldName, ...strategies) {
    this.rules.set(fieldName, strategies);
    return this;
  }

  validate(data) {
    const errors = {};

    for (const [field, strategies] of this.rules) {
      for (const strategy of strategies) {
        const result = strategy(data[field]);
        if (!result.valid) {
          if (!errors[field]) errors[field] = [];
          errors[field].push(result.message);
          break;
        }
      }
    }

    return {
      valid: Object.keys(errors).length === 0,
      errors
    };
  }
}

const validator = new Validator();
validator
  .addField('name', ValidationStrategies.required, ValidationStrategies.minLength(2))
  .addField('email', ValidationStrategies.required, ValidationStrategies.email)
  .addField('password', ValidationStrategies.required, ValidationStrategies.minLength(8));

const result1 = validator.validate({
  name: '',
  email: 'invalid-email',
  password: '123'
});

const result2 = validator.validate({
  name: 'Alice',
  email: 'alice@example.com',
  password: 'securepass123'
});

console.log(result1);
// { valid: false, errors: { name: ['Field is required'], email: ['Invalid email format'], password: ['Minimum length is 8'] } }

console.log(result2);
// { valid: true, errors: {} }
```

### When to Use / When NOT to Use

| Use When | Avoid When |
|----------|------------|
| Multiple algorithms for same task | Only one algorithm exists |
| Runtime strategy switching needed | Strategy never changes |
| Eliminating conditional statements | Simple if/else is clearer |
| Testing different implementations | All implementations are trivial |
| Payment, sorting, validation logic | Performance-critical tight loops |

---

## 21.5 Decorator Pattern

### UML Diagram

```
+-------------------------------------------------------------------+
|                     DECORATOR PATTERN                               |
|                                                                     |
|  +------------------+       +------------------+                  |
|  |  Component       |<------+ Decorator        |                  |
|  +------------------+       +------------------+                  |
|  | +execute()       |       | -component       |                  |
|  +------------------+       | +execute()       |                  |
|       ^    ^                +------------------+                  |
|       |    |                     ^    ^                            |
|  +----+--+ +------+        +----+--+ +-------+                   |
|  |CompA | |CompB |        |DecA  | |DecB   |                    |
|  +------+ +------+        +------+ +-------+                    |
|                                                                     |
|  Attach additional responsibilities to an object dynamically.     |
|  Decorators provide a flexible alternative to subclassing.        |
+-------------------------------------------------------------------+
```

### Function Decorators

```javascript
// Basic function decorator
function logExecution(fn) {
  return function (...args) {
    console.log(`Calling ${fn.name} with args:`, args);
    const start = performance.now();
    const result = fn.apply(this, args);
    const duration = performance.now() - start;
    console.log(`${fn.name} took ${duration.toFixed(2)}ms`);
    return result;
  };
}

function add(a, b) {
  return a + b;
}

const loggedAdd = logExecution(add);
loggedAdd(2, 3);
// Calling add with args: [2, 3]
// add took 0.01ms
```

```javascript
// Memoization decorator
function memoize(fn) {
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

const fibonacci = memoize(function fib(n) {
  if (n <= 1) return n;
  return fib(n - 1) + fib(n - 2);
});

console.log(fibonacci(40)); // 102334155 (instant)
```

### Class Decorators

```javascript
// Class decorator for logging
function LogClass(originalClass) {
  return class extends originalClass {
    constructor(...args) {
      super(...args);
      console.log(`Created instance of ${originalClass.name}`);
    }
  };
}

@LogClass
class UserService {
  constructor(name) {
    this.name = name;
  }
}
```

### Logging Decorator

```javascript
// Comprehensive logging decorator
function WithLogging(options = {}) {
  const {
    logArgs = true,
    logResult = true,
    logErrors = true,
    logLevel = 'info'
  } = options;

  return function (target, propertyKey, descriptor) {
    const originalMethod = descriptor.value;

    descriptor.value = function (...args) {
      const className = this.constructor?.name || 'Anonymous';
      const prefix = `[${logLevel.toUpperCase()}] ${className}.${propertyKey}`;

      if (logArgs) {
        console.log(`${prefix} called with:`, args);
      }

      try {
        const result = originalMethod.apply(this, args);

        if (logResult && result !== undefined) {
          console.log(`${prefix} returned:`, result);
        }

        return result;
      } catch (error) {
        if (logErrors) {
          console.error(`${prefix} threw:`, error.message);
        }
        throw error;
      }
    };

    return descriptor;
  };
}

class Calculator {
  @WithLogging({ logArgs: true, logResult: true })
  add(a, b) {
    return a + b;
  }

  @WithLogging({ logArgs: true, logErrors: true })
  divide(a, b) {
    if (b === 0) throw new Error('Division by zero');
    return a / b;
  }
}

const calc = new Calculator();
calc.add(5, 3);
calc.divide(10, 2);
// calc.divide(10, 0); // Logs error
```

### When to Use / When NOT to Use

| Use When | Avoid When |
|----------|------------|
| Add behavior without modifying | Simple inheritance suffices |
| Multiple decorators needed | Single modification is enough |
| Runtime behavior changes | Compile-time decoration is fine |
| Logging, caching, validation | Performance-critical code |
| Cross-cutting concerns | Core business logic |

---

## 21.6 Proxy Pattern

### UML Diagram

```
+-------------------------------------------------------------------+
|                     PROXY PATTERN                                   |
|                                                                     |
|  +------------------+       +------------------+                  |
|  |     Client       |------>|     Proxy        |                  |
|  +------------------+       +------------------+                  |
|                               | -subject        |                  |
|                               | +request()      |                  |
|                               +------------------+                  |
|                                     |                              |
|                                     v                              |
|                               +------------------+                  |
|                               |     Subject      |                  |
|                               +------------------+                  |
|                               | +request()       |                  |
|                               +------------------+                  |
|                                                                     |
|  Provides a surrogate or placeholder for another object to        |
|  control access to it.                                            |
+-------------------------------------------------------------------+
```

### ES6 Proxy

```javascript
// Basic proxy
const target = {
  name: 'Alice',
  age: 30,
  _secret: 'hidden'
};

const handler = {
  get(obj, prop) {
    if (prop.startsWith('_')) {
      throw new Error(`Access to private property ${prop} denied`);
    }
    return Reflect.get(obj, prop);
  },

  set(obj, prop, value) {
    if (prop === 'age' && typeof value !== 'number') {
      throw new TypeError('Age must be a number');
    }
    return Reflect.set(obj, prop, value);
  }
};

const proxy = new Proxy(target, handler);
console.log(proxy.name);    // 'Alice'
// console.log(proxy._secret); // Error: Access to private property _secret denied
proxy.age = 31;             // Works
// proxy.age = 'thirty';     // TypeError: Age must be a number
```

### Validation Proxies

```javascript
// Type validation proxy
function createValidatedProxy(target, schema) {
  return new Proxy(target, {
    set(obj, prop, value) {
      if (schema[prop]) {
        const { type, required, min, max, pattern } = schema[prop];

        if (required && (value === undefined || value === null)) {
          throw new Error(`${prop} is required`);
        }

        if (type && typeof value !== type) {
          throw new TypeError(`${prop} must be of type ${type}`);
        }

        if (type === 'number') {
          if (min !== undefined && value < min) {
            throw new RangeError(`${prop} must be >= ${min}`);
          }
          if (max !== undefined && value > max) {
            throw new RangeError(`${prop} must be <= ${max}`);
          }
        }

        if (type === 'string' && pattern && !pattern.test(value)) {
          throw new Error(`${prop} does not match required pattern`);
        }
      }

      return Reflect.set(obj, prop, value);
    }
  });
}

const userSchema = {
  name: { type: 'string', required: true },
  age: { type: 'number', min: 0, max: 150 },
  email: { type: 'string', pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/ }
};

const user = createValidatedProxy({}, userSchema);
user.name = 'Alice';
user.age = 30;
user.email = 'alice@example.com';

// user.age = -5;    // RangeError
// user.age = 200;   // RangeError
// user.name = 123;  // TypeError
```

### Logging Proxies

```javascript
// Access logging proxy
function createLoggingProxy(target, name = 'Object') {
  const logs = [];

  const proxy = new Proxy(target, {
    get(obj, prop, receiver) {
      const value = Reflect.get(obj, prop, receiver);
      logs.push({
        action: 'get',
        property: prop,
        value: typeof value === 'function' ? '[Function]' : value,
        timestamp: Date.now()
      });
      return value;
    },

    set(obj, prop, value, receiver) {
      const oldValue = obj[prop];
      logs.push({
        action: 'set',
        property: prop,
        oldValue,
        newValue: value,
        timestamp: Date.now()
      });
      return Reflect.set(obj, prop, value, receiver);
    },

    apply(obj, thisArg, args) {
      logs.push({
        action: 'call',
        function: obj.name,
        args,
        timestamp: Date.now()
      });
      return Reflect.apply(obj, thisArg, args);
    }
  });

  proxy.getLogs = () => [...logs];
  proxy.clearLogs = () => { logs.length = 0; };

  return proxy;
}

const obj = { x: 1, y: 2 };
const logged = createLoggingProxy(obj, 'Coordinates');
logged.x;
logged.y = 10;
console.log(logged.getLogs());
```

### Reactive Proxies

```javascript
// Reactive data proxy (like Vue.js)
function reactive(target, onChange) {
  return new Proxy(target, {
    get(obj, prop, receiver) {
      const value = Reflect.get(obj, prop, receiver);

      if (value !== null && typeof value === 'object') {
        return reactive(value, onChange);
      }

      return value;
    },

    set(obj, prop, value, receiver) {
      const oldValue = obj[prop];
      const result = Reflect.set(obj, prop, value, receiver);

      if (oldValue !== value) {
        onChange?.({
          type: 'set',
          target: obj,
          property: prop,
          oldValue,
          newValue: value
        });
      }

      return result;
    },

    deleteProperty(obj, prop) {
      if (prop in obj) {
        const oldValue = obj[prop];
        const result = Reflect.deleteProperty(obj, prop);

        onChange?.({
          type: 'delete',
          target: obj,
          property: prop,
          oldValue
        });

        return result;
      }
      return false;
    }
  });
}

const state = reactive({ user: { name: 'Alice', age: 30 }, count: 0 }, (change) => {
  console.log('State changed:', change);
});

state.count = 1;              // State changed: { type: 'set', property: 'count', ... }
state.user.name = 'Bob';      // State changed: { type: 'set', property: 'name', ... }
```

### When to Use / When NOT to Use

| Use When | Avoid When |
|----------|------------|
| Access control needed | Simple property access is fine |
| Validation on set/get | No validation needed |
| Logging/tracing | Performance-critical code |
| Reactive data binding | Static data |
| Lazy initialization | Eager initialization is fine |
| Caching/memoization | Simple functions |

---

## 21.7 Mediator Pattern

### UML Diagram

```
+-------------------------------------------------------------------+
|                     MEDIATOR PATTERN                                |
|                                                                     |
|  +------------------+                                              |
|  |    Mediator      |                                              |
|  +------------------+       +------------------+                  |
|  | +notify(sender,  |<----->|  Colleague (base)|                  |
|  |     message)     |       +------------------+                  |
|  +------------------+              ^   ^   ^                       |
|       ^    ^                      |   |   |                       |
|       |    |               +-----+ +-+ +------+                  |
|  +----+--+ +------+       |ColA  | |ColB| |ColC  |               |
|  |ColleagueA| |ColleagueB| +------+ +----+ +------+               |
|  +------+ +------+                                              |
|                                                                     |
|  Defines an object that encapsulates how a set of objects         |
|  interact. Promotes loose coupling by preventing objects from     |
|  referring to each other explicitly.                              |
+-------------------------------------------------------------------+
```

### Chat Room Example

```javascript
// Chat room mediator
class ChatRoom {
  constructor(name) {
    this.name = name;
    this.users = new Map();
    this.messageHistory = [];
  }

  register(user) {
    this.users.set(user.name, user);
    user.chatRoom = this;
    this.broadcast({ type: 'system', message: `${user.name} joined the chat` });
  }

  unregister(user) {
    this.users.delete(user.name);
    user.chatRoom = null;
    this.broadcast({ type: 'system', message: `${user.name} left the chat` });
  }

  sendMessage(message, sender, recipient = null) {
    const envelope = {
      type: 'message',
      from: sender.name,
      to: recipient?.name || 'all',
      message,
      timestamp: Date.now()
    };

    this.messageHistory.push(envelope);

    if (recipient) {
      recipient.receive(envelope);
    } else {
      for (const [name, user] of this.users) {
        if (name !== sender.name) {
          user.receive(envelope);
        }
      }
    }
  }

  broadcast(envelope) {
    this.messageHistory.push(envelope);
    for (const [, user] of this.users) {
      user.receive(envelope);
    }
  }

  getHistory() {
    return [...this.messageHistory];
  }
}

class User {
  constructor(name) {
    this.name = name;
    this.chatRoom = null;
    this.inbox = [];
  }

  send(message, recipient = null) {
    if (!this.chatRoom) throw new Error('Not connected to a chat room');
    this.chatRoom.sendMessage(message, this, recipient);
  }

  receive(envelope) {
    this.inbox.push(envelope);
    console.log(`[${envelope.type}] ${envelope.from}: ${envelope.message}`);
  }

  getInbox() {
    return [...this.inbox];
  }
}

const room = new ChatRoom('General');
const alice = new User('Alice');
const bob = new User('Bob');
const charlie = new User('Charlie');

room.register(alice);
room.register(bob);
room.register(charlie);

alice.send('Hello everyone!');
bob.send('Hi Alice!', alice);
charlie.send('Hey folks!');
```

### Air Traffic Control

```javascript
// Air traffic control mediator
class AirTrafficControl {
  constructor() {
    this.aircraft = new Map();
    this.runways = new Map();
    this.eventLog = [];
  }

  registerAircraft(aircraft) {
    this.aircraft.set(aircraft.callsign, aircraft);
    aircraft.atc = this;
  }

  registerRunway(runway) {
    this.runways.set(runway.id, runway);
  }

  requestTakeoff(aircraft, runwayId) {
    const runway = this.runways.get(runwayId);
    if (!runway) {
      this.log(`Runway ${runwayId} not found`);
      return false;
    }

    if (runway.occupied) {
      this.log(`Runway ${runwayId} is occupied. ${aircraft.callsign} must wait.`);
      return false;
    }

    runway.occupied = true;
    runway.currentAircraft = aircraft;
    this.log(`${aircraft.callsign} cleared for takeoff on runway ${runwayId}`);
    return true;
  }

  completeTakeoff(aircraft, runwayId) {
    const runway = this.runways.get(runwayId);
    if (runway) {
      runway.occupied = false;
      runway.currentAircraft = null;
      this.log(`${aircraft.callsign} has taken off. Runway ${runwayId} is now clear.`);
    }
  }

  requestLanding(aircraft, runwayId) {
    const runway = this.runways.get(runwayId);
    if (!runway || runway.occupied) {
      this.log(`${aircraft.callsign} holding pattern - runway ${runwayId} unavailable`);
      return false;
    }

    runway.occupied = true;
    runway.currentAircraft = aircraft;
    this.log(`${aircraft.callsign} cleared to land on runway ${runwayId}`);
    return true;
  }

  completeLanding(aircraft, runwayId) {
    const runway = this.runways.get(runwayId);
    if (runway) {
      runway.occupied = false;
      runway.currentAircraft = null;
      this.log(`${aircraft.callsign} has landed. Runway ${runwayId} is now clear.`);
    }
  }

  log(message) {
    const entry = { message, timestamp: Date.now() };
    this.eventLog.push(entry);
    console.log(`[ATC] ${message}`);
  }
}

class Aircraft {
  constructor(callsign, type) {
    this.callsign = callsign;
    this.type = type;
    this.atc = null;
    this.status = 'grounded';
  }

  requestTakeoff(runwayId) {
    if (this.atc.requestTakeoff(this, runwayId)) {
      this.status = 'taking off';
      setTimeout(() => {
        this.atc.completeTakeoff(this, runwayId);
        this.status = 'airborne';
      }, 2000);
    }
  }

  requestLanding(runwayId) {
    if (this.atc.requestLanding(this, runwayId)) {
      this.status = 'landing';
      setTimeout(() => {
        this.atc.completeLanding(this, runwayId);
        this.status = 'grounded';
      }, 2000);
    }
  }
}

const atc = new AirTrafficControl();
atc.registerRunway({ id: 'RWY-09L', occupied: false });
atc.registerRunway({ id: 'RWY-09R', occupied: false });

const flight1 = new Aircraft('UAL123', 'Boeing 737');
const flight2 = new Aircraft('DAL456', 'Airbus A320');

atc.registerAircraft(flight1);
atc.registerAircraft(flight2);

flight1.requestTakeoff('RWY-09L');
flight2.requestTakeoff('RWY-09L'); // Will be told to wait
```

### When to Use / When NOT to Use

| Use When | Avoid When |
|----------|------------|
| Many-to-many communication | Simple one-to-one |
| Complex object interactions | Direct communication is clear |
| Loose coupling needed | Tight coupling is acceptable |
| Centralized coordination | Decentralized is better |
| UI component communication | Standalone components |
| Event bus / message broker | Simple event handling |

---

## 21.8 State Pattern

### UML Diagram

```
+-------------------------------------------------------------------+
|                     STATE PATTERN                                   |
|                                                                     |
|  +------------------+       +------------------+                  |
|  |    Context       |------>| State (interface)|                  |
|  +------------------+       +------------------+                  |
|  | -state           |<------| +handle()        |                  |
|  | +request()       |       +------------------+                  |
|  | +setState(s)     |              ^   ^   ^                       |
|  +------------------+              |   |   |                       |
|                              +-----+ +-----+ +------+            |
|                              |StateA| |StateB| |StateC|          |
|                              +------+ +------+ +------+          |
|                                                                     |
|  Allows an object to alter its behavior when its internal state   |
|  changes. The object appears to change its class.                |
+-------------------------------------------------------------------+
```

### State Machine Implementation

```javascript
// State machine implementation
class StateMachine {
  constructor(initialState, transitions) {
    this.currentState = initialState;
    this.transitions = transitions;
    this.history = [];
  }

  transition(action) {
    const validTransitions = this.transitions[this.currentState];
    if (validTransitions && validTransitions[action]) {
      const nextState = validTransitions[action];
      this.history.push({
        from: this.currentState,
        action,
        to: nextState,
        timestamp: Date.now()
      });
      this.currentState = nextState;
      return true;
    }
    return false;
  }

  getState() {
    return this.currentState;
  }

  canTransition(action) {
    const validTransitions = this.transitions[this.currentState];
    return validTransitions && validTransitions[action] !== undefined;
  }

  getHistory() {
    return [...this.history];
  }
}

// Traffic light state machine
const trafficLight = new StateMachine('red', {
  red: { next: 'green', emergency: 'yellow' },
  yellow: { next: 'red', emergency: 'red' },
  green: { next: 'yellow', emergency: 'yellow' }
});

console.log(trafficLight.getState()); // 'red'
trafficLight.transition('next');
console.log(trafficLight.getState()); // 'green'
trafficLight.transition('next');
console.log(trafficLight.getState()); // 'yellow'
trafficLight.transition('next');
console.log(trafficLight.getState()); // 'red'
```

### Game States

```javascript
// Game state machine
class Game {
  constructor() {
    this.stateMachine = new StateMachine('menu', {
      menu: { start: 'playing', settings: 'settings' },
      playing: { pause: 'paused', complete: 'victory', die: 'gameover' },
      paused: { resume: 'playing', quit: 'menu' },
      victory: { restart: 'playing', menu: 'menu' },
      gameover: { retry: 'playing', menu: 'menu' },
      settings: { back: 'menu' }
    });

    this.score = 0;
    this.lives = 3;
  }

  start() {
    if (this.stateMachine.transition('start')) {
      this.score = 0;
      this.lives = 3;
      console.log('Game started!');
    }
  }

  pause() {
    if (this.stateMachine.transition('pause')) {
      console.log('Game paused.');
    }
  }

  resume() {
    if (this.stateMachine.transition('resume')) {
      console.log('Game resumed.');
    }
  }

  complete() {
    if (this.stateMachine.transition('complete')) {
      console.log(`Victory! Score: ${this.score}`);
    }
  }

  die() {
    this.lives--;
    if (this.lives <= 0) {
      this.stateMachine.transition('die');
      console.log('Game Over!');
    } else {
      console.log(`Lives remaining: ${this.lives}`);
    }
  }

  getState() {
    return this.stateMachine.getState();
  }
}

const game = new Game();
game.start();
console.log(game.getState()); // 'playing'
game.pause();
console.log(game.getState()); // 'paused'
game.resume();
console.log(game.getState()); // 'playing'
game.complete();
console.log(game.getState()); // 'victory'
```

### UI States

```javascript
// UI component state machine
class UIStateMachine {
  constructor(element) {
    this.element = element;
    this.states = {};
    this.currentState = null;
  }

  addState(name, config) {
    this.states[name] = {
      enter: config.enter || (() => {}),
      exit: config.exit || (() => {}),
      classes: config.classes || []
    };
    return this;
  }

  transition(newState) {
    if (!this.states[newState]) {
      throw new Error(`Unknown state: ${newState}`);
    }

    if (this.currentState) {
      const current = this.states[this.currentState];
      this.element.classList.remove(...current.classes);
      current.exit.call(this);
    }

    const next = this.states[newState];
    this.element.classList.add(...next.classes);
    next.enter.call(this);

    this.currentState = newState;
    return this;
  }
}

// Usage
const button = document.createElement('button');
const uiState = new UIStateMachine(button);

uiState
  .addState('idle', {
    classes: ['btn', 'btn-idle'],
    enter() { this.element.textContent = 'Click me'; }
  })
  .addState('loading', {
    classes: ['btn', 'btn-loading'],
    enter() { this.element.textContent = 'Loading...'; this.element.disabled = true; },
    exit() { this.element.disabled = false; }
  })
  .addState('success', {
    classes: ['btn', 'btn-success'],
    enter() { this.element.textContent = 'Done!'; }
  })
  .addState('error', {
    classes: ['btn', 'btn-error'],
    enter() { this.element.textContent = 'Error!'; }
  });

uiState.transition('idle');
uiState.transition('loading');
uiState.transition('success');
```

```javascript
// Wizard/form state machine
class FormWizard {
  constructor(steps) {
    this.steps = steps;
    this.currentIndex = 0;
    this.data = {};
    this.visited = new Set();
  }

  getCurrentStep() {
    return this.steps[this.currentIndex];
  }

  next() {
    const current = this.getCurrentStep();
    if (current.validate && !current.validate(this.data)) {
      return { success: false, error: 'Validation failed' };
    }

    if (this.currentIndex < this.steps.length - 1) {
      this.visited.add(this.currentIndex);
      this.currentIndex++;
      return { success: true, step: this.getCurrentStep() };
    }
    return { success: false, error: 'Already at last step' };
  }

  previous() {
    if (this.currentIndex > 0) {
      this.currentIndex--;
      return { success: true, step: this.getCurrentStep() };
    }
    return { success: false, error: 'Already at first step' };
  }

  goTo(stepIndex) {
    if (stepIndex >= 0 && stepIndex < this.steps.length) {
      this.currentIndex = stepIndex;
      return { success: true, step: this.getCurrentStep() };
    }
    return { success: false, error: 'Invalid step' };
  }

  setData(key, value) {
    this.data[key] = value;
  }

  getData() {
    return { ...this.data };
  }

  getProgress() {
    return {
      current: this.currentIndex + 1,
      total: this.steps.length,
      percent: Math.round(((this.currentIndex + 1) / this.steps.length) * 100)
    };
  }

  canGoBack() {
    return this.currentIndex > 0;
  }

  canGoForward() {
    return this.currentIndex < this.steps.length - 1;
  }

  isLastStep() {
    return this.currentIndex === this.steps.length - 1;
  }

  isFirstStep() {
    return this.currentIndex === 0;
  }
}

const wizard = new FormWizard([
  { name: 'personal', title: 'Personal Info', validate: (data) => !!data.name },
  { name: 'address', title: 'Address', validate: (data) => !!data.city },
  { name: 'payment', title: 'Payment', validate: (data) => !!data.cardNumber },
  { name: 'confirm', title: 'Confirmation' }
]);

wizard.setData('name', 'Alice');
wizard.setData('email', 'alice@example.com');
wizard.setData('city', 'New York');
wizard.setData('cardNumber', '4111111111111111');

console.log(wizard.getProgress()); // { current: 1, total: 4, percent: 25 }
wizard.next();
console.log(wizard.getProgress()); // { current: 2, total: 4, percent: 50 }
wizard.next();
console.log(wizard.getProgress()); // { current: 3, total: 4, percent: 75 }
wizard.next();
console.log(wizard.getProgress()); // { current: 4, total: 4, percent: 100 }
console.log(wizard.isLastStep());  // true
```

### When to Use / When NOT to Use

| Use When | Avoid When |
|----------|------------|
| Complex state transitions | Simple boolean flags |
| Object behavior depends on state | Only 2-3 states |
| State-specific behavior | Stateless operations |
| UI state management | Simple form validation |
| Game states / workflows | Linear processes |

---

## 21.9 Anti-Patterns

### Common JavaScript Anti-Patterns

```javascript
// ANTI-PATTERN 1: God Object (doing too much)
// BAD:
class App {
  constructor() {
    this.db = new Database();
    this.cache = new Cache();
    this.logger = new Logger();
    this.auth = new Auth();
  }
  // 50+ methods doing everything...
}

// GOOD: Single Responsibility
class UserService {
  constructor(userRepository, logger) {
    this.userRepo = userRepository;
    this.logger = logger;
  }
  // Focused methods only
}

// ANTI-PATTERN 2: Spaghetti Code (no structure)
// BAD:
function handleRequest(req) {
  const db = connectDB();
  const user = db.query(`SELECT * FROM users WHERE id = ${req.id}`);
  const validated = validate(user);
  const transformed = transform(validated);
  const cached = cache.set(req.id, transformed);
  sendEmail(transformed.email, 'Updated!');
  log(`User ${req.id} updated`);
  return transformed;
}

// GOOD: Separated concerns
class UserController {
  constructor(userService, cacheService, emailService, logger) {
    this.userService = userService;
    this.cacheService = cacheService;
    this.emailService = emailService;
    this.logger = logger;
  }

  async handleUpdate(req) {
    const user = await this.userService.update(req.id, req.data);
    this.cacheService.set(req.id, user);
    await this.emailService.send(user.email, 'Updated!');
    this.logger.info(`User ${req.id} updated`);
    return user;
  }
}

// ANTI-PATTERN 3: Golden Hammer (using one pattern for everything)
// BAD: Using Singleton for everything
class EverythingSingleton {
  // Database, Logger, Config, Cache, Service all as singletons...
}

// GOOD: Choose appropriate patterns per concern
// - Singleton for Config, Logger
// - Factory for object creation
// - Strategy for algorithms
// - Observer for events

// ANTI-PATTERN 4: Premature Optimization
// BAD:
const memoizedCache = new Map();
function getUser(id) {
  const key = `user_${id}`;
  if (memoizedCache.has(key)) return memoizedCache.get(key);
  // Complex memoization logic...
}

// GOOD: Measure first, optimize what matters
async function getUser(id) {
  return await db.users.findById(id); // Simple, clear
}

// ANTI-PATTERN 5: Deep Nesting (Callback Hell)
// BAD:
getUser(id, (user) => {
  getOrders(user.id, (orders) => {
    getOrderDetails(orders[0].id, (details) => {
      getShipping(details.shippingId, (shipping) => {
        console.log(shipping);
      });
    });
  });
});

// GOOD: Promises / async-await
async function getShippingInfo(id) {
  const user = await getUser(id);
  const orders = await getOrders(user.id);
  const details = await getOrderDetails(orders[0].id);
  return await getShipping(details.shippingId);
}

// ANTI-PATTERN 6: Mutation-heavy code
// BAD:
const state = { items: [] };
function addItem(item) {
  state.items.push(item); // Mutates original
  return state;
}

// GOOD: Immutable updates
const addItem2 = (state, item) => ({
  ...state,
  items: [...state.items, item]
});

// ANTI-PATTERN 7: Using var everywhere
// BAD:
for (var i = 0; i < 10; i++) {
  setTimeout(() => console.log(i), 100);
}
// Output: 10, 10, 10, 10, 10, 10, 10, 10, 10, 10

// GOOD: Use const/let
for (let i = 0; i < 10; i++) {
  setTimeout(() => console.log(i), 100);
}
// Output: 0, 1, 2, 3, 4, 5, 6, 7, 8, 9
```

### Anti-Pattern Summary

```
+-------------------------------------------------------------------+
|                    ANTI-PATTERNS TO AVOID                          |
|                                                                     |
|  1. God Object        - Does too much, violates SRP              |
|  2. Spaghetti Code    - No structure, hard to maintain            |
|  3. Golden Hammer     - One pattern for all problems              |
|  4. Premature Opt.    - Optimize before measuring                 |
|  5. Callback Hell     - Deep nesting, hard to read                |
|  6. Heavy Mutation    - Hard to track state changes               |
|  7. var usage         - Scoping bugs in loops                     |
|  8. String Concat     - Use template literals                     |
|  9. for...in on arrays - Use for...of or forEach                  |
| 10.== instead of ===  - Type coercion surprises                  |
+-------------------------------------------------------------------+
```

---

## Summary

### Chapter 20 Key Concepts

- **Iterator Protocol**: Objects with a `next()` method returning `{ value, done }`
- **Iterable Protocol**: Objects implementing `Symbol.iterator` for `for...of` support
- **Generators**: Functions that can pause/resume with `yield` and `yield*`
- **Async Iteration**: `for await...of` for async data sources
- **Building Custom Iterables**: Peekable, Buffered, Chained, Paginated iterables
- **Generator Use Cases**: Lazy evaluation, state machines, coroutines, pipelines

### Chapter 21 Key Concepts

| Pattern | Purpose | When to Use |
|---------|---------|-------------|
| Singleton | One instance, global access | Shared resources (DB, Config, Logger) |
| Factory | Create objects without specifying class | Complex creation, type selection |
| Observer | One-to-many event notification | Event systems, reactive updates |
| Strategy | Interchangeable algorithms | Multiple algorithms, runtime switching |
| Decorator | Enhance behavior without modification | Cross-cutting concerns |
| Proxy | Control access to objects | Validation, logging, reactive |
| Mediator | Centralize complex communications | Many-to-many interaction |
| State | Behavior changes with internal state | Complex state machines |

### Anti-Patterns to Avoid

- God Object, Spaghetti Code, Golden Hammer
- Premature Optimization, Callback Hell
- Heavy Mutation, var in loops
- String concatenation, for...of misuse

---

*Next: Chapter 22 - Advanced Functional Programming*

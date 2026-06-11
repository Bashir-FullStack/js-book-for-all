# Chapter 07: Map, Set, WeakMap & WeakSet

JavaScript provides several powerful collection types beyond plain objects and arrays. The `Map`, `Set`, `WeakMap`, and `WeakSet` data structures offer flexible ways to store and retrieve data with efficient lookups and unique value management. Understanding these collections is essential for writing clean, performant, and memory-efficient JavaScript code.

---

## 7.1 Map

A `Map` is a collection of keyed data items, much like an Object. However, unlike Objects, Maps allow keys of **any type** — primitives, objects, functions, and more. Maps maintain insertion order and provide efficient lookups even when the number of entries is large.

### Creating Maps

You can create a Map in several ways:

```js
// Empty Map
const map1 = new Map();
console.log(map1.size); // 0

// Map initialized with an array of [key, value] pairs
const map2 = new Map([
  ['name', 'Alice'],
  ['age', 30],
  [1, 'one'],
  [true, 'yes']
]);
console.log(map2.size); // 4

// Map from another Map (copy constructor)
const map3 = new Map(map2);

// Map from an object's entries
const obj = { a: 1, b: 2, c: 3 };
const map4 = new Map(Object.entries(obj));
console.log(map4.get('a')); // 1
```

The constructor accepts an iterable of `[key, value]` pairs, making it easy to convert arrays and other iterables into Maps. You can also pass an existing Map to create a shallow copy.

```js
// Creating a Map from a二维 array
const pairs = [
  ['first', 1],
  ['second', 2],
  ['third', 3]
];
const map = new Map(pairs);
console.log(map.get('first')); // 1

// Creating a Map from a Set
const set = new Set([['x', 10], ['y', 20]]);
const mapFromSet = new Map(set);
console.log(mapFromSet.get('x')); // 10
```

### set(), get(), has(), delete(), clear()

The core methods of Map allow you to manipulate key-value pairs:

```js
const map = new Map();

// set() — adds or updates a key-value pair
// Returns the Map itself, so you can chain calls
map.set('name', 'Bob');
map.set(42, 'the answer');
map.set(true, 'boolean key');
map.set(null, 'null key');
map.set(undefined, 'undefined key');

// Chaining set() calls
map
  .set('city', 'New York')
  .set('country', 'USA')
  .set('population', 8336817);

// get() — retrieves the value for a given key
console.log(map.get('name'));    // "Bob"
console.log(map.get(42));       // "the answer"
console.log(map.get('missing')); // undefined

// has() — checks if a key exists (returns boolean)
console.log(map.has('name')); // true
console.log(map.has(99));    // false

// delete() — removes a key-value pair (returns true if deleted)
console.log(map.delete('name'));  // true
console.log(map.delete('fake'));  // false
console.log(map.has('name'));     // false

// clear() — removes all entries
map.clear();
console.log(map.size); // 0
```

```js
// Practical example: user session management
const sessions = new Map();

function createSession(userId, data) {
  const sessionId = crypto.randomUUID();
  sessions.set(sessionId, {
    userId,
    data,
    createdAt: Date.now(),
    lastAccessed: Date.now()
  });
  return sessionId;
}

function getSession(sessionId) {
  const session = sessions.get(sessionId);
  if (session) {
    session.lastAccessed = Date.now();
  }
  return session;
}

function destroySession(sessionId) {
  return sessions.delete(sessionId);
}

const sid = createSession(123, { role: 'admin' });
console.log(getSession(sid).userId); // 123
console.log(destroySession(sid));    // true
console.log(sessions.size);          // 0
```

### Size Property

`Map` has a `size` property that returns the number of entries. This is much more convenient than counting keys on a plain object:

```js
const map = new Map();
map.set('a', 1);
map.set('b', 2);
map.set('c', 3);

console.log(map.size); // 3

// Unlike Objects, no utility function needed
const obj = { a: 1, b: 2, c: 3 };
console.log(Object.keys(obj).length); // 3 — verbose

// Size updates automatically
map.delete('a');
console.log(map.size); // 2

map.set('d', 4);
console.log(map.size); // 3
```

### Iteration

Maps are iterable and support several iteration methods. The iteration order is guaranteed to be insertion order:

```js
const map = new Map([
  ['x', 10],
  ['y', 20],
  ['z', 30]
]);

// for...of iteration — iterates over [key, value] pairs
for (const [key, value] of map) {
  console.log(`${key}: ${value}`);
}
// "x: 10"
// "y: 20"
// "z: 30"
```

```js
// forEach method — callback receives (value, key, map)
map.forEach((value, key) => {
  console.log(`${key} => ${value}`);
});
// "x => 10"
// "y => 20"
// "z => 30"
```

```js
// entries() — returns an iterator of [key, value] pairs
for (const [key, value] of map.entries()) {
  console.log(key, value);
}

// keys() — returns an iterator of keys
for (const key of map.keys()) {
  console.log(key);
}
// "x", "y", "z"

// values() — returns an iterator of values
for (const value of map.values()) {
  console.log(value);
}
// 10, 20, 30
```

```js
// Convert Map to array
const entries = [...map.entries()];
console.log(entries);
// [['x', 10], ['y', 20], ['z', 30]]

// Convert keys to array
const keys = [...map.keys()];
console.log(keys); // ['x', 'y', 'z']

// Convert values to array
const values = [...map.values()];
console.log(values); // [10, 20, 30]

// Create a Map from an array
const fromArray = new Map([['a', 1], ['b', 2]]);
```

```js
// Filtering a Map
const scores = new Map([
  ['Alice', 85],
  ['Bob', 62],
  ['Charlie', 91],
  ['Diana', 73]
]);

const passing = new Map(
  [...scores].filter(([name, score]) => score >= 70)
);
console.log([...passing]);
// [['Alice', 85], ['Charlie', 91], ['Diana', 73]]

// Mapping/transforming a Map
const doubled = new Map(
  [...scores].map(([name, score]) => [name, score * 2])
);
console.log([...doubled]);
// [['Alice', 170], ['Bob', 124], ['Charlie', 182], ['Diana', 146]]
```

### Map vs Object

Understanding when to use Map vs Object is crucial:

| Feature | Map | Object |
|---|---|---|
| Key types | Any type (objects, functions, primitives) | Strings and Symbols only |
| Key order | Insertion order guaranteed | Mostly insertion order (numeric keys sorted first) |
| Size | `map.size` property | `Object.keys(obj).length` required |
| Performance | Better for frequent additions/deletions | Better for small, known key sets |
| Iteration | Direct iteration with `for...of` | Requires `Object.keys()`, `Object.entries()` |
| Prototype | No prototype chain by default | Inherited properties can cause issues |
| Serialization | No native JSON serialization | Native JSON support |
| Key equality | SameValueZero algorithm | Strict equality (`===`) |
| Memory | No prototype overhead | Prototype chain overhead |
| Use case | Dynamic collections, non-string keys | Static data structures, JSON data |

```js
// Objects cannot use non-string keys natively
const obj = {};
const numKey = 1;
obj[numKey] = 'one'; // key becomes string "1"
console.log(obj[1]);  // "one" — works, but key is coerced to string
console.log(obj['1']); // "one" — same key

// Maps handle any key type naturally
const map = new Map();
map.set(numKey, 'one');
console.log(map.get(1));  // "one"
console.log(map.get('1')); // undefined — different key

// Objects coerce all keys to strings
const obj2 = {};
const fn = function() {};
obj2[fn] = 'function key';
console.log(obj2['function () {}']); // "function key"

// Maps preserve key types
const map2 = new Map();
map2.set(fn, 'function key');
console.log(map2.get(fn)); // "function key"
```

### When to Use Map

- When you need keys that are not strings or symbols
- When you need to frequently add or remove key-value pairs
- When the number of entries is unknown or dynamic
- When you need guaranteed key order
- When you need to iterate entries directly
- When you need to preserve key types

```js
// Example: counting word frequency
function wordFrequency(text) {
  const freq = new Map();
  const words = text.toLowerCase().split(/\s+/);

  for (const word of words) {
    freq.set(word, (freq.get(word) || 0) + 1);
  }

  return freq;
}

const result = wordFrequency('hello world hello foo hello');
for (const [word, count] of result) {
  console.log(`${word}: ${count}`);
}
// "hello: 3"
// "world: 1"
// "foo: 1"
```

### Map with Complex Keys

Maps can use objects, functions, and other complex values as keys:

```js
// Using objects as keys
const user1 = { id: 1, name: 'Alice' };
const user2 = { id: 2, name: 'Bob' };

const permissions = new Map();
permissions.set(user1, ['read', 'write']);
permissions.set(user2, ['read']);

console.log(permissions.get(user1)); // ['read', 'write']
console.log(permissions.get(user2)); // ['read']

// Using functions as keys
function greet() { return 'hello'; }
function farewell() { return 'bye'; }

const descriptions = new Map();
descriptions.set(greet, 'A greeting function');
descriptions.set(farewell, 'A farewell function');

console.log(descriptions.get(greet)); // 'A greeting function'

// Using class instances as keys
class User {
  constructor(name) {
    this.name = name;
  }
}

const alice = new User('Alice');
const bob = new User('Bob');

const logins = new Map();
logins.set(alice, new Date());
logins.set(bob, new Date());

console.log(logins.get(alice)); // Date object
```

### Map Serialization

Maps don't have native JSON serialization, but you can convert them:

```js
// Converting Map to JSON
const map = new Map([
  ['name', 'Alice'],
  ['age', 30],
  ['hobbies', ['reading', 'coding']]
]);

// Method 1: Convert to object
const obj = Object.fromEntries(map);
console.log(JSON.stringify(obj));
// '{"name":"Alice","age":30,"hobbies":["reading","coding"]}'

// Method 2: Convert to array of pairs
const pairs = [...map];
console.log(JSON.stringify(pairs));
// '[["name","Alice"],["age",30],["hobbies",["reading","coding"]]]'

// Converting JSON back to Map
const json = '{"name":"Alice","age":30}';
const restored = new Map(Object.entries(JSON.parse(json)));
console.log(restored.get('name')); // 'Alice'
```

### Merging Maps

```js
// Merging two Maps
const map1 = new Map([['a', 1], ['b', 2]]);
const map2 = new Map([['c', 3], ['d', 4]]);

// Method 1: Using spread operator
const merged1 = new Map([...map1, ...map2]);
console.log([...merged1]); // [['a', 1], ['b', 2], ['c', 3], ['d', 4]]

// Method 2: Using forEach
const merged2 = new Map();
map1.forEach((value, key) => merged2.set(key, value));
map2.forEach((value, key) => merged2.set(key, value));

// Overwriting existing keys
const map3 = new Map([['a', 1], ['b', 2]]);
const map4 = new Map([['b', 99], ['c', 3]]);

const overwritten = new Map([...map3, ...map4]);
console.log(overwritten.get('b')); // 99 — map4's value wins
```

### Real-World Use Cases

#### Caching

```js
function createCache(fn) {
  const cache = new Map();
  
  return function(...args) {
    const key = JSON.stringify(args);
    
    if (cache.has(key)) {
      console.log('Cache hit');
      return cache.get(key);
    }
    
    const result = fn.apply(this, args);
    cache.set(key, result);
    return result;
  };
}

const expensiveAdd = createCache((a, b) => {
  console.log('Computing...');
  return a + b;
});

console.log(expensiveAdd(1, 2)); // Computing... 3
console.log(expensiveAdd(1, 2)); // Cache hit 3
console.log(expensiveAdd(3, 4)); // Computing... 7
```

#### Frequency Counting

```js
function topKFrequent(arr, k) {
  const freq = new Map();
  
  for (const item of arr) {
    freq.set(item, (freq.get(item) || 0) + 1);
  }
  
  return [...freq.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, k)
    .map(([item, count]) => ({ item, count }));
}

const data = ['apple', 'banana', 'apple', 'cherry', 'banana', 'apple'];
console.log(topKFrequent(data, 2));
// [{ item: 'apple', count: 3 }, { item: 'banana', count: 2 }]
```

#### Grouping

```js
function groupBy(arr, keyFn) {
  const groups = new Map();
  
  for (const item of arr) {
    const key = keyFn(item);
    if (!groups.has(key)) {
      groups.set(key, []);
    }
    groups.get(key).push(item);
  }
  
  return groups;
}

const people = [
  { name: 'Alice', age: 25 },
  { name: 'Bob', age: 30 },
  { name: 'Charlie', age: 25 },
  { name: 'Diana', age: 30 }
];

const byAge = groupBy(people, p => p.age);
for (const [age, group] of byAge) {
  console.log(`Age ${age}:`, group.map(p => p.name));
}
// Age 25: ['Alice', 'Charlie']
// Age 30: ['Bob', 'Diana']
```

---

## 7.2 Set

A `Set` is a collection of **unique values**. It is useful when you need to store distinct items and remove duplicates. Sets maintain insertion order and provide efficient membership testing with O(1) average time complexity.

**Why Set over Array:** Use a Set when you need to ensure uniqueness, perform fast membership checks (`has()` is O(1) vs `includes()` which is O(1) for Sets but O(n) for Arrays), or perform set operations like union and intersection. Arrays are better when you need indexed access, ordered iteration by index, or duplicate values.

### Creating Sets

```js
// Empty Set
const set1 = new Set();
console.log(set1.size); // 0 — Sets have a built-in size property

// Set with initial values — duplicates are automatically removed
const set2 = new Set([1, 2, 3, 4, 5]);
console.log(set2.size); // 5

// Set from a string — each character becomes a unique value
// 'hello' has two 'l's, so only one is kept
const set3 = new Set('hello');
console.log(set3); // Set(4) { 'h', 'e', 'l', 'o' } — duplicates removed

// Set from another Set (copy constructor)
const set4 = new Set(set2);  // Creates a shallow copy

// Set from an array — the most common way to remove duplicates
const arr = [1, 1, 2, 2, 3, 3];
const set5 = new Set(arr);   // Set automatically deduplicates
console.log([...set5]); // [1, 2, 3] — spread back to array
```

### add(), has(), delete(), clear()

```js
const set = new Set();

// add() — adds a value (returns the Set itself for chaining)
set.add(1);
set.add(2);
set.add(3);
set.add(2); // duplicate — ignored
console.log(set); // Set(3) { 1, 2, 3 }

// Chaining add() calls
set.add(4).add(5).add(6);
console.log(set.size); // 6

// has() — checks if a value exists (returns boolean)
console.log(set.has(2)); // true
console.log(set.has(5)); // false

// delete() — removes a value (returns true if deleted)
console.log(set.delete(2));  // true
console.log(set.delete(99)); // false
console.log(set.has(2));     // false

// clear() — removes all values
set.clear();
console.log(set.size); // 0
```

```js
// Practical example: tracking unique visitors
const visitors = new Set();

function trackVisitor(visitorId) {
  const isNew = !visitors.has(visitorId);
  visitors.add(visitorId);
  return isNew;
}

console.log(trackVisitor('user123')); // true (new visitor)
console.log(trackVisitor('user456')); // true (new visitor)
console.log(trackVisitor('user123')); // false (returning visitor)
console.log(visitors.size);          // 2
```

### Size Property

```js
const set = new Set(['a', 'b', 'c']);
console.log(set.size); // 3

// Unlike Arrays, no need for .length or manual counting
const arr = ['a', 'b', 'c', 'a', 'b'];
const unique = new Set(arr);
console.log(unique.size); // 3
```

### Iteration

Sets support the same iteration patterns as Maps:

```js
const set = new Set([10, 20, 30]);

// for...of
for (const value of set) {
  console.log(value);
}
// 10, 20, 30

// forEach
set.forEach((value, valueAgain) => {
  console.log(value, valueAgain);
});
// 10 10
// 20 20
// 30 30

// values() — returns an iterator of values
for (const value of set.values()) {
  console.log(value);
}

// keys() — same as values() for Sets
for (const key of set.keys()) {
  console.log(key);
}

// entries() — returns [value, value] pairs
for (const entry of set.entries()) {
  console.log(entry);
}
// [10, 10], [20, 20], [30, 30]

// Convert to array
const arr = [...set];
console.log(arr); // [10, 20, 30]
```

### Removing Duplicates from Arrays

One of the most common uses of Set is deduplicating arrays:

```js
// Basic deduplication
const numbers = [1, 2, 2, 3, 4, 4, 5, 5, 5];
const unique = [...new Set(numbers)];
console.log(unique); // [1, 2, 3, 4, 5]

// Deduplicating strings
const fruits = ['apple', 'banana', 'apple', 'orange', 'banana'];
const uniqueFruits = [...new Set(fruits)];
console.log(uniqueFruits); // ['apple', 'banana', 'orange']

// Deduplicating objects by reference
const a = { id: 1 };
const b = { id: 2 };
const c = { id: 1 };
const arr = [a, b, a, c, b];
const unique = [...new Set(arr)];
console.log(unique.length); // 3 — a, b, and c are all distinct references

// Deduplicating by property value
const users = [
  { id: 1, name: 'Alice' },
  { id: 2, name: 'Bob' },
  { id: 1, name: 'Alice' }
];
const uniqueById = [...new Map(users.map(u => [u.id, u])).values()];
console.log(uniqueById);
// [{ id: 1, name: 'Alice' }, { id: 2, name: 'Bob' }]
```

### Set Operations (Union, Intersection, Difference)

Sets support mathematical set operations that are commonly needed in data processing. These operations are built on top of the spread operator and `filter()`:

```js
const setA = new Set([1, 2, 3, 4]);
const setB = new Set([3, 4, 5, 6]);

// Union — all values in either set (combine both, remove duplicates)
// Spread both sets into a new Set — duplicates are automatically removed
const union = new Set([...setA, ...setB]);
console.log([...union]); // [1, 2, 3, 4, 5, 6]

// Intersection — values in BOTH sets
// Filter setA to only keep values that also exist in setB
const intersection = new Set(
  [...setA].filter((value) => setB.has(value))  // .has() is O(1), making this efficient
);
console.log([...intersection]); // [3, 4]

// Difference — values in setA but NOT in setB
// Keep values from setA that are absent from setB
const difference = new Set(
  [...setA].filter((value) => !setB.has(value))
);
console.log([...difference]); // [1, 2]

// Symmetric Difference — values in either set but NOT in both
// This is the union minus the intersection
const symmetricDifference = new Set(
  [...setA].filter((v) => !setB.has(v)).concat(  // Values in A but not B
    [...setB].filter((v) => !setA.has(v))        // Values in B but not A
  )
);
console.log([...symmetricDifference]); // [1, 2, 5, 6]

// Subset check — is every item in 'subset' also in 'superset'?
// Short-circuits on first missing item for efficiency
function isSubset(subset, superset) {
  for (const item of subset) {
    if (!superset.has(item)) return false;  // Found an item not in superset
  }
  return true;  // All items were found
}

console.log(isSubset(new Set([1, 2]), new Set([1, 2, 3]))); // true — 1 and 2 are in setB
console.log(isSubset(new Set([1, 4]), new Set([1, 2, 3]))); // false — 4 is not in setB
```

### Set vs Array Comparison

Choosing between Set and Array depends on your use case. This comparison highlights the key tradeoffs:

| Feature | Set | Array |
|---|---|---|
| Uniqueness | Enforced automatically | Duplicates allowed |
| Membership testing | O(1) average — hash-based lookup | O(n) — must scan entire array |
| Order | Insertion order guaranteed | Index-based access |
| Index access | Not supported — no random access | arr[index] — direct access |
| Size | .size property — O(1) | .length property — O(1) |
| Memory | More efficient for unique data | Less overhead for small, simple data |

**Rule of thumb:** Use Set when you need uniqueness and fast lookups. Use Array when you need indexed access, ordering by position, or duplicate values.

```js
// Membership testing performance comparison
// With 1 million items, the difference is dramatic
const arr = Array.from({ length: 1000000 }, (_, i) => i);
const set = new Set(arr);

// Set: O(1) average — constant time regardless of Set size
console.time('Set has');
set.has(999999);  // Looks up via hash table — always fast
console.timeEnd('Set has'); // Much faster

// Array: O(n) — must scan from beginning to end
console.time('Array includes');
arr.includes(999999);  // Must check every element until found
console.timeEnd('Array includes'); // Slower — scans up to 1 million elements
```

### When to Use Set

- When you need to store unique values
- When you need fast membership testing
- When you need to remove duplicates
- When you need to perform set operations (union, intersection, difference)

### Converting between Set and Array

```js
// Set to Array
const set = new Set([1, 2, 3, 4, 5]);
const arr1 = [...set];
const arr2 = Array.from(set);
console.log(arr1, arr2); // [1, 2, 3, 4, 5]

// Array to Set
const arr = [1, 2, 2, 3, 3, 3];
const set2 = new Set(arr);
console.log([...set2]); // [1, 2, 3]

// Set to Object
const map = new Map([['a', 1], ['b', 2]]);
const obj = Object.fromEntries(map);
console.log(obj); // { a: 1, b: 2 }
```

### Set with Complex Objects

Sets use the SameValueZero algorithm for equality, meaning objects are compared by reference:

```js
// Objects are compared by reference
const obj1 = { id: 1 };
const obj2 = { id: 1 };
const set = new Set();
set.add(obj1);
set.add(obj2);
console.log(set.size); // 2 — different references

// Same reference
set.add(obj1);
console.log(set.size); // 2 — same reference not added again

// Primitive values work as expected
const numSet = new Set();
numSet.add(1);
numSet.add(1);
console.log(numSet.size); // 1

// NaN is treated as equal to NaN
numSet.add(NaN);
numSet.add(NaN);
console.log(numSet.size); // 2 — but NaN === NaN is false
```

### Real-World Use Cases

#### Unique Items

```js
// Getting unique tags from articles
const articles = [
  { title: 'Article 1', tags: ['javascript', 'web', 'frontend'] },
  { title: 'Article 2', tags: ['javascript', 'node', 'backend'] },
  { title: 'Article 3', tags: ['css', 'web', 'frontend'] }
];

const allTags = new Set();
for (const article of articles) {
  for (const tag of article.tags) {
    allTags.add(tag);
  }
}
console.log([...allTags]); // ['javascript', 'web', 'frontend', 'node', 'backend', 'css']
```

#### Membership Testing

```js
// Checking if user has required permissions
const adminPermissions = new Set(['read', 'write', 'delete', 'manage']);
const userPermissions = new Set(['read', 'write']);

function hasPermission(required, granted) {
  for (const perm of required) {
    if (!granted.has(perm)) return false;
  }
  return true;
}

console.log(hasPermission(new Set(['read']), userPermissions)); // true
console.log(hasPermission(new Set(['delete']), userPermissions)); // false
```

---

## 7.3 WeakMap

A `WeakMap` is similar to a `Map` but with two key differences:

1. Keys **must be objects** (or non-registered symbols)
2. The keys are held **weakly**, meaning they can be garbage collected if there are no other references to them

### What Are Weak References

A weak reference allows the garbage collector to reclaim an object even if it is still referenced, as long as only weak references point to it. This prevents memory leaks when you need to associate data with objects.

```js
// Regular strong reference — object cannot be garbage collected
let obj = { data: 'hello' };
let strongMap = new Map();
strongMap.set(obj, 'some metadata');
obj = null; // object still exists in strongMap!

// WeakMap weak reference — object can be garbage collected
let weakMap = new WeakMap();
let obj2 = { data: 'world' };
weakMap.set(obj2, 'metadata');
obj2 = null; // object can now be garbage collected
```

```js
// Memory leak example with Map
function processItems() {
  const map = new Map();
  let obj = { data: 'large object' };
  
  map.set(obj, 'processed');
  // Even if we don't need obj anymore,
  // it stays in memory because map holds a strong reference
  return function cleanup() {
    // We need to manually clean up
    map.delete(obj);
  };
}

// WeakMap example — automatic cleanup
function processItemsWeak() {
  const weakMap = new WeakMap();
  let obj = { data: 'large object' };
  
  weakMap.set(obj, 'processed');
  // When obj goes out of scope or is set to null,
  // the entry is automatically cleaned up
  // No manual cleanup needed!
}
```

### Creating WeakMap

```js
const wm = new WeakMap();

const key1 = { id: 1 };
const key2 = { id: 2 };

wm.set(key1, 'Alice');
wm.set(key2, 'Bob');

// WeakMap from an array of [key, value] pairs
const entries = [[{ a: 1 }, 'value1'], [{ b: 2 }, 'value2']];
const wm2 = new WeakMap(entries);
```

### set(), get(), has(), delete()

```js
const wm = new WeakMap();
const obj = { name: 'test' };

// set()
wm.set(obj, 'some value');

// get()
console.log(wm.get(obj)); // "some value"

// has()
console.log(wm.has(obj)); // true

// delete()
wm.delete(obj);
console.log(wm.has(obj)); // false
```

```js
// WeakMap only accepts object keys
const wm = new WeakMap();

const obj = { id: 1 };
wm.set(obj, 'valid');

// These will throw a TypeError:
// wm.set(42, 'number key');
// wm.set('string', 'string key');
// wm.set(true, 'boolean key');
// wm.set(null, 'null key');
```

### Use Cases

#### Private Data

```js
const privateData = new WeakMap();

class User {
  constructor(name, password) {
    this.name = name;
    privateData.set(this, { password });
  }

  checkPassword(candidate) {
    return privateData.get(this).password === candidate;
  }
}

const user = new User('Alice', 'secret123');
console.log(user.name); // "Alice"
console.log(user.checkPassword('secret123')); // true

// password is not accessible from outside the class
console.log(user.password); // undefined
```

#### Caching / Memoization

```js
function memoize(fn) {
  const cache = new WeakMap();

  return function (arg) {
    if (cache.has(arg)) {
      console.log('Cache hit');
      return cache.get(arg);
    }
    console.log('Computing result');
    const result = fn(arg);
    cache.set(arg, result);
    return result;
  };
}

const expensiveCalculation = memoize(function (obj) {
  return obj.value * 2;
});

const input1 = { value: 10 };
console.log(expensiveCalculation(input1)); // 20 — Computing result
console.log(expensiveCalculation(input1)); // 20 — Cache hit
```

#### DOM Node Metadata

```js
const metadata = new WeakMap();

const button = document.querySelector('button');
metadata.set(button, { clicked: 0 });

button.addEventListener('click', () => {
  const data = metadata.get(button);
  data.clicked++;
  console.log(`Button clicked ${data.clicked} times`);
});

// When the DOM node is removed and garbage collected,
// its metadata is automatically cleaned up
```

#### Adding Data to Objects Without Modifying Them

```js
const privateStore = new WeakMap();

function setData(obj, key, value) {
  if (!privateStore.has(obj)) {
    privateStore.set(obj, {});
  }
  privateStore.get(obj)[key] = value;
}

function getData(obj, key) {
  const store = privateStore.get(obj);
  return store ? store[key] : undefined;
}

const user = { name: 'Alice' };
setData(user, 'lastLogin', new Date());
console.log(getData(user, 'lastLogin')); // Date object
console.log(user); // { name: 'Alice' } — unchanged
```

### Garbage Collection Behavior

```js
const wm = new WeakMap();
let obj = { key: 'value' };

wm.set(obj, 'data');
console.log(wm.has(obj)); // true

// Remove the strong reference
obj = null;

// At some point after garbage collection:
// wm.has(obj) would return false
// The entry is automatically removed

// You cannot iterate a WeakMap (keys might be GC'd at any time)
// These are NOT available:
// wm.keys();   — TypeError
// wm.values(); — TypeError
// wm.forEach(); — TypeError
```

### WeakMap vs Map Comparison

| Feature | WeakMap | Map |
|---|---|---|
| Key types | Objects only | Any type |
| Iteration | Not supported | Supported |
| Size property | Not available | Available |
| Garbage collection | Keys are weakly held | Strong references |
| Memory management | Automatic cleanup | Manual cleanup |
| Use case | Object metadata, private data | General-purpose collections |

---

## 7.4 WeakSet

A `WeakSet` is a collection of objects held weakly, similar to `Set` but with the following differences:

1. Only objects can be stored (no primitives)
2. Not iterable
3. No `size` property

### Creating WeakSet

```js
const ws = new WeakSet();

const obj1 = { id: 1 };
const obj2 = { id: 2 };

ws.add(obj1);
ws.add(obj2);

// WeakSet from an array of objects
const ws2 = new WeakSet([{ a: 1 }, { b: 2 }]);
```

### add(), has(), delete()

```js
const ws = new WeakSet();
const obj = { id: 1 };

// add()
ws.add(obj);

// has()
console.log(ws.has(obj)); // true

// delete()
ws.delete(obj);
console.log(ws.has(obj)); // false
```

```js
// WeakSet only accepts object values
const ws = new WeakSet();

const obj = { id: 1 };
ws.add(obj);

// These will throw a TypeError:
// ws.add(42);
// ws.add('string');
// ws.add(true);
// ws.add(null);
```

### Use Cases

#### Tracking Objects

```js
const visited = new WeakSet();

function processNode(node) {
  if (visited.has(node)) {
    console.log('Already processed:', node.id);
    return;
  }

  visited.add(node);
  console.log('Processing:', node.id);

  // Process children
  if (node.children) {
    for (const child of node.children) {
      processNode(child);
    }
  }
}

const tree = {
  id: 'root',
  children: [
    { id: 'a', children: [{ id: 'a1', children: [] }] },
    { id: 'b', children: [] }
  ]
};

processNode(tree);
// "Processing: root"
// "Processing: a"
// "Processing: a1"
// "Processing: b"

// Second call — all nodes are skipped
processNode(tree);
// "Already processed: root"
```

#### Membership Testing

```js
const premiumUsers = new WeakSet();
const regularUsers = new WeakSet();

const user1 = { name: 'Alice', id: 1 };
const user2 = { name: 'Bob', id: 2 };
const user3 = { name: 'Charlie', id: 3 };

premiumUsers.add(user1);
premiumUsers.add(user2);
regularUsers.add(user3);

function isPremium(user) {
  return premiumUsers.has(user);
}

console.log(isPremium(user1)); // true
console.log(isPremium(user3)); // false
```

#### Marking Objects for Cleanup

```js
const toRemove = new WeakSet();

function scheduleRemoval(element) {
  toRemove.add(element);
}

function cleanup() {
  // After removing elements from the DOM, their references
  // in toRemove will be automatically cleaned up by GC
}

const el1 = document.createElement('div');
const el2 = document.createElement('span');

scheduleRemoval(el1);
scheduleRemoval(el2);

console.log(toRemove.has(el1)); // true
// When el1 is removed from DOM and no other references exist,
// the WeakSet entry is automatically cleaned up
```

### WeakSet vs Set Comparison

| Feature | WeakSet | Set |
|---|---|---|
| Value types | Objects only | Any type |
| Iteration | Not supported | Supported |
| Size property | Not available | Available |
| Garbage collection | Values are weakly held | Strong references |
| Memory management | Automatic cleanup | Manual cleanup |
| Use case | Object tracking, membership testing | General-purpose collections |

---

## 7.5 Typed Arrays

Typed Arrays provide a mechanism for reading and writing raw binary data in memory buffers. They are commonly used in WebGL, Canvas, network protocols, and file I/O. Typed Arrays offer performance benefits for numerical computations and provide a way to work with binary data directly.

### ArrayBuffer Basics

An `ArrayBuffer` is a fixed-length binary data buffer. It represents a chunk of memory but doesn't provide any way to read or write data directly:

```js
// Create a buffer of 16 bytes
const buffer = new ArrayBuffer(16);
console.log(buffer.byteLength); // 16

// ArrayBuffer is just raw bytes — you cannot read/write directly
// You need a TypedArray or DataView view
```

### Creating ArrayBuffer

```js
// Create a buffer of specific size (in bytes)
const buffer1 = new ArrayBuffer(1024); // 1KB buffer
console.log(buffer1.byteLength); // 1024

// ArrayBuffer from an existing buffer (copy)
const buffer2 = new ArrayBuffer(256);
const buffer3 = buffer2.slice(0, 128); // First 128 bytes
console.log(buffer3.byteLength); // 128

// Check if ArrayBuffer is shared
const shared = new SharedArrayBuffer(1024);
console.log(shared instanceof ArrayBuffer); // false
console.log(shared.byteLength); // 1024
```

### Typed Array Types

JavaScript provides several typed array constructors for different numeric types:

```js
// Int8Array — signed 8-bit integers (-128 to 127)
const int8 = new Int8Array([1, -1, 127, -128]);
console.log(int8); // Int8Array(4) [ 1, -1, 127, -128 ]

// Uint8Array — unsigned 8-bit integers (0 to 255)
const uint8 = new Uint8Array([0, 128, 255]);
console.log(uint8); // Uint8Array(3) [ 0, 128, 255 ]

// Uint8ClampedArray — clamped between 0 and 255
const clamped = new Uint8ClampedArray([0, 300, -10]);
console.log(clamped); // Uint8ClampedArray(3) [ 0, 255, 0 ]

// Int16Array — signed 16-bit integers (-32768 to 32767)
const int16 = new Int16Array([-32768, 32767]);
console.log(int16);

// Uint16Array — unsigned 16-bit integers (0 to 65535)
const uint16 = new Uint16Array([0, 65535]);
console.log(uint16);

// Int32Array — signed 32-bit integers
const int32 = new Int32Array([-2147483648, 2147483647]);
console.log(int32);

// Uint32Array — unsigned 32-bit integers
const uint32 = new Uint32Array([0, 4294967295]);
console.log(uint32);

// Float32Array — 32-bit IEEE 754 floats
const float32 = new Float32Array([1.5, 3.14, -2.0]);
console.log(float32); // Float32Array(3) [ 1.5, 3.14, -2 ]

// Float64Array — 64-bit IEEE 754 floats (same as regular JS numbers)
const float64 = new Float64Array([1.5, 3.14, -2.0]);
console.log(float64); // Float64Array(3) [ 1.5, 3.14, -2 ]

// BigInt64Array — signed 64-bit BigInts
const big64 = new BigInt64Array([1n, -1n, 9223372036854775807n]);
console.log(big64);

// BigUint64Array — unsigned 64-bit BigInts
const bigUint64 = new BigUint64Array([0n, 18446744073709551615n]);
console.log(bigUint64);
```

### Creating Typed Arrays

```js
// From individual values
const a = new Uint8Array([1, 2, 3, 4]);
console.log(a); // Uint8Array(4) [ 1, 2, 3, 4 ]

// From a specified length (all zeros)
const b = new Float32Array(5);
console.log(b); // Float32Array(5) [ 0, 0, 0, 0, 0 ]

// From an ArrayBuffer
const buffer = new ArrayBuffer(8);
const c = new Int32Array(buffer);
c[0] = 100;
c[1] = 200;
console.log(c); // Int32Array(2) [ 100, 200 ]

// Using the .from() method
const d = Uint8Array.from([10, 20, 30]);
console.log(d); // Uint8Array(3) [ 10, 20, 30 ]

// Using .of()
const e = Float64Array.of(1.1, 2.2, 3.3);
console.log(e); // Float64Array(3) [ 1.1, 2.2, 3.3 ]

// From a string (each character becomes a byte)
const f = Uint8Array.from('Hello', c => c.charCodeAt(0));
console.log(f); // Uint8Array(5) [ 72, 101, 108, 108, 111 ]
```

### DataView for Mixed Types

A `DataView` provides a flexible interface to read and write data at any byte offset:

```js
const buffer = new ArrayBuffer(16);
const view = new DataView(buffer);

// Write values at different offsets
view.setInt8(0, 42);
view.setUint8(1, 255);
view.setFloat32(4, 3.14);
view.setUint16(8, 1000);

// Read values back
console.log(view.getInt8(0));    // 42
console.log(view.getUint8(1));   // 255
console.log(view.getFloat32(4)); // 3.14
console.log(view.getUint16(8));  // 1000
```

```js
// Reading a complex binary structure
const buffer = new ArrayBuffer(32);
const view = new DataView(buffer);

// Write header
view.setUint32(0, 0x4A530001);  // Magic number
view.setUint16(4, 2);            // Version
view.setUint8(6, 0xFF);         // Flags

// Write body
view.setFloat64(8, 3.14159);     // PI
view.setFloat64(16, 2.71828);    // E
view.setInt32(24, -42);          // Signed integer

// Read all values
console.log('Magic:', view.getUint32(0).toString(16));
console.log('Version:', view.getUint16(4));
console.log('Flags:', view.getUint8(6).toString(2));
console.log('PI:', view.getFloat64(8));
console.log('E:', view.getFloat64(16));
console.log('Integer:', view.getInt32(24));
```

### Properties and Methods

```js
const arr = new Int32Array([10, 20, 30, 40, 50]);

// Properties
console.log(arr.length);      // 5
console.log(arr.BYTES_PER_ELEMENT); // 4 (32 bits = 4 bytes)
console.log(arr.byteLength);  // 20 (5 * 4 bytes)
console.log(arr.byteOffset);  // 0

// Most Array methods work on Typed Arrays
const doubled = arr.map((x) => x * 2);
console.log(doubled); // Int32Array(5) [ 20, 40, 60, 80, 100 ]

const sum = arr.reduce((acc, val) => acc + val, 0);
console.log(sum); // 150

const filtered = arr.filter((x) => x > 25);
console.log(filtered); // Int32Array(2) [ 30, 40, 50 ]

// Sorting (in place)
const unsorted = new Uint8Array([50, 10, 40, 20, 30]);
unsorted.sort();
console.log(unsorted); // Uint8Array(5) [ 10, 20, 30, 40, 50 ]

// Searching
const searchArr = new Uint8Array([10, 20, 30, 40, 50]);
console.log(searchArr.indexOf(30)); // 2
console.log(searchArr.includes(25)); // false

// Slicing
const sliced = arr.slice(1, 3);
console.log(sliced); // Int32Array(2) [ 20, 30 ]

// Setting values
const fillArr = new Uint8Array(5);
fillArr.fill(255);
console.log(fillArr); // Uint8Array(5) [ 255, 255, 255, 255, 255 ]

// Copying within
const copyArr = new Uint8Array([1, 2, 3, 4, 5]);
copyArr.copyWithin(0, 3);
console.log(copyArr); // Uint8Array(5) [ 4, 5, 3, 4, 5 ]
```

### Use Cases

#### Binary Data Processing

```js
// Convert a string to bytes
function stringToBytes(str) {
  const encoder = new TextEncoder();
  return encoder.encode(str);
}

// Convert bytes to a string
function bytesToString(bytes) {
  const decoder = new TextDecoder();
  return decoder.decode(bytes);
}

const message = 'Hello, World!';
const bytes = stringToBytes(message);
console.log(bytes); // Uint8Array(13) [ 72, 101, ... ]
console.log(bytes.length); // 13

const decoded = bytesToString(bytes);
console.log(decoded); // "Hello, World!"
```

#### WebGL and Canvas

```js
// Creating a pixel buffer for a 2x2 image
const pixelCount = 2 * 2;
const pixelBuffer = new Uint8Array(pixelCount * 4); // 4 bytes per RGBA pixel

// Set first pixel to red
pixelBuffer[0] = 255; // R
pixelBuffer[1] = 0;   // G
pixelBuffer[2] = 0;   // B
pixelBuffer[3] = 255; // A

// Set second pixel to green
pixelBuffer[4] = 0;
pixelBuffer[5] = 255;
pixelBuffer[6] = 0;
pixelBuffer[7] = 255;

console.log(pixelBuffer);
// Uint8Array(16) [ 255, 0, 0, 255, 0, 255, 0, 255, ... ]
```

#### Network Protocol Parsing

```js
function parsePacket(buffer) {
  const view = new DataView(buffer);
  let offset = 0;

  const packetType = view.getUint8(offset); offset += 1;
  const packetLength = view.getUint16(offset); offset += 2;
  const sequenceNumber = view.getUint32(offset); offset += 4;
  const payload = new Uint8Array(buffer, offset, packetLength - 4);

  return { packetType, packetLength, sequenceNumber, payload };
}

// Create a sample packet
const packetBuffer = new ArrayBuffer(12);
const packetView = new DataView(packetBuffer);
packetView.setUint8(0, 1);           // type: 1
packetView.setUint16(1, 8);          // length: 8
packetView.setUint32(3, 42);         // sequence: 42

const packet = parsePacket(packetBuffer);
console.log(packet);
// { packetType: 1, packetLength: 8, sequenceNumber: 42, payload: Uint8Array(4) }
```

#### High-Performance Math

```js
// Vector addition using Float32Arrays
function addVectors(a, b) {
  const result = new Float32Array(a.length);
  for (let i = 0; i < a.length; i++) {
    result[i] = a[i] + b[i];
  }
  return result;
}

const vec1 = new Float32Array([1, 2, 3]);
const vec2 = new Float32Array([4, 5, 6]);
const sum = addVectors(vec1, vec2);
console.log(sum); // Float32Array(3) [ 5, 7, 9 ]
```

```js
// Dot product using Float64Arrays
function dotProduct(a, b) {
  let sum = 0;
  for (let i = 0; i < a.length; i++) {
    sum += a[i] * b[i];
  }
  return sum;
}

const v1 = new Float64Array([1, 2, 3]);
const v2 = new Float64Array([4, 5, 6]);
console.log(dotProduct(v1, v2)); // 32
```

### Performance Considerations

```js
// Typed Arrays are much faster for numerical computations
const size = 1000000;

// Regular Array
const regularArr = new Array(size);
for (let i = 0; i < size; i++) {
  regularArr[i] = i;
}

// Typed Array
const typedArr = new Float64Array(size);
for (let i = 0; i < size; i++) {
  typedArr[i] = i;
}

// Typed Arrays use less memory
console.log('Regular Array memory: ~' + (size * 8) + ' bytes');
console.log('Typed Array memory: ~' + (size * 8) + ' bytes');

// But Typed Arrays are faster for computation
console.time('Regular Array sum');
let sum1 = 0;
for (let i = 0; i < size; i++) {
  sum1 += regularArr[i];
}
console.timeEnd('Regular Array sum');

console.time('Typed Array sum');
let sum2 = 0;
for (let i = 0; i < size; i++) {
  sum2 += typedArr[i];
}
console.timeEnd('Typed Array sum');
```

---

## Summary

Choosing the right collection type is a fundamental JavaScript skill. Each type is optimized for specific use cases:

| Collection | Key Types | Iterable | Size | Weak References | Common Use Case |
|---|---|---|---|---|---|
| **Map** | Any | Yes | Yes | No | Caching, frequency counting, keyed data |
| **Set** | Any (values) | Yes | Yes | No | Deduplication, membership testing, set operations |
| **WeakMap** | Objects only | No | No | Yes | Private data, metadata, caching with GC |
| **WeakSet** | Objects only | No | No | Yes | Object tracking, marking for cleanup |

**Key takeaways:**

- Use **Map** when you need keyed data with non-string keys or frequent add/remove operations — Maps maintain guaranteed insertion order and are faster than objects for dynamic datasets
- Use **Set** when you need to store unique values or perform set operations — `Set.has()` is O(1) average, making it dramatically faster than `Array.includes()` for large datasets
- Use **WeakMap** when you need to associate data with objects without preventing garbage collection — essential for preventing memory leaks in long-running applications
- Use **WeakSet** when you need to track object membership without preventing garbage collection — ideal for DOM node tracking and marking objects for cleanup
- Use **Typed Arrays** when working with raw binary data, WebGL, Canvas, or performance-critical numeric computations — they offer significant memory and speed benefits over regular arrays

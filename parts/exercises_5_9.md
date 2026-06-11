# JavaScript Masterbook - Exercises Chapters 5-9

This exercise set covers five core JavaScript topics in a deliberate progression: Arrays (Ch. 5), Objects (Ch. 6), Map/Set (Ch. 7), DOM (Ch. 8), and Events (Ch. 9). Each chapter builds on techniques from the previous one. Array manipulation skills from Chapter 5 reappear when working with object values in Chapter 6. The Set and Map concepts from Chapter 7 enhance the deduplication and grouping patterns learned in Chapter 5. DOM exercises in Chapter 8 combine array iteration with element creation, and Chapter 9's event handling depends on both DOM knowledge and closure-based patterns introduced in earlier exercises.

---

## Chapter 5: Arrays

The array exercises in this chapter progress from basic deduplication to complex data transformation. Early exercises introduce `Set`, `filter`, and `reduce` as tools for removing duplicates. Later exercises apply these same methods to flattening, grouping, rotating, and merging arrays. Understanding these patterns is essential because array manipulation is one of the most frequent operations in JavaScript applications -- from processing API responses to managing UI state.

---

### Exercise 5.1 - Remove Duplicates (Easy)

**Concept Being Tested:** `Set` data structure and the spread operator. This exercise establishes the foundation for all subsequent deduplication exercises by introducing the most idiomatic approach.

**Problem Statement:**

Write a function `removeDuplicates(arr)` that removes all duplicate values from an array and returns a new array with unique values.

**Expected Input/Output:**

```javascript
removeDuplicates([1, 2, 3, 2, 4, 3, 5]); // [1, 2, 3, 4, 5]
removeDuplicates(['a', 'b', 'a', 'c']); // ['a', 'b', 'c']
removeDuplicates([]); // []
```

**Solution:**

```javascript
// Set automatically enforces uniqueness -- inserting a duplicate is a no-op.
// The spread operator converts the Set back into an array.
function removeDuplicates(arr) {
  return [...new Set(arr)];
}
```

**Why This Works:** `Set` stores only unique values. When you pass an array to `new Set(arr)`, duplicates are discarded. The spread `[...]` then unpacks the Set back into array form.

**Common Mistake:** Students sometimes try `new Set()` without spreading, resulting in a Set object rather than an array. Always spread or use `Array.from()` to convert back.

**Real-World Application:** Deduplicating API results, filtering unique tags from a blog post, removing duplicate user IDs from a permissions list.

**Extension:** Try implementing this without `Set` using `filter` and `indexOf` (see Exercise 5.2). Compare the time complexity of both approaches.

---

### Exercise 5.2 - Remove Duplicates Using Filter (Medium)

**Concept Being Tested:** `filter()` combined with `indexOf()`. This exercise forces you to understand how `indexOf` returns the *first* occurrence index, which is the mechanism for detecting duplicates.

**Problem Statement:**

Write a function `removeDuplicatesFilter(arr)` that removes duplicates using the `filter()` method without using `Set`.

**Expected Input/Output:**

```javascript
removeDuplicatesFilter([1, 2, 3, 2, 4, 3, 5]); // [1, 2, 3, 4, 5]
removeDuplicatesFilter([10, 10, 20, 20, 30]); // [10, 20, 30]
```

**Solution:**

```javascript
// For each element, indexOf returns the position of its FIRST occurrence.
// If the current index matches the first occurrence index, this is the
// first time we've seen this value -- keep it. Otherwise, it's a duplicate.
function removeDuplicatesFilter(arr) {
  return arr.filter((item, index) => arr.indexOf(item) === index);
}
```

**Why Results May Seem Counterintuitive:** This approach preserves the order of first occurrence. If you expected a different order, note that `filter` processes elements sequentially, so the first instance of each value is always retained.

**Common Mistake:** Using `arr.indexOf(item) !== index` instead of `===` will return only the *duplicates*, not the unique values.

**Real-World Application:** This pattern is useful when you cannot use ES6 features (legacy browser support) or when you need to understand the underlying algorithm for interview contexts.

**Extension:** Compare the performance of this approach vs. the `Set` approach in Exercise 5.1 using `console.time()` on a 10,000-element array. The `Set` approach is O(n); this filter approach is O(n^2).

---

### Exercise 5.3 - Remove Duplicates Using Reduce (Hard)

**Concept Being Tested:** `reduce()` as a general-purpose accumulation pattern. This exercise completes the deduplication trilogy by showing that `reduce` can replicate any array transformation -- it is the most flexible (but also most complex) of the three approaches.

**Problem Statement:**

Write a function `removeDuplicatesReduce(arr)` that removes duplicates using the `reduce()` method.

**Expected Input/Output:**

```javascript
removeDuplicatesReduce([1, 2, 3, 2, 4, 3, 5]); // [1, 2, 3, 4, 5]
```

**Solution:**

```javascript
// reduce accumulates a 'unique' array. For each item, we check if it
// already exists in the accumulator. If not, we spread the accumulator
// and append the new item. This builds a new array incrementally.
function removeDuplicatesReduce(arr) {
  return arr.reduce((unique, item) => {
    return unique.includes(item) ? unique : [...unique, item];
  }, []);
}
```

**Connection to Previous Exercises:** Exercises 5.1, 5.2, and 5.3 all solve the same problem three different ways. Understanding all three is critical: `Set` for production code, `filter` for readability, and `reduce` for algorithmic fluency.

**Common Mistake:** Forgetting the initial value `[]` in `reduce`. Without it, the first array element becomes the accumulator, which can cause type issues.

**Real-World Application:** `reduce` is the foundation for building complex data pipelines. Once mastered, it enables grouping, flattening, and object construction patterns seen in later exercises.

**Extension:** Modify this function to track *how many times* each duplicate appeared, returning `{ unique: [...], counts: { item: count } }`.

---

### Exercise 5.4 - Flatten Nested Array (Medium)

**Concept Being Tested:** Recursion combined with `reduce`. This exercise introduces recursive data structure traversal -- a pattern that recurs throughout JavaScript (tree walking, deep cloning, DOM traversal).

**Problem Statement:**

Write a function `flatten(arr)` that flattens a nested array into a single-level array.

**Expected Input/Output:**

```javascript
flatten([1, [2, 3], [4, [5, 6]]]); // [1, 2, 3, 4, 5, 6]
flatten([[1, 2], [3, [4, [5]]]]); // [1, 2, 3, 4, 5]
```

**Solution:**

```javascript
// For each item in the array, check if it is itself an array.
// If yes, recursively flatten it; if no, concatenate it directly.
// The base case is when no elements are arrays (recursion stops).
function flatten(arr) {
  return arr.reduce((acc, item) => {
    return acc.concat(Array.isArray(item) ? flatten(item) : item);
  }, []);
}
```

**Why This Matters:** Recursive flattening is a gateway to understanding tree structures. The same pattern (check type, recurse if nested, accumulate if leaf) appears in DOM traversal, file system walking, and JSON processing.

**Common Mistake:** Forgetting the base case -- if the recursion never hits a non-array element, it runs infinitely. Always ensure `Array.isArray(item)` is false for the deepest elements.

**Real-World Application:** Processing nested API responses, flattening file directory structures, normalizing deeply nested configuration objects.

**Extension:** Add a `depth` parameter so the function only flattens to a specified nesting level, similar to `Array.prototype.flat(depth)`.

---

### Exercise 5.5 - Flatten Array Using Flat Method (Easy)

**Concept Being Tested:** Built-in `Array.prototype.flat()`. After implementing flattening manually in Exercise 5.4, this exercise shows the native alternative and reinforces when to use built-in methods vs. custom implementations.

**Problem Statement:**

Write a function `flattenDeep(arr)` that uses the built-in `flat()` method with `Infinity` depth.

**Expected Input/Output:**

```javascript
flattenDeep([1, [2, 3], [4, [5, [6]]]]); // [1, 2, 3, 4, 5, 6]
```

**Solution:**

```javascript
// flat(Infinity) flattens all levels of nesting.
// Without Infinity, you'd need to guess the max depth.
function flattenDeep(arr) {
  return arr.flat(Infinity);
}
```

**Connection to Exercise 5.4:** The manual implementation in 5.4 teaches the algorithm; this exercise teaches the pragmatic shortcut. In production code, use `flat()`. In interviews or environments without ES2019 support, implement it manually.

**Real-World Application:** Processing hierarchical data from databases, normalizing nested JSON from third-party APIs, preparing data for flat table displays.

**Extension:** Implement `flat(depth)` manually with a depth parameter, and compare your output to `arr.flat(depth)`.

---

### Exercise 5.6 - Group Array by Property (Medium)

**Concept Being Tested:** `reduce` for building objects from arrays. This is a critical pattern -- transforming a flat array into a grouped structure is one of the most common data transformations in application development.

**Problem Statement:**

Write a function `groupBy(arr, key)` that groups an array of objects by a specified property.

**Expected Input/Output:**

```javascript
const people = [
  { name: 'Alice', age: 25 },
  { name: 'Bob', age: 30 },
  { name: 'Charlie', age: 25 },
  { name: 'Diana', age: 30 }
];
groupBy(people, 'age');
// {
//   25: [{ name: 'Alice', age: 25 }, { name: 'Charlie', age: 25 }],
//   30: [{ name: 'Bob', age: 30 }, { name: 'Diana', age: 30 }]
// }
```

**Solution:**

```javascript
// reduce builds an object where keys are group names and values are arrays.
// For each item, we extract the grouping key, initialize the group array
// if it doesn't exist, then push the item into the appropriate group.
function groupBy(arr, key) {
  return arr.reduce((groups, item) => {
    const groupKey = item[key];
    if (!groups[groupKey]) {
      groups[groupKey] = [];
    }
    groups[groupKey].push(item);
    return groups;
  }, {});
}
```

**Common Mistake:** Using `groups.groupKey` (dot notation) instead of `groups[groupKey]` (bracket notation). Dot notation looks for a literal property named "groupKey", not the variable's value.

**Real-World Application:** Grouping products by category, organizing logs by severity level, bucketing users by signup date for analytics dashboards.

**Extension:** Write a generic `groupByFn(arr, fn)` where the grouping function is a callback, allowing arbitrary grouping logic (e.g., group numbers by even/odd).

---

### Exercise 5.7 - Find Intersection of Two Arrays (Medium)

**Concept Being Tested:** Combining `Set` for O(1) lookups with `filter` for iteration. This introduces the concept of using a Set as a lookup index -- a performance optimization pattern used throughout JavaScript libraries.

**Problem Statement:**

Write a function `intersection(arr1, arr2)` that returns an array of elements that appear in both arrays.

**Expected Input/Output:**

```javascript
intersection([1, 2, 3, 4], [3, 4, 5, 6]); // [3, 4]
intersection(['a', 'b', 'c'], ['b', 'c', 'd']); // ['b', 'c']
```

**Solution:**

```javascript
// Convert arr2 to a Set for O(1) membership testing.
// Then filter arr1, keeping only items that exist in the Set.
// This is O(n+m) instead of O(n*m) with nested loops.
function intersection(arr1, arr2) {
  const set2 = new Set(arr2);
  return arr1.filter(item => set2.has(item));
}
```

**Why a Set?** Without a Set, you'd use `arr2.includes(item)` inside `filter`, which is O(m) per check, making the total O(n*m). Converting to a Set first makes each lookup O(1).

**Real-World Application:** Finding common friends between two users, matching permissions between roles, detecting shared tags between articles.

**Extension:** Handle duplicates -- should `[1, 1, 2]` and `[1, 1, 1]` return `[1, 1]` or `[1]`? Modify the function to support both behaviors.

---

### Exercise 5.8 - Rotate Array by K Positions (Hard)

**Concept Being Tested:** Array slicing with negative indices and the modulo operator for wrapping. This exercise teaches boundary handling -- a critical skill for circular buffers, carousel components, and queue implementations.

**Problem Statement:**

Write a function `rotateArray(arr, k)` that rotates the array to the right by k positions.

**Expected Input/Output:**

```javascript
rotateArray([1, 2, 3, 4, 5], 2); // [4, 5, 1, 2, 3]
rotateArray([1, 2, 3], 1); // [3, 1, 2]
```

**Solution:**

```javascript
// k % arr.length handles cases where k > arr.length (e.g., rotating
// a 5-element array by 7 positions is the same as rotating by 2).
// slice(-rotations) gets the last N elements; slice(0, -rotations)
// gets everything before them. Spread combines them in rotated order.
function rotateArray(arr, k) {
  if (arr.length === 0) return arr;
  const rotations = k % arr.length;
  return [...arr.slice(-rotations), ...arr.slice(0, -rotations)];
}
```

**Why `k % arr.length`?** Rotating an array by its own length returns the original array. The modulo operator reduces k to the effective number of rotations.

**Common Mistake:** Forgetting to handle `k > arr.length`. Without modulo, `slice(-7)` on a 5-element array still works but produces incorrect rotation counts.

**Real-World Application:** Implementing carousel slides, rotating log buffers, circular queues for task scheduling, game turn rotation.

**Extension:** Implement left rotation (rotating elements toward the beginning) and compare it to right rotation.

---

### Exercise 5.9 - Chunk Array Into Groups (Medium)

**Concept Being Tested:** Loop-based array partitioning with `slice`. This introduces the pattern of processing arrays in fixed-size batches, which is essential for pagination, rate limiting, and parallel processing.

**Problem Statement:**

Write a function `chunk(arr, size)` that splits an array into groups the length of size.

**Expected Input/Output:**

```javascript
chunk([1, 2, 3, 4, 5], 2); // [[1, 2], [3, 4], [5]]
chunk([1, 2, 3, 4, 5, 6], 3); // [[1, 2, 3], [4, 5, 6]]
```

**Solution:**

```javascript
// Increment i by 'size' each iteration. slice(i, i + size) extracts
// a sub-array of at most 'size' elements. The last chunk may be
// smaller than 'size' if the array length isn't evenly divisible.
function chunk(arr, size) {
  const chunks = [];
  for (let i = 0; i < arr.length; i += size) {
    chunks.push(arr.slice(i, i + size));
  }
  return chunks;
}
```

**Connection to Other Exercises:** Chunking is used in Exercise 5.11 (merge sorted arrays) when processing data in batches, and in DOM exercises (Chapter 8) for rendering lists in manageable batches to avoid UI freezing.

**Common Mistake:** Using `i++` instead of `i += size`. This processes one element at a time, not groups.

**Real-World Application:** Paginating API results, processing uploads in batches, splitting large datasets for worker threads, rendering virtualized lists.

**Extension:** Implement a `chunkAsync(arr, size, fn)` that processes each chunk asynchronously with a delay between chunks to avoid blocking the main thread.

---

### Exercise 5.10 - Find Second Largest Element (Hard)

**Concept Being Tested:** Single-pass algorithm with multiple tracking variables. This exercise teaches the pattern of maintaining multiple state variables during iteration -- a technique used in streaming algorithms and real-time analytics.

**Problem Statement:**

Write a function `secondLargest(arr)` that finds the second largest element in an array without sorting.

**Expected Input/Output:**

```javascript
secondLargest([5, 3, 8, 1, 9, 7]); // 8
secondLargest([1, 2, 3, 4, 5]); // 4
secondLargest([1]); // undefined
```

**Solution:**

```javascript
// Track two values: 'first' (largest) and 'second' (second largest).
// When a new largest is found, the old largest becomes the second largest.
// The 'num !== first' check prevents duplicates from being counted.
// Using -Infinity as initial values ensures any real number will be larger.
function secondLargest(arr) {
  if (arr.length < 2) return undefined;
  
  let first = -Infinity;
  let second = -Infinity;
  
  for (const num of arr) {
    if (num > first) {
      second = first;
      first = num;
    } else if (num > second && num !== first) {
      second = num;
    }
  }
  
  return second === -Infinity ? undefined : second;
}
```

**Why Without Sorting?** Sorting is O(n log n). This single-pass approach is O(n) -- important for large datasets or streaming data where you cannot store the entire array.

**Common Mistake:** Forgetting `num !== first`. Without it, `[5, 5, 4]` would return 5 instead of 4, because duplicates of the maximum would update `second`.

**Real-World Application:** Finding the second-highest score in a competition, detecting the second-most-frequent error, real-time leaderboard updates.

**Extension:** Generalize to find the k-th largest element. Consider using a min-heap for the k-th largest approach.

---

### Exercise 5.11 - Merge Sorted Arrays (Hard)

**Concept Being Tested:** Two-pointer technique. This is a foundational algorithm pattern used in merge sort, database join operations, and interval merging. Understanding this pattern is essential for algorithm interviews.

**Problem Statement:**

Write a function `mergeSorted(arr1, arr2)` that merges two sorted arrays into one sorted array.

**Expected Input/Output:**

```javascript
mergeSorted([1, 3, 5], [2, 4, 6]); // [1, 2, 3, 4, 5, 6]
mergeSorted([1, 2, 3], [4, 5, 6]); // [1, 2, 3, 4, 5, 6]
mergeSorted([], [1, 2, 3]); // [1, 2, 3]
```

**Solution:**

```javascript
// Two pointers (i, j) walk through both arrays simultaneously.
// At each step, we compare elements and push the smaller one.
// After one array is exhausted, we append the remainder of the other.
// This is O(n+m) -- optimal for merging two sorted sequences.
function mergeSorted(arr1, arr2) {
  const result = [];
  let i = 0, j = 0;
  
  while (i < arr1.length && j < arr2.length) {
    if (arr1[i] <= arr2[j]) {
      result.push(arr1[i]);
      i++;
    } else {
      result.push(arr2[j]);
      j++;
    }
  }
  
  while (i < arr1.length) {
    result.push(arr1[i]);
    i++;
  }
  
  while (j < arr2.length) {
    result.push(arr2[j]);
    j++;
  }
  
  return result;
}
```

**Why This Matters:** This is the merge step of merge sort. It also appears in database operations (merging sorted indexes), calendar applications (merging sorted event lists), and streaming data pipelines.

**Common Mistake:** Using `arr1[i] < arr2[j]` instead of `<=` causes instability -- equal elements may appear in unpredictable order. For stable merges, use `<=`.

**Real-World Application:** Merging sorted database results, combining sorted log streams, interval scheduling, k-way merge in external sorting.

**Extension:** Implement a k-way merge that merges k sorted arrays using a min-heap (priority queue).

---

### Exercise 5.12 - Rotate Array In-Place (Hard)

**Concept Being Tested:** In-place array manipulation using the reversal algorithm. This introduces O(1) space complexity algorithms -- critical for memory-constrained environments and embedded systems.

**Problem Statement:**

Write a function `rotateInPlace(arr, k)` that rotates an array in-place using the reversal algorithm.

**Expected Input/Output:**

```javascript
const arr = [1, 2, 3, 4, 5];
rotateInPlace(arr, 2);
console.log(arr); // [4, 5, 1, 2, 3]
```

**Solution:**

```javascript
// The reversal algorithm works in three steps:
// 1. Reverse the entire array: [5, 4, 3, 2, 1]
// 2. Reverse the first k elements: [4, 5, 3, 2, 1]
// 3. Reverse the remaining elements: [4, 5, 1, 2, 3]
// Each reverse is O(n), so total is O(n) with O(1) space.
function rotateInPlace(arr, k) {
  const n = arr.length;
  const rotations = k % n;
  
  function reverse(start, end) {
    while (start < end) {
      [arr[start], arr[end]] = [arr[end], arr[start]];
      start++;
      end--;
    }
  }
  
  reverse(0, n - 1);
  reverse(0, rotations - 1);
  reverse(rotations, n - 1);
  
  return arr;
}
```

**Connection to Exercise 5.8:** Exercise 5.8 creates a *new* rotated array (O(n) space). This exercise rotates in-place (O(1) space). Understanding both approaches teaches when to prioritize readability vs. memory efficiency.

**Real-World Application:** Rotating buffers in embedded systems, circular queue implementations, image rotation algorithms, rotating game boards.

**Extension:** Implement left in-place rotation. Hint: the reversal order changes.

---

## Chapter 6: Objects

The object exercises in this chapter build on array manipulation patterns from Chapter 5. Deep cloning (6.1) uses the same recursive pattern as array flattening (5.4). Object flattening (6.2) mirrors array flattening but with dot-notation keys. These exercises are critical because objects are the primary data structure in JavaScript -- every component, configuration, and API response is an object.

---

### Exercise 6.1 - Deep Clone Without JSON (Medium)

**Concept Being Tested:** Recursive object traversal and the difference between shallow and deep copies. This is one of the most important concepts in JavaScript -- understanding reference vs. value semantics prevents entire categories of bugs.

**Problem Statement:**

Write a function `deepClone(obj)` that creates a deep copy of an object without using `JSON.parse(JSON.stringify())`.

**Expected Input/Output:**

```javascript
const original = { a: 1, b: { c: 2, d: [3, 4] } };
const clone = deepClone(original);
clone.b.c = 10;
console.log(original.b.c); // 2 (unchanged)
console.log(clone.b.c); // 10
```

**Solution:**

```javascript
// Base case: primitives and null are returned directly (no cloning needed).
// Array case: map over elements and recursively clone each one.
// Object case: iterate own properties and recursively clone each value.
// This handles arbitrary nesting depth.
function deepClone(obj) {
  if (obj === null || typeof obj !== 'object') {
    return obj;
  }
  
  if (Array.isArray(obj)) {
    return obj.map(item => deepClone(item));
  }
  
  const clone = {};
  for (const key in obj) {
    if (obj.hasOwnProperty(key)) {
      clone[key] = deepClone(obj[key]);
    }
  }
  return clone;
}
```

**Why Not `JSON.parse(JSON.stringify())`?** The JSON approach fails for: `undefined` values, `Date` objects (become strings), `RegExp` (becomes `{}`), `Map`/`Set`, functions, and circular references. The recursive approach handles all of these with extensions.

**Common Mistake:** Forgetting to check for `null`. `typeof null === 'object'` is a well-known JavaScript quirk -- without the null check, the function would try to iterate null's properties.

**Real-World Application:** Cloning state in Redux reducers, creating independent copies of configuration objects, preventing mutation in functional programming patterns.

**Extension:** Add support for `Date`, `RegExp`, `Map`, `Set`, and circular references using a `WeakMap` to track visited objects.

---

### Exercise 6.2 - Flatten Nested Object (Hard)

**Concept Being Tested:** Recursive object traversal with key path construction. This mirrors array flattening (Exercise 5.4) but produces dot-notation paths -- a pattern essential for form state management, configuration systems, and MongoDB-style queries.

**Problem Statement:**

Write a function `flattenObject(obj)` that flattens a nested object into a single-level object with dot notation keys.

**Expected Input/Output:**

```javascript
const nested = {
  a: 1,
  b: {
    c: 2,
    d: {
      e: 3
    }
  }
};
flattenObject(nested);
// { 'a': 1, 'b.c': 2, 'b.d.e': 3 }
```

**Solution:**

```javascript
// The prefix parameter accumulates the path as we recurse deeper.
// For nested objects, we recurse with an updated prefix (e.g., 'b.d').
// For primitives and arrays, we create a flat entry with the full path.
// Object.assign merges the recursive result into the accumulator.
function flattenObject(obj, prefix = '') {
  const result = {};
  
  for (const key in obj) {
    if (obj.hasOwnProperty(key)) {
      const newKey = prefix ? `${prefix}.${key}` : key;
      if (typeof obj[key] === 'object' && obj[key] !== null && !Array.isArray(obj[key])) {
        Object.assign(result, flattenObject(obj[key], newKey));
      } else {
        result[newKey] = obj[key];
      }
    }
  }
  
  return result;
}
```

**Connection to Exercise 5.4:** Both exercises use the same recursive pattern (check type -> recurse if nested -> accumulate if leaf). The difference is the accumulator shape: arrays use `[...]`, objects use `{ 'path': value }`.

**Common Mistake:** Not handling `null` -- `typeof null === 'object'` would cause null values to be recursed into, throwing errors.

**Real-World Application:** Flattening form data for API submission, converting nested configurations to environment variables, MongoDB dot-notation queries.

**Extension:** Implement the reverse: `unflattenObject({'a.b.c': 1})` should produce `{ a: { b: { c: 1 } } }`.

---

### Exercise 6.3 - Merge Multiple Objects Deeply (Hard)

**Concept Being Tested:** Recursive deep merge with conflict resolution. This is the inverse of flattening (6.2) and is essential for configuration management, state merging, and CSS-in-JS systems.

**Problem Statement:**

Write a function `deepMerge(...objects)` that deeply merges multiple objects, with later objects overriding earlier ones.

**Expected Input/Output:**

```javascript
const obj1 = { a: 1, b: { c: 2 } };
const obj2 = { b: { d: 3 }, e: 4 };
deepMerge(obj1, obj2);
// { a: 1, b: { c: 2, d: 3 }, e: 4 }
```

**Solution:**

```javascript
// For each object, iterate its properties. If a property is a nested
// object (not null, not array), recursively merge it with whatever
// already exists at that key. Otherwise, the later value overwrites.
// This ensures nested objects are combined, not replaced.
function deepMerge(...objects) {
  const result = {};
  
  for (const obj of objects) {
    for (const key in obj) {
      if (obj.hasOwnProperty(key)) {
        if (typeof obj[key] === 'object' && obj[key] !== null && !Array.isArray(obj[key])) {
          result[key] = deepMerge(result[key] || {}, obj[key]);
        } else {
          result[key] = obj[key];
        }
      }
    }
  }
  
  return result;
}
```

**Why Not `Object.assign()`?** `Object.assign()` only copies one level deep. Nested objects are replaced, not merged. `deepMerge` recursively combines nested structures.

**Real-World Application:** Merging user preferences with default settings, combining theme configurations, merging Redux states, CSS-in-JS style merging.

**Extension:** Add support for arrays -- should they be concatenated, replaced, or merged by index? Make the behavior configurable via an options parameter.

---

### Exercise 6.4 - Compare Two Objects for Equality (Hard)

**Concept Being Tested:** Recursive deep comparison with short-circuit evaluation. This exercise teaches how to implement `===` behavior for complex structures -- a pattern needed for testing frameworks, state diffing, and memoization cache keys.

**Problem Statement:**

Write a function `isEqual(obj1, obj2)` that deeply compares two objects for equality.

**Expected Input/Output:**

```javascript
isEqual({ a: 1, b: { c: 2 } }, { a: 1, b: { c: 2 } }); // true
isEqual({ a: 1 }, { a: 2 }); // false
isEqual({ a: 1 }, { b: 1 }); // false
```

**Solution:**

```javascript
// Step 1: Reference equality (same object in memory).
// Step 2: Null/type checks (different types can't be equal).
// Step 3: Primitives use === directly.
// Step 4: Objects require key-count check, then recursive comparison
// of each value. Short-circuit on first mismatch for efficiency.
function isEqual(obj1, obj2) {
  if (obj1 === obj2) return true;
  
  if (obj1 === null || obj2 === null) return false;
  if (typeof obj1 !== typeof obj2) return false;
  
  if (typeof obj1 !== 'object') return obj1 === obj2;
  
  const keys1 = Object.keys(obj1);
  const keys2 = Object.keys(obj2);
  
  if (keys1.length !== keys2.length) return false;
  
  for (const key of keys1) {
    if (!keys2.includes(key) || !isEqual(obj1[key], obj2[key])) {
      return false;
    }
  }
  
  return true;
}
```

**Why Deep Comparison Matters:** JavaScript's `===` only checks reference equality for objects. Two objects with identical contents are `=== false` because they occupy different memory locations.

**Common Mistake:** Not checking `keys1.length !== keys2.length`. Without this, `{ a: 1 }` and `{ a: 1, b: 2 }` would incorrectly be considered equal if `b` is `undefined` in the first object.

**Real-World Application:** Test assertions, React's `shouldComponentUpdate`, Redux's state change detection, memoization cache invalidation.

**Extension:** Add support for `Date`, `RegExp`, `Map`, `Set`, and circular reference detection.

---

### Exercise 6.5 - Get All Paths of Nested Object (Hard)

**Concept Being Tested:** Recursive path enumeration -- the inverse of Exercise 6.2 (flatten). While 6.2 produces `{ 'a.b': value }`, this exercise produces `['a.b']`. Both use the same recursive traversal pattern with prefix accumulation.

**Problem Statement:**

Write a function `getPaths(obj)` that returns an array of all possible paths in a nested object.

**Expected Input/Output:**

```javascript
const obj = { a: { b: 1, c: { d: 2 } }, e: 3 };
getPaths(obj);
// ['a.b', 'a.c.d', 'e']
```

**Solution:**

```javascript
// Similar to flattenObject (6.2), but instead of building a flat object,
// we collect the path strings. For nested objects, we recurse and spread
// the child paths. For leaf values, we push the accumulated path.
function getPaths(obj, prefix = '') {
  const paths = [];
  
  for (const key in obj) {
    if (obj.hasOwnProperty(key)) {
      const newKey = prefix ? `${prefix}.${key}` : key;
      if (typeof obj[key] === 'object' && obj[key] !== null) {
        paths.push(...getPaths(obj[key], newKey));
      } else {
        paths.push(newKey);
      }
    }
  }
  
  return paths;
}
```

**Real-World Application:** Generating form field paths for validation, creating search indexes for nested documents, building diff algorithms for state comparison.

**Extension:** Modify to also return the values alongside paths, producing `[['a.b', 1], ['a.c.d', 2], ['e', 3]]`.

---

### Exercise 6.6 - Invert Object Keys and Values (Easy)

**Concept Being Tested:** Object iteration and reverse key-value mapping. This is a foundational transformation for building lookup tables, reverse indexes, and enum-like structures.

**Problem Statement:**

Write a function `invert(obj)` that inverts the keys and values of an object.

**Expected Input/Output:**

```javascript
invert({ a: '1', b: '2', c: '3' });
// { '1': 'a', '2': 'b', '3': 'c' }
```

**Solution:**

```javascript
// Swap each key-value pair. The value becomes the key, the key becomes
// the value. If multiple keys share the same value, the last one wins.
function invert(obj) {
  const inverted = {};
  for (const key in obj) {
    if (obj.hasOwnProperty(key)) {
      inverted[obj[key]] = key;
    }
  }
  return inverted;
}
```

**Common Mistake:** Not considering that if two keys have the same value, one will be overwritten. `{ a: '1', b: '1' }` inverted becomes `{ '1': 'b' }`.

**Real-World Application:** Creating reverse lookup maps (status code to message, enum value to name), building bidirectional dictionaries for internationalization.

**Extension:** Handle value collisions by producing `{ '1': ['a', 'b'] }` instead of overwriting.

---

### Exercise 6.7 - Pick and Omit Properties (Medium)

**Concept Being Tested:** Selective property extraction and exclusion. These are complementary operations used pervasively in data transformation -- picking specific fields for API responses, omitting sensitive data before logging.

**Problem Statement:**

Write two functions: `pick(obj, keys)` and `omit(obj, keys)` that return a new object with only the picked or omitted properties.

**Expected Input/Output:**

```javascript
const obj = { a: 1, b: 2, c: 3, d: 4 };
pick(obj, ['a', 'b']); // { a: 1, b: 2 }
omit(obj, ['a', 'b']); // { c: 3, d: 4 }
```

**Solution:**

```javascript
// pick: iterate the requested keys, include only those that exist.
// omit: iterate all keys, include only those NOT in the exclusion list.
// Both return new objects (non-mutating).
function pick(obj, keys) {
  const result = {};
  for (const key of keys) {
    if (key in obj) {
      result[key] = obj[key];
    }
  }
  return result;
}

function omit(obj, keys) {
  const result = {};
  for (const key in obj) {
    if (!keys.includes(key)) {
      result[key] = obj[key];
    }
  }
  return result;
}
```

**Real-World Application:** Extracting user-visible fields from a database record (`pick(user, ['name', 'email'])`), removing password hashes before API responses (`omit(user, ['password', 'salt'])`), creating partial updates.

**Extension:** Implement `pickBy(obj, predicate)` and `omitBy(obj, predicate)` that use callback functions for conditional selection.

---

### Exercise 6.8 - Convert Object to Query String (Medium)

**Concept Being Tested:** `Object.entries()` and `encodeURIComponent` for URL construction. This bridges object manipulation with web fundamentals -- building query strings is essential for API integration.

**Problem Statement:**

Write a function `toQueryString(obj)` that converts an object to a URL query string.

**Expected Input/Output:**

```javascript
toQueryString({ name: 'John', age: 30, city: 'NYC' });
// "name=John&age=30&city=NYC"
```

**Solution:**

```javascript
// Object.entries converts { a: 1, b: 2 } to [['a', 1], ['b', 2]].
// map transforms each pair into 'key=value' format.
// encodeURIComponent ensures special characters are URL-safe.
// join('&') combines all pairs with the query string separator.
function toQueryString(obj) {
  return Object.entries(obj)
    .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(value)}`)
    .join('&');
}
```

**Why `encodeURIComponent`?** Without it, values like "hello world" or "a&b=c" would break the query string structure. Encoding ensures characters like spaces, ampersands, and equals signs are safely transmitted.

**Real-World Application:** Building API request URLs, constructing redirect URLs with parameters, generating shareable links with state.

**Extension:** Handle nested objects (e.g., `{ filters: { age: 25 } }` producing `filters[age]=25`), arrays, and `null`/`undefined` values.

---

### Exercise 6.9 - Deep Freeze Object (Hard)

**Concept Being Tested:** `Object.freeze()` and recursive immutability. This is the inverse of deep cloning (6.1) -- instead of creating a new independent copy, this makes the original object permanently immutable. Both use the same recursive traversal pattern.

**Problem Statement:**

Write a function `deepFreeze(obj)` that deeply freezes an object so that none of its properties can be modified.

**Expected Input/Output:**

```javascript
const obj = { a: 1, b: { c: 2 } };
deepFreeze(obj);
obj.a = 10; // throws error or fails silently
obj.b.c = 20; // throws error or fails silently
```

**Solution:**

```javascript
// Object.freeze only freezes the top level -- nested objects are NOT frozen.
// We must recursively freeze each nested object. After freeze, property
// additions, deletions, and modifications fail silently (or throw in strict mode).
function deepFreeze(obj) {
  Object.freeze(obj);
  
  for (const key in obj) {
    if (obj.hasOwnProperty(key) && typeof obj[key] === 'object') {
      deepFreeze(obj[key]);
    }
  }
  
  return obj;
}
```

**Why Deep Freeze?** `Object.freeze()` is shallow. Without deep freezing, `obj.b.c = 20` would succeed even if `obj` is frozen, because `obj.b` itself is not frozen.

**Real-World Application:** Enforcing immutability in Redux state, preventing accidental modification of shared configuration objects, creating truly constant values.

**Extension:** Implement a `deepSeal` function using `Object.seal()` that allows modifying existing properties but prevents adding/removing them.

---

## Chapter 7: Map/Set

Map and Set are collections that maintain insertion order and provide efficient lookup. Maps are superior to plain objects for key-value storage because they support any data type as keys (not just strings) and preserve insertion order. Sets provide O(1) membership testing, which is why they appear in Exercises 5.1, 5.7, and 7.3 for deduplication and intersection operations.

---

### Exercise 7.1 - Word Frequency Counting (Medium)

**Concept Being Tested:** `Map` as a frequency counter. This is the canonical Map use case -- counting occurrences of items that cannot be represented as object keys (or where you want guaranteed insertion order).

**Problem Statement:**

Write a function `wordFrequency(str)` that counts the frequency of each word in a string using a Map.

**Expected Input/Output:**

```javascript
wordFrequency('hello world hello');
// Map { 'hello' => 2, 'world' => 1 }
```

**Solution:**

```javascript
// Split the string into words (case-insensitive).
// For each word, get the current count (defaulting to 0) and increment.
// Map.get() returns undefined for missing keys, so || 0 provides a default.
// The empty string check handles edge cases with multiple spaces.
function wordFrequency(str) {
  const frequency = new Map();
  const words = str.toLowerCase().split(/\s+/);
  
  for (const word of words) {
    if (word) {
      frequency.set(word, (frequency.get(word) || 0) + 1);
    }
  }
  
  return frequency;
}
```

**Why Map Instead of a Plain Object?** Maps provide guaranteed insertion order, support non-string keys, and have a `size` property. For frequency counting, Maps also avoid prototype pollution issues.

**Real-World Application:** Search engines (term frequency), sentiment analysis, autocomplete suggestions, word cloud generation.

**Extension:** Sort the Map entries by frequency (descending) and return as an array of `[word, count]` pairs.

---

### Exercise 7.2 - LRU Cache Implementation (Hard)

**Concept Being Tested:** `Map` iteration order combined with O(1) eviction. This exercise leverages a critical Map feature: `Map.keys().next().value` returns the *oldest* inserted key, enabling O(1) eviction of the least recently used entry.

**Problem Statement:**

Implement an LRU (Least Recently Used) cache using a Map that supports `get` and `put` operations in O(1) time complexity.

**Expected Input/Output:**

```javascript
const cache = new LRUCache(2);
cache.put(1, 'a');
cache.put(2, 'b');
cache.get(1); // 'a'
cache.put(3, 'c'); // evicts key 2
cache.get(2); // undefined
```

**Solution:**

```javascript
// Map preserves insertion order. When we get a key, we delete and re-insert
// it, moving it to the end (most recently used). When the cache is full
// and we need to add a new key, we delete the first key (least recently used).
// This gives us O(1) for both get and put operations.
class LRUCache {
  constructor(capacity) {
    this.capacity = capacity;
    this.cache = new Map();
  }
  
  get(key) {
    if (!this.cache.has(key)) {
      return -1;
    }
    // Re-insert to mark as recently used
    const value = this.cache.get(key);
    this.cache.delete(key);
    this.cache.set(key, value);
    return value;
  }
  
  put(key, value) {
    if (this.cache.has(key)) {
      this.cache.delete(key);
    } else if (this.cache.size >= this.capacity) {
      // Evict the oldest (first) entry
      const firstKey = this.cache.keys().next().value;
      this.cache.delete(firstKey);
    }
    this.cache.set(key, value);
  }
}
```

**Why This Is Hard:** LRU caches typically require doubly-linked lists for O(1) operations. Map's insertion-order guarantee provides the same behavior with far less code.

**Real-World Application:** Browser back/forward caching, CPU cache eviction, CDN edge caching, React's LRU memoization.

**Extension:** Add `has()`, `delete()`, `size`, and an `evict()` method that removes the oldest entry. Add TTL (time-to-live) support.

---

### Exercise 7.3 - Find Common Elements Using Set (Easy)

**Concept Being Tested:** Set intersection using `filter` and `has`. This extends Exercise 5.7 (array intersection) by returning a Set instead of an array, and using both Sets as input rather than one array and one Set.

**Problem Statement:**

Write a function `findCommon(arr1, arr2)` that finds common elements between two arrays using Sets.

**Expected Input/Output:**

```javascript
findCommon([1, 2, 3, 4], [3, 4, 5, 6]); // Set { 3, 4 }
findCommon(['a', 'b'], ['b', 'c']); // Set { 'b' }
```

**Solution:**

```javascript
// Convert both arrays to Sets. Spread one Set into an array to use
// filter (Sets don't have a native filter method). Check membership
// in the other Set using has() (O(1)). Return a new Set.
function findCommon(arr1, arr2) {
  const set1 = new Set(arr1);
  const set2 = new Set(arr2);
  return new Set([...set1].filter(x => set2.has(x)));
}
```

**Connection to Exercise 5.7:** Both find common elements. Exercise 5.7 returns an array; this returns a Set. The Set approach automatically handles duplicates and provides O(1) membership testing.

**Real-World Application:** Finding mutual friends, matching tags between documents, detecting shared permissions.

**Extension:** Implement union, difference, and symmetric difference operations on Sets.

---

### Exercise 7.4 - Set Operations (Medium)

**Concept Being Tested:** Set algebra (union, intersection, difference). These are the building blocks of database operations, permission systems, and data comparison tools. Each operation has a clear visual interpretation using Venn diagrams.

**Problem Statement:**

Write functions for union, intersection, and difference of two Sets.

**Expected Input/Output:**

```javascript
const setA = new Set([1, 2, 3]);
const setB = new Set([3, 4, 5]);
union(setA, setB); // Set { 1, 2, 3, 4, 5 }
intersection(setA, setB); // Set { 3 }
difference(setA, setB); // Set { 1, 2 }
```

**Solution:**

```javascript
// Union: combine both Sets (duplicates are automatically removed by Set)
function union(setA, setB) {
  return new Set([...setA, ...setB]);
}

// Intersection: keep elements that exist in BOTH sets
function intersection(setA, setB) {
  return new Set([...setA].filter(x => setB.has(x)));
}

// Difference: keep elements in A that are NOT in B
function difference(setA, setB) {
  return new Set([...setA].filter(x => !setB.has(x)));
}
```

**Why These Operations Matter:** These are the same operations used in SQL (`UNION`, `JOIN`, `EXCEPT`), database indexing, and permission checking.

**Real-World Application:** Comparing user roles (what permissions does user A have that user B doesn't?), finding items matching multiple filter criteria, set-based deduplication.

**Extension:** Implement symmetric difference (elements in either set but not both) and check if one set is a subset of another.

---

### Exercise 7.5 - WeakMap for Private Data (Hard)

**Concept Being Tested:** `WeakMap` for private class fields. WeakMaps allow you to associate data with objects without modifying the objects themselves -- the WeakMap holds the private data, keyed by `this`, inaccessible from outside.

**Problem Statement:**

Create a `Person` class that uses WeakMap to store private data (name and age) that cannot be accessed directly from outside.

**Expected Input/Output:**

```javascript
const person = new Person('Alice', 30);
console.log(person.getName()); // 'Alice'
console.log(person.getAge()); // 30
console.log.person.name); // undefined (private)
```

**Solution:**

```javascript
// WeakMap is defined OUTSIDE the class, shared across all instances.
// Each instance uses 'this' as the key, storing its private data.
// Since WeakMap keys are weakly held, the data is garbage-collected
// when the instance is destroyed -- no memory leaks.
const privateData = new WeakMap();

class Person {
  constructor(name, age) {
    privateData.set(this, { name, age });
  }
  
  getName() {
    return privateData.get(this).name;
  }
  
  getAge() {
    return privateData.get(this).age;
  }
  
  setName(name) {
    privateData.get(this).name = name;
  }
}
```

**Why WeakMap?** Unlike a regular Map, a WeakMap does not prevent garbage collection of its keys. When a Person instance is no longer referenced, its entry in the WeakMap is automatically cleaned up.

**Connection to Exercise 6.1:** Deep cloning (6.1) creates copies of objects. WeakMap-private data is NOT cloned -- the clone would not have the same private data. This is a limitation to be aware of.

**Real-World Application:** Private fields in classes (before native `#private` syntax), library internals that don't pollute object instances, framework state management.

**Extension:** Compare this approach with ES2022's native `#privateField` syntax. Discuss when each is preferable.

---

### Exercise 7.6 - Deduplicate Array Using Set (Easy)

**Concept Being Tested:** `Array.from()` as an alternative to spread for Set-to-Array conversion. This is functionally identical to Exercise 5.1 but uses a different conversion method.

**Problem Statement:**

Write a function `deduplicate(arr)` that removes duplicates and returns a new array.

**Expected Input/Output:**

```javascript
deduplicate([1, 2, 2, 3, 4, 4, 5]); // [1, 2, 3, 4, 5]
```

**Solution:**

```javascript
// Array.from creates a new array from an iterable (like a Set).
// This is functionally equivalent to [...new Set(arr)] but uses
// a different API. Both are valid; spread is more concise.
function deduplicate(arr) {
  return Array.from(new Set(arr));
}
```

**Connection to Exercise 5.1:** Same result, different syntax. `[...set]` and `Array.from(set)` are interchangeable for iterables.

**Real-World Application:** Same as Exercise 5.1 -- removing duplicate entries from data feeds, ensuring unique selections, cleaning imported data.

**Extension:** Create a `deduplicateBy(arr, keyFn)` that deduplicates based on a computed key (e.g., deduplicate users by email).

---

### Exercise 7.7 - Map Implementation with Custom Hash (Hard)

**Concept Being Tested:** Hash table internals -- hash functions, buckets, and collision resolution via separate chaining. Understanding how `Map` works under the hood is essential for performance optimization and understanding big-O complexity.

**Problem Statement:**

Create a `HashMap` class that uses separate chaining to handle collisions.

**Expected Input/Output:**

```javascript
const map = new HashMap(10);
map.set('key1', 'value1');
map.set('key2', 'value2');
map.get('key1'); // 'value1'
map.has('key2'); // true
```

**Solution:**

```javascript
// The hash function converts a string key into a bucket index.
// PRIME number multiplication distributes keys more evenly.
// Separate chaining: each bucket holds an array of [key, value] pairs.
// Collisions are resolved by linear search within the bucket.
// Using a prime-sized array reduces collision probability.
class HashMap {
  constructor(size = 53) {
    this.buckets = new Array(size);
    this.size = size;
  }
  
  hash(key) {
    let total = 0;
    const PRIME = 31;
    for (let i = 0; i < Math.min(key.length, 100); i++) {
      const char = key[i];
      const value = char.charCodeAt(0) - 96;
      total = (total * PRIME + value) % this.size;
    }
    return total;
  }
  
  set(key, value) {
    const index = this.hash(key);
    if (!this.buckets[index]) {
      this.buckets[index] = [];
    }
    const existing = this.buckets[index].find(pair => pair[0] === key);
    if (existing) {
      existing[1] = value;
    } else {
      this.buckets[index].push([key, value]);
    }
  }
  
  get(key) {
    const index = this.hash(key);
    if (!this.buckets[index]) return undefined;
    const pair = this.buckets[index].find(pair => pair[0] === key);
    return pair ? pair[1] : undefined;
  }
  
  has(key) {
    return this.get(key) !== undefined;
  }
}
```

**Why a Prime Number?** Prime-sized hash tables distribute keys more evenly, reducing collisions. The prime multiplier (31) in the hash function also helps distribute similar strings to different buckets.

**Real-World Application:** Understanding hash tables explains why `Map.get()` is O(1) average case but O(n) worst case (all keys collide). This knowledge helps you write performant code and choose appropriate data structures.

**Extension:** Implement a `delete()` method, track `size`, and implement dynamic resizing (rehashing when load factor exceeds 0.75).

---

### Exercise 7.8 - Character Frequency Using Map (Medium)

**Concept Being Tested:** Building a frequency Map and then sorting its entries. This combines the counting pattern from Exercise 7.1 with sorting, producing a ranked frequency list -- useful for Huffman coding, autocomplete ranking, and analytics.

**Problem Statement:**

Write a function `charFrequency(str)` that returns a Map with characters sorted by frequency.

**Expected Input/Output:**

```javascript
charFrequency('aabbbcc');
// Map { 'b' => 3, 'a' => 2, 'c' => 2 }
```

**Solution:**

```javascript
// Step 1: Count character occurrences into a Map.
// Step 2: Convert Map entries to an array using spread.
// Step 3: Sort by count (descending).
// Step 4: Create a new Map from the sorted entries.
// Map preserves insertion order, so the sorted Map maintains rank.
function charFrequency(str) {
  const freq = new Map();
  
  for (const char of str) {
    freq.set(char, (freq.get(char) || 0) + 1);
  }
  
  const sorted = new Map(
    [...freq.entries()].sort((a, b) => b[1] - a[1])
  );
  
  return sorted;
}
```

**Connection to Exercise 7.1:** Same counting pattern, but this exercise adds sorting. Together they show the full pipeline: collect -> transform -> sort.

**Real-World Application:** Huffman encoding (compression), letter frequency analysis (cryptography), popular character/emoji statistics, tag cloud generation.

**Extension:** Return the top N most frequent characters. Handle ties by sorting alphabetically.

---

## Chapter 8: DOM

The DOM exercises in this chapter apply the array and object manipulation skills from Chapters 5-6 to build interactive web interfaces. Every DOM exercise involves: (1) storing data in arrays/objects, (2) transforming that data with array methods, (3) rendering the result as HTML. This pattern -- data-driven rendering -- is the foundation of modern UI frameworks.

---

### Exercise 8.1 - Build a Todo List (Medium)

**Concept Being Tested:** Data-driven DOM rendering. The todo list demonstrates the core pattern of modern UI development: maintain state in a data structure (array of objects), and re-render the entire UI from that state whenever it changes. This is the same pattern used by React, Vue, and Svelte.

**Problem Statement:**

Create a todo list application with the ability to add, delete, and mark items as complete.

**Expected Input/Output:**

A working HTML page where users can:
- Add new todos via an input field
- Delete todos
- Toggle completion status

**Solution:**

```html
<!DOCTYPE html>
<html>
<head>
  <title>Todo List</title>
  <style>
    .completed { text-decoration: line-through; color: gray; }
    .todo-item { margin: 5px 0; padding: 5px; border: 1px solid #ccc; }
  </style>
</head>
<body>
  <h1>Todo List</h1>
  <input type="text" id="todoInput" placeholder="Add a todo">
  <button onclick="addTodo()">Add</button>
  <div id="todoList"></div>

  <script>
    // State: single source of truth for all todo data
    let todos = [];
    
    // State mutation: add a new todo object with unique ID
    function addTodo() {
      const input = document.getElementById('todoInput');
      const text = input.value.trim();
      if (text) {
        todos.push({ id: Date.now(), text, completed: false });
        input.value = '';
        render(); // Re-render from state
      }
    }
    
    // State mutation: remove todo by filtering out the matching ID
    function deleteTodo(id) {
      todos = todos.filter(todo => todo.id !== id);
      render(); // Re-render from state
    }
    
    // State mutation: toggle completed flag using map (creates new array)
    function toggleTodo(id) {
      todos = todos.map(todo =>
        todo.id === id ? { ...todo, completed: !todo.completed } : todo
      );
      render(); // Re-render from state
    }
    
    // Render: generate HTML from current state using map and join
    function render() {
      const list = document.getElementById('todoList');
      list.innerHTML = todos.map(todo => `
        <div class="todo-item">
          <input type="checkbox" ${todo.completed ? 'checked' : ''}
            onchange="toggleTodo(${todo.id})">
          <span class="${todo.completed ? 'completed' : ''}">${todo.text}</span>
          <button onclick="deleteTodo(${todo.id})">Delete</button>
        </div>
      `).join('');
    }
  </script>
</body>
</html>
```

**The Data-Driven Pattern:** Every action (add, delete, toggle) mutates the `todos` array, then calls `render()`. The render function rebuilds the entire UI from scratch. This eliminates bugs caused by partial DOM updates.

**Why `Date.now()` for IDs?** It provides a unique, monotonically increasing identifier. In production, you'd use a UUID library for guaranteed uniqueness.

**Common Mistake:** Forgetting to call `render()` after modifying the state. Without it, the DOM won't reflect the data change.

**Real-World Application:** This exact pattern (state array -> mutation -> re-render) is how React's `useState` hook works under the hood.

**Extension:** Add localStorage persistence (save/load todos), edit-in-place functionality, and drag-to-reorder using the patterns from Exercise 8.3.

---

### Exercise 8.2 - Dynamic Form Validation (Hard)

**Concept Being Tested:** Event-driven form validation with real-time feedback. This exercise combines DOM manipulation, regex patterns, and event handling to create responsive user interfaces. The validation runs on every keystroke (`oninput`), providing immediate feedback.

**Problem Statement:**

Create a form with real-time validation that shows error messages as the user types.

**Expected Input/Output:**

A form with:
- Email validation
- Password strength indicator
- Required field validation
- Real-time error messages

**Solution:**

```html
<!DOCTYPE html>
<html>
<head>
  <title>Form Validation</title>
  <style>
    .error { color: red; font-size: 12px; }
    .valid { color: green; font-size: 12px; }
    .form-group { margin: 10px 0; }
  </style>
</head>
<body>
  <h1>Registration Form</h1>
  <form id="regForm">
    <div class="form-group">
      <label>Email:</label>
      <input type="email" id="email" oninput="validateEmail()">
      <span id="emailError"></span>
    </div>
    <div class="form-group">
      <label>Password:</label>
      <input type="password" id="password" oninput="validatePassword()">
      <span id="passwordError"></span>
    </div>
    <button type="submit">Submit</button>
  </form>

  <script>
    function validateEmail() {
      const email = document.getElementById('email').value;
      const error = document.getElementById('emailError');
      const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      
      if (!email) {
        error.textContent = 'Email is required';
        error.className = 'error';
      } else if (!regex.test(email)) {
        error.textContent = 'Invalid email format';
        error.className = 'error';
      } else {
        error.textContent = 'Valid email';
        error.className = 'valid';
      }
    }
    
    function validatePassword() {
      const password = document.getElementById('password').value;
      const error = document.getElementById('passwordError');
      
      // Score password by checking multiple criteria
      let strength = 0;
      if (password.length >= 8) strength++;        // Length requirement
      if (/[A-Z]/.test(password)) strength++;      // Uppercase letter
      if (/[0-9]/.test(password)) strength++;      // Number
      if (/[^A-Za-z0-9]/.test(password)) strength++; // Special character
      
      const messages = ['Very Weak', 'Weak', 'Fair', 'Strong', 'Very Strong'];
      
      if (!password) {
        error.textContent = 'Password is required';
        error.className = 'error';
      } else {
        error.textContent = `Strength: ${messages[strength]}`;
        error.className = strength >= 3 ? 'valid' : 'error';
      }
    }
    
    // Prevent default form submission and validate before processing
    document.getElementById('regForm').addEventListener('submit', function(e) {
      e.preventDefault();
      alert('Form submitted successfully!');
    });
  </script>
</body>
</html>
```

**Why `oninput` Instead of `onkeyup`?** `oninput` fires on any input change (typing, pasting, drag-and-drop), while `onkeyup` only fires on key release. `oninput` is more reliable for real-time validation.

**Common Mistake:** Using `onsubmit` for validation only. Without `e.preventDefault()`, the form submits before validation completes, potentially sending invalid data.

**Real-World Application:** Every registration form, checkout page, and settings panel uses this pattern. Libraries like Formik and React Hook Form automate this, but understanding the raw DOM approach is essential.

**Extension:** Add validation rules for confirm password, username availability (async), and phone number format. Implement a debounced validation to avoid excessive checks on rapid typing.

---

### Exercise 8.3 - Drag and Drop Interface (Hard)

**Concept Being Tested:** HTML5 Drag API combined with geometric calculations. This exercise is one of the most complex DOM exercises because it requires understanding the drag event lifecycle, calculating element positions, and determining insertion points based on mouse coordinates.

**Problem Statement:**

Create a drag and drop interface where items can be reordered.

**Expected Input/Output:**

A list of items that can be dragged and dropped to reorder.

**Solution:**

```html
<!DOCTYPE html>
<html>
<head>
  <title>Drag and Drop</title>
  <style>
    .draggable { padding: 10px; margin: 5px; background: #f0f0f0; cursor: move; border: 1px solid #ccc; }
    .dragging { opacity: 0.5; background: #cceeff; }
    .container { max-width: 300px; margin: 20px auto; }
  </style>
</head>
<body>
  <div class="container">
    <div class="draggable" draggable="true">Item 1</div>
    <div class="draggable" draggable="true">Item 2</div>
    <div class="draggable" draggable="true">Item 3</div>
    <div class="draggable" draggable="true">Item 4</div>
  </div>

  <script>
    const draggables = document.querySelectorAll('.draggable');
    const container = document.querySelector('.container');
    
    // Set up drag start/end for each draggable element
    draggables.forEach(draggable => {
      draggable.addEventListener('dragstart', () => {
        draggable.classList.add('dragging');
      });
      
      draggable.addEventListener('dragend', () => {
        draggable.classList.remove('dragging');
      });
    });
    
    // On dragover, determine where to insert the dragged element
    container.addEventListener('dragover', e => {
      const afterElement = getDragAfterElement(container, e.clientY);
      const dragging = document.querySelector('.dragging');
      
      if (afterElement == null) {
        container.appendChild(dragging);
      } else {
        container.insertBefore(dragging, afterElement);
      }
    });
    
    // Find the element that comes AFTER the cursor position.
    // Uses reduce to find the closest element whose midpoint is below
    // the cursor. The element with the smallest negative offset wins.
    function getDragAfterElement(container, y) {
      const draggableElements = [...container.querySelectorAll('.draggable:not(.dragging)')];
      
      return draggableElements.reduce((closest, child) => {
        const box = child.getBoundingClientRect();
        const offset = y - box.top - box.height / 2;
        
        if (offset < 0 && offset > closest.offset) {
          return { offset: offset, element: child };
        } else {
          return closest;
        }
      }, { offset: Number.NEGATIVE_INFINITY }).element;
    }
  </script>
</body>
</html>
```

**The Key Algorithm:** `getDragAfterElement` uses `reduce` to find the nearest element below the cursor. It calculates the offset from each element's midpoint, keeping the element with the smallest (least negative) offset. This determines the insertion point.

**Common Mistake:** Forgetting `e.preventDefault()` in `dragover`. Without it, the browser's default behavior (opening the dragged element as a link) prevents dropping.

**Real-World Application:** Trello-style boards, sortable lists, file upload reorder UIs, kanban boards, playlist reordering.

**Extension:** Persist the new order to localStorage. Add animation for the reorder. Support dragging between different containers.

---

### Exercise 8.4 - Modal Dialog (Medium)

**Concept Being Tested:** CSS class toggling for show/hide behavior and event delegation for overlay clicks. The modal pattern teaches how to manage UI state through CSS classes rather than direct style manipulation.

**Problem Statement:**

Create a reusable modal dialog that can be opened and closed with animations.

**Expected Input/Output:**

A modal that opens when clicking a button and closes when clicking the X or outside.

**Solution:**

```html
<!DOCTYPE html>
<html>
<head>
  <title>Modal Dialog</title>
  <style>
    .modal { display: none; position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.5); }
    .modal-content { background: white; margin: 15% auto; padding: 20px; width: 300px; position: relative; }
    .close { position: absolute; top: 10px; right: 15px; cursor: pointer; font-size: 20px; }
    .modal.show { display: block; animation: fadeIn 0.3s; }
    @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
  </style>
</head>
<body>
  <button onclick="openModal()">Open Modal</button>
  
  <div id="myModal" class="modal">
    <div class="modal-content">
      <span class="close" onclick="closeModal()">&times;</span>
      <h2>Modal Title</h2>
      <p>This is a modal dialog.</p>
    </div>
  </div>

  <script>
    function openModal() {
      document.getElementById('myModal').classList.add('show');
    }
    
    function closeModal() {
      document.getElementById('myModal').classList.remove('show');
    }
    
    // Close when clicking the overlay (not the content).
    // e.target === this ensures we only close when clicking the
    // modal background, not when clicking inside the content.
    document.getElementById('myModal').addEventListener('click', function(e) {
      if (e.target === this) {
        closeModal();
      }
    });
  </script>
</body>
</html>
```

**Why `e.target === this`?** Clicks on the modal content bubble up to the modal overlay. Without this check, clicking anywhere inside the modal (including the content) would close it.

**Common Mistake:** Using `onclick` on the overlay div, which fires when clicking children too. The `e.target === this` pattern correctly distinguishes overlay clicks from content clicks.

**Real-World Application:** Every web application uses modals for confirmations, forms, image previews, and notifications. Understanding the raw implementation helps when custom modal libraries don't fit your needs.

**Extension:** Add keyboard support (Escape to close), focus trapping (Tab cycles within modal), and accessibility attributes (role, aria-modal, aria-labelledby).

---

### Exercise 8.5 - Carousel/Slider (Hard)

**Problem Statement:**

Create an image carousel with navigation buttons and auto-play functionality.

**Expected Input/Output:**

A carousel that:
- Shows one image at a time
- Has previous/next buttons
- Auto-plays every 3 seconds
- Has dot indicators

**Solution:**

```html
<!DOCTYPE html>
<html>
<head>
  <title>Carousel</title>
  <style>
    .carousel { position: relative; max-width: 500px; margin: 0 auto; overflow: hidden; }
    .slides { display: flex; transition: transform 0.5s ease; }
    .slide { min-width: 100%; box-sizing: border-box; }
    .slide img { width: 100%; height: 300px; object-fit: cover; }
    .nav-btn { position: absolute; top: 50%; transform: translateY(-50%); background: rgba(0,0,0,0.5); color: white; border: none; padding: 10px 15px; cursor: pointer; }
    .prev { left: 10px; }
    .next { right: 10px; }
    .dots { text-align: center; margin-top: 10px; }
    .dot { display: inline-block; width: 10px; height: 10px; background: gray; border-radius: 50%; margin: 0 5px; cursor: pointer; }
    .dot.active { background: black; }
  </style>
</head>
<body>
  <div class="carousel">
    <div class="slides" id="slides">
      <div class="slide"><img src="https://picsum.photos/500/300?random=1"></div>
      <div class="slide"><img src="https://picsum.photos/500/300?random=2"></div>
      <div class="slide"><img src="https://picsum.photos/500/300?random=3"></div>
    </div>
    <button class="nav-btn prev" onclick="moveSlide(-1)">&#10094;</button>
    <button class="nav-btn next" onclick="moveSlide(1)">&#10095;</button>
    <div class="dots" id="dots"></div>
  </div>

  <script>
    let currentSlide = 0;
    const slides = document.getElementById('slides');
    const totalSlides = document.querySelectorAll('.slide').length;
    const dotsContainer = document.getElementById('dots');
    
    for (let i = 0; i < totalSlides; i++) {
      const dot = document.createElement('span');
      dot.className = `dot ${i === 0 ? 'active' : ''}`;
      dot.onclick = () => goToSlide(i);
      dotsContainer.appendChild(dot);
    }
    
    function moveSlide(direction) {
      currentSlide = (currentSlide + direction + totalSlides) % totalSlides;
      updateSlide();
    }
    
    function goToSlide(index) {
      currentSlide = index;
      updateSlide();
    }
    
    function updateSlide() {
      slides.style.transform = `translateX(-${currentSlide * 100}%)`;
      document.querySelectorAll('.dot').forEach((dot, i) => {
        dot.classList.toggle('active', i === currentSlide);
      });
    }
    
    setInterval(() => moveSlide(1), 3000);
  </script>
</body>
</html>
```

---

### Exercise 8.6 - Dynamic Table Generator (Medium)

**Problem Statement:**

Create a function that generates an HTML table from an array of objects with sorting capability.

**Expected Input/Output:**

A table that displays data and can be sorted by clicking column headers.

**Solution:**

```html
<!DOCTYPE html>
<html>
<head>
  <title>Dynamic Table</title>
  <style>
    table { border-collapse: collapse; width: 100%; }
    th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
    th { background: #f4f4f4; cursor: pointer; }
    tr:nth-child(even) { background: #f9f9f9; }
  </style>
</head>
<body>
  <div id="tableContainer"></div>

  <script>
    const data = [
      { name: 'Alice', age: 25, city: 'NYC' },
      { name: 'Bob', age: 30, city: 'LA' },
      { name: 'Charlie', age: 35, city: 'Chicago' }
    ];
    
    let sortKey = 'name';
    let sortDir = 1;
    
    function renderTable() {
      const sorted = [...data].sort((a, b) => {
        if (a[sortKey] < b[sortKey]) return -sortDir;
        if (a[sortKey] > b[sortKey]) return sortDir;
        return 0;
      });
      
      const headers = Object.keys(data[0]).map(key =>
        `<th onclick="sortTable('${key}')">${key} ${sortKey === key ? (sortDir === 1 ? '▲' : '▼') : ''}</th>`
      ).join('');
      
      const rows = sorted.map(row =>
        `<tr>${Object.values(row).map(val => `<td>${val}</td>`).join('')}</tr>`
      ).join('');
      
      document.getElementById('tableContainer').innerHTML = `
        <table>
          <thead><tr>${headers}</tr></thead>
          <tbody>${rows}</tbody>
        </table>
      `;
    }
    
    function sortTable(key) {
      if (sortKey === key) {
        sortDir *= -1;
      } else {
        sortKey = key;
        sortDir = 1;
      }
      renderTable();
    }
    
    renderTable();
  </script>
</body>
</html>
```

---

## Chapter 9: Events

---

### Exercise 9.1 - Event Delegation (Medium)

**Problem Statement:**

Implement event delegation to handle click events on a list of dynamically added items.

**Expected Input/Output:**

A list where clicking any item (including dynamically added ones) logs the item text.

**Solution:**

```html
<!DOCTYPE html>
<html>
<head>
  <title>Event Delegation</title>
</head>
<body>
  <ul id="list">
    <li>Item 1</li>
    <li>Item 2</li>
    <li>Item 3</li>
  </ul>
  <button onclick="addItem()">Add Item</button>

  <script>
    document.getElementById('list').addEventListener('click', function(e) {
      if (e.target.tagName === 'LI') {
        console.log('Clicked:', e.target.textContent);
        e.target.style.backgroundColor = '#ffffcc';
      }
    });
    
    let itemCount = 3;
    function addItem() {
      itemCount++;
      const li = document.createElement('li');
      li.textContent = `Item ${itemCount}`;
      document.getElementById('list').appendChild(li);
    }
  </script>
</body>
</html>
```

---

### Exercise 9.2 - Keyboard Shortcut System (Hard)

**Problem Statement:**

Create a keyboard shortcut system that can register and execute shortcuts.

**Expected Input/Output:**

A system that:
- Registers keyboard shortcuts
- Executes associated actions
- Prevents default browser behavior for registered shortcuts

**Solution:**

```javascript
class KeyboardShortcuts {
  constructor() {
    this.shortcuts = new Map();
    document.addEventListener('keydown', this.handleKeydown.bind(this));
  }
  
  register(shortcut, callback) {
    this.shortcuts.set(shortcut, callback);
  }
  
  handleKeydown(e) {
    const parts = [];
    if (e.ctrlKey) parts.push('ctrl');
    if (e.shiftKey) parts.push('shift');
    if (e.altKey) parts.push('alt');
    if (e.metaKey) parts.push('meta');
    parts.push(e.key.toLowerCase());
    
    const shortcut = parts.join('+');
    
    if (this.shortcuts.has(shortcut)) {
      e.preventDefault();
      this.shortcuts.get(shortcut)(e);
    }
  }
}

const shortcuts = new KeyboardShortcuts();
shortcuts.register('ctrl+s', () => console.log('Save triggered'));
shortcuts.register('ctrl+z', () => console.log('Undo triggered'));
shortcuts.register('ctrl+shift+p', () => console.log('Command palette'));
```

---

### Exercise 9.3 - Throttle and Debounce (Medium)

**Problem Statement:**

Implement both `throttle` and `debounce` functions.

**Expected Input/Output:**

```javascript
const throttledFn = throttle(() => console.log('throttled'), 1000);
const debouncedFn = debounce(() => console.log('debounced'), 1000);
```

**Solution:**

```javascript
function throttle(func, limit) {
  let inThrottle;
  return function(...args) {
    if (!inThrottle) {
      func.apply(this, args);
      inThrottle = true;
      setTimeout(() => inThrottle = false, limit);
    }
  };
}

function debounce(func, delay) {
  let timeoutId;
  return function(...args) {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => func.apply(this, args), delay);
  };
}
```

---

### Exercise 9.4 - Custom Event Emitter (Hard)

**Problem Statement:**

Create a custom event emitter class that supports on, off, emit, and once methods.

**Expected Input/Output:**

```javascript
const emitter = new EventEmitter();
emitter.on('data', (msg) => console.log(msg));
emitter.emit('data', 'Hello'); // logs 'Hello'
emitter.once('ready', () => console.log('Ready!'));
emitter.emit('ready'); // logs 'Ready!'
emitter.emit('ready'); // does nothing (once)
```

**Solution:**

```javascript
class EventEmitter {
  constructor() {
    this.events = new Map();
  }
  
  on(event, callback) {
    if (!this.events.has(event)) {
      this.events.set(event, []);
    }
    this.events.get(event).push(callback);
    return this;
  }
  
  off(event, callback) {
    if (!this.events.has(event)) return this;
    
    const callbacks = this.events.get(event);
    const index = callbacks.indexOf(callback);
    if (index > -1) {
      callbacks.splice(index, 1);
    }
    return this;
  }
  
  emit(event, ...args) {
    if (!this.events.has(event)) return this;
    
    const callbacks = this.events.get(event).slice();
    callbacks.forEach(callback => callback(...args));
    return this;
  }
  
  once(event, callback) {
    const wrapper = (...args) => {
      callback(...args);
      this.off(event, wrapper);
    };
    return this.on(event, wrapper);
  }
}
```

---

### Exercise 9.5 - Drag and Drop with Events (Hard)

**Problem Statement:**

Build a drag and drop interface using native DOM events (not HTML5 Drag API).

**Expected Input/Output:**

Elements that can be dragged using mouse events with visual feedback.

**Solution:**

```html
<!DOCTYPE html>
<html>
<head>
  <title>Drag and Drop with Events</title>
  <style>
    .draggable { width: 100px; height: 100px; background: #3498db; color: white; display: flex; align-items: center; justify-content: center; margin: 10px; cursor: move; user-select: none; position: absolute; }
    .draggable.dragging { opacity: 0.5; }
    .drop-zone { width: 200px; height: 200px; border: 2px dashed #333; margin: 10px; display: flex; align-items: center; justify-content: center; position: relative; }
    .drop-zone.over { background: #d4edda; }
  </style>
</head>
<body>
  <div class="draggable" id="drag1">Drag me</div>
  <div class="drop-zone" id="dropZone">Drop here</div>

  <script>
    const draggable = document.getElementById('drag1');
    const dropZone = document.getElementById('dropZone');
    
    let offsetX, offsetY, isDragging = false;
    
    draggable.addEventListener('mousedown', (e) => {
      isDragging = true;
      offsetX = e.clientX - draggable.offsetLeft;
      offsetY = e.clientY - draggable.offsetTop;
      draggable.classList.add('dragging');
    });
    
    document.addEventListener('mousemove', (e) => {
      if (!isDragging) return;
      
      const x = e.clientX - offsetX;
      const y = e.clientY - offsetY;
      
      draggable.style.left = `${x}px`;
      draggable.style.top = `${y}px`;
      
      const rect = dropZone.getBoundingClientRect();
      if (e.clientX >= rect.left && e.clientX <= rect.right &&
          e.clientY >= rect.top && e.clientY <= rect.bottom) {
        dropZone.classList.add('over');
      } else {
        dropZone.classList.remove('over');
      }
    });
    
    document.addEventListener('mouseup', (e) => {
      if (!isDragging) return;
      isDragging = false;
      draggable.classList.remove('dragging');
      dropZone.classList.remove('over');
      
      const rect = dropZone.getBoundingClientRect();
      if (e.clientX >= rect.left && e.clientX <= rect.right &&
          e.clientY >= rect.top && e.clientY <= rect.bottom) {
        console.log('Dropped in zone!');
      }
    });
  </script>
</body>
</html>
```

---

### Exercise 9.6 - Custom Scroll Events (Medium)

**Problem Statement:**

Create a scroll-based progress indicator and parallax effect.

**Expected Input/Output:**

A page with a progress bar that fills as you scroll down.

**Solution:**

```html
<!DOCTYPE html>
<html>
<head>
  <title>Scroll Events</title>
  <style>
    body { height: 2000px; margin: 0; }
    .progress-bar { position: fixed; top: 0; left: 0; height: 5px; background: #3498db; width: 0%; }
    .parallax { position: fixed; top: 100px; left: 50%; transform: translateX(-50%); font-size: 24px; }
  </style>
</head>
<body>
  <div class="progress-bar" id="progressBar"></div>
  <div class="parallax" id="parallax">Scroll down!</div>

  <script>
    const progressBar = document.getElementById('progressBar');
    const parallax = document.getElementById('parallax');
    
    window.addEventListener('scroll', () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const scrollPercent = (scrollTop / docHeight) * 100;
      
      progressBar.style.width = `${scrollPercent}%`;
      parallax.style.top = `${100 - scrollTop * 0.3}px`;
      parallax.textContent = `Scroll: ${Math.round(scrollPercent)}%`;
    });
  </script>
</body>
</html>
```

---

### Exercise 9.7 - Event Bus Implementation (Hard)

**Problem Statement:**

Implement a global event bus that allows communication between unrelated components.

**Expected Input/Output:**

```javascript
const eventBus = new EventBus();
eventBus.subscribe('user:login', (user) => console.log(`${user} logged in`));
eventBus.emit('user:login', 'Alice'); // 'Alice logged in'
```

**Solution:**

```javascript
class EventBus {
  constructor() {
    this.subscribers = new Map();
  }
  
  subscribe(event, callback) {
    if (!this.subscribers.has(event)) {
      this.subscribers.set(event, []);
    }
    this.subscribers.get(event).push(callback);
    
    return () => this.unsubscribe(event, callback);
  }
  
  unsubscribe(event, callback) {
    if (!this.subscribers.has(event)) return;
    
    const subscribers = this.subscribers.get(event);
    const index = subscribers.indexOf(callback);
    if (index > -1) {
      subscribers.splice(index, 1);
    }
  }
  
  emit(event, ...args) {
    if (!this.subscribers.has(event)) return;
    
    this.subscribers.get(event).forEach(callback => {
      callback(...args);
    });
  }
}

const eventBus = new EventBus();
const unsubscribe = eventBus.subscribe('message', (msg) => {
  console.log('Received:', msg);
});
eventBus.emit('message', 'Hello World'); // 'Received: Hello World'
unsubscribe();
eventBus.emit('message', 'Goodbye'); // nothing happens
```

---

## Summary

These exercises cover:

- **Chapter 5**: Array manipulation including deduplication, flattening, grouping, rotation, and merging
- **Chapter 6**: Object operations including deep cloning, flattening, merging, comparison, and transformation
- **Chapter 7**: Map and Set usage for caching, frequency counting, and set operations
- **Chapter 8**: DOM manipulation for building interactive UI components
- **Chapter 9**: Event handling including delegation, custom emitters, and utility functions

Each exercise builds upon previous concepts and progressively increases in difficulty. Complete solutions are provided for reference.

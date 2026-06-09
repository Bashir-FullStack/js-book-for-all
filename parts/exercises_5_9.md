# JavaScript Masterbook - Exercises Chapters 5-9

---

## Chapter 5: Arrays

---

### Exercise 5.1 - Remove Duplicates (Easy)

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
function removeDuplicates(arr) {
  return [...new Set(arr)];
}
```

---

### Exercise 5.2 - Remove Duplicates Using Filter (Medium)

**Problem Statement:**

Write a function `removeDuplicatesFilter(arr)` that removes duplicates using the `filter()` method without using `Set`.

**Expected Input/Output:**

```javascript
removeDuplicatesFilter([1, 2, 3, 2, 4, 3, 5]); // [1, 2, 3, 4, 5]
removeDuplicatesFilter([10, 10, 20, 20, 30]); // [10, 20, 30]
```

**Solution:**

```javascript
function removeDuplicatesFilter(arr) {
  return arr.filter((item, index) => arr.indexOf(item) === index);
}
```

---

### Exercise 5.3 - Remove Duplicates Using Reduce (Hard)

**Problem Statement:**

Write a function `removeDuplicatesReduce(arr)` that removes duplicates using the `reduce()` method.

**Expected Input/Output:**

```javascript
removeDuplicatesReduce([1, 2, 3, 2, 4, 3, 5]); // [1, 2, 3, 4, 5]
```

**Solution:**

```javascript
function removeDuplicatesReduce(arr) {
  return arr.reduce((unique, item) => {
    return unique.includes(item) ? unique : [...unique, item];
  }, []);
}
```

---

### Exercise 5.4 - Flatten Nested Array (Medium)

**Problem Statement:**

Write a function `flatten(arr)` that flattens a nested array into a single-level array.

**Expected Input/Output:**

```javascript
flatten([1, [2, 3], [4, [5, 6]]]); // [1, 2, 3, 4, 5, 6]
flatten([[1, 2], [3, [4, [5]]]]); // [1, 2, 3, 4, 5]
```

**Solution:**

```javascript
function flatten(arr) {
  return arr.reduce((acc, item) => {
    return acc.concat(Array.isArray(item) ? flatten(item) : item);
  }, []);
}
```

---

### Exercise 5.5 - Flatten Array Using Flat Method (Easy)

**Problem Statement:**

Write a function `flattenDeep(arr)` that uses the built-in `flat()` method with `Infinity` depth.

**Expected Input/Output:**

```javascript
flattenDeep([1, [2, 3], [4, [5, [6]]]]); // [1, 2, 3, 4, 5, 6]
```

**Solution:**

```javascript
function flattenDeep(arr) {
  return arr.flat(Infinity);
}
```

---

### Exercise 5.6 - Group Array by Property (Medium)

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

---

### Exercise 5.7 - Find Intersection of Two Arrays (Medium)

**Problem Statement:**

Write a function `intersection(arr1, arr2)` that returns an array of elements that appear in both arrays.

**Expected Input/Output:**

```javascript
intersection([1, 2, 3, 4], [3, 4, 5, 6]); // [3, 4]
intersection(['a', 'b', 'c'], ['b', 'c', 'd']); // ['b', 'c']
```

**Solution:**

```javascript
function intersection(arr1, arr2) {
  const set2 = new Set(arr2);
  return arr1.filter(item => set2.has(item));
}
```

---

### Exercise 5.8 - Rotate Array by K Positions (Hard)

**Problem Statement:**

Write a function `rotateArray(arr, k)` that rotates the array to the right by k positions.

**Expected Input/Output:**

```javascript
rotateArray([1, 2, 3, 4, 5], 2); // [4, 5, 1, 2, 3]
rotateArray([1, 2, 3], 1); // [3, 1, 2]
```

**Solution:**

```javascript
function rotateArray(arr, k) {
  if (arr.length === 0) return arr;
  const rotations = k % arr.length;
  return [...arr.slice(-rotations), ...arr.slice(0, -rotations)];
}
```

---

### Exercise 5.9 - Chunk Array Into Groups (Medium)

**Problem Statement:**

Write a function `chunk(arr, size)` that splits an array into groups the length of size.

**Expected Input/Output:**

```javascript
chunk([1, 2, 3, 4, 5], 2); // [[1, 2], [3, 4], [5]]
chunk([1, 2, 3, 4, 5, 6], 3); // [[1, 2, 3], [4, 5, 6]]
```

**Solution:**

```javascript
function chunk(arr, size) {
  const chunks = [];
  for (let i = 0; i < arr.length; i += size) {
    chunks.push(arr.slice(i, i + size));
  }
  return chunks;
}
```

---

### Exercise 5.10 - Find Second Largest Element (Hard)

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

---

### Exercise 5.11 - Merge Sorted Arrays (Hard)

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

---

### Exercise 5.12 - Rotate Array In-Place (Hard)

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

---

## Chapter 6: Objects

---

### Exercise 6.1 - Deep Clone Without JSON (Medium)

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

---

### Exercise 6.2 - Flatten Nested Object (Hard)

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

---

### Exercise 6.3 - Merge Multiple Objects Deeply (Hard)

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

---

### Exercise 6.4 - Compare Two Objects for Equality (Hard)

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

---

### Exercise 6.5 - Get All Paths of Nested Object (Hard)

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

---

### Exercise 6.6 - Invert Object Keys and Values (Easy)

**Problem Statement:**

Write a function `invert(obj)` that inverts the keys and values of an object.

**Expected Input/Output:**

```javascript
invert({ a: '1', b: '2', c: '3' });
// { '1': 'a', '2': 'b', '3': 'c' }
```

**Solution:**

```javascript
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

---

### Exercise 6.7 - Pick and Omit Properties (Medium)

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

---

### Exercise 6.8 - Convert Object to Query String (Medium)

**Problem Statement:**

Write a function `toQueryString(obj)` that converts an object to a URL query string.

**Expected Input/Output:**

```javascript
toQueryString({ name: 'John', age: 30, city: 'NYC' });
// "name=John&age=30&city=NYC"
```

**Solution:**

```javascript
function toQueryString(obj) {
  return Object.entries(obj)
    .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(value)}`)
    .join('&');
}
```

---

### Exercise 6.9 - Deep Freeze Object (Hard)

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

---

## Chapter 7: Map/Set

---

### Exercise 7.1 - Word Frequency Counting (Medium)

**Problem Statement:**

Write a function `wordFrequency(str)` that counts the frequency of each word in a string using a Map.

**Expected Input/Output:**

```javascript
wordFrequency('hello world hello');
// Map { 'hello' => 2, 'world' => 1 }
```

**Solution:**

```javascript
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

---

### Exercise 7.2 - LRU Cache Implementation (Hard)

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
class LRUCache {
  constructor(capacity) {
    this.capacity = capacity;
    this.cache = new Map();
  }
  
  get(key) {
    if (!this.cache.has(key)) {
      return -1;
    }
    const value = this.cache.get(key);
    this.cache.delete(key);
    this.cache.set(key, value);
    return value;
  }
  
  put(key, value) {
    if (this.cache.has(key)) {
      this.cache.delete(key);
    } else if (this.cache.size >= this.capacity) {
      const firstKey = this.cache.keys().next().value;
      this.cache.delete(firstKey);
    }
    this.cache.set(key, value);
  }
}
```

---

### Exercise 7.3 - Find Common Elements Using Set (Easy)

**Problem Statement:**

Write a function `findCommon(arr1, arr2)` that finds common elements between two arrays using Sets.

**Expected Input/Output:**

```javascript
findCommon([1, 2, 3, 4], [3, 4, 5, 6]); // Set { 3, 4 }
findCommon(['a', 'b'], ['b', 'c']); // Set { 'b' }
```

**Solution:**

```javascript
function findCommon(arr1, arr2) {
  const set1 = new Set(arr1);
  const set2 = new Set(arr2);
  return new Set([...set1].filter(x => set2.has(x)));
}
```

---

### Exercise 7.4 - Set Operations (Medium)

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
function union(setA, setB) {
  return new Set([...setA, ...setB]);
}

function intersection(setA, setB) {
  return new Set([...setA].filter(x => setB.has(x)));
}

function difference(setA, setB) {
  return new Set([...setA].filter(x => !setB.has(x)));
}
```

---

### Exercise 7.5 - WeakMap for Private Data (Hard)

**Problem Statement:**

Create a `Person` class that uses WeakMap to store private data (name and age) that cannot be accessed directly from outside.

**Expected Input/Output:**

```javascript
const person = new Person('Alice', 30);
console.log(person.getName()); // 'Alice'
console.log(person.getAge()); // 30
console.log(person.name); // undefined (private)
```

**Solution:**

```javascript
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

---

### Exercise 7.6 - Deduplicate Array Using Set (Easy)

**Problem Statement:**

Write a function `deduplicate(arr)` that removes duplicates and returns a new array.

**Expected Input/Output:**

```javascript
deduplicate([1, 2, 2, 3, 4, 4, 5]); // [1, 2, 3, 4, 5]
```

**Solution:**

```javascript
function deduplicate(arr) {
  return Array.from(new Set(arr));
}
```

---

### Exercise 7.7 - Map Implementation with Custom Hash (Hard)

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

---

### Exercise 7.8 - Character Frequency Using Map (Medium)

**Problem Statement:**

Write a function `charFrequency(str)` that returns a Map with characters sorted by frequency.

**Expected Input/Output:**

```javascript
charFrequency('aabbbcc');
// Map { 'b' => 3, 'a' => 2, 'c' => 2 }
```

**Solution:**

```javascript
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

---

## Chapter 8: DOM

---

### Exercise 8.1 - Build a Todo List (Medium)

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
    let todos = [];
    
    function addTodo() {
      const input = document.getElementById('todoInput');
      const text = input.value.trim();
      if (text) {
        todos.push({ id: Date.now(), text, completed: false });
        input.value = '';
        render();
      }
    }
    
    function deleteTodo(id) {
      todos = todos.filter(todo => todo.id !== id);
      render();
    }
    
    function toggleTodo(id) {
      todos = todos.map(todo =>
        todo.id === id ? { ...todo, completed: !todo.completed } : todo
      );
      render();
    }
    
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

---

### Exercise 8.2 - Dynamic Form Validation (Hard)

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
      
      let strength = 0;
      if (password.length >= 8) strength++;
      if (/[A-Z]/.test(password)) strength++;
      if (/[0-9]/.test(password)) strength++;
      if (/[^A-Za-z0-9]/.test(password)) strength++;
      
      const messages = ['Very Weak', 'Weak', 'Fair', 'Strong', 'Very Strong'];
      
      if (!password) {
        error.textContent = 'Password is required';
        error.className = 'error';
      } else {
        error.textContent = `Strength: ${messages[strength]}`;
        error.className = strength >= 3 ? 'valid' : 'error';
      }
    }
    
    document.getElementById('regForm').addEventListener('submit', function(e) {
      e.preventDefault();
      alert('Form submitted successfully!');
    });
  </script>
</body>
</html>
```

---

### Exercise 8.3 - Drag and Drop Interface (Hard)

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
    
    draggables.forEach(draggable => {
      draggable.addEventListener('dragstart', () => {
        draggable.classList.add('dragging');
      });
      
      draggable.addEventListener('dragend', () => {
        draggable.classList.remove('dragging');
      });
    });
    
    container.addEventListener('dragover', e => {
      const afterElement = getDragAfterElement(container, e.clientY);
      const dragging = document.querySelector('.dragging');
      
      if (afterElement == null) {
        container.appendChild(dragging);
      } else {
        container.insertBefore(dragging, afterElement);
      }
    });
    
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

---

### Exercise 8.4 - Modal Dialog (Medium)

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
    
    document.getElementById('myModal').addEventListener('click', function(e) {
      if (e.target === this) {
        closeModal();
      }
    });
  </script>
</body>
</html>
```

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

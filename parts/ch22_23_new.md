# Chapter 22: Performance Optimization

Performance is not an afterthought — it is a feature. Users expect applications to load fast and respond instantly. A one-second delay can reduce conversions by 7%. This chapter covers every angle of performance optimization in JavaScript, from measurement to memory management.

> **Why this matters:** Every millisecond of delay costs user engagement. Google found that 53% of mobile users abandon sites that take longer than 3 seconds to load. Performance optimization is not optional — it is a core engineering discipline that directly impacts business outcomes.

## 22.1 Measuring Performance

You cannot optimize what you cannot measure. Before reaching for optimization techniques, you must understand how to profile your application and identify real bottlenecks.

> **Key principle:** Always measure first, then optimize. Without measurement, you are guessing. With measurement, you are making informed engineering decisions.

### 22.1.1 performance.now()

The `performance.now()` API provides high-resolution timestamps measured in milliseconds. Unlike `Date.now()`, it offers sub-millisecond precision, which is essential for benchmarking small code segments.

> **Why not `Date.now()`?** `Date.now()` returns time in whole milliseconds and is subject to system clock adjustments. `performance.now()` returns a high-resolution time relative to the page load, with microsecond precision, making it ideal for benchmarking.

```javascript
// Basic usage of performance.now()
// The API works by capturing timestamps before and after a code block,
// then computing the difference to measure execution time.
const start = performance.now();

// Simulate some work
// Math.sqrt is computationally expensive, making it a good candidate for benchmarking
let sum = 0;
for (let i = 0; i < 1_000_000; i++) {
  sum += Math.sqrt(i);
}

const end = performance.now();
// Subtracting the two timestamps gives us the elapsed time in milliseconds
console.log(`Execution time: ${end - start} milliseconds`);

// GOTCHA: performance.now() is monotonic — it never goes backward.
// Date.now() can jump if the system clock is adjusted (e.g., NTP sync).
// This makes performance.now() the correct choice for benchmarking.
```

```javascript
// Comparing two algorithms with performance.now()
function bubbleSort(arr) {
  const a = [...arr];
  for (let i = 0; i < a.length; i++) {
    for (let j = 0; j < a.length - i - 1; j++) {
      if (a[j] > a[j + 1]) {
        [a[j], a[j + 1]] = [a[j + 1], a[j]];
      }
    }
  }
  return a;
}

function quickSort(arr) {
  if (arr.length <= 1) return arr;
  const pivot = arr[Math.floor(arr.length / 2)];
  const left = arr.filter(x => x < pivot);
  const middle = arr.filter(x => x === pivot);
  const right = arr.filter(x => x > pivot);
  return [...quickSort(left), ...middle, ...quickSort(right)];
}

const data = Array.from({ length: 5000 }, () => Math.random() * 10000);
const t1Start = performance.now();
bubbleSort(data);
console.log(`Bubble Sort: ${performance.now() - t1Start}ms`);

const t2Start = performance.now();
quickSort(data);
console.log(`Quick Sort: ${performance.now() - t2Start}ms`);
```

```javascript
// Reusable benchmark utility with statistical analysis
function benchmark(name, fn, iterations = 1000) {
  for (let i = 0; i < 50; i++) fn();
  const times = [];
  for (let i = 0; i < iterations; i++) {
    const start = performance.now();
    fn();
    times.push(performance.now() - start);
  }
  times.sort((a, b) => a - b);
  const n = times.length;
  const avg = times.reduce((a, b) => a + b) / n;
  const median = times[Math.floor(n / 2)];
  const p95 = times[Math.floor(n * 0.95)];
  const p99 = times[Math.floor(n * 0.99)];
  const min = times[0];
  const max = times[n - 1];
  const variance = times.reduce((sum, t) => sum + (t - avg) ** 2, 0) / n;
  const stddev = Math.sqrt(variance);

  console.log(`${name} (${n} runs):`);
  console.log(`  Avg:    ${avg.toFixed(4)}ms`);
  console.log(`  Median: ${median.toFixed(4)}ms`);
  console.log(`  Min:    ${min.toFixed(4)}ms`);
  console.log(`  Max:    ${max.toFixed(4)}ms`);
  console.log(`  StdDev: ${stddev.toFixed(4)}ms`);
  console.log(`  P95:    ${p95.toFixed(4)}ms`);
  console.log(`  P99:    ${p99.toFixed(4)}ms`);
  return { avg, median, min, max, stddev, p95, p99 };
}

benchmark('Array.includes', () => { const arr = [1,2,3,4,5]; arr.includes(3); });
benchmark('Set.has', () => { const set = new Set([1,2,3,4,5]); set.has(3); });
```

### 22.1.2 Console Timing and Profiling

```javascript
// Nested timers for multi-phase measurement
console.time('total');
console.time('fetch');
const response = await fetch('https://jsonplaceholder.typicode.com/posts');
console.timeEnd('fetch');
console.time('parse');
const data = await response.json();
console.timeEnd('parse');
console.time('transform');
const result = data.map(post => ({ id: post.id, title: post.title.toUpperCase() }));
console.timeEnd('transform');
console.timeEnd('total');
```

```javascript
// Console profiling with console.profile()
console.profile('sortBenchmark');
const largeArray = Array.from({ length: 1_000_000 }, () =>
  Math.floor(Math.random() * 1_000_000)
);
largeArray.sort((a, b) => a - b);
console.profileEnd('sortBenchmark');
```

### 22.1.3 PerformanceObserver API

```javascript
// Track Long Tasks
if ('PerformanceObserver' in window) {
  const observer = new PerformanceObserver((list) => {
    for (const entry of list.getEntries()) {
      console.warn(`Long Task: ${entry.duration.toFixed(2)}ms at ${entry.startTime.toFixed(2)}ms`);
    }
  });
  observer.observe({ entryTypes: ['longtask'] });
}
```

```javascript
// Track Largest Contentful Paint (LCP)
if ('PerformanceObserver' in window) {
  const observer = new PerformanceObserver((list) => {
    const entries = list.getEntries();
    const lastEntry = entries[entries.length - 1];
    console.log(`LCP: ${lastEntry.startTime.toFixed(2)}ms`);
  });
  observer.observe({ type: 'largest-contentful-paint', buffered: true });
}
```

```javascript
// Track First Input Delay (FID)
if ('PerformanceObserver' in window) {
  const observer = new PerformanceObserver((list) => {
    for (const entry of list.getEntries()) {
      const delay = entry.processingStart - entry.startTime;
      console.log(`FID: ${delay.toFixed(2)}ms`);
      if (delay < 100) console.log('FID: Good');
      else if (delay < 300) console.log('FID: Needs Improvement');
      else console.log('FID: Poor');
    }
  });
  observer.observe({ type: 'first-input', buffered: true });
}
```

```javascript
// Track Cumulative Layout Shift (CLS)
if ('PerformanceObserver' in window) {
  let clsValue = 0;
  let sessionValue = 0;
  let sessionEntries = [];
  const observer = new PerformanceObserver((list) => {
    for (const entry of list.getEntries()) {
      if (!entry.hadRecentInput) {
        const firstEntry = sessionEntries[0];
        const lastEntry = sessionEntries[sessionEntries.length - 1];
        if (sessionValue > 0 && entry.startTime - lastEntry.startTime < 1000 &&
            entry.startTime - firstEntry.startTime < 5000) {
          sessionValue += entry.value;
          sessionEntries.push(entry);
        } else {
          sessionValue = entry.value;
          sessionEntries = [entry];
        }
        if (sessionValue > clsValue) {
          clsValue = sessionValue;
          console.log(`CLS updated: ${clsValue.toFixed(4)}`);
        }
      }
    }
  });
  observer.observe({ type: 'layout-shift', buffered: true });
}
```

### 22.1.4 Lighthouse and Web Vitals

```javascript
// Running Lighthouse programmatically with Node.js
const lighthouse = require('lighthouse');
async function runAudit(url) {
  const result = await lighthouse(url, { port: 9222, output: 'json', onlyCategories: ['performance'] });
  const score = result.lhr.categories.performance.score * 100;
  console.log(`Performance Score: ${score}`);
  const metrics = result.lhr.audits;
  console.log('FCP:', metrics['first-contentful-paint'].displayValue);
  console.log('Speed Index:', metrics['speed-index'].displayValue);
  console.log('TTI:', metrics['interactive'].displayValue);
  return result;
}
runAudit('https://example.com');
```

```javascript
// Measuring Web Vitals with the web-vitals library
function measureWebVitals() {
  const lcpObserver = new PerformanceObserver((list) => {
    const entries = list.getEntries();
    const lastEntry = entries[entries.length - 1];
    console.log(`LCP: ${lastEntry.startTime.toFixed(2)}ms`);
  });
  lcpObserver.observe({ type: 'largest-contentful-paint', buffered: true });

  const fidObserver = new PerformanceObserver((list) => {
    for (const entry of list.getEntries()) {
      const delay = entry.processingStart - entry.startTime;
      console.log(`FID: ${delay.toFixed(2)}ms`);
    }
  });
  fidObserver.observe({ type: 'first-input', buffered: true });

  let clsValue = 0;
  const clsObserver = new PerformanceObserver((list) => {
    for (const entry of list.getEntries()) {
      if (!entry.hadRecentInput) {
        clsValue += entry.value;
      }
    }
    console.log(`CLS: ${clsValue.toFixed(4)}`);
  });
  clsObserver.observe({ type: 'layout-shift', buffered: true });
}
measureWebVitals();
```

---

## 22.2 DOM Performance

The Document Object Model is one of the most significant bottlenecks in web applications. Every DOM manipulation triggers browser work that can cascade into layout recalculations and repaints.

> **The rendering pipeline explained:** When you change the DOM, the browser must: (1) recalculate styles (CSS), (2) reflow (compute layout/geometry), (3) repaint (fill pixels), and (4) composite (draw layers to screen). Each step is expensive, and reflows are especially costly because they block the main thread. Understanding this pipeline is the key to DOM performance.

### 22.2.1 Minimize DOM Operations

```javascript
// BAD: Multiple reflows from reading layout properties in a loop
function addItemsBad(items) {
  const list = document.getElementById('list');
  for (const item of items) {
    const li = document.createElement('li');
    li.textContent = item.name;
    list.appendChild(li);
    console.log(list.offsetHeight); // Forces reflow every iteration
  }
}

// GOOD: Single DOM write batch
function addItemsGood(items) {
  const list = document.getElementById('list');
  const fragment = document.createDocumentFragment();
  for (const item of items) {
    const li = document.createElement('li');
    li.textContent = item.name;
    fragment.appendChild(li);
  }
  list.appendChild(fragment);
}
```

```javascript
// Avoiding forced reflows by caching DOM reads
function processElements() {
  const elements = document.querySelectorAll('.item');
  // BAD: Alternating reads and writes causes layout thrashing
  elements.forEach(el => {
    const width = el.offsetWidth;
    el.style.width = `${width * 2}px`;
  });
  // GOOD: Read all values first, then write
  const widths = [];
  elements.forEach(el => widths.push(el.offsetWidth));
  elements.forEach((el, i) => { el.style.width = `${widths[i] * 2}px`; });
}
```

### 22.2.2 DocumentFragment

```javascript
// Building a table with DocumentFragment
function buildTable(rows, cols) {
  const table = document.createElement('table');
  const fragment = document.createDocumentFragment();
  const headerRow = document.createElement('tr');
  for (let c = 0; c < cols; c++) {
    const th = document.createElement('th');
    th.textContent = `Header ${c + 1}`;
    headerRow.appendChild(th);
  }
  fragment.appendChild(headerRow);
  for (let r = 0; r < rows; r++) {
    const tr = document.createElement('tr');
    for (let c = 0; c < cols; c++) {
      const td = document.createElement('td');
      td.textContent = `Row ${r + 1}, Col ${c + 1}`;
      tr.appendChild(td);
    }
    fragment.appendChild(tr);
  }
  table.appendChild(fragment);
  return table;
}
document.body.appendChild(buildTable(100, 10));
```

```javascript
// Using innerHTML with DocumentFragment for complex HTML
function createFromHTML(htmlString) {
  const fragment = document.createDocumentFragment();
  const temp = document.createElement('div');
  temp.innerHTML = htmlString;
  while (temp.firstChild) fragment.appendChild(temp.firstChild);
  return fragment;
}
const template = `<div class="card"><h2>Card Title</h2><p>Description</p><button>Click</button></div>`;
document.getElementById('container').appendChild(createFromHTML(template));
```

### 22.2.3 Batch Reads and Writes

```javascript
// Layout thrashing pattern
function layoutThrashing() {
  const boxes = document.querySelectorAll('.box');
  boxes.forEach(box => {
    const height = box.offsetHeight;  // READ forces layout
    box.style.height = `${height + 10}px`; // WRITE invalidates layout
    const width = box.offsetWidth;    // READ again forces another layout
    box.style.width = `${width + 10}px`;
  });
}

// Batched read-write pattern
function batchedOperations() {
  const boxes = document.querySelectorAll('.box');
  const measurements = Array.from(boxes).map(box => ({
    height: box.offsetHeight,
    width: box.offsetWidth,
  }));
  boxes.forEach((box, i) => {
    box.style.height = `${measurements[i].height + 10}px`;
    box.style.width = `${measurements[i].width + 10}px`;
  });
}
```

```javascript
// Utility for batching DOM operations
class DOMBatch {
  constructor() { this.reads = []; this.writes = []; this.scheduled = false; }
  read(fn) { this.reads.push(fn); this.schedule(); return this; }
  write(fn) { this.writes.push(fn); this.schedule(); return this; }
  schedule() {
    if (!this.scheduled) { this.scheduled = true; requestAnimationFrame(() => this.flush()); }
  }
  flush() {
    const reads = this.reads.splice(0);
    const writes = this.writes.splice(0);
    reads.forEach(fn => fn());
    writes.forEach(fn => fn());
    this.scheduled = false;
    if (this.reads.length || this.writes.length) this.schedule();
  }
}
const batch = new DOMBatch();
batch
  .read(() => { batch._width = document.getElementById('box').offsetWidth; })
  .write(() => { document.getElementById('box').style.width = `${batch._width * 2}px`; });
```

### 22.2.4 Virtual Scrolling

```javascript
// Simple virtual scroll implementation
class VirtualList {
  constructor(container, items, itemHeight = 40) {
    this.container = container;
    this.items = items;
    this.itemHeight = itemHeight;
    this.visibleCount = Math.ceil(container.clientHeight / itemHeight) + 2;
    this.container.style.overflow = 'auto';
    this.container.style.position = 'relative';
    this.spacer = document.createElement('div');
    this.spacer.style.height = `${items.length * itemHeight}px`;
    this.container.appendChild(this.spacer);
    this.content = document.createElement('div');
    this.content.style.position = 'absolute';
    this.content.style.left = '0';
    this.content.style.right = '0';
    this.container.appendChild(this.content);
    this.container.addEventListener('scroll', () => this.render());
    this.render();
  }
  render() {
    const scrollTop = this.container.scrollTop;
    const startIndex = Math.max(0, Math.floor(scrollTop / this.itemHeight) - 1);
    const endIndex = Math.min(this.items.length, startIndex + this.visibleCount);
    this.content.style.top = `${startIndex * this.itemHeight}px`;
    this.content.innerHTML = '';
    for (let i = startIndex; i < endIndex; i++) {
      const item = document.createElement('div');
      item.style.height = `${this.itemHeight}px`;
      item.style.borderBottom = '1px solid #eee';
      item.style.padding = '0 10px';
      item.style.lineHeight = `${this.itemHeight}px`;
      item.textContent = this.items[i];
      this.content.appendChild(item);
    }
  }
}
const items = Array.from({ length: 100000 }, (_, i) => `Item ${i + 1}`);
new VirtualList(document.getElementById('scroll-container'), items);
```

### 22.2.5 Event Delegation

> **Why event delegation works:** When an event fires on a child element, it bubbles up through the DOM tree. By attaching a single listener to a parent, you can handle events for all children. This reduces memory usage and avoids the overhead of managing thousands of listeners — especially important for dynamic content where elements are added and removed frequently.

```javascript
// BAD: Attaching listener to every item
// Each addEventListener call adds a new listener to memory.
// With 10,000 items, you have 10,000 listeners in memory.
document.querySelectorAll('.list-item').forEach(item => {
  item.addEventListener('click', (e) => {
    console.log('Clicked:', e.currentTarget.textContent);
  });
});

// GOOD: Single delegated listener
// One listener handles ALL clicks on child elements.
// e.target.closest('.list-item') traverses up from the clicked element
// to find the closest ancestor matching the selector.
document.getElementById('list').addEventListener('click', (e) => {
  const item = e.target.closest('.list-item');
  if (item) console.log('Clicked:', item.textContent);
});
```

---

## 22.3 JavaScript Performance

### 22.3.1 Avoid Memory Leaks

> **The garbage collection cycle:** JavaScript uses a generational garbage collector. Short-lived objects go into the "young generation" and are collected frequently. Objects that survive multiple collections are promoted to the "old generation" and collected less often. Memory leaks happen when you accidentally keep references to objects that should be collected.

```javascript
// Common memory leak: Event listeners not removed
// Event listeners hold references to the callback function and its scope chain.
// If the callback is a method that references `this`, the entire object stays in memory.
class ChatWidget {
  constructor() {
    this.messageCount = 0;
    // This arrow function captures `this`, keeping the ChatWidget instance alive
    this.handler = () => { this.messageCount++; };
    window.addEventListener('message', this.handler);
  }
  destroy() {
    // MUST remove the listener to allow garbage collection
    // Without this, the ChatWidget instance can never be collected
    window.removeEventListener('message', this.handler);
  }
}
```

```javascript
// Common memory leak: Global variables
function createData() {
  leakedArray = Array.from({ length: 1000000 }, () => ({ data: 'x'.repeat(100) })); // BAD
  const localArray = Array.from({ length: 1000000 }, () => ({ data: 'x'.repeat(100) })); // GOOD
}
```

```javascript
// Common memory leak: Closures holding references
function createHeavyClosure() {
  const heavyData = new Array(1000000).fill('data');
  return function inner() { return heavyData.length; };
}
function createControlledClosure() {
  let heavyData = new Array(1000000).fill('data');
  const fn = function inner() { return heavyData.length; };
  fn.cleanup = () => { heavyData = null; };
  return fn;
}
```

### 22.3.2 Efficient Loops

```javascript
const arr = new Array(1_000_000).fill(0).map((_, i) => i);
function forLoop() { let sum = 0; for (let i = 0; i < arr.length; i++) sum += arr[i]; return sum; }
function forOfLoop() { let sum = 0; for (const val of arr) sum += val; return sum; }
function forEachLoop() { let sum = 0; arr.forEach(val => { sum += val; }); return sum; }
function whileLoop() { let sum = 0, i = 0; const len = arr.length; while (i < len) sum += arr[i++]; return sum; }
```

```javascript
// Avoiding repeated property lookups
const users = [{ name: 'Alice', age: 25, score: 90 }, { name: 'Bob', age: 30, score: 85 }];
function getHighScoresBad(users) {
  const result = [];
  for (let i = 0; i < users.length; i++) {
    if (users[i].score > 80) result.push(users[i].name);
  }
  return result;
}
function getHighScoresGood(users) {
  const result = [];
  for (let i = 0; i < users.length; i++) {
    const { name, score } = users[i];
    if (score > 80) result.push(name);
  }
  return result;
}
```

### 22.3.3 Lazy Loading

```javascript
// Lazy loading images with IntersectionObserver
function lazyLoadImages() {
  const images = document.querySelectorAll('img[data-src]');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const img = entry.target;
        img.src = img.dataset.src;
        img.removeAttribute('data-src');
        observer.unobserve(img);
      }
    });
  }, { rootMargin: '100px' });
  images.forEach(img => observer.observe(img));
}
```

```javascript
// Lazy loading modules with dynamic import()
async function loadFeatureModule() {
  const module = await import('./heavy-feature.js');
  module.init();
}
document.getElementById('feature-btn').addEventListener('click', async () => {
  const { Feature } = await import('./feature-component.js');
  const feature = new Feature();
  feature.render(document.getElementById('feature-container'));
});
async function safeLazyLoad(path) {
  try {
    const module = await import(path);
    return { success: true, module };
  } catch (error) {
    console.error(`Failed to load: ${path}`, error);
    return { success: false, error };
  }
}
```

### 22.3.4 Code Splitting

```javascript
// React.lazy for component-level code splitting
import React, { Suspense, lazy } from 'react';
const Dashboard = lazy(() => import('./pages/Dashboard'));
const Settings = lazy(() => import('./pages/Settings'));
function App() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <Routes>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/settings" element={<Settings />} />
      </Routes>
    </Suspense>
  );
}
```

```javascript
// Route-based code splitting without React
class Router {
  constructor() { this.routes = new Map(); window.addEventListener('hashchange', () => this.resolve()); }
  on(path, loader) { this.routes.set(path, loader); }
  async resolve() {
    const hash = window.location.hash.slice(1) || '/';
    const loader = this.routes.get(hash);
    if (loader) {
      const container = document.getElementById('app');
      container.innerHTML = '<div>Loading...</div>';
      const module = await loader();
      container.innerHTML = '';
      module.render(container);
    }
  }
}
const router = new Router();
router.on('/dashboard', () => import('./pages/Dashboard.js'));
router.on('/settings', () => import('./pages/Settings.js'));
```

### 22.3.5 Tree Shaking

```javascript
// math.js - Named exports
export function add(a, b) { return a + b; }
export function subtract(a, b) { return a - b; }
export function multiply(a, b) { return a * b; }
export function divide(a, b) { return a / b; }

// main.js - Only imports add and subtract
import { add, subtract } from './math.js';
console.log(add(2, 3));
// Tree shaking will remove multiply and divide from the bundle
```

```javascript
// Side effects configuration in package.json
// { "name": "my-app", "sideEffects": false }
// Or specify side-effect files:
// { "sideEffects": ["./src/polyfills.js", "./src/styles.css"] }

// Import only what you need from large libraries
import _ from 'lodash';       // BAD: Imports entire lodash
_.debounce(fn, 300);
import debounce from 'lodash/debounce'; // GOOD: Import only what you need
debounce(fn, 300);
```

---

## 22.4 Rendering Performance

### 22.4.1 CSS Containment

```css
.card { contain: layout style paint; }
.widget { contain: layout; }
.list-item { contain: size layout; }
```

```javascript
function createContainedElements(count) {
  const container = document.getElementById('container');
  const fragment = document.createDocumentFragment();
  for (let i = 0; i < count; i++) {
    const card = document.createElement('div');
    card.className = 'card';
    card.style.contain = 'layout style paint';
    card.innerHTML = `<h3>Card ${i + 1}</h3><p>Isolated from siblings.</p>`;
    fragment.appendChild(card);
  }
  container.appendChild(fragment);
}
createContainedElements(1000);
```

### 22.4.2 will-change and GPU Acceleration

```css
.animated-element { will-change: transform, opacity; }
.animated { transform: translate3d(0, 0, 0); }
.box { transition: transform 0.3s ease, opacity 0.3s ease; }
```

```javascript
function animateElement(element) {
  element.style.willChange = 'transform';
  let start = null;
  function step(timestamp) {
    if (!start) start = timestamp;
    const progress = timestamp - start;
    element.style.transform = `translateX(${Math.sin(progress / 100) * 100}px)`;
    if (progress < 2000) requestAnimationFrame(step);
    else element.style.willChange = 'auto';
  }
  requestAnimationFrame(step);
}
```

```javascript
// Using transform for smooth animations
class SmoothAnimator {
  constructor(element) {
    this.element = element;
    this.x = 0; this.y = 0;
    this.targetX = 0; this.targetY = 0;
    this.running = false;
  }
  animateTo(x, y) {
    this.targetX = x; this.targetY = y;
    if (!this.running) { this.running = true; this.step(); }
  }
  step() {
    this.x += (this.targetX - this.x) * 0.1;
    this.y += (this.targetY - this.y) * 0.1;
    this.element.style.transform = `translate3d(${this.x}px, ${this.y}px, 0)`;
    if (Math.abs(this.targetX - this.x) > 0.5 || Math.abs(this.targetY - this.y) > 0.5) {
      requestAnimationFrame(() => this.step());
    } else {
      this.x = this.targetX; this.y = this.targetY;
      this.element.style.transform = `translate3d(${this.x}px, ${this.y}px, 0)`;
      this.running = false;
    }
  }
}
const el = document.getElementById('moving-box');
const animator = new SmoothAnimator(el);
document.addEventListener('mousemove', (e) => animator.animateTo(e.clientX - 25, e.clientY - 25));
```

### 22.4.3 Avoiding Forced Reflows

```javascript
// Forced reflow anti-pattern
function forcedReflowBad() {
  document.querySelectorAll('.item').forEach(el => {
    el.classList.add('active');
    const height = el.offsetHeight; // Forces reflow
    el.style.marginTop = `${height}px`;
  });
}
// Fixed: Read before writing
function forcedReflowGood() {
  const elements = document.querySelectorAll('.item');
  const heights = [];
  elements.forEach(el => { el.classList.add('active'); heights.push(el.offsetHeight); });
  elements.forEach((el, i) => { el.style.marginTop = `${heights[i]}px`; });
}
```

```javascript
// Batch style changes using cssText
function batchStyleChanges(selector) {
  const elements = document.querySelectorAll(selector);
  const styles = 'padding: 10px; margin: 5px; border: 1px solid #ccc; border-radius: 4px;';
  elements.forEach(el => { el.style.cssText = styles; });
}
```

### 22.4.4 requestAnimationFrame

```javascript
// Smooth scroll animation
function smoothScrollTo(target, duration = 500) {
  const start = window.scrollY;
  const distance = target - start;
  const startTime = performance.now();
  function step(currentTime) {
    const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const ease = progress < 0.5
      ? 4 * progress * progress * progress
      : 1 - Math.pow(-2 * progress + 2, 3) / 2;
    window.scrollTo(0, start + distance * ease);
    if (progress < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}
```

```javascript
// requestAnimationFrame-based game loop
class GameLoop {
  constructor(update, render) {
    this.update = update; this.render = render;
    this.lastTime = 0; this.running = false;
  }
  start() { this.running = true; this.lastTime = performance.now(); requestAnimationFrame((t) => this.loop(t)); }
  stop() { this.running = false; }
  loop(currentTime) {
    if (!this.running) return;
    const deltaTime = (currentTime - this.lastTime) / 1000;
    this.lastTime = currentTime;
    this.update(deltaTime);
    this.render();
    requestAnimationFrame((t) => this.loop(t));
  }
}
```

---

## 22.5 Network Performance

### 22.5.1 Lazy Loading Images

```javascript
class LazyImageLoader {
  constructor(options = {}) {
    this.rootMargin = options.rootMargin || '200px';
    this.observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          this.loadImage(entry.target);
          this.observer.unobserve(entry.target);
        }
      });
    }, { rootMargin: this.rootMargin });
  }
  observe(img) { if (img.dataset.src) this.observer.observe(img); }
  loadImage(img) {
    const tempImage = new Image();
    tempImage.onload = () => { img.src = img.dataset.src; img.classList.add('loaded'); delete img.dataset.src; };
    tempImage.onerror = () => { img.src = img.dataset.fallback || '/images/placeholder.png'; img.classList.add('error'); };
    tempImage.src = img.dataset.src;
  }
  destroy() { this.observer.disconnect(); }
}
```

### 22.5.2 Preloading and Prefetching

```javascript
function preloadResource(url, type) {
  const link = document.createElement('link');
  link.rel = 'preload'; link.href = url; link.as = type;
  document.head.appendChild(link);
}
preloadResource('/styles/critical.css', 'style');
preloadResource('/fonts/main.woff2', 'font');

function prefetchDNS(domain) {
  const link = document.createElement('link');
  link.rel = 'dns-prefetch'; link.href = domain;
  document.head.appendChild(link);
}
prefetchDNS('https://cdn.example.com');

function prefetchNextPage(url) {
  if ('requestIdleCallback' in window) {
    requestIdleCallback(() => {
      const link = document.createElement('link');
      link.rel = 'prefetch'; link.href = url;
      document.head.appendChild(link);
    });
  } else {
    setTimeout(() => {
      const link = document.createElement('link');
      link.rel = 'prefetch'; link.href = url;
      document.head.appendChild(link);
    }, 2000);
  }
}
```

### 22.5.3 Caching Strategies

```javascript
class CacheManager {
  constructor(maxAge = 5 * 60 * 1000) { this.cache = new Map(); this.maxAge = maxAge; }
  get(key) {
    const entry = this.cache.get(key);
    if (!entry) return null;
    if (Date.now() - entry.timestamp > this.maxAge) { this.cache.delete(key); return null; }
    return entry.value;
  }
  set(key, value) { this.cache.set(key, { value, timestamp: Date.now() }); }
  invalidate(key) { this.cache.delete(key); }
  clear() { this.cache.clear(); }
  size() { return this.cache.size; }
}
const apiCache = new CacheManager(60000);
async function fetchWithCache(url) {
  const cached = apiCache.get(url);
  if (cached) return cached;
  const response = await fetch(url);
  const data = await response.json();
  apiCache.set(url, data);
  return data;
}
```

### 22.5.4 Service Workers

```javascript
// service-worker.js
const CACHE_NAME = 'app-cache-v1';
const STATIC_ASSETS = ['/', '/index.html', '/styles/main.css', '/scripts/app.js'];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(STATIC_ASSETS)));
});
self.addEventListener('activate', (event) => {
  event.waitUntil(caches.keys().then(keys =>
    Promise.all(keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key)))
  ));
});
self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request).then(cached =>
      cached || fetch(event.request).then(response => {
        const clone = response.clone();
        caches.open(CACHE_NAME).then(cache => cache.put(event.request, clone));
        return response;
      })
    )
  );
});
```

```javascript
// Register the service worker
if ('serviceWorker' in navigator) {
  window.addEventListener('load', async () => {
    try {
      const registration = await navigator.serviceWorker.register('/service-worker.js');
      console.log('Service Worker registered:', registration.scope);
    } catch (error) {
      console.error('Service Worker registration failed:', error);
    }
  });
}
```

---

## 22.6 Memory Management

### 22.6.1 How Garbage Collection Works

> **Mark-and-sweep in detail:** The garbage collector has two phases. In the **mark phase**, it traverses the object graph starting from roots, marking every reachable object. In the **sweep phase**, it frees all unmarked objects. This is why circular references (e.g., A references B, B references A) are not a problem — if neither is reachable from a root, both are collected.

```javascript
function example() {
  const localObj = { data: [1, 2, 3] }; // Eligible for GC when function exits
  // This creates a global reference, keeping the object alive
  globalReference = localObj;            // NOT eligible for GC
  globalReference = null;                // Now eligible for GC — no more references
}
function circular() {
  const a = {};
  const b = {};
  a.ref = b;
  b.ref = a;
  // Both become eligible for GC when they go out of scope
}
```

```javascript
function demonstrateGC() {
  let heavyObject = new Array(1000000).fill('data');
  const weakMap = new WeakMap();
  weakMap.set(heavyObject, 'metadata');
  console.log('Object exists:', weakMap.has(heavyObject));
  heavyObject = null;
  if (global.gc) { global.gc(); console.log('After GC:', weakMap.has(heavyObject)); }
}
```

### 22.6.2 Memory Leak Detection

```javascript
function monitorMemory(interval = 5000) {
  if (!performance.memory) { console.log('memory API not available'); return; }
  const readings = [];
  const timer = setInterval(() => {
    const usage = { used: performance.memory.usedJSHeapSize, total: performance.memory.totalJSHeapSize, timestamp: Date.now() };
    readings.push(usage);
    console.log(`Memory: ${(usage.used / 1048576).toFixed(2)}MB / ${(usage.total / 1048576).toFixed(2)}MB`);
    if (readings.length > 2) {
      const growth = readings[readings.length - 1].used - readings[readings.length - 2].used;
      if (growth > 1024 * 1024) console.warn(`Potential memory leak! Growth: ${(growth / 1048576).toFixed(2)}MB`);
    }
  }, interval);
  return () => clearInterval(timer);
}
```

```javascript
function detectDOMLeaks() {
  const before = document.querySelectorAll('*').length;
  console.log(`DOM elements before: ${before}`);
  for (let i = 0; i < 100; i++) {
    const div = document.createElement('div');
    div.className = 'temp-element';
    document.body.appendChild(div);
  }
  document.querySelectorAll('.temp-element').forEach(el => el.remove());
  const after = document.querySelectorAll('*').length;
  console.log(`DOM elements after: ${after}`);
  if (after > before) console.warn('DOM leak detected!');
}
```

### 22.6.3 Common Memory Leak Patterns

```javascript
// Leak pattern 1: Forgotten event listeners
class DataProcessor {
  constructor() {
    this.data = [];
    this.handler = this.processData.bind(this);
    document.addEventListener('data-received', this.handler);
  }
  processData(e) { this.data.push(e.detail); }
  dispose() { document.removeEventListener('data-received', this.handler); this.data = []; }
}

// Leak pattern 2: Orphaned intervals/timeouts
class PollingService {
  constructor() { this.intervalId = null; this.results = []; }
  start() {
    this.intervalId = setInterval(async () => {
      const data = await fetch('/api/status');
      const json = await data.json();
      this.results.push(json);
    }, 5000);
  }
  stop() { if (this.intervalId) { clearInterval(this.intervalId); this.intervalId = null; } this.results = []; }
}
```

```javascript
// Leak pattern 3: Detached DOM elements
function createDetachedElements() {
  const elements = [];
  for (let i = 0; i < 100; i++) {
    const div = document.createElement('div');
    div.textContent = `Element ${i}`;
    elements.push(div);
  }
  return elements; // Returns references to detached elements
}
function createAndCleanup() {
  const elements = [];
  for (let i = 0; i < 100; i++) {
    const div = document.createElement('div');
    div.textContent = `Element ${i}`;
    elements.push(div);
  }
  elements.length = 0; // Clean up
}
```

### 22.6.4 WeakRef and FinalizationRegistry

```javascript
class ImageCache {
  constructor(maxSize = 100) { this.cache = new Map(); this.maxSize = maxSize; }
  set(key, value) {
    if (this.cache.size >= this.maxSize) {
      this.cache.delete(this.cache.keys().next().value);
    }
    this.cache.set(key, new WeakRef(value));
  }
  get(key) {
    const ref = this.cache.get(key);
    if (!ref) return undefined;
    const value = ref.deref();
    if (value === undefined) { this.cache.delete(key); return undefined; }
    return value;
  }
  has(key) { return this.get(key) !== undefined; }
}
```

```javascript
const registry = new FinalizationRegistry((heldValue) => {
  console.log(`Object "${heldValue}" has been garbage collected`);
});
function createTemporaryObject(id) {
  const obj = { id, data: new Array(100000).fill('x') };
  registry.register(obj, id);
  return obj;
}
let temp = createTemporaryObject('obj-1');
temp = null; // When GC runs, the callback fires with 'obj-1'

class SmartCache {
  constructor() {
    this.cache = new Map();
    this.registry = new FinalizationRegistry((key) => { this.cache.delete(key); });
  }
  set(key, value) {
    const ref = new WeakRef(value);
    this.cache.set(key, ref);
    this.registry.register(value, key);
  }
  get(key) {
    const ref = this.cache.get(key);
    if (!ref) return undefined;
    const value = ref.deref();
    if (!value) { this.cache.delete(key); return undefined; }
    return value;
  }
}
```

---

## 22.7 Performance Profiling

### 22.7.1 Function-Level Profiling

```javascript
function profileFunction(name, fn) {
  let callCount = 0, totalTime = 0, maxTime = 0;
  const profiled = function (...args) {
    const start = performance.now();
    const result = fn.apply(this, args);
    const elapsed = performance.now() - start;
    callCount++; totalTime += elapsed; maxTime = Math.max(maxTime, elapsed);
    return result;
  };
  profiled.getStats = () => ({ name, callCount, totalTime: totalTime.toFixed(4),
    avgTime: (totalTime / callCount).toFixed(4), maxTime: maxTime.toFixed(4) });
  profiled.resetStats = () => { callCount = 0; totalTime = 0; maxTime = 0; };
  return profiled;
}
const profiledSort = profileFunction('sortArray', (arr) => [...arr].sort((a, b) => a - b));
const data = Array.from({ length: 10000 }, () => Math.random() * 10000);
profiledSort(data); profiledSort(data); profiledSort(data);
console.log(profiledSort.getStats());
```

### 22.7.2 Class-Level Profiling

```javascript
function profileClass(Class) {
  const methodNames = Object.getOwnPropertyNames(Class.prototype)
    .filter(name => name !== 'constructor' && typeof Class.prototype[name] === 'function');
  for (const name of methodNames) {
    const original = Class.prototype[name];
    let callCount = 0, totalTime = 0;
    Class.prototype[name] = function (...args) {
      const start = performance.now();
      const result = original.apply(this, args);
      const elapsed = performance.now() - start;
      callCount++; totalTime += elapsed;
      if (elapsed > 16) console.warn(`Slow method: ${name} took ${elapsed.toFixed(2)}ms`);
      return result;
    };
    Class.prototype[`${name}Stats`] = () => ({ name, callCount,
      totalTime: totalTime.toFixed(4), avg: (totalTime / callCount).toFixed(4) });
  }
  return Class;
}
```

### 22.7.3 Memory Profiling

```javascript
class MemoryProfiler {
  constructor() { this.snapshots = []; }
  snapshot(label) {
    if (performance.memory) {
      this.snapshots.push({ label, used: performance.memory.usedJSHeapSize,
        total: performance.memory.totalJSHeapSize, timestamp: Date.now() });
    }
  }
  report() {
    console.group('Memory Profile Report');
    console.table(this.snapshots.map(s => ({ label: s.label,
      usedMB: (s.used / 1048576).toFixed(2), totalMB: (s.total / 1048576).toFixed(2) })));
    if (this.snapshots.length >= 2) {
      const growth = this.snapshots[this.snapshots.length - 1].used - this.snapshots[0].used;
      console.log(`Total memory growth: ${(growth / 1048576).toFixed(2)}MB`);
    }
    console.groupEnd();
  }
  reset() { this.snapshots = []; }
}
const profiler = new MemoryProfiler();
profiler.snapshot('before-loading');
const bigArray = Array.from({ length: 100000 }, () => new Array(100).fill('x'));
profiler.snapshot('after-loading');
bigArray.length = 0;
profiler.snapshot('after-cleanup');
profiler.report();
```

---

## 22.8 Before/After Optimization Comparisons

### 22.8.1 String Concatenation

```javascript
function buildStringBad(items) {
  let result = '';
  for (let i = 0; i < items.length; i++) result += items[i].name + ', ';
  return result;
}
function buildStringGood(items) { return items.map(item => item.name).join(', '); }
```

### 22.8.2 Array Searching

```javascript
function findCommonBad(arr1, arr2) {
  const common = [];
  for (const item of arr1) { if (arr2.indexOf(item) !== -1) common.push(item); }
  return common;
}
function findCommonGood(arr1, arr2) {
  const set = new Set(arr2);
  return arr1.filter(item => set.has(item));
}
```

### 22.8.3 Object Property Access

```javascript
function processItemsBad(items) {
  return items.map(item => ({
    fullName: item.user.profile.firstName + ' ' + item.user.profile.lastName,
    email: item.user.contact.email,
    city: item.user.address.city,
  }));
}
function processItemsGood(items) {
  return items.map(item => {
    const { profile, contact, address } = item.user;
    return { fullName: profile.firstName + ' ' + profile.lastName, email: contact.email, city: address.city };
  });
}
```

### 22.8.4 DOM Manipulation

```javascript
function addListItemsBad(container, items) {
  items.forEach(item => { const li = document.createElement('li'); li.textContent = item; container.appendChild(li); });
}
function addListItemsGood(container, items) {
  const fragment = document.createDocumentFragment();
  items.forEach(item => { const li = document.createElement('li'); li.textContent = item; fragment.appendChild(li); });
  container.appendChild(fragment);
}
```

### 22.8.5 Event Listener Management

```javascript
function setupListenersBad() {
  document.querySelectorAll('.btn').forEach(btn => {
    btn.addEventListener('click', (e) => e.target.classList.toggle('active'));
  });
}
function setupListenersGood() {
  document.getElementById('button-container').addEventListener('click', (e) => {
    const btn = e.target.closest('.btn');
    if (btn) btn.classList.toggle('active');
  });
}
```

---

## 22.9 Performance Budget

A performance budget defines maximum acceptable values for key performance metrics. It acts as a guardrail that prevents performance degradation as features are added.

### 22.9.1 Defining a Performance Budget

```javascript
const performanceBudget = {
  timings: {
    firstContentfulPaint: 1500,
    largestContentfulPaint: 2500,
    firstInputDelay: 100,
    cumulativeLayoutShift: 0.1,
    timeToInteractive: 3500,
    totalBlockingTime: 200,
    speedIndex: 3000,
  },
  resources: { totalSize: 500, javascript: 200, css: 100, images: 150, fonts: 50, other: 50 },
  counts: { domElements: 1500, totalRequests: 50, javascriptFiles: 10, cssFiles: 5, imageRequests: 30, fontRequests: 4 },
};
export default performanceBudget;
```

### 22.9.2 Runtime Performance Budget Checker

```javascript
import budget from './performance-budget.js';
class PerformanceBudgetMonitor {
  constructor(budget) { this.budget = budget; this.violations = []; }
  checkTimings() {
    const entries = performance.getEntriesByType('navigation');
    if (entries.length === 0) return;
    const nav = entries[0];
    const checks = [
      { name: 'domContentLoaded', value: nav.domContentLoadedEventEnd, limit: this.budget.timings.timeToInteractive },
      { name: 'loadComplete', value: nav.loadEventEnd, limit: this.budget.timings.timeToInteractive * 1.5 },
    ];
    for (const check of checks) {
      if (check.value > check.limit) {
        this.violations.push({ type: 'timing', name: check.name, actual: check.value,
          limit: check.limit, overBy: check.value - check.limit });
      }
    }
  }
  checkResourceSizes() {
    const entries = performance.getEntriesByType('resource');
    const sizes = { totalSize: 0, javascript: 0, css: 0, images: 0, fonts: 0, other: 0 };
    for (const entry of entries) {
      const sizeKB = (entry.transferSize || 0) / 1024;
      sizes.totalSize += sizeKB;
      if (entry.initiatorType === 'script') sizes.javascript += sizeKB;
      else if (entry.initiatorType === 'css' || entry.initiatorType === 'link') sizes.css += sizeKB;
      else if (entry.initiatorType === 'img') sizes.images += sizeKB;
      else if (entry.name.match(/\.(woff2?|ttf|otf)/)) sizes.fonts += sizeKB;
      else sizes.other += sizeKB;
    }
    for (const [key, limit] of Object.entries(this.budget.resources)) {
      if (sizes[key] > limit) {
        this.violations.push({ type: 'resource', name: key, actual: Math.round(sizes[key]),
          limit, overBy: Math.round(sizes[key] - limit) });
      }
    }
  }
  checkDomSize() {
    const domCount = document.querySelectorAll('*').length;
    if (domCount > this.budget.counts.domElements) {
      this.violations.push({ type: 'count', name: 'domElements', actual: domCount,
        limit: this.budget.counts.domElements, overBy: domCount - this.budget.counts.domElements });
    }
  }
  runAllChecks() {
    this.violations = [];
    this.checkTimings(); this.checkResourceSizes(); this.checkDomSize();
    return this.report();
  }
  report() {
    if (this.violations.length === 0) {
      console.log('Performance budget: All checks passed!');
      return { passed: true, violations: [] };
    }
    console.group('Performance Budget Violations');
    for (const v of this.violations) {
      console.warn(`${v.type} "${v.name}": ${v.actual} exceeds limit of ${v.limit} (over by ${v.overBy})`);
    }
    console.groupEnd();
    return { passed: false, violations: this.violations };
  }
}
const monitor = new PerformanceBudgetMonitor(performanceBudget);
window.addEventListener('load', () => {
  setTimeout(() => { const result = monitor.runAllChecks(); if (!result.passed) {
    console.error(`${result.violations.length} budget violations detected`);
  }}, 3000);
});
```

### 22.9.3 Bundle Size Budget

```javascript
// webpack.config.js with performance budget
module.exports = {
  performance: {
    hints: 'error',
    maxAssetSize: 250 * 1024,
    maxEntrypointSize: 250 * 1024,
    assetFilter: (filename) => /\.(js|css)$/.test(filename),
  },
};
```

```javascript
// vite.config.js with performance budget plugin
import { defineConfig } from 'vite';
export default defineConfig({
  build: {
    rollupOptions: { output: { manualChunks: { vendor: ['react', 'react-dom'], utils: ['lodash', 'date-fns'] } } },
    chunkSizeWarningLimit: 500,
  },
  plugins: [{
    name: 'performance-budget',
    generateBundle(options, bundle) {
      const warnings = [];
      for (const [fileName, chunk] of Object.entries(bundle)) {
        if (chunk.type === 'chunk') {
          const sizeKB = (chunk.code.length / 1024).toFixed(2);
          if (sizeKB > 200) warnings.push(`${fileName}: ${sizeKB}KB (exceeds 200KB budget)`);
        }
      }
      if (warnings.length > 0) { console.warn('Performance budget warnings:'); warnings.forEach(w => console.warn(`  - ${w}`)); }
    },
  }],
});
```



---

# Chapter 23: Testing & Debugging Strategies

Testing is not about proving your code works — it is about building confidence that it works and keeping it working as your codebase evolves. This chapter covers comprehensive testing and debugging strategies for JavaScript applications.

> **The cost of bugs:** A bug found in production costs 10-100x more to fix than one caught during development. Tests are your first line of defense. They catch regressions before users do.

## 23.1 Testing Fundamentals

### 23.1.1 Why Test

Tests serve multiple purposes beyond finding bugs. They act as living documentation, enable safe refactoring, improve design through testability constraints, and provide a safety net for continuous integration.

> **The four pillars of testing:** (1) **Regression prevention** — catch bugs before they reach users. (2) **Living documentation** — tests show how code is intended to be used. (3) **Design feedback** — untestable code often indicates poor design. (4) **Refactoring safety** — change code confidently knowing tests will catch mistakes.

```javascript
// math.js
export function clamp(value, min, max) {
  if (typeof value !== 'number') throw new TypeError('Value must be a number');
  if (typeof min !== 'number') throw new TypeError('Min must be a number');
  if (typeof max !== 'number') throw new TypeError('Max must be a number');
  if (min > max) throw new RangeError('Min must be less than or equal to max');
  return Math.min(Math.max(value, min), max);
}

// math.test.js
import { describe, it, expect } from 'vitest';
import { clamp } from './math.js';

describe('clamp', () => {
  it('clamps value below minimum', () => { expect(clamp(-5, 0, 100)).toBe(0); });
  it('clamps value above maximum', () => { expect(clamp(150, 0, 100)).toBe(100); });
  it('returns value within range', () => { expect(clamp(50, 0, 100)).toBe(50); });
  it('throws TypeError for non-number value', () => { expect(() => clamp('five', 0, 100)).toThrow(TypeError); });
  it('throws RangeError when min > max', () => { expect(() => clamp(50, 100, 0)).toThrow(RangeError); });
});
```

### 23.1.2 Types of Tests (Unit, Integration, E2E)

```javascript
// UNIT TEST: Tests a single function or module in isolation
describe('formatCurrency', () => {
  it('formats USD correctly', () => { expect(formatCurrency(1234.56, 'USD')).toBe('$1,234.56'); });
  it('formats EUR correctly', () => { expect(formatCurrency(1234.56, 'EUR')).toBe('\u20ac1,234.56'); });
  it('handles zero', () => { expect(formatCurrency(0, 'USD')).toBe('$0.00'); });
});

// INTEGRATION TEST: Tests multiple modules working together
describe('User Registration Flow', () => {
  it('creates user and sends welcome email', async () => {
    const db = await createTestDatabase();
    const emailService = new MockEmailService();
    const service = new RegistrationService(db, emailService);
    const user = await service.register({ email: 'test@example.com', password: 'securePassword123' });
    expect(user.id).toBeDefined();
    expect(user.email).toBe('test@example.com');
    expect(emailService.welcomeEmailSent).toBe(true);
    await db.cleanup();
  });
});

// E2E TEST: Tests the entire application flow (Playwright example)
// test('user can sign up and see dashboard', async ({ page }) => {
//   await page.goto('/signup');
//   await page.fill('#email', 'test@example.com');
//   await page.fill('#password', 'securePassword123');
//   await page.click('#signup-btn');
//   await expect(page).toHaveURL('/dashboard');
//   await expect(page.locator('#welcome')).toContainText('Welcome');
// });
```

### 23.1.3 Test Pyramid

The test pyramid suggests having many unit tests (fast, cheap), fewer integration tests (moderate speed and cost), and very few E2E tests (slow, expensive, brittle).

> **Why the pyramid shape matters:** Unit tests run in milliseconds, integration tests in seconds, E2E tests in minutes. If you have too many E2E tests, your CI pipeline becomes slow and fragile. If you have too few unit tests, you miss edge cases. The pyramid ensures fast feedback while maintaining comprehensive coverage.

```javascript
// Many unit tests (bottom of pyramid)
describe('Validator', () => {
  describe('email validation', () => {
    it('accepts valid emails', () => { /* ... */ });
    it('rejects missing @', () => { /* ... */ });
    it('rejects missing domain', () => { /* ... */ });
    it('rejects missing TLD', () => { /* ... */ });
  });
  describe('password validation', () => {
    it('requires minimum length', () => { /* ... */ });
    it('requires uppercase letter', () => { /* ... */ });
    it('requires digit', () => { /* ... */ });
  });
});

// Fewer integration tests (middle of pyramid)
describe('Authentication Module', () => {
  it('registers, logs in, and manages sessions', async () => { });
});

// Very few E2E tests (top of pyramid)
describe('User Journey', () => {
  it('complete purchase flow', async () => { });
});
```

### 23.1.4 TDD vs BDD

```javascript
// TDD Example: Building a ShoppingCart
describe('ShoppingCart', () => {
  let cart;
  beforeEach(() => { cart = new ShoppingCart(); });
  it('starts empty', () => { expect(cart.items).toHaveLength(0); expect(cart.total).toBe(0); });
  it('adds items', () => {
    cart.addItem({ name: 'Widget', price: 9.99, quantity: 2 });
    expect(cart.items).toHaveLength(1);
    expect(cart.total).toBe(19.98);
  });
  it('removes items', () => {
    cart.addItem({ name: 'Widget', price: 9.99, quantity: 2 });
    cart.removeItem('Widget');
    expect(cart.items).toHaveLength(0);
    expect(cart.total).toBe(0);
  });
});

// BDD: Business-readable descriptions
describe('Shopping Cart', () => {
  describe('when empty', () => {
    it('should have no items', () => { expect(new ShoppingCart().items).toHaveLength(0); });
    it('should have a total of $0.00', () => { expect(new ShoppingCart().total).toBe(0); });
  });
  describe('when adding an item', () => {
    it('should increase the item count', () => {
      const cart = new ShoppingCart();
      cart.addItem({ name: 'Widget', price: 9.99, quantity: 1 });
      expect(cart.items).toHaveLength(1);
    });
  });
});
```

### 23.1.5 TDD Workflow Example

```javascript
// Complete TDD workflow: Building a Stack data structure
// STEP 1: Write the failing test
describe('Stack', () => {
  let stack;
  beforeEach(() => { stack = new Stack(); });
  it('starts empty', () => { expect(stack.size()).toBe(0); expect(stack.isEmpty()).toBe(true); });
  it('pushes elements', () => { stack.push(1); expect(stack.size()).toBe(1); expect(stack.peek()).toBe(1); });
  it('pops elements in LIFO order', () => {
    stack.push(1); stack.push(2); stack.push(3);
    expect(stack.pop()).toBe(3); expect(stack.pop()).toBe(2); expect(stack.pop()).toBe(1);
  });
  it('peeks without removing', () => { stack.push(42); expect(stack.peek()).toBe(42); });
  it('throws on pop when empty', () => { expect(() => stack.pop()).toThrow('Stack is empty'); });
});

// STEP 2: Write minimal implementation to pass
class Stack {
  constructor() { this.items = []; }
  push(element) { this.items.push(element); return this; }
  pop() { if (this.isEmpty()) throw new Error('Stack is empty'); return this.items.pop(); }
  peek() { if (this.isEmpty()) throw new Error('Stack is empty'); return this.items[this.items.length - 1]; }
  clear() { this.items = []; return this; }
  toArray() { return [...this.items]; }
  size() { return this.items.length; }
  isEmpty() { return this.items.length === 0; }
}
```

---

## 23.2 Unit Testing

### 23.2.1 Writing Test Cases

```javascript
// stringUtils.js
export function capitalize(str) {
  if (typeof str !== 'string') return '';
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
}
export function slugify(str) {
  return str.toLowerCase().trim().replace(/\s+/g, '-').replace(/[^\w-]+/g, '').replace(/--+/g, '-');
}
export function truncate(str, maxLength, suffix = '...') {
  if (str.length <= maxLength) return str;
  return str.slice(0, maxLength - suffix.length) + suffix;
}
export function camelCase(str) {
  return str.replace(/[-_\s]+(.)?/g, (_, c) => (c ? c.toUpperCase() : '')).replace(/^[A-Z]/, (c) => c.toLowerCase());
}

// stringUtils.test.js
import { describe, it, expect } from 'vitest';
import { capitalize, slugify, truncate, camelCase } from './stringUtils.js';

describe('capitalize', () => {
  it('capitalizes first letter and lowercases rest', () => { expect(capitalize('hello')).toBe('Hello'); });
  it('handles single character', () => { expect(capitalize('a')).toBe('A'); });
  it('handles empty string', () => { expect(capitalize('')).toBe(''); });
  it('handles non-string input', () => { expect(capitalize(null)).toBe(''); expect(capitalize(123)).toBe(''); });
});
describe('slugify', () => {
  it('converts spaces to hyphens', () => { expect(slugify('Hello World')).toBe('hello-world'); });
  it('removes special characters', () => { expect(slugify('Hello, World!')).toBe('hello-world'); });
  it('trims whitespace', () => { expect(slugify('  Hello World  ')).toBe('hello-world'); });
});
describe('truncate', () => {
  it('returns original string if shorter than maxLength', () => { expect(truncate('Hi', 10)).toBe('Hi'); });
  it('truncates with default suffix', () => { expect(truncate('Hello World', 8)).toBe('Hello...'); });
  it('truncates with custom suffix', () => { expect(truncate('Hello World', 8, '\u2026')).toBe('Hello W\u2026'); });
});
describe('camelCase', () => {
  it('converts space-separated words', () => { expect(camelCase('hello world')).toBe('helloWorld'); });
  it('converts hyphenated words', () => { expect(camelCase('hello-world')).toBe('helloWorld'); });
  it('handles single word', () => { expect(camelCase('hello')).toBe('hello'); });
});
```

### 23.2.2 Assertions

```javascript
describe('Assertion Examples', () => {
  it('equality assertions', () => {
    expect(2 + 2).toBe(4);
    expect({ a: 1 }).toEqual({ a: 1 });
    expect('hello').not.toBe('world');
  });
  it('truthiness assertions', () => {
    expect(true).toBeTruthy();
    expect(null).toBeFalsy();
    expect(undefined).toBeUndefined();
    expect('defined').toBeDefined();
    expect(NaN).toBeNaN();
  });
  it('numeric comparisons', () => {
    expect(10).toBeGreaterThan(5);
    expect(3).toBeLessThan(10);
    expect(0.1 + 0.2).toBeCloseTo(0.3, 5);
  });
  it('string matching', () => {
    expect('hello world').toMatch(/world/);
    expect('error: not found').toMatch(/^error/);
  });
  it('array assertions', () => {
    expect([1, 2, 3]).toContain(2);
    expect([1, 2, 3]).toHaveLength(3);
  });
  it('object assertions', () => {
    const obj = { name: 'Alice', age: 30, role: 'admin' };
    expect(obj).toHaveProperty('name');
    expect(obj).toHaveProperty('role', 'admin');
    expect(obj).toMatchObject({ name: 'Alice', age: 30 });
  });
  it('exception assertions', () => {
    expect(() => JSON.parse('invalid')).toThrow();
    expect(() => JSON.parse('invalid')).toThrow(SyntaxError);
    expect(() => JSON.parse('invalid')).toThrow('Unexpected token');
  });
});
```

### 23.2.3 Test Organization

```javascript
import { describe, it, expect, beforeEach } from 'vitest';
import { UserService } from './UserService.js';

describe('UserService', () => {
  let service;
  let mockDatabase;
  beforeEach(() => {
    mockDatabase = {
      users: [],
      async find(id) { return this.users.find(u => u.id === id); },
      async create(data) { const user = { id: this.users.length + 1, ...data }; this.users.push(user); return user; },
      async delete(id) { this.users = this.users.filter(u => u.id !== id); },
    };
    service = new UserService(mockDatabase);
  });
  describe('createUser', () => {
    it('creates a new user with valid data', async () => {
      const user = await service.createUser({ name: 'Alice', email: 'alice@example.com' });
      expect(user).toHaveProperty('id');
      expect(user.name).toBe('Alice');
    });
    it('rejects duplicate emails', async () => {
      await service.createUser({ name: 'Alice', email: 'alice@example.com' });
      await expect(service.createUser({ name: 'Bob', email: 'alice@example.com' })).rejects.toThrow('Email already exists');
    });
  });
  describe('getUser', () => {
    it('returns user by id', async () => {
      const created = await service.createUser({ name: 'Alice', email: 'alice@example.com' });
      const found = await service.getUser(created.id);
      expect(found.name).toBe('Alice');
    });
    it('returns null for non-existent user', async () => {
      const found = await service.getUser(999);
      expect(found).toBeNull();
    });
  });
});
```

### 23.2.4 Mocking and Stubbing

> **When to mock:** Mock external dependencies (APIs, databases, email services) to isolate the code under test. Do NOT mock the function you are testing — that defeats the purpose. Mock at the boundary of your system, not inside it.

> **Common mistake:** Over-mocking. When you mock everything, your tests pass but don't actually verify real behavior. Aim for minimal mocking — only mock what you cannot control (network, time, random values, external services).

```javascript
import { describe, it, expect, vi, beforeEach } from 'vitest';

describe('PaymentService', () => {
  let paymentService;
  let mockStripe;    // Replaces the real Stripe API with controlled test behavior
  let mockEmailService; // Replaces the real email service to avoid sending real emails
  beforeEach(() => {
    // vi.fn() creates a spy that tracks calls and arguments
    // mockResolvedValue() makes the mock return a resolved Promise
    mockStripe = { charges: { create: vi.fn().mockResolvedValue({ id: 'charge_123', status: 'succeeded' }) } };
    mockEmailService = { send: vi.fn().mockResolvedValue({ sent: true }) };
    paymentService = new PaymentService(mockStripe, mockEmailService);
  });
  it('processes payment and sends receipt', async () => {
    const result = await paymentService.charge({ amount: 2500, currency: 'usd', customerEmail: 'customer@example.com' });
    expect(result.success).toBe(true);
    expect(mockStripe.charges.create).toHaveBeenCalledWith({ amount: 2500, currency: 'usd' });
    expect(mockEmailService.send).toHaveBeenCalledWith({
      to: 'customer@example.com', subject: 'Payment Receipt',
      body: expect.stringContaining('$25.00'),
    });
  });
  it('handles payment failure', async () => {
    mockStripe.charges.create.mockRejectedValue(new Error('Card declined'));
    const result = await paymentService.charge({ amount: 2500, currency: 'usd', customerEmail: 'customer@example.com' });
    expect(result.success).toBe(false);
    expect(result.error).toBe('Card declined');
    expect(mockEmailService.send).not.toHaveBeenCalled();
  });
  it('can spy on method calls', async () => {
    const spy = vi.spyOn(paymentService, 'validateAmount');
    await paymentService.charge({ amount: 2500, currency: 'usd', customerEmail: 'customer@example.com' });
    expect(spy).toHaveBeenCalledWith(2500);
    spy.mockRestore();
  });
});
```

```javascript
// Mocking modules
const mockFetch = vi.fn();
global.fetch = mockFetch;

describe('API Functions', () => {
  beforeEach(() => { mockFetch.mockReset(); });
  it('fetchUser calls correct endpoint', async () => {
    mockFetch.mockResolvedValue({ json: () => Promise.resolve({ id: 1, name: 'Alice' }) });
    const user = await api.fetchUser(1);
    expect(mockFetch).toHaveBeenCalledWith('/api/users/1');
    expect(user.name).toBe('Alice');
  });
  it('updateUser sends PUT request', async () => {
    mockFetch.mockResolvedValue({ json: () => Promise.resolve({ id: 1, name: 'Updated' }) });
    await api.updateUser(1, { name: 'Updated' });
    expect(mockFetch).toHaveBeenCalledWith('/api/users/1', {
      method: 'PUT', body: JSON.stringify({ name: 'Updated' }),
    });
  });
});
```

```javascript
// Advanced mocking patterns
describe('Advanced Mocking', () => {
  it('mock with different return values', () => {
    const mockFn = vi.fn();
    mockFn.mockReturnValueOnce('first').mockReturnValueOnce('second').mockReturnValueOnce('third');
    expect(mockFn()).toBe('first');
    expect(mockFn()).toBe('second');
    expect(mockFn()).toBe('third');
    expect(mockFn()).toBeUndefined();
  });
  it('mock with dynamic implementation', () => {
    let callCount = 0;
    const mockFn = vi.fn(() => { callCount++; return `call ${callCount}`; });
    expect(mockFn()).toBe('call 1');
    expect(mockFn()).toBe('call 2');
  });
  it('spy on object method', () => {
    const obj = { greet: (name) => `Hello, ${name}` };
    const spy = vi.spyOn(obj, 'greet');
    expect(obj.greet('Alice')).toBe('Hello, Alice');
    expect(spy).toHaveBeenCalledWith('Alice');
    spy.mockRestore();
  });
  it('mock timer-dependent code', () => {
    vi.useFakeTimers();
    const callback = vi.fn();
    setTimeout(callback, 1000);
    expect(callback).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1000);
    expect(callback).toHaveBeenCalledOnce();
    vi.useRealTimers();
  });
  it('mock date', () => {
    vi.setSystemTime(new Date('2024-06-15T12:00:00Z'));
    expect(new Date().toISOString()).toBe('2024-06-15T12:00:00.000Z');
    vi.useRealTimers();
  });
});
```

### 23.2.5 Code Coverage

```javascript
// Vitest configuration for code coverage
export default {
  test: {
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html', 'lcov'],
      include: ['src/**/*.js'],
      exclude: ['src/**/*.test.js', 'src/**/*.spec.js'],
      thresholds: { statements: 80, branches: 75, functions: 80, lines: 80 },
    },
  },
};
```

```javascript
// Jest configuration for code coverage
module.exports = {
  testEnvironment: 'jsdom',
  collectCoverage: true,
  coverageDirectory: 'coverage',
  coverageReporters: ['text', 'lcov', 'html'],
  collectCoverageFrom: ['src/**/*.{js,jsx,ts,tsx}', '!src/**/*.d.ts', '!src/**/*.test.{js,jsx,ts,tsx}'],
  coverageThreshold: { global: { branches: 75, functions: 80, lines: 80, statements: 80 } },
};
```

```javascript
// Testing all branches of a function
export function getDiscount(user) {
  let discount = 0;
  if (user.isPremium) discount += 0.2;
  else if (user.isSubscriber) discount += 0.1;
  if (user.orders > 100) discount += 0.15;
  else if (user.orders > 50) discount += 0.1;
  else if (user.orders > 10) discount += 0.05;
  return Math.min(discount, 0.5);
}
describe('getDiscount', () => {
  it('returns 0 for non-premium user with few orders', () => { expect(getDiscount({ isPremium: false, isSubscriber: false, orders: 5 })).toBe(0); });
  it('adds 10% for subscriber', () => { expect(getDiscount({ isPremium: false, isSubscriber: true, orders: 5 })).toBe(0.1); });
  it('adds 20% for premium', () => { expect(getDiscount({ isPremium: true, isSubscriber: false, orders: 5 })).toBe(0.2); });
  it('adds 15% for 100+ orders', () => { expect(getDiscount({ isPremium: false, isSubscriber: false, orders: 101 })).toBe(0.15); });
  it('caps discount at 50%', () => { expect(getDiscount({ isPremium: true, isSubscriber: false, orders: 200 })).toBe(0.5); });
});
```

---

## 23.3 Testing Frameworks

### 23.3.1 Jest Overview

```javascript
// jest.config.js
module.exports = {
  testEnvironment: 'jsdom',
  collectCoverage: true,
  coverageDirectory: 'coverage',
  coverageThreshold: { global: { branches: 75, functions: 80, lines: 80, statements: 80 } },
  setupFilesAfterSetup: ['./jest.setup.js'],
  moduleNameMapper: { '^@/(.*)$': '<rootDir>/src/$1' },
};
```

```javascript
// jest.setup.js
import '@testing-library/jest-dom';
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: jest.fn().mockImplementation(query => ({
    matches: false, media: query, onchange: null,
    addListener: jest.fn(), removeListener: jest.fn(),
    addEventListener: jest.fn(), removeEventListener: jest.fn(), dispatchEvent: jest.fn(),
  })),
});
class MockIntersectionObserver {
  constructor(callback) { this.callback = callback; }
  observe() { return null; }
  unobserve() { return null; }
  disconnect() { return null; }
}
window.IntersectionObserver = MockIntersectionObserver;
```

```javascript
// Advanced Jest configuration with multiple projects
module.exports = {
  projects: [
    { displayName: 'unit', testMatch: ['<rootDir>/src/**/*.unit.test.js'], testEnvironment: 'node' },
    { displayName: 'integration', testMatch: ['<rootDir>/src/**/*.integration.test.js'],
      testEnvironment: 'node', globalSetup: './tests/integrationSetup.js' },
    { displayName: 'components', testMatch: ['<rootDir>/src/**/*.component.test.jsx'],
      testEnvironment: 'jsdom', setupFilesAfterSetup: ['./tests/componentSetup.js'] },
  ],
};
```

### 23.3.2 Vitest Overview

```javascript
// vitest.config.js
import { defineConfig } from 'vitest/config';
export default defineConfig({
  test: {
    globals: true,
    environment: 'jsdom',
    include: ['src/**/*.{test,spec}.{js,ts,jsx,tsx}'],
    coverage: { provider: 'v8', reporter: ['text', 'json', 'html'] },
    setupFiles: ['./src/test-setup.js'],
  },
});
```

### 23.3.3 Custom Matchers

```javascript
expect.extend({
  toBeWithinRange(received, floor, ceiling) {
    const pass = received >= floor && received <= ceiling;
    return { pass, message: () => `expected ${received} ${pass ? 'not ' : ''}to be within range ${floor} - ${ceiling}` };
  },
  toHaveBeenCalledWithMatch(received, ...expected) {
    const calls = received.mock.calls;
    const pass = calls.some(call => expected.every((arg, i) => {
      if (arg instanceof RegExp) return arg.test(call[i]);
      return arg === call[i];
    }));
    return { pass, message: () => `expected mock ${pass ? 'not ' : ''}to have been called with matching arguments` };
  },
});
```

### 23.3.4 Setup and Teardown

```javascript
describe('Database Tests', () => {
  let db;
  beforeAll(async () => { db = await createTestDatabase(); });
  afterAll(async () => { await db.dropAll(); await db.close(); });
  beforeEach(async () => { await db.truncate('users'); await db.insert('users', { name: 'Test User', email: 'test@test.com' }); });
  afterEach(async () => { await db.truncate('users'); });
  it('finds user by email', async () => {
    const user = await db.findUserByEmail('test@test.com');
    expect(user).toBeDefined();
    expect(user.name).toBe('Test User');
  });
});
```

---

## 23.4 Debugging Strategies

> **Debugging mindset:** Debugging is a systematic process, not random guessing. The best developers follow a structured approach: reproduce the bug, form a hypothesis, test the hypothesis, and fix the root cause. Avoid the temptation to randomly change code hoping the bug disappears.

### 23.4.1 Binary Search Debugging

> **The power of divide and conquer:** Binary search debugging cuts your search space in half with each step. If you have 1000 lines of code, you can find the bug in about 10 steps (log2(1000) ≈ 10). This is far more efficient than reading every line or randomly adding console.log statements.

```javascript
// Binary search debugging: add logging at each step to find where the output
// first deviates from expected behavior, then narrow down within that section.
function complexOperation(data) {
  console.log('DEBUG: Step 1 - Input received');
  // Step 1: Validate input
  const validated = validateInput(data);

  console.log('DEBUG: Step 2 - Processing');
  // Step 2: Process
  const processed = processItems(validated);

  console.log('DEBUG: Step 3 - Filtering');
  // Step 3: Filter
  const filtered = processed.filter(item => item.isValid);

  console.log('DEBUG: Step 4 - Sorting');
  // Step 4: Sort
  const sorted = filtered.sort((a, b) => a.priority - b.priority);

  console.log('DEBUG: Step 5 - Formatting');
  // Step 5: Format output
  return formatOutput(sorted);
}
```

### 23.4.2 Rubber Duck Debugging

> **Why this works:** When you explain code aloud, you are forced to slow down and articulate each step. This breaks your brain's pattern-matching shortcuts and reveals hidden assumptions. Many bugs are found not by the "listener" but by the speaker during the explanation process.

```javascript
// Example of debugging by explanation
// "Let me trace through this function step by step..."

function findMaxProfit(prices) {
  // "First, I need the minimum price seen so far"
  let minPrice = Infinity;
  // "Then I need the maximum profit, starting at 0"
  let maxProfit = 0;

  // "I iterate through each price"
  for (const price of prices) {
    // "I update the minimum if current price is lower"
    if (price < minPrice) minPrice = price;
    // "I calculate potential profit at this price"
    const potentialProfit = price - minPrice;
    // "I update max profit if potential is higher"
    if (potentialProfit > maxProfit) maxProfit = potentialProfit;
  }

  return maxProfit;
}

// Tracing: prices = [7, 1, 5, 3, 6, 4]
// i=0: price=7, minPrice=Infinity -> minPrice=7, profit=0, maxProfit=0
// i=1: price=1, minPrice=7 -> minPrice=1, profit=0, maxProfit=0
// i=2: price=5, minPrice=1, profit=4, maxProfit=4
// i=3: price=3, minPrice=1, profit=2, maxProfit=4
// i=4: price=6, minPrice=1, profit=5, maxProfit=5
// i=5: price=4, minPrice=1, profit=3, maxProfit=5
// Result: 5
```

### 23.4.3 Console Debugging Methods

```javascript
const users = [
  { name: 'Alice', age: 30, role: 'admin' },
  { name: 'Bob', age: 25, role: 'user' },
];
console.table(users);

console.group('Authentication Flow');
console.log('Step 1: Validating credentials');
console.log('Step 2: Checking permissions');
console.groupEnd();

function a() { b(); }
function b() { c(); }
function c() { console.trace('Call stack from c()'); }
a();

console.time('loop');
for (let i = 0; i < 1000000; i++) Math.sqrt(i);
console.timeEnd('loop');
```

### 23.4.4 Network Debugging

```javascript
const originalFetch = window.fetch;
window.fetch = async function (...args) {
  const [url, options] = args;
  console.group(`Fetch: ${options?.method || 'GET'} ${url}`);
  const start = performance.now();
  try {
    const response = await originalFetch.apply(this, args);
    console.log(`Response: ${response.status} in ${(performance.now() - start).toFixed(2)}ms`);
    console.groupEnd();
    return response;
  } catch (error) {
    console.error('Fetch failed:', error);
    console.groupEnd();
    throw error;
  }
};
```

---

## 23.5 Common Testing Patterns

### 23.5.1 Testing Pure Functions

```javascript
export function factorial(n) {
  if (n < 0) throw new RangeError('n must be non-negative');
  if (n <= 1) return 1;
  return n * factorial(n - 1);
}
export function fibonacci(n) {
  if (n < 0) throw new RangeError('n must be non-negative');
  if (n <= 1) return n;
  let a = 0, b = 1;
  for (let i = 2; i <= n; i++) { [a, b] = [b, a + b]; }
  return b;
}
export function flatten(arr) {
  return arr.reduce((acc, val) => Array.isArray(val) ? acc.concat(flatten(val)) : acc.concat(val), []);
}
export function groupBy(arr, keyFn) {
  return arr.reduce((groups, item) => { const key = keyFn(item); (groups[key] = groups[key] || []).push(item); return groups; }, {});
}

describe('factorial', () => {
  it('returns 1 for 0', () => expect(factorial(0)).toBe(1));
  it('returns 120 for 5', () => expect(factorial(5)).toBe(120));
  it('throws for negative numbers', () => expect(() => factorial(-1)).toThrow(RangeError));
});
describe('flatten', () => {
  it('flattens nested arrays', () => { expect(flatten([1, [2, 3], [4, [5]]])).toEqual([1, 2, 3, 4, 5]); });
  it('returns empty array for empty input', () => { expect(flatten([])).toEqual([]); });
});
```

### 23.5.2 Testing Async Code

```javascript
export async function fetchUserData(userId) {
  const response = await fetch(`/api/users/${userId}`);
  if (!response.ok) throw new Error(`HTTP error: ${response.status}`);
  return response.json();
}
export async function processDataBatch(items, concurrency = 3) {
  const results = [];
  const chunks = [];
  for (let i = 0; i < items.length; i += concurrency) chunks.push(items.slice(i, i + concurrency));
  for (const chunk of chunks) {
    const chunkResults = await Promise.all(chunk.map(item => processItem(item)));
    results.push(...chunkResults);
  }
  return results;
}

describe('fetchUserData', () => {
  beforeEach(() => { vi.restoreAllMocks(); });
  it('returns user data on success', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue({ ok: true, json: () => Promise.resolve({ id: 1, name: 'Alice' }) });
    const user = await fetchUserData(1);
    expect(user).toEqual({ id: 1, name: 'Alice' });
  });
  it('throws on HTTP error', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue({ ok: false, status: 404 });
    await expect(fetchUserData(999)).rejects.toThrow('HTTP error: 404');
  });
});
```

```javascript
describe('Promise utilities', () => {
  it('Promise.all resolves when all resolve', async () => {
    const result = await Promise.all([Promise.resolve(1), Promise.resolve(2), Promise.resolve(3)]);
    expect(result).toEqual([1, 2, 3]);
  });
  it('Promise.all rejects when any rejects', async () => {
    await expect(Promise.all([Promise.resolve(1), Promise.reject(new Error('fail'))])).rejects.toThrow('fail');
  });
  it('Promise.race returns first settled', async () => {
    const result = await Promise.race([
      new Promise(resolve => setTimeout(() => resolve('slow'), 100)),
      new Promise(resolve => setTimeout(() => resolve('fast'), 10)),
    ]);
    expect(result).toBe('fast');
  });
});
```

```javascript
async function* fetchPages(baseUrl, totalPages) {
  for (let page = 1; page <= totalPages; page++) {
    const response = await fetch(`${baseUrl}?page=${page}`);
    const data = await response.json();
    yield { page, data };
  }
}
describe('fetchPages', () => {
  it('yields each page sequentially', async () => {
    const mockFetch = vi.fn()
      .mockResolvedValueOnce({ json: () => Promise.resolve({ items: ['a'] }) })
      .mockResolvedValueOnce({ json: () => Promise.resolve({ items: ['b'] }) });
    global.fetch = mockFetch;
    const pages = [];
    for await (const result of fetchPages('/api/items', 2)) pages.push(result);
    expect(pages).toHaveLength(2);
    expect(pages[0].page).toBe(1);
  });
});
```

### 23.5.3 Testing DOM Manipulation

```javascript
export function createModal(title, content) {
  const overlay = document.createElement('div');
  overlay.className = 'modal-overlay';
  overlay.innerHTML = `<div class="modal"><div class="modal-header"><h2>${title}</h2><button class="modal-close">&times;</button></div><div class="modal-content">${content}</div></div>`;
  overlay.querySelector('.modal-close').addEventListener('click', () => overlay.remove());
  document.body.appendChild(overlay);
  return overlay;
}

export function createTodoList(container) {
  container.innerHTML = `<form class="todo-form"><input type="text" class="todo-input" placeholder="Add a task..." /><button type="submit" class="todo-add">Add</button></form><ul class="todo-list"></ul>`;
  const form = container.querySelector('.todo-form');
  const input = container.querySelector('.todo-input');
  const list = container.querySelector('.todo-list');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = input.value.trim();
    if (!text) return;
    const li = document.createElement('li');
    li.className = 'todo-item';
    li.innerHTML = `<span class="todo-text">${text}</span><button class="todo-delete">&times;</button>`;
    li.querySelector('.todo-delete').addEventListener('click', () => li.remove());
    list.appendChild(li);
    input.value = '';
  });
  return { form, input, list };
}

describe('createModal', () => {
  afterEach(() => { document.body.innerHTML = ''; });
  it('creates modal with correct structure', () => {
    const modal = createModal('Test Title', '<p>Test content</p>');
    expect(modal.className).toBe('modal-overlay');
    expect(modal.querySelector('h2').textContent).toBe('Test Title');
  });
  it('removes modal on close button click', () => {
    const modal = createModal('Title', 'Content');
    modal.querySelector('.modal-close').click();
    expect(document.querySelector('.modal-overlay')).toBeNull();
  });
});

describe('createTodoList', () => {
  let container;
  beforeEach(() => { container = document.createElement('div'); document.body.appendChild(container); });
  afterEach(() => { document.body.innerHTML = ''; });
  it('adds todo item on form submit', () => {
    const { input, form } = createTodoList(container);
    input.value = 'Buy groceries';
    form.dispatchEvent(new Event('submit'));
    expect(container.querySelectorAll('.todo-item')).toHaveLength(1);
  });
  it('clears input after adding todo', () => {
    const { input, form } = createTodoList(container);
    input.value = 'New task';
    form.dispatchEvent(new Event('submit'));
    expect(input.value).toBe('');
  });
  it('does not add empty todos', () => {
    const { input, form } = createTodoList(container);
    input.value = '';
    form.dispatchEvent(new Event('submit'));
    expect(container.querySelectorAll('.todo-item')).toHaveLength(0);
  });
});
```

### 23.5.4 Snapshot Testing

```javascript
describe('API response formatting', () => {
  it('formats user data correctly', () => {
    const formatted = { displayName: 'Alice Smith', contact: 'alice@example.com', accessLevel: 'admin' };
    expect(formatted).toMatchSnapshot();
  });
});
```

### 23.5.5 Parameterized Tests

```javascript
describe('add', () => {
  const cases = [[1, 2, 3], [0, 0, 0], [-1, 1, 0], [100, -50, 50]];
  it.each(cases)('%i + %i = %i', (a, b, expected) => { expect(a + b).toBeCloseTo(expected); });
});

describe('Password validation', () => {
  const validPasswords = ['SecurePass1!', 'MyP@ssw0rd'];
  const invalidPasswords = [['short', 'too short'], ['nouppercase1!', 'missing uppercase'], ['NoDigits!', 'missing digit']];
  it.each(validPasswords)('accepts valid password: %s', (password) => { expect(validatePassword(password).isValid).toBe(true); });
  it.each(invalidPasswords)('rejects "%s"', (password) => { expect(validatePassword(password).isValid).toBe(false); });
});

describe('Math operations', () => {
  const operations = [
    { fn: (a, b) => a + b, name: 'add', cases: [[2, 3, 5], [0, 0, 0]] },
    { fn: (a, b) => a * b, name: 'multiply', cases: [[2, 3, 6], [0, 5, 0]] },
  ];
  operations.forEach(({ fn, name, cases }) => {
    describe(name, () => {
      cases.forEach(([a, b, expected]) => {
        it(`${a} ${name} ${b} = ${expected}`, () => { expect(fn(a, b)).toBeCloseTo(expected); });
      });
    });
  });
});
```

---

## 23.6 Integration Testing Patterns

> **Integration vs. unit testing:** Unit tests verify individual functions in isolation. Integration tests verify that multiple components work together correctly. Integration tests catch bugs that unit tests miss — like incorrect API contracts, mismatched data formats, and incorrect wiring between components.

### 23.6.1 Testing Service Interactions

```javascript
export class AuthService {
  constructor(database, tokenService, emailService) {
    this.db = database;
    this.tokenService = tokenService;
    this.email = emailService;
  }
  async register(email, password) {
    const existing = await this.db.findUserByEmail(email);
    if (existing) throw new Error('Email already registered');
    const hashedPassword = await this.hashPassword(password);
    const user = await this.db.createUser({ email, password: hashedPassword });
    const token = this.tokenService.generate(user.id);
    await this.email.sendWelcome(email, user.name);
    return { user, token };
  }
  async login(email, password) {
    const user = await this.db.findUserByEmail(email);
    if (!user) throw new Error('Invalid credentials');
    const valid = await this.verifyPassword(password, user.password);
    if (!valid) throw new Error('Invalid credentials');
    return { user, token: this.tokenService.generate(user.id) };
  }
  async hashPassword(password) { return `hashed_${password}`; }
  async verifyPassword(password, hash) { return hash === `hashed_${password}`; }
}

describe('AuthService Integration', () => {
  let authService, db, tokenService, emailService;
  beforeEach(() => {
    db = new InMemoryDatabase();
    tokenService = new MockTokenService();
    emailService = new MockEmailService();
    authService = new AuthService(db, tokenService, emailService);
  });
  describe('registration flow', () => {
    it('creates user and returns token', async () => {
      const result = await authService.register('alice@example.com', 'password123');
      expect(result.user).toBeDefined();
      expect(result.user.email).toBe('alice@example.com');
      expect(result.token).toMatch(/^token_/);
    });
    it('sends welcome email', async () => {
      await authService.register('alice@example.com', 'password123');
      expect(emailService.sent).toHaveLength(1);
      expect(emailService.sent[0].subject).toBe('Welcome!');
    });
    it('rejects duplicate email', async () => {
      await authService.register('alice@example.com', 'password123');
      await expect(authService.register('alice@example.com', 'password456')).rejects.toThrow('Email already registered');
    });
  });
  describe('login flow', () => {
    it('returns token for valid credentials', async () => {
      await authService.register('alice@example.com', 'password123');
      const result = await authService.login('alice@example.com', 'password123');
      expect(result.token).toBeDefined();
    });
    it('rejects invalid credentials', async () => {
      await expect(authService.login('unknown@example.com', 'password123')).rejects.toThrow('Invalid credentials');
    });
  });
});
```

### 23.6.2 Testing API Endpoints

```javascript
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { createApp } from './app.js';
import request from 'supertest';

describe('API Endpoints', () => {
  let app;
  beforeEach(async () => { app = await createApp({ database: ':memory:' }); await app.db.migrate(); });
  afterEach(async () => { await app.close(); });

  describe('GET /api/users', () => {
    it('returns list of users', async () => {
      const response = await request(app).get('/api/users');
      expect(response.status).toBe(200);
      expect(response.body).toBeInstanceOf(Array);
    });
    it('supports pagination', async () => {
      const response = await request(app).get('/api/users?page=1&limit=2');
      expect(response.status).toBe(200);
      expect(response.body.length).toBeLessThanOrEqual(2);
    });
  });
  describe('POST /api/users', () => {
    it('creates a new user', async () => {
      const response = await request(app).post('/api/users').send({ name: 'New User', email: 'new@example.com' });
      expect(response.status).toBe(201);
      expect(response.body.name).toBe('New User');
    });
    it('validates required fields', async () => {
      const response = await request(app).post('/api/users').send({});
      expect(response.status).toBe(400);
    });
  });
  describe('PUT /api/users/:id', () => {
    it('updates an existing user', async () => {
      const created = await request(app).post('/api/users').send({ name: 'Original', email: 'orig@example.com' });
      const response = await request(app).put(`/api/users/${created.body.id}`).send({ name: 'Updated' });
      expect(response.status).toBe(200);
      expect(response.body.name).toBe('Updated');
    });
    it('returns 404 for non-existent user', async () => {
      const response = await request(app).put('/api/users/99999').send({ name: 'Updated' });
      expect(response.status).toBe(404);
    });
  });
  describe('DELETE /api/users/:id', () => {
    it('deletes an existing user', async () => {
      const created = await request(app).post('/api/users').send({ name: 'To Delete', email: 'del@example.com' });
      const response = await request(app).delete(`/api/users/${created.body.id}`);
      expect(response.status).toBe(204);
    });
  });
});
```

---

## 23.7 E2E Testing Overview

End-to-end (E2E) tests verify the entire application flow from the user's perspective. They simulate real user interactions in a browser environment.

> **When to use E2E tests:** Use E2E tests for critical user journeys — login, checkout, registration, and other flows that directly impact revenue. Do NOT use E2E tests for edge cases or business logic — those belong in unit and integration tests. E2E tests are slow and brittle, so use them sparingly.

### 23.7.1 Playwright Setup and Configuration

```javascript
// playwright.config.js
const { defineConfig } = require('@playwright/test');
module.exports = defineConfig({
  testDir: './e2e',
  timeout: 30000,
  retries: 2,
  workers: process.env.CI ? 1 : undefined,
  reporter: [['html'], ['list']],
  use: {
    baseURL: 'http://localhost:3000',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },
  projects: [
    { name: 'chromium', use: { browserName: 'chromium' } },
    { name: 'firefox', use: { browserName: 'firefox' } },
    { name: 'webkit', use: { browserName: 'webkit' } },
  ],
  webServer: {
    command: 'npm run start',
    port: 3000,
    reuseExistingServer: !process.env.CI,
  },
});
```

### 23.7.2 Writing E2E Tests with Playwright

```javascript
// e2e/user-flow.spec.js
const { test, expect } = require('@playwright/test');

test.describe('User Registration Flow', () => {
  test('user can register with valid data', async ({ page }) => {
    await page.goto('/register');
    await page.fill('#name', 'Test User');
    await page.fill('#email', 'test@example.com');
    await page.fill('#password', 'SecurePass123!');
    await page.fill('#confirm-password', 'SecurePass123!');
    await page.click('#register-btn');
    await expect(page).toHaveURL('/dashboard');
    await expect(page.locator('#welcome')).toContainText('Welcome, Test User');
  });

  test('shows validation errors for invalid data', async ({ page }) => {
    await page.goto('/register');
    await page.click('#register-btn');
    await expect(page.locator('.error-message')).toBeVisible();
    await expect(page.locator('.error-message')).toContainText('Name is required');
  });
});

test.describe('Navigation', () => {
  test('can navigate between pages', async ({ page }) => {
    await page.goto('/');
    await page.click('a[href="/about"]');
    await expect(page).toHaveURL('/about');
    await expect(page.locator('h1')).toContainText('About Us');
    await page.click('a[href="/"]');
    await expect(page).toHaveURL('/');
  });
});

test.describe('Shopping Cart', () => {
  test('can add and remove items', async ({ page }) => {
    await page.goto('/products');
    await page.click('.product-card:first-child .add-to-cart');
    await expect(page.locator('.cart-count')).toContainText('1');
    await page.goto('/cart');
    await expect(page.locator('.cart-item')).toHaveCount(1);
    await page.click('.cart-item:first-child .remove-btn');
    await expect(page.locator('.cart-item')).toHaveCount(0);
  });
});
```

### 23.7.3 Cypress E2E Overview

```javascript
// cypress/e2e/user-flow.cy.js
describe('User Registration', () => {
  it('registers a new user successfully', () => {
    cy.visit('/register');
    cy.get('#name').type('Test User');
    cy.get('#email').type('test@example.com');
    cy.get('#password').type('SecurePass123!');
    cy.get('#confirm-password').type('SecurePass123!');
    cy.get('#register-btn').click();
    cy.url().should('include', '/dashboard');
    cy.get('#welcome').should('contain', 'Welcome, Test User');
  });

  it('shows error for duplicate email', () => {
    cy.visit('/register');
    cy.get('#name').type('Test User');
    cy.get('#email').type('existing@example.com');
    cy.get('#password').type('SecurePass123!');
    cy.get('#confirm-password').type('SecurePass123!');
    cy.get('#register-btn').click();
    cy.get('.error-message').should('contain', 'Email already registered');
  });
});
```

### 23.7.4 E2E Testing Best Practices

```javascript
// Page Object Model pattern for maintainable E2E tests
// pages/RegistrationPage.js
class RegistrationPage {
  constructor(page) {
    this.page = page;
    this.nameInput = page.locator('#name');
    this.emailInput = page.locator('#email');
    this.passwordInput = page.locator('#password');
    this.confirmPasswordInput = page.locator('#confirm-password');
    this.registerButton = page.locator('#register-btn');
    this.errorMessage = page.locator('.error-message');
  }

  async goto() {
    await this.page.goto('/register');
  }

  async register(name, email, password) {
    await this.nameInput.fill(name);
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
    await this.confirmPasswordInput.fill(password);
    await this.registerButton.click();
  }

  async expectError(message) {
    await expect(this.errorMessage).toBeVisible();
    await expect(this.errorMessage).toContainText(message);
  }
}

// e2e/user-flow.spec.js (using Page Object Model)
const { test, expect } = require('@playwright/test');
const { RegistrationPage } = require('./pages/RegistrationPage');

test.describe('User Registration', () => {
  test('registers successfully with valid data', async ({ page }) => {
    const registrationPage = new RegistrationPage(page);
    await registrationPage.goto();
    await registrationPage.register('Test User', 'test@example.com', 'SecurePass123!');
    await expect(page).toHaveURL('/dashboard');
  });

  test('shows error for invalid data', async ({ page }) => {
    const registrationPage = new RegistrationPage(page);
    await registrationPage.goto();
    await registrationPage.register('', 'test@example.com', 'pass');
    await registrationPage.expectError('Name is required');
  });
});
```

---

## Summary

**Chapter 22 â€” Performance Optimization** covered:
- Measuring performance with `performance.now()`, console timers, PerformanceObserver, Lighthouse, and Web Vitals
- DOM performance through batching, DocumentFragment, virtual scrolling, and event delegation
- JavaScript performance including lazy loading, code splitting, tree shaking, and memory leak prevention
- Rendering performance with CSS containment, `will-change`, GPU acceleration, and `requestAnimationFrame`
- Network performance through lazy loading, preloading, caching strategies, and service workers
- Memory management including garbage collection, leak detection, and WeakRef/FinalizationRegistry
- Performance profiling with function-level, class-level, and memory profiling tools
- Before/after optimization comparisons showing concrete improvements
- Performance budgets for preventing regression

**Chapter 23 â€” Testing & Debugging Strategies** covered:
- Testing fundamentals including the test pyramid, TDD, and BDD
- Unit testing with assertions, organization, mocking, and code coverage
- Testing frameworks including Jest and Vitest configuration and usage
- Jest configuration with multiple projects, setup files, and coverage thresholds
- Advanced mocking patterns including timers, dates, and module mocking
- Debugging strategies including binary search, rubber duck, console methods, and network debugging
- Common testing patterns for pure functions, async code, DOM manipulation, snapshots, and parameterized tests
- Integration testing with service interactions, database operations, and API endpoints
- E2E testing overview with Playwright and Cypress examples
- Page Object Model pattern for maintainable E2E tests


# Chapter 35: Advanced Performance Optimization

Performance is the difference between a user staying or leaving your application. This chapter covers the tools, techniques, and mental models needed to build fast, responsive JavaScript applications.

**Why performance is a feature:** Users notice speed. A 100ms delay in search results can reduce conversions by 7%. A 1-second delay in page load can increase bounce rates by 32%. Performance is not an afterthought — it directly impacts user experience, business metrics, and accessibility (slower devices and connections need optimized code).

---

## 35.1 Measuring Performance

### 35.1.1 `performance.now()` and High-Resolution Timers

The `performance.now()` method provides sub-millisecond timestamps, making it far more precise than `Date.now()`. The difference matters because many JavaScript operations complete in microseconds — `Date.now()` rounds to milliseconds and can show 0ms for operations that actually take time.

**Why `performance.now()` is better:**
- Precision: `performance.now()` has microsecond resolution (1/1000th of a millisecond)
- Monotonicity: `performance.now()` is guaranteed to never go backward, even if the system clock is adjusted. `Date.now()` can jump if the system time changes
- Origin: `performance.now()` is relative to the page load time, making it ideal for measuring durations within a page session

```javascript
// ❌ Before: Using Date.now() — limited to millisecond precision
const start = Date.now();
// ... work ...
const end = Date.now();
console.log(`Duration: ${end - start}ms`);

// ✅ After: Using performance.now() — sub-millisecond precision
const start = performance.now();
// ... work ...
const end = performance.now();
console.log(`Duration: ${(end - start).toFixed(3)}ms`);
```

```javascript
// ❌ Before: Simple timer with no context
function doWork() {
  const t = Date.now();
  for (let i = 0; i < 1e7; i++) {}
  console.log(Date.now() - t);
}

// ✅ After: Labeled, precise timing
function doWork() {
  const label = 'Loop iteration';
  performance.mark(`${label}-start`);
  for (let i = 0; i < 1e7; i++) {}
  performance.mark(`${label}-end`);
  performance.measure(label, `${label}-start`, `${label}-end`);
  const entry = performance.getEntriesByName(label)[0];
  console.log(`${label}: ${entry.duration.toFixed(2)}ms`);
}
```

### 35.1.2 `performance.mark()` and `performance.measure()`

Marks and measures give you structured timing data that integrates directly with DevTools.

```javascript
// ❌ Before: Scattered console.log timing
function renderList(items) {
  console.time('render');
  const el = document.getElementById('list');
  el.innerHTML = items.map(i => `<li>${i}</li>`).join('');
  console.timeEnd('render');
}

// ✅ After: Structured marks and measures
function renderList(items) {
  performance.mark('renderList-start');

  const el = document.getElementById('list');
  el.innerHTML = items.map(i => `<li>${i}</li>`).join('');

  performance.mark('renderList-end');
  performance.measure(
    'renderList',
    'renderList-start',
    'renderList-end'
  );
}

const measure = performance.getEntriesByType('measure')
  .find(e => e.name === 'renderList');
console.log(`Render took ${measure.duration.toFixed(2)}ms`);
```

```javascript
// Clear old marks to prevent memory buildup
function cleanPerformanceEntries() {
  performance.clearMarks();
  performance.clearMeasures();
}
```

### 35.1.3 Console Timing Methods

`console.time()` and `console.profile()` are quick debugging tools, but lack the precision of the Performance API.

```javascript
// ❌ Before: Unlabeled console timing
console.time();
// ... work ...
console.timeEnd();

// ✅ After: Labeled, meaningful timing
console.time('fetchUsers');
fetch('/api/users')
  .then(res => res.json())
  .then(data => {
    console.timeEnd('fetchUsers');
    console.log(`Loaded ${data.length} users`);
  });
```

```javascript
// Using console.profile for CPU profiling
function expensiveCalculation() {
  let sum = 0;
  for (let i = 0; i < 1e8; i++) {
    sum += Math.sqrt(i);
  }
  return sum;
}

console.profile('expensiveCalculation');
expensiveCalculation();
console.profileEnd('expensiveCalculation');
```

### 35.1.4 Chrome DevTools Performance Tab

The Performance tab records frames, CPU usage, network requests, and more. Use `performance.getEntries()` to preview what DevTools will show you.

```javascript
// Programmatically start a performance trace
async function recordPerformance() {
  if (performance.getEntriesByType('navigation').length === 0) {
    // First navigation entry is automatically recorded
  }

  // Use the User Timing API for custom traces
  performance.mark('app-init');
  await initializeApp();
  performance.mark('app-ready');
  performance.measure('app-initialization', 'app-init', 'app-ready');
}
```

### 35.1.5 Core Web Vitals

Core Web Vitals are user-centric metrics that measure loading, interactivity, and visual stability. Google uses these metrics for search ranking, so they directly affect SEO. More importantly, they measure what users actually experience — not how fast your server responds, but how fast the page feels.

**The three Core Web Vitals:**
- **LCP (Largest Contentful Paint):** How long it takes for the largest visible element to render. Measures perceived loading speed. Target: under 2.5 seconds
- **INP (Interaction to Next Paint):** How long it takes for the page to respond to user input. Measures responsiveness. Target: under 200ms
- **CLS (Cumulative Layout Shift):** How much the page layout jumps around during loading. Measures visual stability. Target: under 0.1

```javascript
// ❌ Before: No visibility into Core Web Vitals
// (You don't know how your site performs for real users)

// ✅ After: Measure LCP, FID, and CLS
function measureLCP() {
  let lcpValue = 0;
  const observer = new PerformanceObserver((list) => {
    const entries = list.getEntries();
    const lastEntry = entries[entries.length - 1];
    lcpValue = lastEntry.startTime;
    console.log(`LCP: ${lcpValue.toFixed(0)}ms`);
  });
  observer.observe({ type: 'largest-contentful-paint', buffered: true });
  return () => lcpValue;
}

function measureCLS() {
  let clsValue = 0;
  const observer = new PerformanceObserver((list) => {
    for (const entry of list.getEntries()) {
      if (!entry.hadRecentInput) {
        clsValue += entry.value;
      }
    }
    console.log(`CLS: ${clsValue.toFixed(4)}`);
  });
  observer.observe({ type: 'layout-shift', buffered: true });
  return () => clsValue;
}

function measureINP() {
  const observer = new PerformanceObserver((list) => {
    const entries = list.getEntries();
    const longest = entries.reduce((max, e) =>
      e.duration > max.duration ? e : max, entries[0]
    );
    console.log(`INP: ${longest.duration.toFixed(0)}ms`);
  });
  observer.observe({ type: 'event', buffered: true });
}
```

```javascript
// ❌ Before: Assuming load time is fast enough
window.addEventListener('load', () => {
  console.log('Page loaded');
});

// ✅ After: Measuring actual user experience
function trackUserExperience() {
  const getLCP = measureLCP();
  const getCLS = measureCLS();
  measureINP();

  // Send metrics to analytics when page unloads
  window.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') {
      const data = {
        lcp: getLCP(),
        cls: getCLS(),
        url: location.href,
      };
      navigator.sendBeacon('/analytics', JSON.stringify(data));
    }
  });
}
```

### 35.1.6 User-Centric Performance Metrics

```javascript
// ❌ Before: Measuring time-to-interactive poorly
const start = Date.now();
document.getElementById('button').addEventListener('click', handler);
console.log(`Time to interactive: ${Date.now() - start}ms`);

// ✅ After: Using First Input Delay to measure real interactivity
function measureFID() {
  const observer = new PerformanceObserver((list) => {
    for (const entry of list.getEntries()) {
      const fid = entry.processingStart - entry.startTime;
      console.log(`FID: ${fid.toFixed(0)}ms`);
    }
  });
  observer.observe({ type: 'first-input', buffered: true });
}
```

---

## 35.2 JavaScript Performance

### 35.2.1 Debouncing and Throttling

Debouncing delays execution until a pause in events. Throttling limits execution to a fixed interval. Both prevent excessive function calls, but they solve different problems:

- **Debounce:** Wait until the user stops doing something (e.g., stop searching while typing, search 300ms after the last keystroke)
- **Throttle:** Do something at most once per interval (e.g., update a progress bar at most once per 16ms during scrolling)

**Why this matters:** Without debouncing/throttling, a search input fires an API request on every keystroke (3 per second while typing fast). A scroll handler fires 60+ times per second. These unnecessary calls waste bandwidth, drain battery, and can overwhelm your server.

```javascript
// ❌ Before: Handler fires on every keystroke
searchInput.addEventListener('input', (e) => {
  fetch(`/api/search?q=${e.target.value}`)
    .then(res => res.json())
    .then(renderResults);
});

// ✅ After: Debounced — fires after 300ms of inactivity
function debounce(fn, delay) {
  let timer;
  return function (...args) {
    clearTimeout(timer);
    timer = setTimeout(() => fn.apply(this, args), delay);
  };
}

searchInput.addEventListener('input', debounce((e) => {
  fetch(`/api/search?q=${e.target.value}`)
    .then(res => res.json())
    .then(renderResults);
}, 300));
```

```javascript
// ❌ Before: Scroll handler fires 60+ times per second
window.addEventListener('scroll', () => {
  const scrollY = window.scrollY;
  updateProgressBar(scrollY);
});

// ✅ After: Throttled — fires at most once every 16ms
function throttle(fn, limit) {
  let inThrottle = false;
  return function (...args) {
    if (!inThrottle) {
      fn.apply(this, args);
      inThrottle = true;
      setTimeout(() => { inThrottle = false; }, limit);
    }
  };
}

window.addEventListener('scroll', throttle(() => {
  updateProgressBar(window.scrollY);
}, 16));
```

```javascript
// ✅ Even better: Use requestAnimationFrame for scroll handlers
function throttleRAF(fn) {
  let ticking = false;
  return function (...args) {
    if (!ticking) {
      requestAnimationFrame(() => {
        fn.apply(this, args);
        ticking = false;
      });
      ticking = true;
    }
  };
}

window.addEventListener('scroll', throttleRAF(() => {
  updateProgressBar(window.scrollY);
}));
```

### 35.2.2 `requestAnimationFrame` for Visual Updates

`requestAnimationFrame` synchronizes work with the browser's repaint cycle, avoiding unnecessary frames. The browser repaints at 60fps (every ~16ms). If your animation runs faster than the display refreshes, you waste CPU doing work the user cannot see. If it runs slower, the animation stutters.

**Why `requestAnimationFrame` beats `setTimeout`:**
- Synchronized: The browser calls your function just before each repaint, so changes are always visible immediately
- Efficient: When the tab is in the background, `requestAnimationFrame` pauses automatically, saving battery and CPU
- Frame-accurate: You get exactly one callback per frame, no more, no less

```javascript
// ❌ Before: Animating with setTimeout — causes jank
function animate() {
  element.style.left = `${parseInt(element.style.left) + 1}px`;
  setTimeout(animate, 16); // Not synced to display refresh
}

// ✅ After: Using requestAnimationFrame — smooth 60fps
function animate() {
  element.style.left = `${parseInt(element.style.left) + 1}px`;
  requestAnimationFrame(animate);
}
```

```javascript
// ❌ Before: Updating DOM in a tight loop
for (let i = 0; i < 1000; i++) {
  const el = document.createElement('div');
  el.textContent = `Item ${i}`;
  container.appendChild(el);
}

// ✅ After: Chunked rendering to keep UI responsive
function renderInChunks(items, batchSize = 50) {
  let index = 0;

  function batch() {
    const end = Math.min(index + batchSize, items.length);
    const fragment = document.createDocumentFragment();

    for (let i = index; i < end; i++) {
      const el = document.createElement('div');
      el.textContent = items[i];
      fragment.appendChild(el);
    }

    container.appendChild(fragment);
    index = end;

    if (index < items.length) {
      requestAnimationFrame(batch);
    }
  }

  batch();
}

renderInChunks(Array.from({ length: 5000 }, (_, i) => `Item ${i}`));
```

### 35.2.3 Web Workers for Heavy Computation

Web Workers run JavaScript on a background thread, keeping the main thread responsive. JavaScript is single-threaded by default — heavy computation blocks the main thread, freezing the UI until the computation finishes.

**When to use Web Workers:**
- Large data processing (filtering, sorting, transforming large arrays)
- Complex calculations (image processing, cryptography, machine learning inference)
- JSON parsing of large payloads
- Any CPU-intensive work that would block the main thread for more than ~16ms

**Limitation:** Workers cannot access the DOM. You communicate with them via `postMessage` and receive results back via `onmessage`. This is a deliberate design choice — DOM access from a background thread would create race conditions.

```javascript
// ❌ Before: Blocking the main thread
function fibonacci(n) {
  if (n <= 1) return n;
  return fibonacci(n - 1) + fibonacci(n - 2);
}

const btn = document.getElementById('calculate');
btn.addEventListener('click', () => {
  const result = fibonacci(42); // UI freezes
  document.getElementById('result').textContent = result;
});

// ✅ After: Offloading to a Web Worker
// main.js
const worker = new Worker('fib-worker.js');

btn.addEventListener('click', () => {
  btn.disabled = true;
  btn.textContent = 'Calculating...';
  worker.postMessage(42);
});

worker.onmessage = (e) => {
  document.getElementById('result').textContent = e.data;
  btn.disabled = false;
  btn.textContent = 'Calculate';
};

// fib-worker.js
self.onmessage = (e) => {
  function fibonacci(n) {
    if (n <= 1) return n;
    return fibonacci(n - 1) + fibonacci(n - 2);
  }
  self.postMessage(fibonacci(e.data));
};
```

```javascript
// ❌ Before: Parsing large JSON on the main thread
async function processLargeData() {
  const response = await fetch('/api/large-dataset');
  const data = await response.json(); // Blocks UI
  const filtered = data.filter(item => item.active);
  render(filtered);
}

// ✅ After: Parse and filter in a worker
// main.js
const dataWorker = new Worker('data-worker.js');

async function processLargeData() {
  const response = await fetch('/api/large-dataset');
  const raw = await response.text();

  dataWorker.postMessage(raw);
}

dataWorker.onmessage = (e) => {
  render(e.data);
};

// data-worker.js
self.onmessage = (e) => {
  const data = JSON.parse(e.data);
  const filtered = data.filter(item => item.active);
  self.postMessage(filtered);
};
```

### 35.2.4 Lazy Loading Code and Components

```javascript
// ❌ Before: Eagerly importing everything
import { heavyChart } from './charts.js';
import { complexTable } from './tables.js';
import { pdfGenerator } from './pdf.js';

// All modules loaded even if user never uses them

// ✅ After: Lazy loading with dynamic import
async function showChart() {
  const { heavyChart } = await import('./charts.js');
  heavyChart.render();
}

async function showTable() {
  const { complexTable } = await import('./tables.js');
  complexTable.render();
}
```

```javascript
// ❌ Before: Routes load all page components
import Home from './pages/Home';
import About from './pages/About';
import Dashboard from './pages/Dashboard';
import Settings from './pages/Settings';

const routes = [
  { path: '/', component: Home },
  { path: '/about', component: About },
  { path: '/dashboard', component: Dashboard },
  { path: '/settings', component: Settings },
];

// ✅ After: Route-level code splitting
const routes = [
  { path: '/', component: () => import('./pages/Home') },
  { path: '/about', component: () => import('./pages/About') },
  { path: '/dashboard', component: () => import('./pages/Dashboard') },
  { path: '/settings', component: () => import('./pages/Settings') },
];

// Loading component for Suspense fallback
function LoadingSpinner() {
  return <div className="spinner">Loading...</div>;
}

// React example with lazy
const Dashboard = React.lazy(() => import('./pages/Dashboard'));

function App() {
  return (
    <Suspense fallback={<LoadingSpinner />}>
      <Dashboard />
    </Suspense>
  );
}
```

### 35.2.5 Tree Shaking and Code Splitting

```javascript
// ❌ Before: Barrel imports defeat tree shaking
import { debounce, throttle, once, memoize } from './utils.js';
// Bundler may include ALL exports even if unused

// ✅ After: Direct imports — tree shaking works
import { debounce } from './utils.js';
import { throttle } from './utils.js';
```

```javascript
// ❌ Before: Importing entire library
import _ from 'lodash';
const result = _.debounce(fn, 300);

// ✅ After: Import only what you need
import debounce from 'lodash/debounce';
import throttle from 'lodash/throttle';
```

```javascript
// ❌ Before: One massive bundle
// main.js
import { parseData } from './parsers.js';
import { renderChart } from './charts.js';
import { sendEmail } from './email.js';
import { generatePDF } from './pdf.js';

// ✅ After: Split by route/feature
// routes/dashboard.js — only loaded when user visits /dashboard
async function loadDashboard() {
  const { parseData } = await import('./parsers.js');
  const { renderChart } = await import('./charts.js');
  const data = parseData(rawData);
  renderChart(data);
}

// routes/report.js — only loaded when user visits /report
async function loadReport() {
  const { generatePDF } = await import('./pdf.js');
  const { sendEmail } = await import('./email.js');
  const pdf = await generatePDF(data);
  await sendEmail(pdf);
}
```

### 35.2.6 Avoiding Memory Leaks

```javascript
// ❌ Before: Event listener never removed
class Widget {
  constructor() {
    this.button = document.getElementById('btn');
    this.handler = () => console.log('clicked');
    this.button.addEventListener('click', this.handler);
  }
}

// Widget is garbage collected but listener persists

// ✅ After: Clean up in a destroy method
class Widget {
  constructor() {
    this.button = document.getElementById('btn');
    this.handler = () => console.log('clicked');
    this.button.addEventListener('click', this.handler);
  }

  destroy() {
    this.button.removeEventListener('click', this.handler);
  }
}
```

```javascript
// ❌ Before: Growing array in closure
function createLeak() {
  const hugeArray = [];
  return function addToLeak(item) {
    hugeArray.push(item); // Grows forever
    return hugeArray.length;
  };
}

// ✅ After: Use a bounded structure or WeakRef
function createSafe() {
  const cache = new Map();
  return {
    add(key, value) {
      if (cache.size > 1000) {
        const firstKey = cache.keys().next().value;
        cache.delete(firstKey);
      }
      cache.set(key, value);
    },
    get(key) {
      return cache.get(key);
    }
  };
}
```

```javascript
// ❌ Before: setInterval without cleanup
function startPolling() {
  setInterval(() => {
    fetch('/api/status').then(r => r.json()).then(updateUI);
  }, 5000);
}

// ✅ After: Store interval ID and provide cleanup
function startPolling() {
  const id = setInterval(() => {
    fetch('/api/status').then(r => r.json()).then(updateUI);
  }, 5000);

  return () => clearInterval(id);
}

const stopPolling = startPolling();
// Later: stopPolling();
```

### 35.2.7 Efficient Event Handlers

```javascript
// ❌ Before: One listener per list item — expensive at scale
const items = document.querySelectorAll('.list-item');
items.forEach(item => {
  item.addEventListener('click', (e) => {
    e.currentTarget.classList.toggle('active');
  });
});

// ✅ After: Event delegation — one listener on parent
document.querySelector('.list').addEventListener('click', (e) => {
  const item = e.target.closest('.list-item');
  if (item) {
    item.classList.toggle('active');
  }
});
```

```javascript
// ❌ Before: Passive not specified — may block scrolling
document.addEventListener('scroll', handleScroll);

// ✅ After: Mark as passive when not calling preventDefault
document.addEventListener('scroll', handleScroll, { passive: true });
```

---

## 35.3 Rendering Performance

### 35.3.1 Reflow and Repaint

Reflow recalculates layout. Repaint redraws pixels. Both are expensive. Reflow is particularly costly because it can trigger a cascade — changing one element's size may require recalculating the layout of its parent and all siblings.

**The browser rendering pipeline:**
1. **JavaScript:** Execute event handlers, change DOM
2. **Style:** Calculate which CSS rules apply to each element
3. **Layout:** Compute the exact position and size of every element (reflow)
4. **Paint:** Fill in pixels for each element (repaint)
5. **Composite:** Combine layers into the final image on screen

Layout and paint are expensive. The goal of performance optimization is to avoid triggering them unnecessarily.

```javascript
// ❌ Before: Causes layout thrashing
for (let i = 0; i < 100; i++) {
  const el = document.getElementById(`box-${i}`);
  const width = el.offsetWidth;  // Forces reflow
  el.style.width = `${width + 10}px`; // Forces reflow again
}

// ✅ After: Batch DOM reads, then batch writes
const boxes = document.querySelectorAll('.box');
const widths = [];

// Read phase
boxes.forEach(box => {
  widths.push(box.offsetWidth);
});

// Write phase
boxes.forEach((box, i) => {
  box.style.width = `${widths[i] + 10}px`;
});
```

```javascript
// ❌ Before: Reading after writing in same loop
for (let i = 0; i < items.length; i++) {
  container.appendChild(items[i]);         // Write
  const height = container.offsetHeight;   // Read — forces layout
}

// ✅ After: Separate read and write phases
// Write phase
const fragment = document.createDocumentFragment();
items.forEach(item => fragment.appendChild(item));
container.appendChild(fragment);

// Read phase (after DOM has settled)
const height = container.offsetHeight;
console.log(`Container height: ${height}px`);
```

### 35.3.2 Batch DOM Reads and Writes

```javascript
// ❌ Before: Interleaved reads and writes
function updatePositions() {
  elements.forEach(el => {
    const rect = el.getBoundingClientRect(); // Read
    el.style.transform = `translateY(${rect.top + 10}px)`; // Write
  });
}

// ✅ After: Use a class to batch style changes
function updatePositions() {
  // Read all rects first
  const rects = elements.map(el => el.getBoundingClientRect());

  // Apply via class (one reflow)
  elements.forEach((el, i) => {
    el.classList.add('positioned');
    el.style.setProperty('--offset', `${rects[i].top + 10}px`);
  });
}
```

```javascript
// ❌ Before: Setting style properties individually
el.style.marginLeft = '10px';
el.style.marginRight = '10px';
el.style.padding = '5px';
el.style.border = '1px solid black';
el.style.background = 'white';

// ✅ After: Set all at once via cssText or class
el.style.cssText = `
  margin: 0 10px;
  padding: 5px;
  border: 1px solid black;
  background: white;
`;

// Or even better — use a class
el.classList.add('card-style');
```

### 35.3.3 CSS Containment

CSS containment tells the browser that an element's internal layout is isolated, enabling optimizations. Without containment, the browser must check the entire page whenever any element changes. With containment, the browser knows it only needs to re-layout the affected subtree.

**Why containment matters:** In a complex page with many elements, a single change can trigger a full-page reflow. CSS containment limits the scope of layout changes, reducing the number of elements the browser needs to recalculate.

```css
/* ❌ Before: No containment — browser must check everything */
.card {
  /* No containment hints */
}

/* ✅ After: Containment limits reflow scope */
.card {
  contain: layout style paint;
  /* layout: internal layout won't affect outside */
  /* style: counters and custom properties are contained */
  /* paint: content is clipped to border box */
}

.sidebar {
  contain: layout;
  /* Only triggers reflow within this element */
}

.widget {
  contain: content;
  /* Equivalent to layout style paint size */
  /* But excludes inline-level descendants from size */
}
```

```javascript
// ❌ Before: Changing one item triggers full list reflow
function highlightItem(index) {
  items.forEach((item, i) => {
    item.classList.toggle('highlighted', i === index);
  });
  // Browser may reflow entire list
}

// ✅ After: Contained items reflow independently
// Add to each item's CSS: contain: layout style;
function highlightItem(index) {
  items.forEach((item, i) => {
    item.classList.toggle('highlighted', i === index);
  });
  // Browser only reflows affected items
}
```

### 35.3.4 `will-change` Property

```css
/* ❌ Before: Animating properties that trigger reflow */
.box {
  transition: left 0.3s ease, top 0.3s ease;
  /* Browser doesn't know you'll animate, so it doesn't optimize */
}

/* ✅ After: Hint to the browser about upcoming animations */
.box {
  will-change: transform;
  /* Browser promotes to its own compositor layer */
}

/* Use sparingly — too many will-change layers exhaust GPU memory */
.animated-element {
  will-change: transform, opacity;
}

/* Remove will-change after animation completes */
.box.animated {
  will-change: transform;
}
.box.animated.done {
  will-change: auto;
}
```

```javascript
// ❌ Before: No will-change hint
function startAnimation() {
  element.style.transition = 'transform 0.3s';
  element.style.transform = 'translateX(100px)';
}

// ✅ After: Hint before animation, remove after
function startAnimation() {
  element.style.willChange = 'transform';

  element.addEventListener('transitionend', () => {
    element.style.willChange = 'auto';
  }, { once: true });

  element.style.transition = 'transform 0.3s';
  element.style.transform = 'translateX(100px)';
}
```

### 35.3.5 GPU-Accelerated Animations

Some CSS properties are handled by the GPU's compositor thread, independent of the main thread. Animating these properties does not trigger layout or paint — only compositing, which is much faster.

**GPU-composited properties (cheap to animate):**
- `transform` (translate, scale, rotate, skew)
- `opacity`

**Layout-triggering properties (expensive to animate):**
- `width`, `height`, `top`, `left`, `right`, `bottom`
- `margin`, `padding`, `border-width`
- `font-size`, `line-height`

Always prefer animating `transform` and `opacity` for smooth 60fps animations. For example, instead of animating `left` to move an element, use `transform: translateX()`.

```css
/* ❌ Before: Animating layout-triggering properties */
.box {
  transition: left 0.3s, top 0.3s, width 0.3s;
  /* Each property triggers reflow + repaint */
}

/* ✅ After: Use transform and opacity — composited only */
.box {
  transition: transform 0.3s, opacity 0.3s;
  /* transform and opacity are GPU-composited */
  /* No reflow, no repaint — just compositing */
}

.box:hover {
  transform: scale(1.1) rotate(2deg);
  opacity: 0.9;
}
```

```javascript
// ❌ Before: Animating with left/top — expensive
function animateBox() {
  let pos = 0;
  function frame() {
    pos += 2;
    box.style.left = `${pos}px`; // Triggers reflow
    box.style.top = `${pos}px`;  // Triggers reflow
    if (pos < 300) requestAnimationFrame(frame);
  }
  frame();
}

// ✅ After: Animating with transform — cheap
function animateBox() {
  let pos = 0;
  function frame() {
    pos += 2;
    box.style.transform = `translate(${pos}px, ${pos}px)`;
    if (pos < 300) requestAnimationFrame(frame);
  }
  frame();
}
```

### 35.3.6 Virtual Scrolling

Virtual scrolling renders only the visible items in a list, not all of them. For a list of 10,000 items, you might only render 20-30 DOM nodes at a time, dramatically reducing memory usage and DOM manipulation time.

**How it works:** A tall placeholder div gives the scrollbar the correct height. As the user scrolls, the visible portion is calculated, and only those items are rendered. The rendered items are positioned absolutely to align with the scroll position.

**When to use virtual scrolling:** Lists with more than 100-200 items. Below that threshold, the overhead of virtual scrolling is not worth it. For massive lists (10,000+), virtual scrolling is essential — rendering that many DOM nodes would crash the browser.

```javascript
// ❌ Before: Rendering all 10,000 items at once
function renderList(items) {
  const fragment = document.createDocumentFragment();
  items.forEach(item => {
    const div = document.createElement('div');
    div.textContent = item.name;
    div.style.height = '40px';
    fragment.appendChild(div);
  });
  container.appendChild(fragment);
  // 10,000 DOM nodes — extremely slow
}

// ✅ After: Virtual scrolling — only render visible items
class VirtualList {
  constructor(container, items, itemHeight = 40) {
    this.container = container;
    this.items = items;
    this.itemHeight = itemHeight;
    this.totalHeight = items.length * itemHeight;
    this.visibleCount = Math.ceil(container.clientHeight / itemHeight) + 5;

    this.container.style.position = 'relative';
    this.container.style.overflow = 'auto';
    this.container.style.height = '400px';

    this.placeholder = document.createElement('div');
    this.placeholder.style.height = `${this.totalHeight}px`;
    this.container.appendChild(this.placeholder);

    this.content = document.createElement('div');
    this.content.style.position = 'absolute';
    this.content.style.top = '0';
    this.content.style.left = '0';
    this.content.style.right = '0';
    this.container.appendChild(this.content);

    this.container.addEventListener('scroll', () => this.render());
    this.render();
  }

  render() {
    const scrollTop = this.container.scrollTop;
    const startIndex = Math.floor(scrollTop / this.itemHeight);
    const endIndex = Math.min(startIndex + this.visibleCount, this.items.length);

    this.content.style.transform = `translateY(${startIndex * this.itemHeight}px)`;
    this.content.innerHTML = '';

    for (let i = startIndex; i < endIndex; i++) {
      const div = document.createElement('div');
      div.textContent = this.items[i].name;
      div.style.height = `${this.itemHeight}px`;
      this.content.appendChild(div);
    }
  }
}

new VirtualList(
  document.getElementById('list'),
  Array.from({ length: 10000 }, (_, i) => ({ name: `Item ${i}` }))
);
```

### 35.3.7 Intersection Observer for Visibility

```javascript
// ❌ Before: Scroll event to check visibility
function checkVisibility() {
  items.forEach(item => {
    const rect = item.getBoundingClientRect();
    if (rect.top < window.innerHeight && rect.bottom > 0) {
      item.classList.add('visible');
    } else {
      item.classList.remove('visible');
    }
  });
}
window.addEventListener('scroll', checkVisibility);

// ✅ After: Intersection Observer — efficient, no scroll events
const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      entry.target.src = entry.target.dataset.src; // Lazy load image
    } else {
      entry.target.classList.remove('visible');
    }
  });
}, {
  rootMargin: '100px', // Start loading 100px before visible
  threshold: 0.1,
});

document.querySelectorAll('[data-src]').forEach(img => {
  observer.observe(img);
});
```

```javascript
// ❌ Before: Infinite scroll with scroll event
let loading = false;
window.addEventListener('scroll', () => {
  if (loading) return;
  if (window.innerHeight + window.scrollY >= document.body.offsetHeight - 100) {
    loading = true;
    loadMorePosts().then(() => { loading = false; });
  }
});

// ✅ After: Infinite scroll with Intersection Observer
const sentinel = document.getElementById('scroll-sentinel');
const loadObserver = new IntersectionObserver((entries) => {
  if (entries[0].isIntersecting) {
    loadMorePosts();
  }
}, { rootMargin: '200px' });

loadObserver.observe(sentinel);
```

---

## 35.4 Network Performance

### 35.4.1 HTTP/2 and HTTP/3

```javascript
// ❌ Before: Multiple HTTP/1.1 requests — head-of-line blocking
// Browser opens 6 connections per domain
// Each request blocks the next on the same connection

// ✅ After: HTTP/2 multiplexing
// All requests share one connection
// Headers are compressed with HPACK
// Server push can proactively send resources

// HTTP/3 (QUIC) — eliminates even TCP head-of-line blocking
// Works over UDP instead of TCP
// Provides 0-RTT connection establishment
```

### 35.4.2 Resource Hints

```html
<!-- ❌ Before: No hints — browser discovers resources late -->
<link rel="stylesheet" href="/styles.css">
<script src="/app.js"></script>

<!-- ✅ After: Resource hints — tell browser what to do early -->
<!-- DNS prefetch for third-party domains -->
<link rel="dns-prefetch" href="https://api.example.com">
<link rel="dns-prefetch" href="https://cdn.example.com">

<!-- Preconnect — DNS + TCP + TLS -->
<link rel="preconnect" href="https://api.example.com">

<!-- Preload — critical resource, needed now -->
<link rel="preload" href="/fonts/main.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/hero.webp" as="image">

<!-- Prefetch — next page's resources -->
<link rel="prefetch" href="/about.html">
<link rel="prefetch" href="/dashboard.js">
```

```javascript
// ❌ Before: No resource hints in code
function loadCriticalStyles() {
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = '/critical.css';
  document.head.appendChild(link);
}

// ✅ After: Add preload hint dynamically
function preloadCriticalResources() {
  const style = document.createElement('link');
  style.rel = 'preload';
  style.as = 'style';
  style.href = '/critical.css';
  style.onload = () => {
    style.rel = 'stylesheet';
  };
  document.head.appendChild(style);

  const font = document.createElement('link');
  font.rel = 'preload';
  font.as = 'font';
  font.type = 'font/woff2';
  font.href = '/fonts/main.woff2';
  font.crossOrigin = 'anonymous';
  document.head.appendChild(font);
}
```

### 35.4.3 Image Optimization

```html
<!-- ❌ Before: Single large image, no optimization -->
<img src="photo.jpg" width="800" height="600">

<!-- ✅ After: Responsive images with srcset -->
<img
  src="photo-800.webp"
  srcset="
    photo-400.webp 400w,
    photo-800.webp 800w,
    photo-1200.webp 1200w,
    photo-1600.webp 1600w
  "
  sizes="(max-width: 600px) 100vw, (max-width: 1200px) 50vw, 800px"
  alt="Responsive photo"
  loading="lazy"
  width="800"
  height="600"
>
```

```javascript
// ❌ Before: No lazy loading for below-the-fold images
const images = document.querySelectorAll('img');
images.forEach(img => {
  img.src = img.dataset.src;
});

// ✅ After: Lazy load with Intersection Observer
const imageObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const img = entry.target;
      img.src = img.dataset.src;
      img.srcset = img.dataset.srcset || '';
      img.classList.add('loaded');
      imageObserver.unobserve(img);
    }
  });
}, {
  rootMargin: '200px 0px',
});

document.querySelectorAll('img[data-src]').forEach(img => {
  imageObserver.observe(img);
});
```

```javascript
// ❌ Before: Using JPEG for everything
const img = document.createElement('img');
img.src = 'photo.jpg';

// ✅ After: Use WebP with fallback
function setImageSource(imgElement, srcBase) {
  const webpImage = new Image();
  webpImage.onload = () => {
    imgElement.src = `${srcBase}.webp`;
  };
  webpImage.onerror = () => {
    imgElement.src = `${srcBase}.jpg`;
  };
  webpImage.src = `${srcBase}.webp`;
}
```

### 35.4.4 Font Loading Strategies

```html
<!-- ❌ Before: Font blocks rendering -->
<link rel="stylesheet" href="/fonts.css">

<!-- ✅ After: font-display: swap for FOIT prevention -->
<style>
@font-face {
  font-family: 'MyFont';
  src: url('/fonts/myfont.woff2') format('woff2');
  font-display: swap;
  /* swap: show fallback immediately, swap when loaded */
}
</style>
```

```javascript
// ❌ Before: Font loading blocks text rendering
async function loadFont(name, url) {
  const font = new FontFace(name, `url(${url})`);
  await font.load(); // Blocks until loaded
  document.fonts.add(font);
}

// ✅ After: Preload font, swap with fallback
async function loadFontOptimized(name, url) {
  const font = new FontFace(name, `url(${url})`, {
    display: 'swap',
  });

  try {
    await font.load();
    document.fonts.add(font);
    document.documentElement.classList.add('font-loaded');
  } catch {
    console.warn(`Failed to load ${name}, using fallback`);
  }
}

// Load font in parallel with page rendering
loadFontOptimized('MyFont', '/fonts/myfont.woff2');
```

```css
/* ❌ Before: Fallback font causes layout shift */
body { font-family: 'MyFont', serif; }

/* ✅ After: Reduce CLS with matching fallback metrics */
body {
  font-family: 'MyFont', 'Georgia', serif;
  /* Match fallback font metrics to custom font */
  font-size-adjust: 0.5;
}
```

### 35.4.5 Service Workers for Caching

```javascript
// ❌ Before: Every request goes to network
async function fetchData(url) {
  const response = await fetch(url);
  return response.json();
}

// ✅ After: Cache-first strategy with service worker
// sw.js
const CACHE_NAME = 'app-cache-v1';
const PRECACHE_URLS = ['/index.html', '/styles.css', '/app.js'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(PRECACHE_URLS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys.filter(key => key !== CACHE_NAME)
          .map(key => caches.delete(key))
      )
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request)
      .then(cached => cached || fetch(event.request))
  );
});
```

```javascript
// Register the service worker
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('/sw.js')
    .then(reg => console.log('SW registered'))
    .catch(err => console.error('SW registration failed:', err));
}
```

### 35.4.6 CDN Usage

```javascript
// ❌ Before: All assets served from origin
const API_URL = 'https://api.mysite.com';
const IMAGE_URL = 'https://mysite.com/images';

// ✅ After: Use CDN for static assets
const CDN_URL = 'https://cdn.mysite.com';

// Dynamic imports use CDN
const module = await import(`${CDN_URL}/chunks/dashboard.js`);

// Images served from CDN with cache headers
const img = document.createElement('img');
img.src = `${CDN_URL}/images/hero-${width}.webp`;
```

---

## 35.5 Memory Management

### 35.5.1 Garbage Collection Algorithms

JavaScript engines primarily use mark-and-sweep garbage collection.

```javascript
// ❌ Before: Creating objects that never get collected
function process() {
  const bigData = new Array(1000000).fill({});
  // bigData goes out of scope, but closures may keep references
  return function getResult() {
    return bigData.length; // bigData kept alive by this closure
  };
}

// ✅ After: Explicitly null references when done
let bigData = null;

function process() {
  bigData = new Array(1000000).fill({});
  return function getResult() {
    return bigData.length;
  };
}

function cleanup() {
  bigData = null; // Allows garbage collection
}
```

### 35.5.2 Mark-and-Sweep and Reference Counting

```javascript
// ❌ Before: Circular references with reference counting
function createCycle() {
  const a = {};
  const b = {};
  a.ref = b;
  b.ref = a;
  // Old engines (IE6) would leak — reference counting sees both as referenced
  // Modern mark-and-sweep handles this correctly
}

// ✅ After: Break cycles manually if needed
function breakCycle() {
  const a = {};
  const b = {};
  a.ref = b;
  b.ref = a;

  // Break the cycle
  a.ref = null;
  b.ref = null;
}
```

```javascript
// ❌ Before: Detached DOM elements kept in memory
let removedElement = null;

function removeAndStore() {
  const el = document.getElementById('old-content');
  removedElement = el; // Element still in memory
  el.parentNode.removeChild(el);
}

// ✅ After: Null reference after removal
function removeCleanly() {
  const el = document.getElementById('old-content');
  el.parentNode.removeChild(el);
  // Don't store reference if not needed
}
```

### 35.5.3 Memory Leak Detection

```javascript
// ❌ Before: No memory monitoring
function loadData() {
  const data = fetch('/api/data').then(r => r.json());
  // If called repeatedly without cleanup, data accumulates
}

// ✅ After: Monitor memory usage
function checkMemory() {
  if (performance.memory) {
    const { usedJSHeapSize, jsHeapSizeLimit } = performance.memory;
    const percentage = (usedJSHeapSize / jsHeapSizeLimit * 100).toFixed(1);
    console.log(`Memory: ${percentage}% used`);

    if (percentage > 80) {
      console.warn('High memory usage detected!');
    }
  }
}

// Check periodically during development
setInterval(checkMemory, 5000);
```

```javascript
// DevTools snapshot comparison technique
function takeMemorySnapshot(label) {
  if (window.gc) {
    window.gc(); // Force garbage collection (DevTools must be open)
  }
  console.log(`Snapshot "${label}" taken`);
  // In Chrome DevTools: Memory tab → Take heap snapshot
  // Compare two snapshots to find growing objects
}
```

### 35.5.4 Common Memory Leak Patterns

```javascript
// ❌ Leak 1: Event listeners not removed
class Modal {
  constructor() {
    this.overlay = document.createElement('div');
    document.body.appendChild(this.overlay);
    this.onKeyDown = (e) => {
      if (e.key === 'Escape') this.close();
    };
    document.addEventListener('keydown', this.onKeyDown);
  }

  close() {
    this.overlay.remove();
    // Forgot to remove event listener — LEAK
  }
}

// ✅ Fix: Always clean up listeners
class Modal {
  constructor() {
    this.overlay = document.createElement('div');
    document.body.appendChild(this.overlay);
    this.onKeyDown = (e) => {
      if (e.key === 'Escape') this.close();
    };
    document.addEventListener('keydown', this.onKeyDown);
  }

  close() {
    document.removeEventListener('keydown', this.onKeyDown);
    this.overlay.remove();
  }
}
```

```javascript
// ❌ Leak 2: Growing arrays/maps
const cache = new Map();

function cacheResult(key, value) {
  cache.set(key, value);
  // Cache grows forever — LEAK
}

// ✅ Fix: Use bounded cache or WeakMap
function createBoundedCache(maxSize = 100) {
  const cache = new Map();
  return {
    set(key, value) {
      if (cache.size >= maxSize) {
        const oldest = cache.keys().next().value;
        cache.delete(oldest);
      }
      cache.set(key, value);
    },
    get(key) {
      return cache.get(key);
    }
  };
}
```

```javascript
// ❌ Leak 3: Timers not cleared
function startAnimations() {
  const intervalId = setInterval(updateAnimations, 16);
  // No way to stop — LEAK
}

// ✅ Fix: Return cleanup function
function startAnimations() {
  const intervalId = setInterval(updateAnimations, 16);
  return () => clearInterval(intervalId);
}

const stopAnimations = startAnimations();
// Later: stopAnimations();
```

```javascript
// ❌ Leak 4: Closures capturing large objects
function createHandler() {
  const hugeData = new Array(1000000).fill('x');

  return function handler() {
    console.log(hugeData.length);
    // hugeData stays in memory as long as handler exists
  };
}

// ✅ Fix: Copy only what you need
function createHandler() {
  const hugeData = new Array(1000000).fill('x');
  const length = hugeData.length; // Copy primitive value

  return function handler() {
    console.log(length); // No reference to hugeData
  };
}
```

### 35.5.5 WeakRef and FinalizationRegistry

```javascript
// ❌ Before: Strong references prevent garbage collection
const cache = new Map();

function processData(key) {
  if (cache.has(key)) {
    return cache.get(key);
  }
  const result = expensiveComputation(key);
  cache.set(key, result);
  return result;
}
// Cache entries are never freed even if unused

// ✅ After: WeakMap allows garbage collection of keys
const weakCache = new WeakMap();

function processData(key) {
  if (weakCache.has(key)) {
    return weakCache.get(key);
  }
  const result = expensiveComputation(key);
  weakCache.set(key, result);
  return result;
}
// When key object is garbage collected, entry is freed
```

```javascript
// WeakRef for caching without preventing cleanup
class WeakCache {
  constructor() {
    this.cache = new Map();
  }

  set(key, value) {
    this.cache.set(key, new WeakRef(value));
  }

  get(key) {
    const ref = this.cache.get(key);
    if (ref) {
      const value = ref.deref();
      if (value !== undefined) {
        return value;
      }
      this.cache.delete(key); // Clean up dead reference
    }
    return undefined;
  }
}

// FinalizationRegistry for cleanup callbacks
const registry = new FinalizationRegistry((heldValue) => {
  console.log(`Object ${heldValue} was garbage collected`);
});

function trackObject(obj, id) {
  registry.register(obj, id);
}

// When obj is GC'd, the callback fires with id
```

---

## 35.6 Bundle Optimization

### 35.6.1 Minification

```javascript
// ❌ Before: Unminified code
function calculateTotalPrice(items) {
  let total = 0;
  for (let index = 0; index < items.length; index++) {
    const item = items[index];
    const price = item.price;
    const quantity = item.quantity;
    const itemTotal = price * quantity;
    total = total + itemTotal;
  }
  return total;
}

// ✅ After: Minified (what build tools produce)
function calculateTotalPrice(e){let t=0;for(let n=0;n<e.length;n++){t+=e[n].price*e[n].quantity}return t}
```

```bash
# Using Terser for minification
npx terser input.js -o output.min.js --compress --mangle

# Using esbuild (much faster)
npx esbuild input.js --minify --outfile=output.min.js
```

### 35.6.2 Compression (Gzip, Brotli)

```javascript
// ❌ Before: No compression configured
// Server sends raw bytes

// ✅ After: Enable compression in server config

// Express.js example
const compression = require('compression');
app.use(compression());

// Nginx configuration
// gzip on;
// gzip_types text/plain text/css application/json application/javascript text/xml;
// gzip_min_length 256;

// Brotli (better compression, modern browsers)
// brotli on;
// brotli_types text/plain text/css application/json application/javascript;
```

```javascript
// ❌ Before: Large uncompressed payloads
const data = { items: Array.from({ length: 10000 }, (_, i) => ({ id: i, name: `Item ${i}` })) };
const json = JSON.stringify(data);
// ~200KB uncompressed

// ✅ After: Compress before sending
async function sendCompressed(url, data) {
  const json = JSON.stringify(data);

  // Use CompressionStream API (modern browsers)
  const blob = new Blob([json]);
  const compressedBlob = await blob.stream().pipeThrough(
    new CompressionStream('gzip')
  );

  await fetch(url, {
    method: 'POST',
    body: compressedBlob,
    headers: { 'Content-Type': 'application/json' },
  });
}
```

### 35.6.3 Code Splitting Strategies

```javascript
// ❌ Before: One entry point loads everything
// webpack.config.js
module.exports = {
  entry: './src/index.js',
  // Output: one massive bundle.js
};

// ✅ After: Split by routes
// webpack.config.js
module.exports = {
  entry: './src/index.js',
  output: {
    filename: '[name].[contenthash].js',
  },
  optimization: {
    splitChunks: {
      chunks: 'all',
      cacheGroups: {
        vendor: {
          test: /[\\/]node_modules[\\/]/,
          name: 'vendors',
          chunks: 'all',
        },
      },
    },
  },
};
```

```javascript
// ❌ Before: Import everything eagerly
import { chart } from './chart';
import { table } from './table';
import { modal } from './modal';
import { editor } from './editor';

// ✅ After: Dynamic imports for non-critical features
const routes = {
  '/': () => import('./pages/home'),
  '/dashboard': () => import('./pages/dashboard'),
  '/settings': () => import('./pages/settings'),
  '/admin': () => import('./pages/admin'),
};

async function navigate(path) {
  const loader = routes[path];
  if (loader) {
    const module = await loader();
    module.default.render();
  }
}
```

### 35.6.4 Tree Shaking

```javascript
// ❌ Before: Named imports from barrel files
// utils/index.js exports 50 functions
import { debounce, throttle, formatDate, parseURL } from './utils';
// Bundler includes ALL 50 functions

// ✅ After: Direct file imports
import { debounce } from './utils/debounce';
import { throttle } from './utils/throttle';
// Bundler only includes used functions

// OR use sideEffects in package.json
{
  "sideEffects": false
  // Tells bundler it can safely tree-shake
}
```

```javascript
// ❌ Before: Class methods imported but unused
class Utils {
  static debounce(fn, ms) { /* ... */ }
  static throttle(fn, ms) { /* ... */ }
  static formatDate(d) { /* ... */ }
  static parseURL(s) { /* ... */ }
}

// Tree shaking can't remove individual static methods

// ✅ After: Separate functions in separate files
// debounce.js
export function debounce(fn, ms) { /* ... */ }

// throttle.js
export function throttle(fn, ms) { /* ... */ }

// Only import what's used
import { debounce } from './debounce';
```

### 35.6.5 Analyzing Bundle Size

```bash
# Webpack Bundle Analyzer
npx webpack-bundle-analyzer stats.json

# Source map explorer
npx source-map-explorer 'dist/*.js'

# esbuild bundle analyzer
npx esbuild-visualizer --metadata ./meta.json --open
```

```javascript
// ❌ Before: No visibility into what's in your bundle
// You don't know why it's 2MB

// ✅ After: Analyze and optimize
// Step 1: Generate stats
// webpack.config.js
module.exports = {
  plugins: [
    new BundleAnalyzerPlugin(),
  ],
};

// Step 2: Review the treemap
// Step 3: Replace heavy dependencies
// Step 4: Verify improvement
```

---

## 35.7 Caching Strategies

### 35.7.1 HTTP Caching Headers

```javascript
// ❌ Before: No cache headers — browser re-fetches every time
app.get('/api/data', (req, res) => {
  res.json(data);
});

// ✅ After: Proper cache headers
app.get('/api/data', (req, res) => {
  res.set({
    'Cache-Control': 'public, max-age=3600, stale-while-revalidate=86400',
    'ETag': generateETag(data),
    'Last-Modified': lastModified.toUTCString(),
  });
  res.json(data);
});

// Static assets — aggressive caching
app.use('/assets', express.static('public', {
  maxAge: '1y',
  immutable: true,
  etag: true,
}));

// HTML — short cache with revalidation
app.get('*', (req, res) => {
  res.set({
    'Cache-Control': 'no-cache, must-revalidate',
    'ETag': htmlETag,
  });
  res.sendFile('index.html');
});
```

```javascript
// ❌ Before: Stale data served without revalidation
fetch('/api/users').then(r => r.json());

// ✅ After: Conditional requests
async function fetchWithCache(url) {
  const cached = await caches.match(url);

  if (cached) {
    const response = await fetch(url, {
      headers: {
        'If-None-Match': cached.headers.get('ETag'),
        'If-Modified-Since': cached.headers.get('Last-Modified'),
      },
    });

    if (response.status === 304) {
      return cached; // Use cached version
    }

    const cache = await caches.open('api-cache');
    cache.put(url, response.clone());
    return response;
  }

  const response = await fetch(url);
  const cache = await caches.open('api-cache');
  cache.put(url, response.clone());
  return response;
}
```

### 35.7.2 Service Worker Caching

```javascript
// ❌ Before: No offline support
async function getData() {
  const response = await fetch('/api/data');
  return response.json();
  // Fails completely when offline
}

// ✅ After: Network-first with cache fallback
// sw.js
self.addEventListener('fetch', (event) => {
  if (event.request.url.includes('/api/')) {
    event.respondWith(
      fetch(event.request)
        .then(response => {
          const clone = response.clone();
          caches.open('api-cache')
            .then(cache => cache.put(event.request, clone));
          return response;
        })
        .catch(() => caches.match(event.request))
    );
  } else {
    // Cache-first for static assets
    event.respondWith(
      caches.match(event.request)
        .then(cached => cached || fetch(event.request))
    );
  }
});
```

```javascript
// Stale-while-revalidate strategy
// sw.js
self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.open('dynamic-cache').then(async (cache) => {
      const cached = await cache.match(event.request);
      const networkFetch = fetch(event.request).then(response => {
        cache.put(event.request, response.clone());
        return response;
      });

      return cached || networkFetch;
    })
  );
});
```

### 35.7.3 localStorage Caching

```javascript
// ❌ Before: No local caching
async function getPreferences() {
  const response = await fetch('/api/preferences');
  return response.json();
}

// ✅ After: Cache with TTL in localStorage
function createLocalStorageCache(key, ttlMs) {
  return {
    get() {
      const raw = localStorage.getItem(key);
      if (!raw) return null;

      const { value, timestamp } = JSON.parse(raw);
      if (Date.now() - timestamp > ttlMs) {
        localStorage.removeItem(key);
        return null;
      }

      return value;
    },

    set(value) {
      localStorage.setItem(key, JSON.stringify({
        value,
        timestamp: Date.now(),
      }));
    },

    clear() {
      localStorage.removeItem(key);
    }
  };
}

const prefsCache = createLocalStorageCache('preferences', 5 * 60 * 1000);

async function getPreferences() {
  const cached = prefsCache.get();
  if (cached) return cached;

  const response = await fetch('/api/preferences');
  const data = await response.json();
  prefsCache.set(data);
  return data;
}
```

```javascript
// ❌ Before: Synchronous localStorage in hot path
function getUser() {
  const raw = localStorage.getItem('user');
  return raw ? JSON.parse(raw) : null;
}

// ✅ After: Use sessionStorage or in-memory cache for frequent access
const userCache = new Map();

function getUser() {
  if (userCache.has('user')) {
    return userCache.get('user');
  }

  const raw = localStorage.getItem('user');
  const user = raw ? JSON.parse(raw) : null;
  userCache.set('user', user);
  return user;
}

function setUser(user) {
  localStorage.setItem('user', JSON.stringify(user));
  userCache.set('user', user);
}
```

### 35.7.4 In-Memory Caching

```javascript
// ❌ Before: Recomputing expensive results
function fibonacci(n) {
  if (n <= 1) return n;
  return fibonacci(n - 1) + fibonacci(n - 2);
}
// Called repeatedly with same arguments

// ✅ After: Memoization cache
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

fibonacci(100); // Fast, even though it's a recursive function
```

```javascript
// ❌ Before: LRU cache with Map (no eviction)
const cache = new Map();

function get(key) {
  return cache.get(key);
}

function set(key, value) {
  cache.set(key, value);
  // Map grows forever — LEAK
}

// ✅ After: LRU cache with size limit
class LRUCache {
  constructor(maxSize) {
    this.maxSize = maxSize;
    this.cache = new Map();
  }

  get(key) {
    if (!this.cache.has(key)) return undefined;

    // Move to end (most recently used)
    const value = this.cache.get(key);
    this.cache.delete(key);
    this.cache.set(key, value);
    return value;
  }

  set(key, value) {
    if (this.cache.has(key)) {
      this.cache.delete(key);
    } else if (this.cache.size >= this.maxSize) {
      // Delete least recently used (first entry)
      const firstKey = this.cache.keys().next().value;
      this.cache.delete(firstKey);
    }

    this.cache.set(key, value);
  }

  has(key) {
    return this.cache.has(key);
  }

  clear() {
    this.cache.clear();
  }
}

const apiCache = new LRUCache(100);
```

### 35.7.5 Cache Invalidation Patterns

```javascript
// ❌ Before: No invalidation — stale data served forever
function getCachedUser(id) {
  return cache.get(`user-${id}`);
}

// ✅ After: Time-based invalidation
function createTTLCache(defaultTTL = 60000) {
  const cache = new Map();

  return {
    get(key) {
      const entry = cache.get(key);
      if (!entry) return undefined;

      if (Date.now() > entry.expiresAt) {
        cache.delete(key);
        return undefined;
      }

      return entry.value;
    },

    set(key, value, ttl = defaultTTL) {
      cache.set(key, {
        value,
        expiresAt: Date.now() + ttl,
      });
    },

    invalidate(key) {
      cache.delete(key);
    },

    invalidateAll() {
      cache.clear();
    }
  };
}

const userCache = createTTLCache(5 * 60 * 1000); // 5 minute TTL
```

```javascript
// ❌ Before: Cache never invalidated after mutations
async function updateUser(id, data) {
  await fetch(`/api/users/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  });
  // Cache still has old data
}

// ✅ After: Invalidate cache on mutation
async function updateUser(id, data) {
  await fetch(`/api/users/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  });

  // Invalidate related caches
  userCache.invalidate(`user-${id}`);
  userCache.invalidate('user-list');
}
```

```javascript
// ❌ Before: Single cache for all data
const cache = new Map();

// ✅ After: Versioned cache keys
const API_VERSION = 'v2';

function getCacheKey(resource, id) {
  return `${API_VERSION}:${resource}:${id}`;
}

function cacheUser(user) {
  const key = getCacheKey('user', user.id);
  cache.set(key, user);
}

function getCachedUser(id) {
  const key = getCacheKey('user', id);
  return cache.get(key);
}

// When API changes, bump version — all old caches are ignored
// API_VERSION = 'v3';
```

---

## Summary

Performance optimization is an ongoing discipline, not a one-time task. Key takeaways:

- **Measure first** — Use `performance.now()`, Performance API, and Core Web Vitals to identify real bottlenecks.
- **Keep the main thread free** — Offload heavy work to Web Workers, use `requestAnimationFrame` for visual updates.
- **Minimize DOM operations** — Batch reads and writes, use virtual scrolling, leverage CSS containment.
- **Optimize network delivery** — Use HTTP/2+, resource hints, image optimization, and caching strategies.
- **Manage memory aggressively** — Clean up event listeners, use WeakMap/WeakRef, detect leaks early.
- **Split and tree-shake** — Only ship code users actually need, analyze your bundle regularly.
- **Cache intelligently** — Use appropriate strategies for different resources, and always have a plan for invalidation.

The best performance optimization is the work you never have to do — design your architecture to avoid performance problems in the first place.

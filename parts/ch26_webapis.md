# Chapter 26: Browser Web APIs

Browser Web APIs extend JavaScript beyond the language core, enabling interaction with the browser, user device, and external resources. This chapter covers the most essential and widely-used Web APIs with practical examples.

JavaScript on its own is a general-purpose language -- it can manipulate data, define functions, and control logic. But it cannot, by itself, talk to the network, access the file system, render graphics, or interact with the operating system. Web APIs are the bridge between JavaScript and the browser environment. They are provided by the browser (not the language itself) and give you access to capabilities like storage, networking, device sensors, graphics, and more.

Each Web API is defined by a specification maintained by the W3C or WHATWG, ensuring consistent behavior across browsers. When you use a Web API, you are relying on the browser's implementation of that specification. This is why feature detection (checking if an API exists before using it) is important for cross-browser compatibility.

---

## 26.1 Web Storage API

The Web Storage API provides mechanisms for browsers to store key-value pairs, offering a simpler alternative to cookies with greater capacity and better performance. Unlike cookies, which are sent with every HTTP request, Web Storage data stays in the browser and is never transmitted to the server unless you explicitly send it.

Web Storage has a limit of approximately 5MB per origin (domain + port combination). This is much more than cookies (4KB) but far less than what you can store with IndexedDB or the File System API. For most use cases -- user preferences, form drafts, UI state -- 5MB is more than sufficient.

### 26.1.1 localStorage

`localStorage` persists data with no expiration date. Data survives browser restarts and page reloads. It is scoped to the origin (protocol + domain + port), so data stored on `https://example.com` is isolated from data on `http://example.com` or `https://other.com`.

**Key characteristics:**
- Data is stored as strings -- you must serialize objects with `JSON.stringify()` and parse them back with `JSON.parse()`
- Storage is synchronous -- reading and writing blocks the main thread, though this is rarely noticeable for small amounts of data
- Storage is limited to ~5MB per origin
- Data is accessible only from the same origin (same-origin policy)

**Common gotcha:** `localStorage.setItem()` will throw a `QuotaExceededError` if you exceed the storage limit. Always wrap storage operations in try/catch blocks, especially when storing large amounts of data.

```javascript
// Setting items
localStorage.setItem('username', 'JohnDoe');
localStorage.setItem('theme', 'dark');

// Getting items
const username = localStorage.getItem('username');
console.log(username); // "JohnDoe"

// Removing a single item
localStorage.removeItem('theme');

// Removing all items
localStorage.clear();

// Direct property access (alternative syntax)
localStorage.color = 'blue';
console.log(localStorage.color); // "blue"
delete localStorage.color;

// Checking length
console.log(localStorage.length); // number of stored items

// Iterating all keys
for (let i = 0; i < localStorage.length; i++) {
  const key = localStorage.key(i);
  console.log(key, localStorage.getItem(key));
}
```

### 26.1.2 sessionStorage

`sessionStorage` has the same API as `localStorage` but is scoped to the current browser tab and cleared when the tab closes. This makes it ideal for temporary data that should not persist across sessions, such as multi-step form progress, scroll position, or temporary UI state.

**Key difference from localStorage:** If you open the same URL in two different tabs, each tab has its own separate `sessionStorage`. Changes in one tab do not affect the other. This is by design -- session data is per-tab, not per-origin.

**Common gotcha:** `sessionStorage` is NOT shared between tabs or windows, even if they are on the same origin. This is a frequent source of confusion when building multi-tab applications.

```javascript
// Store a form value temporarily
sessionStorage.setItem('formDraft', JSON.stringify({
  name: 'Jane',
  email: 'jane@example.com',
  step: 2
}));

// Retrieve and parse
const draft = JSON.parse(sessionStorage.getItem('formDraft'));
console.log(draft.step); // 2

// Clear session data
sessionStorage.clear();

// Session storage is per-origin AND per-tab
// Opening the same URL in a new tab gives a fresh sessionStorage
```

### 26.1.3 JSON Serialization with Storage

Since storage only holds strings, objects and arrays must be serialized. This is a common source of bugs for beginners who try to store objects directly and end up storing `"[object Object]"` instead.

The safe pattern is: `localStorage.setItem('key', JSON.stringify(value))` to store, and `JSON.parse(localStorage.getItem('key'))` to retrieve. The helper functions below demonstrate this pattern with error handling and default values.

**Why try/catch matters:** `JSON.parse()` will throw a `SyntaxError` if the stored string is not valid JSON (e.g., if the data was corrupted or manually edited by the user). `localStorage.setItem()` can throw a `QuotaExceededError` if storage is full. Defensive coding with try/catch prevents these edge cases from crashing your application.

```javascript
// Save complex data
const userData = {
  name: 'Alice',
  preferences: { theme: 'dark', language: 'en' },
  history: ['page1', 'page2', 'page3']
};

localStorage.setItem('user', JSON.stringify(userData));

// Retrieve and reconstruct
const saved = JSON.parse(localStorage.getItem('user'));
console.log(saved.preferences.theme); // "dark"

// Safe retrieval helper
function getStorageItem(key, defaultValue = null) {
  try {
    const item = localStorage.getItem(key);
    return item !== null ? JSON.parse(item) : defaultValue;
  } catch (e) {
    console.error(`Error reading ${key} from storage:`, e);
    return defaultValue;
  }
}

const theme = getStorageItem('theme', 'light');

// Safe set helper with size check
function setStorageItem(key, value, storage = localStorage) {
  try {
    const serialized = JSON.stringify(value);
    if (serialized.length > 5 * 1024 * 1024) {
      console.warn('Data exceeds 5MB storage limit');
      return false;
    }
    storage.setItem(key, serialized);
    return true;
  } catch (e) {
    console.error(`Error writing ${key} to storage:`, e);
    return false;
  }
}

setStorageItem('settings', { fontSize: 16, notifications: true });
```

### 26.1.4 Storage Events

The `storage` event fires when a change occurs in a different tab or window on the same origin. This is the browser's built-in mechanism for cross-tab communication: when one tab modifies `localStorage`, other tabs listening for the `storage` event are notified.

**Important limitation:** The `storage` event does NOT fire in the tab that made the change. It only fires in other tabs on the same origin. This is a deliberate design choice to prevent infinite loops where a tab's own changes would trigger its own event listener.

**Practical use case:** This is commonly used for synchronized UI state -- for example, if a user toggles dark mode in one tab, all other tabs can automatically update their theme without a page reload.

```javascript
// Listen for storage changes (in another tab)
window.addEventListener('storage', (event) => {
  console.log('Key changed:', event.key);
  console.log('Old value:', event.oldValue);
  console.log('New value:', event.newValue);
  console.log('URL of page that triggered:', event.url);

  if (event.key === 'theme') {
    applyTheme(event.newValue);
  }
});

function applyTheme(theme) {
  document.body.className = theme;
}

// Cross-tab communication using storage events
function broadcastToOtherTabs(message) {
  localStorage.setItem('__broadcast', JSON.stringify({
    ...message,
    timestamp: Date.now()
  }));
}

window.addEventListener('storage', (event) => {
  if (event.key === '__broadcast' && event.newValue) {
    const message = JSON.parse(event.newValue);
    console.log('Received broadcast:', message);
  }
});
```

### 26.1.5 When to Use Which

```javascript
// localStorage: persistent user preferences
localStorage.setItem('sidebarCollapsed', 'true');
localStorage.setItem('favoriteColor', '#3498db');

// sessionStorage: temporary multi-step wizard
sessionStorage.setItem('checkoutStep', '1');
sessionStorage.setItem('cartItems', JSON.stringify([...]));

// Wrapper with TTL support
function setWithExpiry(key, value, ttlMs) {
  const item = {
    value: value,
    expiry: Date.now() + ttlMs
  };
  localStorage.setItem(key, JSON.stringify(item));
}

function getWithExpiry(key) {
  const serialized = localStorage.getItem(key);
  if (!serialized) return null;

  const item = JSON.parse(serialized);
  if (Date.now() > item.expiry) {
    localStorage.removeItem(key);
    return null;
  }
  return item.value;
}

setWithExpiry('sessionToken', 'abc123', 3600000); // 1 hour
const token = getWithExpiry('sessionToken');
```

---

## 26.2 Fetch API

The Fetch API provides a modern, promise-based mechanism for making HTTP requests, replacing the older XMLHttpRequest for most use cases. It is built on Promises, making it naturally compatible with `async/await` syntax for cleaner, more readable asynchronous code.

HTTP (HyperText Transfer Protocol) is the foundation of data communication on the web. Every time a browser loads a page, makes an API call, or submits a form, it sends an HTTP request to a server. The Fetch API is JavaScript's primary tool for making these requests programmatically.

**Why Fetch over XMLHttpRequest:** The older `XMLHttpRequest` API is callback-based and verbose. Fetch returns Promises, supports streaming responses, has a cleaner API for headers and bodies, and works naturally with `async/await`. For new code, Fetch is almost always the better choice.

### 26.2.1 Basic Fetch Usage

Fetch is promise-based, which means it returns a Promise that resolves to a `Response` object. The response body is not immediately available -- you need to call a method like `.json()`, `.text()`, or `.blob()` to read it. These methods also return Promises, so you typically chain them with `.then()` or use `await`.

**Common gotcha:** Fetch does NOT reject the Promise on HTTP error status codes (4xx, 5xx). It only rejects on network failures (e.g., DNS resolution failure, no connectivity). A 404 or 500 response is considered a "successful" fetch. You must explicitly check `response.ok` or `response.status` to handle HTTP errors.

```javascript
// Simple GET request with promises
fetch('https://api.example.com/data')
  .then(response => response.json())
  .then(data => console.log(data))
  .catch(error => console.error('Fetch error:', error));

// Async/await version
async function getData() {
  try {
    const response = await fetch('https://api.example.com/data');
    const data = await response.json();
    console.log(data);
    return data;
  } catch (error) {
    console.error('Fetch error:', error);
    throw error;
  }
}

// Fetching text instead of JSON
async function fetchText(url) {
  const response = await fetch(url);
  const text = await response.text();
  console.log(text);
  return text;
}

// Fetching HTML
async function fetchHTML(url) {
  const response = await fetch(url);
  const html = await response.text();
  document.body.innerHTML = html;
}
```

### 26.2.2 GET, POST, PUT, DELETE Requests

HTTP defines several request methods (also called "verbs"), each with a specific purpose:
- **GET**: Retrieve data from the server (safe, idempotent, cacheable)
- **POST**: Submit data to create a new resource (not idempotent)
- **PUT**: Replace an entire resource (idempotent)
- **PATCH**: Partially update an existing resource
- **DELETE**: Remove a resource (idempotent)

Understanding these methods is important because they define the semantics of your API. Using the correct method communicates intent: GET for reading, POST for creating, PUT for replacing, PATCH for updating, and DELETE for removing.

**Idempotent** means the request produces the same result regardless of how many times it is sent. GET, PUT, and DELETE are idempotent; POST is not (sending the same POST request twice creates two resources).

```javascript
// GET request (default method)
async function getUsers() {
  const response = await fetch('https://api.example.com/users');
  if (!response.ok) throw new Error('Failed to fetch users');
  return response.json();
}

// POST request with JSON body
async function createUser(userData) {
  const response = await fetch('https://api.example.com/users', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(userData)
  });
  if (!response.ok) throw new Error('Failed to create user');
  return response.json();
}

// PUT request for full replacement
async function updateUser(id, updates) {
  const response = await fetch(`https://api.example.com/users/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(updates)
  });
  if (!response.ok) throw new Error('Failed to update user');
  return response.json();
}

// PATCH request for partial updates
async function patchUser(id, partialUpdates) {
  const response = await fetch(`https://api.example.com/users/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(partialUpdates)
  });
  if (!response.ok) throw new Error('Failed to patch user');
  return response.json();
}

// DELETE request
async function deleteUser(id) {
  const response = await fetch(`https://api.example.com/users/${id}`, {
    method: 'DELETE'
  });
  return response.ok;
}

// Upload with FormData (no Content-Type header needed)
async function uploadFile(file) {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('description', 'Profile picture');

  const response = await fetch('https://api.example.com/upload', {
    method: 'POST',
    body: formData
  });
  return response.json();
}
```

### 26.2.3 Headers and Options

```javascript
// Custom headers
async function authenticatedFetch(url, token) {
  return fetch(url, {
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      'X-Custom-Header': 'customValue'
    }
  });
}

// Full options object
async function advancedFetch(url) {
  const response = await fetch(url, {
    method: 'POST',
    mode: 'cors',
    credentials: 'include',
    cache: 'no-cache',
    redirect: 'follow',
    referrerPolicy: 'no-referrer',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ key: 'value' })
  });
  return response;
}

// Headers object API
const headers = new Headers();
headers.append('Content-Type', 'application/json');
headers.append('X-Request-ID', '12345');
console.log(headers.get('Content-Type')); // "application/json"
console.log(headers.has('X-Request-ID')); // true
headers.delete('X-Request-ID');

// Query parameters with URL object
function buildUrl(base, params) {
  const url = new URL(base);
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null) {
      url.searchParams.append(key, value);
    }
  });
  return url.toString();
}

const searchUrl = buildUrl('https://api.example.com/search', {
  q: 'javascript',
  page: 1,
  limit: 20
});
```

### 26.2.4 Response Object

```javascript
async function inspectResponse() {
  const response = await fetch('https://api.example.com/data');

  // Response properties
  console.log('Status:', response.status);       // 200
  console.log('Status text:', response.statusText); // "OK"
  console.log('OK:', response.ok);               // true
  console.log('URL:', response.url);
  console.log('Type:', response.type);            // "basic"

  // Read headers
  const contentType = response.headers.get('Content-Type');
  const lastModified = response.headers.get('Last-Modified');

  if (response.headers.has('X-Rate-Limit')) {
    console.log('Rate limit:', response.headers.get('X-Rate-Limit'));
  }

  // Different body reading methods (only one can be used)
  const text = await response.text();
  const json = await response.json();
  const blob = await response.blob();
  const buffer = await response.arrayBuffer();

  return { text, json, blob, buffer };
}

// Clone a response for multiple reads
async function cloneExample() {
  const response = await fetch('https://api.example.com/data');
  const clone = response.clone();

  const data1 = await response.json();
  const data2 = await clone.json();

  console.log(data1 === data2); // true
}
```

### 26.2.5 Error Handling

Proper error handling with Fetch requires understanding two types of errors:
1. **Network errors**: DNS failures, connectivity issues, CORS blocks -- these cause the Promise to reject
2. **HTTP errors**: 4xx/5xx status codes -- these do NOT reject the Promise; you must check `response.ok`

The robust error handling pattern below demonstrates how to handle both cases. The custom `ApiError` class makes it easy to carry status information through your error handling chain.

**Gotcha:** CORS (Cross-Origin Resource Sharing) errors appear as `TypeError` with the message "Failed to fetch". If you see this error, it likely means the server did not include the appropriate `Access-Control-Allow-Origin` header. This is a server-side configuration issue, not a client-side bug.

```javascript
// Robust error handling
async function safeFetch(url) {
  try {
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    if (error.name === 'TypeError') {
      console.error('Network error or CORS issue:', error.message);
    } else {
      console.error('Fetch error:', error.message);
    }
    throw error;
  }
}

// Custom error class for API errors
class ApiError extends Error {
  constructor(status, statusText, data) {
    super(`API Error: ${status} ${statusText}`);
    this.name = 'ApiError';
    this.status = status;
    this.statusText = statusText;
    this.data = data;
  }
}

async function fetchWithApiErrors(url) {
  const response = await fetch(url);

  if (!response.ok) {
    const errorData = await response.json().catch(() => null);
    throw new ApiError(response.status, response.statusText, errorData);
  }

  return response.json();
}

// Retry logic
async function fetchWithRetry(url, options = {}, retries = 3, delay = 1000) {
  for (let i = 0; i < retries; i++) {
    try {
      const response = await fetch(url, options);
      if (response.ok) return response;
      if (response.status < 500) throw new ApiError(response.status, response.statusText);
    } catch (error) {
      if (i === retries - 1) throw error;
      console.log(`Retry ${i + 1}/${retries} after ${delay}ms...`);
      await new Promise(resolve => setTimeout(resolve, delay));
      delay *= 2; // exponential backoff
    }
  }
}
```

### 26.2.6 AbortController for Cancellation

```javascript
// Timeout-based cancellation
async function fetchWithTimeout(url, timeoutMs = 5000) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, { signal: controller.signal });
    clearTimeout(timeoutId);
    return response;
  } catch (error) {
    if (error.name === 'AbortError') {
      console.error('Request timed out');
    }
    throw error;
  }
}

// Manual cancellation with button
async function startSearch(query) {
  const controller = new AbortController();

  document.getElementById('cancelBtn').onclick = () => {
    controller.abort();
  };

  try {
    const response = await fetch(`/api/search?q=${query}`, {
      signal: controller.signal
    });
    return response.json();
  } catch (error) {
    if (error.name === 'AbortError') {
      console.log('Search cancelled');
      return null;
    }
    throw error;
  }
}

// Cancel previous request on new search
let currentSearchController = null;

async function search(query) {
  if (currentSearchController) {
    currentSearchController.abort();
  }
  currentSearchController = new AbortController();

  try {
    const response = await fetch(`/api/search?q=${query}`, {
      signal: currentSearchController.signal
    });
    return response.json();
  } catch (error) {
    if (error.name === 'AbortError') {
      return null;
    }
    throw error;
  }
}
```

### 26.2.7 Request and Response Objects

```javascript
// Create a Request object
const request = new Request('https://api.example.com/data', {
  method: 'POST',
  headers: new Headers({ 'Content-Type': 'application/json' }),
  body: JSON.stringify({ query: 'test' }),
  mode: 'cors'
});

const response = await fetch(request);
console.log(request.method);  // "POST"
console.log(request.url);

// Create custom Response objects
const customResponse = new Response('Hello World', {
  status: 200,
  statusText: 'OK',
  headers: new Headers({ 'Content-Type': 'text/plain' })
});

// Service Worker pattern: intercept and modify requests
async function interceptRequest(request) {
  const modifiedRequest = new Request(request, {
    headers: { ...Object.fromEntries(request.headers), 'X-Modified': 'true' }
  });
  return fetch(modifiedRequest);
}
```

---

## 26.3 Geolocation API

The Geolocation API allows web applications to access the user's geographical location with their explicit permission. This is one of the most privacy-sensitive APIs -- the browser always asks the user for permission before sharing location data, and the user can revoke it at any time.

**Privacy considerations:** Geolocation reveals where the user is (or was) physically located. Always explain to users why you need their location before requesting it. Never use geolocation without the user's knowledge or consent. Many browsers will block repeated permission requests if the user has denied permission, so make your first request count.

The API provides coordinates as latitude and longitude, along with accuracy information. The accuracy depends on the device's capabilities: GPS-enabled devices can provide accuracy within a few meters, while WiFi-based geolocation may be accurate to within hundreds of meters.

### 26.3.1 getCurrentPosition

```javascript
// Basic geolocation request
function getLocation() {
  if ('geolocation' in navigator) {
    navigator.geolocation.getCurrentPosition(
      (position) => {
        console.log('Latitude:', position.coords.latitude);
        console.log('Longitude:', position.coords.longitude);
        console.log('Accuracy:', position.coords.accuracy, 'meters');
      },
      (error) => {
        console.error('Geolocation error:', error.message);
      }
    );
  } else {
    console.error('Geolocation is not supported by this browser');
  }
}

// Promise-based wrapper
function getCurrentPosition(options = {}) {
  return new Promise((resolve, reject) => {
    if (!('geolocation' in navigator)) {
      reject(new Error('Geolocation not supported'));
      return;
    }
    navigator.geolocation.getCurrentPosition(resolve, reject, options);
  });
}

// Usage
async function showLocation() {
  try {
    const position = await getCurrentPosition({
      enableHighAccuracy: true,
      timeout: 10000,
      maximumAge: 300000
    });
    const { latitude, longitude, accuracy } = position.coords;
    console.log(`Location: ${latitude}, ${longitude} (+/- ${accuracy}m)`);
  } catch (error) {
    console.error('Could not get location:', error.message);
  }
}
```

### 26.3.2 watchPosition

```javascript
let watchId = null;

function startTracking() {
  if (!('geolocation' in navigator)) return;

  watchId = navigator.geolocation.watchPosition(
    (position) => {
      const { latitude, longitude, speed } = position.coords;
      console.log(`Position: ${latitude}, ${longitude}`);
      if (speed !== null) console.log(`Speed: ${speed} m/s`);
      updateMap(latitude, longitude);
    },
    (error) => {
      console.error('Tracking error:', error.message);
    },
    { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }
  );
}

function stopTracking() {
  if (watchId !== null) {
    navigator.geolocation.clearWatch(watchId);
    watchId = null;
  }
}

function updateMap(lat, lng) {
  document.getElementById('map').dataset.lat = lat;
  document.getElementById('map').dataset.lng = lng;
}
```

### 26.3.3 Position Options

```javascript
const options = {
  enableHighAccuracy: true,   // Use GPS if available
  timeout: 10000,              // Max wait in ms
  maximumAge: 60000            // Max cached position age in ms
};

navigator.geolocation.getCurrentPosition(
  (pos) => {
    const c = pos.coords;
    console.log({
      latitude: c.latitude,
      longitude: c.longitude,
      altitude: c.altitude,
      accuracy: c.accuracy,
      altitudeAccuracy: c.altitudeAccuracy,
      heading: c.heading,
      speed: c.speed,
      timestamp: pos.timestamp
    });
  },
  (err) => console.error(err),
  options
);
```

### 26.3.4 Error Handling

```javascript
function handleGeolocationError(error) {
  switch (error.code) {
    case error.PERMISSION_DENIED:
      console.error('User denied geolocation permission');
      showMessage('Please enable location access in your browser settings.');
      break;
    case error.POSITION_UNAVAILABLE:
      console.error('Location information unavailable');
      showMessage('Unable to determine your location.');
      break;
    case error.TIMEOUT:
      console.error('Geolocation request timed out');
      showMessage('Location request timed out. Please try again.');
      break;
    default:
      console.error('Unknown geolocation error:', error.message);
      showMessage('An unexpected error occurred while getting your location.');
      break;
  }
}

// Geolocation with fallback
async function getLocationWithFallback() {
  try {
    return await getCurrentPosition({ enableHighAccuracy: true, timeout: 5000 });
  } catch (highAccError) {
    console.warn('High accuracy failed, trying low accuracy...');
    try {
      return await getCurrentPosition({ enableHighAccuracy: false, timeout: 10000 });
    } catch (lowAccError) {
      console.error('All geolocation attempts failed');
      return null;
    }
  }
}
```

---

## 26.4 Intersection Observer

The Intersection Observer API provides an asynchronous way to observe changes in the intersection of a target element with an ancestor element or the viewport. It replaces the need for expensive scroll event listeners and `getBoundingClientRect()` calls, which force the browser to recalculate layout on every frame.

**Why Intersection Observer is better than scroll events:** Traditional scroll-based detection requires listening to the `scroll` event, which fires many times per second. Each scroll event triggers layout recalculation, which is expensive. Intersection Observer runs asynchronously and batches DOM queries, resulting in significantly better performance -- especially on mobile devices with limited processing power.

The API is "asynchronous" because the callback runs on a separate thread (not the main thread), so it never blocks the UI or causes jank.

### 26.4.1 Creating Observers

```javascript
// Basic observer
const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      console.log('Element is visible:', entry.target);
    }
  });
});

// Observe a target element
const element = document.getElementById('my-element');
observer.observe(element);

// Stop observing
observer.unobserve(element);

// Disconnect all observations
observer.disconnect();
```

### 26.4.2 Options (threshold, root, rootMargin)

```javascript
const options = {
  root: null,            // null = viewport
  rootMargin: '0px',     // margin around root
  threshold: 0.5         // 50% visibility triggers callback
};

const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    console.log(`Intersection ratio: ${entry.intersectionRatio}`);
    console.log(`Is intersecting: ${entry.isIntersecting}`);
    console.log(`Bounding rect:`, entry.boundingClientRect);
    console.log(`Intersection rect:`, entry.intersectionRect);
  });
}, options);

observer.observe(document.getElementById('target'));

// Multiple thresholds for granular tracking
const granularObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    const percent = Math.round(entry.intersectionRatio * 100);
    document.getElementById('progress').textContent = `${percent}% visible`;
  });
}, {
  threshold: Array.from({ length: 100 }, (_, i) => i / 100)
});

// Negative rootMargin for earlier triggering
const earlyObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      loadContent(entry.target);
      earlyObserver.unobserve(entry.target);
    }
  });
}, {
  rootMargin: '0px 0px -100px 0px'  // trigger 100px before entering viewport
});
```

### 26.4.3 Use Cases: Lazy Loading

```javascript
// Lazy load images
function setupLazyLoading() {
  const lazyImages = document.querySelectorAll('img[data-src]');

  const imageObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const img = entry.target;
        img.src = img.dataset.src;
        img.removeAttribute('data-src');
        img.classList.add('loaded');
        imageObserver.unobserve(img);
      }
    });
  }, { rootMargin: '200px 0px' });

  lazyImages.forEach(img => imageObserver.observe(img));
}

setupLazyLoading();
```

```html
<img data-src="photo.jpg" alt="Lazy loaded photo" src="placeholder.gif">
<img data-src="banner.jpg" alt="Lazy loaded banner" src="placeholder.gif">
```

### 26.4.4 Use Cases: Infinite Scroll

```javascript
function setupInfiniteScroll() {
  const sentinel = document.getElementById('scroll-sentinel');

  const scrollObserver = new IntersectionObserver(async (entries) => {
    const [entry] = entries;
    if (entry.isIntersecting) {
      scrollObserver.unobserve(sentinel);

      const nextPage = currentPage + 1;
      const data = await fetchPosts(nextPage);

      if (data.length > 0) {
        renderPosts(data);
        currentPage = nextPage;
        scrollObserver.observe(sentinel);
      } else {
        sentinel.textContent = 'No more posts to load.';
      }
    }
  }, { rootMargin: '300px' });

  scrollObserver.observe(sentinel);
}

async function fetchPosts(page) {
  const response = await fetch(`/api/posts?page=${page}&limit=10`);
  return response.json();
}

function renderPosts(posts) {
  const container = document.getElementById('posts');
  posts.forEach(post => {
    const article = document.createElement('article');
    article.innerHTML = `<h3>${post.title}</h3><p>${post.body}</p>`;
    container.appendChild(article);
  });
}

setupInfiniteScroll();
```

### 26.4.5 Use Cases: Scroll Animations

```javascript
function setupScrollAnimations() {
  const animatedElements = document.querySelectorAll('.animate-on-scroll');

  const animObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
      } else {
        entry.target.classList.remove('visible');
      }
    });
  }, { threshold: 0.1 });

  animatedElements.forEach(el => animObserver.observe(el));
}

setupScrollAnimations();
```

```css
.animate-on-scroll {
  opacity: 0;
  transform: translateY(30px);
  transition: opacity 0.6s ease, transform 0.6s ease;
}
.animate-on-scroll.visible {
  opacity: 1;
  transform: translateY(0);
}
```

---

## 26.5 Mutation Observer

The Mutation Observer API watches for changes to the DOM tree, providing a powerful alternative to deprecated DOM mutation events. Before Mutation Observer, developers used events like `DOMNodeInserted` and `DOMSubtreeModified` to detect DOM changes, but these were deprecated because they were synchronous, fired too frequently, and caused performance issues.

Mutation Observer solves these problems by batching changes and delivering them asynchronously. Instead of firing an event for every single DOM modification, it collects all changes and delivers them as a batch to a callback function. This makes it both more efficient and more predictable.

**Common use case:** Mutation Observer is essential when working with dynamically loaded content, third-party widgets, or any scenario where the DOM changes outside your direct control. It lets you react to changes without polling or guessing.

### 26.5.1 Watching DOM Changes

```javascript
// Basic mutation observer
const observer = new MutationObserver((mutations) => {
  mutations.forEach(mutation => {
    console.log('Type:', mutation.type);
    console.log('Added nodes:', mutation.addedNodes.length);
    console.log('Removed nodes:', mutation.removedNodes.length);
    console.log('Target:', mutation.target);
  });
});

// Start observing
const targetNode = document.getElementById('content');
observer.observe(targetNode, {
  childList: true,
  subtree: true
});

// Stop observing
observer.disconnect();

// Get pending mutations
const records = observer.takeRecords();
```

### 26.5.2 Configuration Options

```javascript
const config = {
  childList: true,        // Watch for added/removed child nodes
  attributes: true,       // Watch for attribute changes
  characterData: true,    // Watch for text content changes
  subtree: true,          // Watch all descendants
  attributeOldValue: true,// Record old attribute values
  attributeFilter: ['class', 'id', 'style'] // Only watch specific attributes
};

const observer = new MutationObserver((mutations) => {
  for (const mutation of mutations) {
    switch (mutation.type) {
      case 'childList':
        mutation.addedNodes.forEach(node => {
          if (node.nodeType === Node.ELEMENT_NODE) {
            console.log('Element added:', node.tagName, node.className);
          }
        });
        mutation.removedNodes.forEach(node => {
          if (node.nodeType === Node.ELEMENT_NODE) {
            console.log('Element removed:', node.tagName);
          }
        });
        break;
      case 'attributes':
        console.log(`${mutation.attributeName} changed on`, mutation.target);
        console.log('Old value:', mutation.oldValue);
        console.log('New value:', mutation.target.getAttribute(mutation.attributeName));
        break;
      case 'characterData':
        console.log('Text changed:', mutation.target.data);
        break;
    }
  }
});

observer.observe(document.body, config);
```

### 26.5.3 Use Cases: Dynamic Content

```javascript
// Auto-initialize new elements added to the DOM
function setupAutoInit() {
  const observer = new MutationObserver((mutations) => {
    mutations.forEach(mutation => {
      mutation.addedNodes.forEach(node => {
        if (node.nodeType === Node.ELEMENT_NODE) {
          // Initialize tooltips on new elements
          if (node.matches && node.matches('[data-tooltip]')) {
            initTooltip(node);
          }
          node.querySelectorAll?.('[data-tooltip]').forEach(initTooltip);

          // Initialize lazy images
          if (node.tagName === 'IMG' && node.dataset.src) {
            initLazyImage(node);
          }
          node.querySelectorAll?.('img[data-src]').forEach(initLazyImage);
        }
      });
    });
  });

  observer.observe(document.body, { childList: true, subtree: true });
  return observer;
}

function initTooltip(element) {
  element.addEventListener('mouseenter', (e) => {
    const tooltip = document.createElement('div');
    tooltip.className = 'tooltip';
    tooltip.textContent = e.target.dataset.tooltip;
    document.body.appendChild(tooltip);
  });
  element.addEventListener('mouseleave', () => {
    document.querySelector('.tooltip')?.remove();
  });
}

function initLazyImage(img) {
  img.src = img.dataset.src;
  img.removeAttribute('data-src');
}
```

### 26.5.4 Use Cases: Auto-Save

```javascript
function setupAutoSave(editorSelector) {
  const editor = document.querySelector(editorSelector);
  let saveTimeout = null;

  const observer = new MutationObserver(() => {
    clearTimeout(saveTimeout);
    saveTimeout = setTimeout(() => {
      const content = editor.innerHTML;
      localStorage.setItem('editor-draft', content);
      showSaveIndicator('Draft saved');
    }, 1000);
  });

  observer.observe(editor, {
    childList: true,
    characterData: true,
    subtree: true
  });

  // Restore saved content
  const saved = localStorage.getItem('editor-draft');
  if (saved) editor.innerHTML = saved;
}

function showSaveIndicator(text) {
  const indicator = document.getElementById('save-indicator');
  indicator.textContent = text;
  indicator.classList.add('visible');
  setTimeout(() => indicator.classList.remove('visible'), 2000);
}

setupAutoSave('#editor');
```

---

## 26.6 Canvas API

The Canvas API provides a means for drawing 2D graphics via JavaScript, including shapes, text, images, and animations. The `<canvas>` element creates a drawable region in the document, and you access it through its 2D rendering context (or WebGL context for 3D graphics).

Think of the Canvas API as a digital drawing board: you get a blank canvas and a set of drawing primitives (rectangles, arcs, lines, text). You draw on it by calling methods on the 2D context object, which accumulates drawing commands. The canvas retains its pixels until you clear them -- there is no automatic cleanup.

**Important distinction:** Canvas is pixel-based (rasterized), not vector-based. Once you draw something on a canvas, you cannot "move" or "edit" it as an object. To change what is drawn, you must clear the canvas and redraw everything. This is different from SVG, where each element is a DOM object that can be manipulated independently. For complex, interactive graphics, SVG may be a better choice. For animations, games, and pixel-level manipulation, Canvas is ideal.

### 26.6.1 2D Drawing Context

```javascript
// Get canvas and context
const canvas = document.getElementById('myCanvas');
const ctx = canvas.getContext('2d');

// Set canvas dimensions
canvas.width = 800;
canvas.height = 600;

// Fill color and stroke color
ctx.fillStyle = '#3498db';
ctx.strokeStyle = '#2c3e50';
ctx.lineWidth = 2;

// Fill a rectangle
ctx.fillRect(50, 50, 200, 100);

// Stroke a rectangle
ctx.strokeRect(300, 50, 200, 100);

// Clear a rectangular area
ctx.clearRect(60, 60, 50, 30);
```

### 26.6.2 Shapes: Rectangles, Arcs, Paths

```javascript
const canvas = document.getElementById('myCanvas');
const ctx = canvas.getContext('2d');

// Rounded rectangle
function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
}

ctx.fillStyle = '#e74c3c';
ctx.strokeStyle = '#c0392b';
roundRect(ctx, 50, 50, 200, 100, 15);

// Circle
ctx.beginPath();
ctx.arc(400, 100, 50, 0, Math.PI * 2);
ctx.fillStyle = '#2ecc71';
ctx.fill();
ctx.stroke();

// Ellipse
ctx.beginPath();
ctx.ellipse(200, 300, 100, 50, 0, 0, Math.PI * 2);
ctx.fillStyle = '#9b59b6';
ctx.fill();

// Triangle using path
ctx.beginPath();
ctx.moveTo(400, 250);
ctx.lineTo(500, 350);
ctx.lineTo(300, 350);
ctx.closePath();
ctx.fillStyle = '#f39c12';
ctx.fill();
ctx.stroke();

// Line
ctx.beginPath();
ctx.moveTo(50, 400);
ctx.lineTo(750, 400);
ctx.strokeStyle = '#34495e';
ctx.lineWidth = 3;
ctx.stroke();

// Bezier curve
ctx.beginPath();
ctx.moveTo(50, 500);
ctx.bezierCurveTo(200, 400, 400, 600, 750, 500);
ctx.strokeStyle = '#1abc9c';
ctx.lineWidth = 2;
ctx.stroke();
```

### 26.6.3 Text Rendering

```javascript
const canvas = document.getElementById('myCanvas');
const ctx = canvas.getContext('2d');

// Set font
ctx.font = 'bold 36px Arial, sans-serif';
ctx.fillStyle = '#2c3e50';
ctx.textAlign = 'center';
ctx.textBaseline = 'middle';

// Fill text
ctx.fillText('Hello Canvas!', canvas.width / 2, 50);

// Stroke text (outline)
ctx.strokeStyle = '#e74c3c';
ctx.lineWidth = 1;
ctx.strokeText('Outlined Text', canvas.width / 2, 100);

// Different alignments
ctx.textAlign = 'left';
ctx.fillText('Left aligned', 50, 150);

ctx.textAlign = 'right';
ctx.fillText('Right aligned', canvas.width - 50, 150);

ctx.textAlign = 'center';
ctx.fillText('Center aligned', canvas.width / 2, 150);

// Measure text
const metrics = ctx.measureText('Hello World');
console.log('Text width:', metrics.width);
console.log('Actual bounding box:', metrics.actualBoundingBoxRight);

// Word wrap helper
function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';

  for (let i = 0; i < words.length; i++) {
    const testLine = line + words[i] + ' ';
    const metrics = ctx.measureText(testLine);
    if (metrics.width > maxWidth && i > 0) {
      ctx.fillText(line.trim(), x, y);
      line = words[i] + ' ';
      y += lineHeight;
    } else {
      line = testLine;
    }
  }
  ctx.fillText(line.trim(), x, y);
}

ctx.font = '16px Arial';
wrapText(ctx, 'This is a long paragraph that will be wrapped across multiple lines when it exceeds the maximum width.', 50, 250, 300, 24);
```

### 26.6.4 Images on Canvas

```javascript
const canvas = document.getElementById('myCanvas');
const ctx = canvas.getContext('2d');

// Draw image from URL
const img = new Image();
img.crossOrigin = 'anonymous';
img.onload = () => {
  // Draw full image
  ctx.drawImage(img, 0, 0);

  // Draw scaled image
  ctx.drawImage(img, 200, 0, 150, 150);

  // Draw cropped region (sx, sy, sw, sh, dx, dy, dw, dh)
  ctx.drawImage(img, 100, 100, 200, 200, 400, 0, 150, 150);
};
img.src = 'https://example.com/photo.jpg';

// Draw canvas as image
function canvasToImage() {
  const dataUrl = canvas.toDataURL('image/png');
  const imgElement = document.createElement('img');
  imgElement.src = dataUrl;
  document.body.appendChild(imgElement);
}

// Get pixel data
function getPixelColor(x, y) {
  const imageData = ctx.getImageData(x, y, 1, 1);
  const [r, g, b, a] = imageData.data;
  return `rgba(${r}, ${g}, ${b}, ${a / 255})`;
}

// Invert image colors
function invertColors() {
  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  for (let i = 0; i < imageData.data.length; i += 4) {
    imageData.data[i] = 255 - imageData.data[i];       // R
    imageData.data[i + 1] = 255 - imageData.data[i + 1]; // G
    imageData.data[i + 2] = 255 - imageData.data[i + 2]; // B
  }
  ctx.putImageData(imageData, 0, 0);
}
```

### 26.6.5 Canvas Animations

```javascript
const canvas = document.getElementById('myCanvas');
const ctx = canvas.getContext('2d');
canvas.width = 800;
canvas.height = 600;

// Bouncing ball animation
let ball = { x: 100, y: 100, vx: 4, vy: 3, radius: 20, color: '#e74c3c' };

function animateBall() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Update position
  ball.x += ball.vx;
  ball.y += ball.vy;

  // Bounce off walls
  if (ball.x + ball.radius > canvas.width || ball.x - ball.radius < 0) {
    ball.vx *= -1;
  }
  if (ball.y + ball.radius > canvas.height || ball.y - ball.radius < 0) {
    ball.vy *= -1;
  }

  // Draw ball
  ctx.beginPath();
  ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
  ctx.fillStyle = ball.color;
  ctx.fill();
  ctx.closePath();

  requestAnimationFrame(animateBall);
}

animateBall();

// Spinning shape animation
let angle = 0;

function animateShape() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.save();
  ctx.translate(400, 300);
  ctx.rotate(angle);
  ctx.fillStyle = '#3498db';
  ctx.fillRect(-50, -50, 100, 100);
  ctx.restore();

  angle += 0.02;
  requestAnimationFrame(animateShape);
}

// Particle system
class Particle {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.vx = (Math.random() - 0.5) * 4;
    this.vy = (Math.random() - 0.5) * 4;
    this.life = 1;
    this.decay = Math.random() * 0.02 + 0.01;
    this.size = Math.random() * 5 + 2;
    this.color = `hsl(${Math.random() * 360}, 80%, 60%)`;
  }

  update() {
    this.x += this.vx;
    this.y += this.vy;
    this.life -= this.decay;
  }

  draw(ctx) {
    ctx.globalAlpha = this.life;
    ctx.fillStyle = this.color;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
    ctx.fill();
  }
}

let particles = [];

canvas.addEventListener('click', (e) => {
  for (let i = 0; i < 20; i++) {
    particles.push(new Particle(e.offsetX, e.offsetY));
  }
});

function animateParticles() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  particles = particles.filter(p => p.life > 0);
  particles.forEach(p => {
    p.update();
    p.draw(ctx);
  });

  ctx.globalAlpha = 1;
  requestAnimationFrame(animateParticles);
}

animateParticles();
```

---

## 26.7 Notification API

The Notification API allows web applications to send desktop notifications to the user with their permission. These are system-level notifications that appear outside the browser window -- they can appear in the OS notification center, as toast messages, or as alert banners, depending on the operating system.

**Permission model:** Like Geolocation, notifications require explicit user permission. The browser will prompt the user the first time you request permission. Once granted, you can send notifications until the user revokes permission. If the user denies permission, you cannot request it again on most browsers -- the user must manually enable it in browser settings.

**Common mistake:** Do not request notification permission immediately when the page loads. The user has no context for why you are asking, and is likely to deny. Instead, request permission at a meaningful moment -- for example, when the user clicks a "Subscribe to notifications" button.

### 26.7.1 Requesting Permission

```javascript
// Check current permission status
if (Notification.permission === 'granted') {
  console.log('Notifications already permitted');
} else if (Notification.permission !== 'denied') {
  Notification.requestPermission().then(permission => {
    console.log('Permission result:', permission);
  });
} else {
  console.log('Notifications are blocked. User must enable in browser settings.');
}

// Async/await version
async function requestNotificationPermission() {
  if (!('Notification' in window)) {
    console.log('Browser does not support notifications');
    return false;
  }

  if (Notification.permission === 'granted') {
    return true;
  }

  const permission = await Notification.requestPermission();
  return permission === 'granted';
}
```

### 26.7.2 Creating Notifications

```javascript
// Simple notification
function showNotification(title, body) {
  if (Notification.permission === 'granted') {
    new Notification(title, { body: body });
  }
}

showNotification('Hello!', 'This is a simple notification.');

// With all options
function showRichNotification() {
  const notification = new Notification('New Message', {
    body: 'You have a new message from Alice.',
    icon: '/images/icon-192x192.png',
    badge: '/images/badge-72x72.png',
    image: '/images/message-preview.jpg',
    tag: 'message-123',
    renotify: true,
    requireInteraction: false,
    silent: false,
    timestamp: Date.now(),
    vibrate: [200, 100, 200]
  });

  notification.onclick = () => {
    window.focus();
    notification.close();
  };

  notification.onclose = () => {
    console.log('Notification closed');
  };

  notification.onerror = (error) => {
    console.error('Notification error:', error);
  };
}
```

### 26.7.3 Notification with Service Worker

```javascript
// Using service worker for notifications
async function showServiceWorkerNotification(title, body, url) {
  const registration = await navigator.serviceWorker.ready;

  registration.showNotification(title, {
    body: body,
    icon: '/images/icon.png',
    badge: '/images/badge.png',
    tag: 'sw-notification',
    actions: [
      { action: 'open', title: 'Open', icon: '/images/open-icon.png' },
      { action: 'dismiss', title: 'Dismiss', icon: '/images/dismiss-icon.png' }
    ],
    data: { url: url }
  });
}

// Handle notification clicks in service worker
self.addEventListener('notificationclick', (event) => {
  event.notification.close();

  if (event.action === 'open') {
    event.waitUntil(
      clients.openWindow(event.notification.data.url)
    );
  }
});

// Periodic notifications with periodic sync
async function registerPeriodicNotifications() {
  const registration = await navigator.serviceWorker.ready;
  await registration.periodicSync.register('content-sync', {
    minInterval: 60 * 60 * 1000 // 1 hour
  });
}
```

---

## 26.8 Clipboard API

The Clipboard API provides methods to read from and write to the system clipboard, replacing the deprecated `document.execCommand('copy')` approach. The modern API is Promise-based, cleaner, and supports rich content (HTML, images) in addition to plain text.

**Security model:** Clipboard access is restricted for security reasons. Writing to the clipboard requires a user gesture (like a click), and reading from it requires explicit user permission. This prevents malicious websites from silently copying data from the clipboard or overwriting clipboard content without the user's knowledge.

**Gotcha:** The `navigator.clipboard` API is only available in secure contexts (HTTPS). If you are testing on `http://localhost`, it may work, but on a production site served over HTTP, the clipboard API will be unavailable.

### 26.8.1 Writing to Clipboard

```javascript
// Copy text to clipboard
async function copyToClipboard(text) {
  try {
    await navigator.clipboard.writeText(text);
    console.log('Text copied successfully');
    return true;
  } catch (error) {
    console.error('Failed to copy:', error);
    return false;
  }
}

// Copy with fallback for older browsers
async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Fallback using execCommand
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const success = document.execCommand('copy');
    document.body.removeChild(textarea);
    return success;
  }
}

// Copy button implementation
document.getElementById('copyBtn').addEventListener('click', async () => {
  const text = document.getElementById('code-block').textContent;
  const success = await copyText(text);

  const btn = document.getElementById('copyBtn');
  btn.textContent = success ? 'Copied!' : 'Failed';
  setTimeout(() => { btn.textContent = 'Copy'; }, 2000);
});

// Copy rich content
async function copyRichText(html, plainText) {
  const blob = new Blob([html], { type: 'text/html' });
  const textBlob = new Blob([plainText], { type: 'text/plain' });

  const item = new ClipboardItem({
    'text/html': blob,
    'text/plain': textBlob
  });

  await navigator.clipboard.write([item]);
}
```

### 26.8.2 Reading from Clipboard

```javascript
// Read text from clipboard
async function readFromClipboard() {
  try {
    const text = await navigator.clipboard.readText();
    console.log('Clipboard content:', text);
    return text;
  } catch (error) {
    console.error('Failed to read clipboard:', error);
    return null;
  }
}

// Read rich content
async function readRichClipboard() {
  try {
    const items = await navigator.clipboard.read();

    for (const item of items) {
      if (item.types.includes('text/html')) {
        const htmlBlob = await item.getType('text/html');
        const html = await htmlBlob.text();
        console.log('HTML content:', html);
      }
      if (item.types.includes('text/plain')) {
        const textBlob = await item.getType('text/plain');
        const text = await textBlob.text();
        console.log('Plain text:', text);
      }
    }
  } catch (error) {
    console.error('Failed to read clipboard:', error);
  }
}
```

### 26.8.3 Handling Paste Events

```javascript
// Handle paste events
document.getElementById('editor').addEventListener('paste', async (event) => {
  event.preventDefault();

  const items = event.clipboardData.items;

  for (const item of items) {
    if (item.type.startsWith('image/')) {
      const imageFile = item.getAsFile();
      const imageUrl = URL.createObjectURL(imageFile);
      insertImage(imageUrl);
    } else if (item.type === 'text/html') {
      const html = event.clipboardData.getData('text/html');
      insertFormattedText(html);
    } else if (item.type === 'text/plain') {
      const text = event.clipboardData.getData('text/plain');
      insertPlainText(text);
    }
  }
});

function insertImage(url) {
  const img = document.createElement('img');
  img.src = url;
  document.getElementById('editor').appendChild(img);
}

function insertFormattedText(html) {
  document.getElementById('editor').innerHTML += html;
}

function insertPlainText(text) {
  const editor = document.getElementById('editor');
  editor.innerHTML += text.replace(/\n/g, '<br>');
}

// Paste as plain text only
document.getElementById('plain-editor').addEventListener('paste', (event) => {
  event.preventDefault();
  const text = event.clipboardData.getData('text/plain');
  document.execCommand('insertText', false, text);
});
```

---

## 26.9 History API

The History API allows manipulation of the browser session history, enabling SPA-style navigation without page reloads. In traditional web applications, clicking a link causes a full page reload. In single-page applications (SPAs), the content is dynamically replaced using JavaScript, and the History API updates the browser's URL bar to reflect the current "page" without actually navigating.

**Why the URL matters:** Even in SPAs, users expect URLs to change when they navigate. They expect the back button to work, they want to share links to specific pages, and they want the URL to reflect the current view. The History API makes all of this possible by giving you control over the browser's history stack and URL.

The two key methods are `pushState()` (add a new entry to the history stack) and `replaceState()` (replace the current entry). Both update the URL without triggering a page reload. The `popstate` event fires when the user clicks the back/forward buttons, allowing you to respond to navigation.

### 26.9.1 pushState and replaceState

```javascript
// pushState - adds a new entry to the history stack
history.pushState(
  { page: 'home', userId: 123 },  // state object
  'Home',                          // title (mostly ignored by browsers)
  '/home'                          // URL
);

// replaceState - replaces current entry (no new history entry)
history.replaceState(
  { page: 'settings' },
  'Settings',
  '/settings'
);

// Read current state
console.log(history.state); // { page: 'settings' }

// Get current URL
console.log(window.location.pathname); // "/settings"
```

### 26.9.2 popstate Event

```javascript
// Listen for back/forward navigation
window.addEventListener('popstate', (event) => {
  const state = event.state;
  if (state) {
    console.log('Navigated to:', state.page);
    renderPage(state.page);
  }
});

function renderPage(page) {
  const content = document.getElementById('content');
  switch (page) {
    case 'home':
      content.innerHTML = '<h1>Home Page</h1>';
      break;
    case 'about':
      content.innerHTML = '<h1>About Page</h1>';
      break;
    case 'settings':
      content.innerHTML = '<h1>Settings Page</h1>';
      break;
  }
}
```

### 26.9.3 SPA Router Implementation

```javascript
class Router {
  constructor() {
    this.routes = new Map();
    this.currentRoute = null;

    window.addEventListener('popstate', () => this.handleRoute());

    document.addEventListener('click', (e) => {
      const link = e.target.closest('a[data-link]');
      if (link) {
        e.preventDefault();
        this.navigate(link.getAttribute('href'));
      }
    });
  }

  addRoute(path, handler) {
    this.routes.set(path, handler);
    return this;
  }

  navigate(url) {
    history.pushState({ url }, '', url);
    this.handleRoute();
  }

  handleRoute() {
    const path = window.location.pathname;
    const handler = this.routes.get(path);

    if (handler) {
      handler();
    } else {
      this.routes.get('*')?.(); // default/fallback route
    }
  }

  start() {
    this.handleRoute();
  }
}

// Usage
const router = new Router();

router
  .addRoute('/', () => {
    document.getElementById('app').innerHTML = '<h1>Home</h1><p>Welcome!</p>';
  })
  .addRoute('/about', () => {
    document.getElementById('app').innerHTML = '<h1>About</h1><p>About us page.</p>';
  })
  .addRoute('/contact', () => {
    document.getElementById('app').innerHTML = '<h1>Contact</h1><p>Get in touch.</p>';
  })
  .addRoute('*', () => {
    document.getElementById('app').innerHTML = '<h1>404</h1><p>Page not found.</p>';
  });

router.start();

// Navigation links
document.getElementById('nav').innerHTML = `
  <a href="/" data-link>Home</a>
  <a href="/about" data-link>About</a>
  <a href="/contact" data-link>Contact</a>
`;
```

---

## 26.10 Web Animations API

The Web Animations API provides a way to animate elements using JavaScript, bridging the gap between CSS animations and JavaScript-based animation libraries. It gives you the control of JavaScript-based animation with the performance benefits of CSS animations (animations run off the main thread when possible).

**Why use Web Animations over CSS animations:** CSS animations are defined in stylesheets and are hard to control dynamically. You cannot easily pause, reverse, or seek a CSS animation from JavaScript. The Web Animations API gives you full programmatic control: you can play, pause, reverse, change speed, seek to a specific point, and chain animations together using Promises.

**Why use Web Animations over JavaScript libraries:** Libraries like jQuery animate or GSAP are powerful but add file size. The Web Animations API is built into the browser, requires no dependencies, and runs on the compositor thread (when only animating opacity or transform), which means it does not block the main thread.

### 26.10.1 element.animate()

```javascript
// Basic animation
const element = document.getElementById('my-element');

element.animate([
  { transform: 'translateY(0)', opacity: 1 },
  { transform: 'translateY(-50px)', opacity: 0 }
], {
  duration: 1000,
  easing: 'ease-in-out'
});

// Multiple properties
element.animate([
  { transform: 'scale(1) rotate(0deg)', backgroundColor: '#3498db' },
  { transform: 'scale(1.5) rotate(180deg)', backgroundColor: '#e74c3c' },
  { transform: 'scale(1) rotate(360deg)', backgroundColor: '#2ecc71' }
], {
  duration: 2000,
  iterations: Infinity,
  direction: 'alternate'
});

// Staggered animations
const items = document.querySelectorAll('.list-item');
items.forEach((item, index) => {
  item.animate([
    { opacity: 0, transform: 'translateX(-20px)' },
    { opacity: 1, transform: 'translateX(0)' }
  ], {
    duration: 500,
    delay: index * 100,
    fill: 'forwards'
  });
});
```

### 26.10.2 Keyframes and Options

```javascript
// Keyframes as arrays
const keyframes = [
  { offset: 0, transform: 'scale(0)', opacity: 0 },
  { offset: 0.5, transform: 'scale(1.2)', opacity: 1 },
  { offset: 1, transform: 'scale(1)', opacity: 1 }
];

// Full options
const options = {
  duration: 1000,           // ms
  easing: 'cubic-bezier(0.68, -0.55, 0.27, 1.55)',
  fill: 'forwards',         // 'none' | 'forwards' | 'backwards' | 'both'
  iterations: 3,            // number or Infinity
  direction: 'alternate',   // 'normal' | 'reverse' | 'alternate' | 'alternate-reverse'
  delay: 200,               // ms
  playbackRate: 1,          // speed multiplier
  iterationStart: 0         // start at this fraction of the iteration
};

const animation = element.animate(keyframes, options);

// Easing presets
element.animate([
  { transform: 'translateX(0)' },
  { transform: 'translateX(200px)' }
], { duration: 1000, easing: 'ease-in-out' });

// Custom cubic bezier
element.animate([
  { transform: 'scale(0.8)' },
  { transform: 'scale(1.2)' }
], { duration: 500, easing: 'cubic-bezier(0.34, 1.56, 0.64, 1)' });

// Steps easing
element.animate([
  { opacity: 0 },
  { opacity: 1 }
], { duration: 1000, easing: 'steps(5, end)' });
```

### 26.10.3 Animation Control

```javascript
const animation = element.animate([
  { transform: 'translateX(0)', backgroundColor: '#3498db' },
  { transform: 'translateX(300px)', backgroundColor: '#e74c3c' }
], {
  duration: 2000,
  fill: 'forwards'
});

// Control methods
document.getElementById('play').addEventListener('click', () => animation.play());
document.getElementById('pause').addEventListener('click', () => animation.pause());
document.getElementById('reverse').addEventListener('click', () => animation.reverse());
document.getElementById('cancel').addEventListener('click', () => animation.cancel());
document.getElementById('finish').addEventListener('click', () => animation.finish());

// Playback rate
document.getElementById('speed-up').addEventListener('click', () => {
  animation.playbackRate *= 2;
});
document.getElementById('slow-down').addEventListener('click', () => {
  animation.playbackRate /= 2;
});

// Seek to specific time
document.getElementById('seek').addEventListener('input', (e) => {
  const time = (e.target.value / 100) * animation.effect.getTiming().duration;
  animation.currentTime = time;
});

// Get current time and progress
setInterval(() => {
  const currentTime = animation.currentTime;
  const duration = animation.effect.getTiming().duration;
  const progress = currentTime / duration;
  document.getElementById('progress').style.width = `${progress * 100}%`;
}, 100);

// Animation events
animation.addEventListener('play', () => console.log('Animation started'));
animation.addEventListener('pause', () => console.log('Animation paused'));
animation.addEventListener('finish', () => console.log('Animation finished'));
animation.addEventListener('cancel', () => console.log('Animation cancelled'));
animation.addEventListener('remove', () => console.log('Animation removed'));

// Commit styles (apply final state to element)
animation.commitStyles();

// Check animation state
console.log('Play state:', animation.playState); // running, paused, finished, idle, finished
console.log('Playback rate:', animation.playbackRate);
console.log('Current time:', animation.currentTime);
```

### 26.10.4 Complex Animation Sequences

```javascript
// Chain animations using promises
async function animateSequence(element) {
  await element.animate([
    { opacity: 0, transform: 'translateY(-20px)' },
    { opacity: 1, transform: 'translateY(0)' }
  ], { duration: 500, fill: 'forwards' }).finished;

  await element.animate([
    { transform: 'scale(1)' },
    { transform: 'scale(1.1)' },
    { transform: 'scale(1)' }
  ], { duration: 300 }).finished;

  await element.animate([
    { transform: 'translateX(0)' },
    { transform: 'translateX(20px)' },
    { transform: 'translateX(0)' }
  ], { duration: 400 }).finished;
}

// Group animations
function animateGroup(elements) {
  return Promise.all(
    elements.map((el, i) =>
      el.animate([
        { opacity: 0, transform: 'scale(0.5)' },
        { opacity: 1, transform: 'scale(1)' }
      ], {
        duration: 400,
        delay: i * 80,
        fill: 'forwards'
      }).finished
    )
  );
}

// Scroll-linked animation
function setupScrollAnimation() {
  const element = document.getElementById('scroll-animated');
  const scrollHeight = document.body.scrollHeight - window.innerHeight;

  const animation = element.animate([
    { transform: 'translateX(0) rotate(0deg)', offset: 0 },
    { transform: 'translateX(50vw) rotate(180deg)', offset: 0.5 },
    { transform: 'translateX(0) rotate(360deg)', offset: 1 }
  ], {
    duration: 1000,
    fill: 'forwards'
  });

  window.addEventListener('scroll', () => {
    const scrollTop = window.scrollY;
    const progress = scrollTop / scrollHeight;
    animation.currentTime = progress * 1000;
  });
}

setupScrollAnimation();

// Get all animations on an element
const allAnimations = element.getAnimations();
console.log('Active animations:', allAnimations.length);
```

---

## Summary

Browser Web APIs extend JavaScript capabilities far beyond the language itself:

- **Web Storage**: Persistent and session-based client-side data storage
- **Fetch API**: Modern HTTP requests with promises and async/await
- **Geolocation**: Access user location (with permission)
- **Intersection Observer**: Efficient element visibility detection for lazy loading and infinite scroll
- **Mutation Observer**: Watch for DOM changes without polling
- **Canvas API**: 2D and 3D graphics rendering
- **Notification API**: Desktop notifications from web applications
- **Clipboard API**: Read and write system clipboard
- **History API**: SPA navigation without page reloads
- **Web Animations API**: Performant JavaScript-driven animations

### Actionable Takeaways

1. **Always handle errors** when using Web APIs -- most API calls can fail due to permissions, network issues, or browser limitations
2. **Feature-detect before using** an API: check if it exists (`if ('geolocation' in navigator)`) before calling it
3. **Respect user permissions** -- request Geolocation, Notification, and Clipboard access at meaningful moments, not on page load
4. **Use `try/catch`** with localStorage to handle quota exceeded errors
5. **Prefer Intersection Observer** over scroll event listeners for visibility detection -- it is significantly more performant
6. **Prefer Mutation Observer** over polling or DOM mutation events for detecting dynamic content changes
7. **Use `async/await`** with Fetch for cleaner, more readable asynchronous code
8. **Check `response.ok`** after every Fetch call -- Fetch does not reject on 4xx/5xx status codes
9. **Use `JSON.stringify()`** when storing objects in localStorage, and always wrap `JSON.parse()` in try/catch
10. **Understand the security model** -- most Web APIs operate in a sandboxed environment with strict origin policies

These APIs, combined with modern JavaScript patterns, enable building rich, interactive web applications that rival native desktop and mobile experiences. Each API is designed with security in mind, typically requiring user permission or operating within sandboxed environments to protect user privacy and safety.

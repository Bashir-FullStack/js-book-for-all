# Chapter 33: JSON, APIs & Data Handling

JavaScript applications rarely exist in isolation. They fetch data from servers, send user input to backends, and transform information between formats. This chapter covers everything you need to handle data fluently—from parsing JSON to building resilient API clients.

---

## 33.1 JSON Deep Dive

JSON (JavaScript Object Notation) is the lingua franca of web APIs. Most developers know `JSON.parse` and `JSON.stringify`, but there is more depth here than you might expect.

**Why JSON matters:** JSON is the standard format for data exchange between JavaScript clients and servers. Understanding its quirks — like type coercion during parsing, the inability to handle Dates and circular references natively, and the performance implications of large payloads — is essential for building reliable applications.

### JSON.parse with Reviver

The reviver function lets you transform values during parsing. It receives each key-value pair and can modify, replace, or remove values. The reviver is called bottom-up: nested values are processed before their parent objects, which lets you transform leaf values and have the results propagate upward.

```javascript
const json = '{"name":"Alice","dob":"1990-05-15","scores":[95,87,92]}';

const parsed = JSON.parse(json, (key, value) => {
  if (key === 'dob') return new Date(value);
  if (key === 'scores') return value.reduce((a, b) => a + b, 0) / value.length;
  return value;
});

console.log(parsed); 
// { name: 'Alice', dob: 1990-05-15T00:00:00.000Z, scores: 91.33 }
```

**Transforming nested objects:**

```javascript
const apiResponse = '{"users":[{"id":1,"created":"2024-01-10"},{"id":2,"created":"2024-03-22"}],"meta":{"total":2}}';

const result = JSON.parse(apiResponse, (key, value) => {
  if (key === 'created') return new Date(value);
  if (key === 'id') return String(value);
  return value;
});

console.log(result.users[0].id); // "1" (string, not number)
console.log(result.users[0].created instanceof Date); // true
```

**Returning `undefined` to remove keys:**

```javascript
const raw = '{"name":"Bob","password":"secret123","age":30}';

const sanitized = JSON.parse(raw, (key, value) => {
  if (key === 'password') return undefined;
  return value;
});

console.log(sanitized); // { name: 'Bob', age: 30 }
```


### JSON.stringify with Replacer and Space

The replacer parameter controls which values are serialized and how they are transformed. The space parameter controls formatting. Understanding these parameters is important because:
- The replacer lets you filter out sensitive fields (like passwords) before they leave the client
- The space parameter makes output human-readable for debugging but increases payload size for production
- Function values and `undefined` are silently dropped by default — this can cause subtle bugs if you expect them to be preserved

```javascript
const user = {
  name: 'Alice',
  email: 'alice@example.com',
  password: 'hunter2',
  age: 30,
  settings: { theme: 'dark', lang: 'en' }
};

// Array replacer — only include listed keys
const safe = JSON.stringify(user, ['name', 'email', 'settings'], 2);
console.log(safe);
// {
//   "name": "Alice",
//   "email": "alice@example.com",
//   "settings": {
//     "theme": "dark",
//     "lang": "en"
//   }
// }
```

```javascript
// Function replacer — transform during serialization
const formatted = JSON.stringify(user, (key, value) => {
  if (key === 'password') return '[REDACTED]';
  if (key === 'email') return value.toLowerCase();
  return value;
}, 2);

console.log(formatted);
// {
//   "name": "Alice",
//   "email": "alice@example.com",
//   "password": "[REDACTED]",
//   ...
// }
```

**Formatting with tabs:**

```javascript
const data = { a: 1, b: [2, 3], c: { nested: true } };

console.log(JSON.stringify(data));       // {"a":1,"b":[2,3],"c":{"nested":true}}
console.log(JSON.stringify(data, null)); // same as above
console.log(JSON.stringify(data, null, '\t'));
// {
//   "a": 1,
//   "b": [2, 3],
//   "c": {
//     "nested": true
//   }
// }
console.log(JSON.stringify(data, null, 4));
// { same but 4-space indent }
```

### Circular Reference Handling

JSON.stringify throws a `TypeError` on circular references. This is because JSON is a tree format — it cannot represent cycles. Circular references commonly occur with tree structures (parent-child relationships) or when objects reference each other. There are several strategies to handle them.

**Why this happens:** JSON is a directed acyclic graph format. If object A references B and B references A, there is no way to represent this without a cycle, which JSON does not support.

```javascript
// Strategy 1: Detect and remove circular refs
function stringifySafe(obj, indent) {
  const seen = new WeakSet();
  return JSON.stringify(obj, (key, value) => {
    if (typeof value === 'object' && value !== null) {
      if (seen.has(value)) return '[Circular]';
      seen.add(value);
    }
    return value;
  }, indent);
}

const a = { name: 'parent' };
const b = { name: 'child', parent: a };
a.child = b; // circular!

console.log(stringifySafe(a, 2));
// {
//   "name": "parent",
//   "child": {
//     "name": "child",
//     "parent": {
//       "name": "parent",
//       "child": "[Circular]"
//     }
//   }
// }
```

```javascript
// Strategy 2: Use a library-style replacer with path tracking
function stringifyWithPath(obj) {
  const path = [];
  const seen = new WeakSet();

  return JSON.stringify(obj, function (key, value) {
    if (key) path.push(key);
    if (typeof value === 'object' && value !== null) {
      if (seen.has(value)) {
        const cyclePath = [...path].reverse().join('.');
        return `[Circular: ${cyclePath}]`;
      }
      seen.add(value);
    }
    return value;
  }, 2);
}

const obj = { a: { b: {} } };
obj.a.b.a = obj.a;

console.log(stringifyWithPath(obj));
```

### toJSON Method

Objects can define a custom `toJSON` method that controls their serialization.

```javascript
class Money {
  constructor(amount, currency) {
    this.amount = amount;
    this.currency = currency;
    this.timestamp = new Date();
  }

  toJSON() {
    return {
      display: `${this.currency} ${this.amount.toFixed(2)}`,
      amount: this.amount,
      currency: this.currency
    };
  }

  static fromJSON(json) {
    return new Money(json.amount, json.currency);
  }
}

const price = new Money(29.99, 'USD');
const serialized = JSON.stringify(price, null, 2);
console.log(serialized);
// {
//   "display": "USD 29.99",
//   "amount": 29.99,
//   "currency": "USD"
// }

const restored = Money.fromJSON(JSON.parse(serialized));
console.log(restored instanceof Money); // true
```

```javascript
// Date.toJSON returns ISO string by default
const date = new Date('2024-06-15T10:30:00Z');
console.log(JSON.stringify(date)); // "2024-06-15T10:30:00.000Z"
```

### JSON Performance

Parsing large JSON can be slow. Here are benchmarks and tips.

```javascript
// Benchmarking JSON operations
function bench(label, fn, iterations = 10000) {
  const start = performance.now();
  for (let i = 0; i < iterations; i++) fn();
  const elapsed = performance.now() - start;
  console.log(`${label}: ${elapsed.toFixed(2)}ms (${iterations} iterations)`);
}

const largeArray = Array.from({ length: 10000 }, (_, i) => ({
  id: i,
  name: `User ${i}`,
  email: `user${i}@example.com`,
  active: i % 2 === 0
}));

const jsonStr = JSON.stringify(largeArray);

bench('JSON.parse', () => JSON.parse(jsonStr));
bench('JSON.stringify', () => JSON.parse(jsonStr));
bench('Manual copy', () => {
  const data = JSON.parse(jsonStr);
  return data.map(item => ({ ...item }));
});
```

**Streaming approach for huge payloads:**

```javascript
// Using a web worker for JSON parsing (avoids blocking main thread)
function parseInBackground(jsonString) {
  return new Promise((resolve, reject) => {
    const blob = new Blob([`
      self.onmessage = function(e) {
        try {
          const result = JSON.parse(e.data);
          self.postMessage({ success: true, data: result });
        } catch (err) {
          self.postMessage({ success: false, error: err.message });
        }
      };
    `], { type: 'application/javascript' });

    const url = URL.createObjectURL(blob);
    const worker = new Worker(url);
    URL.revokeObjectURL(url);

    worker.onmessage = (e) => {
      worker.terminate();
      if (e.data.success) resolve(e.data.data);
      else reject(new Error(e.data.error));
    };

    worker.onerror = (err) => {
      worker.terminate();
      reject(err);
    };

    worker.postMessage(jsonString);
  });
}

// Usage
const hugeData = JSON.stringify(Array.from({ length: 50000 }, (_, i) => ({ id: i })));
parseInBackground(hugeData).then(data => console.log(`Parsed ${data.length} items`));
```

### JSON Schema Basics

JSON Schema describes the structure and constraints of JSON data.

```javascript
const userSchema = {
  type: 'object',
  required: ['name', 'email'],
  properties: {
    name: { type: 'string', minLength: 1, maxLength: 100 },
    email: { type: 'string', format: 'email' },
    age: { type: 'integer', minimum: 0, maximum: 150 },
    role: { type: 'string', enum: ['admin', 'editor', 'viewer'] },
    tags: {
      type: 'array',
      items: { type: 'string' },
      uniqueItems: true
    }
  },
  additionalProperties: false
};

function validateSchema(schema, data) {
  const errors = [];

  if (schema.type === 'object') {
    if (schema.required) {
      for (const key of schema.required) {
        if (!(key in data)) errors.push(`Missing required: ${key}`);
      }
    }
    for (const [key, propSchema] of Object.entries(schema.properties || {})) {
      if (key in data) {
        const value = data[key];
        if (propSchema.type === 'string' && typeof value !== 'string') {
          errors.push(`${key} must be a string`);
        }
        if (propSchema.type === 'integer' && (!Number.isInteger(value))) {
          errors.push(`${key} must be an integer`);
        }
        if (propSchema.enum && !propSchema.enum.includes(value)) {
          errors.push(`${key} must be one of: ${propSchema.enum.join(', ')}`);
        }
        if (propSchema.minimum !== undefined && value < propSchema.minimum) {
          errors.push(`${key} must be >= ${propSchema.minimum}`);
        }
        if (propSchema.maximum !== undefined && value > propSchema.maximum) {
          errors.push(`${key} must be <= ${propSchema.maximum}`);
        }
      }
    }
  }

  return errors;
}

// Valid
console.log(validateSchema(userSchema, {
  name: 'Alice', email: 'alice@example.com', age: 30, role: 'admin'
})); // []

// Invalid
console.log(validateSchema(userSchema, {
  name: '', email: 'not-an-email', age: -5, role: 'superadmin'
}));
// [ 'name must be a string', 'age must be an integer', 'role must be one of: admin, editor, viewer' ]
```

---

## 33.2 Fetch API Complete Guide

The `fetch` API is the modern way to make HTTP requests in the browser and Node.js (18+). It replaced XMLHttpRequest because it uses Promises (works with async/await), has a cleaner API, and supports streaming responses.

**Key difference from XMLHttpRequest:** Fetch does not reject on HTTP error status codes (404, 500, etc.). It only rejects on network failures. This means you must always check `response.ok` or `response.status` to handle server errors.

### Basic GET

```javascript
async function getUsers() {
  const response = await fetch('https://api.example.com/users');

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}: ${response.statusText}`);
  }

  const users = await response.json();
  return users;
}

getUsers()
  .then(users => console.log(users))
  .catch(err => console.error('Failed:', err));
```

### POST with JSON Body

```javascript
async function createUser(userData) {
  const response = await fetch('https://api.example.com/users', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Accept': 'application/json'
    },
    body: JSON.stringify(userData)
  });

  if (!response.ok) {
    const errorBody = await response.json().catch(() => null);
    throw new Error(errorBody?.message || `HTTP ${response.status}`);
  }

  return response.json();
}

createUser({ name: 'Bob', email: 'bob@example.com', role: 'editor' });
```

### PUT, PATCH, DELETE

```javascript
// PUT — replace entire resource
async function updateUser(id, data) {
  const res = await fetch(`https://api.example.com/users/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  return res.json();
}

// PATCH — partial update
async function patchUser(id, partial) {
  const res = await fetch(`https://api.example.com/users/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(partial)
  });
  return res.json();
}

// DELETE
async function deleteUser(id) {
  const res = await fetch(`https://api.example.com/users/${id}`, {
    method: 'DELETE'
  });
  if (res.status === 204) return null;
  return res.json();
}
```

### Headers Configuration

```javascript
const headers = new Headers();
headers.set('Authorization', 'Bearer eyJhbGciOiJIUzI1NiIs...');
headers.set('Content-Type', 'application/json');
headers.set('X-Custom-Header', 'myValue');
headers.append('Accept', 'text/html'); // adds, doesn't replace

console.log(headers.get('Authorization')); // Bearer eyJhbGci...
console.log(headers.has('Content-Type'));   // true

// Merge headers with object syntax
const res = await fetch(url, {
  headers: {
    'Authorization': 'Bearer token123',
    'X-Request-ID': crypto.randomUUID()
  }
});

// Read-only headers from response
const response = await fetch(url);
response.headers.forEach((value, key) => {
  console.log(`${key}: ${value}`);
});

const rateLimit = response.headers.get('X-RateLimit-Remaining');
const contentType = response.headers.get('Content-Type');
```

### Request Options

```javascript
const response = await fetch('https://api.example.com/data', {
  method: 'POST',
  mode: 'cors',           // 'cors' | 'no-cors' | 'same-origin'
  credentials: 'include', // 'omit' | 'same-origin' | 'include'
  cache: 'no-cache',      // 'default' | 'no-store' | 'reload' | 'no-cache' | 'force-cache'
  redirect: 'follow',     // 'follow' | 'error' | 'manual'
  referrer: 'https://mysite.com',
  referrerPolicy: 'no-referrer-when-downgrade',
  integrity: 'sha256-abc123...',   // subresource integrity
  keepalive: true,                 // allow request to outlive page
  signal: abortController.signal   // AbortController signal
});
```

### Response Object Methods

```javascript
const response = await fetch('https://api.example.com/data');

// Check status
console.log(response.status);       // 200
console.log(response.statusText);   // "OK"
console.log(response.ok);           // true (status 200-299)
console.log(response.type);         // "basic", "cors", "opaque", etc.
console.log(response.url);          // final URL after redirects

// Read body as different types
const text = await response.text();          // plain text
const json = await response.json();          // parsed JSON
const blob = await response.blob();          // Blob
const buffer = await response.arrayBuffer(); // ArrayBuffer

// Clone response (body can only be consumed once)
const clone = response.clone();
const data1 = await response.json();
const data2 = await clone.json(); // works because we cloned
```

### Error Handling Patterns

Proper error handling in fetch requires distinguishing between network errors (fetch rejects) and HTTP errors (fetch resolves but response.ok is false). The wrapper pattern below handles both cases cleanly.

```javascript
// Pattern 1: Wrapper function
// This wraps fetch so you never forget to check response.ok.
// It also reads the error body to provide more context in the error message.
async function fetchJSON(url, options = {}) {
  const response = await fetch(url, options);

  if (!response.ok) {
    // Read the error body — many APIs include a message field
    const text = await response.text().catch(() => '');
    const error = new Error(`HTTP ${response.status}: ${response.statusText}`);
    error.status = response.status; // Attach status code for programmatic handling
    error.body = text; // Attach response body for debugging
    throw error;
  }

  return response.json();
}

// Pattern 2: Retry with exponential backoff
// Network failures are often transient. Retrying with increasing delays
// gives the server time to recover. The delay doubles each attempt
// (1s, 2s, 4s) to avoid hammering a struggling server.
async function fetchWithRetry(url, options = {}, retries = 3) {
  for (let attempt = 0; attempt < retries; attempt++) {
    try {
      const response = await fetch(url, options);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return response.json();
    } catch (err) {
      // If this is the last attempt, throw the error
      if (attempt === retries - 1) throw err;
      const delay = Math.pow(2, attempt) * 1000; // 1s, 2s, 4s
      await new Promise(r => setTimeout(r, delay));
    }
  }
}

// Pattern 3: Network vs HTTP errors
// This pattern returns a result object instead of throwing,
// which is useful when you want to handle errors in the UI
// rather than in a try/catch block.
async function robustFetch(url, options) {
  try {
    const response = await fetch(url, options);
    if (!response.ok) {
      return { ok: false, status: response.status, data: null, error: response.statusText };
    }
    const data = await response.json();
    return { ok: true, status: response.status, data, error: null };
  } catch (err) {
    // Network error, DNS failure, CORS block, etc.
    return { ok: false, status: 0, data: null, error: err.message };
  }
}

robustFetch('https://api.example.com/users').then(result => {
  if (result.ok) {
    console.log(result.data);
  } else {
    console.error(`Request failed: ${result.error}`);
  }
});
```

### AbortController for Cancellation

```javascript
// Cancel after timeout
async function fetchWithTimeout(url, options = {}, timeoutMs = 5000) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal
    });
    clearTimeout(timeoutId);
    return response;
  } catch (err) {
    clearTimeout(timeoutId);
    if (err.name === 'AbortError') {
      throw new Error(`Request timed out after ${timeoutMs}ms`);
    }
    throw err;
  }
}

// Cancel on user action
const controller = new AbortController();

document.getElementById('cancel-btn').addEventListener('click', () => {
  controller.abort();
});

try {
  const res = await fetch('/api/large-data', { signal: controller.signal });
  const data = await res.json();
} catch (err) {
  if (err.name === 'AbortError') {
    console.log('Request was cancelled by user');
  }
}
```

### Progress Tracking

```javascript
// Track download progress (ReadableStream)
async function fetchWithProgress(url, onProgress) {
  const response = await fetch(url);
  const contentLength = parseInt(response.headers.get('Content-Length') || '0', 10);
  const reader = response.body.getReader();
  let received = 0;
  const chunks = [];

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    chunks.push(value);
    received += value.length;

    if (contentLength) {
      onProgress({
        loaded: received,
        total: contentLength,
        percent: Math.round((received / contentLength) * 100)
      });
    }
  }

  const blob = new Blob(chunks);
  return blob;
}

fetchWithProgress('https://example.com/large-file.zip', (progress) => {
  console.log(`${progress.percent}% (${progress.loaded} / ${progress.total})`);
}).then(blob => {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'large-file.zip';
  a.click();
});
```

### FormData Uploads

```javascript
// Form fields
const formData = new FormData();
formData.append('username', 'alice');
formData.append('bio', 'Software developer');
formData.append('avatar', fileInput.files[0]);

const res = await fetch('https://api.example.com/profile', {
  method: 'POST',
  body: formData
  // Don't set Content-Type! Browser sets it with boundary automatically
});

// From an HTML form
const form = document.getElementById('my-form');
const formData = new FormData(form);

fetch('/api/submit', {
  method: 'POST',
  body: formData
});
```

### File Uploads with Progress

```javascript
function uploadFile(file, url, onProgress) {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', url);

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) {
        onProgress({
          loaded: event.loaded,
          total: event.total,
          percent: Math.round((event.loaded / event.total) * 100)
        });
      }
    };

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        resolve(JSON.parse(xhr.responseText));
      } else {
        reject(new Error(`Upload failed: ${xhr.status}`));
      }
    };

    xhr.onerror = () => reject(new Error('Network error'));

    const formData = new FormData();
    formData.append('file', file);
    xhr.send(formData);
  });
}

// Usage
const input = document.getElementById('file-input');
input.addEventListener('change', async () => {
  const file = input.files[0];
  const result = await uploadFile(file, '/api/upload', (p) => {
    console.log(`Uploading: ${p.percent}%`);
  });
  console.log('Upload complete:', result);
});
```

### Timeout Handling with AbortController

```javascript
async function fetchWithTimeout(url, options = {}, ms = 10000) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), ms);

  try {
    const res = await fetch(url, { ...options, signal: controller.signal });
    clearTimeout(timeout);
    return res;
  } catch (err) {
    clearTimeout(timeout);
    if (err.name === 'AbortError') {
      throw new Error(`Request timed out after ${ms}ms`);
    }
    throw err;
  }
}

try {
  const data = await fetchWithTimeout('/api/slow-endpoint', {}, 3000);
} catch (err) {
  console.error(err.message); // "Request timed out after 3000ms"
}
```

---

## 33.3 REST API Patterns

REST (Representational State Transfer) is an architectural style for designing networked applications. Understanding REST conventions helps you build predictable APIs and consume third-party APIs more effectively.

**Core principles:** Resources are identified by URLs, operations are defined by HTTP methods (GET, POST, PUT, PATCH, DELETE), and state is represented in standard formats (usually JSON).

### RESTful URL Design

Consistent URL design makes APIs intuitive. Use nouns for resources, plural for collections, and HTTP methods to indicate operations.

```
GET    /api/users           → list users
GET    /api/users/123       → get user 123
POST   /api/users           → create user
PUT    /api/users/123       → replace user 123
PATCH  /api/users/123       → partial update user 123
DELETE /api/users/123       → delete user 123

GET    /api/users/123/posts → list user 123's posts
POST   /api/users/123/posts → create post for user 123

GET    /api/posts?author=123&status=published&sort=-created_at
```

```javascript
// Building a REST client class
class RESTClient {
  constructor(baseURL, defaultHeaders = {}) {
    this.baseURL = baseURL;
    this.defaultHeaders = defaultHeaders;
  }

  async request(method, path, data = null, options = {}) {
    const url = `${this.baseURL}${path}`;
    const headers = {
      'Content-Type': 'application/json',
      ...this.defaultHeaders,
      ...options.headers
    };

    const config = { method, headers };

    if (data && method !== 'GET') {
      config.body = JSON.stringify(data);
    }

    const response = await fetch(url, config);

    if (response.status === 204) return null;

    const json = await response.json();

    if (!response.ok) {
      const error = new Error(json.message || 'Request failed');
      error.status = response.status;
      error.data = json;
      throw error;
    }

    return json;
  }

  get(path, options) { return this.request('GET', path, null, options); }
  post(path, data, options) { return this.request('POST', path, data, options); }
  put(path, data, options) { return this.request('PUT', path, data, options); }
  patch(path, data, options) { return this.request('PATCH', path, data, options); }
  delete(path, options) { return this.request('DELETE', path, null, options); }
}

const api = new RESTClient('https://api.example.com', {
  'Authorization': 'Bearer token123'
});

const users = await api.get('/users');
const newUser = await api.post('/users', { name: 'Carol', email: 'carol@example.com' });
const updated = await api.patch('/users/1', { role: 'admin' });
```

### Status Codes Reference

HTTP status codes tell the client what happened with their request. Using the right status code is important because clients (browsers, fetch wrappers, API tools) rely on them to determine how to handle the response.

**Common mistake:** Returning 200 for everything, including errors. This forces clients to parse the response body to determine if the request succeeded, making error handling inconsistent and harder to debug.

```javascript
// 2xx Success
// 200 OK
// 201 Created
// 204 No Content (successful DELETE)
// 206 Partial Content (range requests)

// 3xx Redirection
// 301 Moved Permanently
// 304 Not Modified (cached)

// 4xx Client Errors
// 400 Bad Request (validation)
// 401 Unauthorized (no token)
// 403 Forbidden (insufficient permissions)
// 404 Not Found
// 409 Conflict (duplicate)
// 422 Unprocessable Entity (validation)
// 429 Too Many Requests (rate limit)

// 5xx Server Errors
// 500 Internal Server Error
// 502 Bad Gateway
// 503 Service Unavailable
// 504 Gateway Timeout

function handleResponse(response) {
  switch (response.status) {
    case 200: return response.json();
    case 201: return response.json();
    case 204: return null;
    case 304: return { fromCache: true };
    case 400: throw new ValidationError(response);
    case 401: throw new AuthError('Login required');
    case 403: throw new PermissionError('Insufficient permissions');
    case 404: throw new NotFoundError('Resource not found');
    case 409: throw new ConflictError('Resource already exists');
    case 429: throw new RateLimitError(response.headers.get('Retry-After'));
    default: throw new Error(`Unexpected status: ${response.status}`);
  }
}
```

### Pagination Patterns

```javascript
// Offset-based pagination
async function fetchPage(endpoint, page = 1, perPage = 20) {
  const res = await fetch(`${endpoint}?page=${page}&per_page=${perPage}`);
  const data = await res.json();
  const totalPages = parseInt(res.headers.get('X-Total-Pages') || '1');
  const totalCount = parseInt(res.headers.get('X-Total-Count') || '0');

  return { data, page, perPage, totalPages, totalCount };
}

// Cursor-based pagination
async function fetchWithCursor(endpoint, { cursor = null, limit = 20 } = {}) {
  const params = new URLSearchParams({ limit });
  if (cursor) params.set('cursor', cursor);

  const res = await fetch(`${endpoint}?${params}`);
  const { data, next_cursor, has_more } = await res.json();

  return { data, nextCursor: next_cursor, hasMore: has_more };
}

// Async generator for all pages
async function* paginateAll(endpoint) {
  let cursor = null;
  let hasMore = true;

  while (hasMore) {
    const result = await fetchWithCursor(endpoint, { cursor });
    yield* result.data;
    cursor = result.nextCursor;
    hasMore = result.hasMore;
  }
}

// Usage
for await (const user of paginateAll('/api/users')) {
  console.log(user.name);
}
```

### Filtering and Sorting

```javascript
function buildQueryParams(filters = {}) {
  const params = new URLSearchParams();

  for (const [key, value] of Object.entries(filters)) {
    if (value === null || value === undefined) continue;

    if (Array.isArray(value)) {
      value.forEach(v => params.append(`${key}[]`, v));
    } else if (typeof value === 'object') {
      // Range filter: { min: 10, max: 100 } → min=10&max=100
      Object.entries(value).forEach(([op, val]) => {
        params.set(`${key}_${op}`, val);
      });
    } else {
      params.set(key, value);
    }
  }

  return params.toString();
}

// Usage
const filters = {
  status: ['active', 'pending'],
  age: { min: 18, max: 65 },
  sort: '-created_at',
  search: 'john'
};

const query = buildQueryParams(filters);
// status[]=active&status[]=pending&age_min=18&age_max=65&sort=-created_at&search=john

const users = await fetch(`/api/users?${query}`).then(r => r.json());
```

### Rate Limiting

```javascript
class RateLimiter {
  constructor(maxRequests, windowMs) {
    this.maxRequests = maxRequests;
    this.windowMs = windowMs;
    this.requests = [];
  }

  canMakeRequest() {
    const now = Date.now();
    this.requests = this.requests.filter(t => now - t < this.windowMs);
    return this.requests.length < this.maxRequests;
  }

  recordRequest() {
    this.requests.push(Date.now());
  }

  getRetryAfter() {
    if (this.canMakeRequest()) return 0;
    const oldest = this.requests[0];
    return this.windowMs - (Date.now() - oldest);
  }
}

const limiter = new RateLimiter(60, 60000); // 60 requests per minute

async function rateLimitedFetch(url, options) {
  if (!limiter.canMakeRequest()) {
    const waitMs = limiter.getRetryAfter();
    await new Promise(r => setTimeout(r, waitMs));
  }

  limiter.recordRequest();
  return fetch(url, options);
}
```

### Versioning

```javascript
// URL versioning
const apiV1 = new RESTClient('https://api.example.com/v1');
const apiV2 = new RESTClient('https://api.example.com/v2');

// Header versioning
const apiWithVersion = new RESTClient('https://api.example.com', {
  'Accept': 'application/vnd.myapi.v2+json'
});

// Query parameter versioning
const apiWithParam = new RESTClient('https://api.example.com', {
  'X-API-Version': '2'
});
```

---

## 33.4 GraphQL Basics

GraphQL provides a single endpoint with a flexible query language. Unlike REST, where the server defines the shape of each response, GraphQL lets the client specify exactly what data it needs. This eliminates over-fetching (getting more data than needed) and under-fetching (needing multiple requests to get related data).

**Key difference from REST:** In REST, each endpoint returns a fixed data structure. In GraphQL, you describe the exact shape of the data you want, and the server returns only that. One request can fetch data that would take multiple REST calls.

### Queries

```javascript
const GRAPHQL_URL = 'https://api.example.com/graphql';

async function gql(query, variables = {}) {
  const res = await fetch(GRAPHQL_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query, variables })
  });

  const json = await res.json();

  if (json.errors) {
    throw new GraphQLRequestError(json.errors);
  }

  return json.data;
}

// Simple query
const data = await gql(`
  query {
    users {
      id
      name
      email
    }
  }
`);

// Nested query
const data2 = await gql(`
  query {
    user(id: 123) {
      name
      posts {
        title
        comments {
          text
          author { name }
        }
      }
    }
  }
`);
```

### Variables

```javascript
const data = await gql(`
  query GetUser($id: ID!) {
    user(id: $id) {
      name
      email
      posts(first: $limit) {
        title
        createdAt
      }
    }
  }
`, { id: '123', limit: 5 });
```

### Mutations

```javascript
const result = await gql(`
  mutation CreateUser($input: CreateUserInput!) {
    createUser(input: $input) {
      id
      name
      email
    }
  }
`, {
  input: { name: 'Dave', email: 'dave@example.com', role: 'editor' }
});

// Update
await gql(`
  mutation UpdatePost($id: ID!, $input: UpdatePostInput!) {
    updatePost(id: $id, input: $input) {
      id
      title
      updatedAt
    }
  }
`, { id: '456', input: { title: 'Updated Title', published: true } });

// Delete
await gql(`
  mutation DeletePost($id: ID!) {
    deletePost(id: $id)
  }
`, { id: '456' });
```

### Fragments

```javascript
const USER_FRAGMENT = `
  fragment UserFields on User {
    id
    name
    email
    avatar
    createdAt
  }
`;

const POST_FRAGMENT = `
  fragment PostFields on Post {
    id
    title
    excerpt
    author { ...UserFields }
  }
`;

const data = await gql(`
  query GetPosts {
    posts {
      ...PostFields
      comments {
        text
        author { ...UserFields }
      }
    }
  }
  ${USER_FRAGMENT}
  ${POST_FRAGMENT}
`);
```

### Error Handling

```javascript
class GraphQLRequestError extends Error {
  constructor(errors) {
    super(errors.map(e => e.message).join('; '));
    this.errors = errors;
  }
}

async function safeGql(query, variables = {}) {
  try {
    const data = await gql(query, variables);
    return { ok: true, data, errors: null };
  } catch (err) {
    if (err instanceof GraphQLRequestError) {
      return { ok: false, data: null, errors: err.errors };
    }
    return { ok: false, data: null, errors: [{ message: err.message }] };
  }
}

const result = await safeGql(`
  query { user(id: 999) { name } }
`);

if (result.ok) {
  console.log(result.data);
} else {
  result.errors.forEach(e => console.error(e.message, e.locations, e.path));
}
```

---

## 33.5 WebSockets

WebSockets provide persistent, bidirectional communication between client and server. Unlike HTTP requests (which are one-shot: client sends, server responds, connection closes), WebSockets keep a single connection open, allowing both sides to send messages at any time.

**When to use WebSockets:** Real-time applications like chat, live dashboards, multiplayer games, collaborative editing, and live notifications. When you need the server to push data to the client without the client polling, WebSockets are the standard solution.

### Basic WebSocket API

```javascript
const ws = new WebSocket('wss://api.example.com/ws');

ws.onopen = () => {
  console.log('Connected');
  ws.send(JSON.stringify({ type: 'subscribe', channel: 'updates' }));
};

ws.onmessage = (event) => {
  const message = JSON.parse(event.data);
  console.log('Received:', message);
};

ws.onerror = (error) => {
  console.error('WebSocket error:', error);
};

ws.onclose = (event) => {
  console.log(`Closed: ${event.code} ${event.reason}`);
};

ws.close(1000, 'Client shutting down');
```

### Connection Management with Reconnection

```javascript
class SmartWebSocket {
  constructor(url, options = {}) {
    this.url = url;
    this.options = {
      reconnect: true,
      reconnectDelay: 1000,
      maxReconnectAttempts: 10,
      ...options
    };
    this.reconnectAttempts = 0;
    this.listeners = new Map();
    this.connect();
  }

  connect() {
    this.ws = new WebSocket(this.url);

    this.ws.onopen = () => {
      this.reconnectAttempts = 0;
      this.emit('connected');
    };

    this.ws.onclose = (event) => {
      this.emit('disconnected', event);
      if (this.options.reconnect && this.reconnectAttempts < this.options.maxReconnectAttempts) {
        this.reconnectAttempts++;
        const delay = this.options.reconnectDelay * Math.pow(1.5, this.reconnectAttempts - 1);
        setTimeout(() => this.connect(), Math.min(delay, 30000));
        this.emit('reconnecting', { attempt: this.reconnectAttempts, delay });
      }
    };

    this.ws.onerror = (error) => {
      this.emit('error', error);
    };

    this.ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        this.emit('message', data);
        if (data.type) this.emit(data.type, data);
      } catch {
        this.emit('message', event.data);
      }
    };
  }

  send(data) {
    if (this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(typeof data === 'string' ? data : JSON.stringify(data));
    }
  }

  on(event, callback) {
    if (!this.listeners.has(event)) this.listeners.set(event, []);
    this.listeners.get(event).push(callback);
    return () => {
      const arr = this.listeners.get(event);
      const idx = arr.indexOf(callback);
      if (idx !== -1) arr.splice(idx, 1);
    };
  }

  emit(event, data) {
    (this.listeners.get(event) || []).forEach(fn => fn(data));
  }

  close() {
    this.options.reconnect = false;
    this.ws.close();
  }
}

// Usage
const socket = new SmartWebSocket('wss://api.example.com/ws');

socket.on('connected', () => console.log('Connected!'));
socket.on('message', (msg) => console.log('Message:', msg));
socket.on('reconnecting', ({ attempt }) => console.log(`Reconnect attempt ${attempt}`));

socket.on('order_update', (data) => {
  console.log('Order updated:', data.orderId, data.status);
});

socket.send({ type: 'subscribe', channel: 'orders' });
```

### Heartbeat Pattern

```javascript
class WebSocketWithHeartbeat extends SmartWebSocket {
  constructor(url, options = {}) {
    super(url, {
      heartbeatInterval: 30000,
      ...options
    });
    this.startHeartbeat();
  }

  startHeartbeat() {
    this.heartbeatTimer = setInterval(() => {
      if (this.ws.readyState === WebSocket.OPEN) {
        this.send({ type: 'ping' });
      }
    }, this.options.heartbeatInterval);

    this.on('connected', () => {
      this.clearTimeout?.();
    });

    this.on('pong', () => {
      this.clearTimeout?.();
    });
  }

  clearTimeout() {
    if (this pongTimeout) clearTimeout(this.pongTimeout);
  }

  close() {
    clearInterval(this.heartbeatTimer);
    super.close();
  }
}
```

---

## 33.6 Server-Sent Events

SSE provides a simple way to stream data from server to client over HTTP. Unlike WebSockets, SSE is unidirectional (server to client only) and uses standard HTTP, making it easier to implement, debug, and work with proxies and load balancers.

**When to use SSE vs WebSockets:** Use SSE when you only need server-to-client streaming (live feeds, notifications, progress updates). Use WebSockets when you need bidirectional communication (chat, gaming, collaborative editing). SSE also automatically reconnects, which simplifies error handling.

### EventSource API

```javascript
const source = new EventSource('https://api.example.com/events');

source.onopen = () => {
  console.log('SSE connection opened');
};

source.onmessage = (event) => {
  console.log('Event:', event.data);
  console.log('Event ID:', event.lastEventId);
  console.log('Event type:', event.type);
};

source.onerror = (error) => {
  console.error('SSE error:', error);
  // EventSource auto-reconnects by default
};
```

### Typed Events

```javascript
const source = new EventSource('https://api.example.com/events');

source.addEventListener('user_created', (event) => {
  const user = JSON.parse(event.data);
  console.log('New user:', user.name);
});

source.addEventListener('order_updated', (event) => {
  const order = JSON.parse(event.data);
  console.log('Order updated:', order.id, order.status);
});

source.addEventListener('heartbeat', (event) => {
  console.log('Heartbeat at:', event.data);
});

source.addEventListener('error', (event) => {
  const error = JSON.parse(event.data);
  console.error('Server error:', error.message);
});
```

### Reconnection with Last Event ID

```javascript
function createSSEConnection(url) {
  let lastEventId = null;
  let reconnectAttempts = 0;

  function connect() {
    const params = new URLSearchParams();
    if (lastEventId) params.set('lastEventId', lastEventId);

    const fullUrl = params.toString() ? `${url}?${params}` : url;
    const source = new EventSource(fullUrl);

    source.onmessage = (event) => {
      lastEventId = event.lastEventId;
      reconnectAttempts = 0;
      const data = JSON.parse(event.data);
      handleEvent(data);
    };

    source.onerror = () => {
      reconnectAttempts++;
      const delay = Math.min(1000 * Math.pow(2, reconnectAttempts), 30000);
      console.log(`Reconnecting in ${delay}ms (attempt ${reconnectAttempts})`);
      source.close();
      setTimeout(connect, delay);
    };

    return source;
  }

  return connect();
}

const sse = createSSEConnection('https://api.example.com/events');
```

### SSE Use Cases

```javascript
// Live dashboard updates
const dashboard = new EventSource('/api/dashboard/events');
dashboard.addEventListener('metric_update', (e) => {
  const metric = JSON.parse(e.data);
  document.getElementById(`metric-${metric.id}`).textContent = metric.value;
});

// Chat messages
const chat = new EventSource('/api/chat/events?room=general');
chat.addEventListener('message', (e) => {
  const msg = JSON.parse(e.data);
  appendChatMessage(msg);
});

// Progress tracking for long operations
const progress = new EventSource('/api/export/progress?jobId=abc123');
progress.addEventListener('progress', (e) => {
  const { percent, stage } = JSON.parse(e.data);
  updateProgressBar(percent, stage);
});
progress.addEventListener('complete', (e) => {
  const { downloadUrl } = JSON.parse(e.data);
  window.location.href = downloadUrl;
  progress.close();
});
```

---

## 33.7 Data Transformation

Raw API responses rarely match the shape your UI needs. Data transformation is the process of reshaping, filtering, and combining API data into the format your application requires. Mastering these patterns reduces complexity in your components and makes your data layer more maintainable.

### Array Methods for API Data

The array methods (filter, map, reduce, sort, find) are the building blocks of data transformation. Chaining them together lets you express complex data pipelines concisely.

```javascript
const apiData = [
  { id: 1, name: 'Alice', role: 'admin', active: true, score: 95 },
  { id: 2, name: 'Bob', role: 'editor', active: false, score: 87 },
  { id: 3, name: 'Carol', role: 'viewer', active: true, score: 92 },
  { id: 4, name: 'Dave', role: 'editor', active: true, score: 78 },
  { id: 5, name: 'Eve', role: 'admin', active: true, score: 99 }
];

// Filter
const activeUsers = apiData.filter(u => u.active);

// Map
const names = apiData.map(u => u.name);
const summaries = apiData.map(({ id, name, role }) => ({ id, name, role }));

// Reduce — group by role
const byRole = apiData.reduce((acc, user) => {
  (acc[user.role] ??= []).push(user);
  return acc;
}, {});

// Sort
const sorted = [...apiData].sort((a, b) => b.score - a.score);
const alphabetical = [...apiData].sort((a, b) => a.name.localeCompare(b.name));

// Find
const topScorer = apiData.find(u => u.score === Math.max(...apiData.map(u => u.score)));

// Chained operations
const result = apiData
  .filter(u => u.active)
  .map(({ name, score }) => ({ name, score }))
  .filter(u => u.score >= 90)
  .sort((a, b) => b.score - a.score);

console.log(result);
// [ { name: 'Eve', score: 99 }, { name: 'Alice', score: 95 }, { name: 'Carol', score: 92 } ]
```

### Pagination Helpers

```javascript
class Paginator {
  constructor(fetchFn, { pageSize = 20, transform = null } = {}) {
    this.fetchFn = fetchFn;
    this.pageSize = pageSize;
    this.transform = transform;
  }

  async getPage(page = 1) {
    const result = await this.fetchFn({ page, perPage: this.pageSize });
    const data = this.transform ? result.data.map(this.transform) : result.data;
    return {
      data,
      page,
      pageSize: this.pageSize,
      totalItems: result.totalCount,
      totalPages: Math.ceil(result.totalCount / this.pageSize),
      hasNext: page * this.pageSize < result.totalCount,
      hasPrev: page > 1
    };
  }

  async getAll() {
    const pages = [];
    let page = 1;
    let hasMore = true;

    while (hasMore) {
      const result = await this.getPage(page);
      pages.push(...result.data);
      hasMore = result.hasNext;
      page++;
    }

    return pages;
  }
}

const userPaginator = new Paginator(
  async ({ page, perPage }) => {
    const res = await fetch(`/api/users?page=${page}&per_page=${perPage}`);
    return res.json();
  },
  {
    pageSize: 25,
    transform: (user) => ({
      id: user.id,
      displayName: `${user.firstName} ${user.lastName}`,
      joined: new Date(user.createdAt)
    })
  }
);

const page1 = await userPaginator.getPage(1);
console.log(page1.data);     // transformed users
console.log(page1.totalPages); // total number of pages
```

### Data Normalization

```javascript
// Normalize API response into flat, indexed structure
function normalizeById(data) {
  const byId = {};
  const allIds = [];

  for (const item of data) {
    byId[item.id] = item;
    allIds.push(item.id);
  }

  return { byId, allIds, length: data.length };
}

// Denormalize back
function denormalize({ byId, allIds }) {
  return allIds.map(id => byId[id]);
}

// Merge new data into existing normalized state
function mergeNormalized(existing, newData) {
  for (const item of newData) {
    existing.byId[item.id] = { ...existing.byId[item.id], ...item };
    if (!existing.allIds.includes(item.id)) {
      existing.allIds.push(item.id);
    }
  }
  existing.length = existing.allIds.length;
  return existing;
}

// Usage
const users = [
  { id: 'u1', name: 'Alice', email: 'alice@example.com' },
  { id: 'u2', name: 'Bob', email: 'bob@example.com' },
  { id: 'u3', name: 'Carol', email: 'carol@example.com' }
];

const normalized = normalizeById(users);
// {
//   byId: { u1: {...}, u2: {...}, u3: {...} },
//   allIds: ['u1', 'u2', 'u3'],
//   length: 3
// }

const user = normalized.byId['u2']; // O(1) lookup
```

### Caching Strategies

```javascript
class SimpleCache {
  constructor(defaultTTL = 60000) {
    this.cache = new Map();
    this.defaultTTL = defaultTTL;
  }

  get(key) {
    const entry = this.cache.get(key);
    if (!entry) return undefined;
    if (Date.now() > entry.expiresAt) {
      this.cache.delete(key);
      return undefined;
    }
    return entry.value;
  }

  set(key, value, ttl = this.defaultTTL) {
    this.cache.set(key, {
      value,
      expiresAt: Date.now() + ttl,
      createdAt: Date.now()
    });
  }

  has(key) {
    return this.get(key) !== undefined;
  }

  invalidate(pattern) {
    for (const key of this.cache.keys()) {
      if (key.includes(pattern)) this.cache.delete(key);
    }
  }

  clear() {
    this.cache.clear();
  }

  get size() {
    return this.cache.size;
  }
}

// Cached fetch wrapper
const cache = new SimpleCache(300000); // 5 min default

async function cachedFetch(url, options = {}) {
  const cacheKey = `${options.method || 'GET'}:${url}:${JSON.stringify(options.body || '')}`;

  if (options.method === 'GET' || !options.method) {
    const cached = cache.get(cacheKey);
    if (cached !== undefined) return cached;
  }

  const res = await fetch(url, options);
  const data = await res.json();

  if (res.ok && (!options.method || options.method === 'GET')) {
    cache.set(cacheKey, data);
  }

  if (!res.ok) {
    throw new Error(`HTTP ${res.status}`);
  }

  return data;
}

// Stale-while-revalidate pattern
async function staleWhileRevalidate(url, staleTTL = 60000, freshTTL = 300000) {
  const cached = cache.get(url);

  if (cached) return cached;

  const data = await fetch(url).then(r => r.json());
  cache.set(url, data, freshTTL);
  return data;
}

// Usage
const products = await cachedFetch('https://api.example.com/products');
const product = await cachedFetch(`https://api.example.com/products/123`);

// Invalidate cache on mutations
await cachedFetch('https://api.example.com/products', {
  method: 'POST',
  body: JSON.stringify({ name: 'New Product' })
});
cache.invalidate('products'); // remove all product-related cache entries
```

### Complete API Client Example

```javascript
class APIClient {
  #baseURL;
  #headers;
  #cache;
  #interceptors;

  constructor(baseURL, { headers = {}, cacheTTL = 300000 } = {}) {
    this.#baseURL = baseURL;
    this.#headers = new Headers(headers);
    this.#cache = new SimpleCache(cacheTTL);
    this.#interceptors = { request: [], response: [] };
  }

  addRequestInterceptor(fn) { this.#interceptors.request.push(fn); }
  addResponseInterceptor(fn) { this.#interceptors.response.push(fn); }

  async #request(method, path, data = null, options = {}) {
    let url = `${this.#baseURL}${path}`;
    const headers = new Headers(this.#headers);

    if (data && method !== 'GET') {
      headers.set('Content-Type', 'application/json');
    }

    // Apply request interceptors
    for (const interceptor of this.#interceptors.request) {
      const result = await interceptor({ url, method, headers, data });
      if (result) return result;
    }

    const config = { method, headers, ...options };

    if (data && method !== 'GET') {
      config.body = JSON.stringify(data);
    }

    // Check cache for GET requests
    const cacheKey = `${method}:${url}`;
    if (method === 'GET' && !options.skipCache) {
      const cached = this.#cache.get(cacheKey);
      if (cached) return cached;
    }

    let response;
    try {
      response = await fetch(url, config);
    } catch (err) {
      throw new NetworkError(err.message, { url, method });
    }

    if (!response.ok) {
      const body = await response.json().catch(() => ({}));
      throw new APIError(response.status, body.message || 'Request failed', body);
    }

    let result = null;
    if (response.status !== 204) {
      result = await response.json();
    }

    // Cache GET responses
    if (method === 'GET') {
      this.#cache.set(cacheKey, result);
    }

    // Invalidate related caches on mutations
    if (method !== 'GET') {
      const resourcePath = path.split('/').slice(0, -1).join('/');
      this.#cache.invalidate(resourcePath);
    }

    return result;
  }

  get(path, opts) { return this.#request('GET', path, null, opts); }
  post(path, data, opts) { return this.#request('POST', path, data, opts); }
  put(path, data, opts) { return this.#request('PUT', path, data, opts); }
  patch(path, data, opts) { return this.#request('PATCH', path, data, opts); }
  del(path, opts) { return this.#request('DELETE', path, null, opts); }
}

class NetworkError extends Error {
  constructor(message, context) {
    super(message);
    this.name = 'NetworkError';
    this.context = context;
  }
}

class APIError extends Error {
  constructor(status, message, body) {
    super(message);
    this.name = 'APIError';
    this.status = status;
    this.body = body;
  }
}

// Usage
const api = new APIClient('https://api.example.com', {
  headers: { 'Authorization': 'Bearer token123' }
});

api.addRequestInterceptor(({ url, headers }) => {
  headers.set('X-Request-ID', crypto.randomUUID());
});

api.addResponseInterceptor((response) => {
  const remaining = response.headers?.get?.('X-RateLimit-Remaining');
  if (remaining && parseInt(remaining) < 10) {
    console.warn('Rate limit approaching');
  }
});

const users = await api.get('/users');
const newUser = await api.post('/users', { name: 'Frank' });
const updated = await api.patch(`/users/${newUser.id}`, { role: 'admin' });
await api.del(`/users/${newUser.id}`);
```

---

## Summary

This chapter covered the essential data handling patterns in JavaScript. Each section builds on the previous — you parse JSON from APIs, handle errors gracefully, transform the data for your UI, and cache it to avoid redundant requests.

- **JSON**: Parsing with revivers, serialization with replacers, circular reference handling, `toJSON` methods, performance considerations, and schema validation. The reviver and replacer functions give you fine-grained control over how data enters and leaves your application
- **Fetch API**: Complete HTTP client with headers, options, error handling, abort controllers, progress tracking, and file uploads. Always check `response.ok` — fetch does not reject on HTTP errors
- **REST Patterns**: URL design, status codes, pagination, filtering, rate limiting, and versioning. Consistent REST conventions make APIs predictable and easier to consume
- **GraphQL**: Queries, mutations, variables, fragments, and error handling. GraphQL eliminates over-fetching but requires more planning upfront
- **WebSockets**: Real-time bidirectional communication with reconnection and heartbeat patterns. Use when you need persistent, low-latency communication
- **SSE**: Server-to-client streaming with automatic reconnection. Simpler than WebSockets for unidirectional data flow
- **Data Transformation**: Array methods, pagination helpers, normalization, and caching strategies. These patterns keep your data layer clean and your UI components focused on rendering

Master these patterns and you will handle any data flow scenario with confidence.

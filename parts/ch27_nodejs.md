# Chapter 27: Node.js Fundamentals

## Table of Contents

- [27.1 What is Node.js](#271-what-is-nodejs)
- [27.2 File System Module (fs)](#272-file-system-module-fs)
- [27.3 HTTP Module](#273-http-module)
- [27.4 Express.js Basics](#274-expressjs-basics)
- [27.5 Path Module](#275-path-module)
- [27.6 Events Module](#276-events-module)
- [27.7 Child Processes](#277-child-processes)
- [27.8 Modules in Node.js](#278-modules-in-nodejs)

---

## 27.1 What is Node.js

Node.js is a JavaScript runtime built on Chrome's V8 JavaScript engine. It allows developers to run JavaScript on the server side, enabling full-stack JavaScript development. Node.js uses an event-driven, non-blocking I/O model that makes it lightweight and efficient for building scalable network applications.

Before Node.js, JavaScript was confined to the browser. Node.js changed this by embedding the V8 engine in a standalone runtime that can access the file system, network, and operating system -- the same capabilities that languages like Python, Java, and Ruby have always had. This means you can write both your frontend and backend in the same language, sharing code and logic across the entire stack.

**Key concepts to understand:**
- **Runtime**: The environment that executes your code. Node.js is a JavaScript runtime, just as the browser is a JavaScript runtime.
- **V8 Engine**: The JavaScript engine that compiles and executes JavaScript code. V8 is what makes JavaScript fast.
- **Event-driven**: Instead of waiting for one operation to finish before starting another, Node.js registers callbacks and moves on. When the operation completes, the callback is invoked.
- **Non-blocking I/O**: File reads, network requests, and database queries do not block the main thread. This allows Node.js to handle thousands of concurrent connections on a single thread.

### V8 Engine

The V8 engine is Google's open-source high-performance JavaScript and WebAssembly engine. It compiles JavaScript directly to native machine code before executing it. Node.js leverages V8 to provide fast execution of JavaScript code on the server.

V8 uses Just-In-Time (JIT) compilation: it starts interpreting JavaScript code immediately, then identifies frequently executed code paths ("hot" functions) and compiles them to optimized machine code. This is why Node.js applications can be extremely fast for CPU-bound tasks -- the V8 engine is constantly optimizing the code it runs.

```javascript
// V8 compiles JavaScript to machine code
// This function runs efficiently via V8's JIT compilation
function fibonacci(n) {
  if (n <= 1) return n;
  return fibonacci(n - 1) + fibonacci(n - 2);
}

console.log(fibonacci(40)); // 102334155
```

### Event-Driven, Non-Blocking I/O

Node.js operates on a single-threaded event loop. Instead of creating new threads for each request, it handles I/O operations asynchronously. When an I/O operation is initiated, Node.js registers a callback and continues executing other code. Once the I/O completes, the callback is placed in the event queue and executed when the call stack is empty.

This model is efficient for I/O-heavy workloads (like web servers handling many simultaneous requests) because the single thread never blocks waiting for data. For CPU-intensive tasks, you can use worker threads or child processes to avoid blocking the event loop.

**The event loop explained:** Think of the event loop as a continuous cycle: (1) execute code on the call stack, (2) check for pending I/O callbacks, (3) execute those callbacks, (4) repeat. When you call `fs.readFile()`, Node.js delegates the file read to the operating system, registers a callback, and continues running other code. When the OS finishes reading the file, the callback is queued and executed when the event loop reaches it.

```javascript
const fs = require('fs');

// Non-blocking file read
fs.readFile('example.txt', 'utf8', (err, data) => {
  if (err) {
    console.error('Error reading file:', err);
    return;
  }
  console.log('File content:', data);
});

// This line executes immediately, before the file read completes
console.log('File read initiated, continuing execution...');
```

### npm Ecosystem

npm (Node Package Manager) is the world's largest software registry. It provides access to hundreds of thousands of open-source packages that extend Node.js functionality. Understanding npm is essential because virtually every Node.js project depends on third-party packages.

**Key npm concepts:**
- **`package.json`**: The manifest file that describes your project, its dependencies, scripts, and configuration. It is the single source of truth for your project's setup.
- **`node_modules/`**: The directory where npm installs packages. This directory can be very large and should not be committed to version control.
- **`package-lock.json`**: Records the exact version of every installed package, ensuring reproducible installs across machines and environments.
- **Dependencies vs devDependencies**: Regular dependencies (`dependencies`) are needed in production. Development dependencies (`devDependencies`) are only needed during development (test frameworks, build tools, linters).

**Gotcha:** Never blindly trust packages from npm without reviewing them. Supply chain attacks (malicious packages published to npm) are a real threat. Always check package popularity, maintenance status, and review the code before adding it to your project.

```bash
# Initialize a new project
npm init -y

# Install a package
npm install express

# Install a dev dependency
npm install --save-dev nodemon

# Install a package globally
npm install -g typescript

# List installed packages
npm list

# Check for outdated packages
npm outdated
```

### When to Use Node.js

Node.js excels in specific scenarios, but it is not the right tool for everything. Understanding its strengths and limitations helps you make better technology choices.

**Node.js is ideal for:**
- I/O-heavy workloads (file servers, API proxies, streaming)
- Real-time applications (chat, collaboration, live dashboards)
- Microservices (lightweight, fast-starting services)
- Command-line tools and build systems
- Prototyping and MVPs (rapid development with JavaScript)

**Node.js is NOT ideal for:**
- CPU-intensive computation (video encoding, machine learning, heavy math)
- Applications requiring true parallelism (use Go, Rust, or Java instead)
- Desktop GUI applications (use Electron, but understand the tradeoffs)

**Why the event loop matters for CPU-bound work:** Since Node.js is single-threaded, a long-running CPU task blocks the entire event loop. No other requests can be processed until the CPU work completes. This is why Node.js is excellent for I/O-bound work (where the thread is idle most of the time waiting for data) but poor for CPU-bound work (where the thread is constantly busy computing).

- **Real-time applications**: Chat applications, collaborative tools, live dashboards
- **API servers**: RESTful APIs, GraphQL servers
- **Streaming applications**: Video/audio streaming, file processing
- **Microservices**: Lightweight, fast-starting services
- **Command-line tools**: Build tools, CLI applications
- **IoT applications**: Device communication, data collection

```javascript
// Example: Simple real-time chat server with Node.js and Socket.io
const express = require('express');
const http = require('http');
const socketIo = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = socketIo(server);

io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  socket.on('chat message', (msg) => {
    io.emit('chat message', msg);
  });

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});

server.listen(3000, () => {
  console.log('Chat server running on port 3000');
});
```

---

## 27.2 File System Module (fs)

The `fs` module provides an API for interacting with the file system. It allows you to read, write, delete, and manipulate files and directories. The `fs` module is one of the most fundamental Node.js modules -- almost every server-side application needs to interact with the file system at some point.

**Sync vs Async pattern:** The `fs` module offers both synchronous (`readFileSync`) and asynchronous (`readFile`) versions of most operations. Asynchronous versions are preferred in server applications because they do not block the event loop. Synchronous versions are acceptable in scripts and initialization code where blocking is not a concern.

**Gotcha:** The callback pattern used by `fs` follows the "error-first callback" convention: the first argument to every callback is the error object (or `null` if no error occurred). Always check for errors first.

### Reading Files

#### Asynchronous Reading with readFile

```javascript
const fs = require('fs');

// Basic readFile usage
// The second argument ('utf8') tells Node.js to decode the buffer as a string.
// Without it, you get a raw Buffer (binary data).
fs.readFile('data.txt', 'utf8', (err, data) => {
  // Always check for errors first (error-first callback convention)
  if (err) {
    console.error('Error:', err.message);
    return;
  }
  console.log(data);
});

// Reading a file without encoding returns a Buffer
// A Buffer is Node.js's way of handling binary data (raw bytes).
// Use buffers for images, audio, PDFs, and any non-text files.
fs.readFile('image.png', (err, buffer) => {
  if (err) {
    console.error('Error:', err.message);
    return;
  }
  console.log('Buffer size:', buffer.length); // length in bytes
});

// Using promises (preferred for modern Node.js code)
// The fs.promises API wraps callback-based functions in Promises,
// enabling async/await syntax which is cleaner and easier to read.
const fsPromises = require('fs').promises;

async function readWithPromises() {
  try {
    const data = await fsPromises.readFile('data.txt', 'utf8');
    console.log(data);
  } catch (err) {
    console.error('Error:', err.message);
  }
}

readWithPromises();
```

#### Synchronous Reading with readFileSync

```javascript
const fs = require('fs');

// Blocking read - waits for completion
// readFileSync blocks the entire event loop until the file is read.
// This is fine for initialization scripts but should be avoided in
// server request handlers where blocking would delay other requests.
const data = fs.readFileSync('config.json', 'utf8');
const config = JSON.parse(data);
console.log(config);

// Reading a non-existent file throws an error
// Always wrap readFileSync in try/catch to handle missing files gracefully.
try {
  const content = fs.readFileSync('nonexistent.txt', 'utf8');
} catch (err) {
  console.error('File not found:', err.message);
}
```

### Writing Files

#### Asynchronous Writing with writeFile

```javascript
const fs = require('fs');

// Write text to a file
fs.writeFile('output.txt', 'Hello, World!', 'utf8', (err) => {
  if (err) {
    console.error('Error writing file:', err);
    return;
  }
  console.log('File written successfully');
});

// Write JSON data
const userData = {
  name: 'Alice',
  age: 30,
  email: 'alice@example.com'
};

fs.writeFile('user.json', JSON.stringify(userData, null, 2), 'utf8', (err) => {
  if (err) {
    console.error('Error writing JSON:', err);
    return;
  }
  console.log('JSON file written successfully');
});

// Using promises
async function writeData() {
  try {
    await fsPromises.writeFile('log.txt', 'Application started\n', 'utf8');
    console.log('Log file created');
  } catch (err) {
    console.error('Error:', err.message);
  }
}
```

#### Synchronous Writing with writeFileSync

```javascript
const fs = require('fs');

// Synchronous file write
fs.writeFileSync('sync-output.txt', 'This was written synchronously', 'utf8');
console.log('File written');

// Overwriting existing content
fs.writeFileSync('data.txt', 'New content replaces old', 'utf8');

// Writing Buffer data
const buffer = Buffer.from('Binary data example');
fs.writeFileSync('binary.dat', buffer);
```

### Appending Files

```javascript
const fs = require('fs');

// Append to a file (creates file if it doesn't exist)
fs.appendFile('log.txt', `${new Date().toISOString()} - Application event\n`, (err) => {
  if (err) {
    console.error('Error appending:', err);
    return;
  }
  console.log('Data appended');
});

// Synchronous append
fs.appendFileSync('audit.log', 'User login: admin\n');

// Using promises
async function logEvent(message) {
  try {
    await fsPromises.appendFile(
      'events.log',
      `[${new Date().toISOString()}] ${message}\n`
    );
  } catch (err) {
    console.error('Logging error:', err.message);
  }
}

logEvent('Server started');
logEvent('User authenticated');
```

### Deleting Files

```javascript
const fs = require('fs');

// Asynchronous delete
fs.unlink('temp.txt', (err) => {
  if (err) {
    console.error('Error deleting file:', err);
    return;
  }
  console.log('File deleted');
});

// Synchronous delete
try {
  fs.unlinkSync('old-file.txt');
  console.log('File deleted synchronously');
} catch (err) {
  console.error('Cannot delete:', err.message);
}

// Using promises
async function cleanTempFiles() {
  try {
    await fsPromises.unlink('/tmp/cache.dat');
    console.log('Cache cleaned');
  } catch (err) {
    if (err.code === 'ENOENT') {
      console.log('File already removed');
    } else {
      throw err;
    }
  }
}
```

### Directory Operations

```javascript
const fs = require('fs');
const path = require('path');

// Create a directory
fs.mkdir('new-folder', (err) => {
  if (err) {
    console.error('Error creating directory:', err);
    return;
  }
  console.log('Directory created');
});

// Create nested directories
fs.mkdir('parent/child/grandchild', { recursive: true }, (err) => {
  if (err) {
    console.error('Error:', err);
    return;
  }
  console.log('Nested directories created');
});

// Read directory contents
fs.readdir('src', (err, files) => {
  if (err) {
    console.error('Error reading directory:', err);
    return;
  }
  console.log('Files:', files);
});

// Read directory with file types
fs.readdir('src', { withFileTypes: true }, (err, entries) => {
  if (err) {
    console.error('Error:', err);
    return;
  }
  entries.forEach((entry) => {
    const type = entry.isDirectory() ? 'Directory' : 'File';
    console.log(`${type}: ${entry.name}`);
  });
});

// Remove a directory
fs.rmdir('empty-folder', (err) => {
  if (err) {
    console.error('Error removing directory:', err);
    return;
  }
  console.log('Directory removed');
});

// Remove directory and all its contents
fs.rm('folder-with-contents', { recursive: true, force: true }, (err) => {
  if (err) {
    console.error('Error:', err);
    return;
  }
  console.log('Directory and contents removed');
});

// Synchronous directory operations
fs.mkdirSync('sync-folder');
const items = fs.readdirSync('.');
console.log('Current directory items:', items);
```

### File Info with stat

```javascript
const fs = require('fs');

// Get file statistics
fs.stat('package.json', (err, stats) => {
  if (err) {
    console.error('Error:', err);
    return;
  }
  console.log('Is file:', stats.isFile());
  console.log('Is directory:', stats.isDirectory());
  console.log('Size:', stats.size, 'bytes');
  console.log('Created:', stats.birthtime);
  console.log('Modified:', stats.mtime);
  console.log('Permissions:', stats.mode);
});

// Check if a file exists
fs.access('config.json', fs.constants.F_OK, (err) => {
  if (err) {
    console.log('File does not exist');
  } else {
    console.log('File exists');
  }
});

// Check file permissions
fs.access('script.sh', fs.constants.X_OK, (err) => {
  if (err) {
    console.log('File is not executable');
  } else {
    console.log('File is executable');
  }
});

// Using promises
async function getFileStats(filename) {
  try {
    const stats = await fsPromises.stat(filename);
    return {
      size: stats.size,
      created: stats.birthtime,
      modified: stats.mtime,
      isFile: stats.isFile()
    };
  } catch (err) {
    return null;
  }
}
```

### Streams

Streams are objects that let you read or write data continuously rather than all at once. They are especially useful for processing large files. Instead of loading an entire 1GB file into memory (which would likely crash your process), streams process it in small chunks.

**Four types of streams:**
- **Readable**: Source of data (e.g., reading a file, HTTP request body)
- **Writable**: Destination for data (e.g., writing a file, HTTP response)
- **Transform**: Modifies data as it passes through (e.g., compression, encryption)
- **Duplex**: Both readable and writable (e.g., TCP socket)

**Why streams matter:** Without streams, reading a large file requires loading the entire file into memory. With streams, you process one chunk at a time, keeping memory usage constant regardless of file size. For a 10GB file, a stream-based approach uses the same memory as a 1MB file.

#### Readable Streams

```javascript
const fs = require('fs');

// Create a readable stream
const readStream = fs.createReadStream('large-file.txt', {
  encoding: 'utf8',
  highWaterMark: 1024 // Buffer size of 1KB
});

readStream.on('data', (chunk) => {
  console.log(`Received ${chunk.length} characters`);
});

readStream.on('end', () => {
  console.log('Finished reading file');
});

readStream.on('error', (err) => {
  console.error('Read error:', err.message);
});

// Piping readable stream to process.stdout
const fileStream = fs.createReadStream('data.txt');
fileStream.pipe(process.stdout);
```

#### Writable Streams

```javascript
const fs = require('fs');

// Create a writable stream
const writeStream = fs.createWriteStream('output.txt');

writeStream.write('First line\n');
writeStream.write('Second line\n');
writeStream.write('Third line\n');

writeStream.end('Final line\n');

writeStream.on('finish', () => {
  console.log('Write complete');
});

writeStream.on('error', (err) => {
  console.error('Write error:', err.message);
});

// Piping data into a writable stream
const readable = fs.createReadStream('input.txt');
const writable = fs.createWriteStream('output-copy.txt');
readable.pipe(writable);
```

#### Transform Streams

```javascript
const { Transform } = require('stream');
const fs = require('fs');

// Create a transform stream that converts to uppercase
const toUpperCase = new Transform({
  transform(chunk, encoding, callback) {
    this.push(chunk.toString().toUpperCase());
    callback();
  }
});

// Pipe through transform
const input = fs.createReadStream('lowercase.txt');
const output = fs.createWriteStream('uppercase.txt');
input.pipe(toUpperCase).pipe(output);

// Transform stream that counts characters
const charCounter = new Transform({
  constructor() {
    super();
    this.count = 0;
  },
  transform(chunk, encoding, callback) {
    this.count += chunk.length;
    this.push(chunk);
    callback();
  },
  flush(callback) {
    console.log(`Total characters: ${this.count}`);
    callback();
  }
});

// Transform stream that adds line numbers
const addLineNumbers = new Transform({
  constructor() {
    super();
    this.lineNum = 1;
  },
  transform(chunk, encoding, callback) {
    const lines = chunk.toString().split('\n');
    const numbered = lines
      .map((line) => `${this.lineNum++}: ${line}`)
      .join('\n');
    this.push(numbered);
    callback();
  }
});

fs.createReadStream('code.js')
  .pipe(addLineNumbers)
  .pipe(fs.createWriteStream('numbered-code.js'));
```

#### Duplex Streams

```javascript
const { Duplex } = require('stream');

// Create a duplex stream that echoes input
const echoStream = new Duplex({
  write(chunk, encoding, callback) {
    console.log('Received:', chunk.toString());
    this.push(`Echo: ${chunk.toString()}\n`);
    callback();
  },
  read(size) {
    // Custom read logic
  }
});

echoStream.write('Hello');
echoStream.write('World');
```

---

## 27.3 HTTP Module

The `http` module allows Node.js to transfer data over the HyperText Transfer Protocol (HTTP). This is the foundation of web servers and APIs. When you visit a website, your browser sends an HTTP request to a server, which processes it and sends back an HTTP response. The `http` module lets you create these servers in Node.js.

**HTTP basics:** HTTP is a request-response protocol. A client (usually a browser) sends a request with a method (GET, POST, etc.), a URL, headers, and optionally a body. The server responds with a status code, headers, and a body. The `http` module provides objects representing both the request (`IncomingMessage`) and the response (`ServerResponse`).

### Creating an HTTP Server

```javascript
const http = require('http');

// Basic HTTP server
const server = http.createServer((req, res) => {
  res.writeHead(200, { 'Content-Type': 'text/plain' });
  res.end('Hello, World!\n');
});

server.listen(3000, () => {
  console.log('Server running at http://localhost:3000/');
});

// Server with hostname
const server2 = http.createServer((req, res) => {
  res.end('Welcome to the server!');
});

server2.listen(8080, '127.0.0.1', () => {
  console.log('Server running at http://127.0.0.1:8080/');
});
```

### Request and Response Objects

```javascript
const http = require('http');

const server = http.createServer((req, res) => {
  // Request object (IncomingMessage) contains all information about the incoming request:
  // - url: The path portion of the URL (e.g., '/users?page=1')
  // - method: HTTP method (GET, POST, PUT, DELETE, etc.)
  // - headers: Object containing all request headers
  // The request body is not directly available -- it arrives in chunks via events
  console.log('URL:', req.url);
  console.log('Method:', req.method);
  console.log('Headers:', req.headers);

  // Check request URL
  if (req.url === '/') {
    res.writeHead(200, { 'Content-Type': 'text/html' });
    res.end('<h1>Home Page</h1>');
  } else if (req.url === '/about') {
    res.writeHead(200, { 'Content-Type': 'text/html' });
    res.end('<h1>About Page</h1>');
  } else if (req.url === '/api/data') {
    const data = { message: 'Hello from API', timestamp: Date.now() };
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(data));
  } else {
    res.writeHead(404, { 'Content-Type': 'text/plain' });
    res.end('404 Not Found');
  }
});

server.listen(3000);
```

### Routing

```javascript
const http = require('http');
const url = require('url');

const routes = {
  GET: {
    '/': (req, res) => {
      res.writeHead(200, { 'Content-Type': 'text/html' });
      res.end('<h1>Home</h1>');
    },
    '/users': (req, res) => {
      const users = [
        { id: 1, name: 'Alice' },
        { id: 2, name: 'Bob' }
      ];
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(users));
    }
  },
  POST: {
    '/users': (req, res) => {
      let body = '';
      req.on('data', (chunk) => {
        body += chunk.toString();
      });
      req.on('end', () => {
        const newUser = JSON.parse(body);
        res.writeHead(201, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ id: 3, ...newUser }));
      });
    }
  }
};

const server = http.createServer((req, res) => {
  const parsedUrl = url.parse(req.url, true);
  const path = parsedUrl.pathname;
  const method = req.method;

  if (routes[method] && routes[method][path]) {
    routes[method][path](req, res);
  } else {
    res.writeHead(404, { 'Content-Type': 'text/plain' });
    res.end('Not Found');
  }
});

server.listen(3000);
```

### Serving Static Files

```javascript
const http = require('http');
const fs = require('fs');
const path = require('path');

const mimeTypes = {
  '.html': 'text/html',
  '.css': 'text/css',
  '.js': 'application/javascript',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.pdf': 'application/pdf'
};

const server = http.createServer((req, res) => {
  let filePath = path.join(__dirname, 'public', req.url === '/' ? 'index.html' : req.url);
  const ext = path.extname(filePath).toLowerCase();
  const contentType = mimeTypes[ext] || 'application/octet-stream';

  fs.readFile(filePath, (err, content) => {
    if (err) {
      if (err.code === 'ENOENT') {
        res.writeHead(404, { 'Content-Type': 'text/plain' });
        res.end('404 Not Found');
      } else {
        res.writeHead(500, { 'Content-Type': 'text/plain' });
        res.end('500 Internal Server Error');
      }
    } else {
      res.writeHead(200, { 'Content-Type': contentType });
      res.end(content);
    }
  });
});

server.listen(3000);
```

### Status Codes and Headers

```javascript
const http = require('http');

const server = http.createServer((req, res) => {
  // Success responses
  if (req.url === '/ok') {
    res.writeHead(200, {
      'Content-Type': 'text/plain',
      'X-Custom-Header': 'CustomValue',
      'Cache-Control': 'no-cache'
    });
    res.end('OK');
  }

  // Redirect
  if (req.url === '/old-page') {
    res.writeHead(301, { 'Location': '/new-page' });
    res.end();
  }

  // Bad request
  if (req.url === '/bad-request') {
    res.writeHead(400, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Bad Request' }));
  }

  // Unauthorized
  if (req.url === '/protected') {
    const authHeader = req.headers.authorization;
    if (!authHeader) {
      res.writeHead(401, {
        'Content-Type': 'application/json',
        'WWW-Authenticate': 'Basic realm="Example"'
      });
      res.end(JSON.stringify({ error: 'Unauthorized' }));
      return;
    }
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ message: 'Access granted' }));
  }

  // JSON response with CORS headers
  if (req.url === '/api/data') {
    res.writeHead(200, {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization'
    });
    res.end(JSON.stringify({ data: [1, 2, 3] }));
  }
});

server.listen(3000);
```

---

## 27.4 Express.js Basics

Express.js is a minimal and flexible Node.js web application framework that provides a robust set of features for web and mobile applications.

### Installation

```bash
# Install Express
npm install express

# Install with dependencies
npm install express body-parser cors helmet morgan
```

### Basic Server Setup

```javascript
const express = require('express');
const app = express();

app.get('/', (req, res) => {
  res.send('Hello, Express!');
});

app.listen(3000, () => {
  console.log('Express server running on port 3000');
});
```

### Routing

#### GET Routes

```javascript
const express = require('express');
const app = express();

// Simple GET route
app.get('/', (req, res) => {
  res.send('Home Page');
});

// Route with parameters
app.get('/users/:id', (req, res) => {
  const userId = req.params.id;
  res.send(`User ID: ${userId}`);
});

// Route with query parameters
app.get('/search', (req, res) => {
  const { q, page, limit } = req.query;
  res.json({
    query: q,
    page: parseInt(page) || 1,
    limit: parseInt(limit) || 10
  });
});

// Multiple route parameters
app.get('/users/:userId/posts/:postId', (req, res) => {
  const { userId, postId } = req.params;
  res.json({ userId: parseInt(userId), postId: parseInt(postId) });
});

// Wildcard routes
app.get('/files/*', (req, res) => {
  const filePath = req.params[0];
  res.send(`Requested file: ${filePath}`);
});

// Router-level middleware
const router = express.Router();

router.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

router.get('/items', (req, res) => {
  res.json(['Item 1', 'Item 2', 'Item 3']);
});

app.use('/api', router);
```

#### POST Routes

```javascript
const express = require('express');
const app = express();

// Parse JSON bodies
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// POST route
app.post('/users', (req, res) => {
  const { name, email, age } = req.body;

  // Validation
  if (!name || !email) {
    return res.status(400).json({ error: 'Name and email are required' });
  }

  const newUser = {
    id: Date.now(),
    name,
    email,
    age: age || null
  };

  res.status(201).json(newUser);
});

// POST with file upload
const multer = require('multer');
const upload = multer({ dest: 'uploads/' });

app.post('/upload', upload.single('file'), (req, res) => {
  res.json({
    message: 'File uploaded successfully',
    file: req.file
  });
});

// POST with multiple files
app.post('/upload-multiple', upload.array('files', 5), (req, res) => {
  res.json({
    message: 'Files uploaded',
    files: req.files
  });
});
```

#### PUT and DELETE Routes

```javascript
const express = require('express');
const app = express();
app.use(express.json());

// In-memory data store
let users = [
  { id: 1, name: 'Alice', email: 'alice@example.com' },
  { id: 2, name: 'Bob', email: 'bob@example.com' }
];

// PUT - Update entire resource
app.put('/users/:id', (req, res) => {
  const { id } = req.params;
  const { name, email, age } = req.body;

  const index = users.findIndex((u) => u.id === parseInt(id));
  if (index === -1) {
    return res.status(404).json({ error: 'User not found' });
  }

  users[index] = { id: parseInt(id), name, email, age };
  res.json(users[index]);
});

// PATCH - Update partial resource
app.patch('/users/:id', (req, res) => {
  const { id } = req.params;
  const updates = req.body;

  const index = users.findIndex((u) => u.id === parseInt(id));
  if (index === -1) {
    return res.status(404).json({ error: 'User not found' });
  }

  users[index] = { ...users[index], ...updates };
  res.json(users[index]);
});

// DELETE
app.delete('/users/:id', (req, res) => {
  const { id } = req.params;
  const index = users.findIndex((u) => u.id === parseInt(id));

  if (index === -1) {
    return res.status(404).json({ error: 'User not found' });
  }

  const deleted = users.splice(index, 1);
  res.json({ message: 'User deleted', user: deleted[0] });
});

app.listen(3000);
```

### Middleware

```javascript
const express = require('express');
const app = express();

// Application-level middleware
app.use((req, res, next) => {
  req.requestTime = new Date().toISOString();
  console.log(`Request received at ${req.requestTime}`);
  next();
});

// Built-in middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static('public'));

// Third-party middleware
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');

app.use(cors());
app.use(helmet());
app.use(morgan('combined'));

// Custom middleware factory
function authenticate(options = {}) {
  return (req, res, next) => {
    const token = req.headers.authorization?.split(' ')[1];

    if (!token) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    // Simulate token verification
    if (token === 'valid-token') {
      req.user = { id: 1, role: 'admin' };
      next();
    } else {
      res.status(403).json({ error: 'Invalid token' });
    }
  };
}

// Role-based middleware
function authorize(...roles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Insufficient permissions' });
    }

    next();
  };
}

// Rate limiting middleware
function rateLimit({ windowMs = 15 * 60 * 1000, max = 100 } = {}) {
  const requests = new Map();

  return (req, res, next) => {
    const ip = req.ip;
    const now = Date.now();

    if (!requests.has(ip)) {
      requests.set(ip, []);
    }

    const timestamps = requests.get(ip).filter((t) => now - t < windowMs);
    timestamps.push(now);
    requests.set(ip, timestamps);

    if (timestamps.length > max) {
      return res.status(429).json({ error: 'Too many requests' });
    }

    next();
  };
}

// Logging middleware
function logger(format = 'short') {
  return (req, res, next) => {
    const start = Date.now();

    res.on('finish', () => {
      const duration = Date.now() - start;
      const log = `${req.method} ${req.url} ${res.statusCode} ${duration}ms`;
      console.log(log);
    });

    next();
  };
}

// Route-specific middleware
app.get('/protected', authenticate(), (req, res) => {
  res.json({ message: 'Protected data', user: req.user });
});

app.get('/admin', authenticate(), authorize('admin'), (req, res) => {
  res.json({ message: 'Admin dashboard' });
});

app.get('/rate-limited', rateLimit({ max: 5 }), (req, res) => {
  res.json({ message: 'This endpoint is rate limited' });
});

app.get('/logged', logger('detailed'), (req, res) => {
  res.json({ message: 'This request is logged' });
});

app.listen(3000);
```

### Request and Response Objects

```javascript
const express = require('express');
const app = express();
app.use(express.json());

// Request object
app.get('/request-info', (req, res) => {
  const info = {
    // Request properties
    method: req.method,
    url: req.originalUrl,
    baseUrl: req.baseUrl,
    path: req.path,
    protocol: req.protocol,
    secure: req.secure,

    // Headers
    host: req.get('Host'),
    userAgent: req.get('User-Agent'),
    contentType: req.get('Content-Type'),
    allHeaders: req.headers,

    // Parameters
    query: req.query,
    params: req.params,
    body: req.body,

    // IP and connection
    ip: req.ip,
    ips: req.ips,
    hostname: req.hostname,

    // Cookies
    cookies: req.cookies,

    // Other
    fresh: req.fresh,
    stale: req.stale,
    xhr: req.xhr
  };

  res.json(info);
});

// Response object
app.get('/response-demo', (req, res) => {
  // Send methods
  res.send('Hello World');
  res.send(Buffer.from('Binary data'));
  res.send({ key: 'value' });
  res.send('<p>HTML content</p>');

  // JSON methods
  res.json({ message: 'JSON response' });
  res.jsonp({ message: 'JSONP response' });

  // Status methods
  res.status(200).send('OK');
  res.sendStatus(204);

  // Header methods
  res.set('X-Custom', 'value');
  res.set({ 'X-One': '1', 'X-Two': '2' });
  res.header('X-Another', 'value');

  // Content type
  res.type('json');
  res.type('.html');
  res.type('text/plain');

  // Redirect
  res.redirect('/new-location');
  res.redirect(301, '/permanent');
  res.redirect('/login');

  // Cookie
  res.cookie('sessionId', 'abc123', {
    maxAge: 900000,
    httpOnly: true,
    secure: true,
    sameSite: 'strict'
  });

  // Clear cookie
  res.clearCookie('sessionId');

  // Attachment (file download)
  res.attachment('report.pdf');
  res.download('/path/to/file.pdf', 'custom-name.pdf');

  // File download
  res.sendFile(path.join(__dirname, 'files', 'document.pdf'));

  // Render template
  res.render('index', { title: 'Home' });

  // End response
  res.end();
  res.end('Final data');
});

app.listen(3000);
```

### Error Handling

```javascript
const express = require('express');
const app = express();
app.use(express.json());

// Regular route
app.get('/users/:id', (req, res, next) => {
  const { id } = req.params;

  // Simulate finding a user
  const user = { id: parseInt(id), name: 'Alice' };

  if (!user) {
    // Pass error to error handler
    const error = new Error('User not found');
    error.status = 404;
    return next(error);
  }

  res.json(user);
});

// Async error handling
function asyncHandler(fn) {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

app.get('/async-data', asyncHandler(async (req, res) => {
  const data = await fetchDataFromDB();
  res.json(data);
}));

// Route-specific error handler
app.get('/risky', (req, res, next) => {
  try {
    // Risky operation
    const result = JSON.parse('invalid json');
    res.json(result);
  } catch (err) {
    next(err);
  }
});

// 404 handler (must be after all routes)
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Global error handler (must be last middleware)
app.use((err, req, res, next) => {
  console.error('Error:', err.stack);

  const status = err.status || 500;
  const message = err.message || 'Internal Server Error';

  res.status(status).json({
    error: {
      message,
      status,
      ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
    }
  });
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection:', reason);
});

// Handle uncaught exceptions
process.on('uncaughtException', (err) => {
  console.error('Uncaught Exception:', err);
  process.exit(1);
});

app.listen(3000);
```

### Static Files

```javascript
const express = require('express');
const path = require('path');
const app = express();

// Serve static files from 'public' directory
app.use(express.static('public'));

// Serve with virtual path prefix
app.use('/static', express.static('public'));

// Serve from absolute path
app.use('/files', express.static(path.join(__dirname, 'uploads')));

// Multiple static directories
app.use(express.static('public'));
app.use(express.static('assets'));

// Cache control for static files
app.use(express.static('public', {
  maxAge: '1d',
  etag: true,
  lastModified: true
}));

// Disable caching in development
app.use(express.static('public', {
  setHeaders: (res, filePath) => {
    if (filePath.endsWith('.html')) {
      res.setHeader('Cache-Control', 'no-cache');
    }
  }
}));

// Serve index.html for any route (SPA support)
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(3000);
```

---

## 27.5 Path Module

The `path` module provides utilities for working with file and directory paths.

### join and resolve

```javascript
const path = require('path');

// path.join - joins path segments
console.log(path.join('src', 'utils', 'helper.js'));
// Output: src/utils/helper.js (on Unix) or src\utils\helper.js (on Windows)

console.log(path.join('/home', 'user', 'docs'));
// Output: /home/user/docs

// join handles '..' and '.'
console.log(path.join('src', '..', 'lib', 'index.js'));
// Output: lib/index.js

// path.resolve - resolves to an absolute path
console.log(path.resolve('src', 'utils', 'helper.js'));
// Output: /current/working/directory/src/utils/helper.js

// resolve uses the rightmost path as the base
console.log(path.resolve('/home', '/var', 'file.txt'));
// Output: /var/file.txt

// resolve from relative path
console.log(path.resolve('foo', 'bar'));
// Output: /current/working/directory/foo/bar

// Practical use: finding project root
const projectRoot = path.resolve(__dirname, '..');
console.log('Project root:', projectRoot);
```

### basename, dirname, extname

```javascript
const path = require('path');

const filePath = '/home/user/documents/report.pdf';

// basename - final portion of a path
console.log(path.basename(filePath));
// Output: report.pdf

console.log(path.basename(filePath, '.pdf'));
// Output: report

// dirname - directory portion
console.log(path.dirname(filePath));
// Output: /home/user/documents

// extname - file extension
console.log(path.extname(filePath));
// Output: .pdf

console.log(path.extname('archive.tar.gz'));
// Output: .gz

console.log(path.extname('Makefile'));
// Output: (empty string)

// Additional path methods
console.log(path.parse(filePath));
// Output: { root: '/', dir: '/home/user/documents', base: 'report.pdf', ext: '.pdf', name: 'report' }

console.log(path.format({
  dir: '/home/user',
  base: 'file.txt'
}));
// Output: /home/user/file.txt

// Normalize - clean up path
console.log(path.normalize('/home//user/../user/./documents'));
// Output: /home/user/documents

// Relative path
console.log(path.relative('/home/user', '/home/user/documents/file.txt'));
// Output: documents/file.txt

console.log(path.relative('/a/b/c', '/a/d/e'));
// Output: ../../d/e

// isAbsolute
console.log(path.isAbsolute('/home/user')); // true
console.log(path.isAbsolute('relative/path')); // false
```

### Cross-Platform Paths

```javascript
const path = require('path');

// Using path.join for cross-platform paths
const configPath = path.join('config', 'app.json');
console.log(configPath); // Works on both Windows and Unix

// Using path.resolve for absolute cross-platform paths
const absPath = path.resolve('src', 'index.js');

// Platform-specific separators
console.log('Platform separator:', path.sep);
// Output: \ on Windows, / on Unix

// Platform-specific delimiter (for PATH-like strings)
console.log('Platform delimiter:', path.delimiter);
// Output: ; on Windows, : on Unix

// Normalize paths for the current platform
const mixedPath = 'src/utils/../utils/helper.js';
console.log(path.normalize(mixedPath));
// Output: src/utils/helper.js

// Using __dirname for reliable paths
const configDir = path.join(__dirname, 'config');
const dataFile = path.join(__dirname, 'data', 'records.json');

// Creating paths relative to current file
function getRelativePath(relativePath) {
  return path.resolve(__dirname, relativePath);
}

console.log(getRelativePath('../shared/utils.js'));
```

---

## 27.6 Events Module

Node.js uses an event-driven architecture. The `events` module provides the `EventEmitter` class, which is the foundation for event-driven programming.

### EventEmitter

```javascript
const EventEmitter = require('events');

// Create an EventEmitter instance
const emitter = new EventEmitter();

// Register event listeners
emitter.on('greet', (name) => {
  console.log(`Hello, ${name}!`);
});

emitter.on('greet', (name) => {
  console.log(`Welcome, ${name}!`);
});

// Emit the event
emitter.emit('greet', 'Alice');
// Output:
// Hello, Alice!
// Welcome, Alice!

// Check listener count
console.log('Greet listeners:', emitter.listenerCount('greet'));
// Output: 2

// Get listener functions
const listeners = emitter.listeners('greet');
console.log('Listener count:', listeners.length);
```

### on, emit, once

```javascript
const EventEmitter = require('events');

class OrderSystem extends EventEmitter {
  placeOrder(order) {
    console.log(`Order placed: ${order.id}`);
    this.emit('orderPlaced', order);
  }

  cancelOrder(order) {
    console.log(`Order cancelled: ${order.id}`);
    this.emit('orderCancelled', order);
  }
}

const orderSystem = new OrderSystem();

// Register event listeners
orderSystem.on('orderPlaced', (order) => {
  console.log(`Processing order ${order.id}`);
});

orderSystem.on('orderPlaced', (order) => {
  console.log(`Sending confirmation for order ${order.id}`);
});

// once - listener fires only once
orderSystem.once('orderCancelled', (order) => {
  console.log(`Order ${order.id} cancelled - notifying customer (once)`);
});

// Place orders
orderSystem.placeOrder({ id: 1001, item: 'Laptop' });
orderSystem.placeOrder({ id: 1002, item: 'Phone' });

// Cancel an order
orderSystem.cancelOrder({ id: 1001 });

// This second cancel won't trigger the listener
orderSystem.cancelOrder({ id: 1002 });

// Remove a specific listener
function handleOrder(order) {
  console.log(`Tracking order ${order.id}`);
}

orderSystem.on('orderPlaced', handleOrder);
orderSystem.placeOrder({ id: 1003, item: 'Tablet' });

// Remove the listener
orderSystem.removeListener('orderPlaced', handleOrder);
orderSystem.placeOrder({ id: 1004, item: 'Monitor' });
// 'Tracking order 1004' will NOT appear

// Remove all listeners for an event
orderSystem.removeAllListeners('orderPlaced');
```

### Custom Events

```javascript
const EventEmitter = require('events');

// Custom class extending EventEmitter
class TaskManager extends EventEmitter {
  constructor() {
    super();
    this.tasks = [];
  }

  addTask(task) {
    const newTask = {
      id: Date.now(),
      name: task,
      status: 'pending',
      createdAt: new Date()
    };
    this.tasks.push(newTask);
    this.emit('taskAdded', newTask);
    return newTask;
  }

  completeTask(taskId) {
    const task = this.tasks.find((t) => t.id === taskId);
    if (task) {
      task.status = 'completed';
      task.completedAt = new Date();
      this.emit('taskCompleted', task);
    } else {
      this.emit('taskError', { taskId, error: 'Task not found' });
    }
  }

  failTask(taskId, reason) {
    const task = this.tasks.find((t) => t.id === taskId);
    if (task) {
      task.status = 'failed';
      task.error = reason;
      this.emit('taskFailed', task);
    }
  }
}

// Usage
const taskManager = new TaskManager();

// Register listeners
taskManager.on('taskAdded', (task) => {
  console.log(`New task added: ${task.name} (ID: ${task.id})`);
});

taskManager.on('taskCompleted', (task) => {
  console.log(`Task completed: ${task.name}`);
});

taskManager.on('taskFailed', (task) => {
  console.log(`Task failed: ${task.name} - ${task.error}`);
});

taskManager.on('taskError', (error) => {
  console.error(`Task error: ${error.error}`);
});

// Add and manipulate tasks
taskManager.addTask('Write documentation');
taskManager.addTask('Fix login bug');
taskManager.addTask('Deploy to production');

const tasks = taskManager.tasks;
taskManager.completeTask(tasks[0].id);
taskManager.failTask(tasks[1].id, 'Cannot reproduce bug');
taskManager.completeTask(tasks[2].id);

// Error events
const emitter = new EventEmitter();

emitter.on('error', (err) => {
  console.error('Error event:', err.message);
});

emitter.emit('error', new Error('Something went wrong'));
```

---

## 27.7 Child Processes

Node.js can spawn child processes using the `child_process` module, allowing it to execute shell commands and run other programs.

### exec

```javascript
const { exec } = require('child_process');

// Execute a shell command
exec('ls -la', (error, stdout, stderr) => {
  if (error) {
    console.error('Error:', error.message);
    return;
  }
  if (stderr) {
    console.error('Stderr:', stderr);
    return;
  }
  console.log('Output:', stdout);
});

// Execute with options
exec('dir', { cwd: 'C:\\Users' }, (error, stdout, stderr) => {
  if (error) {
    console.error('Error:', error.message);
    return;
  }
  console.log(stdout);
});

// Execute with timeout
exec('ping -n 10 localhost', { timeout: 5000 }, (error, stdout, stderr) => {
  if (error) {
    if (error.killed) {
      console.log('Command was killed due to timeout');
    } else {
      console.error('Error:', error.message);
    }
    return;
  }
  console.log(stdout);
});

// Execute and capture max buffer
exec('echo "Hello World"', { maxBuffer: 1024 * 1024 }, (error, stdout) => {
  if (error) {
    console.error('Error:', error.message);
    return;
  }
  console.log(stdout.trim());
});
```

### spawn

```javascript
const { spawn } = require('child_process');

// Spawn a process
const child = spawn('ls', ['-la']);

// Listen for data events
child.stdout.on('data', (data) => {
  console.log(`Output: ${data.toString()}`);
});

child.stderr.on('data', (data) => {
  console.error(`Error: ${data.toString()}`);
});

child.on('close', (code) => {
  console.log(`Process exited with code ${code}`);
});

child.on('error', (err) => {
  console.error('Failed to start process:', err.message);
});

// Spawn with pipes
const grep = spawn('grep', ['node']);
const find = spawn('find', ['.']);

// Pipe find output to grep input
find.stdout.pipe(grep.stdin);

grep.stdout.on('data', (data) => {
  console.log('Found files:', data.toString());
});

find.stderr.on('data', (data) => {
  console.error(`Find error: ${data.toString()}`);
});

grep.stderr.on('data', (data) => {
  console.error(`Grep error: ${data.toString()}`);
});

// Spawn with environment variables
const env = { ...process.env, NODE_ENV: 'production' };
const build = spawn('npm', ['run', 'build'], { env });

build.stdout.pipe(process.stdout);
build.stderr.pipe(process.stderr);

build.on('close', (code) => {
  console.log(`Build finished with code ${code}`);
});
```

### fork

```javascript
// parent.js
const { fork } = require('child_process');

// Fork a child process
const child = fork('./worker.js');

// Send message to child
child.send({ type: 'start', data: { file: 'data.txt' } });

// Listen for messages from child
child.on('message', (msg) => {
  console.log('Received from child:', msg);
});

child.on('exit', (code) => {
  console.log(`Child process exited with code ${code}`);
});
```

```javascript
// worker.js
process.on('message', (msg) => {
  console.log('Received from parent:', msg);

  if (msg.type === 'start') {
    // Do some work
    const result = { status: 'complete', data: 'Processed ' + msg.data.file };
    process.send(result);
  }
});

// Handle errors
process.on('error', (err) => {
  console.error('Worker error:', err);
});

// Clean exit
process.on('SIGTERM', () => {
  console.log('Worker shutting down...');
  process.exit(0);
});
```

### IPC Communication

```javascript
// parent.js
const { fork } = require('child_process');

const worker = fork('./compute.js');

worker.on('message', (msg) => {
  console.log(`Result: ${msg.result}`);
});

worker.on('error', (err) => {
  console.error('Worker error:', err);
});

// Send work to the child process
worker.send({ number: 42 });
worker.send({ number: 100 });
worker.send({ number: 256 });
```

```javascript
// compute.js
process.on('message', (msg) => {
  const result = computeExpensiveOperation(msg.number);
  process.send({ result });
});

function computeExpensiveOperation(n) {
  let sum = 0;
  for (let i = 0; i < n * 1000000; i++) {
    sum += Math.sqrt(i);
  }
  return sum.toFixed(2);
}

// Send ready signal
process.send({ ready: true });
```

```javascript
// Advanced IPC: Worker pool
const { fork } = require('child_process');

class WorkerPool {
  constructor(workerPath, size) {
    this.workers = [];
    this.taskQueue = [];
    this.workerAvailability = new Map();

    for (let i = 0; i < size; i++) {
      const worker = fork(workerPath);
      this.workers.push(worker);
      this.workerAvailability.set(worker, true);

      worker.on('message', (result) => {
        if (result.callback) {
          result.callback(null, result);
        }
        this.workerAvailability.set(worker, true);
        this.processQueue();
      });

      worker.on('error', (err) => {
        console.error(`Worker ${i} error:`, err);
        this.workerAvailability.set(worker, true);
        this.processQueue();
      });
    }
  }

  executeTask(task) {
    return new Promise((resolve, reject) => {
      const availableWorker = this.workers.find(
        (w) => this.workerAvailability.get(w)
      );

      if (availableWorker) {
        this.workerAvailability.set(availableWorker, false);
        availableWorker.send({ ...task, callback: null });
        availableWorker.once('message', (result) => resolve(result));
      } else {
        this.taskQueue.push({ task, resolve, reject });
      }
    });
  }

  processQueue() {
    if (this.taskQueue.length === 0) return;

    const availableWorker = this.workers.find(
      (w) => this.workerAvailability.get(w)
    );

    if (availableWorker) {
      const { task, resolve } = this.taskQueue.shift();
      this.workerAvailability.set(availableWorker, false);
      availableWorker.send({ ...task, callback: null });
      availableWorker.once('message', (result) => resolve(result));
    }
  }

  shutdown() {
    this.workers.forEach((worker) => worker.kill());
  }
}
```

---

## 27.8 Modules in Node.js

Node.js uses a module system to organize code. It supports both CommonJS (`require`) and ES Modules (`import/export`) syntax.

### require vs import

```javascript
// CommonJS (require)
const fs = require('fs');
const path = require('path');
const { readFile, writeFile } = require('fs');
const myModule = require('./myModule');

// ES Modules (import)
import fs from 'fs';
import { readFile, writeFile } from 'fs/promises';
import path from 'path';
import myModule from './myModule.js';

// Dynamic import (ES Modules)
async function loadModule() {
  const { default: lodash } = await import('lodash');
  const result = lodash.chunk([1, 2, 3, 4, 5], 2);
  console.log(result);
}

// Conditional import
async function loadPlatformModule() {
  if (process.platform === 'win32') {
    const { default: windowsUtils } = await import('./windowsUtils.js');
    return windowsUtils;
  } else {
    const { default: unixUtils } = await import('./unixUtils.js');
    return unixUtils;
  }
}
```

### module.exports vs exports

```javascript
// CommonJS exports

//方式1: Using module.exports for a single export
// math.js
module.exports = function add(a, b) {
  return a + b;
};

// usage
const add = require('./math');
console.log(add(2, 3)); // 5

// 方式2: Exporting an object
// calculator.js
module.exports = {
  add(a, b) {
    return a + b;
  },
  subtract(a, b) {
    return a - b;
  },
  multiply(a, b) {
    return a * b;
  },
  divide(a, b) {
    if (b === 0) throw new Error('Division by zero');
    return a / b;
  }
};

// usage
const calc = require('./calculator');
console.log(calc.add(5, 3)); // 8

// 方式3: Using exports (cannot reassign)
// stringUtils.js
exports.capitalize = function (str) {
  return str.charAt(0).toUpperCase() + str.slice(1);
};

exports.truncate = function (str, length) {
  return str.length > length ? str.slice(0, length) + '...' : str;
};

exports.slugify = function (str) {
  return str
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^\w-]+/g, '');
};

// usage
const { capitalize, truncate, slugify } = require('./stringUtils');
console.log(capitalize('hello')); // Hello
console.log(truncate('Hello World', 5)); // Hello...
console.log(slugify('Hello World!')); // hello-world

// ES Module exports
// logger.js
export function log(message) {
  console.log(`[LOG]: ${message}`);
}

export function error(message) {
  console.error(`[ERROR]: ${message}`);
}

export function warn(message) {
  console.warn(`[WARN]: ${message}`);
}

export default class Logger {
  constructor(prefix) {
    this.prefix = prefix;
  }

  log(msg) {
    console.log(`[${this.prefix}]: ${msg}`);
  }
}

// usage
import Logger, { log, error, warn } from './logger.js';
const logger = new Logger('App');
logger.log('Server started');
```

### Built-in Modules

```javascript
// os module - Operating system utilities
const os = require('os');

console.log('Platform:', os.platform());
console.log('Architecture:', os.arch());
console.log('CPUs:', os.cpus().length);
console.log('Total memory:', os.totalmem());
console.log('Free memory:', os.freemem());
console.log('Home directory:', os.homedir());
console.log('Uptime:', os.uptime(), 'seconds');

// url module - URL parsing
const url = require('url');

const myUrl = new URL('https://example.com:8080/path?q=search#hash');
console.log('Protocol:', myUrl.protocol); // https:
console.log('Host:', myUrl.host); // example.com:8080
console.log('Pathname:', myUrl.pathname); // /path
console.log('Search:', myUrl.search); // ?q=search
console.log('Hash:', myUrl.hash); // #hash

// Query string module
const queryString = require('querystring');

const qs = queryString.parse('name=Alice&age=30&city=NYC');
console.log(qs); // { name: 'Alice', age: '30', city: 'NYC' }

const str = queryString.stringify({ name: 'Bob', age: 25 });
console.log(str); // name=Bob&age=25

// Crypto module - Cryptographic functionality
const crypto = require('crypto');

// Hash generation
const hash = crypto.createHash('sha256')
  .update('Hello, World!')
  .digest('hex');
console.log('SHA256:', hash);

// Random bytes
const randomBytes = crypto.randomBytes(16).toString('hex');
console.log('Random:', randomBytes);

// HMAC
const hmac = crypto.createHmac('sha256', 'secret-key')
  .update('Hello')
  .digest('hex');
console.log('HMAC:', hmac);

// Util module - Utility functions
const util = require('util');

// Format string
console.log(util.format('Hello %s, you are %d years old', 'Alice', 30));

// Inspect objects
const obj = { name: 'Bob', scores: [95, 87, 92] };
console.log(util.inspect(obj, { colors: true, depth: null }));

// Promisify callback-based functions
const fs2 = require('fs');
const readFileAsync = util.promisify(fs2.readFile);

async function readWithPromisify() {
  const data = await readFileAsync('data.txt', 'utf8');
  console.log(data);
}

// Assert module - Testing assertions
const assert = require('assert');

assert.strictEqual(1 + 1, 2);
assert.deepStrictEqual([1, 2], [1, 2]);
assert.throws(() => {
  throw new Error('Test error');
}, /Test error/);

// Console module
const console2 = require('console');

// Timer
console.time('Operation');
// ... some operation
console.timeEnd('Operation');

// Group output
console.group('Group 1');
console.log('Item 1');
console.log('Item 2');
console.groupEnd();

// Table output
const users = [
  { name: 'Alice', age: 30 },
  { name: 'Bob', age: 25 }
];
console.table(users);
```

---

## Summary

Node.js provides a powerful runtime environment for building scalable network applications. Key concepts covered in this chapter:

1. **Node.js Architecture**: V8 engine, event-driven, non-blocking I/O model
2. **File System Module**: Reading, writing, deleting files and directories, working with streams
3. **HTTP Module**: Creating servers, handling requests and responses, routing, serving static files
4. **Express.js**: Web framework with routing, middleware, error handling, and static file serving
5. **Path Module**: Cross-platform path manipulation utilities
6. **Events Module**: EventEmitter class for event-driven programming
7. **Child Processes**: Spawning processes with exec, spawn, and fork for parallel execution
8. **Modules**: CommonJS and ES Module systems for code organization

Master these fundamentals to build robust server-side applications, APIs, and microservices with Node.js.

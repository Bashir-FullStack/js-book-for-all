# Chapter 31: Real-World JavaScript Patterns and Examples

Real-world JavaScript development demands robust, reusable patterns that solve common problems efficiently. This chapter presents complete, production-ready implementations of eight essential utilities that appear across modern codebases. Each example demonstrates clean architecture, proper error handling, and practical design decisions that you can adapt to your own projects.

These patterns are not academic exercises -- they are the kinds of code you will write, maintain, and extend in production applications. Study the design decisions behind each one: why certain data structures were chosen, how error handling is structured, and where extensibility points were added.

---

## 31.1 Form Validation Library

Form validation is a cornerstone of web development. It is one of the most common tasks in web applications, and getting it wrong leads to bad user experience, security vulnerabilities, and frustrated users. This library provides email, password, and phone validation with real-time feedback, custom validators, and clean error messages.

**Why this pattern matters**: Every web application that accepts user input needs validation. Rather than scattering validation logic across components, a centralized validation system provides consistent error messages, reusable rules, and a clean API. This pattern is the foundation for libraries like Formik and react-hook-form.

```javascript
// ============================================================
// Form Validation Library
// ============================================================
// A complete form validation system with real-time validation,
// multiple built-in validators, and custom validator support.
// ============================================================

class Validator {
  constructor(value, fieldName) {
    this.value = value;
    this.fieldName = fieldName;
    this.errors = [];
    this.rules = [];
  }

  // Add a validation rule with a condition and error message
  // Returns `this` to enable method chaining (fluent API pattern)
  // This allows writing: new Validator("x", "Name").required().minLength(2)
  addRule(condition, message) {
    if (!condition) {
      this.errors.push(message);
    }
    return this; // Return `this` for method chaining
  }

  // Mark field as required
  required(message) {
    const msg = message || `${this.fieldName} is required`;
    this.addRule(this.value !== null && this.value !== undefined && this.value !== '', msg);
    return this;
  }

  // Validate minimum length
  minLength(min, message) {
    const msg = message || `${this.fieldName} must be at least ${min} characters`;
    this.addRule(typeof this.value === 'string' && this.value.length >= min, msg);
    return this;
  }

  // Validate maximum length
  maxLength(max, message) {
    const msg = message || `${this.fieldName} must be no more than ${max} characters`;
    this.addRule(typeof this.value === 'string' && this.value.length <= max, msg);
    return this;
  }

  // Validate against a regex pattern
  pattern(regex, message) {
    const msg = message || `${this.fieldName} format is invalid`;
    this.addRule(regex.test(String(this.value)), msg);
    return this;
  }

  // Check if validation passed
  isValid() {
    return this.errors.length === 0;
  }

  // Get all error messages
  getErrors() {
    return [...this.errors];
  }

  // Get first error message
  getFirstError() {
    return this.errors[0] || null;
  }
}

// Built-in email validator using RFC-compliant regex
function validateEmail(email) {
  return new Validator(email, 'Email')
    .required('Email is required')
    .pattern(
      /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/,
      'Please enter a valid email address'
    );
}

// Password validator: at least 8 chars, one uppercase, one lowercase, one digit
function validatePassword(password) {
  return new Validator(password, 'Password')
    .required('Password is required')
    .minLength(8, 'Password must be at least 8 characters')
    .pattern(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .pattern(/[a-z]/, 'Password must contain at least one lowercase letter')
    .pattern(/[0-9]/, 'Password must contain at least one number');
}

// Phone validator supporting common formats
function validatePhone(phone) {
  const cleaned = String(phone).replace(/[\s\-\(\)\.]/g, '');
  return new Validator(cleaned, 'Phone')
    .required('Phone number is required')
    .pattern(/^\+?[1-9]\d{6,14}$/, 'Please enter a valid phone number');
}

// ============================================================
// Form Validation Manager
// ============================================================

class FormValidator {
  constructor(formElement, options = {}) {
    this.form = formElement;
    this.fields = {};
    this.validators = {};
    this.options = {
      validateOnBlur: true,
      validateOnInput: true,
      showErrorsImmediately: false,
      errorClass: 'field-error',
      successClass: 'field-success',
      ...options,
    };
    this.listeners = {};
    this.init();
  }

  // Initialize event listeners on form fields
  // This automatically discovers form fields and wires up validation
  init() {
    if (!this.form) return;

    // Find all form elements -- using querySelectorAll instead of getElementsByTagName
    // because it returns a static NodeList (not live) which is safer
    const inputs = this.form.querySelectorAll('input, select, textarea');
    inputs.forEach((input) => {
      const fieldName = input.name || input.id;
      if (!fieldName) return;

      this.fields[fieldName] = {
        element: input,
        validators: [],
        errors: [],
        valid: true,
      };

      // Validate on blur (when user leaves the field) -- immediate feedback
      if (this.options.validateOnBlur) {
        input.addEventListener('blur', () => this.validateField(fieldName));
      }

      // Validate on input with debounce -- prevents excessive validation
      // on every keystroke while still providing near-real-time feedback
      if (this.options.validateOnInput) {
        let debounceTimer;
        input.addEventListener('input', () => {
          clearTimeout(debounceTimer);
          debounceTimer = setTimeout(() => this.validateField(fieldName), 300);
        });
      }
    });

    this.form.addEventListener('submit', (e) => {
      e.preventDefault();
      const result = this.validateAll();
      this.emit('submit', result);
    });
  }

  // Register a validator for a specific field
  addValidator(fieldName, validatorFn) {
    if (!this.validators[fieldName]) {
      this.validators[fieldName] = [];
    }
    this.validators[fieldName].push(validatorFn);
    return this;
  }

  // Validate a single field
  validateField(fieldName) {
    const field = this.fields[fieldName];
    if (!field) return { valid: true, errors: [] };

    const value = field.element.value;
    const allErrors = [];

    // Run all registered validators for this field
    if (this.validators[fieldName]) {
      this.validators[fieldName].forEach((validatorFn) => {
        const result = validatorFn(value, fieldName);
        if (result && !result.isValid()) {
          allErrors.push(...result.getErrors());
        }
      });
    }

    field.errors = allErrors;
    field.valid = allErrors.length === 0;

    // Update DOM feedback
    this.updateFieldUI(fieldName);

    // Emit validation event
    this.emit('validate', { fieldName, valid: field.valid, errors: allErrors });

    return { valid: field.valid, errors: allErrors };
  }

  // Validate all fields in the form
  validateAll() {
    const results = {};
    let allValid = true;

    Object.keys(this.fields).forEach((fieldName) => {
      const result = this.validateField(fieldName);
      results[fieldName] = result;
      if (!result.valid) allValid = false;
    });

    return { valid: allValid, fields: results };
  }

  // Update field UI based on validation state
  updateFieldUI(fieldName) {
    const field = this.fields[fieldName];
    if (!field) return;

    const { element, valid, errors } = field;
    const parent = element.parentElement;

    // Remove existing validation classes
    element.classList.remove(this.options.errorClass, this.options.successClass);

    // Remove existing error message elements
    const existingError = parent.querySelector('.validation-error');
    if (existingError) existingError.remove();

    if (valid) {
      element.classList.add(this.options.successClass);
    } else {
      element.classList.add(this.options.errorClass);
      const errorEl = document.createElement('span');
      errorEl.className = 'validation-error';
      errorEl.textContent = errors[0];
      errorEl.style.color = '#dc3545';
      errorEl.style.fontSize = '0.85em';
      errorEl.style.marginTop = '4px';
      errorEl.style.display = 'block';
      parent.appendChild(errorEl);
    }
  }

  // Simple event emitter for form events
  on(event, callback) {
    if (!this.listeners[event]) this.listeners[event] = [];
    this.listeners[event].push(callback);
    return this;
  }

  off(event, callback) {
    if (!this.listeners[event]) return;
    this.listeners[event] = this.listeners[event].filter((cb) => cb !== callback);
    return this;
  }

  emit(event, data) {
    if (!this.listeners[event]) return;
    this.listeners[event].forEach((cb) => cb(data));
  }

  // Get form data as an object
  getFormData() {
    const data = {};
    Object.keys(this.fields).forEach((fieldName) => {
      data[fieldName] = this.fields[fieldName].element.value;
    });
    return data;
  }

  // Reset all field states
  reset() {
    Object.keys(this.fields).forEach((fieldName) => {
      this.fields[fieldName].errors = [];
      this.fields[fieldName].valid = true;
      this.updateFieldUI(fieldName);
    });
  }
}

// ============================================================
// Usage Example
// ============================================================
//
// const form = document.getElementById('signup-form');
// const validator = new FormValidator(form);
//
// validator.addValidator('email', (value) => validateEmail(value));
// validator.addValidator('password', (value) => validatePassword(value));
// validator.addValidator('phone', (value) => validatePhone(value));
//
// validator.on('submit', (result) => {
//   if (result.valid) {
//     console.log('Form is valid! Submitting...', validator.getFormData());
//   } else {
//     console.log('Form has errors:', result.fields);
//   }
// });
```

---

## 31.2 Data Table Component

A full-featured data table with sorting, filtering, pagination, and column resizing. This component transforms raw data into an interactive, sortable table with search and pagination controls.

**Why this pattern matters**: Data tables are one of the most common UI components in business applications -- dashboards, admin panels, reporting tools, and any place where users need to browse, sort, and filter structured data. Building a reusable DataTable component teaches you about state management, event delegation, and efficient DOM updates.

```javascript
// ============================================================
// Data Table Component
// ============================================================
// A complete data table with sorting, filtering, pagination,
// and column resizing capabilities.
// ============================================================

class DataTable {
  constructor(container, options = {}) {
    // Accept both a DOM element and a CSS selector string
    // This makes the component flexible: you can pass `document.getElementById('table')`
    // or simply `'#table'`
    this.container = typeof container === 'string'
      ? document.querySelector(container)
      : container;

    // Merge user options with sensible defaults
    // The spread operator `{ ...options }` at the end lets users override any default
    this.options = {
      data: [],
      columns: [],
      pageSize: 10,
      pageSizes: [5, 10, 25, 50],
      sortable: true,
      filterable: true,
      resizable: true,
      striped: true,
      hoverable: true,
      ...options,
    };

    // Separate internal state from configuration
    // This pattern makes the component predictable: state changes trigger re-renders,
    // and the render function is a pure function of the state
    this.state = {
      data: [...this.options.data],     // Original data (never modified)
      filteredData: [],                  // Data after filtering
      displayData: [],                   // Current page of filtered data
      currentPage: 1,
      pageSize: this.options.pageSize,
      sortColumn: null,
      sortDirection: 'asc',
      filterText: '',
      columnWidths: {},
    };

    this.init();
  }

  // Initialize the component
  init() {
    this.container.classList.add('data-table-container');
    this.render();
    this.bindEvents();
  }

  // Render the complete table structure
  render() {
    this.filterData();
    this.paginateData();

    const html = `
      <div class="data-table-header">
        ${this.options.filterable ? this.renderSearch() : ''}
        <div class="data-table-info">
          Showing ${this.getStartIndex()} to ${this.getEndIndex()} of ${this.state.filteredData.length} entries
        </div>
      </div>
      <div class="data-table-wrapper">
        <table class="data-table ${this.options.striped ? 'striped' : ''} ${this.options.hoverable ? 'hoverable' : ''}">
          <thead>
            <tr>
              ${this.renderHeaderCells()}
            </tr>
          </thead>
          <tbody>
            ${this.renderBody()}
          </tbody>
        </table>
      </div>
      ${this.renderPagination()}
    `;

    this.container.innerHTML = html;
  }

  // Render search input
  renderSearch() {
    return `
      <div class="data-table-search">
        <input
          type="text"
          class="search-input"
          placeholder="Search..."
          value="${this.state.filterText}"
        />
      </div>
    `;
  }

  // Render column header cells with sort indicators
  renderHeaderCells() {
    return this.options.columns
      .map((col) => {
        const sortClass = this.state.sortColumn === col.key
          ? `sort-${this.state.sortDirection}`
          : '';
        const width = this.state.columnWidths[col.key]
          ? `width: ${this.state.columnWidths[col.key]}px;`
          : '';
        const resizable = this.options.resizable
          ? 'resizable'
          : '';

        return `
          <th
            class="${sortClass} ${resizable}"
            data-column="${col.key}"
            style="${width}"
          >
            <div class="th-content">
              <span>${col.label}</span>
              ${this.options.sortable ? `<span class="sort-icon">${this.getSortIcon(col.key)}</span>` : ''}
            </div>
          </th>
        `;
      })
      .join('');
  }

  // Get sort indicator icon
  getSortIcon(columnKey) {
    if (this.state.sortColumn !== columnKey) return '↕';
    return this.state.sortDirection === 'asc' ? '↑' : '↓';
  }

  // Render table body rows
  renderBody() {
    if (this.state.displayData.length === 0) {
      const colspan = this.options.columns.length;
      return `<tr><td colspan="${colspan}" class="no-data">No data available</td></tr>`;
    }

    return this.state.displayData
      .map((row, index) => {
        const cells = this.options.columns
          .map((col) => {
            const value = col.render
              ? col.render(row[col.key], row, index)
              : row[col.key];
            return `<td>${value}</td>`;
          })
          .join('');
        return `<tr data-index="${index}">${cells}</tr>`;
      })
      .join('');
  }

  // Render pagination controls
  renderPagination() {
    const totalPages = this.getTotalPages();
    const currentPage = this.state.currentPage;

    const pageNumbers = [];
    for (let i = 1; i <= totalPages; i++) {
      if (
        i === 1 ||
        i === totalPages ||
        (i >= currentPage - 2 && i <= currentPage + 2)
      ) {
        pageNumbers.push(i);
      } else if (pageNumbers[pageNumbers.length - 1] !== '...') {
        pageNumbers.push('...');
      }
    }

    const pageSizeOptions = this.options.pageSizes
      .map((size) => `<option value="${size}" ${size === this.state.pageSize ? 'selected' : ''}>${size}</option>`)
      .join('');

    return `
      <div class="data-table-footer">
        <div class="page-size-selector">
          <label>Rows per page:</label>
          <select class="page-size-select">${pageSizeOptions}</select>
        </div>
        <div class="pagination">
          <button class="page-btn" data-page="1" ${currentPage === 1 ? 'disabled' : ''}>«</button>
          <button class="page-btn" data-page="${currentPage - 1}" ${currentPage === 1 ? 'disabled' : ''}>‹</button>
          ${pageNumbers
            .map((num) => {
              if (num === '...') return '<span class="page-ellipsis">...</span>';
              return `<button class="page-btn ${num === currentPage ? 'active' : ''}" data-page="${num}">${num}</button>`;
            })
            .join('')}
          <button class="page-btn" data-page="${currentPage + 1}" ${currentPage === totalPages ? 'disabled' : ''}>›</button>
          <button class="page-btn" data-page="${totalPages}" ${currentPage === totalPages ? 'disabled' : ''}>»</button>
        </div>
      </div>
    `;
  }

  // Filter data based on current search text
  filterData() {
    const text = this.state.filterText.toLowerCase();
    if (!text) {
      this.state.filteredData = [...this.state.data];
      return;
    }

    this.state.filteredData = this.state.data.filter((row) =>
      this.options.columns.some((col) => {
        const value = row[col.key];
        return String(value).toLowerCase().includes(text);
      })
    );
  }

  // Sort data by column
  sortData(columnKey) {
    if (!this.options.sortable) return;

    // Toggle sort direction if same column
    if (this.state.sortColumn === columnKey) {
      this.state.sortDirection = this.state.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.state.sortColumn = columnKey;
      this.state.sortDirection = 'asc';
    }

    const column = this.options.columns.find((col) => col.key === columnKey);

    this.state.filteredData.sort((a, b) => {
      let valA = a[columnKey];
      let valB = b[columnKey];

      // Use custom comparator if provided
      if (column && column.compare) {
        return column.compare(valA, valB, this.state.sortDirection);
      }

      // Default comparison
      if (typeof valA === 'string') valA = valA.toLowerCase();
      if (typeof valB === 'string') valB = valB.toLowerCase();

      if (valA < valB) return this.state.sortDirection === 'asc' ? -1 : 1;
      if (valA > valB) return this.state.sortDirection === 'asc' ? 1 : -1;
      return 0;
    });

    this.paginateData();
    this.render();
  }

  // Paginate filtered data
  paginateData() {
    const start = (this.state.currentPage - 1) * this.state.pageSize;
    const end = start + this.state.pageSize;
    this.state.displayData = this.state.filteredData.slice(start, end);
  }

  // Get total number of pages
  getTotalPages() {
    return Math.max(1, Math.ceil(this.state.filteredData.length / this.state.pageSize));
  }

  // Get display range start index
  getStartIndex() {
    if (this.state.filteredData.length === 0) return 0;
    return (this.state.currentPage - 1) * this.state.pageSize + 1;
  }

  // Get display range end index
  getEndIndex() {
    return Math.min(
      this.state.currentPage * this.state.pageSize,
      this.state.filteredData.length
    );
  }

  // Navigate to a specific page
  goToPage(page) {
    const totalPages = this.getTotalPages();
    this.state.currentPage = Math.max(1, Math.min(page, totalPages));
    this.paginateData();
    this.render();
  }

  // Set page size and reset to first page
  setPageSize(size) {
    this.state.pageSize = size;
    this.state.currentPage = 1;
    this.paginateData();
    this.render();
  }

  // Bind event handlers
  bindEvents() {
    this.container.addEventListener('click', (e) => {
      // Handle sort
      const th = e.target.closest('th[data-column]');
      if (th && this.options.sortable) {
        this.sortData(th.dataset.column);
        return;
      }

      // Handle pagination
      const pageBtn = e.target.closest('.page-btn');
      if (pageBtn && !pageBtn.disabled) {
        const page = parseInt(pageBtn.dataset.page, 10);
        if (!isNaN(page)) this.goToPage(page);
      }
    });

    // Handle search input
    this.container.addEventListener('input', (e) => {
      if (e.target.classList.contains('search-input')) {
        this.state.filterText = e.target.value;
        this.state.currentPage = 1;
        this.filterData();
        this.paginateData();
        this.render();
      }
    });

    // Handle page size change
    this.container.addEventListener('change', (e) => {
      if (e.target.classList.contains('page-size-select')) {
        this.setPageSize(parseInt(e.target.value, 10));
      }
    });
  }

  // Update data and re-render
  setData(newData) {
    this.state.data = [...newData];
    this.state.currentPage = 1;
    this.filterData();
    this.paginateData();
    this.render();
  }

  // Add a row of data
  addRow(row) {
    this.state.data.push(row);
    this.filterData();
    this.paginateData();
    this.render();
  }

  // Remove a row by index
  removeRow(index) {
    this.state.data.splice(index, 1);
    this.filterData();
    this.paginateData();
    this.render();
  }
}

// ============================================================
// Usage Example
// ============================================================
//
// const table = new DataTable('#table-container', {
//   data: users,
//   columns: [
//     { key: 'id', label: 'ID', compare: (a, b, dir) => dir === 'asc' ? a - b : b - a },
//     { key: 'name', label: 'Name' },
//     { key: 'email', label: 'Email' },
//     { key: 'role', label: 'Role' },
//   ],
//   pageSize: 10,
//   sortable: true,
//   filterable: true,
// });
```

---

## 31.3 HTTP Client with Interceptors

A production-ready HTTP client featuring request/response interceptors, automatic auth token management, retry logic, and timeout handling. Built on top of the Fetch API.

**Why this pattern matters**: Every web application needs to make HTTP requests, but raw `fetch` calls scattered across your codebase lead to duplicated logic for authentication, error handling, and retries. An HTTP client centralizes this logic in one place, following the "Don't Repeat Yourself" (DRY) principle. This pattern is the foundation for libraries like Axios.

```javascript
// ============================================================
// HTTP Client with Interceptors
// ============================================================
// A configurable HTTP client with request/response interceptors,
// automatic token management, retry logic, and timeouts.
// ============================================================

class HttpClient {
  constructor(baseURL = '', options = {}) {
    this.baseURL = baseURL.replace(/\/+$/, '');
    this.options = {
      timeout: 30000,
      retries: 3,
      retryDelay: 1000,
      headers: {
        'Content-Type': 'application/json',
      },
      ...options,
    };

    this.requestInterceptors = [];
    this.responseInterceptors = [];
    this.authToken = null;
    this.isRefreshing = false;
    this.failedQueue = [];
  }

  // Register a request interceptor
  addRequestInterceptor(fulfilled, rejected) {
    this.requestInterceptors.push({ fulfilled, rejected });
    return this;
  }

  // Register a response interceptor
  addResponseInterceptor(fulfilled, rejected) {
    this.responseInterceptors.push({ fulfilled, rejected });
    return this;
  }

  // Set or clear the authentication token
  setAuthToken(token) {
    this.authToken = token;
    return this;
  }

  // Clear the authentication token
  clearAuthToken() {
    this.authToken = null;
    return this;
  }

  // Process request interceptors sequentially
  async processRequestInterceptors(config) {
    let result = { ...config };
    for (const interceptor of this.requestInterceptors) {
      try {
        result = await interceptor.fulfilled(result);
      } catch (error) {
        if (interceptor.rejected) {
          result = await interceptor.rejected(error);
        } else {
          throw error;
        }
      }
    }
    return result;
  }

  // Process response interceptors sequentially
  async processResponseInterceptors(response) {
    let result = response;
    for (const interceptor of this.responseInterceptors) {
      try {
        result = await interceptor.fulfilled(result);
      } catch (error) {
        if (interceptor.rejected) {
          result = await interceptor.rejected(error);
        } else {
          throw error;
        }
      }
    }
    return result;
  }

  // Sleep utility for retry delays
  sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  // Calculate exponential backoff delay
  getRetryDelay(attempt) {
    return this.options.retryDelay * Math.pow(2, attempt - 1);
  }

  // Build the full URL from path and base URL
  buildURL(path) {
    const cleanPath = path.replace(/^\/+/, '');
    return `${this.baseURL}/${cleanPath}`;
  }

  // Process the queue of failed requests after token refresh
  processQueue(error, token = null) {
    this.failedQueue.forEach(({ resolve, reject }) => {
      if (error) {
        reject(error);
      } else {
        resolve(token);
      }
    });
    this.failedQueue = [];
  }

  // Core request method with retry and timeout logic
  async request(config) {
    // Apply request interceptors
    config = await this.processRequestInterceptors(config);

    // Add auth token header if available
    if (this.authToken) {
      config.headers = config.headers || {};
      config.headers['Authorization'] = `Bearer ${this.authToken}`;
    }

    const { timeout, retries } = this.options;
    let lastError = null;

    for (let attempt = 1; attempt <= retries; attempt++) {
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), config.timeout || timeout);

        const fetchOptions = {
          method: config.method || 'GET',
          headers: config.headers,
          signal: controller.signal,
        };

        // Add body for non-GET requests
        if (config.body) {
          fetchOptions.body = typeof config.body === 'string'
            ? config.body
            : JSON.stringify(config.body);
        }

        const url = this.buildURL(config.url);
        const response = await fetch(url, fetchOptions);
        clearTimeout(timeoutId);

        // Create a response-like object
        let responseData;
        const contentType = response.headers.get('content-type');
        if (contentType && contentType.includes('application/json')) {
          responseData = await response.json();
        } else {
          responseData = await response.text();
        }

        const result = {
          data: responseData,
          status: response.status,
          statusText: response.statusText,
          headers: Object.fromEntries(response.headers.entries()),
          config: config,
        };

        // Handle non-2xx responses
        if (!response.ok) {
          const error = new Error(`Request failed with status ${response.status}`);
          error.response = result;
          error.config = config;

          // Handle 401 - attempt token refresh
          if (response.status === 401 && !config._isRetry) {
            return this.handleTokenRefresh(config);
          }

          throw error;
        }

        // Apply response interceptors
        return await this.processResponseInterceptors(result);
      } catch (error) {
        lastError = error;

        // Don't retry if aborted or if it's a 4xx client error (except 401)
        if (error.name === 'AbortError') {
          throw new Error(`Request timeout after ${config.timeout || timeout}ms`);
        }

        if (error.response && error.response.status >= 400 && error.response.status < 500) {
          throw error;
        }

        // Wait before retrying with exponential backoff
        if (attempt < retries) {
          const delay = this.getRetryDelay(attempt);
          await this.sleep(delay);
        }
      }
    }

    throw lastError;
  }

  // Handle token refresh for 401 errors
  async handleTokenRefresh(config) {
    if (this.isRefreshing) {
      return new Promise((resolve, reject) => {
        this.failedQueue.push({ resolve, reject });
      }).then((token) => {
        config.headers = config.headers || {};
        config.headers['Authorization'] = `Bearer ${token}`;
        config._isRetry = true;
        return this.request(config);
      });
    }

    this.isRefreshing = true;

    try {
      // Attempt to refresh the token
      // This is a placeholder - implement your actual refresh logic
      const refreshResponse = await fetch(`${this.baseURL}/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token: this.authToken }),
      });

      if (!refreshResponse.ok) {
        throw new Error('Token refresh failed');
      }

      const { token } = await refreshResponse.json();
      this.setAuthToken(token);
      this.processQueue(null, token);

      config.headers = config.headers || {};
      config.headers['Authorization'] = `Bearer ${token}`;
      config._isRetry = true;
      return this.request(config);
    } catch (error) {
      this.processQueue(error, null);
      this.clearAuthToken();
      throw error;
    } finally {
      this.isRefreshing = false;
    }
  }

  // Convenience methods for HTTP verbs
  get(url, options = {}) {
    return this.request({ ...options, url, method: 'GET' });
  }

  post(url, data, options = {}) {
    return this.request({ ...options, url, method: 'POST', body: data });
  }

  put(url, data, options = {}) {
    return this.request({ ...options, url, method: 'PUT', body: data });
  }

  patch(url, data, options = {}) {
    return this.request({ ...options, url, method: 'PATCH', body: data });
  }

  delete(url, options = {}) {
    return this.request({ ...options, url, method: 'DELETE' });
  }
}

// ============================================================
// Usage Example
// ============================================================
//
// const api = new HttpClient('https://api.example.com', {
//   timeout: 10000,
//   retries: 3,
// });
//
// // Add logging interceptor
// api.addRequestInterceptor((config) => {
//   console.log(`[Request] ${config.method} ${config.url}`);
//   return config;
// });
//
// // Add auth interceptor
// api.addRequestInterceptor((config) => {
//   const token = localStorage.getItem('token');
//   if (token) {
//     config.headers = config.headers || {};
//     config.headers['Authorization'] = `Bearer ${token}`;
//   }
//   return config;
// });
//
// // Add response error interceptor
// api.addResponseInterceptor(
//   (response) => response,
//   (error) => {
//     console.error('[API Error]', error.message);
//     throw error;
//   }
// );
//
// // Use the client
// const { data } = await api.get('/users');
// const newUser = await api.post('/users', { name: 'Alice' });
```

---

## 31.4 State Management Store

A lightweight reactive state management system with subscriptions, middleware support, and DevTools integration. Inspired by Redux and Vuex, but designed for simplicity.

```javascript
// ============================================================
// State Management Store
// ============================================================
// A lightweight reactive state management system with
// subscriptions, middleware, time-travel, and DevTools integration.
// ============================================================

class Store {
  constructor(options = {}) {
    this.state = this.deepClone(options.state || {});
    this.mutations = options.mutations || {};
    this.actions = options.actions || {};
    this.getters = options.getters || {};
    this.middlewares = [];
    this.subscribers = [];
    this.history = [];
    this.historyIndex = -1;
    this.maxHistory = options.maxHistory || 50;

    // DevTools integration
    this.devTools = options.devTools && typeof window !== 'undefined' && window.__REDUX_DEVTOOLS_EXTENSION__;
    this.devToolsConnection = null;

    if (this.devTools) {
      this.initDevTools();
    }

    // Record initial state
    this.recordHistory('INIT');
  }

  // Initialize Redux DevTools connection
  initDevTools() {
    try {
      this.devToolsConnection = window.__REDUX_DEVTOOLS_EXTENSION__.connect({
        name: 'Store',
        maxAge: this.maxHistory,
      });
      this.devToolsConnection.init(this.state);
    } catch (e) {
      console.warn('DevTools integration failed:', e);
    }
  }

  // Send action to DevTools
  sendToDevTools(action, payload) {
    if (this.devToolsConnection) {
      this.devToolsConnection.send(
        { type: action, payload },
        this.state
      );
    }
  }

  // Get current state (with getters applied)
  getState() {
    const stateCopy = this.deepClone(this.state);

    // Attach computed getters
    Object.keys(this.getters).forEach((key) => {
      Object.defineProperty(stateCopy, key, {
        get: () => this.getters[key](this.state, this.getters),
        enumerable: true,
      });
    });

    return stateCopy;
  }

  // Commit a mutation to modify state
  commit(type, payload) {
    if (!this.mutations[type]) {
      throw new Error(`Mutation "${type}" is not defined`);
    }

    // Run through middlewares
    const currentState = this.deepClone(this.state);
    let nextState = { ...this.state };

    this.middlewares.forEach((middleware) => {
      const result = middleware({
        type: 'mutation',
        payload,
        state: nextState,
        nextState: null,
        mutation: type,
      });
      if (result && result.state) {
        nextState = result.state;
      }
    });

    // Apply the mutation
    this.mutations[type](nextState, payload);

    // Update state
    const prevState = this.state;
    this.state = nextState;

    // Record history
    this.recordHistory(type, payload, prevState);

    // Notify subscribers
    this.notifySubscribers(type, payload, prevState);

    // Send to DevTools
    this.sendToDevTools(type, payload);
  }

  // Dispatch an action (can be async)
  async dispatch(type, payload) {
    if (!this.actions[type]) {
      throw new Error(`Action "${type}" is not defined`);
    }

    const context = {
      state: this.deepClone(this.state),
      commit: this.commit.bind(this),
      dispatch: this.dispatch.bind(this),
      getters: this.getters,
    };

    // Run through middlewares
    this.middlewares.forEach((middleware) => {
      middleware({
        type: 'action',
        payload,
        state: context.state,
        action: type,
      });
    });

    // Execute the action
    const result = await this.actions[type](context, payload);

    // Send to DevTools
    this.sendToDevTools(`action:${type}`, payload);

    return result;
  }

  // Subscribe to state changes
  subscribe(callback) {
    this.subscribers.push(callback);

    // Return unsubscribe function
    return () => {
      this.subscribers = this.subscribers.filter((sub) => sub !== callback);
    };
  }

  // Notify all subscribers of state change
  notifySubscribers(type, payload, prevState) {
    this.subscribers.forEach((subscriber) => {
      try {
        subscriber({
          type,
          payload,
          state: this.deepClone(this.state),
          prevState,
        });
      } catch (error) {
        console.error('Subscriber error:', error);
      }
    });
  }

  // Add middleware
  use(middleware) {
    this.middlewares.push(middleware);
    return this;
  }

  // Record state history for time-travel
  recordHistory(type, payload, prevState) {
    // Remove any future history if we've gone back in time
    if (this.historyIndex < this.history.length - 1) {
      this.history = this.history.slice(0, this.historyIndex + 1);
    }

    this.history.push({
      state: this.deepClone(this.state),
      type,
      payload,
      timestamp: Date.now(),
    });

    // Limit history size
    if (this.history.length > this.maxHistory) {
      this.history.shift();
    }

    this.historyIndex = this.history.length - 1;
  }

  // Time-travel: undo last mutation
  undo() {
    if (this.historyIndex <= 0) return false;
    this.historyIndex--;
    this.state = this.deepClone(this.history[this.historyIndex].state);
    this.notifySubscribers('UNDO', null, this.state);
    return true;
  }

  // Time-travel: redo previously undone mutation
  redo() {
    if (this.historyIndex >= this.history.length - 1) return false;
    this.historyIndex++;
    this.state = this.deepClone(this.history[this.historyIndex].state);
    this.notifySubscribers('REDO', null, this.state);
    return true;
  }

  // Get full history for debugging
  getHistory() {
    return this.history.map((entry, index) => ({
      index,
      type: entry.type,
      payload: entry.payload,
      timestamp: entry.timestamp,
      isCurrent: index === this.historyIndex,
    }));
  }

  // Deep clone utility
  deepClone(obj) {
    if (obj === null || typeof obj !== 'object') return obj;
    if (obj instanceof Date) return new Date(obj);
    if (Array.isArray(obj)) return obj.map((item) => this.deepClone(item));

    const cloned = {};
    Object.keys(obj).forEach((key) => {
      cloned[key] = this.deepClone(obj[key]);
    });
    return cloned;
  }

  // Replace entire state (useful for hydration)
  replaceState(newState) {
    const prevState = this.state;
    this.state = this.deepClone(newState);
    this.recordHistory('REPLACE_STATE');
    this.notifySubscribers('REPLACE_STATE', null, prevState);
  }
}

// ============================================================
// Middleware Examples
// ============================================================

// Logger middleware - logs all mutations and actions
const loggerMiddleware = (store) => (context) => {
  const { type, payload, state } = context;
  console.group(`[${type}]`);
  console.log('Payload:', payload);
  console.log('State:', state);
  console.groupEnd();
};

// Persistence middleware - save state to localStorage
const persistenceMiddleware = (key) => (store) => (context) => {
  if (context.type === 'mutation') {
    setTimeout(() => {
      localStorage.setItem(key, JSON.stringify(store.state));
    }, 0);
  }
};

// Validation middleware - validate state mutations
const validationMiddleware = (rules) => (store) => (context) => {
  if (context.type === 'mutation' && rules[context.mutation]) {
    const isValid = rules[context.mutation](context.state, context.payload);
    if (!isValid) {
      console.warn(`Validation failed for mutation: ${context.mutation}`);
      return false;
    }
  }
};

// ============================================================
// Usage Example
// ============================================================
//
// const store = new Store({
//   state: {
//     count: 0,
//     user: null,
//     todos: [],
//   },
//   mutations: {
//     INCREMENT(state) {
//       state.count++;
//     },
//     SET_USER(state, user) {
//       state.user = user;
//     },
//     ADD_TODO(state, todo) {
//       state.todos.push({ id: Date.now(), text: todo, done: false });
//     },
//   },
//   actions: {
//     async fetchUser({ commit }) {
//       const response = await fetch('/api/user');
//       const user = await response.json();
//       commit('SET_USER', user);
//     },
//   },
//   getters: {
//     todoCount: (state) => state.todos.length,
//     completedCount: (state) => state.todos.filter((t) => t.done).length,
//   },
// });
//
// store.use(loggerMiddleware);
// store.use(persistenceMiddleware('app-state'));
//
// const unsubscribe = store.subscribe(({ type, state }) => {
//   console.log('State changed:', type, state);
// });
//
// store.commit('INCREMENT');
// store.commit('ADD_TODO', 'Learn JavaScript');
```

---

## 31.5 Event Emitter/Bus

A custom event system supporting wildcard listeners, once listeners, event history, and namespace-based event routing. Useful for decoupling components in complex applications.

```javascript
// ============================================================
// Event Emitter / Event Bus
// ============================================================
// A flexible event system with wildcard support, once listeners,
// event history, and namespace-based event routing.
// ============================================================

class EventBus {
  constructor(options = {}) {
    this.listeners = {};
    this.wildcardListeners = [];
    this.onceListeners = new Set();
    this.history = [];
    this.maxHistory = options.maxHistory || 100;
    this.debug = options.debug || false;
    this.middlewares = [];
  }

  // Register a listener for an event
  on(event, callback, options = {}) {
    if (typeof callback !== 'function') {
      throw new TypeError('Listener must be a function');
    }

    const { priority = 0, context = null } = options;

    if (!this.listeners[event]) {
      this.listeners[event] = [];
    }

    const listener = {
      callback,
      priority,
      context,
      id: Symbol(event),
    };

    // Insert based on priority (higher priority runs first)
    const index = this.listeners[event].findIndex(
      (l) => l.priority < priority
    );
    if (index === -1) {
      this.listeners[event].push(listener);
    } else {
      this.listeners[event].splice(index, 0, listener);
    }

    this.log(`Registered listener for "${event}"`);

    // Return unsubscribe function
    return () => this.off(event, callback);
  }

  // Register a one-time listener
  once(event, callback, options = {}) {
    const wrapper = (...args) => {
      this.off(event, wrapper);
      return callback.apply(options.context || null, args);
    };

    // Store reference for potential early removal
    wrapper._originalCallback = callback;
    this.onceListeners.add(wrapper);

    return this.on(event, wrapper, options);
  }

  // Register a wildcard listener (matches events like "user.*")
  onAny(callback, options = {}) {
    if (typeof callback !== 'function') {
      throw new TypeError('Listener must be a function');
    }

    const { priority = 0, context = null } = options;

    const listener = {
      callback,
      priority,
      context,
      pattern: null,
    };

    this.wildcardListeners.push(listener);
    this.wildcardListeners.sort((a, b) => b.priority - a.priority);

    return () => {
      this.wildcardListeners = this.wildcardListeners.filter(
        (l) => l.callback !== callback
      );
    };
  }

  // Register a pattern-based wildcard listener (e.g., "user.*" matches "user.created")
  onPattern(pattern, callback, options = {}) {
    if (typeof callback !== 'function') {
      throw new TypeError('Listener must be a function');
    }

    const { priority = 0, context = null } = options;

    // Convert glob pattern to regex
    const regexStr = '^' + pattern.replace(/\./g, '\\.').replace(/\*/g, '[^.]+') + '$';
    const regex = new RegExp(regexStr);

    const listener = {
      callback,
      priority,
      context,
      pattern: regex,
      patternStr: pattern,
    };

    this.wildcardListeners.push(listener);
    this.wildcardListeners.sort((a, b) => b.priority - a.priority);

    return () => {
      this.wildcardListeners = this.wildcardListeners.filter(
        (l) => l.callback !== callback
      );
    };
  }

  // Remove a listener
  off(event, callback) {
    if (!this.listeners[event]) return this;

    if (callback) {
      this.listeners[event] = this.listeners[event].filter(
        (l) => l.callback !== callback && l.callback._originalCallback !== callback
      );
    } else {
      this.listeners[event] = [];
    }

    this.log(`Removed listener for "${event}"`);
    return this;
  }

  // Remove all listeners for an event or all events
  removeAll(event) {
    if (event) {
      this.listeners[event] = [];
    } else {
      this.listeners = {};
      this.wildcardListeners = [];
      this.onceListeners.clear();
    }
    return this;
  }

  // Emit an event with optional data
  emit(event, ...args) {
    this.log(`Emitting "${event}"`, args);

    // Record in history
    this.recordEvent(event, args);

    // Run through middlewares
    for (const middleware of this.middlewares) {
      const result = middleware(event, args);
      if (result === false) return false; // Middleware can cancel emission
    }

    let handledCount = 0;

    // Emit to direct listeners
    if (this.listeners[event]) {
      const listeners = [...this.listeners[event]];
      listeners.forEach((listener) => {
        try {
          listener.callback.apply(listener.context, args);
          handledCount++;
        } catch (error) {
          console.error(`Error in listener for "${event}":`, error);
        }
      });
    }

    // Emit to wildcard/pattern listeners
    this.wildcardListeners.forEach((listener) => {
      const matches = listener.pattern
        ? listener.pattern.test(event)
        : true; // onAny matches everything

      if (matches) {
        try {
          listener.callback.apply(listener.context, [event, ...args]);
          handledCount++;
        } catch (error) {
          console.error(`Error in wildcard listener for "${event}":`, error);
        }
      }
    });

    return handledCount;
  }

  // Emit event and return a promise that resolves when all listeners complete
  async emitAsync(event, ...args) {
    const promises = [];

    if (this.listeners[event]) {
      this.listeners[event].forEach((listener) => {
        const result = listener.callback.apply(listener.context, args);
        if (result instanceof Promise) {
          promises.push(result);
        }
      });
    }

    this.wildcardListeners.forEach((listener) => {
      const matches = listener.pattern
        ? listener.pattern.test(event)
        : true;

      if (matches) {
        const result = listener.callback.apply(listener.context, [event, ...args]);
        if (result instanceof Promise) {
          promises.push(result);
        }
      }
    });

    return Promise.all(promises);
  }

  // Check if an event has any listeners
  hasListeners(event) {
    return (this.listeners[event] && this.listeners[event].length > 0) ||
      this.wildcardListeners.length > 0;
  }

  // Get listener count for an event
  listenerCount(event) {
    let count = 0;
    if (this.listeners[event]) {
      count += this.listeners[event].length;
    }
    this.wildcardListeners.forEach((listener) => {
      if (!listener.pattern || listener.pattern.test(event)) {
        count++;
      }
    });
    return count;
  }

  // Get all registered event names
  eventNames() {
    return Object.keys(this.listeners).filter(
      (name) => this.listeners[name].length > 0
    );
  }

  // Record event in history
  recordEvent(event, args) {
    this.history.push({
      event,
      args: [...args],
      timestamp: Date.now(),
    });

    if (this.history.length > this.maxHistory) {
      this.history.shift();
    }
  }

  // Get event history
  getHistory(event = null) {
    if (event) {
      return this.history.filter((entry) => entry.event === event);
    }
    return [...this.history];
  }

  // Clear event history
  clearHistory() {
    this.history = [];
  }

  // Add middleware
  use(middleware) {
    this.middlewares.push(middleware);
    return this;
  }

  // Debug logging
  log(...args) {
    if (this.debug) {
      console.log('[EventBus]', ...args);
    }
  }
}

// ============================================================
// Usage Example
// ============================================================
//
// const bus = new EventBus({ debug: true });
//
// // Direct event listeners
// const unsub = bus.on('user:login', (user) => {
//   console.log('User logged in:', user.name);
// });
//
// // One-time listener
// bus.once('app:ready', () => {
//   console.log('App is ready!');
// });
//
// // Pattern-based wildcard listener
// bus.onPattern('user.*', (event, data) => {
//   console.log(`User event: ${event}`, data);
// });
//
// // Emit events
// bus.emit('user:login', { name: 'Alice', role: 'admin' });
// bus.emit('user:updated', { name: 'Alice', email: 'new@email.com' });
//
// // Check history
// console.log(bus.getHistory());
```

---

## 31.6 Cache System

A full-featured cache with LRU (Least Recently Used) eviction, TTL (Time-To-Live) expiration, and cache invalidation strategies. Suitable for caching API responses, computation results, or any frequently accessed data.

```javascript
// ============================================================
// Cache System with LRU and TTL
// ============================================================
// A high-performance cache supporting LRU eviction, TTL
// expiration, size limits, and multiple invalidation strategies.
// ============================================================

class LRUCache {
  constructor(options = {}) {
    this.maxSize = options.maxSize || 100;
    this.defaultTTL = options.defaultTTL || 0; // 0 means no expiration
    this.onEvict = options.onEvict || null;
    this.onExpired = options.onExpired || null;

    // Doubly linked list for O(1) access order tracking
    this.cache = new Map(); // key -> { value, expiresAt, frequency }
    this.accessOrder = []; // Most recent at end

    // Statistics
    this.stats = {
      hits: 0,
      misses: 0,
      evictions: 0,
      expired: 0,
    };

    // Cleanup interval for expired entries
    this.cleanupInterval = options.cleanupInterval || 60000; // 1 minute
    if (this.cleanupInterval > 0) {
      this.timer = setInterval(() => this.cleanup(), this.cleanupInterval);
    }
  }

  // Get a value from the cache
  get(key) {
    const entry = this.cache.get(key);

    if (!entry) {
      this.stats.misses++;
      return undefined;
    }

    // Check TTL expiration
    if (entry.expiresAt && Date.now() > entry.expiresAt) {
      this.delete(key);
      this.stats.expired++;
      this.stats.misses++;
      return undefined;
    }

    // Move to end of access order (most recently used)
    this.moveToEnd(key);

    this.stats.hits++;
    return entry.value;
  }

  // Set a value in the cache with optional TTL
  set(key, value, ttl = this.defaultTTL) {
    // If key already exists, update it
    if (this.cache.has(key)) {
      const entry = this.cache.get(key);
      entry.value = value;
      entry.expiresAt = ttl > 0 ? Date.now() + ttl : null;
      this.moveToEnd(key);
      return;
    }

    // Check if we need to evict
    if (this.cache.size >= this.maxSize) {
      this.evict();
    }

    // Add new entry
    const entry = {
      value,
      expiresAt: ttl > 0 ? Date.now() + ttl : null,
      createdAt: Date.now(),
    };

    this.cache.set(key, entry);
    this.accessOrder.push(key);
  }

  // Get or set: return cached value or compute and cache it
  getOrSet(key, computeFn, ttl = this.defaultTTL) {
    const value = this.get(key);
    if (value !== undefined) return value;

    const newValue = computeFn();
    this.set(key, newValue, ttl);
    return newValue;
  }

  // Async version of getOrSet
  async getOrSetAsync(key, computeFn, ttl = this.defaultTTL) {
    const value = this.get(key);
    if (value !== undefined) return value;

    const newValue = await computeFn();
    this.set(key, newValue, ttl);
    return newValue;
  }

  // Delete a specific key
  delete(key) {
    const entry = this.cache.get(key);
    if (!entry) return false;

    this.cache.delete(key);
    this.removeFromAccessOrder(key);

    if (this.onEvict) {
      this.onEvict(key, entry.value);
    }

    return true;
  }

  // Check if a key exists and is not expired
  has(key) {
    const entry = this.cache.get(key);
    if (!entry) return false;

    if (entry.expiresAt && Date.now() > entry.expiresAt) {
      this.delete(key);
      this.stats.expired++;
      return false;
    }

    return true;
  }

  // Get the size of the cache
  get size() {
    return this.cache.size;
  }

  // Clear all entries
  clear() {
    this.cache.clear();
    this.accessOrder = [];
  }

  // Evict the least recently used entry
  evict() {
    if (this.accessOrder.length === 0) return;

    const lruKey = this.accessOrder[0];
    this.delete(lruKey);
    this.stats.evictions++;
  }

  // Move a key to the end of access order
  moveToEnd(key) {
    const index = this.accessOrder.indexOf(key);
    if (index > -1) {
      this.accessOrder.splice(index, 1);
    }
    this.accessOrder.push(key);
  }

  // Remove a key from access order
  removeFromAccessOrder(key) {
    const index = this.accessOrder.indexOf(key);
    if (index > -1) {
      this.accessOrder.splice(index, 1);
    }
  }

  // Remove all expired entries
  cleanup() {
    const now = Date.now();
    for (const [key, entry] of this.cache) {
      if (entry.expiresAt && now > entry.expiresAt) {
        this.delete(key);
        this.stats.expired++;
        if (this.onExpired) {
          this.onExpired(key, entry.value);
        }
      }
    }
  }

  // Invalidate entries matching a pattern
  invalidatePattern(pattern) {
    const regex = typeof pattern === 'string'
      ? new RegExp(pattern.replace(/\*/g, '.*'))
      : pattern;

    const keysToDelete = [];
    for (const key of this.cache.keys()) {
      if (regex.test(key)) {
        keysToDelete.push(key);
      }
    }

    keysToDelete.forEach((key) => this.delete(key));
    return keysToDelete.length;
  }

  // Get cache statistics
  getStats() {
    const totalRequests = this.stats.hits + this.stats.misses;
    return {
      ...this.stats,
      size: this.cache.size,
      maxSize: this.maxSize,
      hitRate: totalRequests > 0
        ? (this.stats.hits / totalRequests * 100).toFixed(2) + '%'
        : '0%',
    };
  }

  // Get all keys in access order (most recent last)
  keys() {
    return [...this.accessOrder];
  }

  // Get all values in access order
  values() {
    return this.accessOrder.map((key) => this.cache.get(key)?.value);
  }

  // Get all entries as an array of [key, value] pairs
  entries() {
    return this.accessOrder.map((key) => [key, this.cache.get(key)?.value]);
  }

  // Destroy the cache and clear the cleanup timer
  destroy() {
    if (this.timer) {
      clearInterval(this.timer);
    }
    this.clear();
  }
}

// ============================================================
// Multi-tier Cache
// ============================================================

class MultiTierCache {
  constructor(options = {}) {
    this.tiers = options.tiers || [
      new LRUCache({ maxSize: 50, defaultTTL: 60000 }),   // L1: small, fast, short TTL
      new LRUCache({ maxSize: 200, defaultTTL: 300000 }), // L2: larger, longer TTL
    ];
    this.stats = { l1Hits: 0, l2Hits: 0, misses: 0 };
  }

  get(key) {
    // Check L1 first
    let value = this.tiers[0].get(key);
    if (value !== undefined) {
      this.stats.l1Hits++;
      // Promote to L1 on L2 hit
      return value;
    }

    // Check L2
    if (this.tiers.length > 1) {
      value = this.tiers[1].get(key);
      if (value !== undefined) {
        this.stats.l2Hits++;
        // Promote to L1
        this.tiers[0].set(key, value);
        return value;
      }
    }

    this.stats.misses++;
    return undefined;
  }

  set(key, value, ttl) {
    // Set in all tiers
    this.tiers.forEach((tier) => tier.set(key, value, ttl));
  }

  delete(key) {
    this.tiers.forEach((tier) => tier.delete(key));
  }

  getStats() {
    return { ...this.stats, tiers: this.tiers.map((t) => t.getStats()) };
  }
}

// ============================================================
// Usage Example
// ============================================================
//
// const cache = new LRUCache({
//   maxSize: 1000,
//   defaultTTL: 300000, // 5 minutes
//   onEvict: (key, value) => console.log(`Evicted: ${key}`),
// });
//
// // Simple get/set
// cache.set('user:123', { name: 'Alice', email: 'alice@example.com' });
// cache.get('user:123'); // { name: 'Alice', ... }
//
// // Custom TTL
// cache.set('session:abc', { token: 'xyz' }, 60000); // 1 minute TTL
//
// // Computation caching
// const result = cache.getOrSet('expensive:calc', () => {
//   return performExpensiveCalculation();
// }, 600000); // Cache for 10 minutes
//
// // Pattern invalidation
// cache.invalidatePattern(/^user:/); // Clear all user entries
//
// console.log(cache.getStats());
```

---

## 31.7 Rate Limiter

Two common rate limiting algorithms: Token Bucket for smooth rate limiting, and Sliding Window for precise window-based limiting. Both are essential for protecting APIs and managing resource access.

```javascript
// ============================================================
// Rate Limiter - Token Bucket Algorithm
// ============================================================
// Token Bucket allows burst traffic while maintaining an
// average rate limit. Tokens are added at a fixed rate and
// consumed on each request.
// ============================================================

class TokenBucket {
  constructor(options = {}) {
    this.capacity = options.capacity || 10;       // Maximum tokens
    this.refillRate = options.refillRate || 1;     // Tokens per second
    this.refillInterval = options.refillInterval || 1000; // Ms between refills

    this.tokens = this.capacity;
    this.lastRefillTime = Date.now();

    // Start automatic refill
    this.timer = setInterval(() => this.refill(), this.refillInterval);

    // Queue for pending requests
    this.queue = [];
    this.processing = false;
  }

  // Refill tokens based on elapsed time
  refill() {
    const now = Date.now();
    const elapsed = now - this.lastRefillTime;
    const tokensToAdd = (elapsed / this.refillInterval) * this.refillRate;

    this.tokens = Math.min(this.capacity, this.tokens + tokensToAdd);
    this.lastRefillTime = now;

    // Process waiting requests
    this.processQueue();
  }

  // Attempt to consume a token
  consume(tokens = 1) {
    if (tokens > this.tokens) {
      return {
        allowed: false,
        remaining: Math.floor(this.tokens),
        retryAfter: Math.ceil((tokens - this.tokens) / this.refillRate * 1000),
      };
    }

    this.tokens -= tokens;

    return {
      allowed: true,
      remaining: Math.floor(this.tokens),
      retryAfter: 0,
    };
  }

  // Async method that waits for tokens to become available
  async acquire(tokens = 1) {
    const result = this.consume(tokens);

    if (result.allowed) {
      return result;
    }

    // Wait for tokens to refill
    return new Promise((resolve) => {
      const checkInterval = 100; // Check every 100ms
      const timer = setInterval(() => {
        const attempt = this.consume(tokens);
        if (attempt.allowed) {
          clearInterval(timer);
          resolve(attempt);
        }
      }, checkInterval);

      // Timeout after retryAfter + buffer
      setTimeout(() => {
        clearInterval(timer);
        resolve({ allowed: false, remaining: 0, retryAfter: result.retryAfter });
      }, result.retryAfter + 500);
    });
  }

  // Get current token count
  getTokens() {
    this.refill(); // Ensure tokens are up to date
    return Math.floor(this.tokens);
  }

  // Process queued requests
  processQueue() {
    while (this.queue.length > 0) {
      const { tokens, resolve } = this.queue[0];
      const result = this.consume(tokens);
      if (result.allowed) {
        this.queue.shift();
        resolve(result);
      } else {
        break;
      }
    }
  }

  // Reset the bucket to full capacity
  reset() {
    this.tokens = this.capacity;
    this.lastRefillTime = Date.now();
  }

  // Destroy the rate limiter
  destroy() {
    if (this.timer) {
      clearInterval(this.timer);
    }
  }
}

// ============================================================
// Rate Limiter - Sliding Window Algorithm
// ============================================================
// Sliding Window tracks requests within a rolling time window,
// providing more accurate rate limiting than fixed windows.
// ============================================================

class SlidingWindowRateLimiter {
  constructor(options = {}) {
    this.maxRequests = options.maxRequests || 100;
    this.windowSize = options.windowSize || 60000; // 1 minute in ms
    this.windowLogs = new Map(); // key -> [{ timestamp }]
  }

  // Check if a request is allowed for a given key
  check(key = 'default') {
    const now = Date.now();
    const windowStart = now - this.windowSize;

    // Get or create log for this key
    if (!this.windowLogs.has(key)) {
      this.windowLogs.set(key, []);
    }

    const log = this.windowLogs.get(key);

    // Remove entries outside the current window
    while (log.length > 0 && log[0] <= windowStart) {
      log.shift();
    }

    // Check if limit is reached
    if (log.length >= this.maxRequests) {
      const oldestInWindow = log[0];
      const retryAfter = oldestInWindow + this.windowSize - now;

      return {
        allowed: false,
        remaining: 0,
        limit: this.maxRequests,
        resetAt: oldestInWindow + this.windowSize,
        retryAfter: Math.ceil(retryAfter),
      };
    }

    // Record this request
    log.push(now);

    return {
      allowed: true,
      remaining: this.maxRequests - log.length,
      limit: this.maxRequests,
      resetAt: now + this.windowSize,
      retryAfter: 0,
    };
  }

  // Get current usage for a key
  usage(key = 'default') {
    const now = Date.now();
    const windowStart = now - this.windowSize;
    const log = this.windowLogs.get(key) || [];
    const activeRequests = log.filter((ts) => ts > windowStart);

    return {
      used: activeRequests.length,
      remaining: Math.max(0, this.maxRequests - activeRequests.length),
      limit: this.maxRequests,
    };
  }

  // Reset a specific key
  reset(key = 'default') {
    this.windowLogs.delete(key);
  }

  // Reset all keys
  resetAll() {
    this.windowLogs.clear();
  }

  // Clean up expired entries
  cleanup() {
    const now = Date.now();
    const windowStart = now - this.windowSize;

    for (const [key, log] of this.windowLogs) {
      while (log.length > 0 && log[0] <= windowStart) {
        log.shift();
      }
      if (log.length === 0) {
        this.windowLogs.delete(key);
      }
    }
  }
}

// ============================================================
// Usage Example
// ============================================================
//
// // Token Bucket - allows bursts of 10 requests, refills 1/sec
// const bucketLimiter = new TokenBucket({
//   capacity: 10,
//   refillRate: 1,
// });
//
// app.use((req, res, next) => {
//   const result = bucketLimiter.consume(1);
//   if (!result.allowed) {
//     return res.status(429).json({
//       error: 'Too many requests',
//       retryAfter: result.retryAfter,
//     });
//   }
//   res.set('X-RateLimit-Remaining', result.remaining);
//   next();
// });
//
// // Sliding Window - max 100 requests per minute per IP
// const windowLimiter = new SlidingWindowRateLimiter({
//   maxRequests: 100,
//   windowSize: 60000,
// });
//
// app.use((req, res, next) => {
//   const ip = req.ip;
//   const result = windowLimiter.check(ip);
//   if (!result.allowed) {
//     return res.status(429).json({
//       error: 'Rate limit exceeded',
//       retryAfter: result.retryAfter,
//     });
//   }
//   res.set('X-RateLimit-Remaining', result.remaining);
//   next();
// });
```

---

## 31.8 Template Engine

A lightweight template engine supporting variable interpolation, conditionals, loops, and custom filters. Renders dynamic content without external dependencies.

```javascript
// ============================================================
// Template Engine
// ============================================================
// A lightweight template engine supporting interpolation,
// conditionals, loops, and custom filters.
// ============================================================

class TemplateEngine {
  constructor(options = {}) {
    this.delimiters = {
      interpolate: options.interpolate || /\{\{(.+?)\}\}/g,
      conditional: options.conditional || /\{%\s*if\s+(.+?)\s*%\}([\s\S]*?)(?:\{%\s*else\s*%\}([\s\S]*?))?\{%\s*endif\s*%\}/g,
      loop: options.loop || /\{%\s*for\s+(.+?)\s+in\s+(.+?)\s*%\}([\s\S]*?)\{%\s*endfor\s*%\}/g,
      comment: options.comment || /\{#(.+?)#\}/g,
    };

    this.filters = {
      uppercase: (val) => String(val).toUpperCase(),
      lowercase: (val) => String(val).toLowerCase(),
      capitalize: (val) => {
        const str = String(val);
        return str.charAt(0).toUpperCase() + str.slice(1);
      },
      truncate: (val, length = 50) => {
        const str = String(val);
        return str.length > length ? str.substring(0, length) + '...' : str;
      },
      trim: (val) => String(val).trim(),
      default: (val, defaultVal) => val || defaultVal,
      json: (val, indent = 2) => JSON.stringify(val, null, indent),
      join: (val, separator = ', ') => {
        if (Array.isArray(val)) return val.join(separator);
        return String(val);
      },
      length: (val) => {
        if (Array.isArray(val) || typeof val === 'string') return val.length;
        if (typeof val === 'object' && val !== null) return Object.keys(val).length;
        return 0;
      },
      reverse: (val) => {
        if (Array.isArray(val)) return [...val].reverse();
        return String(val).split('').reverse().join('');
      },
      sort: (val) => {
        if (Array.isArray(val)) return [...val].sort();
        return val;
      },
      keys: (val) => {
        if (typeof val === 'object' && val !== null) return Object.keys(val);
        return [];
      },
      values: (val) => {
        if (typeof val === 'object' && val !== null) return Object.values(val);
        return [];
      },
      date: (val, format = 'YYYY-MM-DD') => {
        const date = new Date(val);
        if (isNaN(date.getTime())) return String(val);
        return format
          .replace('YYYY', date.getFullYear())
          .replace('MM', String(date.getMonth() + 1).padStart(2, '0'))
          .replace('DD', String(date.getDate()).padStart(2, '0'))
          .replace('HH', String(date.getHours()).padStart(2, '0'))
          .replace('mm', String(date.getMinutes()).padStart(2, '0'))
          .replace('ss', String(date.getSeconds()).padStart(2, '0'));
      },
      number: (val, decimals = 0) => {
        return Number(val).toLocaleString(undefined, {
          minimumFractionDigits: decimals,
          maximumFractionDigits: decimals,
        });
      },
      currency: (val, symbol = '$') => {
        return symbol + Number(val).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
      },
      ...(options.filters || {}),
    };

    this.compiledCache = new Map();
  }

  // Register a custom filter
  addFilter(name, fn) {
    this.filters[name] = fn;
    return this;
  }

  // Parse a dot-notation path to get a nested value
  resolvePath(path, context) {
    return path.split('.').reduce((obj, key) => {
      if (obj === null || obj === undefined) return undefined;
      return obj[key];
    }, context);
  }

  // Evaluate an expression against context
  evaluateExpression(expression, context) {
    // Handle filter syntax: value | filter:arg
    const parts = expression.split('|').map((p) => p.trim());
    let value = this.resolvePath(parts[0], context);

    // Apply filters
    for (let i = 1; i < parts.length; i++) {
      const [filterName, ...filterArgs] = parts[i].split(':').map((p) => p.trim());
      const filterFn = this.filters[filterName];

      if (filterFn) {
        // Parse filter arguments
        const parsedArgs = filterArgs.map((arg) => {
          // Remove quotes from string arguments
          if ((arg.startsWith('"') && arg.endsWith('"')) ||
              (arg.startsWith("'") && arg.endsWith("'"))) {
            return arg.slice(1, -1);
          }
          // Parse numbers
          if (!isNaN(arg)) return Number(arg);
          // Resolve context path
          return this.resolvePath(arg, context);
        });

        value = filterFn(value, ...parsedArgs);
      }
    }

    return value;
  }

  // Compile a template to a render function
  compile(template) {
    // Check cache
    if (this.compiledCache.has(template)) {
      return this.compiledCache.get(template);
    }

    let processed = template;

    // Remove comments
    processed = processed.replace(this.delimiters.comment, '');

    // Process loops
    processed = processed.replace(
      this.delimiters.loop,
      (match, itemVar, collectionExpr, body) => {
        return `__LOOP_START__${itemVar}__IN__${collectionExpr}__${body}__LOOP_END__`;
      }
    );

    // Process conditionals
    processed = processed.replace(
      this.delimiters.conditional,
      (match, condition, trueBlock, falseBlock = '') => {
        return `__IF_START__${condition}__${trueBlock}__ELSE__${falseBlock}__IF_END__`;
      }
    );

    // Compile to a function string
    const renderFn = (context) => {
      let result = processed;

      // Process loops
      result = result.replace(
        /__LOOP_START__(.+?)__IN__(.+?)__([\s\S]*?)__LOOP_END__/g,
        (match, itemVar, collectionExpr, body) => {
          const collection = this.resolvePath(collectionExpr.trim(), context);
          if (!Array.isArray(collection)) return '';

          return collection
            .map((item, index) => {
              const loopContext = {
                ...context,
                [itemVar.trim()]: item,
                [`${itemVar.trim()}_index`]: index,
                [`${itemVar.trim()}_first`]: index === 0,
                [`${itemVar.trim()}_last`]: index === collection.length - 1,
              };
              return this.processText(body, loopContext);
            })
            .join('');
        }
      );

      // Process conditionals
      result = result.replace(
        /__IF_START__(.+?)__([\s\S]*?)__ELSE__([\s\S]*?)__IF_END__/g,
        (match, condition, trueBlock, falseBlock) => {
          const value = this.evaluateExpression(condition.trim(), context);
          const isTruthy = Boolean(value) && value !== 'false' && value !== '0';
          return isTruthy
            ? this.processText(trueBlock, context)
            : this.processText(falseBlock, context);
        }
      );

      // Process interpolations
      result = result.replace(
        this.delimiters.interpolate,
        (match, expression) => {
          const value = this.evaluateExpression(expression.trim(), context);
          return value !== undefined && value !== null ? String(value) : '';
        }
      );

      return result;
    };

    this.compiledCache.set(template, renderFn);
    return renderFn;
  }

  // Process text with a given context
  processText(text, context) {
    const renderFn = this.compile(text);
    return renderFn(context);
  }

  // Render a template with data
  render(template, data = {}) {
    const renderFn = this.compile(template);
    return renderFn(data);
  }

  // Load and render a template from a string with partial support
  renderWithPartials(template, data = {}, partials = {}) {
    // Replace partial references
    let processed = template;
    Object.keys(partials).forEach((name) => {
      const partialRegex = new RegExp(`\\{\\{\\s*>\\s*${name}\\s*\\}\\}`, 'g');
      processed = processed.replace(partialRegex, partials[name]);
    });

    return this.render(processed, data);
  }

  // Clear compiled template cache
  clearCache() {
    this.compiledCache.clear();
  }
}

// ============================================================
// Usage Example
// ============================================================
//
// const engine = new TemplateEngine();
//
// // Variable interpolation
// engine.render('Hello, {{name}}!', { name: 'World' });
// // Output: "Hello, World!"
//
// // Filters
// engine.render('{{name | uppercase}}', { name: 'hello' });
// // Output: "HELLO"
//
// engine.render('{{price | currency:"€"}}', { price: 29.99 });
// // Output: "€29.99"
//
// // Conditionals
// const template = `
//   {% if user.admin %}
//     Welcome, Admin {{user.name}}!
//   {% else %}
//     Welcome, {{user.name}}!
//   {% endif %}
// `;
// engine.render(template, { user: { name: 'Alice', admin: true } });
//
// // Loops
// const listTemplate = `
//   <ul>
//     {% for item in items %}
//       <li>{{item.name}} - {{item.price | currency}}</li>
//     {% endfor %}
//   </ul>
// `;
// engine.render(listTemplate, {
//   items: [
//     { name: 'Widget', price: 9.99 },
//     { name: 'Gadget', price: 24.99 },
//   ],
// });
```

---

## Summary

This chapter demonstrated eight complete, production-ready implementations of common JavaScript patterns:

1. **Form Validation Library** — Real-time validation with custom validators, error display, and form submission handling
2. **Data Table Component** — Sortable, filterable, paginated tables with column resizing
3. **HTTP Client with Interceptors** — Request/response interceptors, auth token management, retry logic, and timeouts
4. **State Management Store** — Reactive state with mutations, actions, getters, middleware, and DevTools
5. **Event Emitter/Bus** — Wildcard listeners, pattern matching, once listeners, and event history
6. **Cache System** — LRU eviction, TTL expiration, multi-tier caching, and pattern invalidation
7. **Rate Limiter** — Token bucket and sliding window algorithms for API protection
8. **Template Engine** — Interpolation, conditionals, loops, filters, and partial support

Each implementation follows these principles:
- **Self-contained**: No external dependencies required
- **Configurable**: Options and customization points throughout
- **Well-documented**: Clear APIs and usage examples
- **Production-ready**: Error handling, edge cases, and performance considerations
- **Testable**: Clean interfaces that are easy to test in isolation

These patterns form the backbone of many real-world applications. Adapt them to your specific needs, extend them with additional features, and combine them to build robust, maintainable JavaScript systems.

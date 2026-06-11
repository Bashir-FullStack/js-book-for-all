# Chapter 28: TypeScript Introduction

TypeScript is a strongly typed superset of JavaScript that compiles to plain JavaScript. Developed and maintained by Microsoft, TypeScript adds static type checking, interfaces, generics, and other powerful features to JavaScript. This chapter provides a comprehensive introduction to TypeScript, covering everything from basic types to advanced generics and configuration.

---

## 28.1 Why TypeScript

Understanding why TypeScript exists is essential before learning its syntax. The core motivation is simple: JavaScript was designed in 10 days and intentionally left dynamic for flexibility, but as applications grew to millions of lines of code, that flexibility became a liability. TypeScript was created by Microsoft to give JavaScript the safety net it was missing, without sacrificing the language's dynamic nature.

### JavaScript Limitations

JavaScript is a dynamically typed language, which offers flexibility but comes with significant drawbacks:

```javascript
// JavaScript allows this without any warning
let x = "hello";
x = 42; // No error, but likely a bug
x = {};
x = [1, 2, 3];

// Function parameter type is not enforced
function add(a, b) {
  return a + b;
}

add("5", 3); // Returns "53" instead of 8
add(null, undefined); // Returns "NaN"
```

Runtime errors are common because mistakes are only caught when the code executes:

```javascript
function getUserName(user) {
  return user.name.first; // Crashes if user is undefined
}

getUserName(null); // TypeError: Cannot read property 'name' of null
```

This particular bug -- accessing a property on `null` or `undefined` -- is so common that it was jokingly called the " billion-dollar mistake" by its inventor, Tony Hoare. TypeScript's `strictNullChecks` option was specifically designed to prevent this entire category of errors at compile time.

Refactoring JavaScript code across large codebases is risky because there is no compile-time guarantee that all references are correct. When you rename a property in JavaScript, every file that references it must be updated manually, and a missed reference will only surface at runtime -- potentially in production.

### Type Safety

TypeScript catches errors at compile time rather than runtime. This means that entire categories of bugs -- typos in property names, wrong argument types, missing return values -- are caught before your code ever runs. The TypeScript compiler acts as a second pair of eyes that never gets tired:

```typescript
function add(a: number, b: number): number {
  return a + b;
}

add("5", 3); // Error: Argument of type 'string' is not assignable to parameter of type 'number'
```

Type safety means entire categories of bugs are eliminated before code ever runs:

```typescript
interface User {
  id: number;
  name: string;
  email: string;
}

function getUser(id: number): User {
  // TypeScript ensures the return value matches the User interface
  return {
    id: 1,
    name: "Alice",
    email: "alice@example.com"
  };
}

// Accidental typo is caught at compile time
function greetUser(user: User) {
  console.log(`Hello, ${user.nme}`); // Error: Property 'nme' does not exist on type 'User'
}
```

### Better IDE Support

TypeScript enables powerful editor features:

- **Autocompletion**: Editors know available properties and methods.
- **Inline documentation**: Parameter types and return types appear as hints.
- **Safe refactoring**: Rename a property and all references update correctly.
- **Jump to definition**: Navigate to the exact source of any type or function.

```typescript
// Your editor can autocomplete all User properties
const user: User = {
  id: 1,
  name: "Alice",
  email: "alice@example.com"
};

user. // Editor shows: id, name, email
```

### Industry Adoption

TypeScript is used extensively in the industry:

- **Angular** is built with TypeScript.
- **React** supports TypeScript out of the box.
- **Vue 3** is written in TypeScript.
- **Deno** uses TypeScript natively.
- Major companies including Google, Microsoft, Airbnb, Stripe, and Slack use TypeScript.

The npm weekly downloads for TypeScript consistently rank among the top packages, reflecting widespread adoption.

### TypeScript vs JavaScript

| Feature | JavaScript | TypeScript |
|---------|-----------|------------|
| Typing | Dynamic | Static + Dynamic |
| Compile step | Not required | Required (compiles to JS) |
| Error detection | Runtime | Compile time |
| IDE support | Basic | Advanced |
| Learning curve | Lower | Moderate |
| Code maintainability | Harder at scale | Easier at scale |
| Community | Very large | Large and growing |

TypeScript does not replace JavaScript. It compiles down to JavaScript, so the browser or runtime never sees TypeScript directly. TypeScript is JavaScript with superpowers.

**Key insight**: TypeScript is a *development-time* tool. The type annotations you write are stripped away during compilation, leaving pure JavaScript. This means there is zero runtime performance cost -- the safety comes entirely from the compiler catching mistakes before deployment.

---

## 28.2 Basic Types

Every TypeScript program is built from basic types. Think of types as labels that describe what kind of data a variable holds. While JavaScript infers types at runtime, TypeScript lets you declare them explicitly so the compiler can verify your code is consistent. This section covers the building blocks you will use in every TypeScript program.

### string, number, boolean

The three most common primitive types:

```typescript
let name: string = "Alice";
let age: number = 30;
let isActive: boolean = true;

// All number types are unified
let integer: number = 42;
let float: number = 3.14;
let hex: number = 0xff;
let binary: number = 0b1010;
let octal: number = 0o744;
let notANumber: number = NaN;
let infinity: number = Infinity;

// Template literals work as expected
let greeting: string = `Hello, ${name}. You are ${age} years old.`;
```

### null, undefined

Understanding the distinction between `null` and `undefined` is critical in TypeScript. `undefined` means a variable has been declared but not yet assigned a value. `null` means a variable has been intentionally assigned "no value." In JavaScript, either could be assigned to any variable, which led to countless bugs. TypeScript's `strictNullChecks` option (which you should always enable) forces you to explicitly handle the possibility of `null` or `undefined` in your type annotations.

```typescript
let nothing: null = null;
let notDefined: undefined = undefined;

// With strict null checks enabled (strictNullChecks: true)
// TypeScript treats null/undefined as distinct types that cannot be
// assigned to other types without explicit declaration
let userName: string = "Alice";
// userName = null; // Error: Type 'null' is not assignable to type 'string'

// Use union types to allow null -- this makes the possibility explicit
let possibleName: string | null = "Alice";
possibleName = null; // OK -- the type declares this is allowed

// Optional chaining (?.) safely accesses nested properties.
// If any part of the chain is null/undefined, it short-circuits to undefined
// instead of throwing an error
function getLength(text: string | null): number {
  return text?.length ?? 0; // ?? (nullish coalescing) provides a default for null/undefined
}

getLength("hello"); // 5
getLength(null);    // 0
```

### any, unknown, void, never

These four types represent fundamentally different concepts and are frequently confused by beginners. Understanding when to use each one is a sign of TypeScript maturity:

- **`any`** -- escapes the type system entirely. Use it only as a temporary bridge when migrating code.
- **`unknown`** -- a safe alternative to `any`. It says "I don't know what this is yet, but I will figure it out before using it."
- **`void`** -- a function that returns nothing meaningful (like `console.log`).
- **`never`** -- a function that never completes at all (throws an error or runs forever).

```typescript
// any - disables type checking (use sparingly)
// WARNING: Using `any` is like turning off type checking for that variable.
// It should only be used during migration or as a last resort.
let anything: any = 42;
anything = "hello";
anything = { nested: { deep: true } };
anything.foo.bar.baz; // No error at compile time, crashes at runtime

// unknown - type-safe alternative to any
// `unknown` forces you to check the type before using the value.
// This is the correct choice when you genuinely don't know the type.
let data: unknown = fetchDataFromAPI();
// Cannot use data directly without narrowing
// console.log(data.name); // Error: Object is of type 'unknown'

// Must narrow the type first -- TypeScript requires proof of what the type is
if (typeof data === "object" && data !== null && "name" in data) {
  console.log((data as { name: string }).name);
}

// void - used for functions that don't return a value
// `void` means "this function's return value should not be used"
function logMessage(msg: string): void {
  console.log(msg);
}

// Explicit return of undefined
function doNothing(): void {
  return undefined; // Also valid
}

// never - functions that never return
// `never` means "this function will never finish executing"
// This is different from `void` which means "returns nothing useful"
function throwError(message: string): never {
  throw new Error(message); // Always throws, never returns
}

function infiniteLoop(): never {
  while (true) {
    // This never exits, so the return type is never
  }
}

// Exhaustive check pattern
// This pattern uses `never` to ensure you handle ALL cases in a union type.
// If you add a new variant to the type union and forget to handle it,
// TypeScript will produce a compile error.
type Shape = "circle" | "square" | "triangle";

function getArea(shape: Shape): number {
  switch (shape) {
    case "circle":
      return Math.PI;
    case "square":
      return 4;
    case "triangle":
      return 3;
    default:
      const _exhaustive: never = shape; // Error if a case is missing
      return _exhaustive;
  }
}
```

### Arrays and Tuples

```typescript
// Array syntax
let numbers: number[] = [1, 2, 3];
let names: Array<string> = ["Alice", "Bob"];

// Readonly arrays
let readonlyNumbers: readonly number[] = [1, 2, 3];
// readonlyNumbers.push(4); // Error: Property 'push' does not exist

// Multi-dimensional arrays
let matrix: number[][] = [
  [1, 2, 3],
  [4, 5, 6],
  [7, 8, 9]
];

// Tuples - fixed-length arrays with specific types per position
let person: [string, number] = ["Alice", 30];
// person = [30, "Alice"]; // Error: Type 'number' is not assignable to type 'string'

// Accessing tuple elements
let firstName: string = person[0]; // "Alice"
let personAge: number = person[1]; // 30

// Optional tuple elements
let flexible: [string, number?] = ["Alice"];
flexible = ["Alice", 30]; // Also valid

// Readonly tuples
let immutable: readonly [number, string] = [1, "hello"];

// Labeled tuples for documentation
type Range = [start: number, end: number];
let range: Range = [0, 100];

// Named tuple elements (type annotations only)
type UserRecord = [name: string, age: number, active: boolean];
let record: UserRecord = ["Alice", 30, true];
```

### Enums

```typescript
// Numeric enum (default starts at 0)
enum Direction {
  Up,     // 0
  Down,   // 1
  Left,   // 2
  Right   // 3
}

let dir: Direction = Direction.Up;
console.log(dir); // 0

// String enum
enum Color {
  Red = "RED",
  Green = "GREEN",
  Blue = "BLUE"
}

let favorite: Color = Color.Red;
console.log(favorite); // "RED"

// Enum with explicit values
enum Status {
  Pending = "PENDING",
  Approved = 100,
  Rejected = 200
}

// Const enum (inlined at compile time, no runtime object)
const enum Season {
  Spring,
  Summer,
  Autumn,
  Winter
}

let current: Season = Season.Summer;
// Compiled to: let current = 1;

// Enum as a type
function setStatus(status: Status): void {
  console.log(status);
}

setStatus(Status.Approved); // OK
// setStatus("approved"); // Error

// Reverse mapping (numeric enums only)
enum LogSeverity {
  Info,
  Warning,
  Error
}

let severityName = LogSeverity[0]; // "Info"
```

### Type Assertions

Type assertions are a way to tell TypeScript "trust me, I know what this type is." They do not perform any runtime conversion -- they only change how TypeScript treats the value during compilation. Use assertions sparingly because they override the type checker's safety guarantees. If you find yourself asserting types frequently, it usually indicates a design problem.

```typescript
// Type assertions tell TypeScript to treat a value as a specific type
// The `as` keyword is the preferred syntax (angle brackets don't work in .tsx files)
let input: unknown = "hello";
let length: number = (input as string).length;

// Angle-bracket syntax (not allowed in .tsx files)
// let length: number = (<string>input).length;

// Assertion to a more specific type
type Cat = {
  meow: () => void;
};

type Dog = {
  bark: () => void;
};

function handleAnimal(animal: Cat | Dog) {
  // Narrowing is preferred over assertion
  if ("meow" in animal) {
    animal.meow();
  } else {
    animal.bark();
  }
}

// Double assertion (use with extreme caution)
let num: number = 42;
// let str: string = num as string; // Error
let str: string = num as unknown as string; // Works, but dangerous

// const assertions
let config = {
  host: "localhost",
  port: 3000
} as const;
// config.host = "other"; // Error: Cannot assign to 'host' because it is a read-only property
// Type is: { readonly host: "localhost"; readonly port: 3000; }

// Non-null assertion
function processValue(value: string | null) {
  // Force TypeScript to treat value as non-null
  return value!.length;
}
```

---

## 28.3 Interfaces and Type Aliases

Interfaces and type aliases both define the shape of objects, but they serve different purposes and have different capabilities. Understanding when to use each is a key TypeScript skill:

- **Interfaces** are ideal for defining object shapes and can be extended/merged, making them perfect for public APIs and class contracts.
- **Type aliases** are better for unions, intersections, primitives, and computed types. They are more flexible but cannot be extended after declaration.

**Rule of thumb**: Use interfaces for object shapes that might be extended. Use type aliases for everything else (unions, primitives, utility types).

### Interface Basics

An interface defines a contract -- a set of properties and methods that an object must have. TypeScript uses interfaces to verify that objects conform to expected shapes:

```typescript
interface User {
  id: number;
  name: string;
  email: string;
}

function createUser(user: User): User {
  return user;
}

const alice: User = {
  id: 1,
  name: "Alice",
  email: "alice@example.com"
};

createUser(alice);
```

### Optional Properties

Optional properties (marked with `?`) allow an object to exist without certain fields. This is essential for real-world data where not all fields are always available. However, be careful: optional properties can be `undefined`, so you must handle that possibility when accessing them. The optional chaining operator (`?.`) is your best friend here.

```typescript
interface UserProfile {
  id: number;
  name: string;
  email: string;
  phone?: string;         // phone is optional -- may be undefined
  address?: {             // address is optional -- may be undefined
    street: string;       // but if address IS present, these fields are required
    city: string;
    zip: string;
  };
}

const user1: UserProfile = {
  id: 1,
  name: "Alice",
  email: "alice@example.com"
  // phone and address are optional
};

const user2: UserProfile = {
  id: 2,
  name: "Bob",
  email: "bob@example.com",
  phone: "555-0123"
};
```

### Readonly Properties

```typescript
interface Config {
  readonly apiUrl: string;
  readonly timeout: number;
}

const config: Config = {
  apiUrl: "https://api.example.com",
  timeout: 5000
};

// config.apiUrl = "https://other.com"; // Error: Cannot assign to 'apiUrl' because it is a read-only property
```

### Extending Interfaces

```typescript
interface Animal {
  name: string;
  age: number;
}

interface Dog extends Animal {
  breed: string;
  bark(): void;
}

interface GuideDog extends Dog {
  owner: string;
  certify(): void;
}

const buddy: GuideDog = {
  name: "Buddy",
  age: 3,
  breed: "Golden Retriever",
  owner: "Alice",
  bark() {
    console.log("Woof!");
  },
  certify() {
    console.log("Certified guide dog");
  }
};

// Multiple inheritance
interface Printable {
  print(): void;
}

interface Loggable {
  log(): void;
}

interface Document extends Printable, Loggable {
  title: string;
  content: string;
}
```

### Index Signatures

```typescript
interface StringMap {
  [key: string]: string;
}

const colors: StringMap = {
  red: "#ff0000",
  green: "#00ff00",
  blue: "#0000ff"
};

// Combining known properties with index signatures
interface ApiResponse {
  status: number;
  message: string;
  [key: string]: unknown;
}

const response: ApiResponse = {
  status: 200,
  message: "OK",
  data: { id: 1 },
  timestamp: Date.now()
};
```

### Type Aliases

```typescript
type ID = string | number;

type Point = {
  x: number;
  y: number;
};

type User = {
  id: ID;
  name: string;
  position: Point;
};

const user: User = {
  id: 1,
  name: "Alice",
  position: { x: 10, y: 20 }
};

// Type alias for functions
type Callback = (data: string) => void;

// Type alias for primitive unions
type Theme = "light" | "dark" | "system";

// Recursive type alias
type TreeNode = {
  value: string;
  children?: TreeNode[];
};
```

### Intersection and Union Types

```typescript
// Union types - value can be one of several types
type StringOrNumber = string | number;

let value: StringOrNumber = "hello";
value = 42; // OK

// Discriminated unions
type Shape =
  | { kind: "circle"; radius: number }
  | { kind: "rectangle"; width: number; height: number }
  | { kind: "triangle"; base: number; height: number };

function area(shape: Shape): number {
  switch (shape.kind) {
    case "circle":
      return Math.PI * shape.radius ** 2;
    case "rectangle":
      return shape.width * shape.height;
    case "triangle":
      return (shape.base * shape.height) / 2;
  }
}

// Intersection types - combine multiple types
type HasId = { id: number };
type HasName = { name: string };
type HasEmail = { email: string };

type User = HasId & HasName & HasEmail;

const user: User = {
  id: 1,
  name: "Alice",
  email: "alice@example.com"
};

// Intersection with interfaces
interface Timestamped {
  createdAt: Date;
  updatedAt: Date;
}

interface SoftDeletable {
  deletedAt: Date | null;
}

type Entity = HasId & Timestamped & SoftDeletable;

// Practical example
type APIResponse<T> = {
  data: T;
  status: number;
  message: string;
};

type UserResponse = APIResponse<User>;
```

---

## 28.4 Functions in TypeScript

Functions are the core of any TypeScript program. TypeScript's real power shines in functions because it can verify that arguments match parameter types, return types are correct, and optional/default parameters are handled properly. This catches a huge class of bugs that are common in JavaScript: wrong argument types, missing return values, and incorrect argument counts.

### Parameter Types

Type annotations on function parameters tell TypeScript exactly what types each argument must be. This is the single most valuable TypeScript feature for catching bugs early:

```typescript
// The `: number` annotations ensure only numbers can be passed
function add(a: number, b: number): number {
  return a + b;
}
// add("5", 3); // Compile error: string is not assignable to number

function greet(name: string, age: number): string {
  return `Hello, ${name}. You are ${age} years old.`;
}

// Type annotations on arrow functions
const multiply = (a: number, b: number): number => a * b;

// Type annotations on function expressions
const divide = function (a: number, b: number): number {
  return a / b;
};
```

### Return Types

You can either specify return types explicitly or let TypeScript infer them. Explicit return types serve as documentation and prevent accidental return type changes during refactoring. Inferred return types are fine for simple functions where the type is obvious.

```typescript
// Explicit return type -- good for public APIs and complex functions
// It also acts as a contract: if you change the return type, TypeScript
// will flag all callers that break
function divide(a: number, b: number): number {
  return a / b;
}

// TypeScript can infer return types -- fine for simple, internal functions
// The return type is inferred as `number` from the expression `a * b`
function multiply(a: number, b: number) {
  return a * b; // Return type inferred as number
}

// Void return type -- function has no meaningful return value
function log(message: string): void {
  console.log(message);
}

// Never return type -- function will never return (always throws or loops forever)
function throwError(message: string): never {
  throw new Error(message);
}
```

### Optional Parameters

```typescript
function greet(name: string, greeting?: string): string {
  return `${greeting ?? "Hello"}, ${name}!`;
}

greet("Alice");           // "Hello, Alice!"
greet("Alice", "Hi");    // "Hi, Alice!"

// Optional parameters must come after required parameters
// function bad(name?: string, greeting: string) {} // Error

// Optional with explicit undefined
function createUrl(path: string, params?: Record<string, string>): string {
  let url = path;
  if (params) {
    const queryString = Object.entries(params)
      .map(([key, value]) => `${key}=${value}`)
      .join("&");
    url += `?${queryString}`;
  }
  return url;
}
```

### Default Parameters

```typescript
function createUser(
  name: string,
  role: string = "user",
  active: boolean = true
) {
  return { name, role, active };
}

createUser("Alice");                     // { name: "Alice", role: "user", active: true }
createUser("Bob", "admin");             // { name: "Bob", role: "admin", active: true }
createUser("Charlie", "user", false);   // { name: "Charlie", role: "user", active: false }

// Default parameters with type inference
function power(base: number, exponent: number = 2): number {
  return base ** exponent;
}

power(5);     // 25
power(5, 3);  // 125
```

### Rest Parameters

```typescript
function sum(...numbers: number[]): number {
  return numbers.reduce((total, n) => total + n, 0);
}

sum(1, 2, 3);       // 6
sum(1, 2, 3, 4, 5); // 15

// Rest parameters with other parameters
function log(level: string, ...messages: string[]): void {
  console.log(`[${level}]`, ...messages);
}

log("INFO", "Server started", "on port 3000");
```

### Function Overloads

Function overloads let you define multiple signatures for a single function. This is useful when a function accepts different argument types and returns different types depending on the input. The implementation signature (the one with the body) is not visible to callers -- only the overload signatures are. This is one of the rare cases where TypeScript lets you write the same function name multiple times.

**Common mistake**: Beginners often try to use overloads for optional parameters. In most cases, optional parameters or union types are simpler and preferred. Overloads are best reserved for cases where the return type depends on the input type.

```typescript
// Overload signatures -- these are the "public" signatures callers see
function format(input: string): string;
function format(input: number): string;
function format(input: Date): string;
// Implementation signature -- this is the actual function body
function format(input: string | number | Date): string {
  if (typeof input === "string") {
    return input.toUpperCase();
  } else if (typeof input === "number") {
    return input.toFixed(2);
  } else {
    return input.toISOString();
  }
}

format("hello");         // "HELLO"
format(3.14159);         // "3.14"
format(new Date());      // "2025-01-01T00:00:00.000Z"

// Multiple overloads
function createElement(tag: "div"): HTMLDivElement;
function createElement(tag: "span"): HTMLSpanElement;
function createElement(tag: "input"): HTMLInputElement;
function createElement(tag: string): HTMLElement {
  return document.createElement(tag);
}

const div = createElement("div");    // HTMLDivElement
const span = createElement("span");  // HTMLSpanElement
```

### Function Types

```typescript
// Function type aliases
type MathOperation = (a: number, b: number) => number;

const add: MathOperation = (a, b) => a + b;
const subtract: MathOperation = (a, b) => a - b;

// Interface for functions
interface SearchFunction {
  (source: string, query: string): boolean;
}

const contains: SearchFunction = (source, query) => {
  return source.includes(query);
};

// Generic function types
type Mapper<T, U> = (input: T) => U;

const toUpper: Mapper<string, string> = (s) => s.toUpperCase();
const toLength: Mapper<string, number> = (s) => s.length;

// Callback types
type EventHandler = (event: MouseEvent) => void;

function onClick(handler: EventHandler): void {
  document.addEventListener("click", handler);
}
```

### Async Functions

```typescript
// Async function with explicit types
async function fetchUser(id: number): Promise<User> {
  const response = await fetch(`/api/users/${id}`);
  const data: User = await response.json();
  return data;
}

// Async arrow function
const fetchPosts = async (userId: number): Promise<Post[]> => {
  const response = await fetch(`/api/users/${userId}/posts`);
  return response.json();
};

// Error handling with types
type Result<T> =
  | { success: true; data: T }
  | { success: false; error: string };

async function safeFetch<T>(url: string): Promise<Result<T>> {
  try {
    const response = await fetch(url);
    if (!response.ok) {
      return { success: false, error: response.statusText };
    }
    const data: T = await response.json();
    return { success: true, data };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error"
    };
  }
}
```

---

## 28.5 Classes in TypeScript

### Class Properties

```typescript
class Person {
  name: string;
  age: number;
  email: string;

  constructor(name: string, age: number, email: string) {
    this.name = name;
    this.age = age;
    this.email = email;
  }
}

const person = new Person("Alice", 30, "alice@example.com");
```

### Parameter Properties

```typescript
// Shorthand: public, private, protected, readonly in constructor
class Person {
  constructor(
    public name: string,
    public age: number,
    public readonly id: number,
    private ssn: string
  ) {}
}

const person = new Person("Alice", 30, 1, "123-45-6789");
console.log(person.name);  // OK
console.log(person.id);    // OK
// console.log(person.ssn); // Error: Property 'ssn' is private
```

### Access Modifiers

```typescript
class BankAccount {
  public owner: string;
  private balance: number;
  protected accountType: string;

  constructor(owner: string, initialBalance: number) {
    this.owner = owner;
    this.balance = initialBalance;
    this.accountType = "checking";
  }

  public deposit(amount: number): void {
    this.balance += amount;
  }

  public withdraw(amount: number): boolean {
    if (amount > this.balance) {
      return false;
    }
    this.balance -= amount;
    return true;
  }

  public getBalance(): number {
    return this.balance;
  }
}

const account = new BankAccount("Alice", 1000);
account.deposit(500);
console.log(account.owner);       // OK
// console.log(account.balance);   // Error: Property 'balance' is private
console.log(account.getBalance()); // OK

// Protected members are accessible in derived classes
class SavingsAccount extends BankAccount {
  private interestRate: number;

  constructor(owner: string, initialBalance: number, rate: number) {
    super(owner, initialBalance);
    this.interestRate = rate;
    // this.accountType is accessible because it's protected
    this.accountType = "savings";
  }

  applyInterest(): void {
    const interest = this.getBalance() * this.interestRate;
    this.deposit(interest);
  }
}
```

### Readonly

```typescript
class Config {
  constructor(
    public readonly apiUrl: string,
    public readonly timeout: number
  ) {}
}

const config = new Config("https://api.example.com", 5000);
// config.apiUrl = "https://other.com"; // Error: Cannot assign to 'apiUrl' because it is a read-only property
```

### Getters and Setters

```typescript
class Temperature {
  private _celsius: number;

  constructor(celsius: number) {
    this._celsius = celsius;
  }

  get fahrenheit(): number {
    return this._celsius * 9 / 5 + 32;
  }

  set fahrenheit(value: number) {
    this._celsius = (value - 32) * 5 / 9;
  }

  get celsius(): number {
    return this._celsius;
  }

  set celsius(value: number) {
    if (value < -273.15) {
      throw new Error("Temperature below absolute zero is not possible");
    }
    this._celsius = value;
  }
}

const temp = new Temperature(100);
console.log(temp.fahrenheit); // 212
temp.fahrenheit = 32;
console.log(temp.celsius);    // 0
```

### Abstract Classes

```typescript
abstract class Shape {
  constructor(public color: string) {}

  abstract area(): number;
  abstract perimeter(): number;

  describe(): string {
    return `A ${this.color} shape with area ${this.area()} and perimeter ${this.perimeter()}`;
  }
}

class Circle extends Shape {
  constructor(color: string, public radius: number) {
    super(color);
  }

  area(): number {
    return Math.PI * this.radius ** 2;
  }

  perimeter(): number {
    return 2 * Math.PI * this.radius;
  }
}

class Rectangle extends Shape {
  constructor(
    color: string,
    public width: number,
    public height: number
  ) {
    super(color);
  }

  area(): number {
    return this.width * this.height;
  }

  perimeter(): number {
    return 2 * (this.width + this.height);
  }
}

const circle = new Circle("red", 5);
console.log(circle.describe()); // "A red shape with area 78.54 and perimeter 31.42"

// const shape = new Shape("blue"); // Error: Cannot create an instance of an abstract class
```

### Implements Keyword

```typescript
interface Serializable {
  serialize(): string;
  deserialize(data: string): void;
}

interface Loggable {
  log(): void;
}

class User implements Serializable, Loggable {
  constructor(
    public name: string,
    public email: string
  ) {}

  serialize(): string {
    return JSON.stringify({ name: this.name, email: this.email });
  }

  deserialize(data: string): void {
    const parsed = JSON.parse(data);
    this.name = parsed.name;
    this.email = parsed.email;
  }

  log(): void {
    console.log(`User: ${this.name} (${this.email})`);
  }
}

const user = new User("Alice", "alice@example.com");
const serialized = user.serialize();
const newUser = new User("", "");
newUser.deserialize(serialized);
```

### Static Members

```typescript
class MathUtils {
  static readonly PI = 3.14159265358979;
  static readonly E = 2.71828182845905;

  static circleArea(radius: number): number {
    return MathUtils.PI * radius ** 2;
  }

  static factorial(n: number): number {
    if (n <= 1) return 1;
    return n * MathUtils.factorial(n - 1);
  }
}

console.log(MathUtils.PI);              // 3.14159265358979
console.log(MathUtils.circleArea(5));   // 78.53981633974483
console.log(MathUtils.factorial(5));    // 120

// Singleton pattern
class Database {
  private static instance: Database;

  private constructor(public host: string, public port: number) {}

  static getInstance(): Database {
    if (!Database.instance) {
      Database.instance = new Database("localhost", 5432);
    }
    return Database.instance;
  }
}

const db1 = Database.getInstance();
const db2 = Database.getInstance();
console.log(db1 === db2); // true
```

### Inheritance

```typescript
class Animal {
  constructor(public name: string, public age: number) {}

  speak(): string {
    return `${this.name} makes a sound`;
  }
}

class Dog extends Animal {
  constructor(name: string, age: number, public breed: string) {
    super(name, age);
  }

  speak(): string {
    return `${this.name} barks`;
  }

  fetch(item: string): string {
    return `${this.name} fetches the ${item}`;
  }
}

class Puppy extends Dog {
  constructor(name: string, breed: string) {
    super(name, 0, breed);
  }

  speak(): string {
    return `${this.name} yips`;
  }
}

const dog = new Dog("Rex", 5, "German Shepherd");
console.log(dog.speak());   // "Rex barks"
console.log(dog.fetch("ball")); // "Rex fetches the ball"

const puppy = new Puppy("Max", "Labrador");
console.log(puppy.speak()); // "Max yips"
```

---

## 28.6 Generics

Generics are the most powerful feature in TypeScript for writing reusable code. They allow you to write functions, classes, and interfaces that work with *any* type while still preserving type safety. Think of generics as type-level parameters -- just as function parameters let you pass values, generics let you pass types. This eliminates the need to write duplicate code for every possible type.

### Generic Functions

A generic function uses a type parameter (conventionally `<T>`) that gets filled in when the function is called. The compiler tracks this type through the entire function, ensuring consistency:

```typescript
// Basic generic function
// `<T>` is a type placeholder -- it gets replaced with the actual type
// when the function is called. This preserves type safety while allowing
// any type to be passed.
function identity<T>(value: T): T {
  return value;
}

identity<string>("hello");  // "hello"
identity<number>(42);       // 42
identity(true);             // Type inferred as boolean

// Multiple type parameters
function pair<T, U>(first: T, second: U): [T, U] {
  return [first, second];
}

pair("hello", 42);          // [string, number]
pair(true, [1, 2, 3]);     // [boolean, number[]]

// Generic function with constraints
function getLength<T extends { length: number }>(value: T): number {
  return value.length;
}

getLength("hello");     // 5
getLength([1, 2, 3]);   // 3
getLength({ length: 10 }); // 10
// getLength(42); // Error: number does not have a 'length' property
```

### Generic Interfaces

```typescript
interface ApiResponse<T> {
  data: T;
  status: number;
  message: string;
  timestamp: Date;
}

interface PaginatedResponse<T> extends ApiResponse<T[]> {
  page: number;
  pageSize: number;
  total: number;
}

// Using generic interfaces
interface User {
  id: number;
  name: string;
  email: string;
}

const userResponse: ApiResponse<User> = {
  data: { id: 1, name: "Alice", email: "alice@example.com" },
  status: 200,
  message: "OK",
  timestamp: new Date()
};

const listResponse: PaginatedResponse<User> = {
  data: [
    { id: 1, name: "Alice", email: "alice@example.com" },
    { id: 2, name: "Bob", email: "bob@example.com" }
  ],
  status: 200,
  message: "OK",
  timestamp: new Date(),
  page: 1,
  pageSize: 10,
  total: 100
};

// Generic interface for key-value stores
interface Cache<T> {
  get(key: string): T | undefined;
  set(key: string, value: T): void;
  has(key: string): boolean;
  delete(key: string): void;
}

class InMemoryCache<T> implements Cache<T> {
  private store = new Map<string, T>();

  get(key: string): T | undefined {
    return this.store.get(key);
  }

  set(key: string, value: T): void {
    this.store.set(key, value);
  }

  has(key: string): boolean {
    return this.store.has(key);
  }

  delete(key: string): void {
    this.store.delete(key);
  }
}
```

### Generic Classes

```typescript
class Stack<T> {
  private items: T[] = [];

  push(item: T): void {
    this.items.push(item);
  }

  pop(): T | undefined {
    return this.items.pop();
  }

  peek(): T | undefined {
    return this.items[this.items.length - 1];
  }

  get size(): number {
    return this.items.length;
  }

  isEmpty(): boolean {
    return this.items.length === 0;
  }
}

const numberStack = new Stack<number>();
numberStack.push(1);
numberStack.push(2);
numberStack.push(3);
console.log(numberStack.pop()); // 3

const stringStack = new Stack<string>();
stringStack.push("hello");
stringStack.push("world");

// Generic class with multiple type parameters
class KeyValuePair<K, V> {
  constructor(public key: K, public value: V) {}

  toString(): string {
    return `${this.key}: ${this.value}`;
  }
}

const pair = new KeyValuePair("name", "Alice");
console.log(pair.toString()); // "name: Alice"
```

### Constraints

Constraints use the `extends` keyword to restrict what types a generic can accept. Without constraints, a generic can be literally any type, which limits what you can do with it. Constraints say "T can be any type, but it must at least have these properties." This is essential for writing generic functions that need to access specific properties or methods.

```typescript
// Using extends to constrain type parameters
// `T extends HasId` means T must be a type that has an `id: number` property
// This lets the function safely access `item.id` on any T
interface HasId {
  id: number;
}

function findById<T extends HasId>(items: T[], id: number): T | undefined {
  return items.find((item) => item.id === id);
}

const users = [
  { id: 1, name: "Alice" },
  { id: 2, name: "Bob" }
];

findById(users, 1); // { id: 1, name: "Alice" }

// keyof constraint
function getProperty<T, K extends keyof T>(obj: T, key: K): T[K] {
  return obj[key];
}

const user = { name: "Alice", age: 30, email: "alice@example.com" };
getProperty(user, "name");  // "Alice"
getProperty(user, "age");   // 30
// getProperty(user, "phone"); // Error

// Conditional types
type IsString<T> = T extends string ? true : false;

type A = IsString<"hello">; // true
type B = IsString<42>;      // false

// Mapped types with constraints
type Optional<T> = {
  [K in keyof T]?: T[K];
};

type RequiredFields<T> = {
  [K in keyof T]-?: T[K];
};

type User = {
  name: string;
  age: number;
  email?: string;
};

type OptionalUser = Optional<User>;
type FullUser = RequiredFields<User>;
```

### Utility Types

TypeScript ships with built-in utility types that transform existing types in useful ways. Instead of writing these transformations manually, use the built-in types -- they are well-tested, widely understood, and make your code more readable. These are some of the most commonly used ones:

```typescript
// Partial<T> - makes all properties optional
// Use case: update functions where you only want to change some fields
interface User {
  id: number;
  name: string;
  email: string;
}

function updateUser(id: number, updates: Partial<User>): void {
  // Apply updates to user -- only the fields you pass will be updated
}

updateUser(1, { name: "Bob" }); // OK, email is optional

// Required - all properties required
type Config = {
  host?: string;
  port?: number;
  debug?: boolean;
};

type RequiredConfig = Required<Config>;

// Pick - select specific properties
type UserPreview = Pick<User, "id" | "name">;

// Omit - exclude specific properties
type UserWithoutEmail = Omit<User, "email">;

// Record - create object type
type UserRoles = Record<string, string[]>;

const roles: UserRoles = {
  admin: ["read", "write", "delete"],
  user: ["read"],
  guest: []
};

// Readonly - all properties readonly
type ReadonlyUser = Readonly<User>;

// ReturnType - extract function return type
function createUser() {
  return { id: 1, name: "Alice", email: "alice@example.com" };
}

type NewUser = ReturnType<typeof createUser>;

// Parameters - extract function parameter types
function sendEmail(to: string, subject: string, body: string): void {
  // Send email
}

type EmailParams = Parameters<typeof sendEmail>;

// Exclude - remove types from a union
type Colors = "red" | "green" | "blue" | "yellow";
type PrimaryColors = Exclude<Colors, "yellow">; // "red" | "green" | "blue"

// Extract - extract types from a union
type Mixed = string | number | boolean;
type Numbers = Extract<Mixed, number>; // number

// NonNullable - remove null and undefined
type MaybeString = string | null | undefined;
type DefinitelyString = NonNullable<MaybeString>; // string

// Awaited - unwrap Promise type
type Result = Awaited<Promise<string>>; // string
```

---

## 28.7 TypeScript Configuration

### tsconfig.json Basics

```json
{
  "compilerOptions": {
    "target": "ES2020",
    "module": "commonjs",
    "lib": ["ES2020", "DOM"],
    "outDir": "./dist",
    "rootDir": "./src",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "resolveJsonModule": true,
    "declaration": true,
    "declarationMap": true,
    "sourceMap": true
  },
  "include": ["src/**/*"],
  "exclude": ["node_modules", "dist"]
}
```

### Strict Mode

Strict mode enables a set of strict type-checking options:

```json
{
  "compilerOptions": {
    "strict": true
  }
}
```

This is equivalent to enabling all of the following:

```json
{
  "compilerOptions": {
    "noImplicitAny": true,
    "strictNullChecks": true,
    "strictFunctionTypes": true,
    "strictBindCallApply": true,
    "strictPropertyInitialization": true,
    "noImplicitThis": true,
    "alwaysStrict": true
  }
}
```

**noImplicitAny**: Error when TypeScript cannot infer a type.

```typescript
// noImplicitAny: true
function add(a, b) { // Error: Parameter 'a' implicitly has an 'any' type
  return a + b;
}

// Fix: Explicit types
function add(a: number, b: number): number {
  return a + b;
}
```

**strictNullChecks**: Distinguishes between null/undefined and other types.

```typescript
// strictNullChecks: true
function getLength(text: string): number {
  return text.length;
}

// getLength(null); // Error: Argument of type 'null' is not assignable to parameter of type 'string'

// Fix: Handle null explicitly
function getLength(text: string | null): number {
  return text?.length ?? 0;
}
```

**strictFunctionTypes**: Ensures function parameter types are checked contravariantly.

```typescript
class Animal {
  name: string = "";
}

class Dog extends Animal {
  breed: string = "";
}

class Cat extends Animal {
  purr(): void {}
}

// With strictFunctionTypes, this catches bugs:
type AnimalHandler = (animal: Animal) => void;
type DogHandler = (dog: Dog) => void;

const handleAnimal: AnimalHandler = (animal) => {
  console.log(animal.name);
};

// This is an error with strictFunctionTypes
// const handleDog: DogHandler = handleAnimal; // Error
```

### Module Resolution

```json
{
  "compilerOptions": {
    "module": "commonjs",
    "moduleResolution": "node"
  }
}
```

Options for `module`:
- `commonjs`: Node.js CommonJS modules
- `esnext` or `es2020`: ES modules
- `amd`: Asynchronous Module Definition
- `umd`: Universal Module Definition

Options for `moduleResolution`:
- `node`: Classic Node.js resolution
- `bundler`: Resolution for bundlers like Webpack
- `node16` or `nodenext`: Node.js ESM resolution

### Path Aliases

```json
{
  "compilerOptions": {
    "baseUrl": ".",
    "paths": {
      "@components/*": ["src/components/*"],
      "@utils/*": ["src/utils/*"],
      "@types/*": ["src/types/*"],
      "@services/*": ["src/services/*"]
    }
  }
}
```

```typescript
// Without path aliases
import { Button } from "../../components/Button";
import { formatDate } from "../../utils/date";

// With path aliases
import { Button } from "@components/Button";
import { formatDate } from "@utils/date";
```

### Other Useful Options

```json
{
  "compilerOptions": {
    "allowJs": true,
    "checkJs": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noImplicitReturns": true,
    "noFallthroughCasesInSwitch": true,
    "experimentalDecorators": true,
    "emitDecoratorMetadata": true,
    "declaration": true,
    "declarationDir": "./types",
    "sourceMap": true,
    "incremental": true,
    "tsBuildInfoFile": "./.tsbuildinfo"
  }
}
```

---

## 28.8 TypeScript with JavaScript

### Declaration Files (.d.ts)

Declaration files provide type information for JavaScript libraries:

```typescript
// types/my-library.d.ts
declare module "my-library" {
  export function doSomething(input: string): number;
  export function doSomethingElse(input: number): string;

  export interface Options {
    verbose?: boolean;
    timeout?: number;
  }

  export class Client {
    constructor(options?: Options);
    connect(): Promise<void>;
    disconnect(): void;
  }
}
```

Using the declaration file:

```typescript
import { Client, Options } from "my-library";

const options: Options = { verbose: true, timeout: 5000 };
const client = new Client(options);

await client.connect();
```

Creating your own `.d.ts` files:

```typescript
// globals.d.ts
declare global {
  interface Window {
    analytics: {
      track(event: string, properties?: Record<string, unknown>): void;
    };
  }

  var API_KEY: string;

  namespace NodeJS {
    interface ProcessEnv {
      NODE_ENV: "development" | "production" | "test";
      DATABASE_URL: string;
      API_KEY: string;
    }
  }
}

export {};
```

### JSDoc Types

TypeScript can understand types in JSDoc comments:

```javascript
/**
 * @typedef {Object} User
 * @property {number} id
 * @property {string} name
 * @property {string} email
 */

/**
 * Creates a new user
 * @param {string} name - The user's name
 * @param {string} email - The user's email
 * @returns {User} The created user
 */
function createUser(name, email) {
  return {
    id: Math.random(),
    name,
    email
  };
}

/**
 * @template T
 * @param {T[]} items
 * @param {(item: T) => boolean} predicate
 * @returns {T | undefined}
 */
function find(items, predicate) {
  return items.find(predicate);
}
```

Enable JSDoc checking in `tsconfig.json`:

```json
{
  "compilerOptions": {
    "allowJs": true,
    "checkJs": true,
    "noEmit": true
  },
  "include": ["src/**/*"]
}
```

### Incremental Adoption

TypeScript can be adopted gradually in existing JavaScript projects:

**Step 1**: Add `tsconfig.json` with `allowJs` and `checkJs` enabled:

```json
{
  "compilerOptions": {
    "target": "ES2020",
    "module": "commonjs",
    "allowJs": true,
    "checkJs": true,
    "noEmit": true,
    "strict": false,
    "esModuleInterop": true
  },
  "include": ["src/**/*"]
}
```

**Step 2**: Rename files gradually from `.js` to `.ts` or `.tsx`:

```
src/
  utils.js         -> utils.ts
  components.js    -> components.tsx
  types.d.ts       (add type declarations)
```

**Step 3**: Add types incrementally:

```typescript
// Before (JavaScript)
function add(a, b) {
  return a + b;
}

// After (TypeScript with types)
function add(a: number, b: number): number {
  return a + b;
}
```

**Step 4**: Use `// @ts-check` at the top of individual files:

```javascript
// @ts-check

/** @type {string} */
let name = "Alice";

/**
 * @param {number} a
 * @param {number} b
 * @returns {number}
 */
function add(a, b) {
  return a + b;
}
```

**Step 5**: Enable strict mode gradually:

```json
{
  "compilerOptions": {
    "strict": false,
    "noImplicitAny": true,
    "strictNullChecks": false,
    "strictFunctionTypes": false
  }
}
```

### TypeScript with Popular Frameworks

**React with TypeScript**:

```typescript
// App.tsx
import React, { useState, useEffect } from "react";

interface User {
  id: number;
  name: string;
  email: string;
}

interface AppProps {
  initialUser?: User;
}

const App: React.FC<AppProps> = ({ initialUser }) => {
  const [user, setUser] = useState<User | null>(initialUser ?? null);
  const [loading, setLoading] = useState<boolean>(false);

  useEffect(() => {
    if (!user) {
      setLoading(true);
      fetch("/api/user")
        .then((res) => res.json())
        .then((data: User) => {
          setUser(data);
          setLoading(false);
        });
    }
  }, [user]);

  if (loading) return <div>Loading...</div>;
  if (!user) return <div>No user found</div>;

  return (
    <div>
      <h1>{user.name}</h1>
      <p>{user.email}</p>
    </div>
  );
};

export default App;
```

**Node.js with TypeScript**:

```typescript
// server.ts
import express, { Request, Response, NextFunction } from "express";

interface User {
  id: number;
  name: string;
  email: string;
}

const app = express();
const users: User[] = [];

app.get("/api/users", (req: Request, res: Response) => {
  res.json(users);
});

app.post("/api/users", (req: Request, res: Response) => {
  const user: User = {
    id: users.length + 1,
    name: req.body.name,
    email: req.body.email
  };
  users.push(user);
  res.status(201).json(user);
});

app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
  console.error(err.stack);
  res.status(500).json({ error: "Something went wrong" });
});

app.listen(3000, () => {
  console.log("Server running on port 3000");
});
```

---

## 28.9 Advanced Type Patterns

### Discriminated Unions

```typescript
type Result<T> =
  | { success: true; data: T }
  | { success: false; error: string };

function handleResult<T>(result: Result<T>): void {
  if (result.success) {
    console.log("Data:", result.data); // TypeScript knows data exists
  } else {
    console.error("Error:", result.error); // TypeScript knows error exists
  }
}

// Exhaustive checking with never
type Event =
  | { type: "click"; x: number; y: number }
  | { type: "keypress"; key: string }
  | { type: "scroll"; position: number };

function handleEvent(event: Event): string {
  switch (event.type) {
    case "click":
      return `Clicked at ${event.x}, ${event.y}`;
    case "keypress":
      return `Pressed ${event.key}`;
    case "scroll":
      return `Scrolled to ${event.position}`;
    default:
      const _exhaustive: never = event;
      return _exhaustive;
  }
}
```

### Template Literal Types

```typescript
type HTTPMethod = "GET" | "POST" | "PUT" | "DELETE";
type APIPath = "/users" | "/posts" | "/comments";
type Endpoint = `${HTTPMethod} ${APIPath}`;

const endpoint: Endpoint = "GET /users"; // OK
// const bad: Endpoint = "PATCH /users"; // Error

// Practical example
type EventName = `on${Capitalize<"click" | "focus" | "blur">}`;
// "onClick" | "onFocus" | "onBlur"

type CSSProperty = `${string}-${string}`;
const prop: CSSProperty = "background-color";
```

### Conditional Types

```typescript
type IsString<T> = T extends string ? true : false;

type A = IsString<"hello">; // true
type B = IsString<42>;      // false

// Distributive conditional types
type ToArray<T> = T extends any ? T[] : never;

type StrArr = ToArray<string>;       // string[]
type NumArr = ToArray<number>;       // number[]
type StrOrNumArr = ToArray<string | number>; // string[] | number[]

// infer keyword
type ReturnType<T> = T extends (...args: any[]) => infer R ? R : never;

type Fn = () => string;
type Result = ReturnType<Fn>; // string

type ElementType<T> = T extends (infer E)[] ? E : never;

type Arr = number[];
type Elem = ElementType<Arr>; // number
```

### Type Guards

```typescript
// typeof type guards
function process(value: string | number): string {
  if (typeof value === "string") {
    return value.toUpperCase(); // TypeScript knows value is string
  }
  return value.toFixed(2); // TypeScript knows value is number
}

// instanceof type guards
function formatDate(input: string | Date): string {
  if (input instanceof Date) {
    return input.toISOString(); // TypeScript knows input is Date
  }
  return input; // TypeScript knows input is string
}

// Custom type guards
interface Fish {
  swim: () => void;
  name: string;
}

interface Bird {
  fly: () => void;
  name: string;
}

function isFish(animal: Fish | Bird): animal is Fish {
  return "swim" in animal;
}

function move(animal: Fish | Bird): void {
  if (isFish(animal)) {
    animal.swim(); // TypeScript knows animal is Fish
  } else {
    animal.fly(); // TypeScript knows animal is Bird
  }
}

// in type guards
function greet(animal: Fish | Bird): string {
  if ("swim" in animal) {
    return `${animal.name} swims`;
  }
  return `${animal.name} flies`;
}
```

### Mapped Types

```typescript
type Optional<T> = {
  [K in keyof T]?: T[K];
};

type Required<T> = {
  [K in keyof T]-?: T[K];
};

type Readonly<T> = {
  readonly [K in keyof T]: T[K];
};

type Mutable<T> = {
  -readonly [K in keyof T]: T[K];
};

// Practical example
type User = {
  id: number;
  name: string;
  email: string;
  createdAt: Date;
};

type OptionalUser = Partial<User>;
type ReadonlyUser = Readonly<User>;
type UserPreview = Pick<User, "id" | "name">;
type UserWithoutEmail = Omit<User, "email">;
```

---

## 28.10 Best Practices

### Prefer Interfaces for Object Shapes

```typescript
// Prefer interfaces for object shapes
interface User {
  id: number;
  name: string;
}

// Use type aliases for unions, intersections, and primitives
type ID = string | number;
type Theme = "light" | "dark";
```

### Avoid `any`

```typescript
// Bad
function processData(data: any): any {
  return data;
}

// Good
function processData<T>(data: T): T {
  return data;
}

// Good (if you must use a flexible type)
function processData(data: unknown): unknown {
  return data;
}
```

### Use Strict Null Checks

```typescript
// With strictNullChecks: true
function findUser(id: number): User | undefined {
  // Returns undefined if not found
}

const user = findUser(1);
// user.name; // Error: Object is possibly 'undefined'

// Safe handling
if (user) {
  console.log(user.name);
}

// Or with optional chaining
console.log(user?.name);
```

### Leverage Type Inference

```typescript
// TypeScript is smart about inference
const numbers = [1, 2, 3]; // Type inferred as number[]
const user = { name: "Alice", age: 30 }; // Type inferred

// Don't over-annotate
// Bad
const name: string = "Alice";
const age: number = 30;
const numbers: number[] = [1, 2, 3];

// Good (TypeScript infers these correctly)
const name = "Alice";
const age = 30;
const numbers = [1, 2, 3];
```

### Use Discriminated Unions

```typescript
// Instead of optional properties with flags
// Bad
interface BadRequest {
  type: string;
  data?: unknown;
  error?: string;
}

// Good
type GoodRequest =
  | { type: "success"; data: unknown }
  | { type: "error"; error: string };
```

---

## Summary

TypeScript adds powerful static type checking to JavaScript, catching errors at compile time, improving IDE support, and making code more maintainable at scale. Key takeaways:

- **Basic Types**: `string`, `number`, `boolean`, `null`, `undefined`, `any`, `unknown`, `void`, `never` -- each serves a specific purpose; prefer `unknown` over `any`
- **Complex Types**: Arrays, tuples, enums, type assertions -- tuples for fixed-length arrays with specific types per position
- **Interfaces and Type Aliases**: Define object shapes and type relationships -- use interfaces for extensible object shapes, type aliases for unions and primitives
- **Functions**: Type parameters, return types, overloads, generic functions -- function types are where TypeScript provides the most value
- **Classes**: Access modifiers, abstract classes, generics, implements -- `private` for internal state, `protected` for subclass access, `readonly` for immutability
- **Generics**: Reusable components that work with multiple types -- the key to writing flexible, type-safe libraries
- **Configuration**: `tsconfig.json` controls compilation and strictness -- always start with `"strict": true`
- **Incremental Adoption**: Start with `allowJs` and `checkJs`, gradually add types -- you do not need to convert an entire codebase at once

**Actionable advice**: Start by enabling `strictNullChecks` in an existing project. This single setting catches the most bugs with the least effort. Then gradually enable `noImplicitAny` to force explicit type annotations. These two settings alone will dramatically reduce runtime errors in any JavaScript codebase.

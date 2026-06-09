# Chapter 25: Regular Expressions

Regular expressions (regex) are patterns used to match character combinations in strings. They are a powerful tool for text processing, validation, searching, and manipulation. JavaScript provides built-in support for regular expressions through the `RegExp` object and various string methods.

---

## 25.1 RegExp Basics

### Creating Regular Expressions

There are two ways to create a regular expression in JavaScript: the literal syntax and the constructor.

```javascript
// Literal syntax
const pattern = /hello/i;

// Constructor syntax
const pattern2 = new RegExp('hello', 'i');

// Both are equivalent
console.log(pattern.source);      // "hello"
console.log(pattern2.source);     // "hello"
console.log(pattern.flags);       // "i"
console.log(pattern2.flags);      // "i"
```

The literal syntax is preferred when the pattern is known at write time. The constructor is useful when the pattern is dynamically generated at runtime.

```javascript
// Dynamic pattern from user input
const userInput = 'world';
const regex = new RegExp(userInput);
console.log(regex.test('hello world')); // true

// Escaping special characters in dynamic patterns
function escapeRegExp(string) {
  return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
const safePattern = new RegExp(escapeRegExp(userInput));
console.log(safePattern.test('hello world')); // true
```

### RegExp Methods

#### `test()`

The `test()` method returns `true` if the pattern matches the string, `false` otherwise.

```javascript
const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

console.log(emailRegex.test('user@example.com'));   // true
console.log(emailRegex.test('invalid-email'));       // false
console.log(emailRegex.test('user.name+tag@co.org')); // true
```

#### `exec()`

The `exec()` method returns an array of match information or `null` if no match is found.

```javascript
const pattern = /(\d{4})-(\d{2})-(\d{2})/;
const result = pattern.exec('Today is 2025-06-15');

if (result) {
  console.log(result[0]);  // "2025-06-15" (full match)
  console.log(result[1]);  // "2025" (year)
  console.log(result[2]);  // "06" (month)
  console.log(result[3]);  // "15" (day)
  console.log(result.index); // 9 (start position)
}
```

With the global flag, `exec()` can be used iteratively:

```javascript
const globalRegex = /\d+/g;
const text = 'There are 12 eggs and 3 baskets';

let match;
while ((match = globalRegex.exec(text)) !== null) {
  console.log(`Found "${match[0]}" at index ${match.index}`);
}
// Found "12" at index 10
// Found "3" at index 22
```

### String Methods That Use Regex

#### `match()`

Returns an array of matches or `null`.

```javascript
const text = 'The year is 2025 and the month is 06';

// Without global flag - returns first match with capture groups
const result = text.match(/(\d{4})/);
console.log(result[0]);  // "2025"
console.log(result[1]);  // "2025"
console.log(result.index); // 12

// With global flag - returns all matches without capture groups
const allNumbers = text.match(/\d+/g);
console.log(allNumbers); // ["2025", "06"]
```

#### `matchAll()`

Returns an iterator of all matches with detailed information.

```javascript
const html = '<div>Hello</div><p>World</p><span>!</span>';
const tagRegex = /<(\w+)(.*?)>(.*?)<\/\1>/g;

for (const match of html.matchAll(tagRegex)) {
  console.log(`Full match: ${match[0]}`);
  console.log(`Tag name: ${match[1]}`);
  console.log(`Attributes: ${match[2]}`);
  console.log(`Content: ${match[3]}`);
  console.log('---');
}
```

#### `replace()` and `replaceAll()`

Replaces matches with a new string.

```javascript
const text = 'Hello World, hello JavaScript';

// Replace first occurrence
console.log(text.replace('hello', 'Hi'));  // No match (case-sensitive)

// Replace using regex (first occurrence only)
console.log(text.replace(/hello/i, 'Hi'));  // "Hi World, hello JavaScript"

// Replace all occurrences using global flag
console.log(text.replace(/hello/gi, 'Hi')); // "Hi World, Hi JavaScript"

// replaceAll (ES2021)
console.log(text.replaceAll('hello', 'Hi')); // Throws error (string not allowed with global)
console.log(text.replaceAll(/hello/gi, 'Hi')); // "Hi World, Hi JavaScript"
```

Using replacement functions:

```javascript
const text = 'I have 3 cats and 5 dogs';

const result = text.replace(/\d+/g, (match) => {
  return parseInt(match) * 2;
});
console.log(result); // "I have 6 cats and 10 dogs"

// More complex replacement
const sentence = 'john@email.com sent an email to jane@company.org';
const censored = sentence.replace(
  /([a-zA-Z0-9._%+-]+)@([a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/g,
  (match, username, domain) => {
    return username.charAt(0) + '***@' + domain;
  }
);
console.log(censored); // "j***@email.com sent an email to j***@company.org"
```

#### `search()`

Returns the index of the first match, or `-1` if not found.

```javascript
const text = 'The price is $25.99';

console.log(text.search(/\d+\.\d{2}/));  // 13
console.log(text.search(/€/));            // -1
```

#### `split()`

Splits a string using a regex as the delimiter.

```javascript
const csv = 'apple, banana; cherry orange';

// Split by comma, semicolon, or space
const fruits = csv.split(/[,;\s]+/);
console.log(fruits); // ["apple", "banana", "cherry", "orange"]

// Split with capture groups (keeps delimiters)
const equation = 'x + 5 - 3 * 2';
const parts = equation.split(/([\+\-\*\/])/);
console.log(parts); // ["x ", "+", " 5 ", "-", " 3 ", "*", " 2"]
```

### Flags

Flags modify how the pattern behaves. They are specified after the closing `/` in literal syntax or as the second argument in the constructor.

| Flag | Description |
|------|-------------|
| `g`  | Global - match all occurrences |
| `i`  | Case-insensitive matching |
| `m`  | Multiline - `^` and `$` match line boundaries |
| `s`  | dotAll - `.` matches newline characters |
| `u`  | Unicode - enables Unicode matching |
| `d`  | Indices - generates indices for substring matches |

```javascript
// Global flag (g)
const text = 'cat bat mat';
console.log(text.match(/at/g));  // ["at", "at", "at"]

// Case-insensitive flag (i)
console.log(text.match(/CAT/i)); // ["cat"]

// Multiline flag (m)
const multiline = 'First line\nSecond line';
console.log(multiline.match(/^Second/m)); // ["Second"]

// dotAll flag (s)
const multiline2 = 'First\nSecond';
console.log(multiline2.match(/First.Second/s)); // ["First\nSecond"]
console.log(multiline2.match(/First.Second/));   // null (dot doesn't match \n by default)

// Unicode flag (u)
console.log('𠮷'.match(/𠮷/));    // ["𠮷"]
console.log('𠮷'.match(/./));      // ["𠮷"] (surrogate pair treated as one char with u)

// Indices flag (d) - ES2022
const result = 'hello'.match(/l/, { indices: true });
console.log(result.indices[0]); // [2, 3]
```

---

## 25.2 Pattern Syntax

### Literal Characters

The simplest regex pattern matches literal characters.

```javascript
const pattern = /hello/;
console.log(pattern.test('say hello world')); // true
console.log(pattern.test('say Hello world')); // false
console.log(pattern.test('say HELLO world')); // false
```

### Metacharacters

Metacharacters have special meanings in regex patterns.

| Character | Description |
|-----------|-------------|
| `.`       | Matches any single character (except newline by default) |
| `\`       | Escape character / special sequence |
| `^`       | Start of string (or line in multiline mode) |
| `$`       | End of string (or line in multiline mode) |
| `*`       | Zero or more of the preceding element |
| `+`       | One or more of the preceding element |
| `?`       | Zero or one of the preceding element |
| `{}`      | Quantifier - specific number of occurrences |
| `[]`      | Character set |
| `\|`      | OR operator |
| `()`      | Grouping and capturing |

```javascript
// Dot (.) - matches any character
const pattern = /h.t/;
console.log(pattern.test('hat'));    // true
console.log(pattern.test('hot'));    // true
console.log(pattern.test('hut'));    // true
console.log(pattern.test('h2t'));    // true
console.log(pattern.test('ht'));     // false (need exactly one char between h and t)

// Caret (^) - start of string
const startPattern = /^hello/;
console.log(startPattern.test('hello world')); // true
console.log(startPattern.test('say hello'));   // false

// Dollar ($) - end of string
const endPattern = /world$/;
console.log(endPattern.test('hello world')); // true
console.log(endPattern.test('world hello')); // false

// OR operator (|)
const orPattern = /cat|dog|bird/;
console.log(orPattern.test('I have a cat')); // true
console.log(orPattern.test('I have a dog')); // true
console.log(orPattern.test('I have a fish')); // false
```

### Character Classes

Character classes match a set of characters.

| Sequence | Description |
|----------|-------------|
| `\d`     | Digit - matches any digit (0-9) |
| `\D`     | Non-digit - matches anything except a digit |
| `\w`     | Word character - matches [a-zA-Z0-9_] |
| `\W`     | Non-word character |
| `\s`     | Whitespace - matches space, tab, newline, etc. |
| `\S`     | Non-whitespace |

```javascript
// Digits
const digitRegex = /\d+/;
console.log(digitRegex.test('abc123'));  // true
console.log(digitRegex.test('abc'));     // false

// Word characters
const wordRegex = /\w+/;
console.log(wordRegex.test('hello_world')); // true
console.log(wordRegex.test('hello world')); // matches "hello" part

// Whitespace
const whitespaceRegex = /\s+/;
console.log(whitespaceRegex.test('hello world')); // true
console.log(whitespaceRegex.test('helloworld'));  // false

// Combining classes
const phoneRegex = /\(\d{3}\)\s\d{3}-\d{4}/;
console.log(phoneRegex.test('(555) 123-4567')); // true
console.log(phoneRegex.test('(555)123-4567'));   // false (no space)
```

### Quantifiers

Quantifiers specify how many times the preceding element should occur.

| Quantifier | Description |
|------------|-------------|
| `*`        | Zero or more |
| `+`        | One or more |
| `?`        | Zero or one (optional) |
| `{n}`      | Exactly n times |
| `{n,}`     | n or more times |
| `{n,m}`    | Between n and m times (inclusive) |

```javascript
// Zero or more (*)
const starRegex = /ab*c/;
console.log(starRegex.test('ac'));     // true
console.log(starRegex.test('abc'));    // true
console.log(starRegex.test('abbc'));   // true
console.log(starRegex.test('abbbc'));  // true

// One or more (+)
const plusRegex = /ab+c/;
console.log(plusRegex.test('ac'));     // false
console.log(plusRegex.test('abc'));    // true
console.log(plusRegex.test('abbc'));   // true

// Optional (?)
const optionalRegex = /colou?r/;
console.log(optionalRegex.test('color'));  // true
console.log(optionalRegex.test('colour')); // true
console.log(optionalRegex.test('colr'));   // false

// Exact count {n}
const exactRegex = /\d{4}/;
console.log(exactRegex.test('1234'));    // true
console.log(exactRegex.test('12345'));   // false (too many)
console.log(excentRegex.test('123'));    // false (too few)

// Range {n,m}
const rangeRegex = /\d{2,4}/;
console.log(rangeRegex.test('1'));       // false
console.log(rangeRegex.test('12'));      // true
console.log(rangeRegex.test('123'));     // true
console.log(rangeRegex.test('1234'));    // true
console.log(rangeRegex.test('12345'));   // false

// {n,} - n or more
const moreRegex = /\d{3,}/;
console.log(moreRegex.test('12'));       // false
console.log(moreRegex.test('123'));      // true
console.log(moreRegex.test('123456'));   // true
```

### Greedy vs Lazy Quantifiers

By default, quantifiers are greedy (match as much as possible). Add `?` after the quantifier to make it lazy (match as little as possible).

```javascript
const html = '<div>First</div><div>Second</div>';

// Greedy - matches everything between first < and last >
console.log(html.match(/<.*>/));
// ["<div>First</div><div>Second</div>"]

// Lazy - matches the minimum possible
console.log(html.match(/<.*?>/));
// ["<div>"]
console.log(html.match(/<div>.*?<\/div>/));
// ["<div>First</div>"]

// Another example
const text = 'This is "bold" and "italic" text';

// Greedy - matches from first " to last "
console.log(text.match(/".*"/));
// ['"bold" and "italic"']

// Lazy - matches each quoted string separately
console.log(text.match(/".*?"/g));
// ['"bold"', '"italic"']
```

### Boundaries

Boundaries match positions between characters, not actual characters.

| Boundary | Description |
|----------|-------------|
| `\b`     | Word boundary - between a word and non-word character |
| `\B`     | Non-word boundary |

```javascript
// Word boundary
const boundaryRegex = /\bcat\b/;
console.log(boundaryRegex.test('the cat sat'));  // true
console.log(boundaryRegex.test('concatenate'));  // false
console.log(boundaryRegex.test('catnap'));       // false

// Non-word boundary
const nonBoundaryRegex = /\Bcat\B/;
console.log(nonBoundaryRegex.test('concatenate')); // true
console.log(nonBoundaryRegex.test('the cat sat')); // false

// Practical example: whole word matching
const text = 'The cat scattered the category';
const wholeWord = /\bcat\b/g;
console.log(text.match(wholeWord)); // ["cat"]

const partialWord = /\bcat/g;
console.log(text.match(partialWord)); // ["cat", "cat", "cat"] - matches at boundaries
```

---

## 25.3 Character Sets and Ranges

### Simple Sets

Character sets match any one character from the set.

```javascript
// Match any vowel
const vowelRegex = /[aeiou]/;
console.log(vowelRegex.test('hello'));  // true (e, o)
console.log(vowelRegex.test('xyz'));    // false

// Match any digit or letter
const alphanumericRegex = /[a-zA-Z0-9]/;
console.log(alphanumericRegex.test('a'));   // true
console.log(alphanumericRegex.test('5'));   // true
console.log(alphanumericRegex.test('@'));   // false

// Multiple sets
const complexSet = /[aeiou]\d[!@#]/;
console.log(complexSet.test('a3!'));   // true
console.log(complexSet.test('e5@'));   // true
console.log(complexSet.test('a3x'));   // false
```

### Ranges

Ranges match any character within the specified range.

```javascript
// Lowercase letters
const lowerRegex = /[a-z]/;
console.log(lowerRegex.test('a')); // true
console.log(lowerRegex.test('z')); // true
console.log(lowerRegex.test('A')); // false

// Uppercase letters
const upperRegex = /[A-Z]/;
console.log(upperRegex.test('A')); // true
console.log(upperRegex.test('Z')); // true
console.log(upperRegex.test('a')); // false

// Digits
const digitRange = /[0-9]/;
console.log(digitRange.test('5')); // true
console.log(digitRange.test('a')); // false

// ASCII characters
const asciiRange = /[\x00-\x7F]/;
console.log(asciiRange.test('A')); // true
console.log(asciiRange.test('1')); // true
```

### Negated Sets

Negated sets match any character NOT in the set.

```javascript
// Match anything except vowels
const consonantRegex = /[^aeiou]/;
console.log(consonantRegex.test('b')); // true
console.log(consonantRegex.test('a')); // false

// Match anything except digits
const nonDigitRegex = /[^0-9]/;
console.log(nonDigitRegex.test('a')); // true
console.log(nonDigitRegex.test('5')); // false

// Practical example: match non-empty lines
const multiline = 'Line 1\n\nLine 3';
const nonEmptyLines = /^[^\n]+$/gm;
console.log(multiline.match(nonEmptyLines)); // ["Line 1", "Line 3"]
```

### Unicode Character Properties

With the `u` flag, you can match Unicode character properties.

```javascript
// Unicode letter
console.log('\u00E9'.match(/\p{Letter}/u)); // ["é"]

// Unicode digit
console.log('5'.match(/\p{Digit}/u)); // ["5"]

// Unicode punctuation
console.log('!'.match(/\p{Punctuation}/u)); // ["!"]

// Negated Unicode property
console.log('5'.match(/\p{Letter}/u)); // null
console.log('a'.match(/\p{Letter}/u)); // ["a"]

// Specific Unicode categories
console.log('\u00E9'.match(/\p{Script=Latin}/u)); // ["é"]
console.log('中文'.match(/\p{Script=Han}/u));      // ["中"]
console.log('🎉'.match(/\p{Emoji}/u));            // ["🎉"]
```

---

## 25.4 Groups and Capturing

### Capturing Groups

Parentheses create capturing groups, allowing you to extract parts of the match.

```javascript
// Basic capturing groups
const dateRegex = /(\d{4})-(\d{2})-(\d{2})/;
const result = dateRegex.exec('Date: 2025-06-15');

console.log(result[0]);  // "2025-06-15" (full match)
console.log(result[1]);  // "2025" (first group)
console.log(result[2]);  // "06" (second group)
console.log(result[3]);  // "15" (third group)

// Named groups with match()
const namedResult = '2025-06-15'.match(/(?<year>\d{4})-(?<month>\d{2})-(?<day>\d{2})/);
console.log(namedResult.groups.year);  // "2025"
console.log(namedResult.groups.month); // "06"
console.log(namedResult.groups.day);   // "15"
```

### Named Groups

Named groups make patterns more readable and allow easier extraction.

```javascript
// Creating a named group
const pattern = /(?<year>\d{4})-(?<month>\d{2})-(?<day>\d{2})/;
const result = '2025-06-15'.match(pattern);

console.log(result.groups);          // { year: "2025", month: "06", day: "15" }
console.log(result.groups.year);     // "2025"

// Using named groups in replace
const text = 'John Smith, Jane Doe';
const swapped = text.replace(
  /(?<first>\w+)\s(?<last>\w+)/g,
  '$<last>, $<first>'
);
console.log(swapped); // "Smith, John, Doe, Jane"
```

### Non-Capturing Groups

Non-capturing groups `(?:...)` group patterns without creating a capturing group.

```javascript
// With capturing group
const withCapture = /(https?):\/\/(.+)/;
const result1 = withCapture.exec('https://example.com');
console.log(result1.length); // 3 (full match + 2 groups)

// Without capturing group
const withoutCapture = /(?:https?):\/\/(.+)/;
const result2 = withoutCapture.exec('https://example.com');
console.log(result2.length); // 2 (full match + 1 group)

// Practical use: grouping alternatives
const fileRegex = /(?:jpg|png|gif|svg)$/;
console.log(fileRegex.test('photo.jpg')); // true
console.log(fileRegex.test('image.png')); // true
console.log(fileRegex.test('doc.pdf'));   // false
```

### Backreferences

Backreferences refer to previously captured groups.

```javascript
// Finding repeated words
const repeatedWordRegex = /\b(\w+)\s+\1\b/;
console.log(repeatedWordRegex.test('the the cat'));  // true
console.log(repeatedWordRegex.test('the cat cat'));   // true
console.log(repeatedWordRegex.test('the cat dog'));   // false

// Using backreference in replace
const text = 'hello hello world world';
const deduped = text.replace(/\b(\w+)\s+\1\b/g, '$1');
console.log(deduped); // "hello world"

// Named backreferences
const namedRefRegex = /(?<word>\w+)\s+\k<word>/;
console.log(namedRefRegex.test('hello hello')); // true
console.log(namedRefRegex.test('hello world')); // false
```

### Lookahead

Lookahead assertions match a pattern only if it's followed by another pattern.

```javascript
// Positive lookahead (?=...)
// Match "hello" only if followed by " world"
const positiveLookahead = /hello(?= world)/;
console.log(positiveLookahead.test('hello world')); // true
console.log(positiveLookahead.test('hello there'));  // false

// Negative lookahead (?!...)
// Match "hello" only if NOT followed by " world"
const negativeLookahead = /hello(?! world)/;
console.log(negativeLookahead.test('hello world')); // false
console.log(negativeLookahead.test('hello there'));  // true

// Practical example: match numbers not followed by "px"
const text = '12px 5em 10px 8rem';
const nonPx = /\d+(?!px)/g;
console.log(text.match(nonPx)); // ["5", "8"]

// More precise: use word boundary
const precise = /\d+(?=\b(?!px))/g;
```

### Lookbehind

Lookbehind assertions match a pattern only if it's preceded by another pattern.

```javascript
// Positive lookbehind (?<=...)
// Match digits preceded by $
const priceRegex = /(?<=\$)\d+(\.\d{2})?/;
console.log('$50'.match(priceRegex));      // ["50"]
console.log('$19.99'.match(priceRegex));    // ["19.99"]
console.log('€50'.match(priceRegex));       // null

// Negative lookbehind (?<!...)
// Match digits NOT preceded by $
const nonPriceRegex = /(?<!\$)\d+/g;
console.log('$50 and 25'.match(nonPriceRegex)); // ["25"]

// Practical example: extract words before "password"
const text = 'Your password: secret123';
const password = /(?<=password: )\w+/;
console.log(text.match(password)); // ["secret123"]
```

---

## 25.5 Common Patterns

### Email Validation

```javascript
// Basic email validation
const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

const emails = [
  'user@example.com',
  'user.name+tag@domain.co',
  'invalid@',
  '@invalid.com',
  'user@.com',
  'user@domain',
  'user@domain.c'
];

emails.forEach(email => {
  console.log(`${email}: ${emailRegex.test(email)}`);
});
// user@example.com: true
// user.name+tag@domain.co: true
// invalid@: false
// @invalid.com: false
// user@.com: false
// user@domain: false
// user@domain.c: false

// More comprehensive email regex
const comprehensiveEmail = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/;
```

### Phone Numbers

```javascript
// US phone number formats
const phoneRegex = /^(\+1)?[-.\s]?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}$/;

const phones = [
  '(555) 123-4567',
  '555-123-4567',
  '555.123.4567',
  '5551234567',
  '+1 (555) 123-4567',
  '+15551234567',
  '123-456'
];

phones.forEach(phone => {
  console.log(`${phone}: ${phoneRegex.test(phone)}`);
});

// International format
const intlPhoneRegex = /^\+?[1-9]\d{1,14}$/;
console.log(intlPhoneRegex.test('+14155552671')); // true (E.164 format)
```

### URLs

```javascript
// URL validation
const urlRegex = /^(https?:\/\/)?(www\.)?[a-zA-Z0-9-]+(\.[a-zA-Z]{2,})+([/?#].*)?$/;

const urls = [
  'https://www.example.com',
  'http://example.com',
  'www.example.com',
  'example.com',
  'example.com/path/to/page',
  'https://example.com:8080/path?q=1#section',
  'invalid..com',
  '.example.com'
];

urls.forEach(url => {
  console.log(`${url}: ${urlRegex.test(url)}`);
});

// More comprehensive URL regex
const comprehensiveUrl = /^(https?:\/\/)?(www\.)?[-a-zA-Z0-9@:%._\+~#=]{1,256}\.[a-zA-Z0-9()]{1,6}\b([-a-zA-Z0-9()@:%_\+.~#?&//=]*)$/;
```

### Date Formats

```javascript
// YYYY-MM-DD format
const isoDateRegex = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;

console.log(isoDateRegex.test('2025-06-15')); // true
console.log(isoDateRegex.test('2025-13-01')); // false (invalid month)
console.log(isoDateRegex.test('2025-06-32')); // false (invalid day)

// MM/DD/YYYY format
const usDateRegex = /^(0[1-9]|1[0-2])\/(0[1-9]|[12]\d|3[01])\/\d{4}$/;

console.log(usDateRegex.test('06/15/2025')); // true
console.log(usDateRegex.test('13/15/2025')); // false

// Flexible date validation
const flexibleDate = /^(?:(?:31(\/|-|\.)(?:0?[13578]|1[02]))\1|(?:(?:29|30)(\/|-|\.)(?:0?[1,3-9]|1[0-2])\2))(?:(?:1[6-9]|[2-9]\d)?\d{2})$|^(?:29(\/|-|\.))0?2\3(?:(?:1[6-9]|[2-9]\d)?(?:0[48]|[2468][048]|[13579][26])$)|^(?:(?:0[1-9]|1\d|2[0-8])(\/|-|\.)0?[1-9]\4|(?:(?:31(\/|-|\.))0?1\5|(?:(?:29|30)(\/|-|\.))0?[1-9]\6))(?:1[6-9]|[2-9]\d)?\d{2}$/;
```

### Password Strength

```javascript
// At least 8 chars, 1 uppercase, 1 lowercase, 1 digit, 1 special char
const strongPassword = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*])[A-Za-z\d!@#$%^&*]{8,}$/;

console.log(strongPassword.test('Password1!'));  // true
console.log(strongPassword.test('password1!'));  // false (no uppercase)
console.log(strongPassword.test('PASSWORD1!'));  // false (no lowercase)
console.log(strongPassword.test('Password!'));   // false (no digit)
console.log(strongPassword.test('Password1'));   // false (no special char)
console.log(strongPassword.test('Pass1!'));      // false (too short)

// Common password patterns
const passwordPatterns = {
  hasUpperCase: /[A-Z]/,
  hasLowerCase: /[a-z]/,
  hasDigit: /\d/,
  hasSpecialChar: /[!@#$%^&*]/,
  hasMinLength: /^.{8,}$/
};

function checkPasswordStrength(password) {
  let strength = 0;
  for (const [name, regex] of Object.entries(passwordPatterns)) {
    if (regex.test(password)) {
      strength++;
    }
  }
  return strength;
}

console.log(checkPasswordStrength('Password1!')); // 5 (very strong)
console.log(checkPasswordStrength('password'));    // 2 (weak)
```

### HTML Tags

```javascript
// Match opening HTML tags
const tagRegex = /<(\w+)(?:\s+[^>]*)?>|<\/\1>/g;
const html = '<div class="container"><p>Hello <strong>World</strong></p></div>';

let match;
while ((match = tagRegex.exec(html)) !== null) {
  console.log(`Tag: ${match[0]}`);
}

// Extract tag content
const contentRegex = /<(\w+)>(.*?)<\/\1>/g;
const html2 = '<h1>Title</h1><p>Paragraph</p>';

let contentMatch;
while ((contentMatch = contentRegex.exec(html2)) !== null) {
  console.log(`Tag: ${contentMatch[1]}, Content: ${contentMatch[2]}`);
}

// Self-closing tags
const selfClosingRegex = /<(\w+)\s*\/>/g;
const selfClosingHtml = '<br/><hr /><img src="test.png"/>';
console.log(selfClosingHtml.match(selfClosingRegex)); // ["<br/>", "<hr />"]
```

### IP Addresses

```javascript
// IPv4 validation
const ipv4Regex = /^(?:(?:25[0-5]|2[0-4]\d|[01]?\d\d?)\.){3}(?:25[0-5]|2[0-4]\d|[01]?\d\d?)$/;

const ips = [
  '192.168.1.1',
  '255.255.255.255',
  '0.0.0.0',
  '256.1.1.1',
  '192.168.1',
  '192.168.1.1.1'
];

ips.forEach(ip => {
  console.log(`${ip}: ${ipv4Regex.test(ip)}`);
});
// 192.168.1.1: true
// 255.255.255.255: true
// 0.0.0.0: true
// 256.1.1.1: false
// 192.168.1: false
// 192.168.1.1.1: false

// Extract IP addresses from text
const text = 'Server at 192.168.1.1 and backup at 10.0.0.1';
const ipExtractor = /\b(?:\d{1,3}\.){3}\d{1,3}\b/g;
console.log(text.match(ipExtractor)); // ["192.168.1.1", "10.0.0.1"]
```

---

## 25.6 RegExp Advanced

### Sticky Flag (y)

The sticky flag makes the regex only match at the exact position of `lastIndex`.

```javascript
const stickyRegex = /\d+/y;
const text = '123 abc 456';

console.log(stickyRegex.lastIndex); // 0
console.log(stickyRegex.exec(text)); // ["123"]
console.log(stickyRegex.lastIndex); // 3

console.log(stickyRegex.exec(text)); // null (position 3 is not a digit)
console.log(stickyRegex.lastIndex); // 3 (reset to 0)

// Useful for tokenizing
function tokenize(text) {
  const tokens = [];
  let index = 0;
  const tokenRegex = /\s*(\d+|[a-z]+)\s*/y;
  tokenRegex.lastIndex = index;

  let match;
  while ((match = tokenRegex.exec(text)) !== null) {
    tokens.push(match[1]);
    index = tokenRegex.lastIndex;
  }
  return tokens;
}

console.log(tokenize('123 abc 456')); // ["123", "abc", "456"]
```

### Unicode Flag (u)

The Unicode flag enables proper handling of Unicode characters.

```javascript
// Without u flag - surrogate pairs are treated as two characters
console.log('𠮷'.match(/./)[0]); // "\uD842" (surrogate pair)

// With u flag - surrogate pairs are treated as one character
console.log('𠮷'.match(/./u)[0]); // "𠮷"

// Unicode escapes
console.log('\u{1F600}'.match(/\p{Emoji}/u)); // ["😀"]

// Unicode property escapes
console.log('a'.match(/\p{L}/u));   // ["a"] (any letter)
console.log('1'.match(/\p{N}/u));   // ["1"] (any number)
console.log('!'.match(/\p{P}/u));   // ["!"] (any punctuation)
```

### dotAll Flag (s)

The dotAll flag makes `.` match newline characters.

```javascript
// Without s flag
const text = 'First\nSecond';
console.log(/First.Second/.test(text));    // false
console.log(/First.Second/s.test(text));   // true

// Practical use: match content between tags
const html = '<div>\nHello World\n</div>';
const contentRegex = /<div>(.*?)<\/div>/s;
const match = html.match(contentRegex);
console.log(match[1]); // "\nHello World\n"
```

### RegExp lastIndex

The `lastIndex` property specifies where to start the next match in global or sticky mode.

```javascript
const regex = /\d+/g;
const text = '123 abc 456 def 789';

console.log(regex.lastIndex);     // 0
console.log(regex.exec(text));    // ["123"]
console.log(regex.lastIndex);     // 3

console.log(regex.exec(text));    // null (position 3 is not a digit)
console.log(regex.lastIndex);     // 0 (reset)

// Reset lastIndex manually
regex.lastIndex = 0;
console.log(regex.exec(text));    // ["123"]
regex.lastIndex = 7;
console.log(regex.exec(text));    // ["456"]
```

### RegExp.prototype.source

The `source` property returns the pattern text of the regex.

```javascript
const regex = /hello\s+world/gi;
console.log(regex.source);    // "hello\\s+world"
console.log(regex.flags);     // "gi"

// Useful for debugging
function logPattern(regex) {
  console.log(`Pattern: ${regex.source}, Flags: ${regex.flags}`);
}

logPattern(/test/i);          // "Pattern: test, Flags: i"
logPattern(/\d{3}-\d{4}/);   // "Pattern: \\d{3}-\\d{4}, Flags: "
```

### Global vs Non-Global Behavior

Global and non-global regexes behave differently with string methods.

```javascript
const text = 'aabbcc';

// Non-global: matches first occurrence only
console.log(text.match(/a/));    // ["a"]

// Global: matches all occurrences
console.log(text.match(/a/g));   // ["a", "a"]

// replace with non-global: replaces first match only
console.log(text.replace(/a/, 'x')); // "xbbcc"

// replace with global: replaces all matches
console.log(text.replace(/a/g, 'x')); // "xxbbcc"

// exec with global: uses and updates lastIndex
const globalRegex = /a/g;
console.log(globalRegex.exec(text)); // ["a"] at index 0
console.log(globalRegex.exec(text)); // ["a"] at index 1
console.log(globalRegex.exec(text)); // null (no more matches)
```

---

## 25.7 Performance

### Backtracking

When a regex engine tries to match a pattern, it may need to backtrack (try different positions).

```javascript
// Simple backtracking example
const regex = /a+b+c+/;
const text = 'aaabbbccc';

// The engine tries:
// a+ matches "aaa"
// b+ tries to match from position 3 - matches "bbb"
// c+ tries to match from position 6 - matches "ccc"
console.log(regex.test(text)); // true

// Backtracking example with quantifiers
const regex2 = /a+b/;
const text2 = 'aaab';
console.log(regex2.test(text2)); // true

// More complex backtracking
const regex3 = /\d+\.\d+/;
const text3 = '123.456';
console.log(regex3.test(text3)); // true
```

### Catastrophic Backtracking

Catastrophic backtracking occurs when a regex takes exponential time due to nested quantifiers or overlapping alternatives.

```javascript
// Bad pattern - can cause catastrophic backtracking
const badRegex = /^(a+)+$/;
const badText = 'aaaaaaaaaaaaaaaaab';

// This will hang or take very long
// console.log(badRegex.test(badText));

// Better pattern - avoids backtracking
const betterRegex = /^a+$/;
console.log(betterRegex.test('aaa'));    // true
console.log(betterRegex.test('aaab'));   // false

// Another example of bad pattern
const badEmail = /^([a-zA-Z0-9]+)*@[a-zA-Z0-9]+\.[a-zA-Z]+$/;
// Can cause issues with malformed input

// Better approach
const goodEmail = /^[a-zA-Z0-9]+@[a-zA-Z0-9]+\.[a-zA-Z]+$/;
```

### Optimizing Patterns

Here are tips for writing efficient regex patterns.

```javascript
// 1. Use specific character classes instead of .*
// Bad: /.*email.*@.*\.com/
// Good: /\w+@[\w-]+\.com/

// 2. Use non-capturing groups when you don't need the capture
// Bad: /(https?:\/\/)/
// Good: /(?:https?:\/\/)/

// 3. Use atomic groups (supported in some engines)
// JavaScript doesn't have atomic groups, but you can use possessive quantifiers in some engines

// 4. Anchor patterns when possible
// Bad: /\d{4}-\d{2}-\d{2}/
// Good: /^\d{4}-\d{2}-\d{2}$/ (if matching full string)

// 5. Use more specific quantifiers
// Bad: /\d+/
// Good: /\d{1,10}/ (if you know the max length)

// 6. Avoid nested quantifiers
// Bad: /(\w+\s*)+/
// Good: /\w+(?:\s+\w+)*/

// 7. Use word boundaries for whole word matching
// Bad: /test/
// Good: /\btest\b/ (if matching whole word)
```

### Avoiding ReDoS

Regular Expression Denial of Service (ReDoS) attacks exploit vulnerable regex patterns.

```javascript
// Vulnerable pattern
const vulnerable = /^(\w+\s?)*$/;
// This can cause exponential backtracking with malicious input

// Safe pattern
const safe = /^\w+(\s\w+)*$/;

// Test with normal input
console.log(safe.test('hello world')); // true
console.log(safe.test('a b c d'));     // true

// Test with potentially malicious input
const maliciousInput = 'a'.repeat(30) + '!';
console.log(safe.test(maliciousInput)); // false (fast)

// Another vulnerable pattern
const vulnerable2 = /^(a+)+$/;
// Safe alternative
const safe2 = /^a+$/;

// Test both with same input
const testInput = 'a'.repeat(20) + 'b';
console.log(safe2.test(testInput)); // false (fast)
```

### Performance Testing

You can test regex performance in JavaScript.

```javascript
// Simple performance measurement
function measureRegexTime(regex, input, iterations = 10000) {
  const start = performance.now();
  for (let i = 0; i < iterations; i++) {
    regex.test(input);
  }
  const end = performance.now();
  return end - start;
}

// Test different patterns
const safePattern = /^\d{4}-\d{2}-\d{2}$/;
const testDate = '2025-06-15';

console.log(`Time taken: ${measureRegexTime(safePattern, testDate)}ms`);

// Test with malicious input
const vulnerablePattern = /^(\w+\s?)*$/;
const maliciousInput = 'a'.repeat(50) + '!';

// This might hang or be very slow
// console.log(`Time taken: ${measureRegexTime(vulnerablePattern, maliciousInput)}ms`);
```

---

## Summary

Regular expressions are a powerful tool in JavaScript for text processing, validation, and manipulation. This chapter covered:

- **RegExp basics**: Creating regex, using `test()` and `exec()` methods, and string methods that work with regex
- **Pattern syntax**: Metacharacters, character classes, quantifiers, and boundaries
- **Character sets and ranges**: Simple sets, ranges, negated sets, and Unicode properties
- **Groups and capturing**: Capturing groups, named groups, non-capturing groups, backreferences, lookahead, and lookbehind
- **Common patterns**: Email, phone, URL, date, password, HTML, and IP address validation
- **Advanced features**: Sticky, Unicode, and dotAll flags, lastIndex, and global behavior
- **Performance**: Backtracking, catastrophic backtracking, optimization, and avoiding ReDoS

Understanding regular expressions is essential for any JavaScript developer working with text processing or data validation.

---

## Exercises

1. Create a regex to validate a strong password (at least 8 chars, uppercase, lowercase, digit, special char).

2. Write a function that extracts all email addresses from a given text.

3. Create a regex to match valid US phone numbers in various formats.

4. Write a function that validates and formats dates in YYYY-MM-DD format.

5. Create a regex to extract all URLs from an HTML string.

6. Write a function that finds and replaces all occurrences of a word, respecting word boundaries.

7. Create a regex to validate IPv4 addresses.

8. Write a function that converts camelCase to snake_case using regex.

---

## Answers to Exercises

### Exercise 1: Strong Password Validation

```javascript
function isStrongPassword(password) {
  const strongPassword = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*])[A-Za-z\d!@#$%^&*]{8,}$/;
  return strongPassword.test(password);
}

console.log(isStrongPassword('Password1!'));  // true
console.log(isStrongPassword('weak'));        // false
```

### Exercise 2: Extract Emails

```javascript
function extractEmails(text) {
  const emailRegex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
  return text.match(emailRegex) || [];
}

const text = 'Contact us at support@example.com or sales@company.org';
console.log(extractEmails(text)); // ["support@example.com", "sales@company.org"]
```

### Exercise 3: Phone Number Validation

```javascript
function isValidUSPhone(phone) {
  const phoneRegex = /^(\+1)?[-.\s]?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}$/;
  return phoneRegex.test(phone);
}

console.log(isValidUSPhone('(555) 123-4567')); // true
console.log(isValidUSPhone('555-123-4567'));   // true
console.log(isValidUSPhone('123-456'));        // false
```

### Exercise 4: Date Validation

```javascript
function validateDate(dateStr) {
  const dateRegex = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;
  if (!dateRegex.test(dateStr)) {
    return false;
  }

  const [year, month, day] = dateStr.split('-').map(Number);
  const date = new Date(year, month - 1, day);

  return (
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day
  );
}

console.log(validateDate('2025-06-15')); // true
console.log(validateDate('2025-13-01')); // false
console.log(validateDate('2025-02-30')); // false
```

### Exercise 5: Extract URLs from HTML

```javascript
function extractUrls(html) {
  const urlRegex = /href="(https?:\/\/[^"]+)"/g;
  const urls = [];
  let match;

  while ((match = urlRegex.exec(html)) !== null) {
    urls.push(match[1]);
  }

  return urls;
}

const html = `
  <a href="https://www.example.com">Example</a>
  <a href="https://www.google.com">Google</a>
  <a href="http://test.org">Test</a>
`;
console.log(extractUrls(html));
// ["https://www.example.com", "https://www.google.com", "http://test.org"]
```

### Exercise 6: Replace Word with Boundaries

```javascript
function replaceWholeWord(text, oldWord, newWord) {
  const regex = new RegExp(`\\b${oldWord}\\b`, 'g');
  return text.replace(regex, newWord);
}

const text = 'The cat scattered the category';
console.log(replaceWholeWord(text, 'cat', 'dog'));
// "The dog scattered the category"
```

### Exercise 7: IPv4 Validation

```javascript
function isValidIPv4(ip) {
  const ipv4Regex = /^(?:(?:25[0-5]|2[0-4]\d|[01]?\d\d?)\.){3}(?:25[0-5]|2[0-4]\d|[01]?\d\d?)$/;
  return ipv4Regex.test(ip);
}

console.log(isValidIPv4('192.168.1.1'));   // true
console.log(isValidIPv4('255.255.255.255')); // true
console.log(isValidIPv4('256.1.1.1'));     // false
console.log(isValidIPv4('192.168.1'));     // false
```

### Exercise 8: camelCase to snake_case

```javascript
function camelToSnake(camelCase) {
  return camelCase
    .replace(/([A-Z])/g, '_$1')
    .toLowerCase();
}

console.log(camelToSnake('helloWorld'));     // "hello_world"
console.log(camelToSnake('myVariableName'));  // "my_variable_name"
console.log(camelToSnake('testABC'));         // "test_a_b_c"
```

---

## Next Steps

In the next chapter, we'll explore **Asynchronous JavaScript**, including callbacks, promises, and async/await patterns for handling asynchronous operations.

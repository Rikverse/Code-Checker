import { CodeSample } from "../types";

export const SAMPLE_CODES: CodeSample[] = [
  {
    id: "js-async-fetch",
    title: "JavaScript Async Data Fetch",
    language: "javascript",
    description: "Fetches user profiles asynchronously and calculates total points.",
    category: "explainer",
    code: `async function getUserStats(userId) {
  const response = await fetch(\`https://api.example.com/users/\${userId}\`);
  const userData = await response.json();
  
  const totalScore = userData.scores.reduce((sum, current) => {
    return sum + current;
  }, 0);

  return {
    name: userData.name,
    average: totalScore / userData.scores.length
  };
}`,
  },
  {
    id: "python-dict-filter",
    title: "Python Student Grade Filter",
    language: "python",
    description: "Filters high-scoring students and converts scores to percentages.",
    category: "explainer",
    code: `students = [
    {"name": "Alice", "score": 88},
    {"name": "Bob", "score": 95},
    {"name": "Charlie", "score": 72}
]

top_students = [
    student["name"].upper()
    for student in students
    if student["score"] >= 80
]

print(f"Top Performing Students: {top_students}")`,
  },
  {
    id: "js-closure-bug",
    title: "JavaScript Scope & Loop Bug",
    language: "javascript",
    description: "Common beginner variable scope bug causing unexpected undefined values.",
    category: "debugger",
    code: `function createTimers() {
  for (var i = 1; i <= 3; i++) {
    setTimeout(function() {
      console.log("Timer " + i + " fired!");
    }, i * 1000);
  }
}

createTimers();`,
  },
  {
    id: "py-indentation-bug",
    title: "Python Indentation & Scope Issue",
    language: "python",
    description: "Incorrect list accumulator placement leading to wrong return values.",
    category: "debugger",
    code: `def calculate_averages(numbers):
    total = 0
    count = 0
    for num in numbers:
        total += num
        count += 1
        average = total / count
    return average`,
  },
  {
    id: "cpp-out-of-bounds",
    title: "C++ Off-By-One Array Bug",
    language: "cpp",
    description: "Loop exceeds array boundary, causing potential memory corruption or crash.",
    category: "debugger",
    code: `#include <iostream>
#include <vector>

int main() {
    std::vector<int> scores = {90, 85, 92, 78};
    
    for (size_t i = 0; i <= scores.size(); ++i) {
        std::cout << "Score " << i << ": " << scores[i] << std::endl;
    }
    
    return 0;
}`,
  },
  {
    id: "terminal-npm-missing",
    title: "Node.js Cannot Find Module",
    language: "javascript",
    description: "A classic npm dependency error when running a project.",
    category: "terminal",
    sampleError: `node:internal/modules/cjs/loader:1080
  throw err;
  ^

Error: Cannot find module 'express'
Require stack:
- /Users/developer/code/my-app/server.js
    at Module._resolveFilename (node:internal/modules/cjs/loader:1077:15)
    at Module._load (node:internal/modules/cjs/loader:922:27)
    at Module.require (node:internal/modules/cjs/loader:1143:19)
    at require (node:internal/modules/cjs/helpers:119:18)
    at Object.<anonymous> (/Users/developer/code/my-app/server.js:2:17)
    at Module._compile (node:internal/modules/cjs/loader:1256:14)`,
    code: `const express = require('express');
const app = express();
app.listen(3000);`,
  },
  {
    id: "terminal-python-typeerror",
    title: "Python TypeError (NoneType object)",
    language: "python",
    description: "Attempting to call `.group()` or `.split()` on None.",
    category: "terminal",
    sampleError: `Traceback (most recent call last):
  File "main.py", line 14, in <module>
    user_domain = email_match.group(1).lower()
AttributeError: 'NoneType' object has no attribute 'group'

During handling of the above exception, another exception occurred:
TypeError: unsupported operand type(s) for +: 'NoneType' and 'str'`,
    code: `import re
email = "invalid-user-email"
email_match = re.search(r"@([a-zA-C]+)", email)
user_domain = email_match.group(1).lower()`,
  },
];

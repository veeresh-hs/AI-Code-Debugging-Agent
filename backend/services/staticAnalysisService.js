const analyzeJavaScript = (code) => {
  const findings = [];
  const lines = code.split("\n");

  lines.forEach((line, index) => {
    const lineNumber = index + 1;
    const trimmedLine = line.trim();

    if (/\beval\s*\(/.test(trimmedLine)) {
      findings.push({
        title: "Use of eval()",
        category: "Security",
        severity: "Critical",
        line: lineNumber,
        explanation:
          "eval() can execute dynamically generated JavaScript and may lead to code injection vulnerabilities.",
        recommendation:
          "Avoid eval() and use safer alternatives such as JSON.parse() or explicit function logic.",
      });
    }

    if (/\bconsole\.log\s*\(/.test(trimmedLine)) {
      findings.push({
        title: "Console logging detected",
        category: "Code Quality",
        severity: "Low",
        line: lineNumber,
        explanation:
          "Console logging may expose debugging information or unnecessary output in production.",
        recommendation:
          "Remove unnecessary console.log statements or use a controlled logging mechanism.",
      });
    }

    if (/[^=!]==[^=]/.test(trimmedLine)) {
      findings.push({
        title: "Loose equality comparison",
        category: "Code Quality",
        severity: "Medium",
        line: lineNumber,
        explanation:
          "The == operator performs type coercion, which can produce unexpected comparison results.",
        recommendation:
          "Prefer strict equality using === when appropriate.",
      });
    }

    if (/\.innerHTML\s*=/.test(trimmedLine)) {
      findings.push({
        title: "Potential unsafe innerHTML usage",
        category: "Security",
        severity: "High",
        line: lineNumber,
        explanation:
          "Assigning untrusted data to innerHTML can introduce cross-site scripting vulnerabilities.",
        recommendation:
          "Prefer textContent or safely sanitize untrusted HTML.",
      });
    }
  });

  return findings;
};

const analyzePython = (code) => {
  const findings = [];
  const lines = code.split("\n");

  lines.forEach((line, index) => {
    const lineNumber = index + 1;
    const trimmedLine = line.trim();

    if (/\beval\s*\(/.test(trimmedLine) || /\bexec\s*\(/.test(trimmedLine)) {
      findings.push({
        title: "Dynamic code execution",
        category: "Security",
        severity: "Critical",
        line: lineNumber,
        explanation:
          "eval() or exec() can execute dynamically supplied Python code and may lead to code injection.",
        recommendation:
          "Avoid eval() and exec() with untrusted input. Use explicit parsing and validation instead.",
      });
    }

    if (/\binput\s*\(/.test(trimmedLine) && /\beval\s*\(/.test(trimmedLine)) {
      findings.push({
        title: "User input passed to eval()",
        category: "Security",
        severity: "Critical",
        line: lineNumber,
        explanation:
          "User-controlled input is being evaluated as Python code.",
        recommendation:
          "Never pass untrusted user input directly to eval(). Validate input and use safe parsing.",
      });
    }

    if (/\bos\.system\s*\(/.test(trimmedLine)) {
      findings.push({
        title: "Potential command execution",
        category: "Security",
        severity: "High",
        line: lineNumber,
        explanation:
          "os.system() executes operating-system commands and can become dangerous when arguments contain untrusted input.",
        recommendation:
          "Prefer subprocess with controlled arguments and never pass unsanitized user input.",
      });
    }

    if (/\bprint\s*\(/.test(trimmedLine)) {
      findings.push({
        title: "Print statement detected",
        category: "Code Quality",
        severity: "Low",
        line: lineNumber,
        explanation:
          "Debug output may remain in production code and create unnecessary console output.",
        recommendation:
          "Remove unnecessary print statements or use a proper logging framework.",
      });
    }
  });

  return findings;
};

const analyzeJava = (code) => {
  const findings = [];
  const lines = code.split("\n");

  lines.forEach((line, index) => {
    const lineNumber = index + 1;
    const trimmedLine = line.trim();

    if (/\bRuntime\.getRuntime\(\)\.exec\s*\(/.test(trimmedLine)) {
      findings.push({
        title: "Runtime command execution",
        category: "Security",
        severity: "High",
        line: lineNumber,
        explanation:
          "Runtime.exec() can execute operating-system commands and may become dangerous with untrusted input.",
        recommendation:
          "Avoid passing user-controlled data to command execution APIs and validate all inputs.",
      });
    }

    if (/\bStatement\b/.test(trimmedLine) && /\.execute(Query|Update)?\s*\(/.test(trimmedLine)) {
      findings.push({
        title: "Potential SQL injection risk",
        category: "Security",
        severity: "High",
        line: lineNumber,
        explanation:
          "Raw SQL statements can become vulnerable to SQL injection when queries are constructed using untrusted input.",
        recommendation:
          "Use PreparedStatement with parameterized queries instead of dynamically constructed SQL.",
      });
    }

    if (/\bSystem\.out\.println\s*\(/.test(trimmedLine)) {
      findings.push({
        title: "Console output detected",
        category: "Code Quality",
        severity: "Low",
        line: lineNumber,
        explanation:
          "Direct console output is commonly used for debugging and may remain in production code.",
        recommendation:
          "Use a proper logging framework such as SLF4J or Log4j.",
      });
    }
  });

  return findings;
};

const analyzeCpp = (code) => {
  const findings = [];
  const lines = code.split("\n");

  lines.forEach((line, index) => {
    const lineNumber = index + 1;
    const trimmedLine = line.trim();

    if (/\bgets\s*\(/.test(trimmedLine)) {
      findings.push({
        title: "Unsafe gets() usage",
        category: "Security",
        severity: "Critical",
        line: lineNumber,
        explanation:
          "gets() does not perform bounds checking and can cause buffer overflow vulnerabilities.",
        recommendation:
          "Use safer input functions such as std::getline().",
      });
    }

    if (/\bstrcpy\s*\(/.test(trimmedLine)) {
      findings.push({
        title: "Unsafe strcpy() usage",
        category: "Security",
        severity: "High",
        line: lineNumber,
        explanation:
          "strcpy() does not verify the destination buffer size and can cause buffer overflows.",
        recommendation:
          "Use safer alternatives such as std::string or carefully bounded copying.",
      });
    }

    if (/\bsystem\s*\(/.test(trimmedLine)) {
      findings.push({
        title: "System command execution",
        category: "Security",
        severity: "High",
        line: lineNumber,
        explanation:
          "system() executes operating-system commands and can become dangerous when input is attacker-controlled.",
        recommendation:
          "Avoid system() with untrusted input and use safer APIs with controlled arguments.",
      });
    }

    if (/#include\s*<bits\/stdc\+\+\.h>/.test(trimmedLine)) {
      findings.push({
        title: "Non-standard header detected",
        category: "Code Quality",
        severity: "Low",
        line: lineNumber,
        explanation:
          "bits/stdc++.h is compiler-specific and is not part of the standard C++ library.",
        recommendation:
          "Include only the standard headers required by the program.",
      });
    }
  });

  return findings;
};

const runStaticAnalysis = (code, language) => {
  switch (language.toLowerCase()) {
    case "javascript":
      return analyzeJavaScript(code);

    case "python":
      return analyzePython(code);

    case "java":
      return analyzeJava(code);

    case "cpp":
      return analyzeCpp(code);

    default:
      return [];
  }
};

module.exports = {
  runStaticAnalysis,
};
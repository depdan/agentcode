use std::env;
use std::io::{self, Read};

/// Escapes a string for safe JSON output without external crates.
fn json_escape(input: &str) -> String {
    let mut out = String::with_capacity(input.len() + 8);
    for ch in input.chars() {
        match ch {
            '"' => out.push_str("\\\""),
            '\\' => out.push_str("\\\\"),
            '\n' => out.push_str("\\n"),
            '\r' => out.push_str("\\r"),
            '\t' => out.push_str("\\t"),
            c if (c as u32) < 0x20 => out.push_str(&format!("\\u{:04x}", c as u32)),
            c => out.push(c),
        }
    }
    out
}

fn validate_mermaid(chart: &str) -> String {
    let trimmed = chart.trim();
    let mut errors: Vec<String> = Vec::new();
    let mut warnings: Vec<String> = Vec::new();

    if trimmed.is_empty() {
        errors.push("Diagram Mermaid kosong.".to_string());
    } else {
        let first_line = trimmed.lines().next().unwrap_or("").trim();
        let valid_headers = [
            "flowchart",
            "graph",
            "erDiagram",
            "sequenceDiagram",
            "stateDiagram",
            "classDiagram",
        ];
        if !valid_headers.iter().any(|h| first_line.starts_with(h)) {
            errors.push(format!("Header Mermaid tidak valid: '{}'", first_line));
        }

        let mut quote_count = 0usize;
        let mut paren_depth: i32 = 0;
        let mut bracket_depth: i32 = 0;
        let mut brace_depth: i32 = 0;

        for ch in trimmed.chars() {
            match ch {
                '"' => quote_count += 1,
                '(' => paren_depth += 1,
                ')' => paren_depth -= 1,
                '[' => bracket_depth += 1,
                ']' => bracket_depth -= 1,
                '{' => brace_depth += 1,
                '}' => brace_depth -= 1,
                _ => {}
            }
        }

        if quote_count % 2 != 0 {
            errors.push("Tanda kutip ganda (\") tidak seimbang.".to_string());
        }
        if paren_depth != 0 {
            warnings.push("Jumlah kurung () mungkin tidak seimbang.".to_string());
        }
        if bracket_depth != 0 {
            warnings.push("Jumlah kurung siku [] mungkin tidak seimbang.".to_string());
        }
        if brace_depth != 0 {
            warnings.push("Jumlah kurung kurawal {} mungkin tidak seimbang.".to_string());
        }

        let lower = trimmed.to_lowercase();
        if lower.contains("<script") || lower.contains("<div") {
            warnings.push("Hindari tag HTML mentah di dalam label Mermaid.".to_string());
        }
    }

    let line_count = trimmed.lines().filter(|l| !l.trim().is_empty()).count();
    let ok = errors.is_empty();

    let err_json = errors
        .iter()
        .map(|e| format!("\"{}\"", json_escape(e)))
        .collect::<Vec<_>>()
        .join(",");
    let warn_json = warnings
        .iter()
        .map(|w| format!("\"{}\"", json_escape(w)))
        .collect::<Vec<_>>()
        .join(",");

    format!(
        "{{\"engine\":\"rust\",\"ok\":{},\"lines\":{},\"errors\":[{}],\"warnings\":[{}]}}",
        ok, line_count, err_json, warn_json
    )
}

struct Finding {
    severity: &'static str,
    rule: &'static str,
    line: usize,
    message: &'static str,
}

fn scan_code(source: &str) -> String {
    let rules: [(&str, &str, &str, &str); 7] = [
        ("eval(", "critical", "NO_EVAL", "Penggunaan eval() berisiko Remote Code Execution / XSS."),
        ("innerHTML", "high", "XSS_INNERHTML", "Assign ke innerHTML rawan XSS jika input tidak di-escape."),
        ("dangerouslySetInnerHTML", "high", "XSS_DANGEROUS_HTML", "Pastikan konten HTML sudah disanitasi ketat."),
        ("document.write(", "medium", "NO_DOC_WRITE", "Hindari document.write() karena rawan XSS & blocking render."),
        ("ghp_", "critical", "SECRET_LEAK", "Terdeteksi kemungkinan GitHub Token hardcoded di source code."),
        ("AIza", "critical", "SECRET_LEAK", "Terdeteksi kemungkinan Google/Gemini API Key hardcoded."),
        ("TODO", "low", "INCOMPLETE_CODE", "Masih terdapat placeholder TODO di dalam kode."),
    ];

    let mut findings: Vec<Finding> = Vec::new();
    for (idx, line_text) in source.lines().enumerate() {
        for (needle, severity, rule, message) in rules {
            if line_text.contains(needle) {
                findings.push(Finding {
                    severity,
                    rule,
                    line: idx + 1,
                    message,
                });
            }
        }
    }

    let mut score: i32 = 100;
    for f in &findings {
        score -= match f.severity {
            "critical" => 25,
            "high" => 15,
            "medium" => 8,
            _ => 3,
        };
    }
    if score < 0 {
        score = 0;
    }

    let findings_json = findings
        .iter()
        .map(|f| {
            format!(
                "{{\"severity\":\"{}\",\"rule\":\"{}\",\"line\":{},\"message\":\"{}\"}}",
                f.severity,
                f.rule,
                f.line,
                json_escape(f.message)
            )
        })
        .collect::<Vec<_>>()
        .join(",");

    format!(
        "{{\"engine\":\"rust\",\"score\":{},\"findings\":[{}]}}",
        score, findings_json
    )
}

fn main() {
    let args: Vec<String> = env::args().collect();
    let cmd = args.get(1).map(|s| s.as_str()).unwrap_or("help");

    let mut input = String::new();
    if cmd == "validate-mermaid" || cmd == "scan-code" {
        let _ = io::stdin().read_to_string(&mut input);
    }

    match cmd {
        "validate-mermaid" => println!("{}", validate_mermaid(&input)),
        "scan-code" => println!("{}", scan_code(&input)),
        _ => {
            println!("ProjectInDong Rust Core v0.1.0");
            println!("Usage:");
            println!("  projectindong-core validate-mermaid < diagram.mmd");
            println!("  projectindong-core scan-code < app.js");
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_valid_mermaid() {
        let out = validate_mermaid("flowchart LR\n  A[\"Start\"] --> B[\"Done\"]");
        assert!(out.contains("\"ok\":true"));
    }

    #[test]
    fn test_scan_detects_eval() {
        let out = scan_code("const x = eval(userInput);");
        assert!(out.contains("NO_EVAL"));
    }
}

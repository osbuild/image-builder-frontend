import base64
import io
import json
import os
import re
import sys
import zipfile
from pathlib import Path
from urllib.error import HTTPError, URLError
from urllib.request import HTTPRedirectHandler, Request, build_opener

# EnMaaS lists this exact hosted model at no usage cost.
MODEL = "rits/zai-org/glm-5-3"
CONTEXT_TOKENS = 1_048_576
MAX_OUTPUT_TOKENS = 131_072
CLASSIFICATIONS = ("FLAKE", "EXTERNAL", "BUG", "INFRASTRUCTURE", "SUCCESS", "UNKNOWN")
# Local memory guard for reading artifacts.
MAX_ARTIFACT_BYTES = 10_000_000

key = os.environ.get("ENMAAS_API_KEY")


class NoRedirects(HTTPRedirectHandler):
    def redirect_request(self, *args, **kwargs):
        """Reject redirects so the API key stays on the original endpoint."""
        return None


def request_analysis(body):
    request = Request(
        "https://api.enmaas.devshift.net/v1/chat/completions",
        headers={"Content-Type": "application/json", "Authorization": "Bearer " + key},
        data=json.dumps(body, ensure_ascii=False).encode(),
    )
    try:
        with build_opener(NoRedirects()).open(request, timeout=120) as response:
            result = json.load(response)
    except HTTPError as error:
        error.close()
        raise SystemExit(f"STOP: EnMaaS HTTP {error.code}; no retry or fallback.") from None
    except (URLError, OSError, ValueError):
        raise SystemExit("STOP: EnMaaS response unavailable or invalid.") from None
    if not isinstance(result, dict) or "error" in result:
        raise SystemExit("STOP: EnMaaS returned an error.")
    return result


def browser_diagnostics(attachments):
    """Read the browser error log from an attachment, if available."""
    for attachment in attachments:
        if attachment.get("name") != "browser-diagnostics.log":
            continue
        if attachment.get("body"):
            try:
                return base64.b64decode(attachment["body"]).decode(errors="replace")
            except ValueError:
                return "[Unreadable browser diagnostics]"
        if attachment.get("path"):
            root = Path("playwright-report").resolve()
            path = Path("playwright-report") / attachment["path"]
            if not path.is_file() or path.is_symlink():
                continue
            if not path.resolve().is_relative_to(root):
                continue
            if path.stat().st_size <= MAX_ARTIFACT_BYTES:
                return path.read_text(errors="replace")
    return None


def summarize_attempt(attempt):
    """Keep one attempt's status, errors, output, and browser diagnostics."""
    errors = attempt.get("errors") or attempt.get("error") or []
    result = {
        "retry": attempt.get("retry"),
        "status": attempt.get("status"),
        "errors": errors,
    }
    for name in ("stdout", "stderr"):
        result[name] = ""
        for item in attempt.get(name, []):
            result[name] += item.get("text", "")
    diagnostics = browser_diagnostics(attempt.get("attachments", []))
    if diagnostics is not None:
        result["browser_diagnostics"] = diagnostics
    return result


def summarize_tests(report, tests):
    """Count all outcomes and keep details for unexpected, flaky, or unknown tests."""
    summary = {
        "counts": {"expected": 0, "unexpected": 0, "flaky": 0, "skipped": 0, "unknown": 0},
        "run_errors": report.get("errors", []),
        "tests": [],
    }
    for title, location, test in tests:
        outcome = test.get("outcome", test.get("status", "unknown"))
        if outcome not in summary["counts"]:
            outcome = "unknown"
        summary["counts"][outcome] += 1
        if outcome in ("expected", "skipped"):
            continue

        attempts = []
        for attempt in test.get("results", []):
            attempts.append(summarize_attempt(attempt))
        summary["tests"].append({
            "title": title,
            "project": test.get("projectName", ""),
            "location": location,
            "outcome": outcome,
            "expected_status": test.get("expectedStatus"),
            "attempts": attempts,
        })
    return summary


def read_artifact(filename):
    """Read a local text file, or return None if missing. Reject links and files over MAX_ARTIFACT_BYTES."""
    path = Path(filename)
    if not path.is_file():
        return None
    if path.resolve() != Path.cwd() / path:
        raise SystemExit(f"STOP: {filename} uses a symlink.")
    if path.stat().st_size > MAX_ARTIFACT_BYTES:
        raise SystemExit(f"STOP: {filename} exceeds the {MAX_ARTIFACT_BYTES:,}-byte read limit.")
    return path.read_text(errors="replace")


def load_json_results():
    """Read the preferred JSON report; return None if missing or unreadable."""
    text = read_artifact("test-results.json")
    if text is None:
        return None
    try:
        report = json.loads(text)
        if not isinstance(report["suites"], list):
            raise ValueError()
        tests = []
        suites = list(report["suites"])
        while suites:
            suite = suites.pop(0)
            # The authentication setup uses a describe group inside its file suite.
            for group in suite.get("suites", []):
                group = group.copy()
                group["title"] = suite["title"] + " > " + group["title"]
                suites.append(group)
            for spec in suite["specs"]:
                title = suite["title"] + " > " + spec["title"]
                location = {
                    "file": spec.get("file"),
                    "line": spec.get("line"),
                    "column": spec.get("column"),
                }
                for test in spec["tests"]:
                    tests.append((title, location, test))
        return summarize_tests(report, tests)
    except (ValueError, KeyError, TypeError, AttributeError) as error:
        print(f"Test JSON unreadable ({error}); falling back to the Playwright report or CI logs.")
        return None


def load_html_results():
    """Read the JSON embedded in the HTML report; return None if unavailable."""
    text = read_artifact("playwright-report/index.html")
    if text is None:
        return None
    # Playwright stores a base64 ZIP in this script tag. Only read its JSON files.
    match = re.search(
        r'<script\b[^>]*\bid="playwrightReportBase64"[^>]*>\s*data:application/zip;base64,([A-Za-z0-9+/=\s]+)</script>',
        text,
    )
    try:
        if not match:
            raise ValueError()
        report_zip = io.BytesIO(base64.b64decode(match[1]))
        report_data = {}
        total_bytes = 0
        with zipfile.ZipFile(report_zip) as archive:
            for entry in archive.infolist():
                if not entry.filename.endswith(".json"):
                    continue
                total_bytes += entry.file_size
                if total_bytes > MAX_ARTIFACT_BYTES:
                    raise SystemExit("STOP: Playwright report exceeds the read limit.")
                report_data[entry.filename] = json.loads(archive.read(entry))
        report = report_data["report.json"]
        tests = []
        for file in report["files"]:
            for test in report_data[file["fileId"] + ".json"]["tests"]:
                title = " > ".join(test.get("path", []) + [test["title"]])
                tests.append((title, test.get("location"), test))
        return summarize_tests(report, tests)
    except (ValueError, KeyError, TypeError, AttributeError, zipfile.BadZipFile, RuntimeError):
        print("Playwright report data unavailable; falling back to CI logs.")
        return None


def load_artifacts():
    """Try JSON, then HTML, and include the full CI logs when available."""
    artifacts = {}
    summary = load_json_results()
    if summary is not None:
        artifacts["test-results.json"] = summary
    else:
        summary = load_html_results()
        if summary is not None:
            artifacts["playwright-report"] = summary

    logs = read_artifact("ci-logs.txt")
    if logs:
        artifacts["ci-logs.txt"] = logs
        artifacts["currents_runs"] = re.findall(
            r"https://app\.currents\.dev/run/[A-Za-z0-9_-]+", logs
        )
    if not artifacts:
        raise SystemExit("STOP: No test results or logs available.")
    return artifacts


def analyze_results(artifacts, prompt, run_url):
    """Send the full evidence to the pinned hosted model."""
    messages = [
        {"role": "system", "content": prompt},
        {"role": "user", "content": json.dumps({"run_url": run_url, "artifacts": artifacts}, ensure_ascii=False)},
    ]
    # Estimate input tokens conservatively using UTF-8 bytes; do not trim evidence.
    if len(json.dumps(messages, ensure_ascii=False).encode()) > CONTEXT_TOKENS - MAX_OUTPUT_TOKENS:
        raise SystemExit("STOP: Test results and logs exceed the model input limit estimate; no analysis request sent.")

    return request_analysis({
        "model": MODEL,
        "messages": messages,
        "response_format": {"type": "json_object"},
        "max_tokens": MAX_OUTPUT_TOKENS,
        "stream": False,
    })


def save_report(result, run_url):
    """Check that the report is complete and valid, then save it for Slack."""
    try:
        choices = result["choices"]
        if len(choices) != 1:
            raise ValueError("Expected exactly one model response")
        choice = choices[0]
        if choice["finish_reason"] != "stop":
            raise ValueError("Model response did not finish normally")
        report = json.loads(choice["message"]["content"])
        classification = report["classification"]
        text = report["report"]
        if classification not in CLASSIFICATIONS:
            raise ValueError("Report classification is not one of the allowed values")
        if not isinstance(text, str):
            raise ValueError("Report must be text")
        if run_url not in text:
            raise ValueError("Report is missing the supplied GitHub run URL")
        report_bytes = (text + "\n").encode()
        if len(report_bytes) > 39_000:
            raise ValueError("Report including its trailing newline exceeds 39,000 bytes")
    except json.JSONDecodeError:
        raise SystemExit("STOP: Model response is not valid JSON; nothing will be posted.") from None
    except (KeyError, TypeError):
        raise SystemExit("STOP: Model response has missing fields or incorrect field types; nothing will be posted.") from None
    except ValueError as error:
        raise SystemExit(f"STOP: {error}; nothing will be posted.") from None

    output = Path("boot-test-reports")
    output.mkdir()  # Refuse to reuse stale reports.
    (output / "latest.md").write_bytes(report_bytes)
    (output / "classification.txt").write_text(classification + "\n")


def main():
    """Load evidence, request analysis, and save the report."""
    if not key:
        raise SystemExit("STOP: ENMAAS_API_KEY is missing.")
    artifacts = load_artifacts()
    run_url = os.environ["ANALYSIS_RUN_URL"]
    prompt = Path("boot-test-instructions.md").read_text()

    result = analyze_results(artifacts, prompt, run_url)
    save_report(result, run_url)
    print(f"PASS: Saved analysis from {MODEL}.")


if __name__ == "__main__":
    if sys.argv[1:] == ["--check-json"]:
        # Let the workflow decide whether to download the HTML fallback.
        sys.exit(0 if load_json_results() is not None else 1)
    else:
        main()

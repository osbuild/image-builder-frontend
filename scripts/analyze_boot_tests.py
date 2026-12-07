import base64
import io
import json
import os
import re
import sys
import zipfile
from decimal import Decimal, InvalidOperation
from pathlib import Path
from urllib.error import HTTPError, URLError
from urllib.request import HTTPRedirectHandler, Request, build_opener

MODEL = "nvidia/nemotron-3.5-super-vl:free"
CLASSIFICATIONS = ("FLAKE", "EXTERNAL", "BUG", "INFRASTRUCTURE", "SUCCESS", "UNKNOWN")
# Local memory guard for reading artifacts, not an OpenRouter limit.
MAX_ARTIFACT_BYTES = 10_000_000

key = os.environ.get("OPENROUTER_API_KEY")


class NoRedirects(HTTPRedirectHandler):
    def redirect_request(self, *args, **kwargs):
        """Reject redirects so the API key stays on the original endpoint."""
        return None


def request_openrouter(path, body=None):
    """Send a JSON request to OpenRouter; stop on errors without retrying."""
    headers = {"Content-Type": "application/json"}
    if not path.startswith("/models"):
        headers["Authorization"] = "Bearer " + key

    data = None
    if body is not None:
        data = json.dumps(body).encode()
    request = Request("https://openrouter.ai/api/v1" + path, headers=headers, data=data)
    try:
        with build_opener(NoRedirects()).open(request, timeout=120) as response:
            result = json.load(response)
    except HTTPError as error:
        reason = ""
        if error.code == 401:
            try:
                message = json.load(error)["error"]["message"]
                # Only print known authentication messages, never arbitrary response data.
                if message in (
                    "Invalid API key: this is not an OpenRouter API key",
                    "No API key in the Authorization header",
                    "Missing Authentication header",
                    "Malformed authentication credential",
                    "API key expired",
                    "Invalid API key",
                    "User not found.",
                    "No cookie auth credentials found",
                ):
                    reason = f" ({message})"
            except (ValueError, KeyError, TypeError):
                pass
        error.close()
        raise SystemExit(f"STOP: OpenRouter HTTP {error.code} on {path}{reason}; no retry or fallback.") from None
    except (URLError, OSError, ValueError):
        raise SystemExit("STOP: OpenRouter response unavailable or invalid.") from None
    if not isinstance(result, dict) or "error" in result:
        raise SystemExit("STOP: OpenRouter returned an error.")
    return result


def is_zero(value):
    try:
        return Decimal(str(value)) == 0
    except (InvalidOperation, ValueError):
        return False


def check_free_key():
    """Stop unless the key's limit and reported spending are all $0."""
    data = request_openrouter("/key").get("data")
    if not isinstance(data, dict):
        raise SystemExit("STOP: Could not read the key's spending settings.")
    for field in ("limit", "usage", "byok_usage"):
        if not is_zero(data.get(field)):
            raise SystemExit(f"STOP: Key {field} must be explicitly $0.")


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


def check_free_model():
    """Verify the provider's prices are zero and return its input/output limits."""
    if not MODEL.endswith(":free"):
        raise SystemExit("STOP: Only a :free model is allowed.")
    model = request_openrouter(f"/models/{MODEL}/endpoints").get("data", {})
    if not isinstance(model, dict) or model.get("id") != MODEL:
        raise SystemExit("STOP: Model metadata unavailable.")
    endpoint = {}
    for item in model.get("endpoints", []):
        if item.get("tag") == "nvidia":
            endpoint = item
            break
    prices = endpoint.get("pricing")
    if not isinstance(prices, dict) or "prompt" not in prices or "completion" not in prices:
        raise SystemExit("STOP: Provider unavailable or pricing incomplete.")
    for name, price in prices.items():
        if not is_zero(price):
            raise SystemExit(f"STOP: Model price for {name} is nonzero or unknown.")

    context_limit = endpoint.get("context_length")
    output_limit = endpoint.get("max_completion_tokens")
    for limit in (context_limit, output_limit):
        if type(limit) is not int or limit <= 0:
            raise SystemExit("STOP: Published context/output limits unavailable.")
    input_limit = endpoint.get("max_prompt_tokens") or context_limit - output_limit
    if type(input_limit) is not int or input_limit <= 0 or output_limit >= context_limit:
        raise SystemExit("STOP: Published input limit unavailable or invalid.")
    input_limit = min(input_limit, context_limit - output_limit)
    return input_limit, output_limit


def analyze_results(artifacts, prompt, run_url, input_limit, output_limit):
    """Send the evidence unchanged, within model limits, and verify the response cost is $0."""
    messages = [
        {"role": "system", "content": prompt},
        {"role": "user", "content": json.dumps({"run_url": run_url, "artifacts": artifacts}, ensure_ascii=False)},
    ]
    # Estimate input tokens conservatively using UTF-8 bytes; do not trim evidence.
    if len(json.dumps(messages, ensure_ascii=False).encode()) > input_limit:
        raise SystemExit("STOP: Test results and logs exceed the model input limit estimate; no analysis request sent.")
    print(f"Provider limits: {input_limit} input tokens, {output_limit} output tokens; using a conservative byte estimate for input.")

    request_body = {
        "model": MODEL,
        "messages": messages,
        "response_format": {"type": "json_object"},
        "max_tokens": output_limit,
        "reasoning": {"enabled": False},
        "stream": False,
        "plugins": [],
        "provider": {
            "only": ["nvidia"],
            "allow_fallbacks": False,
            "require_parameters": True,
            "max_price": {"prompt": 0, "completion": 0, "request": 0, "image": 0},
        },
    }
    result = request_openrouter("/chat/completions", request_body)
    usage = result.get("usage")
    if not isinstance(usage, dict) or not is_zero(usage.get("cost")):
        raise SystemExit("STOP: Response cost nonzero or missing; inspect OpenRouter Activity.")
    return result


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
        if len(text.encode()) > 39_000:
            raise ValueError("Report exceeds 39,000 bytes")
    except json.JSONDecodeError:
        raise SystemExit("STOP: Model response is not valid JSON; nothing will be posted.") from None
    except (KeyError, TypeError):
        raise SystemExit("STOP: Model response has missing fields or incorrect field types; nothing will be posted.") from None
    except ValueError as error:
        raise SystemExit(f"STOP: {error}; nothing will be posted.") from None

    output = Path("boot-test-reports")
    output.mkdir()  # Refuse to reuse stale reports.
    (output / "latest.md").write_text(text + "\n")
    (output / "classification.txt").write_text(classification + "\n")


def main():
    """Load evidence, verify free usage, request analysis, and save the report."""
    if not key:
        raise SystemExit("STOP: OPENROUTER_API_KEY is missing.")
    artifacts = load_artifacts()
    run_url = os.environ["ANALYSIS_RUN_URL"]
    prompt = Path("boot-test-instructions.md").read_text()

    check_free_key()
    input_limit, output_limit = check_free_model()
    result = analyze_results(artifacts, prompt, run_url, input_limit, output_limit)
    check_free_key()
    save_report(result, run_url)
    print("PASS: One analysis request; verified $0 cost and $0 key spending.")


if __name__ == "__main__":
    if sys.argv[1:] == ["--check-json"]:
        # Let the workflow decide whether to download the HTML fallback.
        sys.exit(0 if load_json_results() is not None else 1)
    else:
        main()

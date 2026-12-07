import json
from pathlib import Path
from jsonschema import Draft4Validator, FormatChecker
p = Path("sarif-validation")
schema = json.loads((p / "schema.json").read_text(encoding="utf-8"))
Draft4Validator.check_schema(schema)
validator = Draft4Validator(schema, format_checker=FormatChecker())
for name in ("results.sarif", "empty.sarif"):
    document = json.loads((p / name).read_text(encoding="utf-8"))
    validator.validate(document)
    print(f"PASS: {name}, {len(document['runs'][0]['results'])} results, OASIS SARIF 2.1.0")

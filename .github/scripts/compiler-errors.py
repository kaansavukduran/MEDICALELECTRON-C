"""Expose short compiler diagnostics in the job annotations."""
import re
import sys
from pathlib import Path

project, log = sys.argv[1:]
lines = Path(log).read_text(errors="replace").splitlines()
errors = [line.strip() for line in lines if re.search(r"error:|undefined reference|Error:|Exception:", line, re.I)]
for line in (errors or lines[-2:])[:8]:
    message = line.replace("%", "%25").replace("\r", "%0D").replace("\n", "%0A")
    print(f"::error::{project} {message}")

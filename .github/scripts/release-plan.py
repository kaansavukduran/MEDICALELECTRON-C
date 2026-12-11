"""List each version on the pushed first-parent path, oldest first."""
import json
import os
import re
import subprocess


def git(*args):
    return subprocess.check_output(["git", *args], text=True).strip()


def revisions(head, base):
    tip = git("rev-parse", "--verify", head + "^{commit}")
    if not base or not base.strip("0"):
        return [tip]
    if not re.fullmatch(r"[0-9a-f]{7,40}", base):
        raise ValueError("Başlangıç için mevcut bir commit SHA değeri gerekir")
    base = git("rev-parse", "--verify", base + "^{commit}")
    subprocess.run(["git", "merge-base", "--is-ancestor", base, tip], check=True)
    versions = []
    for line in git("log", "--reverse", "--first-parent", "--format=%H %s", base+".."+tip).splitlines():
        sha, subject = line.split(" ", 1)
        if re.match(r"^\d+\.\d+\.\d+(?=[: ·])", subject):
            versions.append(sha)
    if not versions or versions[-1] != tip:
        versions.append(tip)
    return versions


if __name__ == "__main__":
    result = revisions(os.environ["GITHUB_SHA"], os.environ.get("BASE", ""))
    with open(os.environ["GITHUB_OUTPUT"], "a") as output:
        print("revisions="+json.dumps(result), file=output)
    print(f"{len(result)} sürüm denetlenecek.")

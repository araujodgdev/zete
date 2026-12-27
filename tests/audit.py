"""Verify official blue booklets, answer keys and the cited TRI dataset."""
import csv
import json
import re
import subprocess
import sys
from pathlib import Path

cache = Path(sys.argv[1] if len(sys.argv)>1 else "/tmp/gabarita-audit")
cache.mkdir(exist_ok=True)
exams = json.loads(Path("data/exams.json").read_text())
keys = Path("data/keys.txt").read_text().splitlines()


def fetch(url, filename):
    dest = cache / filename
    if not dest.exists():
        tmp = dest.with_suffix(".part")
        subprocess.run(["curl", "-fsSL", "--retry", "3", url, "-o", tmp], check=True)
        tmp.rename(dest)
    return dest


def official_answers(path, year, day):
    raw = subprocess.check_output(["pdftotext", "-layout", path, "-"], text=True)
    answers = {}
    for line in raw.splitlines():
        matches = re.findall(r"\b(\d{1,3})\s+([ABCDE]|[Aa]nulad[ao]|\*+)(?:\s+([ABCDE]))?\b", line)
        if year == 2009:
            start = (day - 1) * 2
            matches = matches[start:start + 1]
        for number, first, spanish in matches:
            answers[int(number)] = [first if len(first) == 1 else None, spanish]
    return answers


checked = 0
for index, url in enumerate(keys):
    year = [2009, *range(2015, 2026)][index // 2]
    day = index % 2 + 1
    answers = official_answers(fetch(url, f"key{index}.pdf"), year, day)
    for exam in exams:
        if exam["year"] != year or exam["day"] != day:
            continue
        path = fetch(exam["booklet_url"], f"{year}{day}.pdf")
        subprocess.run(["pdfinfo", path], check=True, stdout=subprocess.DEVNULL)
        for item in exam["items"]:
            actual = answers[item["number"]][item.get("language") == "es"]
            assert actual == item.get("answer"), (exam["id"], item, actual)
            checked += 1
assert checked == sum(len(exam["items"]) for exam in exams)
print("Verified official answers including cancellations:", checked)

total = found = same_letter = 0
for exam in exams:
    year = exam["year"]
    url = f"https://raw.githubusercontent.com/HenriqueLindemann/analise-enem/master/src/tri_enem/data/itens/{year}/ITENS_PROVA_{year}.csv"
    with fetch(url, f"{year}.csv").open(encoding="latin1") as stream:
        rows = [r for r in csv.DictReader(stream, delimiter=";")
                if r["TX_COR"].upper() == "AZUL" and r["SG_AREA"] == exam["area"]]
    for item in exam["items"]:
        if "a" not in item:
            continue
        total += 1
        matches = [r for r in rows if all(abs(float(r["NU_PARAM_" + k.upper()] or 0) - item[k]) < 1e-5 for k in "abc")]
        if not matches:
            print("Missing triple", exam["id"], item["number"])
            continue
        found += 1
        same_letter += any(r["TX_GABARITO"] == item["answer"] for r in matches)
print("Scored:", total, "matched in blue set:", found, "also matching answer:", same_letter)

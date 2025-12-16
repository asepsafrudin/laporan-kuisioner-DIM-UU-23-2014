"""Create a public-ready site folder with anonymized JSON.

Behavior:
- Loads hasil_laporan.json from the project root
- Replaces/removes PII fields (emails, name-like fields, NIK/ID, phone numbers)
- Adds an "Email Hash" field (short sha256) and removes the original email
- Writes output to site/hasil_laporan.json and site/hasil_laporan_public.json
- Copies index.html, styles.css, app.js into site/ (so the site folder is standalone)
"""
from pathlib import Path
import json, hashlib, re, shutil

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / 'hasil_laporan.json'
OUT_DIR = ROOT / 'site'
OUT_DIR.mkdir(exist_ok=True)

if not SRC.exists():
    print('Source JSON not found at', SRC)
    raise SystemExit(1)

with open(SRC, 'r', encoding='utf-8') as f:
    data = json.load(f)

# heuristics for PII keys
email_keys = re.compile(r'email', re.I)
name_keys = re.compile(r'(^name$|nama|full name|nama lengkap|nama responden)', re.I)
nik_keys = re.compile(r'(nik|no\.?\s?ktp|no\.?\s?identitas)', re.I)
phone_keys = re.compile(r'(tel|hp|phone|no\.?\s?hp|nomor telepon|telephone)', re.I)

sensitive_patterns = [email_keys, name_keys, nik_keys, phone_keys]

for ts, records in data.items():
    for rec in records:
        # handle emails
        for k in list(rec.keys()):
            if email_keys.search(k):
                v = rec.get(k)
                if v and isinstance(v, str) and v.strip():
                    h = hashlib.sha256(v.strip().lower().encode('utf-8')).hexdigest()[:12]
                    rec['Email Hash'] = h
                # remove or blank the original email
                rec[k] = None
            # remove other sensitive fields
            if any(p.search(k) for p in [name_keys, nik_keys, phone_keys]):
                rec[k] = None

# Write anonymized JSON
anon_path = OUT_DIR / 'hasil_laporan.json'
with open(anon_path, 'w', encoding='utf-8') as f:
    json.dump(data, f, ensure_ascii=False, indent=2)
print('Wrote anonymized JSON to', anon_path)

# also dump a separate explicitly named public file
public_path = OUT_DIR / 'hasil_laporan_public.json'
with open(public_path, 'w', encoding='utf-8') as f:
    json.dump(data, f, ensure_ascii=False, indent=2)
print('Wrote public JSON to', public_path)

# copy front-end files into site/
for fn in ['index.html','styles.css','app.js','README.md']:
    src = ROOT / fn
    if src.exists():
        shutil.copy2(src, OUT_DIR / fn)
        print('Copied', fn, 'to site/')

# create a small README for published site
readme_site = OUT_DIR / 'README.md'
readme_site.write_text('# Public site for Hasil Laporan\n\nThis folder contains a public, anonymized copy of the report.\n', encoding='utf-8')
print('Created site README at', readme_site)
print('\nDone. Review site/ folder before publishing.')
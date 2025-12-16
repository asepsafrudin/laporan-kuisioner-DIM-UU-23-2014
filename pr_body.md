Ringkasan:
- Menambahkan folder `site/` yang berisi versi **anonymized** dari hasil laporan untuk publikasi (viewer statis).
- Menambahkan skrip `scripts/make_public_release.py` dan workflow `.github/workflows/pages.yml` untuk deploy otomatis ke GitHub Pages.

Anonymization:
- `Email Address` diset ke `null`; `Email Hash` ditambahkan (short SHA256).
- Field sensitif lain (nama, NIK, nomor telepon) dihapus atau diset ke `null`.
- Verifikasi ada di `site/hasil_laporan.json`.

Files:
- `site/` (index.html, styles.css, app.js, hasil_laporan.json, README)
- `scripts/make_public_release.py`
- `.github/workflows/pages.yml`
- `PUBLISH.md`

Checklist:
- [ ] `site/hasil_laporan.json` anonymized (`Email Address` = null)
- [ ] Tidak ada PII tersisa
- [ ] Assets use relative paths
- [ ] Local preview tested (`python -m http.server` in `site/`)
- [ ] Workflow present and ready

Notes:
- After merge, the Pages deploy workflow will run automatically. Please check Actions → Deploy site to GitHub Pages.

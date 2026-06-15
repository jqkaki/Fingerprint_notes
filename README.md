# JA4 fingerprint notes

A small local web app for looking up JA4 fingerprints.

It uses a local copy of FoxIO JA4 mapping data, plus any custom JA4 notes you add in your own browser.

## What it does

- Look up a JA4 fingerprint
- Show a known mapping if the app has one
- Decode the basic JA4 shape
- Let you add and delete your own local JA4 notes
- Search the bundled and custom JA4 database

The app runs locally. There is no login, backend, or cloud database.

## Run locally

```bash
npm install
npm run dev
```

Then open:

```text
http://127.0.0.1:5173
```

## Tests

```bash
npm run test
```

## Update the FoxIO JA4 data

The bundled data comes from the public FoxIO JA4 repository:

https://github.com/FoxIO-LLC/ja4

To refresh the local database:

```bash
python3 scripts/update_ja4_database.py
```

To rebuild from a local CSV instead:

```bash
python3 scripts/update_ja4_database.py --input data/foxio_ja4plus-mapping.csv
```

## Custom JA4 notes

Custom JA4 notes are saved in your browser LocalStorage under:

```text
ja4-custom-mappings
```

They are not written into the project files. If someone else downloads this repo, they will get the bundled FoxIO data, but not your browser's custom notes.

## Important notes

- Custom notes are local to the browser you used.
- If you clear browser storage, your custom notes may be removed.

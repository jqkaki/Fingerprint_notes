
## What it does

- Look up a JA4 fingerprint
- Show a known mapping if the app has one
- Decode the basic JA4 shape
- Let you add and delete your own local JA4 notes
- Export and import custom JA4 notes as JSON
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

You can export your custom JA4 notes as a JSON backup and import that JSON later. Import only reads the selected local file and validates the JA4 rows before saving them.

## Important notes

- Custom notes are local to the browser you used.
- If you clear browser storage, your custom notes may be removed.

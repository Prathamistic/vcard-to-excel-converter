
# vCard to Excel Converter

## Overview
This application is a simple, browser-based utility designed to convert contact information stored in vCard (.vcf) files into structured Microsoft Excel (.xlsx) spreadsheets. It handles single or multiple files and extracts key contact fields including names, organizations, email addresses, phone numbers, and physical addresses.

## Core Logic & Repository Usage
This project adapts the parsing logic from the open-source repository [vcf2csv](https://github.com/jrkoop/vcf2csv). While the original repository is written in Python for command-line usage, this application ports the essential parsing algorithms to TypeScript to enable a seamless, client-side web experience.

**Key logic adapted:**
- **Entry Detection:** Splitting files by `BEGIN:VCARD` and `END:VCARD`.
- **Field Identification:** Correctly mapping tags like `FN`, `TEL`, `EMAIL`, and `ORG`.
- **Data Normalization:** Handling "unfolded" lines where long vCard lines are split across multiple physical lines.
- **Decoding:** Basic handling of Quoted-Printable encoded strings often found in older vCard versions.

## Features
- **Batch Processing:** Upload multiple `.vcf` files at once.
- **Client-Side Security:** All processing happens in your browser; your contact data is never sent to a server.
- **Clean Output:** Generates a professional `.xlsx` file with auto-sized columns and clear headers.
- **Responsive UI:** Modern, user-friendly interface built with Tailwind CSS.

## How to Run / Test
1. **Upload:** Click the upload area or drag one or more `.vcf` files into the box.
2. **Convert:** Click the "Convert to Excel" button. The app will parse the files and display a success message with the contact count.
3. **Download:** Click "Download .xlsx File" to save the spreadsheet to your device.

## Academic Workflow Explanation
1. **Input Layer:** Receives raw binary file data through the browser's File API.
2. **Parsing Layer:** Iterates through vCard blocks, identifying tags using regular expressions and string splitting. It handles edge cases like missing names or multiple phone numbers per contact.
3. **Transformation Layer:** Maps the parsed dictionary/objects into a flat JSON structure suitable for tabular display.
4. **Export Layer:** Utilizes the `SheetJS` (XLSX) library to generate a binary spreadsheet file and triggers a browser download event.

---
*Created for academic evaluation and educational purposes.*

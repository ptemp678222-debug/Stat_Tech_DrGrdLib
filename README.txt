# PSGTECH Technical Section Dashboard

## Files
- `index.html` — page structure
- `style.css` — dashboard design
- `script.js` — reads Google Sheets CSV and creates comparisons

## Before publishing
1. Publish only the `Monthly_Data` worksheet as CSV from Google Sheets.
2. Open `script.js`.
3. Replace `PASTE_YOUR_PUBLISHED_CSV_LINK_HERE` with the published CSV link.
4. Save the file.
5. Upload all three files to the root of your GitHub repository.

## Expected Google Sheets headings
The first row must contain the headings from the supplied template:
`Academic Year`, `Month`, `Last Accession Number`, `No. of Books Received`,
`No. of Books Transferred`, `No. of Books Cost Recovered`,
`No. of Books Ready for Binding`, `No. of Books Sent to Binding`,
`No. of Books Pending from Binder`, `No. of Special Issues`,
`No. of Book Bank Books`, `No. of Non-Book Materials`, `No. of Books Added`,
`No. of E-Books Added`, `No. of Books Written Off`, `No. of Books Replaced`,
`No. of Books in Department Libraries`, `No. of Standards`, `No. of Back Volumes`.

Note: The JavaScript also recognises the original template's exact header `No of Non Book Materias` and other original spellings as shown in the starter workbook.

## Important privacy note
A published CSV is public to anyone who has the link. Do not publish personal, confidential, or restricted institutional information.

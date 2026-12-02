# outformilks.github.io

Personal website of Stephen Borja: a home page and a CV.

- `index.html`: home page
- `pages/cv.html`: CV, built in the browser from the TOML files in `content/cv/`
- `styles/`: one stylesheet per page
- `assets/images/`: background and the animated shield

## Editing the CV

Change the files in `content/cv/`, not `pages/cv.html`. Each section is one
`.toml` file, and `content/cv/cv.toml` sets the header and the section order.

## Running it locally

The CV loads its content with `fetch`, so open the site through a local
server rather than by double-clicking the file:

```
python -m http.server 8000
```

Then visit http://localhost:8000.

After changing a stylesheet, bump the `?v=` number on its `<link>` so
browsers fetch the new copy.

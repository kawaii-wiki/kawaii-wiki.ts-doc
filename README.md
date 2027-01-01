<!-- i18n: language-switcher -->
[English](README.md) | [日本語](README.ja.md)

# kawaii-wiki.ts documentation

Why: someone installing or running kawaii-wiki.ts needs articles that they can find and read, at no cost to keep online.
Before → after: the Wiki that served these pages is down → the same pages are a searchable static site on GitHub Pages.

Site: <https://kawaii-wiki.github.io/kawaii-wiki.ts-doc/> ([English](https://kawaii-wiki.github.io/kawaii-wiki.ts-doc/en/))

## Edit a page

1. Open the file under [`content/docs`](content/docs), or choose **Edit this page on GitHub** at the foot of the page.
2. Keep the frontmatter at the top and edit the text.
3. Commit to `main`. The site is rebuilt and published by [the workflow](.github/workflows/pages.yml).

Japanese and English are separate files: `name.md` with `name.en.md`, or in `reference/`, `name.ja.md` with `name.md`.

**Most reference pages are not edited here but in the application's [`docs/`](https://github.com/kawaii-wiki/kawaii-wiki.ts/tree/main/docs).** Each build takes them from its latest release, and the site is published again once a day. This repository holds only the pages and translations that the application does not have. To build from a local checkout of the application, run `KAWAII_WIKI_SOURCE=../kawaii-wiki.ts bun run build`. Link between pages with `[[docs/name|label]]` or a relative Markdown link.

## Try it locally

```bash
bun install --frozen-lockfile
bun run dev
```

A link that leads nowhere stops the build.

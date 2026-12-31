<!-- i18n: language-switcher -->
[English](README.md) | [日本語](README.ja.md)

# kawaii-wiki.ts ドキュメント

理由: kawaii-wiki.ts を入れる人や運用する人が、記事を探して読めることが必要で、公開を続ける費用はかけない。
前 → 後: ページを表示していた Wiki が停止中 → 同じページを、検索できる静的サイトとして GitHub Pages で読める。

公開先: <https://kawaii-wiki.github.io/kawaii-wiki.ts-doc/>（[English](https://kawaii-wiki.github.io/kawaii-wiki.ts-doc/en/)）

## 記事を編集する

1. [`content/docs`](content/docs) のファイルを開くか、ページ下部の **GitHub でこのページを編集** を選びます。
2. 先頭の frontmatter を残して本文を編集します。
3. `main` へ commit すると、[ワークフロー](.github/workflows/pages.yml)がサイトを作り直して公開します。

日本語と英語は別のファイルです。`name.md` と `name.en.md`、`reference/` では `name.ja.md` と `name.md` の組です。ページ間は `[[docs/name|表示名]]` か相対リンクでつなぎます。

## 手元で確かめる

```bash
bun install --frozen-lockfile
bun run dev
```

リンク先がないとビルドが止まります。

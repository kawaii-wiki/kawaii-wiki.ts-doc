/** The documentation as a static site, in Japanese and in English. */
import { join } from 'node:path'
import { defineConfig } from 'vitepress'
import { writePages } from './pages.mjs'

const sidebar = writePages(join(import.meta.dirname, '..', 'content'), join(import.meta.dirname, 'pages'))

// The function is sent to the reader's browser, so it names everything that it uses.
const editAddress = ({ frontmatter }) => `https://github.com/kawaii-wiki/kawaii-wiki.ts-doc/edit/main/content/${frontmatter.editPath}`

export default defineConfig({
  title: 'kawaii-wiki.ts',
  base: '/kawaii-wiki.ts-doc/',
  srcDir: '.vitepress/pages',
  // The guides show the address of a Wiki that the reader runs.
  ignoreDeadLinks: 'localhostLinks',
  markdown: { languageAlias: { env: 'ini' } },
  locales: {
    root: {
      label: '日本語',
      lang: 'ja',
      description: '利用者・管理者・開発者向けの公式ガイド',
      themeConfig: {
        sidebar: sidebar.japanese,
        outline: { label: 'このページの内容' },
        docFooter: { prev: '前のページ', next: '次のページ' },
        sidebarMenuLabel: 'メニュー',
        returnToTopLabel: '上に戻る',
        darkModeSwitchLabel: '表示の明るさ',
        langMenuLabel: '言語を切り替える',
        editLink: { pattern: editAddress, text: 'GitHub でこのページを編集' },
      },
    },
    en: {
      label: 'English',
      lang: 'en',
      description: 'Official guide for users, administrators, and developers',
      themeConfig: { sidebar: sidebar.english, editLink: { pattern: editAddress, text: 'Edit this page on GitHub' } },
    },
  },
  themeConfig: {
    socialLinks: [{ icon: 'github', link: 'https://github.com/kawaii-wiki/kawaii-wiki.ts' }],
    search: {
      provider: 'local',
      options: {
        locales: {
          root: {
            translations: {
              button: { buttonText: '検索', buttonAriaLabel: '検索' },
              modal: {
                noResultsText: '見つかりません', resetButtonTitle: '消す', backButtonTitle: '閉じる', displayDetails: '詳しく表示',
                footer: { selectText: '開く', navigateText: '移動', closeText: '閉じる' },
              },
            },
          },
        },
        miniSearch: {
          options: {
            // Japanese is not written with spaces between words.
            tokenize: (text) => Array.from(new Intl.Segmenter('ja', { granularity: 'word' }).segment(text))
              .filter((part) => part.isWordLike).map((part) => part.segment),
          },
        },
      },
    },
  },
})

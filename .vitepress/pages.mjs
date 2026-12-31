/**
 * Writes the pages of content/ to where the site has them: Japanese at the top, English under en/.
 * The files of content/ keep their places and the Wiki's `[[path|label]]` links.
 */
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join, posix } from 'node:path'

/** Notes of the people who build kawaii-wiki.ts. They can be read, and are not listed or searched. */
const INTERNAL = /^docs\/reference\/(audit-|design|handoff|inline-comments-rfc|issue-resolution|live-preview-editor|product-design-rfc|readme)/

/** Code is kept as it is written: the guides show the syntax of links there. */
const CODE = /(^```[\s\S]*?^```|`[^`\n]*`)/m

export const writePages = (content, out) => {
  const sources = new Map(readdirSync(content, { recursive: true })
    .filter((file) => file.endsWith('.md'))
    .map((file) => file.replaceAll('\\', '/').slice(0, -3))
    .map((page) => [page, readFileSync(join(content, `${page}.md`), 'utf8')]))

  /** A page beside an `.en` one is Japanese, and one beside a `.ja` one is English. */
  const isEnglish = (page) => page.endsWith('.en') || sources.has(`${page}.ja`)

  /** Where a page is on the site. The home page of a language is where its title leads. */
  const urlOf = (page) => {
    const name = page.replace(/\.(en|ja)$/, '')
    const at = name === 'docs/home' ? 'index' : name
    return isEnglish(page) ? `en/${at}` : at
  }

  /** English originals carry a Japanese title, so their own heading names them on the English side. */
  const titleOf = (page) => {
    const source = sources.get(page)
    const heading = /^# (.+?)[ \t]*$/m.exec(source)?.[1]
    const title = /^title:[ \t]*(.+?)[ \t]*$/m.exec(source)?.[1].replace(/^["']|["']$/g, '')
    return (isEnglish(page) && /[\u3040-\u30ff\u4e00-\u9fff]/.test(title ?? '') ? heading : title) ?? heading ?? page
  }

  const linked = (page, text) => text
    .replace(/\[\[([^[\]|]+)(?:\|([^[\]]+))?\]\]/g, (all, target, label) => {
      const to = target.trim()
      return sources.has(to) ? `[${label?.trim() || titleOf(to)}](/${urlOf(to)}.md)` : all
    })
    .replace(/\]\(([^():#\s/][^():#\s]*)\.md(#[^()\s]*)?\)/g, (all, path, anchor = '') => {
      const to = posix.join(posix.dirname(page), path)
      return sources.has(to) ? `](/${urlOf(to)}.md${anchor})` : all
    })

  rmSync(out, { recursive: true, force: true })
  for (const [page, source] of sources) {
    const [, front = '', body = source] = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(source) ?? []
    const fields = [
      ...front.split('\n').filter((line) => line && !line.startsWith('title:')),
      `title: ${JSON.stringify(titleOf(page))}`,
      `editPath: ${JSON.stringify(`${page}.md`)}`,
      ...(INTERNAL.test(page) ? ['search: false'] : []),
    ]
    // The language menu at the top does what the line of links below each title did on the Wiki.
    const text = body.replace(/<!-- i18n: language-switcher -->\n[^\n]*\n/, '')
      .split(CODE).map((part, index) => (index % 2 ? part : linked(page, part))).join('')
    const file = join(out, `${urlOf(page)}.md`)
    mkdirSync(dirname(file), { recursive: true })
    writeFileSync(file, `---\n${fields.join('\n')}\n---\n${text}`)
  }

  /** The pages that a page links to, in its order. */
  const linkedBy = (page) => [...(sources.get(page) ?? '').matchAll(/\[\[([^[\]|]+)/g)]
    .map((match) => match[1].trim()).filter((target) => sources.has(target))

  const sidebar = (english) => {
    const home = english ? 'docs/home.en' : 'docs/home'
    const reference = english ? 'docs/reference.en' : 'docs/reference'
    const guides = [home, ...linkedBy(home).filter((page) => page !== reference)]
    const rest = [...sources.keys()]
      .filter((page) => page.startsWith('docs/reference/') && isEnglish(page) === english && !INTERNAL.test(page) && !guides.includes(page))
      .sort()
    const item = (page) => ({ text: titleOf(page), link: `/${urlOf(page)}`.replace(/index$/, '') })
    return [
      { text: english ? 'Guides' : 'ガイド', items: guides.map(item) },
      { text: english ? 'Reference' : '資料', collapsed: true, items: [reference, ...rest].map(item) },
    ]
  }

  return { japanese: sidebar(false), english: sidebar(true) }
}

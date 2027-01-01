/**
 * The documents of the application, taken from its latest release, so that the reference pages say
 * what the version that people run does. KAWAII_WIKI_SOURCE names a checkout to build from instead.
 */
import { execFileSync } from 'node:child_process'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

export const REPOSITORY = 'https://github.com/kawaii-wiki/kawaii-wiki.ts'

/** Documents that have another name on this site than their file does. */
const NAMES = { 'kawaii-wiki-design-rfc': 'product-design-rfc', 'live-preview-editor-spike': 'live-preview-editor' }
const ROOT = ['README.md', 'README.ja.md', 'CHANGELOG.md', 'CONTRIBUTING.md', 'CODE_OF_CONDUCT.md', 'SECURITY.md']

const git = (args) => execFileSync('git', args, { encoding: 'utf8' })

const checkout = (root) => {
  if (process.env.KAWAII_WIKI_SOURCE) return { dir: process.env.KAWAII_WIKI_SOURCE, ref: 'main' }
  const ref = /refs\/tags\/(v\d+\.\d+\.\d+)$/m.exec(git(['ls-remote', '--tags', '--refs', '--sort=-v:refname', REPOSITORY, 'v*']))?.[1]
  if (!ref) throw new Error(`no release found at ${REPOSITORY}`)
  const dir = join(root, '.source', ref)
  if (!existsSync(dir)) git(['-c', 'advice.detachedHead=false', 'clone', '--quiet', '--depth', '1', '--branch', ref, REPOSITORY, dir])
  return { dir, ref }
}

const pageOf = (file) => {
  const [, stem, japanese = ''] = /([^/]+?)(\.ja)?\.md$/.exec(file)
  const name = stem.toLowerCase().replaceAll('_', '-')
  return `docs/reference/${NAMES[name] ?? name}${japanese}`
}

/** The release, and each document with the page that it becomes: `{ page: { file, text } }`. */
export const releaseDocuments = (root) => {
  const { dir, ref } = checkout(root)
  const files = [...readdirSync(join(dir, 'docs')).filter((file) => file.endsWith('.md')).map((file) => `docs/${file}`),
    ...ROOT.filter((file) => existsSync(join(dir, file)))]
  const pages = new Map(files.map((file) => [pageOf(file), { file, text: readFileSync(join(dir, file), 'utf8') }]))
  // The change log is written in English alone; the Japanese side says so and shows it.
  const changes = pages.get('docs/reference/changelog')
  if (changes) pages.set('docs/reference/changelog.ja', { ...changes, text: changes.text.replace(/^# .*$/m, '# 変更履歴\n\n変更履歴は英語で書いています。') })
  return { ref, pages }
}

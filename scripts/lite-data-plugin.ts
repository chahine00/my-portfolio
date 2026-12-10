// A small Vite plugin that keeps the long texts out of the code every page loads first.
//
// The blog posts' full text and the projects' long write-ups are only read on their own pages,
// but the home page, the navbar and the page history need the lists (titles, dates, summaries,
// card photos). Without this, all of that text came with the first download of the site.
//
// So src/data/updates.lite.ts and src/data/projects.lite.ts (each just "export * from" the real
// file) are served a copy of the real file with the long parts taken out:
//   - each post's "content" becomes '' and its reading time is kept in "minutes" (readingTime
//     uses it, so the cards still show the right number)
//   - each project's LONG fields (below) become undefined
// The real files stay exactly as they are and are still where the posts and projects are written.
// The pages that show the texts (a post, the blog and its search, a project) import the real
// files, so they get everything.
//
// Works the same while developing (npm run dev) and when building.

import { readFileSync } from 'node:fs'
import ts from 'typescript'
import type { Plugin } from 'vite'
import { readingTime } from '../src/data/updates.ts'

// The project fields only the project's own page shows (src/features/projects/ProjectPage.tsx).
const PROJECT_LONG = new Set(['overview', 'built', 'features', 'metrics', 'challenges', 'learnings', 'note', 'imageDescriptions'])

const LITE = '?lite'

// The objects of the exported array "name" (export const name: X[] = [ {...}, {...} ]).
function arrayObjects(source: ts.SourceFile, name: string) {
  for (const statement of source.statements) {
    if (!ts.isVariableStatement(statement)) continue
    for (const declaration of statement.declarationList.declarations) {
      if (!ts.isIdentifier(declaration.name) || declaration.name.text !== name) continue
      const list = declaration.initializer
      if (!list || !ts.isArrayLiteralExpression(list)) throw new Error(`lite-data: ${name} is not an array`)
      return list.elements.map((element) => {
        if (!ts.isObjectLiteralExpression(element)) throw new Error(`lite-data: an item of ${name} is not an object`)
        return element
      })
    }
  }
  throw new Error(`lite-data: no "${name}" array found`)
}

const propertyName = (property: ts.ObjectLiteralElementLike) =>
  ts.isPropertyAssignment(property) && (ts.isIdentifier(property.name) || ts.isStringLiteral(property.name)) ? property.name.text : undefined

// The file's text with the replacements made (back to front, so the positions stay right).
function replaceAll(code: string, edits: { start: number; end: number; text: string }[]) {
  return edits
    .sort((a, b) => b.start - a.start)
    .reduce((text, edit) => text.slice(0, edit.start) + edit.text + text.slice(edit.end), code)
}

function liteUpdates(code: string, file: string) {
  const source = ts.createSourceFile(file, code, ts.ScriptTarget.Latest, true)
  const edits: { start: number; end: number; text: string }[] = []
  for (const post of arrayObjects(source, 'updates')) {
    const content = post.properties.find((property) => propertyName(property) === 'content')
    if (!content || !ts.isPropertyAssignment(content)) throw new Error('lite-data: a post has no content')
    const value = content.initializer
    if (!ts.isNoSubstitutionTemplateLiteral(value) && !ts.isStringLiteral(value))
      throw new Error('lite-data: a post\'s content is not plain text')
    edits.push({ start: value.getStart(source), end: value.getEnd(), text: `'', minutes: ${readingTime(value.text)}` })
  }
  return replaceAll(code, edits)
}

function liteProjects(code: string, file: string) {
  const source = ts.createSourceFile(file, code, ts.ScriptTarget.Latest, true)
  const edits: { start: number; end: number; text: string }[] = []
  for (const project of arrayObjects(source, 'projects')) {
    for (const property of project.properties) {
      const name = propertyName(property)
      if (name && PROJECT_LONG.has(name) && ts.isPropertyAssignment(property)) {
        edits.push({ start: property.initializer.getStart(source), end: property.initializer.getEnd(), text: 'undefined' })
      }
    }
  }
  return replaceAll(code, edits)
}

const LITE_OF: Record<string, { real: string; make: (code: string, file: string) => string }> = {
  'updates.lite.ts': { real: './updates.ts', make: liteUpdates },
  'projects.lite.ts': { real: './projects.ts', make: liteProjects },
}

export default function liteDataPlugin(): Plugin {
  return {
    name: 'axihex-lite-data',
    enforce: 'pre',
    async resolveId(source, importer) {
      if (!importer) return null
      const lite = Object.entries(LITE_OF).find(([file]) => importer.split('?')[0].endsWith(`/src/data/${file}`))
      if (!lite || source !== lite[1].real) return null
      const resolved = await this.resolve(source, importer, { skipSelf: true })
      return resolved ? `${resolved.id}${LITE}` : null
    },
    load(id) {
      if (!id.endsWith(LITE)) return null
      const file = id.slice(0, -LITE.length)
      const lite = Object.values(LITE_OF).find(({ real }) => file.endsWith(`/src/data/${real.slice(2)}`))
      if (!lite) return null
      this.addWatchFile(file)
      return lite.make(readFileSync(file, 'utf8'), file)
    },
  }
}

// A small Vite plugin: when the site is built, a ready-made brotli copy of each text file
// (file.js → file.js.br), at brotli's strongest level.
//
// The server (nginx, brotli_static) sends that copy to the browsers that accept brotli (all
// current ones): the files arrive smaller than with gzip, and the server spends no time
// compressing. Browsers that don't accept it get the file as before (gzip).
// Only files worth it: text, at least 1 KB, and only kept when the copy is smaller.

import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { brotliCompressSync, constants } from 'node:zlib'
import type { Plugin } from 'vite'

const TEXT = /\.(?:html|js|css|svg|xml|json|txt|webmanifest)$/

function files(folder: string): string[] {
  return readdirSync(folder).flatMap((name) => {
    const path = join(folder, name)
    return statSync(path).isDirectory() ? files(path) : [path]
  })
}

export default function brotliPlugin(): Plugin {
  let outDir = 'dist'
  return {
    name: 'axihex-brotli',
    apply: 'build',
    enforce: 'post',
    configResolved(config) {
      outDir = join(config.root, config.build.outDir)
    },
    // Once everything is written (the pages from seo-plugin.ts too).
    closeBundle: {
      order: 'post',
      handler() {
        for (const file of files(outDir)) {
          if (!TEXT.test(file)) continue
          const data = readFileSync(file)
          if (data.length < 1024) continue
          const small = brotliCompressSync(data, {
            params: {
              [constants.BROTLI_PARAM_QUALITY]: constants.BROTLI_MAX_QUALITY,
              [constants.BROTLI_PARAM_SIZE_HINT]: data.length,
            },
          })
          if (small.length < data.length) writeFileSync(`${file}.br`, small)
        }
      },
    },
  }
}

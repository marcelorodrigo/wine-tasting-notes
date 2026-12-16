import { readdirSync, readFileSync } from "node:fs"
import { join } from "node:path"
import process from "node:process"
import { gzipSync } from "node:zlib"

const distDir = process.argv[2] ?? "dist"
const budgets = {
  js: 250 * 1024,
  css: 40 * 1024,
}

function collectFiles(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name)
    return entry.isDirectory() ? collectFiles(path) : [path]
  })
}

const totals = { js: 0, css: 0 }

for (const file of collectFiles(distDir)) {
  const match = file.match(/\.(js|css)$/)
  if (!match) continue
  const format = match[1]
  totals[format] += gzipSync(readFileSync(file)).length
}

const formatKb = (bytes) => `${(bytes / 1024).toFixed(1)} KB`
let failed = false

for (const [format, budget] of Object.entries(budgets)) {
  const total = totals[format]
  const label = format.toUpperCase()
  const status = total > budget ? "FAIL" : "PASS"
  process.stdout.write(
    `${status} ${label} gzip: ${formatKb(total)} / ${formatKb(budget)} budget\n`,
  )
  if (total > budget) failed = true
}

process.exitCode = failed ? 1 : 0

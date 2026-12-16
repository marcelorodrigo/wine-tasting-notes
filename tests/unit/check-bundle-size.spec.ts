import { spawnSync } from "node:child_process"
import { randomBytes } from "node:crypto"
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { afterEach, describe, expect, it } from "vitest"

const script = join(process.cwd(), "scripts/check-bundle-size.mjs")
const fixtures: string[] = []

function createFixture(files: Record<string, Buffer | string>) {
  const dir = mkdtempSync(join(tmpdir(), "bundle-size-"))
  fixtures.push(dir)
  mkdirSync(join(dir, "assets"))
  for (const [name, content] of Object.entries(files)) {
    writeFileSync(join(dir, "assets", name), content)
  }
  return dir
}

function run(dir: string) {
  return spawnSync(process.execPath, [script, dir], { encoding: "utf8" })
}

afterEach(() => {
  for (const dir of fixtures.splice(0)) {
    rmSync(dir, { recursive: true, force: true })
  }
})

describe("check-bundle-size script", () => {
  it("passes when built assets are within budget", () => {
    const dir = createFixture({
      "app.js": "console.log('ok')",
      "app.css": "body {}",
    })

    const result = run(dir)

    expect(result.status).toBe(0)
    expect(result.stdout).toContain("PASS JS gzip")
    expect(result.stdout).toContain("PASS CSS gzip")
  })

  it("fails when JavaScript gzip exceeds 250 KB", () => {
    const dir = createFixture({
      "app.js": randomBytes(300 * 1024),
      "app.css": "body {}",
    })

    const result = run(dir)

    expect(result.status).toBe(1)
    expect(result.stdout).toContain("FAIL JS gzip")
  })

  it("fails when CSS gzip exceeds 40 KB", () => {
    const dir = createFixture({
      "app.js": "console.log('ok')",
      "app.css": randomBytes(50 * 1024),
    })

    const result = run(dir)

    expect(result.status).toBe(1)
    expect(result.stdout).toContain("FAIL CSS gzip")
  })
})

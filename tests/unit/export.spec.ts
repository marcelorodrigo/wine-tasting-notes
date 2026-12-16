// @vitest-environment node
import { describe, expect, it } from "vitest"
import { formatTastingNoteMarkdown, tastingNoteFilename } from "@/domain/export"
import type { TastingNoteDocument, TastingSession } from "@/domain/types"

function session(
  style: TastingSession["classification"]["style"],
  colour: TastingSession["classification"]["colour"],
): TastingSession {
  return {
    classification: { style, colour },
    answers: {},
    sameAsNoseUsed: false,
  }
}

describe("formatTastingNoteMarkdown", () => {
  it("renders classification-only output with one trailing newline", () => {
    const document: TastingNoteDocument = {
      title: "Still · Red",
      sections: [],
    }
    expect(formatTastingNoteMarkdown(document)).toBe("# Still · Red\n")
  })

  it("renders title, uppercase headings, prose blocks, blank-line layout, and one trailing newline", () => {
    const document: TastingNoteDocument = {
      title: "Still · Red",
      sections: [
        { id: "appearance", heading: "APPEARANCE", body: "Body one." },
        { id: "nose", heading: "NOSE", body: "Body two." },
      ],
    }
    expect(formatTastingNoteMarkdown(document)).toBe(
      [
        "# Still · Red",
        "",
        "## APPEARANCE",
        "Body one.",
        "",
        "## NOSE",
        "Body two.",
        "",
      ].join("\n"),
    )
  })

  it("skips empty sections and includes no footer or identity metadata", () => {
    const document: TastingNoteDocument = {
      title: "Sweet · Rosé",
      sections: [
        { id: "appearance", heading: "APPEARANCE", body: "   " },
        { id: "palate", heading: "PALATE", body: "Body." },
      ],
    }
    const output = formatTastingNoteMarkdown(document)
    expect(output).toBe("# Sweet · Rosé\n\n## PALATE\nBody.\n")
    expect(output.endsWith("\n")).toBe(true)
    expect(output.endsWith("\n\n")).toBe(false)
    expect(output).not.toMatch(/disclaimer|producer|vintage|date:/i)
  })
})

describe("tastingNoteFilename", () => {
  it("uses stable classification IDs", () => {
    expect(tastingNoteFilename(session("still", "red"))).toBe(
      "tasting-note-still-red.md",
    )
    expect(tastingNoteFilename(session("sparkling", "white"))).toBe(
      "tasting-note-sparkling-white.md",
    )
    expect(tastingNoteFilename(session("sweet", "rose"))).toBe(
      "tasting-note-sweet-rose.md",
    )
    expect(tastingNoteFilename(session("fortified", "red"))).toBe(
      "tasting-note-fortified-red.md",
    )
  })

  it("rejects an incomplete classification", () => {
    expect(() => tastingNoteFilename(session("still", null))).toThrow(
      /classification/i,
    )
  })
})

import type { TastingNoteDocument, TastingSession } from "@/domain/types"

export function formatTastingNoteMarkdown(note: TastingNoteDocument): string {
  const blocks = [`# ${note.title}`]
  for (const section of note.sections) {
    const body = section.body.trim()
    if (body === "") continue
    blocks.push(`## ${section.heading}\n${body}`)
  }
  return `${blocks.join("\n\n")}\n`
}

export function tastingNoteFilename(session: TastingSession): string {
  const { style, colour } = session.classification
  if (style === null || colour === null) {
    throw new Error("Tasting session classification is incomplete")
  }
  return `tasting-note-${style}-${colour}.md`
}

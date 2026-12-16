export async function copyText(text: string): Promise<void> {
  const clipboard =
    typeof navigator !== "undefined" ? navigator.clipboard : undefined
  if (clipboard && typeof clipboard.writeText === "function") {
    try {
      await clipboard.writeText(text)
      return
    } catch {
      // Fall through to the legacy copy path.
    }
  }
  legacyCopy(text)
}

function legacyCopy(text: string): void {
  const previouslyFocused =
    document.activeElement instanceof HTMLElement
      ? document.activeElement
      : null
  const textarea = document.createElement("textarea")
  textarea.value = text
  textarea.setAttribute("readonly", "")
  textarea.style.position = "fixed"
  textarea.style.top = "0"
  textarea.style.left = "0"
  textarea.style.opacity = "0"
  document.body.appendChild(textarea)
  textarea.focus()
  textarea.select()
  textarea.setSelectionRange(0, text.length)

  let copied = false
  try {
    copied = document.execCommand("copy") // NOSONAR: legacy fallback required without Clipboard API
  } catch {
    // Keep copied as false when execCommand throws.
  } finally {
    textarea.remove()
    if (previouslyFocused?.isConnected) previouslyFocused.focus()
  }
  if (!copied) throw new Error("Clipboard copy failed")
}

export function downloadTextFile(
  text: string,
  filename: string,
): Promise<void> {
  return Promise.resolve().then(() => {
    const blob = new Blob([text], { type: "text/markdown;charset=utf-8" })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement("a")
    anchor.href = url
    anchor.download = filename
    anchor.style.display = "none"
    document.body.appendChild(anchor)
    try {
      anchor.click()
    } finally {
      anchor.remove()
      // Revoking in the same task can cancel the download in some browsers.
      setTimeout(() => URL.revokeObjectURL(url), 0)
    }
  })
}

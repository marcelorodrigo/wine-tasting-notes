export function isShareSupported(): boolean {
  return (
    typeof navigator !== "undefined" && typeof navigator.share === "function"
  )
}

export async function shareText(text: string): Promise<void> {
  await navigator.share({ text })
}

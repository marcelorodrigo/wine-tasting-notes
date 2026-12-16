import { toast } from "@ui-sdk/vue/toast"
import { useI18n } from "vue-i18n"
import { copyText } from "@/platform/clipboard"
import { downloadTextFile } from "@/platform/download"
import { isShareSupported, shareText } from "@/platform/share"

function isAbortError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "name" in error &&
    (error as { name?: unknown }).name === "AbortError"
  )
}

export function useNoteActions(markdown: string, filename: string) {
  const { t } = useI18n()
  const canShare = isShareSupported()

  async function copy(): Promise<void> {
    try {
      await copyText(markdown)
      toast.success(t("common.feedback.copySuccess"))
    } catch {
      toast.error(t("common.feedback.copyFailure"))
    }
  }

  async function download(): Promise<void> {
    try {
      await downloadTextFile(markdown, filename)
      toast.success(t("common.feedback.downloadStarted"))
    } catch {
      toast.error(t("common.feedback.downloadFailure"))
    }
  }

  async function share(): Promise<void> {
    try {
      await shareText(markdown)
      toast.success(t("common.feedback.shareSuccess"))
    } catch (error) {
      if (isAbortError(error)) return
      try {
        await copyText(markdown)
        toast(t("common.feedback.shareFallback"))
      } catch {
        toast.error(t("common.feedback.shareFallbackFailure"))
      }
    }
  }

  return { canShare, copy, download, share }
}

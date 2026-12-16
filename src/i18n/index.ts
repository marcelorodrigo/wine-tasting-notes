import { createI18n } from "vue-i18n"
import type { MessageTranslator } from "@/domain/types"
import en from "./messages/en"

export type { MessageTranslator }

export const i18n = createI18n({
  legacy: false,
  locale: "en",
  fallbackLocale: "en",
  messages: { en },
})

export const translate: MessageTranslator = (key, params) =>
  i18n.global.t(key, params ?? {})

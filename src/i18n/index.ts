import { createI18n } from "vue-i18n"
import en from "./messages/en"

export const i18n = createI18n({
  legacy: false,
  locale: "en",
  fallbackLocale: "en",
  messages: { en },
})

export type MessageTranslator = (
  key: string,
  params?: Record<string, string | number | string[]>,
) => string

export const translate: MessageTranslator = (key, params) =>
  i18n.global.t(key, params ?? {})

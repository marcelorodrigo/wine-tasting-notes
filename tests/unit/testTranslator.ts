import type { MessageTranslator } from "@/domain/types"
import en from "@/i18n/messages/en"

type MessageTree = { [key: string]: string | MessageTree }

function lookup(key: string): string | undefined {
  let node: string | MessageTree | undefined = en as MessageTree
  for (const part of key.split(".")) {
    if (typeof node !== "object" || node === null) return undefined
    node = node[part]
  }
  return typeof node === "string" ? node : undefined
}

export const translate: MessageTranslator = (key, params = {}) => {
  const template = lookup(key)
  if (template === undefined) return key
  return template.replace(/\{(\w+)\}/g, (placeholder, name: string) => {
    const value = params[name]
    if (value === undefined) return placeholder
    return Array.isArray(value) ? value.join(", ") : String(value)
  })
}

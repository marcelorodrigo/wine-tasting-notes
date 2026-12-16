import { structuredProfile } from "@/domain/profile/structured"
import type { NoteProfile } from "@/domain/types"

export const defaultProfile: NoteProfile = structuredProfile

export { structuredProfile }
export {
  formatDescriptorList,
  groupDescriptorsByCategory,
  joinNoteList,
} from "@/domain/profile/descriptors"
export type {
  MessageTranslator,
  NoteProfile,
  NoteProfileInput,
} from "@/domain/profile/types"

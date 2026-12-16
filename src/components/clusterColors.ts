import type { CategoryId, ClusterId } from "@/domain/types"

export function clusterColor(id: ClusterId): string {
  const token = id.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`)
  return `var(--color-cluster-${token})`
}

export function categoryColor(id: CategoryId): string {
  if (id === "primary") return "var(--color-cluster-floral)"
  if (id === "secondary") return "var(--color-cluster-yeast)"
  return "var(--color-cluster-tert-white)"
}

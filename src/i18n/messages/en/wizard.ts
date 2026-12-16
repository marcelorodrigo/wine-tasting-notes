export default {
  classification: {
    style: {
      label: "Wine style",
      hint: "Choose the wine style. This and the next question are required; after that, skip any question you like.",
    },
    colour: {
      label: "Wine colour",
      hint: "Choose the wine's colour. The questions that follow adapt to it.",
    },
  },
  meta: {
    required: "Required",
    optional: "Optional",
    eyebrow: "{section} · {field}",
  },
  dock: {
    tapToContinue: "Tap an option to continue",
  },
  progress: {
    label: "Tasting progress",
    sectionCaption: "{section} · {position} of {total}",
    overallCaption: "{position} of {total}",
    stepAnnouncement: "{section}, question {position} of {sectionTotal}",
    valueLabel:
      "{section}, question {position} of {sectionTotal}; {overall} of {total} complete",
  },
  prune: {
    notice: "Cleared answers not available for {colour}: {items}.",
    parts: {
      appearanceColour: "Appearance colour",
      palateTannin: "Palate tannin",
      aromaPick: "1 aroma pick | {count} aroma picks",
      flavourPick: "1 flavour pick | {count} flavour picks",
    },
  },
  dialog: {
    startOver: {
      title: "Start over?",
      body: "This clears all your answers and returns to the first question.",
    },
  },
  picker: {
    selectedSummary: "Selected — {count} · Review picks ›",
    reviewPicks: "Review picks",
    selectionEyebrow: "{count} selected",
    clusterSuggestion: "Suggested for {style}",
    hubCount: "{count} picked",
    remove: "Remove {descriptor}",
    removeWithCluster: "Remove {descriptor} ({cluster})",
    clearAll: "Clear all",
    reviewEmpty: "No picks yet. Pick a group on the wheel to add descriptors.",
  },
  sameAsNose: {
    label: "Same as nose",
    copied: "Copied 1 nose pick. | Copied {count} nose picks.",
  },
  results: {
    heading: "Tasting note",
    classificationOnly:
      "Only the classification is set. Edit answers to add more detail.",
  },
}

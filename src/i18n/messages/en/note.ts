export default {
  title: "{style} · {colour}",
  sections: {
    appearance: "APPEARANCE",
    nose: "NOSE",
    palate: "PALATE",
    conclusions: "CONCLUSIONS",
  },
  list: {
    two: "{a} and {b}",
    separator: ", ",
  },
  descriptors: {
    groupWithCategory: "{descriptors} ({category})",
    groupSeparator: "; ",
  },
  appearance: {
    clarityIntensityColour:
      "The wine is {clarity} with a {intensity} {colour} colour.",
    clarityIntensity: "The wine is {clarity} with {intensity} intensity.",
    clarityColour: "The wine is {clarity} with a {colour} colour.",
    intensityColour: "The wine shows a {intensity} {colour} colour.",
    clarityOnly: "The wine is {clarity}.",
    intensityOnly: "The wine has {intensity} intensity.",
    colourOnly: "The wine has a {colour} colour.",
  },
  nose: {
    conditionIntensityDescriptors:
      "The nose is {condition} with {intensity} intensity, showing {descriptors}.",
    conditionIntensity: "The nose is {condition} with {intensity} intensity.",
    conditionDescriptors: "The nose is {condition}, showing {descriptors}.",
    conditionOnly: "The nose is {condition}.",
    intensityDescriptors:
      "The nose has {intensity} intensity, showing {descriptors}.",
    intensityOnly: "The nose has {intensity} intensity.",
    descriptorsOnly: "The nose shows {descriptors}.",
  },
  palate: {
    clauses: {
      acidity: "{acidity} acidity",
      tannin: "{tannin} tannin",
      alcohol: "{alcohol} alcohol",
      body: "{body} body",
    },
    sweetnessWithStructural: "The palate is {sweetness}, with {structural}.",
    structuralOnly: "The palate has {structural}.",
    sweetnessOnly: "The palate is {sweetness}.",
    flavourIntensityDescriptors:
      "Flavour intensity is {flavourIntensity}, with flavours of {descriptors}.",
    flavourIntensityOnly: "Flavour intensity is {flavourIntensity}.",
    flavourDescriptorsOnly: "The palate shows flavours of {descriptors}.",
    finish: "The finish is {finish}.",
  },
  conclusions: {
    quality: "The wine is of {quality} quality.",
    faulty: "The wine is faulty.",
  },
}

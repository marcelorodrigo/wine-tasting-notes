export default {
  styles: {
    still: "Still",
    sparkling: "Sparkling",
    sweet: "Sweet",
    fortified: "Fortified",
  },
  colours: {
    white: "White",
    rose: "Rosé",
    red: "Red",
  },
  sections: {
    classification: "Classification",
    appearance: "Appearance",
    nose: "Nose",
    palate: "Palate",
    conclusions: "Conclusions",
  },
  fields: {
    appearance: {
      clarity: {
        label: "Clarity",
        options: {
          clear: { label: "clear" },
          hazy: { label: "hazy", hint: "faulty?" },
        },
      },
      intensity: {
        label: "Intensity",
        options: {
          pale: { label: "pale" },
          medium: { label: "medium" },
          deep: { label: "deep" },
        },
      },
      colour: {
        label: "Colour",
        options: {
          "lemon-green": { label: "lemon-green" },
          lemon: { label: "lemon" },
          gold: { label: "gold" },
          amber: { label: "amber" },
          brown: { label: "brown" },
          pink: { label: "pink" },
          "pink-orange": { label: "pink-orange" },
          orange: { label: "orange" },
          purple: { label: "purple" },
          ruby: { label: "ruby" },
          garnet: { label: "garnet" },
          tawny: { label: "tawny" },
        },
      },
    },
    nose: {
      condition: {
        label: "Condition",
        options: {
          clean: { label: "clean" },
          unclean: { label: "unclean", hint: "faulty?" },
        },
      },
      intensity: {
        label: "Intensity",
        options: {
          light: { label: "light" },
          medium: { label: "medium" },
          pronounced: { label: "pronounced" },
        },
      },
      aromaCharacteristics: {
        label: "Aroma characteristics",
      },
    },
    palate: {
      sweetness: {
        label: "Sweetness",
        options: {
          dry: { label: "dry" },
          "off-dry": { label: "off-dry" },
          medium: { label: "medium" },
          sweet: { label: "sweet" },
        },
      },
      acidity: {
        label: "Acidity",
        options: {
          low: { label: "low" },
          medium: { label: "medium" },
          high: { label: "high" },
        },
      },
      tannin: {
        label: "Tannin",
        options: {
          low: { label: "low" },
          medium: { label: "medium" },
          high: { label: "high" },
        },
      },
      alcohol: {
        label: "Alcohol",
        options: {
          low: { label: "low" },
          medium: { label: "medium" },
          high: { label: "high" },
        },
      },
      body: {
        label: "Body",
        options: {
          light: { label: "light" },
          medium: { label: "medium" },
          full: { label: "full" },
        },
      },
      flavourIntensity: {
        label: "Flavour intensity",
        options: {
          light: { label: "light" },
          medium: { label: "medium" },
          pronounced: { label: "pronounced" },
        },
      },
      flavourCharacteristics: {
        label: "Flavour characteristics",
      },
      finish: {
        label: "Finish",
        options: {
          short: { label: "short" },
          medium: { label: "medium" },
          long: { label: "long" },
        },
      },
    },
    conclusions: {
      qualityLevel: {
        label: "Quality level",
        options: {
          faulty: { label: "faulty" },
          poor: { label: "poor" },
          acceptable: { label: "acceptable" },
          good: { label: "good" },
          "very-good": { label: "very good" },
          outstanding: { label: "outstanding" },
        },
      },
    },
  },
  lexicon: {
    categories: {
      primary: { label: "Primary" },
      secondary: { label: "Secondary" },
      tertiary: { label: "Tertiary" },
    },
    clusters: {
      floral: { label: "Floral" },
      greenFruit: { label: "Green fruit" },
      citrusFruit: { label: "Citrus fruit" },
      stoneFruit: { label: "Stone fruit" },
      tropicalFruit: { label: "Tropical fruit" },
      redFruit: { label: "Red fruit" },
      blackFruit: { label: "Black fruit" },
      herbaceous: { label: "Herbaceous" },
      herbal: { label: "Herbal" },
      spice: { label: "Spice" },
      ripeness: { label: "Fruit ripeness" },
      other: { label: "Other" },
      yeast: { label: "Yeast (lees, autolysis, flor)" },
      malolactic: { label: "Malolactic conversion" },
      oak: { label: "Oak" },
      tertRed: { label: "Red wine" },
      tertWhite: { label: "White wine" },
      tertOxidised: { label: "Deliberately oxidised wines" },
    },
    descriptors: {
      floral: {
        blossom: { label: "blossom" },
        rose: { label: "rose" },
        violet: { label: "violet" },
      },
      greenFruit: {
        apple: { label: "apple" },
        pear: { label: "pear" },
        gooseberry: { label: "gooseberry" },
        grape: { label: "grape" },
      },
      citrusFruit: {
        grapefruit: { label: "grapefruit" },
        lemon: { label: "lemon" },
        lime: { label: "lime" },
        orange: { label: "orange" },
      },
      stoneFruit: {
        peach: { label: "peach" },
        apricot: { label: "apricot" },
        nectarine: { label: "nectarine" },
      },
      tropicalFruit: {
        banana: { label: "banana" },
        lychee: { label: "lychee" },
        mango: { label: "mango" },
        melon: { label: "melon" },
        "passion-fruit": { label: "passion fruit" },
        pineapple: { label: "pineapple" },
      },
      redFruit: {
        redcurrant: { label: "redcurrant" },
        cranberry: { label: "cranberry" },
        raspberry: { label: "raspberry" },
        strawberry: { label: "strawberry" },
        "red-cherry": { label: "red cherry" },
        "red-plum": { label: "red plum" },
      },
      blackFruit: {
        blackcurrant: { label: "blackcurrant" },
        blackberry: { label: "blackberry" },
        blueberry: { label: "blueberry" },
        "black-cherry": { label: "black cherry" },
        "black-plum": { label: "black plum" },
      },
      herbaceous: {
        "green-bell-pepper-capsicum": {
          label: "green bell pepper (capsicum)",
        },
        grass: { label: "grass" },
        "tomato-leaf": { label: "tomato leaf" },
        asparagus: { label: "asparagus" },
      },
      herbal: {
        eucalyptus: { label: "eucalyptus" },
        mint: { label: "mint" },
        fennel: { label: "fennel" },
        dill: { label: "dill" },
        "dried-herbs": { label: "dried herbs" },
      },
      spice: {
        "black-white-pepper": { label: "black/white pepper" },
        liquorice: { label: "liquorice" },
      },
      ripeness: {
        "unripe-fruit": { label: "unripe fruit" },
        "ripe-fruit": { label: "ripe fruit" },
        "dried-fruit": { label: "dried fruit" },
        "cooked-fruit": { label: "cooked fruit" },
      },
      other: {
        "wet-stones": { label: "wet stones" },
        candy: { label: "candy" },
      },
      yeast: {
        biscuit: { label: "biscuit" },
        pastry: { label: "pastry" },
        bread: { label: "bread" },
        "toasted-bread": { label: "toasted bread" },
        "bread-dough": { label: "bread dough" },
        cheese: { label: "cheese" },
        yogurt: { label: "yogurt" },
      },
      malolactic: {
        butter: { label: "butter" },
        cheese: { label: "cheese" },
        cream: { label: "cream" },
      },
      oak: {
        vanilla: { label: "vanilla" },
        cloves: { label: "cloves" },
        coconut: { label: "coconut" },
        cedar: { label: "cedar" },
        "charred-wood": { label: "charred wood" },
        smoke: { label: "smoke" },
        chocolate: { label: "chocolate" },
        coffee: { label: "coffee" },
      },
      tertRed: {
        "dried-fruit": { label: "dried fruit" },
        leather: { label: "leather" },
        earth: { label: "earth" },
        mushroom: { label: "mushroom" },
        meat: { label: "meat" },
        tobacco: { label: "tobacco" },
        "wet-leaves": { label: "wet leaves" },
        "forest-floor": { label: "forest floor" },
        caramel: { label: "caramel" },
      },
      tertWhite: {
        "dried-fruit": { label: "dried fruit" },
        "orange-marmalade": { label: "orange marmalade" },
        "petrol-gasoline": { label: "petrol (gasoline)" },
        cinnamon: { label: "cinnamon" },
        ginger: { label: "ginger" },
        nutmeg: { label: "nutmeg" },
        almond: { label: "almond" },
        hazelnut: { label: "hazelnut" },
        honey: { label: "honey" },
        caramel: { label: "caramel" },
      },
      tertOxidised: {
        almond: { label: "almond" },
        hazelnut: { label: "hazelnut" },
        walnut: { label: "walnut" },
        chocolate: { label: "chocolate" },
        coffee: { label: "coffee" },
        caramel: { label: "caramel" },
      },
    },
  },
}

/* Edit prices here. The page reads this file only.
   50 g and 1 kg match the printed card.
   100 g, 250 g and 500 g use that same rate (the 50 g price times 2, 5 and 10).
   Change any number and the table, cards, ticker and WhatsApp message follow. */

const SHOP = {
  name: "Guhan Spices",
  phone: "918248905924",
  phoneDisplay: "82489 05924",
  freeDelivery: 499,
  service: "Delivery across Tamil Nadu in 2–3 days",
  area: "Tamil Nadu"
};

const SIZES = [
  { id: "g50", label: "50 g", grams: "50 gram" },
  { id: "g100", label: "100 g", grams: "100 gram" },
  { id: "g250", label: "250 g", grams: "250 gram" },
  { id: "g500", label: "500 g", grams: "500 gram" },
  { id: "kg", label: "1 kg", grams: "1 kg" }
];

const SPICES = [
  {
    id: "cardamom",
    name: "Cardamom",
    tamil: "ஏலக்காய்",
    spoken: "Elaichi",
    note: "Green, floral, a little loud",
    color: "#8ea85a",
    aroma: { floral: 3, heat: 0, sweet: 1, woody: 0 },
    prices: { g50: 275, g100: 550, g250: 1375, g500: 2750, kg: 5500 },
    quips: [
      "Cardamom walked in like it owns the kitchen.",
      "That is the smell of payasam from three rooms away.",
      "Green pods. Big opinions."
    ],
    story: "The one people notice first. A few pods in tea, rice, or sweets and the room changes.",
    uses: "Tea, biryani, payasam",
    store: "Keep the pods whole in a closed tin. Crush them only when the pot is ready.",
    shelf: "About 12 months if the tin stays away from the stove and the sun."
  },
  {
    id: "pepper",
    name: "Black Pepper",
    tamil: "மிளகு",
    spoken: "Milagu",
    note: "Sharp, woody, honest heat",
    color: "#2a211b",
    aroma: { floral: 0, heat: 3, sweet: 0, woody: 1 },
    prices: { g50: 100, g100: 200, g250: 500, g500: 1000, kg: 2000 },
    quips: [
      "Pepper does not whisper.",
      "Rasam just sat up straighter.",
      "A small berry with a long memory."
    ],
    story: "The everyday spice that still earns its place. Crush it late so the heat stays bright.",
    uses: "Rasam, eggs, pepper chicken",
    store: "Leave the berries whole. A pepper mill, or a quick crush, beats buying powder.",
    shelf: "About 12 months in an airtight jar, out of steam."
  },
  {
    id: "cloves",
    name: "Cloves",
    tamil: "கிராம்பு",
    spoken: "Krambu",
    note: "Sweet heat, like a tiny nail",
    color: "#6b3a22",
    aroma: { floral: 0, heat: 2, sweet: 2, woody: 1 },
    prices: { g50: 125, g100: 250, g250: 625, g500: 1250, kg: 2500 },
    quips: [
      "One clove is a decision. Four is a festival.",
      "Cloves just hummed a film song.",
      "Sweet, sharp, and slightly dramatic."
    ],
    story: "A little goes a long way. Biryani, garam masala, and the odd sweet all borrow its voice.",
    uses: "Biryani, garam masala, stews",
    store: "A small tin is enough. They stain plastic, so glass or steel is kinder.",
    shelf: "About 12 months before the sweet heat starts to fade."
  },
  {
    id: "cinnamon",
    name: "Cinnamon",
    tamil: "பட்டை",
    spoken: "Pattai",
    note: "Warm bark, soft sweetness",
    color: "#c47a45",
    aroma: { floral: 0, heat: 0, sweet: 2, woody: 3 },
    prices: { g50: 55, g100: 110, g250: 275, g500: 550, kg: 1100 },
    quips: [
      "Cinnamon sat down and stayed for tea.",
      "The mortar smells like a bakery that also cooks meat.",
      "Warm wood. No rush."
    ],
    story: "The gentle one. It sweetens rice and stews without turning them into dessert.",
    uses: "Rice, stews, morning tea",
    store: "Keep the quills long. Break a piece when you need it, and close the tin.",
    shelf: "About 12 months in a dry tin. Damp bark loses the smell first."
  }
];

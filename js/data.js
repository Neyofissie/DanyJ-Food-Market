/*
 * DanyJ Food Market — catalogue data
 * ------------------------------------------------------------
 * This is the ONLY file you need to edit to change products, prices,
 * categories, recipes or store details.
 *
 * Product format:  ["Name", price, { options }]
 *   img:   photo file name in assets/img/products/ (without .webp)
 *   was:   original price, shows a "Sale" badge and strike-through
 *   from:  true → shows "From £x" (product has size options)
 *   badge: "New" | "Favourite"
 *   e:     emoji shown when there is no photo yet
 *
 * Product ids are generated from the name (e.g. "Palm Oil" → "palm-oil").
 */
(function () {
  const slug = (s) => s.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

  const store = {
    name: "DanyJ",
    fullName: "DanyJ Food Market",
    company: "88 African Foods & Grocery Ltd",
    tagline: "A taste of home in every basket",
    strap: "African & Caribbean groceries",
    location: "Newcastle-under-Lyme, Staffordshire",
    currency: "GBP",
    freeDeliveryOver: 60,
    dispatchCutoff: "11am",
    deliveryFee: 4.99, // charged under the free-delivery threshold (placeholder: set the real fee in Admin → Settings)
    saverFee: 2.99, // cheaper fee for the all-day "Saver" slot, which lets drivers group deliveries into one trip
    lowStockAt: 5,
    email: "", // add your contact email to show it in the footer
    phone: "", // add your phone number to show it in the footer
  };

  const categories = [
    { id: "grains", name: "Grains & Legumes", e: "🍚", tint: "#f6ead6", desc: "Rice, gari, beans, flours and swallow staples — the foundation of every African kitchen." },
    { id: "swallow", name: "Swallow", img: "gari-box", e: "🥣", tint: "#f4eedd", desc: "Poundo yam, fufu, elubo, garri and semolina for every soup night." },
    { id: "meat", name: "Fish, Meat & Poultry", img: "goat-box", e: "🐟", tint: "#f7e1dc", desc: "Goat, chicken, fresh and dried fish, snails and more, handled hygienically, cut the way you like it." },
    { id: "veg", name: "Fresh Veg & Fruits", img: "tomato-crate", e: "🍅", tint: "#e6f0dc", desc: "Fresh leaves, yam, plantain and peppers — fresh in every week." },
    { id: "oils", name: "Oils & Seasoning", img: "palm-oil-drum", e: "🫙", tint: "#fbe6d6", desc: "Palm oil, pepper mixes and the seasonings every pot needs." },
    { id: "drinks", name: "Drinks & Beverages", e: "🥤", tint: "#e3eef2", desc: "Malts, juices, teas, milks and the drinks you grew up with." },
    { id: "snacks", name: "Nigerian Snacks", img: "chin-chin", e: "🍪", tint: "#f8ead8", desc: "Chin chin, kuli kuli, plantain chips, biscuits and sweets." },
    { id: "wholesale", name: "Wholesale Box Deals", img: "turkey-wings-box", e: "📦", tint: "#e4ecdc", desc: "Bulk buys and box deals for shops, restaurants and caterers." },
  ];

  const catalogue = {
    grains: [
      ["Tilda Golden Sella Basmati Rice", 4.99, { img: "tilda-golden-sella-basmati-rice", e: "🍚" }],
      ["Aani Golden Sella Basmati Rice", 4.99, { img: "aani-golden-sella-basmati-rice", e: "🍚", badge: "New" }],
      ["Golden Sella Basmati Rice", 7.49, { img: "golden-sella-basmati-rice", e: "🍚" }],
      ["Easy Cook Rice", 3.49, { img: "easy-cook-rice", e: "🍚" }],
      ["Tolly Boy Rice", 4.99, { img: "tolly-boy-rice", e: "🍚" }],
      ["Long Grain Rice", 5.49, { img: "long-grain-rice", e: "🍚" }],
      ["Honey Beans (Oloyin)", 9.99, { img: "honey-beans-oloyin", e: "🫘", badge: "New" }],
      ["Africa's Finest Black Eye Beans", 6.99, { img: "africa-s-finest-black-eye-beans", e: "🫘" }],
      ["Red Kidney Beans", 6.49, { img: "red-kidney-beans", e: "🫘" }],
      ["Peeled Beans", 6.49, { img: "peeled-beans", e: "🫘" }],
      ["Bean Flour (Moin Moin)", 8.99, { img: "bean-flour-moin-moin", e: "🌾" }],
      ["Cornmeal / Corn Flour", 6.99, { img: "cornmeal-corn-flour", e: "🌽" }],
      ["Golden Morn 300g", 2.99, { e: "🥣", badge: "New" }],
      ["Ground Egusi (Melon)", 12.99, { img: "ground-egusi-melon", e: "🌰", from: true, badge: "Favourite" }],
      ["Groundnut / Raw Peanuts", 8.99, { img: "roasted-groundnut", e: "🥜" }],
    ],
    swallow: [
      ["Ijebu Gari", 5.49, { img: "gari-box", from: true, badge: "Favourite" }],
      ["Yellow Garri", 5.49, { img: "yellow-garri", e: "🌾" }],
      ["Ayoola Poundo Yam Flour", 4.49, { img: "ayoola-poundo-yam-flour", e: "🍠" }],
      ["Olu Olu Poundo Yam", 9.99, { img: "olu-olu-poundo-yam", e: "🍠" }],
      ["Elubo (Yam Flour)", 7.99, { img: "elubo-yam-flour", e: "🍠" }],
      ["Africa's Finest Fufu Flakes", 8.99, { img: "africa-s-finest-fufu-flakes", e: "🥣" }],
      ["Cooked Fufu (Akpu)", 1.5, { img: "cooked-fufu-akpu", e: "🥣" }],
      ["Plantain Flour", 9.99, { img: "plantain-flour", e: "🍌" }],
      ["Cassava Flour (Lafun)", 6.49, { img: "cassava-flour-lafun", e: "🌾" }],
      ["Honeywell Semolina", 4.99, { img: "honeywell-semolina", e: "🌾" }],
      ["Golden Penny Semovita", 4.99, { img: "golden-penny-semovita", e: "🌾" }],
    ],
    meat: [
      ["Goat Meat With Bone", 13.99, { img: "goat-box", from: true, badge: "Favourite" }],
      ["Mackerel Fish", 9.99, { img: "mackerel-box", from: true, badge: "Favourite" }],
      ["Hake Fish (Whole)", 8.49, { img: "hake-box" }],
      ["Yellow Croaker Fish", 8.99, { img: "croaker-box" }],
      ["Tilapia (Whole Cleaned)", 6.99, { img: "tilapia-box" }],
      ["Frozen Catfish Steaks", 5.99, { img: "catfish-box" }],
      ["Frozen Panla (Whiting Fish)", 6.99, { img: "panla-box" }],
      ["Oxtail", 13.99, { img: "oxtail-box" }],
      ["Assorted Mix Meat", 5.99, { img: "assorted-meat-box" }],
      ["Honeycomb Tripe (Saki)", 5.99, { img: "tripe-box" }],
      ["Shin Beef", 11.99, { img: "beef-box" }],
      ["Mixed Pack Frozen Snail", 20, { img: "mixed-pack-frozen-snail", e: "🐌", badge: "New" }],
      ["Soft Smoked Panla", 15.99, { img: "soft-smoked-panla", e: "🐟", was: 19.99 }],
      ["Smoked / Dried Catfish Fillet 500g", 18.99, { img: "smoked-dried-catfish-fillet-500g", e: "🐟" }],
      ["Frozen Red Snapper", 11.99, { img: "frozen-red-snapper", e: "🐠" }],
      ["Frozen Red Bream Steaks", 8.99, { img: "frozen-red-bream-steaks", e: "🐠" }],
      ["Saltfish (Boneless Cod) 200g", 4.99, { img: "saltfish-boneless-cod-200g", e: "🐟" }],
      ["Dried Panla (Stockfish) 500g", 5.99, { img: "dried-panla-stockfish-500g", e: "🐟" }],
      ["Stockfish Cutlet", 15.99, { img: "stockfish-cutlet", e: "🐟" }],
      ["Dry Eja Abo (Sole Fish) 7pcs", 20, { img: "dry-eja-abo-sole-fish-7pcs", e: "🐟" }],
      ["Dried King Prawn", 15.99, { img: "dried-king-prawn", e: "🦐" }],
      ["Prawns 450g", 8.99, { img: "prawns-450g", e: "🦐" }],
      ["Wet Periwinkle (250g)", 15, { img: "wet-periwinkle-250g", e: "🐚" }],
      ["Soaked Ijebu Ponmo", 7.99, { img: "soaked-ijebu-ponmo", e: "🥩" }],
      ["Shaki (Tripe)", 5.99, { img: "shaki-tripe", e: "🥩" }],
      ["Cow Meat with Bone", 9.99, { img: "cow-meat-with-bone", e: "🥩" }],
      ["Boneless Cow Foot", 8.99, { img: "boneless-cow-foot", e: "🥩" }],
      ["Cow Leg (Bone-in)", 4.99, { img: "cow-leg-bone-in", e: "🥩" }],
      ["Ram Meat", 13.99, { img: "ram-meat", e: "🥩" }],
      ["Turkey Mid Wings", 5.99, { img: "turkey-mid-wings", e: "🍗" }],
      ["Jolly Hard Chicken (Orobo)", 7.49, { img: "jolly-hard-chicken-orobo", e: "🍗" }],
      ["Corned Beef 340g", 5.49, { img: "corned-beef-340g", e: "🥫" }],
      ["Geisha Mackerel in Tomato Sauce 425g", 3.99, { img: "geisha-mackerel-in-tomato-sauce-425g", e: "🥫" }],
    ],
    veg: [
      ["Scotch Bonnet (Ata Rodo)", 4.99, { img: "scotch-bonnet-box", was: 7.99 }],
      ["Fresh Bell Pepper (Tatashe)", 3.49, { img: "bell-pepper-box" }],
      ["Fresh Shombo (Long Red Pepper)", 3.99, { img: "shombo-box" }],
      ["Fresh Okra (Okro)", 3.99, { img: "okra-box" }],
      ["Red Onions", 1.99, { img: "red-onion-sack" }],
      ["Fresh Tomatoes", 2.5, { img: "fresh-tomatoes", e: "🍅" }],
      ["Garden Egg 500g", 1.99, { img: "garden-egg-500g", e: "🍏" }],
      ["Yam Tuber (approx 3.5kg)", 3.5, { img: "yam-tuber-approx-3-5kg", e: "🍠" }],
      ["Unripe Plantain x1", 1, { img: "unripe-plantain-x1", e: "🍌" }],
      ["Cocoyam per kg", 4.99, { img: "cocoyam-per-kg", e: "🥔" }],
      ["Tiger Nuts 300g", 4.99, { img: "tiger-nuts-300g", e: "🌰" }],
      ["Kola Nut / Bitter Kola Pack", 1, { img: "kola-nut-bitter-kola-pack", e: "🌰" }],
      ["Fresh Ugu Bunch", 1.99, { img: "fresh-ugu-bunch", e: "🥬" }],
      ["Fresh Ewedu Bunch", 1.99, { img: "fresh-ewedu-bunch", e: "🥬" }],
      ["Fresh Uziza Leaf Bunch", 1.99, { img: "fresh-uziza-leaf-bunch", e: "🍃" }],
      ["Scent Leaf (Efirin) Pack", 1.99, { img: "scent-leaf-efirin-pack", e: "🌿" }],
      ["Bitterleaf (Fresh/Dried) Pack", 2.99, { img: "bitterleaf-fresh-dried-pack", e: "🍃" }],
      ["Ewe Moimoi (Leaf) Bunch", 1.99, { img: "ewe-moimoi-leaf-bunch", e: "🍃" }],
      ["Shoko — 5 Bunches (½ box)", 10.99, { img: "shoko-5-bunches-box", e: "🥬" }],
      ["Mixed Leaf Pack (10 bunches)", 23.99, { img: "mixed-leaf-pack-10-bunches", e: "🥬" }],
    ],
    oils: [
      ["Palm Oil", 5.5, { img: "palm-oil", e: "🫙", from: true, badge: "Favourite" }],
      ["Okomu Banga (Palm Fruit Concentrate) 2L", 9.99, { img: "okomu-banga-palm-fruit-concentrate-2l", e: "🫙" }],
      ["Ayamase Oil", 8, { img: "ayamase-oil", e: "🫙" }],
      ["Maggi Star Seasoning Cubes 400g", 2.99, { img: "maggi-star-seasoning-cubes-400g", e: "🧂", badge: "Favourite" }],
      ["Maggi Chicken Seasoning Powder 400g", 2.99, { img: "maggi-chicken-seasoning-powder-400g", e: "🧂" }],
      ["Maggi Liquid Seasoning 200ml", 1.99, { img: "maggi-liquid-seasoning-200ml", e: "🧂" }],
      ["Naija Knorr Chicken Cubes", 3, { img: "naija-knorr-chicken-cubes", e: "🧂" }],
      ["Onga Stew Seasoning", 2.49, { img: "onga-stew-seasoning", e: "🧂" }],
      ["Onga Chicken Seasoning", 2.49, { img: "onga-chicken-seasoning", e: "🧂" }],
      ["Ofada Pepper Mix", 7, { img: "ofada-pepper-mix", e: "🌶️" }],
      ["Agoyin Pepper Mix", 4.99, { img: "agoyin-pepper-mix", e: "🌶️" }],
      ["Cameroon Pepper 400g", 9.99, { img: "cameroon-pepper-400g", e: "🌶️", was: 10.99 }],
      ["Dried Chilli Pepper 100g", 2.49, { img: "dried-chilli-pepper-100g", e: "🌶️" }],
      ["Ground Crayfish 100g", 5.99, { img: "ground-crayfish-100g", e: "🦐" }],
      ["Iru / Locust Beans (Dawadawa)", 2.19, { img: "iru-locust-beans-dawadawa", e: "🫘" }],
      ["Grounded Iru Seasoning", 2.99, { img: "grounded-iru-seasoning", e: "🫘" }],
      ["Ogiri 70g", 2.99, { img: "ogiri-70g", e: "🫙" }],
      ["Lion Curry Powder 25g", 0.9, { img: "lion-curry-powder-25g", e: "🧂" }],
      ["Rajah Curry Powder 100g", 1.99, { img: "rajah-curry-powder-100g", e: "🧂" }],
      ["Tropical Sun Whole Black Pepper 90g", 2.49, { img: "tropical-sun-whole-black-pepper-90g", e: "🧂" }],
      ["Tropical Sun Brown Mustard Seeds", 0.99, { img: "tropical-sun-brown-mustard-seeds", e: "🧂" }],
      ["Tropical Sun Vegetable Seasoning", 1.29, { img: "tropical-sun-vegetable-seasoning", e: "🧂" }],
      ["Tropical Sun Naga Chilli Pickle", 3.49, { img: "tropical-sun-naga-chilli-pickle", e: "🌶️" }],
      ["Tropical Sun Smokehouse Chicken Rub", 4.99, { img: "tropical-sun-smokehouse-chicken-rub", e: "🍗" }],
      ["Tropical Sun Smokehouse Rib N Steak Rub", 4.99, { img: "tropical-sun-smokehouse-rib-n-steak-rub", e: "🥩" }],
      ["Tropical Sun Smokehouse Chicken Salt", 4.99, { img: "tropical-sun-smokehouse-chicken-salt", e: "🧂" }],
      ["Tropical Sun Smokehouse Sweet Chilli BBQ Rub", 4.99, { img: "tropical-sun-smokehouse-sweet-chilli-bbq-rub", e: "🌶️" }],
      ["Tropical Sun Citrus Ginger Jerk Seasoning", 1.59, { img: "tropical-sun-citrus-ginger-jerk-seasoning", e: "🍋" }],
      ["Tropical Sun Jamaican Honey Jerk Seasoning", 3.99, { img: "tropical-sun-jamaican-honey-jerk-seasoning", e: "🍯" }],
      ["Tinned Plum Tomatoes 400g", 0.89, { img: "tinned-plum-tomatoes-400g", e: "🥫" }],
      ["Gino Tomato Paste 400g", 2.99, { img: "gino-tomato-paste-400g", e: "🥫" }],
      ["Gino Tomato Mix Sachet 55g", 0.4, { img: "gino-tomato-mix-sachet-55g", e: "🍅" }],
      ["De Rica Tomato Puree 70g", 0.6, { img: "de-rica-tomato-puree-70g", e: "🥫" }],
      ["De Rica Tomato Puree 210g", 1.99, { img: "de-rica-tomato-puree-210g", e: "🥫" }],
      ["De Rica Tomato Puree 400g", 2.29, { img: "de-rica-tomato-puree-400g", e: "🥫" }],
    ],
    drinks: [
      ["Milo Refill", 9.99, { img: "milo-refill", e: "🥫" }],
      ["Peak Milk Refill", 5.99, { img: "peak-milk-refill", e: "🥛" }],
      ["Nestlé Nido Milk Powder 900g", 14.99, { img: "nestl-nido-milk-powder-900g", e: "🥛" }],
      ["Nestlé Nido Milk Powder 400g", 8.39, { img: "nestle-nido-milk-powder-400g", e: "🥛" }],
      ["Carnation Condensed Milk 379g", 1.39, { img: "carnation-condensed-milk-379g", e: "🥫" }],
      ["Cadbury Bournvita 500g", 5.99, { img: "cadbury-bournvita-500g", e: "🍫" }],
      ["Ovaltine 300g", 4.29, { img: "ovaltine-300g", e: "🍫" }],
      ["Nescafé Classic 100g", 3.99, { img: "nescaf-classic-100g", e: "☕" }],
      ["Lipton Yellow Label Tea 200g", 2.19, { img: "lipton-yellow-label-tea-200g", e: "🍵" }],
      ["Tropical Sun Herbal Tea (Moringa)", 1.99, { img: "tropical-sun-herbal-tea-moringa", e: "🍵" }],
      ["Kunu Drink", 2.5, { img: "kunu-drink", e: "🥛" }],
      ["Sorrel Drink (Zobo)", 2.99, { img: "sorrel-drink-zobo", e: "🧃" }],
      ["Tiger Nut Drink 300g", 4.99, { img: "tiger-nut-drink-300g", e: "🥛" }],
      ["Nurishment Original", 1.5, { img: "nurishment-original", e: "🥛" }],
      ["Malta Guinness 330ml", 1.07, { img: "malta-guinness-330ml", e: "🥤" }],
      ["Maltina 330ml", 1.2, { img: "maltina-330ml", e: "🥤" }],
      ["Supermalt 330ml", 1.39, { img: "supermalt-330ml", e: "🍾" }],
      ["Amstel Malta 330ml", 0.99, { img: "amstel-malta-330ml", e: "🥤" }],
      ["Guinness Foreign Extra Stout 330ml", 2.49, { img: "guinness-foreign-extra-stout-330ml", e: "🍺" }],
      ["Nigeria Fanta 50cl", 1.99, { img: "nigeria-fanta-50cl", e: "🍊" }],
      ["Fayrouz Pineapple 33cl", 1.2, { img: "fayrouz-pineapple-33cl", e: "🍍" }],
      ["Bigga Pineapple 500ml", 2.49, { img: "bigga-pineapple-500ml", e: "🍍" }],
      ["Chubby Soft Drink 250ml", 0.8, { img: "chubby-soft-drink-250ml", e: "🧃" }],
      ["Ribena 288ml", 0.89, { img: "ribena-288ml", e: "🧃" }],
      ["Tropical Sun Hibiscus (Sorrel) Juice 330ml", 1.49, { img: "tropical-sun-hibiscus-sorrel-juice-330ml", e: "🌺" }],
      ["Tropical Sun Soursop Juice 330ml", 1.49, { img: "tropical-sun-soursop-juice-330ml", e: "🧃" }],
      ["Tropical Sun Tamarind Juice 310ml", 1.49, { img: "tropical-sun-tamarind-juice-310ml", e: "🧃" }],
      ["Tropical Vibes Mango Carrot 300ml", 1.3, { img: "tropical-vibes-mango-carrot-300ml", e: "🥭" }],
      ["Tropical Vibes Fruit Punch 300ml", 1, { img: "tropical-vibes-fruit-punch-300ml", e: "🧃" }],
      ["Tropical Rhythms Fruit Punch 475ml", 1.79, { img: "tropical-rhythms-fruit-punch-475ml", e: "🧃" }],
      ["Tropical Rhythms Sorrel Ginger 475ml", 1.79, { img: "tropical-rhythms-sorrel-ginger-475ml", e: "🧃" }],
      ["Aloe Vera Drink 500ml", 1.39, { img: "aloe-vera-drink-500ml", e: "🌿" }],
      ["Coconut Water 330ml", 1.29, { img: "coconut-water-330ml", e: "🥥" }],
    ],
    snacks: [
      ["Tropical Sun Plantain Sticks - Sweet", 3.99, { img: "plantain-sticks", badge: "New" }],
      ["Oyebola Chin Chin 900g", 5.5, { img: "chin-chin" }],
      ["Spicy Kuli Kuli", 7, { img: "kuli-kuli" }],
      ["Dodo Ikire", 5.5, { img: "dodo-ikire" }],
      ["Abuja Kilishi", 8.99, { img: "abuja-kilishi" }],
      ["Oluolu Green Plantain Chips x24", 18.99, { img: "plantain-chips" }],
      ["Puff Puff Mix 650g", 4.5, { img: "puff-puff-mix", was: 5.5 }],
      ["Roasted Groundnut 250g", 2.49, { img: "roasted-groundnut" }],
      ["Coconut Candy", 2.5, { img: "coconut-candy" }],
      ["Tom Tom Sweets", 1.99, { img: "tom-tom" }],
      ["Cabin Biscuits", 1.99, { img: "cabin-biscuits" }],
      ["Excelsior Crackers", 1.5, { img: "excelsior-crackers" }],
      ["Digestive Biscuits", 1.49, { img: "digestive-biscuits" }],
      ["Nasco Cornflakes 350g", 3.49, { img: "nasco-cornflakes" }],
      ["Tropical Sun Crunchy Wasabi Green Peas", 3.49, { img: "wasabi-peas" }],
      ["Tropical Sun Cheezy Stix", 0.89, { img: "cheezy-stix" }],
      ["Tropical Sun Crunchy Corn - Salted", 1.99, { img: "crunchy-corn-salted" }],
      ["Tropical Sun Crunchy Corn - Chilli & Lime", 1.99, { img: "crunchy-corn-chilli" }],
    ],
    wholesale: [
      ["Cow Huck [Ike Eran]", 155, { img: "cow-huck" }],
      ["Goat Meat Box (5kg)", 59.99, { img: "goat-box" }],
      ["Beef Box (5kg)", 49.99, { img: "beef-box" }],
      ["Oxtail Box (5kg)", 59.99, { img: "oxtail-box" }],
      ["Assorted Meat Box (5kg)", 24.99, { img: "assorted-meat-box" }],
      ["Honeycomb Tripe (Saki) Box (5kg)", 27.99, { img: "tripe-box" }],
      ["Ponmo (Cow Skin) Box (5kg)", 13.99, { img: "ponmo-box" }],
      ["Turkey Mid-Wings Box", 43.99, { img: "turkey-wings-box" }],
      ["Frozen Hard Chicken Carton 10kg", 42, { img: "chicken-carton" }],
      ["Hake Fish Box (5kg)", 34.99, { img: "hake-box" }],
      ["Tilapia Fish Box (5kg)", 27.99, { img: "tilapia-box" }],
      ["Mackerel Fish Box (5kg)", 42.99, { img: "mackerel-box" }],
      ["Horse Mackerel (Kote) Fish Box", 52, { img: "horse-mackerel-box" }],
      ["Croaker Fish Box (5kg)", 37.99, { img: "croaker-box" }],
      ["Catfish Box (5kg)", 24.99, { img: "catfish-box" }],
      ["Panla (Whiting) Fish Box (5kg)", 27.99, { img: "panla-box" }],
      ["Fresh Tomato Crate", 30, { img: "tomato-crate" }],
      ["Scotch Bonnet (Ata Rodo) 5kg Box", 28.99, { img: "scotch-bonnet-box" }],
      ["Fresh Bell Pepper (Tatashe) 5kg Box", 12, { img: "bell-pepper-box" }],
      ["Shombo (Long Red Pepper) Box", 12, { img: "shombo-box" }],
      ["Fresh Okro (Okra) 5kg Box", 22, { img: "okra-box" }],
      ["Red Onion Sack", 6, { img: "red-onion-sack" }],
      ["White Onion Sack", 6, { img: "white-onion-sack" }],
      ["Palm Oil 20L Drum", 80, { img: "palm-oil-drum" }],
      ["Indomie Wholesale (4 boxes)", 33.99, { img: "indomie-box" }],
      ["Gari — Wholesale Box", 29.99, { img: "gari-box" }],
    ],
  };

  /* ---------- Partner stores ----------
   * The African stores that supply and pack orders. Names and map positions are
   * PLACEHOLDERS: replace them with the real stores (lat/lng from Google Maps:
   * right-click the shop → copy the numbers). Each product is supplied by one store;
   * byCategory sets the default, and Admin → Products can change it per product.
   */
  const stores = [
    { id: "s1", name: "Partner Store 1", area: "Glasgow Southside", lat: 55.8337, lng: -4.2617 },
    { id: "s2", name: "Partner Store 2", area: "Glasgow City Centre", lat: 55.8609, lng: -4.2514 },
    { id: "s3", name: "Partner Store 3", area: "Glasgow West End", lat: 55.8747, lng: -4.2930 },
    { id: "s4", name: "Partner Store 4", area: "Glasgow East End", lat: 55.8512, lng: -4.2141 },
    { id: "s5", name: "Partner Store 5", area: "Edinburgh Leith", lat: 55.9700, lng: -3.1720 },
  ];
  const storeByCategory = { grains: "s1", swallow: "s1", meat: "s2", veg: "s3", oils: "s4", drinks: "s5", snacks: "s5", wholesale: "s2" };

  const products = [];
  Object.entries(catalogue).forEach(([category, list]) => {
    list.forEach(([name, price, o = {}]) => {
      const cat = categories.find((c) => c.id === category);
      products.push({
        id: slug(name),
        name,
        price,
        category,
        wasPrice: o.was,
        from: !!o.from,
        tag: o.badge || "",
        badge: o.was ? "Sale" : o.badge,
        stock: null, // null = stock not tracked
        store: storeByCategory[category] || stores[0].id,
        image: o.img ? `assets/img/products/${o.img}.webp` : null,
        emoji: o.e || cat.e,
        tint: cat.tint,
      });
    });
  });
  categories.forEach((c) => { c.image = c.img ? `assets/img/products/${c.img}.webp` : null; c.emoji = c.e; });

  // Recipes: "Shop the ingredients" opens the shop filtered to these products.
  const recipes = [
    { id: "jollof", name: "Jollof Rice", e: "🍛", tint: "#fbe2d2", desc: "Smoky party-style jollof with peppers, tomatoes and plenty of flavour.",
      items: ["Long Grain Rice", "Tinned Plum Tomatoes 400g", "Gino Tomato Paste 400g", "Fresh Bell Pepper (Tatashe)", "Scotch Bonnet (Ata Rodo)", "Red Onions", "Maggi Star Seasoning Cubes 400g", "Rajah Curry Powder 100g"] },
    { id: "egusi", name: "Egusi Soup", e: "🥘", tint: "#f7ecc9", desc: "Rich melon seed soup with leafy greens, stockfish and assorted meat.",
      items: ["Ground Egusi (Melon)", "Palm Oil", "Ground Crayfish 100g", "Iru / Locust Beans (Dawadawa)", "Bitterleaf (Fresh/Dried) Pack", "Stockfish Cutlet", "Assorted Mix Meat", "Scotch Bonnet (Ata Rodo)", "Ijebu Gari"] },
    { id: "agoyin", name: "Ewa Agoyin", e: "🫘", tint: "#efe3d6", desc: "Soft mashed honey beans with a deep, dark agoyin pepper sauce.",
      items: ["Honey Beans (Oloyin)", "Agoyin Pepper Mix", "Palm Oil", "Red Onions", "Dried Chilli Pepper 100g", "Unripe Plantain x1"] },
    { id: "goat", name: "Peppered Goat Meat", e: "🍖", tint: "#f6dcd6", desc: "Tender goat meat tossed in a fiery pepper and onion sauce.",
      items: ["Goat Meat With Bone", "Scotch Bonnet (Ata Rodo)", "Fresh Bell Pepper (Tatashe)", "Red Onions", "Maggi Star Seasoning Cubes 400g", "Rajah Curry Powder 100g"] },
  ].map((r) => ({ ...r, emoji: r.e, items: r.items.map(slug) }));

  /* ---------- Admin overrides ----------
   * The admin dashboard (admin.html) saves the edited catalogue, store settings
   * and discount codes in this browser. Until a real database is connected,
   * they apply to the shop in the same browser only.
   */
  const LS = (k, fb) => { try { const v = localStorage.getItem("danyj:" + k); return v ? JSON.parse(v) : fb; } catch (e) { return fb; } };
  const SET = (k, v) => { try { localStorage.setItem("danyj:" + k, JSON.stringify(v)); } catch (e) { /* storage full or blocked */ } };
  const defaults = products.map((p) => ({ ...p }));
  // Data saved in the browser (or restored from a backup file) is untrusted: reduce every field
  // to the shape the shop expects, so nothing in it can inject HTML into the pages.
  const safeId = (v) => String(v == null ? "" : v).toLowerCase().replace(/[^a-z0-9-]/g, "-").slice(0, 120);
  const safeImage = (v) => (typeof v === "string" && (/^assets\/img\/[\w./-]+$/.test(v) || /^data:image\/(webp|jpeg|png);base64,[A-Za-z0-9+/=]+$/.test(v)) ? v : null);
  const normalize = (p) => {
    const cat = categories.find((c) => c.id === p.category) || categories[0];
    const was = Number(p.wasPrice) > Number(p.price) ? Number(p.wasPrice) : undefined;
    return { ...p, id: safeId(p.id), name: String(p.name == null ? "" : p.name).slice(0, 200), price: Number(p.price) || 0, wasPrice: was, category: cat.id, tint: cat.tint,
      emoji: String(p.emoji || cat.e).slice(0, 8), image: safeImage(p.image), tag: ["New", "Favourite"].includes(p.tag) ? p.tag : "",
      allergens: p.allergens ? String(p.allergens).slice(0, 300) : undefined, from: !!p.from, hidden: !!p.hidden,
      store: stores.some((s) => s.id === p.store) ? p.store : storeByCategory[cat.id] || stores[0].id,
      stock: p.stock === "" || p.stock == null ? null : Math.max(0, parseInt(p.stock, 10) || 0),
      badge: was ? "Sale" : (["New", "Favourite"].includes(p.tag) ? p.tag : undefined) };
  };
  const all = (LS("catalog", null) || defaults).map(normalize);
  // Only known settings, with the right types, are taken from browser storage.
  const cleanSettings = (s) => {
    const out = {}, src = s && typeof s === "object" ? s : {};
    ["freeDeliveryOver", "deliveryFee", "saverFee", "lowStockAt"].forEach((k) => { if (src[k] != null && isFinite(Number(src[k]))) out[k] = Math.max(0, Number(src[k])); });
    ["dispatchCutoff", "email", "phone"].forEach((k) => { if (typeof src[k] === "string") out[k] = src[k].slice(0, 120); });
    return out;
  };
  // Orders: ids and item keys end up in HTML attributes, so keep them to safe characters.
  const cleanOrders = (list) => (Array.isArray(list) ? list : []).filter((o) => o && typeof o === "object" && o.items && typeof o.items === "object").map((o) => ({
    ...o, id: String(o.id == null ? "" : o.id).replace(/[^A-Za-z0-9]/g, "").slice(0, 20) || "0",
    serverId: o.serverId ? String(o.serverId).replace(/\D/g, "").slice(0, 20) : undefined, // order number in the live database
    items: Object.fromEntries(Object.entries(o.items).map(([id, q]) => [safeId(id), Math.max(0, parseInt(q, 10) || 0)]).filter(([id, q]) => id && q)),
    noSwap: Array.isArray(o.noSwap) ? o.noSwap.map(safeId) : [],
    subtotal: Number(o.subtotal) || 0, discount: Number(o.discount) || 0, fee: Number(o.fee) || 0, tip: Number(o.tip) || 0, total: Number(o.total) || 0,
    placed: Number(o.placed) || 0, slotDate: Number(o.slotDate) || o.slotDate, status: Number.isInteger(parseInt(o.status, 10)) ? parseInt(o.status, 10) : undefined, subs: ["similar", "refund", "call"].includes(o.subs) ? o.subs : undefined,
  }));
  const cleanDiscounts = (list) => (Array.isArray(list) ? list : []).filter((d) => d && typeof d === "object").map((d) => ({
    code: String(d.code || "").toUpperCase().replace(/[^A-Z0-9_-]/g, "").slice(0, 30), type: ["percent", "fixed", "freeship"].includes(d.type) ? d.type : "percent",
    value: Number(d.value) || 0, minSpend: Number(d.minSpend) || "", expires: /^\d{4}-\d{2}-\d{2}$/.test(d.expires || "") ? d.expires : "", active: !!d.active, uses: Number(d.uses) || 0,
  })).filter((d) => d.code);
  Object.assign(store, cleanSettings(LS("storeSettings", {})));

  window.DANYJ = {
    store, stores, storeByCategory, categories, recipes, slug, defaults, normalize, safeId, cleanSettings, cleanOrders, cleanDiscounts,
    products: all.filter((p) => !p.hidden),
    allProducts: all,
    discounts: cleanDiscounts(LS("discounts", [])),
    saveCatalog(list) { SET("catalog", list.map(({ tint, badge, ...rest }) => rest)); },
    saveDiscounts(list) { SET("discounts", list); },
    saveStore(patch) { SET("storeSettings", { ...LS("storeSettings", {}), ...patch }); },
    adjustStock(id, delta) {
      const list = (LS("catalog", null) || defaults).map(normalize);
      const p = list.find((x) => x.id === id);
      if (!p || p.stock == null) return;
      p.stock = Math.max(0, p.stock + delta);
      this.saveCatalog(list);
    },
  };
})();

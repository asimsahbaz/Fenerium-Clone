/**
 * Katalog verisinin İngilizce karşılıkları (i18n). Üretici, her kaydın yanına `i18n.en` alanı yazar;
 * Express API `?lang=en` isteklerinde bu alanları ana alanların yerine koyar.
 * Kaynak metinler Türkçedir; burada eksik bırakılan bir çeviri, üretim sırasında hata verir.
 */
import type { ProductKind } from '../../types'

export const COLOR_EN: Record<string, string> = {
  cubuklu: 'Yellow-Navy Striped',
  lacivert: 'Navy',
  sari: 'Yellow',
  beyaz: 'White',
  siyah: 'Black',
  gri: 'Grey',
  ekru: 'Ecru',
}

export const PRODUCT_NAME_EN: Record<string, string> = {
  '26/27 Çubuklu İç Saha Forması': '26/27 Striped Home Jersey',
  '26/27 Çubuklu Uzun Kollu Forma': '26/27 Striped Long Sleeve Jersey',
  '26/27 Lacivert Deplasman Forması': '26/27 Navy Away Jersey',
  '26/27 Beyaz Üçüncü Forma': '26/27 White Third Jersey',
  '26/27 Kaleci Forması': '26/27 Goalkeeper Jersey',
  '26/27 Çubuklu Kadın Forma': '26/27 Striped Women\'s Jersey',
  '26/27 Lacivert Kadın Deplasman Forması': '26/27 Navy Women\'s Away Jersey',
  '26/27 Çubuklu Çocuk Forması': '26/27 Striped Kids Jersey',
  '26/27 Lacivert Çocuk Forması': '26/27 Navy Kids Jersey',
  'Çubuklu Mini Forma Seti': 'Striped Mini Kit',
  'Retro Çubuklu Forma': 'Retro Striped Jersey',
  'Retro Polo Forma': 'Retro Polo Jersey',
  'Basketbol Maç Forması': 'Basketball Match Jersey',
  'Kadın Basketbol Forması': 'Women\'s Basketball Jersey',
  'Kadın Voleybol Maç Forması': 'Women\'s Volleyball Match Jersey',
  'Erkek Voleybol Maç Forması': 'Men\'s Volleyball Match Jersey',
  'Antrenman Tişörtü': 'Training T-Shirt',
  'Antrenman Eşofman Altı': 'Training Pants',
  'Antrenman Sweatshirt': 'Training Sweatshirt',
  'Antrenman Ceketi': 'Training Jacket',
  'Çocuk Antrenman Tişörtü': 'Kids Training T-Shirt',
  'Nakış Logolu Erkek Sweatshirt': 'Men\'s Embroidered Logo Sweatshirt',
  'Kolej Peluş Erkek Sweatshirt': 'Men\'s College Plush Sweatshirt',
  'Kapüşonlu Erkek Sweatshirt': 'Men\'s Hoodie',
  'Basic Logo Erkek Tişört': 'Men\'s Basic Logo T-Shirt',
  'Çubuk Detaylı Erkek Polo Tişört': 'Men\'s Stripe Detail Polo Shirt',
  'Kapitone Erkek Mont': 'Men\'s Quilted Coat',
  'Full Zip Erkek Sweatshirt': 'Men\'s Full Zip Sweatshirt',
  'Şişme Erkek Yelek': 'Men\'s Puffer Vest',
  'Erkek Eşofman Altı': 'Men\'s Sweatpants',
  'Erkek Şort': 'Men\'s Shorts',
  'Peluş Oversize Kadın Sweatshirt': 'Women\'s Plush Oversize Sweatshirt',
  'Kapüşonlu Kadın Sweatshirt': 'Women\'s Hoodie',
  'Crop Kadın Tişört': 'Women\'s Crop T-Shirt',
  'Reflektör Logolu Kadın Ceket': 'Women\'s Reflective Logo Jacket',
  'Şişme Kadın Yelek': 'Women\'s Puffer Vest',
  'Kadın Tayt': 'Women\'s Leggings',
  'Çocuk Kapüşonlu Sweatshirt': 'Kids Hoodie',
  'Çocuk Logo Tişört': 'Kids Logo T-Shirt',
  'Çocuk Pijama Takımı': 'Kids Pyjama Set',
  'Çocuk Eşofman Altı': 'Kids Sweatpants',
  'Çocuk Mont': 'Kids Coat',
  'Bebek Zıbın': 'Baby Bodysuit',
  'Çubuklu Taraftar Atkısı': 'Striped Supporter Scarf',
  'Dokuma Logo Atkı': 'Woven Logo Scarf',
  'Efsane Yıllar Dokuma Atkı': 'Legendary Years Woven Scarf',
  'Ponponlu Bere': 'Pom-Pom Beanie',
  'Logo İşlemeli Şapka': 'Embroidered Logo Cap',
  'Metal Logo Anahtarlık': 'Metal Logo Keyring',
  'Deri Taraftar Bileklik': 'Leather Supporter Bracelet',
  'Analog Kol Saati': 'Analog Wristwatch',
  'Taraftar Bayrağı 100x150': 'Supporter Flag 100x150',
  'Logo Bayrak 70x105': 'Logo Flag 70x105',
  'Sırt Çantası': 'Backpack',
  'Telefon Kılıfı': 'Phone Case',
  'Taraftar Terlik': 'Supporter Slippers',
  'Logo Baskılı Kupa': 'Logo Print Mug',
  'Çubuklu Kupa': 'Striped Mug',
  'Kalpli Peluş Oyuncak Ayı': 'Heart Plush Teddy Bear',
  'Antrenman Topu No:5': 'Training Ball Size 5',
  'Mini Top': 'Mini Ball',
  'Taraftar Kırlent': 'Supporter Cushion',
  'Banyo Havlusu': 'Bath Towel',
  'Spiralli Defter': 'Spiral Notebook',
  'Köpek Bandanası': 'Dog Bandana',
  '25/26 Çubuklu Forma': '25/26 Striped Jersey',
  '25/26 Deplasman Forması': '25/26 Away Jersey',
  '25/26 Kadın Çubuklu Forma': '25/26 Women\'s Striped Jersey',
  '25/26 Çocuk Forması': '25/26 Kids Jersey',
  'Geçen Sezon Antrenman Ceketi': 'Last Season Training Jacket',
  'Outlet Basic Sweatshirt': 'Outlet Basic Sweatshirt',
  'Outlet Kadın Tişört': 'Outlet Women\'s T-Shirt',
  'Outlet Örme Bere': 'Outlet Knit Beanie',
}

export const MATERIAL_EN: Record<string, string> = {
  '%100 akrilik': '100% acrylic',
  '%100 akrilik dokuma': '100% woven acrylic',
  '%100 akrilik örme': '100% knitted acrylic',
  '%100 geri dönüştürülmüş polyester': '100% recycled polyester',
  '%100 organik pamuk': '100% organic cotton',
  '%100 pamuk': '100% cotton',
  '%100 pamuk pike': '100% cotton piqué',
  '%100 pamuk, 70x140 cm': '100% cotton, 70x140 cm',
  '%100 pamuk, ayarlanabilir': '100% cotton, adjustable',
  '%100 pamuk, ayarlanabilir arka bant': '100% cotton, adjustable back strap',
  '%100 polyester': '100% polyester',
  '%100 polyester mesh': '100% polyester mesh',
  '%100 polyester peluş': '100% polyester plush',
  '%100 polyester, dirsek bölgesinde dolgulu panel': '100% polyester, padded elbow panels',
  '%100 polyester, içi şardonlu': '100% polyester, brushed fleece lining',
  '%100 polyester, laptop bölmeli': '100% polyester, laptop compartment',
  '%100 polyester, nem emici': '100% polyester, moisture-wicking',
  '%60 pamuk, %40 polyester': '60% cotton, 40% polyester',
  '%70 pamuk, %30 polyester': '70% cotton, 30% polyester',
  '%80 pamuk, %20 polyester': '80% cotton, 20% polyester',
  '%87 polyamid, %13 elastan': '87% polyamide, 13% elastane',
  '%88 polyester, %12 elastan': '88% polyester, 12% elastane',
  '%95 pamuk, %5 elastan': '95% cotton, 5% elastane',
  'A5, 100 yaprak, çizgili': 'A5, 100 sheets, lined',
  'Darbe emici silikon': 'Shock-absorbing silicone',
  'Dış: %100 naylon, Dolgu: %100 polyester': 'Shell: 100% nylon, Filling: 100% polyester',
  'EVA taban': 'EVA sole',
  'Hakiki deri, paslanmaz çelik klips': 'Genuine leather, stainless steel clasp',
  'Kadife kılıf, elyaf dolgu, 45x45 cm': 'Velvet cover, fibre filling, 45x45 cm',
  'PVC yüzey, 1 numara': 'PVC surface, size 1',
  'Paslanmaz çelik kasa, silikon kordon, 3 ATM': 'Stainless steel case, silicone strap, 3 ATM',
  'Peluş kumaş, 40 cm': 'Plush fabric, 40 cm',
  'Porselen, 330 ml, bulaşık makinesinde yıkanabilir': 'Porcelain, 330 ml, dishwasher safe',
  'Porselen, 350 ml': 'Porcelain, 350 ml',
  'Saten polyester': 'Satin polyester',
  'Saten polyester, dikişli kenar': 'Satin polyester, stitched hem',
  'Termo bağlantılı TPU yüzey, 5 numara': 'Thermo-bonded TPU surface, size 5',
  'Çinko alaşım, mineli': 'Zinc alloy, enamelled',
}

export const FIT_EN: Record<string, string> = {
  'Bol kesim': 'Loose fit',
  'Crop': 'Cropped',
  'Dar kesim': 'Slim fit',
  'Dar kesim (Slim Fit)': 'Slim fit',
  'Dar paça': 'Tapered leg',
  'Kadın kesim': 'Women\'s fit',
  'Normal kesim': 'Regular fit',
  'Normal kesim (Regular Fit)': 'Regular fit',
  'Oversize': 'Oversize',
  'Rahat kesim': 'Relaxed fit',
}

export const KIND_TEXT_EN: Record<ProductKind, { type: string, intro: string }> = {
  jersey: { type: 'jersey', intro: 'A jersey made from sweat-wicking technical fabric, designed for match days and the stands.' },
  tank: { type: 'jersey', intro: 'A sleeveless mesh basketball jersey cut for freedom of movement.' },
  tshirt: { type: 't-shirt', intro: 'A soft, breathable t-shirt for everyday wear.' },
  sweatshirt: { type: 'sweatshirt', intro: 'A comfortable sweatshirt with a soft lining for cooler days.' },
  hoodie: { type: 'hoodie', intro: 'An everyday hoodie with an adjustable hood and kangaroo pocket.' },
  jacket: { type: 'jacket', intro: 'A light, zip-up outerwear piece that protects against the wind.' },
  pants: { type: 'sweatpants', intro: 'Comfortable sweatpants with an adjustable waist and side stripes.' },
  shorts: { type: 'shorts', intro: 'Lightweight shorts for warm days and training sessions.' },
  scarf: { type: 'scarf', intro: 'The essential of the stands: a supporter scarf patterned on both sides.' },
  beanie: { type: 'beanie', intro: 'A warm knitted beanie with a turn-up cuff for winter matches.' },
  cap: { type: 'cap', intro: 'A cap with an embroidered front and an adjustable back.' },
  mug: { type: 'mug', intro: 'A printed mug that turns your morning coffee into match-day joy.' },
  keychain: { type: 'keyring', intro: 'A metal keyring that adds a supporter touch to your keys.' },
  ball: { type: 'ball', intro: 'A durable ball for the garden, the pitch and the park.' },
  teddy: { type: 'plush toy', intro: 'A cute plush bear with a two-coloured heart on its chest.' },
  flag: { type: 'flag', intro: 'A brightly coloured supporter flag for the balcony and the stands.' },
  backpack: { type: 'backpack', intro: 'An everyday backpack for school and work with a laptop compartment.' },
  towel: { type: 'towel', intro: 'A highly absorbent, soft bath towel.' },
  phonecase: { type: 'phone case', intro: 'A patterned case that protects your phone against knocks.' },
  notebook: { type: 'notebook', intro: 'A lined spiral notebook for classes and notes.' },
  pet: { type: 'pet product', intro: 'A comfortable, adjustable bandana for your furry friend.' },
  babybody: { type: 'baby bodysuit', intro: 'A soft bodysuit with snap buttons for delicate baby skin.' },
  slippers: { type: 'slippers', intro: 'Lightweight slippers with a non-slip sole for home or the beach.' },
  bracelet: { type: 'bracelet', intro: 'An adjustable supporter bracelet that goes with everyday outfits.' },
  pillow: { type: 'cushion', intro: 'A cushion with a zipped cover that adds colour to your sofa.' },
  watch: { type: 'wristwatch', intro: 'An analog wristwatch with a water-resistant case and a clean dial.' },
}

export const CARE_APPAREL_EN = [
  'Wash inside out at 30°C with similar colours.',
  'Do not bleach.',
  'Do not tumble dry.',
  'Do not iron printed areas.',
  'Dry cleaning is not recommended.',
]
export const CARE_OTHER_EN = ['Clean with a damp cloth.', 'Keep away from direct sunlight.']

export const BADGE_EN = {
  cartDiscount: (rate: number) => `${rate}% Off in Cart`,
  buyXPayY: 'Buy 3 Pay 2',
  new: 'New',
  onlineExclusive: 'Online Exclusive',
  customizable: 'Customisable',
}

export const CATEGORY_EN: Record<string, [name: string, description: string]> = {
  'erkek': ['Men', 'Men\'s jerseys, training and casual wear.'],
  'erkek-futbol': ['Football', 'Men\'s football products.'],
  'erkek-futbol-forma': ['Jerseys', 'Home, away, third and goalkeeper jerseys.'],
  'erkek-futbol-antrenman': ['Training', 'Training t-shirts, tracksuits and sweatshirts.'],
  'erkek-basketbol': ['Basketball', 'Men\'s basketball products.'],
  'erkek-basketbol-forma': ['Jerseys', 'Basketball match jerseys.'],
  'erkek-voleybol': ['Volleyball', 'Men\'s volleyball products.'],
  'erkek-voleybol-forma': ['Jerseys', 'Volleyball match jerseys.'],
  'erkek-giyim': ['Clothing', 'Men\'s casual wear.'],
  'erkek-giyim-ust-giyim': ['Tops', 'T-shirts, polos, sweatshirts and hoodies.'],
  'erkek-giyim-alt-giyim': ['Bottoms', 'Sweatpants and shorts.'],
  'erkek-giyim-dis-giyim': ['Outerwear', 'Coats, jackets and vests.'],
  'kadin': ['Women', 'Women\'s jerseys and casual wear.'],
  'kadin-futbol': ['Football', 'Women\'s football products.'],
  'kadin-futbol-forma': ['Jerseys', 'Women\'s cut football jerseys.'],
  'kadin-basketbol': ['Basketball', 'Women\'s basketball products.'],
  'kadin-basketbol-forma': ['Jerseys', 'Women\'s basketball jerseys.'],
  'kadin-voleybol': ['Volleyball', 'Women\'s volleyball products.'],
  'kadin-voleybol-forma': ['Jerseys', 'Women\'s volleyball match jerseys.'],
  'kadin-giyim': ['Clothing', 'Women\'s casual wear.'],
  'kadin-giyim-ust-giyim': ['Tops', 'T-shirts, sweatshirts and hoodies.'],
  'kadin-giyim-alt-giyim': ['Bottoms', 'Leggings and sweatpants.'],
  'kadin-giyim-dis-giyim': ['Outerwear', 'Jackets and vests.'],
  'cocuk': ['Kids', 'Kids and baby products.'],
  'cocuk-futbol': ['Football', 'Kids football products.'],
  'cocuk-futbol-forma': ['Jerseys', 'Kids jerseys.'],
  'cocuk-futbol-antrenman': ['Training', 'Kids training products.'],
  'cocuk-giyim': ['Clothing', 'Kids casual wear.'],
  'cocuk-giyim-ust-giyim': ['Tops', 'Kids t-shirts and sweatshirts.'],
  'cocuk-giyim-alt-giyim': ['Bottoms', 'Kids sweatpants.'],
  'cocuk-giyim-dis-giyim': ['Outerwear', 'Kids coats.'],
  'cocuk-giyim-bebek': ['Baby Clothing', 'Baby bodysuits and sets.'],
  'ev-yasam': ['Home/Living', 'Home, kitchen, hobby and pet products.'],
  'ev-yasam-mutfak': ['Home/Kitchenware', 'Mugs and flasks.'],
  'ev-yasam-ev-tekstili': ['Home Textiles', 'Cushions and towels.'],
  'ev-yasam-hobi': ['Hobby & Fun', 'Balls and plush toys.'],
  'ev-yasam-kirtasiye': ['Stationery', 'Notebooks and stationery.'],
  'ev-yasam-pet': ['Pet Products', 'Products for furry friends.'],
  'aksesuar': ['Accessories', 'Scarves, beanies, caps, bags and more.'],
  'aksesuar-atki-sal': ['Scarves & Shawls', 'Woven and knitted scarves.'],
  'aksesuar-bere-sapka': ['Beanies & Caps', 'Beanies and caps.'],
  'aksesuar-anahtarlik': ['Keyrings', 'Metal and figure keyrings.'],
  'aksesuar-bileklik-saat': ['Bracelets & Watches', 'Bracelets and wristwatches.'],
  'aksesuar-bayrak': ['Flags & Pins', 'Supporter flags.'],
  'aksesuar-canta': ['Bags & Wallets', 'Backpacks.'],
  'aksesuar-telefon': ['Phone Accessories', 'Phone cases.'],
  'aksesuar-ayakkabi-terlik': ['Shoes & Slippers', 'Slippers.'],
}

export const BRAND_EN: Record<string, { tagline: string, description: string }> = {
  'arena-pro': { tagline: 'Technical performance on the pitch and in the stands', description: 'The fictional technical sponsor of the match and training kits. All of the season\'s jerseys, with breathable fabrics and lightweight cuts.' },
  'tribun-originals': { tagline: 'Everyday style from the stands to the street', description: 'A casual wear line inspired by supporter culture: sweatshirts, hoodies and t-shirts.' },
  'lacivert-line': { tagline: 'Timeless navy collections', description: 'Jackets, coats and polos for those looking for smarter cuts and premium fabrics.' },
  'sari-seri': { tagline: 'Retro spirit, modern touch', description: 'A retro jersey and accessory series inspired by designs from past seasons.' },
  'derbi-wear': { tagline: 'Match-day accessories', description: 'Match-day essentials such as scarves, beanies, flags and caps.' },
  'minik-taraftar': { tagline: 'Big love for little supporters', description: 'Comfortable, durable and colourful products for babies and kids.' },
  'kupa-home': { tagline: 'Colour in every corner of your home', description: 'A supporter touch for your home with mugs, cushions, towels and decoration.' },
  'stadyum-gear': { tagline: 'With you every day', description: 'Bags, phone cases, watches and everyday accessories.' },
  'patifan': { tagline: 'Pets are supporters too', description: 'Bandanas, collars and toys for cats and dogs.' },
}

export const CAMPAIGN_EN: Record<string, { title: string, subtitle: string, description: string, terms: string[] }> = {
  'forma-festivali': {
    title: 'Jersey Festival',
    subtitle: '20% off new season jerseys in your cart',
    description: 'The discount on the new season home, away and third jerseys is applied automatically in the cart. The personalisation fee is not discounted.',
    terms: ['The discount is applied in the cart.', 'The personalisation (name/number) fee is not discounted.', 'Can be combined with other coupon codes.'],
  },
  'sezon-indirimi': {
    title: 'Autumn-Winter Season',
    subtitle: 'Net 40% off selected textile products',
    description: 'A net 40% discount on the label price has been applied to selected sweatshirts, hoodies, coats and sweatpants.',
    terms: ['Discounted prices are shown on the product page.', 'While stocks last.'],
  },
  'sepette-yuzde-40': {
    title: '40% Off in Cart',
    subtitle: '40% off selected scarves, beanies and sweatshirts in your cart',
    description: 'For products with the "40% Off in Cart" label, the discount is applied when the item is added to the cart.',
    terms: ['Valid for labelled products.', 'The discount is shown separately in the order summary.'],
  },
  'hediyelik-3-al-2-ode': {
    title: 'Gifts: Buy 3 Pay 2',
    subtitle: 'The cheapest mug, keyring or stationery item is on us',
    description: 'When you buy 3 eligible gift items, the lowest-priced item is free.',
    terms: ['For every 3 items, the lowest-priced one is free.', 'Different products can be mixed.'],
  },
  'outlet': {
    title: 'Outlet',
    subtitle: 'Up to 60% off last season\'s products',
    description: 'Jerseys and textiles from past seasons at outlet prices.',
    terms: ['Outlet items can be exchanged; the return period is 14 days.'],
  },
}

export const BANNER_EN: Record<string, { eyebrow: string, title: string, highlight: string, subtitle: string, ctaLabel: string, prices?: Array<{ label: string, sublabel: string }> }> = {
  'hero-forma': {
    eyebrow: '26/27 SEASON',
    title: 'STRIPED JERSEYS AND KITS',
    highlight: '20% OFF IN CART!',
    subtitle: '*See the campaigns page for campaign details.',
    ctaLabel: 'START SHOPPING',
    prices: [
      { label: 'STRIPED', sublabel: 'ADULT JERSEY' },
      { label: 'STRIPED', sublabel: 'KIDS JERSEY' },
      { label: 'STRIPED', sublabel: 'MINI KIT' },
    ],
  },
  'hero-sezon': { eyebrow: 'AUTUMN-WINTER SEASON', title: 'ALL TEXTILES', highlight: 'NET 40% OFF', subtitle: 'The season\'s best prices on sweatshirts, hoodies and coats.', ctaLabel: 'EXPLORE THE COLLECTION' },
  'hero-kisiye-ozel': { eyebrow: 'PERSONALISED', title: 'DESIGN', highlight: 'YOUR OWN JERSEY', subtitle: 'Add your name and number; we ship your printed jersey within 3 business days.', ctaLabel: 'DESIGN NOW' },
  'hero-outlet': { eyebrow: 'OUTLET', title: 'UP TO 60%', highlight: 'OFF', subtitle: 'Last season\'s favourites at outlet prices.', ctaLabel: 'EXPLORE' },
  'mid-outlet': { eyebrow: '', title: 'OUTLET', highlight: 'SALE', subtitle: '', ctaLabel: 'EXPLORE' },
}

export const COLLECTION_EN: Record<string, string> = {
  yildonumu: 'Anniversary Collection',
  antrenman: 'Training Products',
  tribun: 'Stand Products',
  retro: 'Retro Collection',
  basketbol: 'Basketball',
  kis: 'Winter Accessories',
}

export const POSITION_EN: Record<string, string> = {
  'Kaleci': 'Goalkeeper',
  'Defans': 'Defender',
  'Orta Saha': 'Midfielder',
  'Kanat': 'Winger',
  'Forvet': 'Forward',
  'Guard': 'Guard',
  'Pasör': 'Setter',
}

export const STORE_HOURS_EN: Record<string, string> = {
  'Maç günleri 09:00 - 23:00': 'Match days 09:00 - 23:00',
}

export const STORE_ADDRESS_EN: Record<string, string> = {
  'Stadyum Sok. No: 1 (Kapı 3)': 'Stadyum Sok. No: 1 (Gate 3)',
  'Deneme AVM, Kat 2': 'Deneme Mall, Floor 2',
  'Örnek AVM, Kat 1': 'Örnek Mall, Floor 1',
  'Deneme AVM, Kat 0': 'Deneme Mall, Ground Floor',
}

export const FAQ_CATEGORY_EN: Record<string, string> = {
  'Sipariş': 'Orders',
  'Kargo': 'Shipping',
  'İade ve Değişim': 'Returns & Exchanges',
  'Ödeme': 'Payment',
  'Üyelik': 'Membership',
  'Kişiselleştirme': 'Personalisation',
}

export const FAQ_EN: Record<string, { question: string, answer: string }> = {
  f1: { question: 'How can I track my order?', answer: 'You can see your order status under My Account > My Orders. For shipped orders, enter your tracking number on the Order Tracking page.' },
  f2: { question: 'Can I cancel my order?', answer: 'You can request a cancellation under My Account > My Orders before your order moves to "Preparing". (Cancellation is simulated in this project.)' },
  f3: { question: 'How much is shipping?', answer: 'Standard shipping is free for orders of 3,500 TL and above. Below that, standard shipping costs 79.90 TL and express delivery 149.90 TL.' },
  f4: { question: 'How long does delivery take?', answer: 'Standard delivery takes 2-4 business days and express delivery 1 business day. Personalised printed products are shipped within 3 business days.' },
  f5: { question: 'How long is the return period?', answer: 'You can request a return within 14 days of delivery for unused products with their tags still attached.' },
  f6: { question: 'Can I return personalised products?', answer: 'Products printed with a name or number are made especially for you, so they cannot be returned or exchanged.' },
  f7: { question: 'Which payment methods can I use?', answer: 'Credit cards, debit cards and bank transfer are available. This project is a demo; no real payment is taken.' },
  f8: { question: 'Are instalments available?', answer: '1, 2, 3 and 6 instalment options are offered on credit cards. The 6-instalment option is available for purchases over 5,000 TL.' },
  f9: { question: 'I forgot my password. What should I do?', answer: 'Use the "Forgot your password?" link on the sign-in page and enter your email address to receive a password reset link.' },
  f10: { question: 'How do I update my account details?', answer: 'You can update your name, surname, phone and newsletter preferences under My Account > My Profile.' },
  f11: { question: 'Which names and numbers can I print on a jersey?', answer: 'You can enter up to 12 letters for the name and a number between 1 and 99. Print requests containing inappropriate words are cancelled.' },
  f12: { question: 'How much does printing cost?', answer: 'Name and number printing costs 250 TL per product. The fee is shown separately in the order summary.' },
}

export const SHIPPING_EN: Record<string, { title: string, description: string, estimatedDays: string }> = {
  'standard': { title: 'Standard Delivery', description: 'Free for orders of 3,500 TL and above', estimatedDays: '2-4 business days' },
  'express': { title: 'Express Delivery', description: 'At your door the next business day', estimatedDays: '1 business day' },
  'store-pickup': { title: 'Click & Collect', description: 'Collect for free from the store of your choice', estimatedDays: '3-5 business days' },
}

export const COUPON_EN: Record<string, string> = {
  TRIBUN10: '10% off baskets of 500 TL and above',
  HOSGELDIN150: '150 TL off your first order of 1,000 TL and above',
}

export const POPULAR_TERMS_EN = ['jersey', 'striped', 'scarf', 'sweatshirt', 'beanie', 'mug', 'kids jersey', 'retro']

/** Çeviri eksikse üretimi durdur (sessizce Türkçe kalmasın) */
export function need<T>(dict: Record<string, T>, key: string, what: string): T {
  const value = dict[key]
  if (value === undefined) throw new Error(`İngilizce çeviri eksik (${what}): ${key}`)
  return value
}

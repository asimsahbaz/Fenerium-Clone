/**
 * Bilgilendirme sayfalarının İngilizce sürümleri (info-pages.ts ile aynı anahtarlar ve bölüm sayısı).
 * `tests/unit/info-pages.test.ts` iki dilin eşleştiğini denetler.
 */
import type { InfoPage } from './info-pages'

const DEMO_NOTE = 'This text is sample content prepared for the Web Programming course; it does not represent a real company or agreement.'

export const INFO_PAGES_CONTENT_EN: Record<string, InfoPage> = {
  'hakkimizda': {
    slug: 'hakkimizda',
    titleStrong: 'About',
    titleRest: 'Us',
    description: 'Fener Store is a fictional store that brings fan culture into everyday life; it is not an official club store.',
    updatedAt: '2026-12-01',
    sections: [
      { heading: 'Who Are We?', paragraphs: ['Fener Store is a fictional store brand that brings fans together with jerseys, training gear, accessories and gifts. This site was developed as an educational interface clone of the fenerium.com front end; it is not affiliated with any club or company, and no club logos or product photos are used.', 'All products offered in our stores and online channel were generated as sample data for this project.'] },
      { heading: 'What Do We Offer?', paragraphs: ['We offer a wide range of products, from this season\'s match jerseys to everyday clothing, and from home décor to accessories for your furry friends.'], list: ['Personalised jerseys with name and number prints', 'Campaign and outlet products', 'Click & collect from our stores', 'Easy returns and exchanges'] },
      { heading: 'Project Note', paragraphs: [DEMO_NOTE] },
    ],
  },
  'iade-ve-degisim': {
    slug: 'iade-ve-degisim',
    titleStrong: 'Returns',
    titleRest: '& Exchanges',
    description: 'Return and exchange conditions, time limits and steps.',
    updatedAt: '2026-11-20',
    sections: [
      { heading: 'Returns from Home', paragraphs: ['You can return a purchased product within 14 days of delivery. Create your return request from My Account > My Orders by selecting the relevant order.', 'Once your request is approved you receive a return code; simply hand the product, in its original packaging and with its tags, to a partner courier branch.'] },
      { heading: 'In-Store Exchange', paragraphs: ['Products bought online can be exchanged for another size or colour at any Fener Store with your invoice or order number.'] },
      { heading: 'Non-Returnable Products', paragraphs: ['For hygiene and personalisation reasons, the following products cannot be returned or exchanged:'], list: ['Jerseys printed with a name / number', 'Personal care products with opened packaging', 'Used products or products with removed tags'] },
      { heading: 'Refunds', paragraphs: ['Once the returned product reaches our warehouse and is checked, the refund is issued to your original payment method within 3 business days. Depending on your bank, it may take a few more days to appear in your account.', DEMO_NOTE] },
    ],
  },
  'gizlilik-politikasi': {
    slug: 'gizlilik-politikasi',
    titleStrong: 'Privacy',
    titleRest: '& Cookie Policy',
    description: 'How personal data and cookies are used on this demo site.',
    updatedAt: '2026-11-15',
    sections: [
      { heading: 'What Data Do We Collect?', paragraphs: ['When you sign up, your name, surname, email and phone number are stored; when you place an order, your delivery address is stored. In this demo project, data is written either to your own Firebase project or only to your browser\'s local storage.'] },
      { heading: 'Payment Information', paragraphs: ['Card number, expiry date and CVV are never stored or sent to a server. Only the card brand and number of instalments are saved with the order.'] },
      { heading: 'Cookies and Local Storage', paragraphs: ['The site uses no marketing or tracking cookies. The following preferences are stored in your browser:'], list: ['Cart and favourites list (for guest users)', 'Language preference (cookie)', 'Light / dark theme preference', 'Your cookie notice preference'] },
      { heading: 'Your Rights', paragraphs: ['From My Account you can update your details and delete your addresses and reviews.', DEMO_NOTE] },
    ],
  },
  'kullanim-kosullari': {
    slug: 'kullanim-kosullari',
    titleStrong: 'Terms',
    titleRest: 'of Use',
    description: 'General terms for using the site.',
    updatedAt: '2026-11-10',
    sections: [
      { heading: 'General', paragraphs: ['By using this site you are deemed to accept the terms below. As the site is an educational demo, no real sale, payment or shipment takes place.'] },
      { heading: 'Intellectual Property', paragraphs: ['Brand names, logos and product images on the site are fictional content created for this project. The cloned site\'s logo, photos and texts have not been used.'] },
      { heading: 'Liability', paragraphs: ['Prices, stock and campaign information in the demo content are sample data and carry no commitment.', DEMO_NOTE] },
    ],
  },
  'kargo-ve-teslimat': {
    slug: 'kargo-ve-teslimat',
    titleStrong: 'Shipping',
    titleRest: '& Delivery',
    description: 'Shipping fees, delivery times and click & collect.',
    updatedAt: '2026-11-25',
    sections: [
      { heading: 'Delivery Options', paragraphs: ['We deliver your order using the method you choose at checkout:'], list: ['Standard Delivery: 2-4 business days, free on orders of 3,500 TL or more (79.90 TL below that)', 'Express Delivery: 1 business day, 149.90 TL', 'Click & Collect: 3-5 business days, free'] },
      { heading: 'Personalised Products', paragraphs: ['Products printed with a name and number are shipped within 3 business days after production.'] },
      { heading: 'Order Tracking', paragraphs: ['When your order ships, its tracking number appears in the order details. You can check your shipment\'s status on the Order Tracking page (simulation).', DEMO_NOTE] },
    ],
  },
  'odeme-secenekleri': {
    slug: 'odeme-secenekleri',
    titleStrong: 'Payment',
    titleRest: 'Options',
    description: 'Credit card, debit card and bank transfer options; instalment information.',
    updatedAt: '2026-11-25',
    sections: [
      { heading: 'Paying by Card', paragraphs: ['You can pay with any credit or debit card. Orders over 1,000 TL can be paid in 3 instalments, and orders over 5,000 TL in 6 instalments.'] },
      { heading: 'Bank Transfer', paragraphs: ['With bank transfer, your order is prepared once your payment reaches our account.'] },
      { heading: 'Security', paragraphs: ['On this demo site the payment step is fully simulated; card details you enter are validated only in the browser and are never saved anywhere.', DEMO_NOTE] },
    ],
  },
  'siparis-kosullari': {
    slug: 'siparis-kosullari',
    titleStrong: 'Order',
    titleRest: 'Terms',
    description: 'Order confirmation, cancellation and stock conditions.',
    updatedAt: '2026-11-18',
    sections: [
      { heading: 'Order Confirmation', paragraphs: ['Your order is created when the payment step is completed, and your order number is shown on screen.'] },
      { heading: 'Cancellation', paragraphs: ['You can request cancellation for orders that have not yet moved to "Preparing".'] },
      { heading: 'Stock', paragraphs: ['Stock information is updated in real time; in the rare case of a stock mismatch we will contact you.', DEMO_NOTE] },
    ],
  },
  'uyelik-sozlesmesi': {
    slug: 'uyelik-sozlesmesi',
    titleStrong: 'Membership',
    titleRest: 'Agreement',
    description: 'Membership terms and the rights and obligations of the parties (sample text).',
    updatedAt: '2026-11-01',
    sections: [
      { heading: 'Parties', paragraphs: ['This agreement takes effect between Fener Store (fictional) and the user who signs up to the site, once the membership is created.'] },
      { heading: 'Member Obligations', paragraphs: ['The member agrees to provide accurate information during registration and not to share their password with third parties.'] },
      { heading: 'Termination', paragraphs: ['The member may end their membership at any time.', DEMO_NOTE] },
    ],
  },
  'kvkk-aydinlatma-metni': {
    slug: 'kvkk-aydinlatma-metni',
    titleStrong: 'Privacy',
    titleRest: 'Notice (KVKK)',
    description: 'Information on the processing of personal data (sample text).',
    updatedAt: '2026-11-01',
    sections: [
      { heading: 'Data Controller', paragraphs: ['In this demo project, the data controller is the person or organisation running the project. Data is kept in the configured Firebase project or in your browser.'] },
      { heading: 'Purposes of Processing', paragraphs: ['Personal data is processed to create memberships, deliver orders and provide customer service.'] },
      { heading: 'Your Rights', paragraphs: ['You have the right to access your data and to request its correction or deletion.', DEMO_NOTE] },
    ],
  },
  'on-bilgilendirme-formu': {
    slug: 'on-bilgilendirme-formu',
    titleStrong: 'Pre-Information',
    titleRest: 'Form',
    description: 'Information before a distance sale (sample text).',
    updatedAt: '2026-11-01',
    sections: [
      { heading: 'Seller Information', paragraphs: ['Title: Fener Store (fictional) — Address: Örnek Cad. No: 12, Istanbul — Phone: 0850 000 00 00'] },
      { heading: 'Product and Payment', paragraphs: ['The key features of the ordered products, the total price including taxes and the payment method are shown in the order summary at checkout.'] },
      { heading: 'Right of Withdrawal', paragraphs: ['You can exercise your right of withdrawal within 14 days of delivery; personalised products are excluded from this right.', DEMO_NOTE] },
    ],
  },
}

import Database from 'better-sqlite3';
import fs from 'fs';
import path from 'path';

const dataDir = path.resolve(process.cwd(), 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, {recursive: true});
}

const dbPath = path.join(dataDir, 'sktenthouse.db');
export const db = new Database(dbPath);

db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

export function initDatabase() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      fullName TEXT NOT NULL,
      mobile TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      passwordHash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'customer' CHECK(role IN ('customer', 'admin')),
      address TEXT DEFAULT '',
      profileImage TEXT DEFAULT '',
      isActive INTEGER NOT NULL DEFAULT 1,
      createdAt TEXT NOT NULL DEFAULT (datetime('now')),
      updatedAt TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS services (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      nameHi TEXT NOT NULL DEFAULT '',
      category TEXT NOT NULL,
      description TEXT NOT NULL,
      descriptionHi TEXT NOT NULL DEFAULT '',
      price INTEGER NOT NULL CHECK(price >= 0),
      image TEXT NOT NULL DEFAULT '',
      features TEXT NOT NULL DEFAULT '[]',
      capacity INTEGER NOT NULL DEFAULT 3 CHECK(capacity >= 1),
      isActive INTEGER NOT NULL DEFAULT 1,
      isArchived INTEGER NOT NULL DEFAULT 0,
      createdAt TEXT NOT NULL DEFAULT (datetime('now')),
      updatedAt TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS packages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      nameHi TEXT NOT NULL DEFAULT '',
      tier TEXT NOT NULL DEFAULT 'Basic',
      price INTEGER NOT NULL CHECK(price >= 0),
      isSamplePrice INTEGER NOT NULL DEFAULT 1,
      description TEXT NOT NULL,
      descriptionHi TEXT NOT NULL DEFAULT '',
      includedServiceIds TEXT NOT NULL DEFAULT '[]',
      highlights TEXT NOT NULL DEFAULT '[]',
      image TEXT NOT NULL DEFAULT '',
      isActive INTEGER NOT NULL DEFAULT 1,
      isArchived INTEGER NOT NULL DEFAULT 0,
      createdAt TEXT NOT NULL DEFAULT (datetime('now')),
      updatedAt TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS bookings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      bookingCode TEXT NOT NULL UNIQUE,
      userId INTEGER NOT NULL,
      customerName TEXT NOT NULL,
      mobile TEXT NOT NULL,
      email TEXT NOT NULL,
      eventType TEXT NOT NULL,
      itemType TEXT NOT NULL CHECK(itemType IN ('service', 'package')),
      serviceId INTEGER,
      packageId INTEGER,
      bookedItemName TEXT NOT NULL,
      bookedUnitPrice INTEGER NOT NULL,
      eventStartDate TEXT NOT NULL,
      eventEndDate TEXT NOT NULL,
      eventDays INTEGER NOT NULL DEFAULT 1,
      eventAddress TEXT NOT NULL,
      guestsCount INTEGER NOT NULL DEFAULT 100,
      requirements TEXT DEFAULT '',
      totalAmount INTEGER NOT NULL,
      agreedPriceNote TEXT DEFAULT '',
      advanceAmount INTEGER NOT NULL DEFAULT 0,
      paidAmount INTEGER NOT NULL DEFAULT 0,
      remainingAmount INTEGER NOT NULL,
      preferredPaymentMethod TEXT NOT NULL DEFAULT 'Cash',
      paymentStatus TEXT NOT NULL DEFAULT 'Unpaid' CHECK(paymentStatus IN ('Unpaid', 'Partially Paid', 'Paid', 'Refunded')),
      bookingStatus TEXT NOT NULL DEFAULT 'Pending' CHECK(bookingStatus IN ('Pending', 'Confirmed', 'In Progress', 'Completed', 'Cancelled', 'Rejected')),
      cancellationRequested INTEGER NOT NULL DEFAULT 0,
      cancellationReason TEXT DEFAULT '',
      adminNotes TEXT DEFAULT '',
      createdAt TEXT NOT NULL DEFAULT (datetime('now')),
      updatedAt TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (userId) REFERENCES users(id),
      FOREIGN KEY (serviceId) REFERENCES services(id),
      FOREIGN KEY (packageId) REFERENCES packages(id)
    );

    CREATE TABLE IF NOT EXISTS payments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      bookingId INTEGER NOT NULL,
      amount INTEGER NOT NULL CHECK(amount > 0),
      paymentMethod TEXT NOT NULL CHECK(paymentMethod IN ('Cash', 'UPI', 'Bank Transfer', 'Pay Later')),
      transactionRef TEXT DEFAULT '',
      paymentDate TEXT NOT NULL,
      recordedBy INTEGER NOT NULL,
      notes TEXT DEFAULT '',
      createdAt TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (bookingId) REFERENCES bookings(id),
      FOREIGN KEY (recordedBy) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS gallery (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      titleHi TEXT NOT NULL DEFAULT '',
      category TEXT NOT NULL,
      imageUrl TEXT NOT NULL,
      displayOrder INTEGER NOT NULL DEFAULT 0,
      isActive INTEGER NOT NULL DEFAULT 1,
      createdAt TEXT NOT NULL DEFAULT (datetime('now')),
      updatedAt TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS enquiries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      fullName TEXT NOT NULL,
      mobile TEXT NOT NULL,
      email TEXT DEFAULT '',
      subject TEXT NOT NULL,
      message TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'Pending' CHECK(status IN ('Pending', 'Replied', 'Resolved')),
      adminReplyNote TEXT DEFAULT '',
      createdAt TEXT NOT NULL DEFAULT (datetime('now')),
      updatedAt TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS website_settings (
      id INTEGER PRIMARY KEY CHECK(id = 1),
      businessName TEXT NOT NULL,
      ownerName TEXT NOT NULL,
      mobile TEXT NOT NULL,
      alternateMobile TEXT NOT NULL,
      whatsappNumber TEXT NOT NULL,
      email TEXT NOT NULL DEFAULT '',
      address TEXT NOT NULL,
      googleMapsUrl TEXT NOT NULL DEFAULT '',
      logoUrl TEXT NOT NULL DEFAULT '',
      heroBannerUrl TEXT NOT NULL DEFAULT '',
      heroTitle TEXT NOT NULL,
      heroTitleHi TEXT NOT NULL,
      heroSubtitle TEXT NOT NULL,
      heroSubtitleHi TEXT NOT NULL,
      aboutText TEXT NOT NULL,
      aboutTextHi TEXT NOT NULL,
      facebookUrl TEXT DEFAULT '',
      instagramUrl TEXT DEFAULT '',
      youtubeUrl TEXT DEFAULT '',
      updatedAt TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE INDEX IF NOT EXISTS idx_bookings_user ON bookings(userId);
    CREATE INDEX IF NOT EXISTS idx_bookings_status ON bookings(bookingStatus);
    CREATE INDEX IF NOT EXISTS idx_bookings_dates ON bookings(eventStartDate, eventEndDate);
    CREATE INDEX IF NOT EXISTS idx_payments_booking ON payments(bookingId);
  `);

  seedInitialData();
}

function seedInitialData() {
  const settingsCount = db.prepare('SELECT COUNT(*) as count FROM website_settings').get() as {count: number};
  if (settingsCount.count === 0) {
    db.prepare(`
      INSERT INTO website_settings (
        id, businessName, ownerName, mobile, alternateMobile, whatsappNumber, email,
        address, googleMapsUrl, logoUrl, heroBannerUrl, heroTitle, heroTitleHi,
        heroSubtitle, heroSubtitleHi, aboutText, aboutTextHi, facebookUrl, instagramUrl, youtubeUrl
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      1,
      'S.K Tent House',
      'चन्द्रभान निषाद (ChandraBhan Nishad)',
      '7016948282',
      '9265079958',
      '917016948282',
      'sktenthouse.sultanpur@gmail.com',
      'Khampur Bijhuri, Sultanpur, Uttar Pradesh, India',
      'https://www.google.com/maps/search/?api=1&query=Khampur+Bijhuri+Sultanpur+Uttar+Pradesh+India',
      '',
      '/src/assets/images/hero_royal_wedding_tent_1797518311732.jpg',
      'Grand Wedding Tents, Jaimala Stages & Royal Illumination',
      'शाही वेडिंग टेंट, जयमाला स्टेज और भव्य लाइट सजावट',
      'Trusted wedding tent house, floral mandap, and lighting arrangements in Khampur Bijhuri, Sultanpur.',
      'खामपुर बिझुरी, सुल्तानपुर में शादी टेंट हाउस, पुष्प मंडप और आकर्षक लाइट डेकोरेशन की विश्वसनीय सेवा।',
      'S.K Tent House, led by ChandraBhan Nishad in Khampur Bijhuri, Sultanpur, provides complete wedding tent setups, custom Jaimala stages, mandap decoration, illumination, and event seating for families across the region.',
      'खामपुर बिझुरी, सुल्तानपुर में चन्द्रभान निषाद द्वारा संचालित एस.के टेंट हाउस शादी-विवाह, जयमाला स्टेज, मंडप, फूल व लाइट सजावट और सभी पारिवारिक आयोजनों के लिए संपूर्ण व्यवस्था प्रदान करता है।',
      'https://facebook.com',
      'https://instagram.com',
      'https://youtube.com'
    );
  }

  const servicesCount = db.prepare('SELECT COUNT(*) as count FROM services').get() as {count: number};
  if (servicesCount.count === 0) {
    const insertService = db.prepare(`
      INSERT INTO services (name, nameHi, category, description, descriptionHi, price, image, features, capacity, isActive)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
    `);

    const seedServices = [
      {
        name: 'Wedding Tent Pandal',
        nameHi: 'शाही वेडिंग टेंट पंडाल',
        category: 'Wedding Tent',
        description: 'Spacious waterproof wedding pandal with royal maroon and golden silk ceiling drapes, chandeliers, side walls, and red carpet flooring.',
        descriptionHi: 'वाटरप्रूफ वेडिंग पंडाल, शाही मैरून और सुनहरे सिल्क पर्दे, झूमर लाइटिंग और रेड कार्पेट फ्लोरिंग के साथ।',
        price: 18000,
        image: '/src/assets/images/hero_royal_wedding_tent_1797518311732.jpg',
        features: ['Waterproof Pandal Roof', 'Maroon & Golden Ceiling Drapes', 'Hanging Chandeliers', 'Carpeted Walkway'],
        capacity: 4,
      },
      {
        name: 'Jaimala Stage Setup',
        nameHi: 'जयमाला स्टेज सजावट',
        category: 'Jaimala Stage',
        description: 'Designer wedding Jaimala stage with carved golden arch backdrop, velvet drapes, dual Maharaja chairs, and warm floral spotlighting.',
        descriptionHi: 'नक्काशीदार गोल्डन आर्च बैकड्रॉप, वेलवेट पर्दे, दो महाराजा सोफा कुर्सियां और फूलों की सजावट वाला जयमाला स्टेज।',
        price: 12000,
        image: '/src/assets/images/service_jaimala_stage_1797518311057.jpg',
        features: ['Carved Golden Backdrop', '2 Maharaja Sofa Chairs', 'Rose & Marigold Floral Frame', 'Warm Stage Spotlights'],
        capacity: 4,
      },
      {
        name: 'Light Decoration',
        nameHi: 'भव्य लाइट डेकोरेशन',
        category: 'Light Decoration',
        description: 'Complete house, gate, and venue illumination with warm LED curtain lights, focus par lights, street ladiyan, and decorative jhoomar lamps.',
        descriptionHi: 'घर, गेट और पंडाल की संपूर्ण लाइटिंग — वार्म एलईडी झालर, फोकस पार लाइट्स और आकर्षक झूमर लाइट्स।',
        price: 8500,
        image: '/src/assets/images/service_light_decoration_1797518313053.jpg',
        features: ['Warm LED Curtain Lights', 'Venue Facade Lighting', 'Par Can & Focus Lights', 'Generator Backup Ready'],
        capacity: 5,
      },
      {
        name: 'Mandap Decoration',
        nameHi: 'पारंपरिक मंडप सजावट',
        category: 'Mandap Decoration',
        description: 'Traditional four-pillar wedding mandap adorned with fresh marigold and jasmine garlands, silk canopy, and ceremonial seating arrangement.',
        descriptionHi: 'ताजे गेंदे और चमेली की मालाओं, सिल्क कैनोपी और पारंपरिक बैठने की व्यवस्था के साथ चार स्तंभों वाला विवाह मंडप।',
        price: 9500,
        image: '/src/assets/images/service_mandap_decoration_1797518313237.jpg',
        features: ['4 Decorated Pillars', 'Marigold & Jasmine Garlands', 'Velvet & Silk Canopy', 'Ceremonial Seating Cushions'],
        capacity: 4,
      },
      {
        name: 'Wedding Entry Gate',
        nameHi: 'शाही स्वागत द्वार (एंट्री गेट)',
        category: 'Entry Gate',
        description: 'Grand welcome arch entry gate dressed with crimson floral garlands, golden drapes, hanging lanterns, and ceremonial pathway lamps.',
        descriptionHi: 'लाल गुलाब और गेंदे की मालाओं, सुनहरे कपड़ों और पारंपरिक लालटेन के साथ भव्य स्वागत द्वार।',
        price: 6500,
        image: '/src/assets/images/service_entry_gate_1797518313300.jpg',
        features: ['Grand Arch Structure', 'Fresh Floral Top & Pillars', 'Brass Hanging Lanterns', 'Welcome Pathway Lighting'],
        capacity: 4,
      },
      {
        name: 'Flower Decoration',
        nameHi: 'ताजे फूलों की सजावट',
        category: 'Flower Decoration',
        description: 'Fresh marigold, rose, and orchid floral decoration for home entrance, bride/groom room, car decoration, and ceremony corners.',
        descriptionHi: 'घर के प्रवेश द्वार, मंडप, सेहरा और शादी की कार के लिए ताजे गेंदे व गुलाब के फूलों की सजावट।',
        price: 5500,
        image: '/src/assets/images/service_mandap_decoration_1797518313237.jpg',
        features: ['Fresh Marigold & Roses', 'Home Entrance Toran', 'Car Floral Decoration', 'Stage & Pillar Garlands'],
        capacity: 6,
      },
      {
        name: 'Chairs, Tables & Banquet Seating',
        nameHi: 'कुर्सी, टेबल और डाइनिंग व्यवस्था',
        category: 'Chairs and Tables',
        description: 'Clean covered chairs with maroon sashes, round and rectangular buffet tables, crisp table linens, and covered dining seating.',
        descriptionHi: 'मैरून रिबन वाले कवरयुक्त सोफा व कुर्सियां, बफे टेबल, साफ टेबल क्लॉथ और मेहमानों के बैठने की पूरी व्यवस्था।',
        price: 7000,
        image: '/src/assets/images/service_banquet_seating_1797518314043.jpg',
        features: ['200+ Covered Chairs', 'Buffet & Round Dining Tables', 'Clean Table Linens', 'VIP Sofa Seating'],
        capacity: 5,
      },
      {
        name: 'Birthday & Event Decoration',
        nameHi: 'जन्मदिन और विशेष कार्यक्रम सजावट',
        category: 'Birthday Decoration',
        description: 'Custom backdrop, thematic balloon and floral arches, warm fairy lighting, and seating setup for birthdays, engagements, and anniversaries.',
        descriptionHi: 'जन्मदिन, सगाई और सालगिरह के लिए थीम बैकड्रॉप, फूल व गुब्बारे की सजावट और लाइटिंग व्यवस्था।',
        price: 4500,
        image: '/src/assets/images/service_entry_gate_1797518313300.jpg',
        features: ['Custom Backdrop Stand', 'Balloon & Floral Arch', 'Warm Fairy Lights', 'Cake Table Setup'],
        capacity: 5,
      },
      {
        name: 'Sound & DJ Setup',
        nameHi: 'साउंड और डीजे सिस्टम',
        category: 'Sound and DJ Setup',
        description: 'High-clarity sound system, wireless microphones for ceremonies, DJ console, and ambient evening music setup.',
        descriptionHi: 'शादी व कार्यक्रम के लिए स्पष्ट साउंड सिस्टम, वायरलेस माइक, डीजे कंसोल और संगीत व्यवस्था।',
        price: 6000,
        image: '/src/assets/images/service_light_decoration_1797518313053.jpg',
        features: ['Dual Top & Bass Speakers', 'Wireless Microphones', 'DJ Console & Operator', 'Ceremony Audio Support'],
        capacity: 4,
      },
    ];

    for (const s of seedServices) {
      insertService.run(
        s.name,
        s.nameHi,
        s.category,
        s.description,
        s.descriptionHi,
        s.price,
        s.image,
        JSON.stringify(s.features),
        s.capacity
      );
    }
  }

  const packagesCount = db.prepare('SELECT COUNT(*) as count FROM packages').get() as {count: number};
  if (packagesCount.count === 0) {
    const insertPkg = db.prepare(`
      INSERT INTO packages (name, nameHi, tier, price, isSamplePrice, description, descriptionHi, includedServiceIds, highlights, image, isActive)
      VALUES (?, ?, ?, ?, 1, ?, ?, ?, ?, ?, 1)
    `);

    insertPkg.run(
      'Basic Package',
      'बेसिक पैकेज',
      'Basic',
      22000,
      'Essential tent, chairs, tables, and lighting arrangement ideal for intimate family gatherings, tilak, or birthday functions.',
      'तिलक, जन्मदिन या छोटे पारिवारिक आयोजनों के लिए आवश्यक टेंट, कुर्सी-टेबल और लाइटिंग पैकेज।',
      JSON.stringify([1, 3, 7]),
      JSON.stringify(['Standard Waterproof Tent (Up to 150 Guests)', '150 Covered Chairs & Buffet Tables', 'Basic House & Tent LED Lighting', 'Sample starting price — adjustable by guest count']),
      '/src/assets/images/service_banquet_seating_1797518314043.jpg'
    );

    insertPkg.run(
      'Standard Package',
      'स्टैंडर्ड वेडिंग पैकेज',
      'Standard',
      45000,
      'Complete wedding tent pandal, Jaimala stage, entry gate, mandap decoration, and full lighting setup for 300+ guests.',
      '300+ मेहमानों के लिए संपूर्ण वेडिंग टेंट पंडाल, जयमाला स्टेज, स्वागत द्वार, मंडप और लाइट डेकोरेशन।',
      JSON.stringify([1, 2, 3, 4, 5, 7]),
      JSON.stringify(['Grand Wedding Tent Pandal (Up to 350 Guests)', 'Designer Jaimala Stage + Maharaja Chairs', 'Traditional Floral Mandap & Entry Gate', 'Complete House & Pandal Lighting', 'Sample starting price — final quote on booking']),
      '/src/assets/images/service_jaimala_stage_1797518311057.jpg'
    );

    insertPkg.run(
      'Premium Package',
      'प्रीमियम शाही पैकेज',
      'Premium',
      75000,
      'Our signature royal wedding experience covering grand pandal, custom floral Jaimala stage, mandap, entry gate, full illumination, banquet seating, and sound setup.',
      'भव्य पंडाल, शाही जयमाला स्टेज, ताजे फूलों का मंडप, स्वागत द्वार, संपूर्ण लाइटिंग, डाइनिंग व साउंड के साथ हमारा प्रीमियम पैकेज।',
      JSON.stringify([1, 2, 3, 4, 5, 6, 7, 9]),
      JSON.stringify(['Royal Pandal with Chandeliers (500+ Guests)', 'Luxury Jaimala Stage & Fresh Flower Mandap', 'Grand Rose Entry Gate & Pathway Lamps', 'Full Venue Illumination + Sound & DJ Setup', 'Sample starting price — customizable by owner']),
      '/src/assets/images/hero_royal_wedding_tent_1797518311732.jpg'
    );
  }

  const galleryCount = db.prepare('SELECT COUNT(*) as count FROM gallery').get() as {count: number};
  if (galleryCount.count === 0) {
    const insertGallery = db.prepare(`
      INSERT INTO gallery (title, titleHi, category, imageUrl, displayOrder, isActive)
      VALUES (?, ?, ?, ?, ?, 1)
    `);
    const items = [
      ['Royal Maroon & Gold Wedding Pandal', 'शाही मैरून व गोल्ड वेडिंग पंडाल', 'Wedding Tent', '/src/assets/images/hero_royal_wedding_tent_1797518311732.jpg', 1],
      ['Carved Golden Jaimala Stage', 'गोल्डन जयमाला स्टेज सजावट', 'Stage Decoration', '/src/assets/images/service_jaimala_stage_1797518311057.jpg', 2],
      ['Evening Facade & Chandelier Lighting', 'संध्या व रात्रि लाइट डेकोरेशन', 'Lighting', '/src/assets/images/service_light_decoration_1797518313053.jpg', 3],
      ['Marigold & Jasmine Wedding Mandap', 'गेंदा व चमेली विवाह मंडप', 'Wedding Decoration', '/src/assets/images/service_mandap_decoration_1797518313237.jpg', 4],
      ['Crimson Rose Welcome Entry Gate', 'शाही पुष्प स्वागत द्वार', 'Wedding Decoration', '/src/assets/images/service_entry_gate_1797518313300.jpg', 5],
      ['Covered Banquet & Dining Tent', 'मेहमान डाइनिंग व सीटिंग व्यवस्था', 'Wedding Tent', '/src/assets/images/service_banquet_seating_1797518314043.jpg', 6],
    ];
    for (const [title, titleHi, category, imageUrl, order] of items) {
      insertGallery.run(title, titleHi, category, imageUrl, order);
    }
  }
}

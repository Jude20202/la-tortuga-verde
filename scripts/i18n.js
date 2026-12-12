/* ==========================================================================
   LA TORTUGA VERDE — BILINGUAL DATA & TRANSLATION ENGINE (ES-FIRST + EN)
   Spanish uses authentic Salvadoran coastal "vos" tone ("recargás el alma",
   "vení", "escapate"). English translates the beach vibe cleanly without
   inflating luxury claims or obscuring honest fees.
   ========================================================================== */

window.LTV_DATA = {
  // Set to /api/v1 after connecting your server. Empty keeps the WhatsApp flow.
  apiRoot: '',
  whatsappNumber: '50373389646',
  gps: '13.1706, -88.0753',
  plusCode: '765H5WCF+7R',

  rooms: [
    {
      id: 'canaleta-2',
      category: 'couples',
      baseEstimate: 45,
      sleeps: 2,
      tag: { es: 'Parejas · Clásica', en: 'Couples · Classic' },
      name: { es: 'Habitación Doble "Canaleta 2"', en: 'Double Room "Canaleta 2"' },
      beds: { es: 'Hasta 2 personas', en: 'Sleeps 2' },
      desc: { es: 'Para dos. Pedí que te confirmen la distribución de las camas.', en: 'For two. Ask reception to confirm the bed layout.' },
      priceLabel: { es: 'Desde $45/noche (2 pers.)', en: 'From $45/night (for 2)' },
      priceNote: { es: '$60 c/ desayuno · +$10 A/C opcional', en: '$60 w/ breakfast · +$10 optional A/C' }
    },
    {
      id: 'canaleta-3',
      category: 'couples',
      baseEstimate: 45,
      sleeps: 2,
      tag: { es: 'Parejas · Frente al Jardín', en: 'Couples · Garden Path' },
      name: { es: 'Habitación Doble "Canaleta 3"', en: 'Double Room "Canaleta 3"' },
      beds: { es: 'Hasta 2 personas', en: 'Sleeps 2' },
      desc: { es: '¿Venís con amigos? Consultá si hay dos dobles disponibles para tus fechas.', en: 'Coming with friends? Ask if two doubles are available for your dates.' },
      priceLabel: { es: 'Desde $45/noche (2 pers.)', en: 'From $45/night (for 2)' },
      priceNote: { es: '$60 c/ desayuno · +$10 A/C opcional', en: '$60 w/ breakfast · +$10 optional A/C' }
    },
    {
      id: 'accessible-pool',
      category: 'accessible',
      baseEstimate: 60,
      sleeps: 3,
      tag: { es: 'Accesible · Vista Piscina', en: 'Accessible · Pool View' },
      name: { es: 'Doble Accesible Vista Piscina', en: 'Double Room Accessible Pool View' },
      beds: { es: 'Vista a la piscina · Hasta 3', en: 'Pool view · Sleeps 3' },
      desc: { es: 'Contanos qué necesitás para moverte con comodidad. Consultá por el carrito Mip Mip para cruzar la arena.', en: 'Let us know what access you need. Ask about the Mip Mip cart for crossing the sand.' },
      priceLabel: { es: 'Desde $60/noche (ref.)', en: 'From $60/night (ref.)' },
      priceNote: { es: 'Confirmá fecha y A/C por WhatsApp', en: 'Confirm exact dates & A/C on WhatsApp' }
    },
    {
      id: 'triple-1br',
      category: 'couples',
      baseEstimate: 60,
      sleeps: 3,
      tag: { es: 'Trío / Surfistas', en: 'Trio / Surfers' },
      name: { es: 'Habitación Triple (1 Dormitorio)', en: 'Triple Room (1 Bedroom)' },
      beds: { es: 'Un dormitorio · Hasta 3', en: 'One bedroom · Sleeps 3' },
      desc: { es: 'Un cuarto para tres. Si traés tablas, preguntanos dónde guardarlas.', en: 'A room for three. Ask where to store your boards.' },
      priceLabel: { es: 'Desde $60/noche (ref.)', en: 'From $60/night (ref.)' },
      priceNote: { es: '+$10 A/C opcional · Desayuno $2.50', en: '+$10 optional A/C · Breakfast $2.50' }
    },
    {
      id: 'canaleta-4',
      category: 'families',
      baseEstimate: 75,
      sleeps: 4,
      tag: { es: 'Cuádruple · Familia', en: 'Quadruple · Family' },
      name: { es: 'Habitación Cuádruple "Canaleta 4"', en: 'Quadruple Room "Canaleta 4"' },
      beds: { es: 'Hasta 4 personas', en: 'Sleeps 4' },
      desc: { es: 'Un cuarto para los cuatro. Confirmá las camas antes de reservar.', en: 'One room for four. Ask us to confirm the beds before you book.' },
      priceLabel: { es: 'Cotizar tarifa directa', en: 'Direct WhatsApp rate' },
      priceNote: { es: 'Preguntá por promos 50% OFF entre semana', en: 'Ask about weekday 50% OFF promos' }
    },
    {
      id: 'canaleta-1',
      category: 'families',
      baseEstimate: 95,
      sleeps: 6,
      tag: { es: 'Familiar · 3 Camas Dobles', en: 'Family · 3 Double Beds' },
      name: { es: 'Habitación Familiar "Canaleta 1"', en: 'Family Room "Canaleta 1"' },
      beds: { es: '3 camas dobles · Hasta 6 personas', en: '3 double beds · Sleeps 6' },
      desc: {
        es: 'Tres camas dobles para quedarse en familia o compartir entre amigos.',
        en: 'Three double beds for a family or a group of friends.'
      },
      priceLabel: { es: 'Cotizar tarifa familiar', en: 'Family direct rate' },
      priceNote: { es: 'Consultá disponibilidad y A/C (+$10/noche)', en: 'Confirm availability & +$10/night A/C' }
    },
    {
      id: 'las-piedras-1',
      category: 'houses',
      baseEstimate: 110,
      sleeps: 6,
      tag: { es: 'Apartamento · Privacidad', en: 'Apartment · Self-Contained' },
      name: { es: 'Apartamento "Las Piedras 1"', en: 'Apartment "Las Piedras 1"' },
      beds: { es: 'Formato apartamento · Hasta 6 personas', en: 'Apartment format · Sleeps 6' },
      desc: {
        es: 'Más espacio y privacidad bajo los cocoteros para quedarte unos días más.',
        en: 'An apartment tucked among coconut palms, with more space for longer stays.'
      },
      priceLabel: { es: 'Desde $90–$130/noche (est.)', en: 'From $90–$130/night (est.)' },
      priceNote: { es: 'Tarifa exacta por fecha vía WhatsApp', en: 'Exact seasonal rate via WhatsApp' }
    },
    {
      id: 'los-mangos-2',
      category: 'houses',
      baseEstimate: 110,
      sleeps: 6,
      tag: { es: 'Apartamento · Sombra de Mangos', en: 'Apartment · Mango Grove' },
      name: { es: 'Apartamento "Los Mangos 2"', en: 'Apartment "Los Mangos 2"' },
      beds: { es: 'Formato apartamento · Hasta 6 personas', en: 'Apartment format · Sleeps 6' },
      desc: {
        es: 'Los árboles de mango le dan sombra al apartamento en las horas de más calor.',
        en: 'Mature mango trees shade the apartment through the hottest part of the day.'
      },
      priceLabel: { es: 'Desde $90–$130/noche (est.)', en: 'From $90–$130/night (est.)' },
      priceNote: { es: 'No talemos árboles: convivís con la naturaleza', en: 'Zero felled trees: immersed in living canopy' }
    },
    {
      id: 'family-multiple',
      category: 'families',
      baseEstimate: 135,
      sleeps: 10,
      tag: { es: 'Grupo Grande · 10 Huéspedes', en: 'Large Crew · Sleeps 10' },
      name: { es: 'Habitación Familiar Camas Múltiples', en: 'Family Room Multiple Beds' },
      beds: { es: 'Múltiples camas · Hasta 10 personas', en: 'Multiple beds · Sleeps up to 10' },
      desc: {
        es: 'Para compartir el cuarto entre todos. Consultá la distribución de las camas antes de reservar.',
        en: 'One shared room for your group. Ask us to confirm the bed layout before booking.'
      },
      priceLabel: { es: 'Cotizar tarifa de grupo', en: 'Group WhatsApp rate' },
      priceNote: { es: 'Confirmá distribución de camas antes de reservar', en: 'Verify exact bed layout before confirming' }
    },
    {
      id: 'family-house-5br',
      category: 'houses',
      baseEstimate: 185,
      sleeps: 16,
      tag: { es: 'Casa Completa · 5 Habitaciones', en: 'Whole Beach House · 5 BR' },
      name: { es: 'Casa Familiar (5 Hab · 8 Camas Dobles)', en: 'Family House (5 BR · 8 Double Beds)' },
      beds: { es: '5 dormitorios · 8 camas dobles · Hasta 16 pers.', en: '5 bedrooms · 8 double beds · Sleeps 16' },
      desc: {
        es: 'Nuestra casa más grande, frente al mar. Cinco dormitorios y ocho camas dobles para reunir a toda la familia.',
        en: 'Our largest beach house has five bedrooms and eight double beds, with space for the whole family.'
      },
      priceLabel: { es: '$100–$225/noche (según temporada)', en: '$100–$225/night (seasonal)' },
      priceNote: { es: 'Dividido entre 10–16 pers.: $12–$20 c/u', en: 'Split across 10–16 guests: $12–$20 pp' }
    }
  ],

  menuCategories: {
    seafood: [
      {
        name: { es: 'Langosta rellena', en: 'Stuffed lobster' },
        desc: { es: 'Langosta fresca de la costa rellena al gratín con arroz, ensalada fresca y limón.', en: 'Fresh local Pacific lobster stuffed and baked, served with rice, crisp salad & lime.' },
        price: '$15–$16'
      },
      {
        name: { es: 'Sopa de mariscos o langosta', en: 'Seafood or lobster soup' },
        desc: { es: 'Receta costeña abundante con mariscos frescos del día comprados a pescadores de El Cuco.', en: 'A rich broth made with the day’s catch from El Cuco.' },
        price: { es: 'Según el día', en: 'Daily market price' }
      },
      {
        name: { es: 'Ceviche de camarón o pescado', en: 'Shrimp or fish ceviche' },
        desc: { es: 'Preparado al momento con limón fresco, cilantro, cebolla morada y tortilla o galleta.', en: 'Made to order with fresh lime, cilantro, red onion, and crisp chips.' },
        price: '$10'
      },
      {
        name: { es: 'Pescado frito o filete a la plancha', en: 'Fried fish or grilled fillet' },
        desc: { es: 'Pescado entero crujiente directo del Pacífico servido bajo las ramadas de palma.', en: 'Crispy whole Pacific fish or grilled fillet served under the thatched beach ramadas.' },
        price: '$10–$14'
      },
      {
        name: { es: 'Pupusas de camarón y langosta', en: 'Shrimp & Lobster Pupusas' },
        desc: { es: 'Nuestra especialidad playera ("Casa de la Pupusa de Langosta") recién salidas de la plancha.', en: 'Signature coastal pupusas ("Casa de la Pupusa de Langosta") hot off the griddle.' },
        price: { es: 'Al momento', en: 'To order' }
      }
    ],
    breakfast: [
      {
        name: { es: 'Desayuno típico (7–10 AM)', en: 'Local breakfast (7–10 AM)' },
        desc: { es: 'Huevos al gusto, frijoles molidos, plátano frito, queso fresco y tortillas calientes.', en: 'Eggs to order, refried beans, sweet plantains, local cheese & warm corn tortillas.' },
        price: '$2.50 / pers.'
      },
      {
        name: { es: 'Crepa de chocolate y fruta', en: 'Chocolate and fruit crêpe' },
        desc: { es: 'Dulce favorito de media mañana acompañado de café negro o licuado natural.', en: 'Chocolate, fruit and granola on a warm crêpe. Try it with a coffee or a fruit smoothie.' },
        price: { es: 'De la casa', en: 'House special' }
      },
      {
        name: { es: 'Fruta con yogur y granola', en: 'Fruit, yogurt and granola' },
        desc: { es: 'Papaya, banano, piña y sandía de temporada con granola artesanal y jugo natural.', en: 'Seasonal papaya, banana, pineapple & watermelon with granola and fresh juice.' },
        price: { es: 'De temporada', en: 'Seasonal' }
      },
      {
        name: { es: 'Café en el lobby', en: 'Lobby coffee' },
        desc: { es: 'Café caliente gratis para amanecer viendo las olas antes de salir a surfear o caminar por la playa.', en: 'Free morning coffee for overnight guests before dawn-patrol surf or a walk on the beach.' },
        price: { es: 'Gratis para huéspedes', en: 'Free for guests' }
      }
    ],
    happyhour: [
      {
        name: { es: 'Happy hour · Cócteles 2×1', en: 'Happy hour · 2-for-1 cocktails' },
        desc: { es: 'Cócteles 2x1 en atardecer (~4:30–6:30 PM), cervezas bien frías y música relajada frente al mar.', en: 'Sunset cocktail specials (approx. 4:30–6:30 PM), ice-cold beers & ocean breeze.' },
        price: { es: 'Vie–Dom 4:30–6:30 PM', en: 'Fri–Sun 4:30–6:30 PM' }
      },
      {
        name: { es: 'Pizza al horno', en: 'Oven-baked pizza' },
        desc: { es: 'Nuestra novedad favorita del fin de semana para compartir en familia tras la liberación de tortugas.', en: 'Weekend crowd favorite baked to order — ideal after the 4:30 PM turtle release.' },
        price: { es: 'Fines de semana', en: 'Weekend menu' }
      },
      {
        name: { es: 'Hamburguesa, fajitas y club sándwich', en: 'Burgers, shrimp fajitas and clubs' },
        desc: { es: 'Clásicos accesibles para después de surfear en Playa El Esterón o Las Flores.', en: 'Burgers, fajitas and sandwiches after a morning in the water.' },
        price: '$5–$5.50'
      },
      {
        name: { es: 'Limonada Natural y Licuados Tropicales', en: 'Fresh-Squeezed Lemonade & Tropical Smoothies' },
        desc: { es: 'Bebidas naturales sin conservantes preparadas al momento.', en: 'Real pressed limeade and blended seasonal fruit smoothies.' },
        price: '$1.75+'
      }
    ],
    veg: [
      {
        name: { es: 'Coco helado', en: 'Fresh coconut' },
        desc: { es: 'Cortado de nuestras propias palmeras frente al puesto colorido de flores recicladas.', en: 'Chopped fresh from our own palms at the flower-trimmed coconut stand.' },
        price: '$2.00'
      },
      {
        name: { es: 'Fajitas o tofu a la plancha', en: 'Veggie fajitas or grilled tofu' },
        desc: { es: 'Pedí fajitas vegetarianas o veganas. Las preparamos al momento en el restaurante principal.', en: 'Ask for vegetarian or vegan fajitas made to order in our main kitchen.' },
        price: { es: 'Opción vegana', en: 'Veg / vegan friendly' }
      },
      {
        name: { es: 'Pasta y ensaladas', en: 'Pasta and salads' },
        desc: { es: 'Platos ligeros sin carne ni lácteos bajo pedido para viajeros ecológicos.', en: 'Simple dairy-free / meat-free comfort plates available on request.' },
        price: { es: 'Bajo pedido', en: 'Made to order' }
      },
      {
        name: { es: 'Cosmic Cocina', en: 'Cosmic Cocina' },
        desc: { es: 'Nuestro antiguo café Cosmic Cocina ya no opera por separado. Las opciones veganas viven en el restaurante principal. Pupusas locales de frijol/queso en El Cuco a 4 km.', en: 'Cosmic Cocina is no longer a separate café. The restaurant now serves vegan dishes. For local pupusas, head to El Cuco, 4 km away.' },
        price: { es: '', en: '' }
      }
    ]
  },


};

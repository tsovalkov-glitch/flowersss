/**
 * КОНФИГУРАЦИЯ КАТАЛОГА И ГАЛЕРЕИ
 * Все фотографии автоматически загружаются из папки `photos/`.
 * Поддерживаются любые форматы: .jpeg, .jpg, .png, .webp, .avif, .jfif
 */

const CATEGORIES = [
  { id: 'all', label: 'Все букеты' },
  { id: 'author', label: 'Авторские букеты' },
  { id: 'roses', label: 'Розы' },
  { id: 'peonies', label: 'Пионы' },
  { id: 'tulips', label: 'Тюльпаны' },
  { id: 'boxes', label: 'Композиции в коробках' },
  { id: 'occasion', label: 'Цветы по особому поводу' }
];

const BOUQUETS = [
  {
    id: 'b-1',
    title: 'Дыхание Прованса',
    category: 'author',
    badge: 'Бестселлер',
    price: 8900,
    image: 'photos/bouquet-1.jpeg',
    description: 'Воздушная композиция с садовыми розами Дэвида Остина, эустомой, матиолой и серебристым эвкалиптом.'
  },
  {
    id: 'b-2',
    title: 'Пионовидный шёлк',
    category: 'roses',
    badge: 'Хит сезона',
    price: 11500,
    image: 'photos/bouquet-2.jpeg',
    description: '25 кустовых пионовидных роз сорта Джульетта и Мисти Бабблз в матовой пудровой кальке.'
  },
  {
    id: 'b-3',
    title: 'Сара Бернар',
    category: 'peonies',
    badge: 'Лимитировано',
    price: 14200,
    image: 'photos/bouquet-3.jpeg',
    description: 'Пышные ароматные пионы нежно-розового оттенка с крупными лепестками и шёлковой лентой.'
  },
  {
    id: 'b-4',
    title: 'Утренний Париж',
    category: 'tulips',
    badge: 'Свежий срез',
    price: 5400,
    image: 'photos/bouquet-4.jpeg',
    description: '31 голландский пионовидный тюльпан кремово-сливочного оттенка с лёгким весенним ароматом.'
  },
  {
    id: 'b-5',
    title: 'Нежность облаков',
    category: 'boxes',
    badge: 'В аквабоксе',
    price: 9800,
    image: 'photos/bouquet-5.jpeg',
    description: 'Бархатная шляпная коробка с гортензией, ранункулюсами и французскими розами. Не требует вазы.'
  },
  {
    id: 'b-6',
    title: 'Признание в любви',
    category: 'occasion',
    badge: 'Премиум',
    price: 18500,
    image: 'photos/bouquet-6.jpeg',
    description: 'Роскошный раскидистый букет для самого важного дня: орхидеи цимбидиум, пионы, розы и амариллис.'
  },
  {
    id: 'b-7',
    title: 'Лунный сад',
    category: 'author',
    badge: 'Новинка',
    price: 7600,
    image: 'photos/bouquet-7.jpeg',
    description: 'Минималистичный монохромный букет в молочно-оливковой гамме с белой гортензией и диантусами.'
  },
  {
    id: 'b-8',
    title: 'Бархат Амур',
    category: 'roses',
    badge: 'Классика',
    price: 12900,
    image: 'photos/bouquet-8.jpeg',
    description: 'Эквадорские розы с высоким бокалом глубокого винно-пудрового оттенка и тонким ароматом.'
  },
  {
    id: 'b-9',
    title: 'Шкатулка весны',
    category: 'boxes',
    badge: 'Подарок',
    price: 6900,
    image: 'photos/bouquet-9.jpeg',
    description: 'Изящная композиция в кремовой коробке с кустовыми розами, фрезией и веточками фисташки.'
  }
];

const GALLERY_PHOTOS = [
  { src: 'photos/gallery-1.jpeg', caption: 'Авторская сборка к утренней доставке' },
  { src: 'photos/gallery-2.jpeg', caption: 'Садовые пионовидные розы Остина' },
  { src: 'photos/gallery-3.jpeg', caption: 'Оформление камерного свадебного ужина' },
  { src: 'photos/gallery-4.jpeg', caption: 'Фактура и оттенки сезонной коллекции' },
  { src: 'photos/gallery-5.jpeg', caption: 'Шёлковые ленты ручного окрашивания' }
];
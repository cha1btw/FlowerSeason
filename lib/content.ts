export type InterestValue =
  | "decor"
  | "workshops"
  | "gifts"
  | "flower-bar"
  | "other";

export const siteContent = {
  brand: {
    name: "CHRISTMAS BY FLOWER SEASON",
    shortName: "FLOWER SEASON",
    logoLight: "/brand/logo-white.png",
  },
  seo: {
    title: "Christmas by Flower Season — святкові рішення для бізнесу",
    description:
      "Святкове оформлення, корпоративні подарунки, Christmas workshops і flower bar для команд, клієнтів та подій.",
    ogImage: {
      url: "/media/link-preview-wreath.jpg",
      width: 960,
      height: 1280,
      alt: "Різдвяний вінок зі свічкою та сушеними апельсинами від Flower Season",
    },
  },
  gateway: {
    seo: {
      title: "Flower Season — Christmas 2026 / 27",
      description:
        "Святкове оформлення, подарунки та майстер-класи від Flower Season у Києві. Для бізнесу та для приватних гостей.",
    },
    eyebrow: "SEASON 2026 / 27",
    prompt: "ОБЕРІТЬ НАПРЯМ",
    headline: "Святковий сезон\nвід Flower Season",
    options: [
      {
        id: "business",
        index: "01 / BUSINESS",
        title: "FOR BUSINESS",
        tags: "Оформлення · Подарунки · Workshops",
        focus: "50% 50%",
        description:
          "Святкове оформлення просторів і подій, корпоративні подарунки та майстер-класи для команд.",
        cta: "ПЕРЕЙТИ",
        href: "/business",
        image: "/media/workshops-kit.webp",
        imageAlt: "Фірмові коробки Flower Season для корпоративних майстер-класів",
      },
      {
        id: "individuals",
        index: "02 / PERSONAL",
        title: "FOR YOU",
        tags: "Відкриті майстер-класи · Заявка онлайн",
        focus: "50% 50%",
        description:
          "Різдвяні майстер-класи зі створення віночків та святкових композицій.",
        cta: "ОБРАТИ ДАТУ",
        href: "/workshops",
        image: "/media/workshops-portrait.webp",
        imageAlt: "Учасниця майстер-класу Flower Season з різдвяним вінком",
      },
    ],
  },
  navigation: {
    openLabel: "Відкрити меню",
    closeLabel: "Закрити меню",
    menuLabel: "Головна навігація",
    links: [
      { label: "Decor", href: "#decor" },
      { label: "Workshops", href: "#workshops" },
      { label: "Gifts", href: "#gifts" },
      { label: "Experience", href: "#projects" },
      { label: "For you", href: "/workshops" },
      { label: "Contact", href: "#contact" },
    ],
  },
  hero: {
    eyebrow: "SEASON 2026 / 27",
    title: "CHRISTMAS\nBY FLOWER SEASON",
    subtitle:
      "Створюємо особливу різдвяну атмосферу для вашого бізнесу!",
    cta: "ОБГОВОРИТИ ПРОЄКТ",
    ctaHref: "#contact",
    image: "/media/hero.webp",
    imageAlt: "Різдвяна композиція з ялинових гілок, свічки та сухих цитрусів",
    scrollLabel: "Гортайте вниз",
  },
  create: {
    id: "create",
    index: "02",
    title: "WHAT WE CREATE",
    subtitle:
      "Авторське оформлення просторів і подій, корпоративні майстер-класи та святкові подарунки для команд і партнерів!",
    actionLabel: "ДЕТАЛЬНІШЕ ↓",
    items: [
      {
        number: "01",
        title: "CHRISTMAS DECOR",
        description:
          "Святкове оформлення просторів та подій — від концепції до реалізації.",
        href: "#decor",
        image: "/media/new/photo-1.webp",
        imageAlt: "Червона святкова фотозона",
      },
      {
        number: "02",
        title: "CORPORATE WORKSHOPS",
        description:
          "Різдвяні майстер-класи для команд, клієнтів та гостей ваших подій.",
        href: "#workshops",
        image: "/media/create-workshops.webp",
        imageAlt: "Учасники різдвяного майстер-класу створюють композиції",
      },
      {
        number: "03",
        title: "CORPORATE GIFTS",
        description:
          "Подарунки для команди, клієнтів і партнерів з можливістю персоналізації.",
        href: "#gifts",
        image: "/media/create-gifts.webp",
        imageAlt: "Персоналізований різдвяний подарунковий бокс",
      },
    ],
  },
  decor: {
    id: "decor",
    index: "03",
    title: "CHRISTMAS DECOR",
    subtitle: "Від концепції до готового святкового простору.",
    description:
      "Створюємо Christmas-оформлення для бізнесів, просторів та подій. Розробляємо концепцію, підбираємо флористику й декор, готуємо всі необхідні елементи та беремо на себе реалізацію, монтаж і демонтаж.",
    tags:
      "Офіси · ресторани · магазини · шоуруми · корпоративні події · святкові вечері",
    services: [
      { title: "Оформлення просторів", description: "Святкове оформлення офісів, ресторанів, магазинів та комерційних просторів." },
      { title: "Оформлення подій", description: "Корпоративи, святкові вечері, презентації та особливі події." },
      { title: "Вітрини та фасади", description: "Різдвяні композиції, декор вхідних груп та оформлення вітрин." },
      { title: "Фотозони та welcome-зони", description: "Авторські фотозони та атмосферні зони зустрічі гостей." },
      { title: "Ялинки та інсталяції", description: "Класичні й авторські ялинки, декоративні конструкції та артоб’єкти." },
      { title: "Святкова флористика", description: "Різдвяні вінки, композиції та флористичні акценти для просторів і подій." },
    ],
    cta: "ОБГОВОРИТИ ОФОРМЛЕННЯ",
    interest: "decor" as InterestValue,
    images: [
      { src: "/media/new/photo-1.webp", alt: "Червона святкова фотозона" },
      { src: "/media/new/video-2.mp4", alt: "Різдвяне оформлення, відео 2", type: "video" as const },
      { src: "/media/new/video-3.mp4", alt: "Різдвяне оформлення, відео 3", type: "video" as const },
      { src: "/media/new/video-4.mp4", alt: "Різдвяне оформлення, відео 4", type: "video" as const },
    ],
  },
  workshops: {
    id: "workshops",
    index: "04",
    title: "CORPORATE WORKSHOPS",
    subtitle: "Christmas створений власноруч!",
    description:
      "Організовуємо камерні та масштабні різдвяні майстер-класи для команд і гостей бренду. Ми привозимо матеріали, інструменти та флористів — вам залишається зібратися разом і створити власний святковий об’єкт.",
    details: [
      "Різдвяні вінки та композиції",
      "Формат у вашому офісі або на обраній локації",
      "Повний комплект матеріалів для кожного учасника",
      "Брендинг, подарункове пакування та фотосупровід",
    ],
    note: "Підходить для камерних команд і подій до 100+ гостей.",
    cta: "ОРГАНІЗУВАТИ МАЙСТЕР-КЛАС",
    publicCta: "ЗАПИС НА ВІДКРИТІ МАЙСТЕР-КЛАСИ",
    publicHref: "/workshops",
    interest: "workshops" as InterestValue,
    media: {
      image: "/media/workshops-main.webp",
      imageAlt: "Команда створює різдвяні вінки на майстер-класі",
      detail: "/media/workshops-detail.webp",
      detailAlt: "Робота зі стрічками під час майстер-класу",
      kit: "/media/workshops-kit.webp",
      kitAlt: "Фірмові набори Flower Season для учасників",
      video: "/media/workshop.mp4",
      videoPoster: "/media/workshops-kit.webp",
      videoLabel: "Процес створення різдвяного вінка",
    },
  },
  gifts: {
    id: "gifts",
    index: "05",
    title: "CORPORATE GIFTS",
    subtitle: "Продумані подарунки, які хочеться залишити собі.",
    description:
      "Створюємо святкові бокси й флористичні подарунки для команди, клієнтів і партнерів. Розробляємо композицію під бюджет, додаємо продукцію вашого бренду та персоналізуємо пакування.",
    details: [
      "Тираж від камерної серії до великого корпоративного замовлення",
      "Листівки, стрічки й пакування у стилі вашого бренду",
      "Адресне комплектування та доставка",
    ],
    cta: "ОБГОВОРИТИ ПОДАРУНКИ",
    interest: "gifts" as InterestValue,
    images: [
      {
        src: "/media/gifts-main.webp",
        alt: "Подарунковий бокс з хвоєю, декором і листівкою",
      },
      {
        src: "/media/gifts-grid.webp",
        alt: "Серія персоналізованих корпоративних подарунків",
      },
    ],
  },
  flowerBar: {
    id: "flower-bar",
    index: "06",
    title: "FLOWER BAR",
    subtitle: "",
    description:
      "Створюємо pop-up flower bar, де гості обирають квіти, сезонну хвою та деталі, а наші флористи збирають персональний букет або композицію просто на події. Формат легко інтегрується у запуск, корпоративний вечір чи клієнтський день.",
    details: [
      "Концепція та стилізація зони",
      "Сезонна флористика й матеріали",
      "Команда флористів на локації",
      "Брендоване пакування для гостей",
    ],
    cta: "ХОЧУ FLOWER BAR",
    interest: "flower-bar" as InterestValue,
    media: {
      main: "/media/flower-bar-main.webp",
      mainAlt: "Брендована квіткова композиція для корпоративної події",
      video: "/media/flower-bar.mp4",
      videoPoster: "/media/flower-bar-detail.webp",
      videoLabel: "Квіткові композиції на події",
    },
  },
  projects: {
    id: "projects",
    index: "PROJECTS",
    title: "SELECTED MOMENTS",
    subtitle:
      "Фрагменти реалізованих святкових проєктів, створених для просторів, брендів та команд!",
    items: [
      { title: "CORPORATE DECOR", meta: "Святкова фотозона", image: "/media/new/photo-1.webp", alt: "Червона святкова фотозона" },
      { title: "CORPORATE EVENT", meta: "Святкова подія", video: "/media/new/video-9.mp4", alt: "Корпоративна святкова подія, відео 9" },
      { title: "CORPORATE EVENT", meta: "Святкова подія", video: "/media/new/video-10.mp4", alt: "Корпоративна святкова подія, відео 10" },
      { title: "SPACE DECOR", meta: "Оформлення простору", video: "/media/new/video-11.mp4", alt: "Різдвяне оформлення простору" },
      { title: "SPACE DECOR", meta: "Оформлення простору", video: "/media/new/video-12.mp4", alt: "Різдвяне оформлення простору" },
      { title: "TABLE SETTING", meta: "Святкове сервірування", image: "/media/project-table.webp", alt: "Персоналізоване різдвяне сервірування столу" },
    ],
  },
  contact: {
    id: "contact",
    index: "07",
    title: "LET’S CREATE YOUR CHRISTMAS",
    subtitle:
      "Маєте ідею? Або поки лише мрієте про особливу святкову атмосферу?)\n\nРозкажіть нам трішки про ваші побажання, а ми з радістю допоможемо втілити їх у життя!\n\nЗаповніть коротку форму нижче — і зовсім скоро будемо знайомитися ближче;)",
    image: "/media/contact.webp",
    imageAlt: "Різдвяний вінок у процесі створення",
    fields: {
      name: { label: "Ім’я", placeholder: "Ваше ім’я" },
      company: { label: "Компанія", placeholder: "Назва компанії" },
      contact: {
        label: "Телефон / Telegram",
        placeholder: "+380 або @username",
      },
      interest: {
        label: "Що вас цікавить?",
        placeholder: "Оберіть напрям",
      },
      message: {
        label: "Коротко про ваш запит",
        placeholder: "Формат, дата, кількість гостей або орієнтовний бюджет",
      },
    },
    options: [
      { value: "decor" as InterestValue, label: "Christmas Decor" },
      { value: "workshops" as InterestValue, label: "Corporate Workshop" },
      { value: "gifts" as InterestValue, label: "Corporate Gifts" },
      { value: "flower-bar" as InterestValue, label: "Flower Bar" },
      { value: "other" as InterestValue, label: "Інше" },
    ],
    submit: "НАДІСЛАТИ",
    submitting: "НАДСИЛАЄМО…",
    success: "Дякуємо! Ми зв’яжемося з вами найближчим часом.",
    successDialog: {
      eyebrow: "ЗАЯВКА НАДІСЛАНА",
      title: "Дякуємо за ваш запит.",
      close: "ЗРОЗУМІЛО",
      closeLabel: "Закрити повідомлення про успішне надсилання заявки",
    },
    directPrefix: "Або напишіть нам напряму в Telegram",
    directLabel: "@rudnitskaya_n",
    privacy: "Надсилаючи форму, ви погоджуєтеся на обробку контактних даних.",
  },
  contacts: {
    telegram: {
      label: "Telegram",
      display: "@rudnitskaya_n",
      url: "https://t.me/rudnitskaya_n",
    },
    instagram: {
      label: "Instagram",
      display: "flowerseason.by.ar",
      url: "https://www.instagram.com/flowerseason.by.ar",
    },
    phone: {
      label: "Phone",
      display: "+380 50 311 45 59",
      url: "tel:+380503114559",
    },
  },
  footer: {
    copyright: "© FLOWER SEASON",
    location: "KYIV · UKRAINE",
    backToTop: "НАГОРУ ↑",
  },
  // DRAFT copy for the public booking page: the owner must confirm every claim
  // (what is included, location, duration) before sales open.
  workshopsPage: {
    seo: {
      title: "Новорічні майстер-класи — Flower Season",
      description:
        "Запишіться на різдвяний майстер-клас Flower Season у Києві: оберіть дату, залиште заявку й створіть власний святковий декор.",
    },
    navigation: {
      openLabel: "Відкрити меню",
      closeLabel: "Закрити меню",
      menuLabel: "Навігація",
      links: [
        { label: "About", href: "/workshops#about" },
        { label: "How it works", href: "/workshops#how" },
        { label: "Schedule", href: "/workshops#schedule" },
        { label: "For business", href: "/business" },
      ],
    },
    hero: {
      eyebrow: "NEW YEAR WORKSHOPS 2026 / 27",
      title: "CHRISTMAS\nBY FLOWER SEASON",
      subtitle:
        "Створи своє свято власноруч!\nРіздвяні майстер-класи зі створення віночків та святкових композицій.\nОбирай свою дату та приєднуйся!",
      cta: "ОБРАТИ ДАТУ",
      ctaHref: "#schedule",
      image: "/media/workshops-main.webp",
      imageAlt: "Учасниці створюють різдвяні вінки на майстер-класі",
      nextDate: "НАЙБЛИЖЧА ДАТА",
      seatsLeft: "ЛИШИЛОСЬ",
    },
    about: {
      id: "about",
      index: "01",
      title: "ABOUT",
      subtitle: "Твоє свято, створене власноруч!",
      description:
        "Наші різдвяні майстер-класи — це час для творчості, натхнення та справжньої святкової магії! Разом створюємо особливий різдвяний декор, насолоджуємося атмосферою та забираємо додому не лише власні творіння, а й найтепліші враження!",
      details: [
        "Камерна група",
        "Усі матеріали та інструменти включені",
        "Не потрібен попередній досвід",
      ],
      image: "/media/workshops-detail.webp",
      imageAlt: "Робота зі стрічками під час майстер-класу",
      gallery: [
        {
          src: "/media/workshops-kit.webp",
          alt: "Фірмові коробки Flower Season з матеріалами для майстер-класу",
        },
        {
          src: "/media/create-workshops.webp",
          alt: "Різдвяна композиція, створена на майстер-класі",
        },
      ],
      video: "/media/workshop.mp4",
      videoPoster: "/media/workshops-kit.webp",
      videoLabel: "Процес створення різдвяного вінка",
    },
    how: {
      id: "how",
      index: "02",
      title: "HOW TO JOIN",
      subtitle: "Від вибору дати до готової композиції.",
      steps: [
        {
          number: "01",
          title: "Оберіть дату",
          description:
            "Подивіться розклад, виберіть зручний день і кількість місць.",
        },
        {
          number: "02",
          title: "Залиште заявку",
          description:
            "Залиш заявку без реєстрації. Ми побачимо її в Telegram та особисто зв’яжемося з тобою.",
        },
        {
          number: "03",
          title: "Оплатіть і приходьте",
          description:
            "Ми напишемо в обраний месенджер і підтвердимо бронювання після оплати.",
        },
      ],
    },
    schedule: {
      id: "schedule",
      index: "03",
      title: "SCHEDULE",
      subtitle:
        "Обирай дату й залишай заявку. Ми особисто напишемо тобі в обраний месенджер, а бронювання підтвердимо після оплати.",
      minutesSuffix: "хв",
      seatsLeftSuffix: "залишилось",
      soldOut: "МІСЦЬ НЕМАЄ",
      empty: {
        title: "Найближчих дат поки немає",
        description:
          "Нові дати з’являються регулярно. Напишіть нам у Telegram, і ми повідомимо, коли відкриємо запис.",
        cta: "НАПИСАТИ В TELEGRAM",
      },
      demoLabel: "ПРИКЛАД РОЗКЛАДУ",
      demoNote:
        "Онлайн-запис відкриється найближчим часом. Поки що напишіть нам у Telegram, і ми домовимось про дату.",
      demoCta: "НАПИСАТИ В TELEGRAM",
      loadError:
        "Розклад тимчасово недоступний. Спробуйте оновити сторінку або напишіть нам у Telegram.",
    },
    help: {
      eyebrow: "ЗАЛИШИЛИСЬ ПИТАННЯ?",
      title: "Напишіть нам",
      description:
        "Допоможемо обрати дату або домовимось про окремий формат для компанії.",
      telegram: "TELEGRAM",
      business: "FOR BUSINESS",
      businessHref: "/business",
    },
    form: {
      legend: "Оберіть дату",
      ticket: "ВАША ЗАЯВКА",
      emptySelection: "Оберіть дату зі списку, щоб залишити заявку.",
      selected: "ОБРАНА ДАТА",
      fields: {
        name: { label: "Ім’я", placeholder: "Ваше ім’я" },
        phone: {
          label: "Телефон",
          placeholder: "+380 50 123 45 67",
          hint: "Напишемо вам тут (Telegram, Viber або дзвінок)",
        },
        seats: { label: "Кількість місць" },
      },
      consentPrefix: "Я погоджуюсь з",
      consentPrivacy: "політикою конфіденційності",
      total: "ДО СПЛАТИ",
      submit: "НАДІСЛАТИ ЗАЯВКУ",
      submitting: "НАДСИЛАЄМО…",
      secure: "Платити зараз не потрібно: посилання на оплату надішле студія.",
    },
    errors: {
      invalid: "Перевірте, будь ласка, ім’я, телефон, месенджер і кількість місць.",
      consent: "Щоб продовжити, підтвердь згоду на обробку контактних даних.",
      unavailable: "Ця дата вже недоступна. Оберіть іншу.",
      soldOut: "На жаль, цієї кількості місць не залишилось.",
      seatsLeft: "На цю дату залишилось місць:",
      generic: "Щось пішло не так. Спробуйте ще раз.",
    },
    booking: {
      eyebrow: "ЗАЯВКА НА МАЙСТЕР-КЛАС",
      back: "ДО РОЗКЛАДУ",
      retry: "ОБРАТИ ІНШУ ДАТУ",
      labels: {
        date: "Дата",
        time: "Час",
        seats: "Місць",
        amount: "До сплати",
      },
      views: {
        requested: {
          title: "Заявку отримано.",
          description:
            "Дякуємо! Твоя заявка вже у нас! Зовсім скоро ми особисто напишемо тобі в обраний месенджер, поділимося деталями та інформацією для оплати. До зустрічі на нашій різдвяній творчій зустрічі!",
        },
        paid: {
          title: "Ви записані.",
          description:
            "Оплату отримано, бронювання підтверджено! До зустрічі на майстер-класі!",
        },
        cancelled: {
          title: "Заявку скасовано.",
          description:
            "Майстер-клас у цю дату не відбудеться або запис скасовано. Якщо ви вже платили, студія зв’яжеться з вами щодо повернення коштів. Маєте питання, напишіть нам у Telegram.",
        },
      },
    },
  },
} as const;

export type SiteContent = typeof siteContent;

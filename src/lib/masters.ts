import type { CategoryKey } from "./categories";
import type { Settings } from "./content";
import type { Locale } from "./i18n";

type Localized = { kk: string; ru: string };

type Master = {
  id: string;
  name: Localized;
  specialty: Localized;
  highlight: Localized;
  categories: CategoryKey[];
  /** Lower-case keywords matched against the AI diagnosis (brands, item types). */
  expertise: string[];
  rating: number;
  jobs: number;
  years: number;
  district: string;
  online: boolean;
  verified: boolean;
};

/**
 * DEMO directory. Replace with real, verified masters before public launch —
 * the UI labels these results as demo data while this list is in use.
 */
export const DEMO_MASTERS: Master[] = [
  {
    id: "m-erlan", name: { kk: "Ерлан Б.", ru: "Ерлан Б." },
    specialty: { kk: "Кір жуғыш және ыдыс жуғыш", ru: "Стиральные и посудомоечные машины" },
    highlight: { kk: "Samsung мен LG кір жуғыштарын 40+ рет жөндеген", ru: "Чинил стиральные машины Samsung и LG 40+ раз" },
    categories: ["appliances"], expertise: ["samsung", "lg", "кір жуғыш", "стирал", "washing", "ыдыс жуғыш", "посудомо", "bosch"],
    rating: 4.9, jobs: 312, years: 9, district: "esil", online: true, verified: true,
  },
  {
    id: "m-askar", name: { kk: "Асқар Т.", ru: "Аскар Т." },
    specialty: { kk: "Тоңазытқыш және мұздатқыш", ru: "Холодильники и морозильники" },
    highlight: { kk: "Тоңазытқыштар бойынша 11 жыл тәжірибе", ru: "11 лет опыта с холодильниками" },
    categories: ["appliances"], expertise: ["тоңазытқыш", "мұздатқыш", "холодил", "морозил", "fridge", "atlant", "атлант", "indesit", "beko"],
    rating: 4.8, jobs: 187, years: 11, district: "almaty", online: true, verified: true,
  },
  {
    id: "m-murat", name: { kk: "Мұрат С.", ru: "Мурат С." },
    specialty: { kk: "Шағын техника: шәйнек, шаңсорғыш, Dyson", ru: "Мелкая техника: чайники, пылесосы, Dyson" },
    highlight: { kk: "Dyson шаңсорғыштарын 60+ рет қалпына келтірген", ru: "Восстановил 60+ пылесосов Dyson" },
    categories: ["appliances", "office"], expertise: ["dyson", "шәйнек", "чайник", "шаңсорғыш", "пылесос", "kettle", "vacuum", "philips", "tefal", "фен"],
    rating: 4.7, jobs: 95, years: 6, district: "baikonyr", online: true, verified: true,
  },
  {
    id: "m-dauren", name: { kk: "Дәурен К.", ru: "Даурен К." },
    specialty: { kk: "Кондиционер мен тұрмыстық техника", ru: "Кондиционеры и бытовая техника" },
    highlight: { kk: "Кондиционер мен тоңазытқыш жүйелерінің маманы", ru: "Специалист по кондиционерам и холодильным системам" },
    categories: ["appliances", "office"], expertise: ["кондиционер", "conditioner", "сплит", "тоңазытқыш", "холодил", "микротолқын", "микроволн"],
    rating: 4.8, jobs: 143, years: 8, district: "saryarka", online: true, verified: true,
  },
  {
    id: "m-ruslan", name: { kk: "Руслан Х.", ru: "Руслан Х." },
    specialty: { kk: "Кофе машиналар мен кеңсе техникасы", ru: "Кофемашины и офисная техника" },
    highlight: { kk: "De'Longhi, Philips, Jura кофе машиналарымен жұмыс істейді", ru: "Работает с кофемашинами De'Longhi, Philips, Jura" },
    categories: ["office", "appliances"], expertise: ["кофе", "coffee", "delonghi", "de'longhi", "jura", "saeco", "принтер", "printer"],
    rating: 4.9, jobs: 121, years: 7, district: "esil", online: true, verified: true,
  },
  {
    id: "m-serik", name: { kk: "Серік Ж.", ru: "Серик Ж." },
    specialty: { kk: "Етікші: аяқ киім жөндеу", ru: "Обувщик: ремонт обуви" },
    highlight: { kk: "Табан желімдеу, өкше, найзағай — 20 жыл тәжірибе", ru: "Подошва, каблуки, молнии — 20 лет опыта" },
    categories: ["repair_pickup"], expertise: ["етік", "аяқ киім", "сапог", "обув", "табан", "подошв", "өкше", "каблук", "кроссовк"],
    rating: 4.9, jobs: 640, years: 20, district: "baikonyr", online: true, verified: true,
  },
  {
    id: "m-gulnar", name: { kk: "Гүлнар А.", ru: "Гульнар А." },
    specialty: { kk: "Тігінші: киім түзету", ru: "Швея: ремонт и подгонка одежды" },
    highlight: { kk: "Шалбар қысқарту бір күнде", ru: "Укоротит брюки за один день" },
    categories: ["repair_pickup"], expertise: ["шалбар", "брюк", "көйлек", "плать", "рубаш", "джинс", "қысқарт", "укорот", "найзағай", "молни", "пальто"],
    rating: 4.8, jobs: 410, years: 14, district: "almaty", online: true, verified: true,
  },
  {
    id: "m-baurzhan", name: { kk: "Бауыржан О.", ru: "Бауыржан О." },
    specialty: { kk: "Сантехник", ru: "Сантехник" },
    highlight: { kk: "Бачок, араластырғыш, су ағу — сол күні", ru: "Бачки, смесители, протечки — в тот же день" },
    categories: ["plumbing"], expertise: ["бачок", "унитаз", "әжетхана", "кран", "смесител", "құбыр", "труб", "ағып", "течет", "протеч", "раковин"],
    rating: 4.8, jobs: 276, years: 10, district: "saryarka", online: true, verified: true,
  },
  {
    id: "m-nurlan", name: { kk: "Нұрлан Е.", ru: "Нурлан Е." },
    specialty: { kk: "Сантехник, жылыту жүйесі", ru: "Сантехник, системы отопления" },
    highlight: { kk: "Радиатор мен су жылытқыштардың маманы", ru: "Специалист по радиаторам и водонагревателям" },
    categories: ["plumbing"], expertise: ["радиатор", "батарея", "бойлер", "су жылытқыш", "водонагрев", "құбыр", "труб"],
    rating: 4.7, jobs: 158, years: 12, district: "nura", online: true, verified: true,
  },
  {
    id: "m-timur", name: { kk: "Тимур Қ.", ru: "Тимур К." },
    specialty: { kk: "Электрик", ru: "Электрик" },
    highlight: { kk: "Розетка, жарық, электр щиті", ru: "Розетки, освещение, электрощиты" },
    categories: ["electric"], expertise: ["розетка", "жарық", "свет", "автомат", "щит", "сым", "провод", "люстра"],
    rating: 4.9, jobs: 233, years: 9, district: "esil", online: true, verified: true,
  },
  {
    id: "m-arman", name: { kk: "Арман Д.", ru: "Арман Д." },
    specialty: { kk: "Электрик", ru: "Электрик" },
    highlight: { kk: "Жаңа үйлерге электр монтажы", ru: "Электромонтаж в новостройках" },
    categories: ["electric"], expertise: ["монтаж", "розетка", "свет", "жарық", "провод", "сым"],
    rating: 4.6, jobs: 88, years: 5, district: "nura", online: false, verified: true,
  },
  {
    id: "m-zhanar", name: { kk: "Жанар М. (бригада)", ru: "Жанар М. (бригада)" },
    specialty: { kk: "Клининг: пәтер мен кеңсе", ru: "Клининг: квартиры и офисы" },
    highlight: { kk: "3 адамдық бригада, өз құралдарымен", ru: "Бригада из 3 человек со своим инвентарём" },
    categories: ["cleaning"], expertise: ["тазалау", "уборк", "клининг", "жөндеуден кейін", "после ремонт", "терезе жуу", "мытье окон"],
    rating: 4.8, jobs: 352, years: 6, district: "baikonyr", online: true, verified: true,
  },
];

const roadKm = (a: { lat: number; lng: number }, b: { lat: number; lng: number }) => {
  const rad = (x: number) => (x * Math.PI) / 180;
  const h =
    Math.sin(rad(b.lat - a.lat) / 2) ** 2 +
    Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(rad(b.lng - a.lng) / 2) ** 2;
  const straight = 2 * 6371 * Math.asin(Math.sqrt(h));
  return Math.max(1.2, straight * 1.35); // streets are never a straight line; same-district trips still take ~1 km
};

const roundTo = (value: number, step: number) => Math.max(step, Math.round(value / step) * step);

export type Logistics = {
  car: { minutes: number; cost: number };
  bus: { minutes: number; cost: number };
  courier: { minutes: number; cost: number };
};

export type MatchedMaster = {
  id: string;
  name: string;
  initials: string;
  specialty: string;
  highlight: string;
  rating: number;
  jobs: number;
  years: number;
  verified: boolean;
  online: boolean;
  district: string;
  distanceKm: number;
  etaMinutes: number;
  experienceMatch: boolean;
  logistics: Logistics;
};

export function matchMasters(opts: {
  category: CategoryKey;
  searchText: string;
  districtId: string;
  lang: Locale;
  settings: Settings;
  limit?: number;
}): MatchedMaster[] {
  const { category, searchText, districtId, lang, settings, limit = 3 } = opts;
  const districts = settings.districts;
  const origin = districts.find((d) => d.id === districtId) ?? districts[0];
  const haystack = searchText.toLowerCase();

  return DEMO_MASTERS.filter((m) => m.categories.includes(category))
    .map((m) => {
      const place = districts.find((d) => d.id === m.district) ?? origin;
      const km = roadKm(origin, place);
      const hits = m.expertise.filter((k) => haystack.includes(k)).length;
      const score = (m.online ? 100 : 0) + Math.min(hits, 3) * 25 + m.rating * 8 - km * 2;
      const carMinutes = (km / settings.avgCarSpeedKmh) * 60;
      return {
        score,
        master: {
          id: m.id,
          name: m.name[lang],
          initials: m.name[lang].split(/\s+/).map((p) => p[0]).slice(0, 2).join(""),
          specialty: m.specialty[lang],
          highlight: m.highlight[lang],
          rating: m.rating,
          jobs: m.jobs,
          years: m.years,
          verified: m.verified,
          online: m.online,
          district: place[lang],
          distanceKm: Math.round(km * 10) / 10,
          etaMinutes: roundTo(carMinutes + 12, 5), // + time to finish current task and park
          experienceMatch: hits > 0,
          logistics: {
            car: {
              minutes: roundTo(carMinutes + 5, 5),
              // fuel for driving there and back home
              cost: roundTo(((km * 2) / 100) * settings.fuelLitersPer100km * settings.fuelPricePerLiter, 10),
            },
            bus: {
              minutes: roundTo((km / settings.avgBusSpeedKmh) * 60 + 12, 5), // + walking and waiting
              cost: settings.busFare * 2,
            },
            courier: {
              minutes: roundTo(carMinutes + 30, 5), // courier pickup window
              cost: roundTo(settings.courierBase + settings.courierPerKm * km, 50),
            },
          },
        } satisfies MatchedMaster,
      };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((x) => x.master);
}

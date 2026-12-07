import type { CategoryKey } from "./categories";
import type { Diagnosis } from "./diagnosis-schema";
import type { DiagnoseInput } from "./diagnose";
import type { Locale } from "./i18n";

/**
 * Canned answers used only when no Claude credentials are configured, so the product can be
 * clicked through end to end. The UI marks these results as demo.
 */
type Demo = { match: RegExp; category: CategoryKey; build: (lang: Locale) => Diagnosis };

const t = (lang: Locale, kk: string, ru: string) => (lang === "kk" ? kk : ru);

const demos: Demo[] = [
  {
    match: /шәйнек|чайник|kettle/i,
    category: "appliances",
    build: (l) => ({
      is_service_request: true,
      category: "appliances",
      item: t(l, "Электр шәйнек", "Электрический чайник"),
      brand_model: null,
      summary: t(l, "Шәйнек қосылмаса, көбіне термоажыратқыш немесе қосқыш істен шыққан.", "Если чайник не включается, чаще всего вышел из строя термовыключатель или кнопка."),
      urgency: "low",
      safety_warning: null,
      confidence: "medium",
      causes: [
        { title: t(l, "Термоажыратқыш ақаулы", "Неисправен термовыключатель"), probability: 55, explanation: t(l, "Қызып кетуден қорғайтын бөлшек жиі істен шығады.", "Деталь защиты от перегрева ломается чаще всего.") },
        { title: t(l, "Қосқыш батырма тозған", "Износ кнопки включения"), probability: 30, explanation: t(l, "Батырманың түйіспелері күйіп кетеді.", "Подгорают контакты кнопки.") },
        { title: t(l, "Қыздырғыш элемент күйген", "Сгорел нагревательный элемент"), probability: 15, explanation: t(l, "Бұл жағдайда жөндеу тиімсіз.", "В этом случае ремонт невыгоден.") },
      ],
      diy: {
        possible: true,
        steps: [
          t(l, "Басқа розеткаға қосып көріңіз.", "Попробуйте другую розетку."),
          t(l, "Шәйнек тұғырына дұрыс отырғанын тексеріңіз.", "Проверьте, ровно ли чайник стоит на подставке."),
        ],
        caution: t(l, "Шәйнекті өзіңіз ашпаңыз.", "Не разбирайте чайник сами."),
      },
      price: {
        repair_min_kzt: 3000, repair_max_kzt: 6000, new_min_kzt: 8000, new_max_kzt: 25000,
        verdict: "either",
        verdict_reason: t(l, "Арзан шәйнекті жөндегеннен жаңасын алған тиімді, қымбат модельді жөндеген дұрыс.", "Дешёвый чайник выгоднее заменить, дорогую модель — отремонтировать."),
      },
      service_mode: "pickup",
      photo_requests: [t(l, "Шәйнектің түбіндегі модель жапсырмасы", "Наклейка с моделью на дне чайника")],
      master_brief: {
        headline: t(l, "Шәйнек қосылмайды", "Чайник не включается"),
        checks: [t(l, "Термоажыратқыш", "Термовыключатель"), t(l, "Қосқыш түйіспелері", "Контакты кнопки"), t(l, "Қыздырғыш кедергісі", "Сопротивление ТЭНа")],
        tools: [t(l, "Мультиметр", "Мультиметр"), t(l, "Арнайы бұрағыштар", "Спецотвёртки")],
        parts: [{ name: t(l, "Термоажыратқыш (әмбебап)", "Термовыключатель (универсальный)"), note: t(l, "қор ретінде", "про запас") }],
        time_estimate_min: 30,
        notes: null,
      },
    }),
  },
  {
    match: /етік|аяқ киім|табан|өкше|сапог|обув|подошв|каблук|кроссов/i,
    category: "repair_pickup",
    build: (l) => ({
      is_service_request: true,
      category: "repair_pickup",
      item: t(l, "Қысқы етік", "Зимние сапоги"),
      brand_model: null,
      summary: t(l, "Табанның желімі ажыраған. Желімдеп, тігіп бекітуге болады.", "Отклеилась подошва. Её можно переклеить и прошить."),
      urgency: "medium",
      safety_warning: null,
      confidence: "high",
      causes: [
        { title: t(l, "Табанның желімі ажыраған", "Отклеилась подошва"), probability: 80, explanation: t(l, "Суық пен ылғалдан желім тозады.", "Клей разрушается от мороза и влаги.") },
        { title: t(l, "Табан жарылған", "Трещина подошвы"), probability: 20, explanation: t(l, "Бұл жағдайда табанды ауыстыру керек.", "Тогда подошву нужно менять.") },
      ],
      diy: { possible: false, steps: [], caution: t(l, "Жай желіммен жапсырсаңыз, кейін жөндеу қиындайды.", "Бытовой клей усложнит последующий ремонт.") },
      price: {
        repair_min_kzt: 3000, repair_max_kzt: 7000, new_min_kzt: 25000, new_max_kzt: 60000,
        verdict: "repair",
        verdict_reason: t(l, "Жөндеу жаңа етіктің бағасынан әлдеқайда арзан.", "Ремонт намного дешевле новых сапог."),
      },
      service_mode: "pickup",
      photo_requests: [],
      master_brief: {
        headline: t(l, "Етік табанын желімдеу және тігу", "Переклейка и прошивка подошвы"),
        checks: [t(l, "Табанның тұтастығы", "Целостность подошвы"), t(l, "Ұлтарақ күйі", "Состояние стельки")],
        tools: [t(l, "Пресс", "Пресс"), t(l, "Тігін машинасы", "Швейная машина")],
        parts: [{ name: t(l, "Аяқ киім желімі", "Обувной клей"), note: null }],
        time_estimate_min: 60,
        notes: t(l, "Курьер алып кетеді, ертең қайтарылады.", "Заберёт курьер, вернём завтра."),
      },
    }),
  },
  {
    match: /бачок|унитаз|әжетхана|кран|құбыр|труб|ағып|течет|протеч|смесител|раковин/i,
    category: "plumbing",
    build: (l) => ({
      is_service_request: true,
      category: "plumbing",
      item: t(l, "Әжетхана бачогы", "Бачок унитаза"),
      brand_model: null,
      summary: t(l, "Бачок суды тоқтатпаса, көбіне қалқымалы клапан не ағызу клапанының тығыздағышы тозған.", "Если бачок не перестаёт набирать воду, обычно изношен поплавковый клапан или прокладка сливного клапана."),
      urgency: "medium",
      safety_warning: null,
      confidence: "medium",
      causes: [
        { title: t(l, "Қалқымалы клапан ақаулы", "Неисправен поплавковый клапан"), probability: 50, explanation: t(l, "Су деңгейі жеткенде клапан жабылмайды.", "Клапан не закрывается при нужном уровне воды.") },
        { title: t(l, "Ағызу клапанының тығыздағышы тозған", "Изношена прокладка сливного клапана"), probability: 40, explanation: t(l, "Су үнемі унитазға ағып тұрады.", "Вода постоянно уходит в унитаз.") },
        { title: t(l, "Қалқымалы реттелмеген", "Сбита регулировка поплавка"), probability: 10, explanation: t(l, "Оны өзіңіз реттей аласыз.", "Это можно отрегулировать самому.") },
      ],
      diy: {
        possible: true,
        steps: [
          t(l, "Бачоктың қақпағын ашып, қалқымалыны сәл төмен түсіріңіз.", "Снимите крышку бачка и немного опустите поплавок."),
          t(l, "Ағып тұрса, бачокқа келетін кранды жауып қойыңыз.", "Если течёт — перекройте кран подачи воды в бачок."),
        ],
        caution: null,
      },
      price: {
        repair_min_kzt: 5000, repair_max_kzt: 12000, new_min_kzt: null, new_max_kzt: null,
        verdict: "repair",
        verdict_reason: t(l, "Арматураны ауыстыру жеткілікті.", "Достаточно заменить арматуру."),
      },
      service_mode: "home_visit",
      photo_requests: [t(l, "Бачоктың қақпағы ашық күйдегі іші", "Внутренность бачка со снятой крышкой")],
      master_brief: {
        headline: t(l, "Бачок суды тоқтатпайды", "Бачок не перестаёт набирать воду"),
        checks: [t(l, "Қалқымалы клапан", "Поплавковый клапан"), t(l, "Ағызу клапанының тығыздағышы", "Прокладка сливного клапана")],
        tools: [t(l, "Реттелетін кілт", "Разводной ключ"), t(l, "Шүберек пен леген", "Тряпка и таз")],
        parts: [{ name: t(l, "Бачок арматурасы жиынтығы", "Комплект арматуры для бачка"), note: t(l, "қор ретінде", "про запас") }],
        time_estimate_min: 40,
        notes: null,
      },
    }),
  },
];

const washingMachine = (l: Locale): Diagnosis => ({
  is_service_request: true,
  category: "appliances",
  item: t(l, "Кір жуғыш машина", "Стиральная машина"),
  brand_model: "Samsung WW60",
  summary: t(l, "Машина суды ағызбаса, көбіне ағызу сүзгісі бітелген. Оны өзіңіз тазалай аласыз.", "Если машина не сливает воду, чаще всего засорился сливной фильтр. Его можно почистить самостоятельно."),
  urgency: "medium",
  safety_warning: t(l, "Сүзгіні ашпас бұрын машинаны розеткадан ажыратыңыз.", "Перед тем как открыть фильтр, отключите машину от розетки."),
  confidence: "medium",
  causes: [
    { title: t(l, "Ағызу сүзгісі бітелген", "Засорился сливной фильтр"), probability: 72, explanation: t(l, "Тиын, түйме, жүн сүзгіде тұрып қалады.", "Монеты, пуговицы, ворс застревают в фильтре.") },
    { title: t(l, "Ағызу сорғысы ақаулы", "Неисправен сливной насос"), probability: 21, explanation: t(l, "Сорғы гуілдейді, бірақ су шықпайды.", "Насос гудит, но вода не уходит.") },
    { title: t(l, "Шланг бүгіліп қалған", "Перегнут сливной шланг"), probability: 7, explanation: t(l, "Машинаны жылжытқанда шланг қысылып қалады.", "Шланг пережимается при перемещении машины.") },
  ],
  diy: {
    possible: true,
    steps: [
      t(l, "Машинаны розеткадан ажыратыңыз.", "Отключите машину от розетки."),
      t(l, "Төменгі оң жақтағы қақпақты ашып, астына леген қойыңыз.", "Откройте лючок внизу справа, подставьте таз."),
      t(l, "Сүзгіні сағат тіліне қарсы бұрап шығарып, жуыңыз.", "Выкрутите фильтр против часовой стрелки и промойте."),
      t(l, "Шлангтың бүгілмегенін тексеріңіз.", "Проверьте, не перегнут ли шланг."),
    ],
    caution: t(l, "Су ыстық болуы мүмкін, абай болыңыз.", "Вода может быть горячей — будьте осторожны."),
  },
  price: {
    repair_min_kzt: 8000, repair_max_kzt: 15000, new_min_kzt: 150000, new_max_kzt: 250000,
    verdict: "repair",
    verdict_reason: t(l, "Жөндеу жаңа машинаның бағасының 10%-ынан да аз.", "Ремонт стоит меньше 10% цены новой машины."),
  },
  service_mode: "home_visit",
  photo_requests: [t(l, "Экрандағы қате коды", "Код ошибки на экране"), t(l, "Модель жазылған жапсырма (есіктің ішінде)", "Наклейка с моделью (внутри дверцы)")],
  master_brief: {
    headline: t(l, "Кір жуғыш суды ағызбайды", "Стиральная машина не сливает воду"),
    checks: [t(l, "Ағызу сүзгісі", "Сливной фильтр"), t(l, "Ағызу сорғысының кедергісі", "Сопротивление сливного насоса"), t(l, "Ағызу шлангы мен патрубок", "Сливной шланг и патрубок")],
    tools: [t(l, "Леген мен шүберек", "Таз и тряпка"), t(l, "Бұрағыштар жиынтығы", "Набор отвёрток"), t(l, "Мультиметр", "Мультиметр")],
    parts: [{ name: t(l, "Ағызу сорғысы (Samsung WW сериясы)", "Сливной насос (серия Samsung WW)"), note: t(l, "қор ретінде", "про запас") }],
    time_estimate_min: 40,
    notes: null,
  },
});

export function demoDiagnosis(input: Pick<DiagnoseInput, "text" | "category" | "lang">): Diagnosis {
  const found =
    demos.find((d) => d.match.test(input.text)) ?? demos.find((d) => d.category === input.category);
  if (found) return found.build(input.lang);
  const base = washingMachine(input.lang);
  // Keep the chosen category so the master list still matches what the user picked.
  return input.category && input.category !== "appliances" ? { ...base, category: input.category } : base;
}

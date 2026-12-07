# maman.ai — MVP

AI сервис: клиент проблеманы суретке түсіреді → AI себебін, бағасын, жөндеу/жаңасын анықтайды → бос маманды ұсынады, маманға бриф (құрал, запчасть) береді.

## Іске қосу

```bash
npm install
cp .env.example .env.local   # ADMIN_PASSWORD, ANTHROPIC_API_KEY толтырыңыз
npm run dev                  # http://localhost:3000/kk
# немесе: npm run build && npm start
```

| Бет | Мақсаты |
|---|---|
| `/kk`, `/ru` | Лендинг (анимациялы телефон + маман дашборды) |
| `/kk/try` | AI диагностика → маман таңдау → өтінім |
| `/admin` | CMS (мәтіндер қаз/рус, баптаулар) + өтінімдер (CSV экспорт) |

## Айнымалылар (.env.local)

- `ANTHROPIC_API_KEY`: Claude API кілті. Онсыз AI **демо режимде** жұмыс істейді (дайын жауаптар). Кілттің орнына `ant auth login` жасауға болады.
- `ADMIN_PASSWORD`: `/admin` құпиясөзі.
- `NEXT_PUBLIC_SITE_URL`: сайттың толық мекенжайы (OG/SEO).
- Қосымша: `MAMAN_MODEL` (әдепкі `claude-opus-5-5`), `MAMAN_DEMO_MODE=1` (AI-ді әрқашан демо), `DATA_DIR` (деректер папкасы, әдепкі `.data`).

## Деректер

- Vercel-де (және `KV_REST_API_URL`/`KV_REST_API_TOKEN` берілсе) барлығы **Upstash Redis**-те сақталады (`maman:leads.json`, `maman:diagnoses/*`, `maman:content-*.json`). Redis Vercel Marketplace арқылы қосылған (`maman-redis`).
- Redis кілттері жоқ болса — `.data/` папкасындағы файлдарға (жергілікті әзірлеу үшін).
- Назар аударыңыз: `vercel env pull` кейін `.env.local` production Redis-ке қосылады, жергілікті тесттер нақты дерекқорға жазады.
- Диагноздар тек мәтін түрінде сақталады, фотолар сақталмайды.
- Rate limit жадта сақталады (әр инстансқа бөлек).
- Мамандар тізімі (`src/lib/masters.ts`) демо деректер: іске қосар алдында нақты, тексерілген мамандармен ауыстырыңыз.

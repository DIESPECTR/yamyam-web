---
SECTION_ID: plans.yamyam-migration
TYPE: note
---

# 🍠 KHRUM → YAMYAM: English Migration Plan

**Brand:** ХРУМ → **YamYam**  
**Tagline idea:** "Snap. Track. Crunch." or "AI Calorie Tracker"  
**Status:** 🔴 Not Started  

---

## Phase 0: Project Setup
- [ ] **0.1** Copy `.temp/khrum/*` → project root (preserve structure)
- [ ] **0.2** Verify project builds & runs locally (`npm run dev` + `python main.py`)
- [ ] **0.3** Create `.env.example` with required vars (ANTHROPIC_API_KEY, DATABASE_URL, BOT_TOKEN)

---

## Phase 1: Frontend — Brand & UI Text (React/JSX)

### 1.1 Brand Name Replacement
| File | What | RU → EN |
|------|------|---------|
| `frontend/src/components/screens/IntroSlides.jsx` | Title on slide 0 | `ХРУМ` → `YAMYAM` |
| `frontend/src/components/screens/IntroSlides.jsx` | Subtitle slide 0 | `Твой удобный трекер калорий` → `Your AI Calorie Tracker` |
| `frontend/src/components/screens/ScreenToday.jsx` | Header logo text | `ХРУМ` → `YAMYAM` |
| `frontend/src/components/screens/ScreenOnboarding.jsx` | Title | `ХРУМ` → `YAMYAM` |
| `frontend/index.html` | `<title>` tag | `Хрум` → `YamYam` |
| `frontend/src/App.jsx` | localStorage keys | `khrum_profile`, `khrum_meals` → `yamyam_profile`, `yamyam_meals` |

### 1.2 IntroSlides.jsx — Onboarding Slides
| Slide | RU | EN |
|-------|----|----|
| 0 title | `ХРУМ` | `YAMYAM` |
| 0 subtitle | `Твой удобный трекер калорий` | `Your AI Calorie Tracker` |
| 0 text | `Больше никаких сложных таблиц. Просто ешь, фоткай и худей.` | `No more complicated spreadsheets. Just eat, snap, and stay on track.` |
| 1 title | `AI всё посчитает` | `AI Does the Math` |
| 1 subtitle | `Просто сфоткай тарелку` | `Just snap your plate` |
| 1 text | `Больше не нужно гуглить калорийность...` | `No more googling calories. Our AI recognizes food from photos and saves you time for life.` |
| 2 title | `Все под рукой` | `All in One Place` |
| 2 subtitle | `Графики, История, Стиль` | `Charts, History, Style` |
| 2 text | `Следи за прогрессом красиво...` | `Track your progress beautifully. Clean design, dark theme, zero clutter.` |
| Button last | `Начать` | `Get Started` |
| Button other | `Далее` | `Next` |

### 1.3 ScreenOnboarding.jsx — Profile Setup
| Element | RU | EN |
|---------|----|----|
| Subtitle | `Настройка профиля` | `Profile Setup` |
| Input: Name | `Имя` / `Твое имя` | `Name` / `Your name` |
| Input: Weight | `Вес (кг)` | `Weight (kg)` |
| Input: Height | `Рост (см)` | `Height (cm)` |
| Select: Gender | `Пол` / `М` / `Ж` | `Gender` / `M` / `F` |
| Select: Goal | `Цель` / `Похудеть` / `Набрать` | `Goal` / `Lose weight` / `Gain weight` |
| Select: Protein | `Норма белка` / `Обычная (1г/кг)` / `Активная (1.6г/кг)` / `Набор массы (2г/кг)` | `Protein target` / `Standard (1g/kg)` / `Active (1.6g/kg)` / `Muscle gain (2g/kg)` |
| Input: Target weight | `Целевой вес (кг)` / `Например: 65` | `Target weight (kg)` / `e.g. 65` |
| Input: Target date | `К какой дате?` | `By when?` |
| Button | `Готово` | `Done` |
| Warning title | `Данные не заполнены` | `Missing Data` |
| Warning text | `Без веса и роста мы не сможем...` | `Without weight and height we can't accurately calculate your calorie target. We'll use average values, but results may be inaccurate.` |
| Warning buttons | `Заполнить` / `Продолжить` | `Fill in` / `Continue anyway` |

### 1.4 ScreenToday.jsx — Main Screen
| Element | RU | EN |
|---------|----|----|
| Greeting | `Привет, {name}!` | `Hey, {name}!` |
| Default name | `Чемпион` | `Champ` |
| Date locale | `ru-RU` | `en-US` |
| Meal buttons | `Завтрак/Обед/Ужин/Перекус` | `Breakfast/Lunch/Dinner/Snack` |
| Add label | `Добавить` | `Add` |
| Summary | `Итого за день` | `Today's Total` |

### 1.5 ScreenRation.jsx — Nutrition Screen
| Element | RU | EN |
|---------|----|----|
| Title | `Рацион` | `Nutrition` |
| Macro: Белок | `Белок` | `Protein` |
| Macro: Жиры | `Жиры` | `Fats` |
| Macro: Углев | `Углев` | `Carbs` |
| Protein label | `1г/кг × {weight}кг` | `1g/kg × {weight}kg` |
| Fat label | `25% калорий` | `25% of calories` |
| Carb label | `остаток` | `remaining` |
| Empty state | `Сегодня пока пусто` | `Nothing logged yet` |
| Empty hint | `Добавь первый приём пищи...` | `Add your first meal to start tracking macros` |
| Empty CTA | `Нажми + на главной` | `Tap + on the home screen` |

### 1.6 ScreenCalendar.jsx — History Screen
| Element | RU | EN |
|---------|----|----|
| Month locale | `ru-RU` | `en-US` |
| Streak text | `{n} дней подряд в норме!` | `{n} day streak on target!` |
| Day names | `Пн,Вт,Ср,Чт,Пт,Сб,Вс` | `Mon,Tue,Wed,Thu,Fri,Sat,Sun` |
| Stats: avg | `Среднее/день` / `ккал` | `Avg/day` / `kcal` |
| Stats: trend | `Тренд веса` / `кг` | `Weight trend` / `kg` |
| Day detail: total | `Всего калорий:` / `ккал` | `Total calories:` / `kcal` |
| Day detail: weight | `Вес:` / `кг` | `Weight:` / `kg` |
| Day detail: meals | `Приёмы пищи` | `Meals` |
| Macro short | `Б{p} Ж{f} У{c}` | `P{p} F{f} C{c}` |
| No records | `Нет записей` | `No entries` |

### 1.7 PreUploadModal.jsx — Add Food
| Element | RU | EN |
|---------|----|----|
| Title: default | `Добавить еду` | `Add Food` |
| Title: text | `Ввести текстом` | `Type It In` |
| Title: photo | `Добавить фото` | `Add Photo` |
| Subtitle: default | `Выбери способ` | `Choose method` |
| Subtitle: text | `Опиши что съел` | `Describe what you ate` |
| Subtitle: photo | `Сфоткай еду` | `Snap your food` |
| Photo button | `📷 Сделать фото` / `AI распознает еду по фотографии` | `📷 Take a Photo` / `AI recognizes food from photos` |
| Text button | `✏️ Ввести текстом` / `Напиши что съел, AI посчитает` | `✏️ Type It In` / `Describe what you ate, AI calculates` |
| Label: clarify | `Уточнение (опционально)` | `Clarification (optional)` |
| Label: what | `Что кушаем?` | `What did you eat?` |
| Placeholder: photo | `Например: это индейка, не курица` | `e.g. it's turkey, not chicken` |
| Placeholder: text | `Например: 2 банана и кофе` | `e.g. 2 bananas and coffee` |
| Weight label | `Вес (г) — если знаешь` | `Weight (g) — if you know` |
| Portion label | `Размер порции` | `Portion size` |
| Portion S | `С кулак` | `Fist-sized` |
| Portion M | `С ладонь` | `Palm-sized` |
| Portion L | `Две ладони` | `Two palms` |
| Analyze btn | `Определить` | `Analyze` |
| Cancel | `Отмена` | `Cancel` |

### 1.8 AnalysisModal.jsx — AI Results
| Element | RU | EN |
|---------|----|----|
| Loader messages | `Смотрю на фото...` / `Определяю продукты...` / `Считаю калории...` / `Оцениваю порцию...` / `Рассчитываю БЖУ...` / `Почти готово!` | `Scanning photo...` / `Identifying foods...` / `Counting calories...` / `Estimating portion...` / `Calculating macros...` / `Almost done!` |
| Confidence | `Высокая/Средняя/Низкая точность` | `High/Medium/Low confidence` |
| Error title | `Ошибка` | `Error` |
| Error buttons | `Назад` / `Повторить` | `Back` / `Retry` |
| Not food title | `Это не еда?` | `Not food?` |
| Not food input | `Что это на самом деле?` / `Например: Йогурт` | `What is it actually?` / `e.g. Yogurt` |
| Retry btn | `Попробовать снова` | `Try again` |
| Manual btn | `Ввести вручную` | `Enter manually` |
| Retake btn | `Перефоткать` | `Retake photo` |
| AI disclaimer | `AI может ошибаться. Проверьте данные...` | `AI can make mistakes. Review the data and correct if needed.` |
| Product label | `Продукт` | `Food` |
| Recalculate | `Это другое блюдо? Пересчитать КБЖУ` | `Wrong food? Recalculate macros` |
| Portion label | `Порция` | `Portion` |
| Calories label | `Калории` / `ккал` | `Calories` / `kcal` |
| Macros | `Белки` / `Жиры` / `Углеводы` / `г` | `Protein` / `Fats` / `Carbs` / `g` |
| Feedback btn | `🤔 Данные неточные? Сообщить` | `🤔 Data inaccurate? Report` |
| Feedback confirm | `Отправить отзыв о неточности AI?` | `Report AI inaccuracy?` |
| Feedback thanks | `Спасибо за отзыв! Мы улучшим AI.` | `Thanks for the feedback! We'll improve the AI.` |
| Save btn | `Добавить` | `Add` |
| Cancel btn | `Отмена` | `Cancel` |

### 1.9 SettingsModal.jsx
| Element | RU | EN |
|---------|----|----|
| Title | `Настройки` | `Settings` |
| Subtitle | `Твой профиль` | `Your Profile` |
| All labels | Same as Onboarding (1.3) | Same as Onboarding (1.3) |
| Protein hints | `Для обычного образа жизни` / `Для активных тренировок` / `Для набора мышечной массы` | `For everyday lifestyle` / `For active training` / `For muscle building` |
| Save btn | `Сохранить` | `Save` |

### 1.10 WeighInModal.jsx
| Element | RU | EN |
|---------|----|----|
| Title | `Чек-ин` | `Check-in` |
| Subtitle | `Прошла неделя. Давай проверим прогресс...` | `It's been a week. Let's check your progress and adjust.` |
| Weight label | `Твой текущий вес` / `кг` | `Your current weight` / `kg` |
| Update btn | `Обновить` | `Update` |
| Remind btn | `Напомнить позже` | `Remind me later` |
| Done title | `Готово!` | `Done!` |
| Lost weight | `Ты скинул {n} кг! Красавчик!` | `You lost {n} kg! Awesome!` |
| Gained weight | `Набрал {n} кг. Идем к цели!` | `Gained {n} kg. On track!` |
| Stable | `Вес стабилен. Так держать!` | `Weight stable. Keep it up!` |
| Old target | `Старая цель` / `ккал` | `Old target` / `kcal` |
| New target | `Новая цель` / `ккал` | `New target` / `kcal` |
| Continue btn | `Погнали дальше` | `Let's go!` |

### 1.11 MealDetailModal.jsx
| Element | RU | EN |
|---------|----|----|
| Macros | `Белки` / `Жиры` / `Угл` | `Protein` / `Fats` / `Carbs` |
| Energy | `Энергия` / `ккал` | `Energy` / `kcal` |
| Edit btn | `Изменить` | `Edit` |
| Delete btn | `Удалить` | `Delete` |
| Save btn | `Сохранить` | `Save` |
| Cancel btn | `Отмена` | `Cancel` |
| Close btn | `Закрыть` | `Close` |

### 1.12 CalorieProgress.jsx
| Element | RU | EN |
|---------|----|----|
| Remaining | `Осталось {n}` | `{n} left` |
| Exceeded | `Превышено на {n}` | `Over by {n}` |
| Target | `из {n} ккал` | `of {n} kcal` |

### 1.13 Bottom Navigation (App.jsx)
| Tab | RU | EN |
|-----|----|----|
| Today | `Сегодня` | `Today` |
| Ration | `Рацион` | `Nutrition` |
| History | `История` | `History` |

### 1.14 constants.js — Translations & Quotes
| Item | Action |
|------|--------|
| `MEAL_TRANSLATIONS` | Remove (no longer needed — use English keys directly) |
| `MOTIVATION_QUOTES` | Replace all 15 Russian quotes with English equivalents |

### 1.15 App.jsx — Error Messages & Toasts
| RU | EN |
|----|-----|
| `Не удалось сохранить вес. Попробуй позже.` | `Failed to save weight. Try again later.` |
| `⚙️ Настройки сохранены` | `⚙️ Settings saved` |
| `🗑️ {name} удалена` | `🗑️ {name} deleted` |
| `✅ {name} — {cal} ккал` | `✅ {name} — {cal} kcal` |
| `Сервер долго думает...` | `Server is taking too long. Try again!` |
| `Подписка истекла...` | `Subscription expired. Please renew.` |
| `Ошибка сервера (...)` | `Server error (...)` |
| `Ошибка соединения: ...` | `Connection error: ...` |
| `Моя еда` / `Ручной ввод` | `My food` / `Manual entry` |
| `Запись` (fallback) | `Entry` |

---

## Phase 2: Backend — API & AI Prompts (Python)

### 2.1 main.py — API Responses & Messages
| Location | RU | EN |
|----------|----|----|
| FastAPI title | `Khrum API` | `YamYam API` |
| Rate limit 429 | `Слишком много запросов. Попробуйте позже.` | `Too many requests. Please try later.` |
| Feedback response | `Спасибо за обратную связь!` | `Thanks for the feedback!` |
| Bot /start | `Привет, {name}! 👋 Я помогу тебе считать калории...` | `Hey, {name}! 👋 I'll help you track calories. Just send me a food photo 📸.` |
| Bot photo status | `⏳ Смотрю на еду... (анализ AI)` | `⏳ Analyzing your food... (AI)` |
| Bot error: no AI | `❌ Ошибка: AI сервис не подключен.` | `❌ Error: AI service not connected.` |
| Bot reply macros | `🥩 Б: {p}г \| 🥑 Ж: {f}г \| 🍞 У: {c}г` | `🥩 P: {p}g \| 🥑 F: {f}g \| 🍞 C: {c}g` |
| Bot reply saved | `✅ Сохранено в дневник` | `✅ Saved to diary` |
| Bot error generic | `❌ Произошла ошибка: {e}` | `❌ An error occurred: {e}` |
| Streak messages | `🏆 Легенда! Месяц подряд!` etc. | `🏆 Legend! A whole month!` etc. |

### 2.2 claude_client.py — AI Prompts (CRITICAL)
| Section | Change |
|---------|--------|
| System prompt | Change `'Khrum'` → `'YamYam'` |
| Language directive | `ALL OUTPUT MUST BE IN RUSSIAN` → `ALL OUTPUT MUST BE IN ENGLISH` |
| Goal advice examples | Translate all Russian advice templates to English |
| food_name examples | `Гречка с куриной грудкой` → `Buckwheat with chicken breast` |
| JSON field examples | All Russian food names → English |
| Branded products section | Remove/adapt Russian-specific brands (Exponenta, Простоквашино etc.) — replace with international brands or make generic |
| Turkey vs Chicken section | Translate, remove Russian-specific terms (индейка/курица) |
| Dry grains section | Translate, remove Russian measurement terms (пакет, пачка, горсть) |
| Error messages | `Не распознано` → `Not recognized`, `Это не похоже на еду` → `This doesn't look like food` |
| All `TEMP DEBUG` prints | Clean up or keep as-is (English already) |

### 2.3 models.py
- No text changes needed (field names are already English)

### 2.4 seed_branded_products.py / seed_products.py / seed_healthy.py
| Action | Detail |
|--------|--------|
| Review product names | Translate Russian product names or replace with international equivalents |
| Unit default | `шт` → `pcs` or `unit` |
| Aliases | Update Russian aliases to English |

### 2.5 CORS / Config
| Item | Change |
|------|--------|
| `ALLOWED_ORIGINS` | Update Railway URLs if deploying under new name |
| `render.yaml` | Update service names if needed |
| `Procfile` | Review (likely no changes) |

---

## Phase 3: Assets & Branding

### 3.1 Images (DELEGATE TO LUMI)
| Asset | Action |
|-------|--------|
| `assets/avatar_khrum.png` | Rename → `avatar_yamyam.png`, possibly redesign |
| `frontend/public/assets/hero_logo.png` | Update with YamYam branding |
| `frontend/public/assets/onboarding_ai.png` | Review — likely OK as-is |
| `frontend/public/assets/onboarding_stats.png` | Review — likely OK as-is |
| `frontend/dist/assets/*` | Will be regenerated on build |

### 3.2 Meta / Config Files
| File | Change |
|------|--------|
| `frontend/package.json` | `name: "khrum-frontend"` → `"yamyam-frontend"` |
| `frontend/index.html` | `<title>` → `YamYam` |
| `render.yaml` | Service names |
| `runtime.txt` | No change |

---

## Phase 4: Code Cleanup & Quality

- [ ] **4.1** Search & replace all remaining `khrum` / `Khrum` / `ХРУМ` / `Хрум` references
- [ ] **4.2** Search for any remaining Cyrillic text in `.jsx` / `.js` / `.py` files
- [ ] **4.3** Remove `TEMP DEBUG` prints from `claude_client.py` and `main.py`
- [ ] **4.4** Update `frontend/src/utils/analytics.js` — event names if needed
- [ ] **4.5** Test full flow: onboarding → add meal (photo + text) → view ration → calendar → settings → weigh-in

---

## Phase 5: Deployment Prep

- [ ] **5.1** Update `.env.example`
- [ ] **5.2** Update README with English docs
- [ ] **5.3** Build frontend (`npm run build`)
- [ ] **5.4** Test backend locally
- [ ] **5.5** Deploy & verify

---

## Execution Order (Recommended)

1. **Phase 0** — Copy files, verify build ✅
2. **Phase 1.14** — constants.js (foundation for all screens)
3. **Phase 1.1** — Brand name swap (global)
4. **Phase 1.2–1.13** — All screens & modals (one by one)
5. **Phase 1.15** — App.jsx error messages
6. **Phase 2.2** — Claude prompts (most critical backend change)
7. **Phase 2.1** — API messages
8. **Phase 2.4** — Seed data
9. **Phase 3** — Assets (delegate to Lumi)
10. **Phase 4** — Cleanup & grep for remaining Russian
11. **Phase 5** — Deploy

---

## Files Inventory (Complete)

### Frontend (17 files with Russian text):
1. `frontend/index.html`
2. `frontend/src/App.jsx`
3. `frontend/src/components/screens/IntroSlides.jsx`
4. `frontend/src/components/screens/ScreenOnboarding.jsx`
5. `frontend/src/components/screens/ScreenToday.jsx`
6. `frontend/src/components/screens/ScreenRation.jsx`
7. `frontend/src/components/screens/ScreenCalendar.jsx`
8. `frontend/src/components/modals/AnalysisModal.jsx`
9. `frontend/src/components/modals/PreUploadModal.jsx`
10. `frontend/src/components/modals/SettingsModal.jsx`
11. `frontend/src/components/modals/WeighInModal.jsx`
12. `frontend/src/components/shared/MealDetailModal.jsx`
13. `frontend/src/components/shared/CalorieProgress.jsx`
14. `frontend/src/components/shared/MacroDonut.jsx` (check for text)
15. `frontend/src/components/shared/GraphSVG.jsx` (check for text)
16. `frontend/src/utils/constants.js`
17. `frontend/src/utils/icons.jsx` (check for text)

### Backend (4 files with Russian text):
1. `main.py`
2. `claude_client.py`
3. `seed_branded_products.py`
4. `seed_products.py`

### Config (no Russian, but rename needed):
1. `frontend/package.json`
2. `render.yaml`
3. `Procfile`

---

**Total estimated changes: ~400+ string replacements across 21 files**  
**Risk areas: Claude prompt (must be precise), localStorage keys (migration), branded products DB**

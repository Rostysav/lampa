# Lampa UA

Клієнтський плагін для [Lampa](https://github.com/yumata/lampa-source), який допомагає знаходити фільми та серіали, доступні в Україні, з акцентом на **українську аудіодоріжку** (не лише субтитри).

- Без бекенду, VPS і бази даних
- Один статичний файл `dist/lampa-ua.js`
- Встановлення в Lampa одним URL (GitHub Pages)
- Навігація під Android TV / пульт

## Що вміє плагін

- Головний екран Lampa UA
- Популярні фільми / серіали (TMDB)
- Пошук (debounced, захист від застарілих відповідей)
- Секція української аудіодоріжки (лише з підтвердженим джерелом)
- Секція «Доступно в Україні» (TMDB Watch Providers, region `UA`)
- Картка деталей зі статусом аудіо, джерелом і провайдерами UA
- Налаштування TMDB API ключа

## Важливо про український дубляж

Плагін **ніколи** не робить висновок про дубляж з:

- української назви чи опису
- країни походження
- українських субтитрів
- факту доступності у стрімінгу в Україні

Статуси:

| Статус | Значення |
|---|---|
| `VERIFIED_UKRAINIAN_DUBBING` | Дубляж підтверджено надійним джерелом |
| `UKRAINIAN_AUDIO_AVAILABLE` | Є заявлена українська аудіодоріжка (нижчий рівень довіри / оригінал) |
| `UKRAINIAN_SUBTITLES_ONLY` | Підтверджено лише субтитри |
| `AUDIO_LANGUAGE_UNKNOWN` | Немає надійних даних |
| `UKRAINIAN_AUDIO_NOT_AVAILABLE` | Надійне джерело підтверджує відсутність UA-аудіо |

Поточні джерела:

1. **Кураторський каталог** у плагіні (`src/services/curated-catalog.js`)
2. **TMDB `original_language=uk`** → українськомовний оригінал (не «дубляж іноземного фільму»)

Офіційних публічних API MEGOGO / SWEET.TV / Kyivstar TV / Takflix для перевірки аудіодоріжок **не підтверджено**. Неофіційні / приватні API та витяг стрімів **не використовуються**.

## Отримання TMDB API ключа

1. Зареєструйтесь на [The Movie Database](https://www.themoviedb.org/)
2. Відкрийте [API Settings](https://www.themoviedb.org/settings/api)
3. Запросіть API Key (v3 auth)
4. Скопіюйте ключ

Ключ зберігається лише локально в Lampa (`Lampa.Storage`). У клієнтському плагіні ключ не є секретом сервера.

## Встановлення в Lampa (для користувача)

1. Відкрийте Lampa
2. **Налаштування → Розширення / Плагіни**
3. Додайте URL плагіна, наприклад:

```text
https://USERNAME.github.io/REPOSITORY/dist/lampa-ua.js
```

4. Встановіть / увімкніть плагін
5. **Налаштування → Lampa UA → TMDB API ключ**
6. Відкрийте пункт меню **Lampa UA**

Оновлення: залиште той самий URL. Після деплою нової версії на GitHub Pages перезавантажте Lampa / плагіни.

## Розробка

### Структура

```text
lampa-ua/
  src/
    core/          # plugin, api, storage, router
    services/      # tmdb, providers, language-verification, curated-catalog
    components/    # home, catalog, search, details, settings, cards
    styles/        # main.css
    utils/         # dom, escaping, compatibility
    config.js
    index.js
  dist/lampa-ua.js
  tests/
  scripts/build.js
```

### Збірка

Потрібен Node.js 18+ лише для розробки.

```bash
cd lampa-ua
npm install
npm run build
```

Результат: `dist/lampa-ua.js` (standalone, без Node у runtime).

### Перевірки

```bash
npm run check
```

Або окремо:

```bash
npm run build
npm run validate
npm run lint
npm run test
```

### Що покривають автотести

- Парсинг TMDB відповідей / відсутні метадані / invalid payload
- Пошук з порожнім запитом + debounce
- Класифікація статусів аудіо
- HTML escaping
- Валідація URL
- Захист від повторної ініціалізації

### Що ще не протестовано на реальному пристрої

Автотести **не** замінюють перевірку на Kiwi 4K Android TV Box:

- Фокус пультом у меню / сітці / пошуку
- Lampa Input / екранна клавіатура
- Повернення Back з деталей
- Робота через TMDB Proxy Lampa
- Реальний рендер на WebView приставки

## Публікація на GitHub Pages

1. Створіть репозиторій і залийте проєкт `lampa-ua`
2. Переконайтесь, що зібрано `dist/lampa-ua.js` (`npm run build`)
3. GitHub → **Settings → Pages**
4. Source: **Deploy from a branch**
5. Branch: `main` (або `gh-pages`), folder: `/ (root)`
6. Збережіть

URL плагіна:

```text
https://USERNAME.github.io/REPOSITORY/dist/lampa-ua.js
```

Приклад: якщо користувач `ivan` і репозиторій `lampa-ua`:

```text
https://ivan.github.io/lampa-ua/dist/lampa-ua.js
```

Файл `.nojekyll` уже додано, щоб GitHub Pages не ламав шляхи.

## Типові проблеми

| Симптом | Що перевірити |
|---|---|
| «Додайте TMDB API ключ» | Налаштування → Lampa UA |
| Порожній каталог / мережева помилка | Ключ TMDB, інтернет, у Lampa увімкніть «Проксировать TMDB» |
| Немає пункту меню | Плагін увімкнено, перезапуск Lampa |
| Старий функціонал | Той самий URL, але Pages ще кешує — зробіть hard refresh / перевстановіть плагін |
| «Дубляж» не показується масово | Це очікувано: немає надійного публічного API дубляжу |

## Юридичні обмеження

Плагін — інструмент **легального discovery**:

- не дає несанкціонованих стрімів
- не обходить DRM / підписки
- не скрейпить приватні API
- не стверджує, що open-source = права на фільми

## Ліцензія

MIT — див. `LICENSE`.

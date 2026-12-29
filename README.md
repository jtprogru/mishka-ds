# mishka-ds

[![palette: catppuccin](https://img.shields.io/badge/palette-catppuccin-df8e1d)](BRAND.md)
[![contrast: selected pairs](https://img.shields.io/badge/contrast-selected%20pairs-589b4b)](docs/accessibility.md#проверка-контрастов)
[![last commit](https://img.shields.io/github/last-commit/jtprogru/mishka-ds?color=8a6ec6)](https://github.com/jtprogru/mishka-ds/commits/main)
[![stars](https://img.shields.io/github/stars/jtprogru/mishka-ds?color=209fb5)](https://github.com/jtprogru/mishka-ds)

<!-- markdownlint-disable MD033 -->
<p align="center">
  <img src="assets/cover.svg" alt="mishka-ds — дизайн-система «Мишка на сервере»" width="600">
</p>
<!-- markdownlint-enable MD033 -->

`@jtprogru/mishka-ds` — дизайн-система «Мишка на сервере». Общие токены, шрифты, стили и React-компоненты для блога [jtprog.ru](https://jtprog.ru/), резюме [savinmi.ru](https://savinmi.ru/), презентаций на Slidev, схем и печати.

## Быстрый старт

В корне репозитория выполни команды ниже. Понадобятся Make, Node.js (в CI — 24) и npm.

```bash
make install
make demo
```

Открой [витрину](http://localhost:4321/demo/), чтобы сравнить темы и посмотреть JSX примеров. Для сборки без сервера запусти `make build`, для проверки без сборки — `make check`.

## Документация

| Раздел | Что внутри |
| --- | --- |
| [Подключение пакета](docs/usage.md) | Импорты CSS и JSON, React, локализация |
| [Стили и токены](docs/styles.md) | Порядок слоёв, роли компонентов, форматы для Hugo, Mermaid и UnoCSS |
| [Компоненты сайта](docs/components.md) | Шапка, карточки публикаций и проектов, теги, врезки |
| [Статьи, архив и поиск](docs/articles.md) | Оглавление, блоки кода, серии и пагинация |
| [Слайды и печать](docs/slides-print.md) | Раскадровка, резюме, лист A4 и визитка |
| [Доступность](docs/accessibility.md) | Клавиатура, фокус, состояния и проверка контраста |
| [Витрина](docs/demo.md) | Поиск примеров, сравнение тем и ширины экрана, прямые ссылки |
| [Разработка и сборка](docs/development.md) | Команды Make, генераторы, шрифты и знак |
| [Проверки](docs/testing.md) | Chromium, визуальные эталоны и сборка четырёх проектов |

[Брендбук](BRAND.md) · [Обновление и откат проектов](MIGRATION.md) · [Скиллы для докладов](skills/README.md)

## Лицензия

Код, токены и стили — PolyForm Noncommercial 1.0.0, документация — CC BY-NC-SA 4.0, шрифты — SIL OFL 1.1. **Права на бренд и знак не передаются.** [Условия и контакты](LICENSE).

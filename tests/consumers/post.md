---
title: Проверка стилей статьи
type: post
date: 2026-01-01
url: /mishka-fixture/
pinned: true
weight: -1
tocOpen: true
categories: [SRE]
---

> [!WARNING]
> Проверьте [исходный код](#source).
>
> Сравните форматирование: `gofmt -d internal/monitoring/collector/metrics.go`.

## Исходный код {#source}

```go
package main
```

### Схема {#схема}

```mermaid
flowchart LR
  api[API] --> worker[Обработчик]
```

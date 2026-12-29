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

```go {linenos=inline,hl_lines="2-3"}
package main
// Проверяем выделение двух строк.
func main() {}
```

### Схема {#схема}

```mermaid
flowchart LR
  api[API] --> worker[Обработчик]
```

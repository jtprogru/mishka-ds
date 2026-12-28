import { Callout, Collapse, Prose } from '@jtprogru/mishka-ds';

export const Compact = () => (
  <Callout className="callout--compact">Окно метрики — <code>1h</code>.</Callout>
);

export const Note = () => (
  <Callout type="note" title="Как это читать">
    <p>
      Метрика считается за скользящее окно в один час. Если окно короче, всплеск на деплое
      выглядит как деградация.
    </p>
  </Callout>
);

export const Tip = () => (
  <Callout type="tip" title="Совет">
    <p>
      Порог по скорости сгорания ловит и всплеск, и медленную утечку. Порог по абсолютному числу
      ошибок — только всплеск.
    </p>
  </Callout>
);

export const Important = () => (
  <Callout type="important" title="Не пропустить">
    <p>
      Бюджет ошибок считается от SLO, а не от отчёта за прошлый месяц. Если цифры расходятся,
      расходятся источники данных.
    </p>
  </Callout>
);

export const Warn = () => (
  <Prose>
    <Callout type="warn" title="Перед обновлением">
      <p>Убедитесь, что выбран нужный кластер.</p>
      <p>Сверьте <a href="https://kubernetes.io/docs/reference/kubectl/generated/kubectl_config_current-context/">контекст</a>: <code>kubectl config current-context</code>.</p>
    </Callout>
  </Prose>
);

export const Danger = () => (
  <Callout type="danger" title="Можно сломать прод">
    <p>При политике <code>Delete</code> удаление PVC может уничтожить данные. Сначала проверьте резервную копию.</p>
    <Collapse summary="Как проверить копию">Восстановите данные на отдельном томе и сверьте контрольные суммы.</Collapse>
  </Callout>
);

import { CodeBlock } from '@jtprogru/mishka-ds';

const yaml = `apiVersion: monitoring.coreos.com/v1
kind: PrometheusRule
spec:
  groups:
    - name: slo
      rules:
        - alert: ErrorBudgetBurn
          expr: burn_rate_1h > 14.4
          for: 2m`;

export const WithLanguage = () => <CodeBlock lang="yaml" code={yaml} />;

export const WithFilename = () => (
  <CodeBlock kind="file" lang="yaml" filename="clusters/Production/monitoring/PrometheusRule-ErrorBudgetBurn.yaml"
    code={yaml} wrap lineNumbers highlightLines={[[7, 9]]} />
);

export const Shell = () => (
  <CodeBlock kind="command" lang="bash" wrap={false} code="kubectl rollout status deploy/api -n prod" />
);

export const WithoutCopy = () => (
  <CodeBlock kind="output" highlight={() => null} code={'deployment "api" successfully rolled out'} />
);

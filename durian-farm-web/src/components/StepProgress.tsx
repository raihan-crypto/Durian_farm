export interface StepDefinition {
  id: string;
  label: string;
}

interface StepProgressProps {
  steps: StepDefinition[];
  currentIndex: number;
}

export function StepProgress({ steps, currentIndex }: StepProgressProps) {
  const total = Math.max(1, steps.length);
  const clamped = Math.min(Math.max(0, currentIndex), total - 1);
  const currentStep = steps[clamped];
  const progressPct = Math.round(((clamped + 1) / total) * 100);

  return (
    <div className="stepper" aria-label="Progres langkah formulir">
      <div className="stepper-header">
        <p className="stepper-title">
          Langkah {clamped + 1} dari {total} — {currentStep?.label ?? ''}
        </p>
        <span className="text-sm text-secondary">{progressPct}%</span>
      </div>

      <div
        className="stepper-bar-track"
        role="progressbar"
        aria-valuemin={1}
        aria-valuemax={total}
        aria-valuenow={clamped + 1}
        aria-label={`Langkah ${clamped + 1} dari ${total}: ${currentStep?.label ?? ''}`}
      >
        <div className="stepper-bar-fill" style={{ width: `${progressPct}%` }} />
      </div>

      <ol className="stepper-labels">
        {steps.map((step, index) => {
          const isCompleted = index < clamped;
          const isCurrent = index === clamped;
          const itemClass = isCurrent
            ? 'stepper-pill is-current'
            : isCompleted
              ? 'stepper-pill is-completed'
              : 'stepper-pill';

          return (
            <li key={step.id} className={itemClass} aria-current={isCurrent ? 'step' : undefined}>
              <span className="stepper-badge" aria-hidden="true">
                {isCompleted ? '✓' : index + 1}
              </span>
              <span>{step.label}</span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

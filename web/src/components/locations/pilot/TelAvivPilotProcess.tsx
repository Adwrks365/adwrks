import { PilotIcon, type PilotIconName } from "./PilotIcon";

type ProcessStep = { title: string; text: string };

const STEP_ICONS: PilotIconName[] = ["discover", "plan", "launch", "optimize"];

type TelAvivPilotProcessProps = {
  steps: readonly ProcessStep[];
};

export function TelAvivPilotProcess({ steps }: TelAvivPilotProcessProps) {
  return (
    <ol className="loc-pilot-process">
      {steps.map((step, index) => (
        <li key={step.title} className="loc-pilot-process-step">
          <div className="loc-pilot-process-step-head">
            <span className="loc-pilot-process-num" aria-hidden="true">
              {index + 1}
            </span>
            <span className="loc-pilot-process-icon-wrap">
              <PilotIcon name={STEP_ICONS[index] ?? "plan"} />
            </span>
          </div>
          <h3 className="loc-pilot-process-title">{step.title}</h3>
          <p className="loc-pilot-process-text">{step.text}</p>
        </li>
      ))}
    </ol>
  );
}
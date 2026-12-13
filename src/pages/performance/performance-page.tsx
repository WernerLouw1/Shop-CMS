import { PerformanceBench } from "../../features/performance/performance-bench";
import { performanceMessages as messages } from "../../features/performance/messages";

export function PerformancePage() {
  return (
    <div className="page">
      <div className="page-heading">
        <div>
          <h1>{messages.title}</h1>
          <p>{messages.intro}</p>
        </div>
      </div>
      <PerformanceBench />
    </div>
  );
}

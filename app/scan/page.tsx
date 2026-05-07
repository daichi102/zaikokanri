import { createMovement } from "../actions";
import { ScanStation } from "../components/scan-station";

export default function ScanPage() {
  return (
    <div className="min-h-screen bg-slate-100 p-6">
      <div className="mx-auto max-w-4xl">
        <ScanStation action={createMovement} />
      </div>
    </div>
  );
}

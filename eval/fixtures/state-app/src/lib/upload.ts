// Product photo upload in the seller dashboard.
export type UploadState =
  | { kind: "idle" }
  | { kind: "uploading"; file: string; progress: number }
  | { kind: "processing"; file: string }
  | { kind: "done"; file: string; url: string }
  | { kind: "failed"; file: string; reason: string };

export type UploadEvent =
  | { type: "start"; file: string }
  | { type: "progress"; progress: number }
  | { type: "uploaded" }
  | { type: "processed"; url: string }
  | { type: "error"; reason: string }
  | { type: "reset" };

export function next(state: UploadState, event: UploadEvent): UploadState {
  switch (event.type) {
    case "start":
      return state.kind === "idle" || state.kind === "failed" || state.kind === "done"
        ? { kind: "uploading", file: event.file, progress: 0 }
        : state;
    case "progress":
      return state.kind === "uploading" ? { ...state, progress: event.progress } : state;
    case "uploaded":
      return state.kind === "uploading" ? { kind: "processing", file: state.file } : state;
    case "processed":
      return state.kind === "processing" ? { kind: "done", file: state.file, url: event.url } : state;
    case "error":
      return state.kind === "uploading" || state.kind === "processing"
        ? { kind: "failed", file: state.file, reason: event.reason }
        : state;
    case "reset":
      return { kind: "idle" };
    default: {
      const unhandled: never = event;
      return unhandled;
    }
  }
}

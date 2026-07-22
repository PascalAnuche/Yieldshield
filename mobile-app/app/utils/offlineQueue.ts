/**
 * Offline action queue. Critical flows (image capture, symptom entry, diagnosis submission) work
 * offline and sync when connectivity returns (spec §5.3, .agent/rules/architecture.md). Queued
 * actions persist on-device and sync is idempotent — the server assigns all real IDs, the client
 * only holds a temporary local id for optimistic UI. Persistence is the integration seam
 * (TODO [YS-230]); the in-memory store keeps the contract testable.
 */

export interface QueuedAction<TPayload = unknown> {
  /** Client-generated temporary id — never used as a server id. */
  readonly localId: string;
  readonly kind: 'create_diagnosis';
  readonly payload: TPayload;
  readonly createdAt: number;
}

type Processor = (action: QueuedAction) => Promise<boolean>;

const queue: QueuedAction[] = [];

export function enqueue<TPayload>(kind: QueuedAction['kind'], payload: TPayload): QueuedAction<TPayload> {
  const action: QueuedAction<TPayload> = {
    localId: `local-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    kind,
    payload,
    createdAt: Date.now(),
  };
  queue.push(action as QueuedAction);
  // TODO [YS-230]: persist to device storage so the queue survives app restarts.
  return action;
}

export function pendingCount(): number {
  return queue.length;
}

/** Flush queued actions in order. A failed action stays queued for the next attempt (idempotent). */
export async function flush(process: Processor): Promise<void> {
  for (let i = 0; i < queue.length; ) {
    const action = queue[i];
    const ok = await process(action);
    if (ok) queue.splice(i, 1);
    else i += 1;
  }
}

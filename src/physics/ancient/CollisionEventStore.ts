import { CollisionEvent } from '../../../shared/types.js';

const DEDUPE_INTERVAL = 0.5;

export class CollisionEventStore {
  private events: CollisionEvent[];
  private lastEventTimestamp: number;

  constructor() {
    this.events = [];
    this.lastEventTimestamp = -Infinity;
  }

  record(event: Omit<CollisionEvent, 'id'>): CollisionEvent | null {
    if (event.timestamp - this.lastEventTimestamp < DEDUPE_INTERVAL) {
      return null;
    }
    this.lastEventTimestamp = event.timestamp;
    const fullEvent: CollisionEvent = {
      ...event,
      id: `${event.timestamp.toFixed(3)}-${event.type}-${event.shipIndex}`,
    };
    this.events.push(fullEvent);
    return fullEvent;
  }

  getAll(): CollisionEvent[] {
    return [...this.events];
  }

  getSince(timestamp: number): CollisionEvent[] {
    return this.events.filter(e => e.timestamp >= timestamp);
  }

  getByType(type: CollisionEvent['type']): CollisionEvent[] {
    return this.events.filter(e => e.type === type);
  }

  getSeverityAbove(threshold: number): CollisionEvent[] {
    return this.events.filter(e => e.severity >= threshold);
  }

  clear(): void {
    this.events = [];
    this.lastEventTimestamp = -Infinity;
  }

  serialize(): string {
    return JSON.stringify(this.events);
  }

  deserialize(data: string): void {
    try {
      const parsed = JSON.parse(data);
      if (Array.isArray(parsed)) {
        this.events = parsed;
        if (parsed.length > 0) {
          this.lastEventTimestamp = parsed[parsed.length - 1].timestamp;
        }
      }
    } catch {
      this.events = [];
    }
  }

  getCount(): number {
    return this.events.length;
  }

  getMaxSeverity(): number {
    return this.events.reduce((max, e) => Math.max(max, e.severity), 0);
  }
}

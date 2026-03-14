import type { IEventDispatcher } from "../../ports/event-dispatcher.js";
import { handleEvent } from "./processor.js";

/**
 * Notification module: subscribes to event dispatcher (in-process).
 * No Postgres channel – receives events from dispatcher.subscribe().
 */
export function registerNotificationSubscriber(
  dispatcher: IEventDispatcher
): void {
  dispatcher.subscribe(handleEvent);
  console.log("[Notification] Subscribed to event dispatcher");
}

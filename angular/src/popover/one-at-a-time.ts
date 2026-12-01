// One pop-up open at a time: the coach mark's tip, the kebab menu's menu and the expandable detail's panel all register
// here, and opening one from its trigger, by mouse or keyboard, closes any other that is open. A component that sets
// expanded from outside (a story, the "All variants" grid) isn't affected: only a trigger's opening closes the others.

/** A component whose pop-up opens from a trigger. */
export interface PopUpOwner {
  /** Whether its pop-up is open now. */
  isOpen(): boolean;
  /** Closes its pop-up because another opened; focus stays where the user put it. */
  closeForAnother(): void;
}

const owners = new Set<PopUpOwner>();

/** Registers `owner`; call the returned function when it is destroyed. */
export function registerPopUp(owner: PopUpOwner): () => void {
  owners.add(owner);
  return () => owners.delete(owner);
}

/** `owner` is about to open its pop-up from its trigger: every other open one closes. */
export function openingPopUp(owner: PopUpOwner): void {
  for (const other of owners) if (other !== owner && other.isOpen()) other.closeForAnother();
}

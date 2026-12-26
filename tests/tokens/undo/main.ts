interface Room {
  scene: string;
  lights: Map<string, number>;
}

interface Panel {
  room: Room;
  readonly past: Room[];
}

function dim(panel: Panel, light: string, level: number): void {
  panel.past.push(structuredClone(panel.room));
  panel.room.scene = "custom";
  panel.room.lights.set(light, level);
}

function undo(panel: Panel): boolean {
  const last = panel.past.pop();
  if (last === undefined) {
    return false;
  }
  panel.room = last;
  return true;
}

function show(room: Room): void {
  const parts: string[] = [];
  for (const [light, level] of room.lights) {
    parts.push(`${light} ${level}`);
  }
  console.log(`${room.scene}: ${parts.join(", ")}`);
}

const lights = new Map([
  ["desk", 80],
  ["door", 20],
]);
const panel: Panel = { room: { scene: "evening", lights }, past: [] };
dim(panel, "desk", 10);
dim(panel, "shelf", 50);
show(panel.room);
while (undo(panel)) {
  show(panel.room);
}

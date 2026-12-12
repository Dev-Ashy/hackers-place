import { readdirSync, readFileSync, existsSync } from "fs";
import { join } from "path";
import RoomsBrowser from "@/components/RoomsBrowser";

export interface RoomMeta {
  id: string;
  name: string;
  slug: string;
  description: string;
  difficulty: string;
  category: string;
  estimatedMinutes: number;
  points: number;
  sortOrder: number;
}

function parseMetaYaml(content: string): Record<string, any> {
  const meta: Record<string, any> = {};
  for (const line of content.split("\n")) {
    const colon = line.indexOf(": ");
    if (colon === -1) continue;
    const key = line.slice(0, colon).trim();
    let value: string = line.slice(colon + 2).trim();
    if (/^-?\d+$/.test(value)) value = String(parseInt(value, 10));
    else if (value.startsWith('"') && value.endsWith('"')) value = value.slice(1, -1);
    else if (value.startsWith("[") && value.endsWith("]")) value = value.slice(1, -1);
    meta[key] = value;
  }
  return meta;
}

function getRooms(): RoomMeta[] {
  const roomsDir = join(process.cwd(), "../../rooms/web");
  const dirs = readdirSync(roomsDir, { withFileTypes: true });
  return dirs
    .filter((d) => d.isDirectory())
    .map((d) => {
      const dir = join(roomsDir, d.name);
      const sdkPath = join(dir, "metadata.yaml");
      const meta = existsSync(sdkPath)
        ? parseMetaYaml(readFileSync(sdkPath, "utf-8"))
        : null;
      const json = meta ?? JSON.parse(readFileSync(join(dir, "room.json"), "utf-8"));
      return {
        id: json.id,
        name: json.name,
        slug: json.slug,
        description: json.description,
        difficulty: json.difficulty,
        category: json.category,
        estimatedMinutes: Number(json.estimatedMinutes),
        points: Number(json.points),
        sortOrder: 0,
      };
    });
}

export default function RoomsPage() {
  const rooms = getRooms();
  return <RoomsBrowser rooms={rooms} />;
}

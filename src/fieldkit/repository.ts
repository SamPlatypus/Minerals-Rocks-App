import { IdentificationEngine } from "./engine.ts";
import { MINERALS } from "./minerals.ts";
import type { Mineral } from "./types.ts";

/** Loads the embedded catalog. No network, no other feature module. */
export class MineralRepository {
  private readonly index: ReadonlyMap<string, Mineral>;
  private readonly minerals: readonly Mineral[];

  private constructor(minerals: readonly Mineral[]) {
    this.minerals = minerals;
    this.index = new Map(minerals.map((mineral) => [mineral.id, mineral]));
  }

  static loadEmbedded(): MineralRepository {
    return new MineralRepository(MINERALS);
  }

  all(): readonly Mineral[] {
    return this.minerals;
  }

  byId(id: string): Mineral | undefined {
    return this.index.get(id);
  }

  createEngine(): IdentificationEngine {
    return new IdentificationEngine(this.minerals);
  }
}

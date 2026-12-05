export type TreeVariant = 'green' | 'white';
export type AppTab = 'tree' | 'note';

export interface OrnamentDefinition {
  id: string;
  label: string;
  src: string;
}

export interface PlacedOrnament {
  instanceId: string;
  ornamentId: string;
  xPct: number;
  yPct: number;
}

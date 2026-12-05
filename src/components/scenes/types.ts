import React from 'react';
import { AdventureConfig, GameProgress } from '../../types/game';

export type CanonicalObjectId =
  | 'obj-documents'
  | 'obj-generator'
  | 'obj-safe'
  | 'obj-terminal'
  | 'obj-exit-door';

export interface HotspotBindings {
  className: string;
  onClick: () => void;
  onMouseEnter: (e: React.MouseEvent) => void;
  onMouseMove: (e: React.MouseEvent) => void;
  onMouseLeave: () => void;
  role: 'button';
  tabIndex: number;
  'aria-label': string;
}

export interface RoomSceneProps {
  adventure: AdventureConfig;
  progress: GameProgress;
  isPowerOnline: boolean;
  stageIndex?: number;
  onSelectObject: (objectId: string) => void;
}

export interface ThemedRoomSvgProps {
  adventure: AdventureConfig;
  progress: GameProgress;
  isPowerOnline: boolean;
  bind: (id: CanonicalObjectId) => HotspotBindings;
  isSolved: (puzzleId: string) => boolean;
  isInspected: (objId: string) => boolean;
  isUnlocked: (objId: string) => boolean;
  readout: (puzzleId: string, fallback: string) => string;
}

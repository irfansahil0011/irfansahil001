
export interface AudioConfig {
  gain: number; // 0 to 2000 (2000 units = 20x boost)
  sharpness: number; // 0 to 100
  crispness: number; // 0 to 100
  noiseSuppression: boolean;
}

export enum AudioState {
  IDLE = 'IDLE',
  CONNECTING = 'CONNECTING',
  ACTIVE = 'ACTIVE',
  ERROR = 'ERROR'
}

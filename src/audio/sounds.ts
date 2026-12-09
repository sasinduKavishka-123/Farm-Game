export const SOUND_DEFS = {
  collect:        { file: require("../../assets/sounds/collect.mp3"),        volume: 0.8, voices: 3, minGap: 60 },
  buy:            { file: require("../../assets/sounds/buy.mp3"),            volume: 0.9, voices: 2, minGap: 80 },
  error:          { file: require("../../assets/sounds/error.mp3"),          volume: 0.7, voices: 1, minGap: 150 },
  upgrade:        { file: require("../../assets/sounds/upgrade.mp3"),        volume: 0.9, voices: 1, minGap: 150 },
  truckLeave:     { file: require("../../assets/sounds/truck-leave.mp3"),    volume: 0.8, voices: 1, minGap: 300 },
  truckArrive:    { file: require("../../assets/sounds/truck-arrive.mp3"),   volume: 0.9, voices: 1, minGap: 300 },
  factoryStart:   { file: require("../../assets/sounds/factory-start.mp3"),  volume: 0.7, voices: 2, minGap: 100 },
  factoryDone:    { file: require("../../assets/sounds/factory-done.mp3"),   volume: 0.9, voices: 2, minGap: 100 },
  levelComplete:  { file: require("../../assets/sounds/level-complete.mp3"), volume: 1.0, voices: 1, minGap: 500 },
  spawn:          { file: require("../../assets/sounds/spawn.mp3"),          volume: 0.7, voices: 2, minGap: 80 },
  buttonClick:    { file: require("../../assets/sounds/buttonClick.wav"),    volume: 0.7, voices: 2, minGap: 80 },
};

export type SoundName = keyof typeof SOUND_DEFS;
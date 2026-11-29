// Parâmetros globais do mundo. 1 unidade = 1 metro.
export const CONFIG = {
  world: { size: 400, segments: 200, waterLevel: 0, maxHeight: 16 },
  // 1 ano = 1 hora real (a 1x). O dia dura 12 min => 5 dias por ano (calendário estilizado).
  time: { yearSeconds: 3600, daySeconds: 720, startHour: 6.2 },
  sim: { step: 1 / 30, maxStepsPerFrame: 80 },
  physics: { gravity: 9.8, cell: 4 },
  people: { families: 5 },
};

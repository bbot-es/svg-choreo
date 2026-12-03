export const loginArrival = {
  tracks: [
    {
      target: 'bitbot-character',
      actions: [
        { type: 'move', x: -180, y: -12, rotate: -8, duration: 0 },
        { type: 'move', x: 0, y: 0, rotate: 0, duration: 950, easing: 'cubic-bezier(.15,.82,.22,1)' },
        { type: 'move', x: 0, y: 4, rotate: 2, duration: 180 },
        { type: 'move', x: 0, y: 0, rotate: 0, duration: 220 }
      ]
    },
    { target: 'bitbot-wing', at: 40, actions: [{ type: 'flap', times: 4, angle: -22, duration: 115 }] }
  ]
};

export const wave = {
  tracks: [
    { target: 'bitbot-wing', actions: [{ type: 'flap', times: 2, angle: -30, duration: 170 }] },
    { target: 'bitbot-head', at: 110, actions: [{ type: 'pulse', scale: 1.025, duration: 430 }] }
  ]
};

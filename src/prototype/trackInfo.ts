import { INSTRUMENTS, SOUNDS, kitLabel } from './catalog';
import type { ProtoTrack, TrackType } from './types';

export const TYPE_INFO: Record<TrackType, { icon: string; label: string; blurb: string; code: string }> = {
  drums: {
    icon: '🥁',
    label: 'Drum Kit',
    blurb: 'A whole drum machine in one track. Program beats on a grid.',
    code: 's("bd sd, hh*8").bank(…)',
  },
  instrument: {
    icon: '🎹',
    label: 'Instrument',
    blurb: 'Piano, mallets, strings, winds or synths. Draw notes on a piano roll.',
    code: 'note("c4 e4 g4").s("piano")',
  },
  sounds: {
    icon: '🌊',
    label: 'Sounds & Loops',
    blurb: 'Nature sounds, voices, noise and breakbeat loops.',
    code: 's("breaks125").loopAt(2)',
  },
};

export function subtitle(t: ProtoTrack): string {
  if (t.type === 'drums') return kitLabel(t.kit);
  if (t.type === 'instrument')
    return INSTRUMENTS[t.instrument].source === 'synth'
      ? `Synth · ${INSTRUMENTS[t.instrument].sound}`
      : 'Sampled instrument';
  return SOUNDS[t.sound].mode === 'loop' ? 'Loop' : 'Sound hits';
}

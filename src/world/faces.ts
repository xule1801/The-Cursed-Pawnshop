import type { FaceSpec } from './head';

export const FACES = {
  lucPhi: {
    key: 'luc-phi', skin: '#d3a27e', lip: '#a8604f', blush: 0.16, jaw: 1.06, brow: 0.95, browW: 1.25, eye: 0.96, iris: '#2c170c',
    nose: 1.04, lips: 0.9, stubble: true, lashes: false, ghost: false, hair: 'ngan', hairColor: '#17110e',
  },
  taDao: {
    key: 'ta-dao', skin: '#e2bda1', lip: '#b5524f', blush: 0.17, jaw: 0.86, brow: 0.6, browW: 0.62, eye: 1.18, iris: '#3a1f10',
    nose: 0.74, lips: 0.95, stubble: false, lashes: true, ghost: false, hair: 'dai', hairColor: '#1a110d',
  },
  quyDaAnh: {
    key: 'quy-da-anh', skin: '#a9b0a8', lip: '#3a2226', blush: 0, jaw: 0.86, brow: 0.25, browW: 0.5, eye: 1.2, iris: '#ff3018',
    nose: 0.9, lips: 0.7, stubble: false, lashes: false, ghost: true, hair: 'ru', hairColor: '#0b0a0c',
  },
} satisfies Record<string, FaceSpec>;

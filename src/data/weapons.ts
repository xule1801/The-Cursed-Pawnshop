import type { Dong } from '../core/types';

/** Vũ khí của đòn đánh thường. Lục Phi luôn mang theo, không mất, không bán. */
export const ROI_LIEU = {
  id: 'roi-lieu', name: 'Roi liễu', dong: 'duong-moc' as Dong,
  damage: 4, range: 2.6, halfAngle: Math.PI / 3, interval: 0.6,
  desc: 'Ông nội để lại. Khắc oán hồn, đánh gấp đôi khi tà vật hở sườn.',
};

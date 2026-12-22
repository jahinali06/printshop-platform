'use client';

import { useId } from 'react';
import type { LabelPhoto } from '@/lib/catalogue/types';

/** Longest the paper name may be before it is drawn smaller, in the photo's 1254 px frame. */
const MAX_NAME_WIDTH = 92;

/**
 * Colour each paper gives the bare (unprinted) paper in a photo, by material choice id.
 * White papers (glossy, matte, silk, soft-touch, synthetic) are left as photographed.
 */
const PAPER_TINTS: Record<string, string> = {
  uncoated: '#f6f1e4',
  recycled: '#e4e0d3',
  kraft: '#c49a6c',
  seed: '#e2d6b8',
  'metallic-gold': '#d9b45a',
  'metallic-silver': '#c3c7cd',
  pearl: '#f3ebf0',
};

/**
 * A photo whose printed label is blank, with the chosen paper weight and paper name written onto it
 * at the label's slant (e.g. "170gsm" over "Matte" on a bundle of flyers). When the photo has a paper
 * mask, the bare paper is tinted to look like the chosen paper (brown for kraft, gold for metallic gold).
 */
export function LabelledPhoto({ photo, gsm, paper, paperId, className }: {
  photo: LabelPhoto;
  gsm: string;
  paper: string;
  paperId?: string;
  className?: string;
}) {
  const id = useId();
  const nameSize = Math.min(21.5, MAX_NAME_WIDTH / (paper.length * 0.53));
  const tint = paperId ? PAPER_TINTS[paperId] : undefined;
  return (
    <svg viewBox="0 0 1254 1254" preserveAspectRatio="xMidYMid slice" className={className} role="img" aria-label={`${gsm}gsm ${paper}`}>
      <defs>
        {/* Softens the text slightly so it sits in the photo instead of looking pasted on. */}
        <filter id={`${id}-soft`}>
          <feGaussianBlur stdDeviation="0.45" />
        </filter>
        {photo.paperMask && (
          <mask id={`${id}-paper`}>
            <image href={photo.paperMask} width="1254" height="1254" />
          </mask>
        )}
      </defs>
      <image href={photo.src} width="1254" height="1254" />
      {tint && photo.paperMask && (
        <rect width="1254" height="1254" fill={tint} mask={`url(#${id}-paper)`} style={{ mixBlendMode: 'multiply' }} />
      )}
      <g
        transform={`translate(${photo.x} ${photo.y}) rotate(${photo.angle})`}
        fontFamily="'Segoe UI', Arial, sans-serif"
        fontWeight={700}
        fill={photo.dark ? '#151515' : '#f2f2f2'}
        filter={`url(#${id}-soft)`}
      >
        <text x={-7} y={-22} fontSize={23.5}>
          {gsm}gsm
        </text>
        <text x={0} y={0} fontSize={nameSize}>
          {paper}
        </text>
      </g>
    </svg>
  );
}

import { ImageResponse } from 'next/og';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';
export default function OpenGraphImage() {
  return new ImageResponse(<div style={{ width: '100%', height: '100%', background: '#efeeea', color: '#111', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: '60px', fontFamily: 'sans-serif' }}><div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 20, fontWeight: 700 }}><span>FULL-STACK DEVELOPER</span><span>PORTFOLIO / 2026</span></div><div style={{ display: 'flex', flexDirection: 'column', fontSize: 108, lineHeight: .9, fontWeight: 900, letterSpacing: -7 }}><span>SANTHOSH</span><span>V P<span style={{ color: '#e8312a' }}>.</span></span></div><div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 20 }}><span>DESIGN-MINDED CODE.</span><span>* * *</span></div></div>, size);
}


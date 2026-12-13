// Bản đóng gói: 'tv' (Google TV, Tin & Mia) hoặc 'mia' (tablet của Mia: chỉ Mia, không thi đua 2 người).
export const EDITION = import.meta.env.VITE_EDITION || 'tv';
export const MIA_ONLY = EDITION === 'mia';

declare module 'chapters' { export const chapters: Record<string, import('./Chapter').Scene[]>; }
declare module 'source:*' { const text: string; export default text; }

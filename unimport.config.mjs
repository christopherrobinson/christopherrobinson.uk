export const unimportConfig = {
  dirs: [
    './src/components/**/*',
    './src/config/**/*',
    './src/helpers/**/*',
    './src/types/**/*',
  ],
  dts: true,
  include: [/\.astro$/, /\.[cm]?[jt]sx?$/],
  presets: [
    { from: 'astro:assets',          imports: [ 'getImage', 'Image', 'Picture' ] },
    { from: 'astro:components',      imports: [ 'Debug' ] },
    { from: 'astro:content',         imports: [ 'defineCollection', 'getCollection', 'getEntry', 'render' ] },
    { from: 'astro:transitions',     imports: [ 'ClientRouter' ] },
    { from: 'astro/loaders',         imports: [ 'glob' ] },
    { from: 'astro/zod',             imports: [ 'z' ] },
    { from: 'astro-capo',            imports: [ 'Head' ] },
    { from: 'astro-icon/components', imports: [ 'Icon' ] },
    { from: 'react',                 imports: [ 'useState' ] },
    { from: 'string-strip-html',     imports: [ 'stripHtml' ] },
    { from: 'vitest',                imports: [ 'beforeEach', 'describe', 'expect', 'it', 'vi' ], condition: (filepath) => /\.test\.[jt]sx?$/.test(filepath) },
  ],
};

export default unimportConfig;

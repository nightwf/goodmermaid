import * as esbuild from 'esbuild';

const isDev = process.argv.includes('--dev');

const buildOptions = {
  entryPoints: ['src/main.ts'],
  bundle: true,
  // Only external obsidian API
  external: ['obsidian'],
  format: 'cjs',
  platform: 'node',
  target: 'node18',
  outfile: 'main.js',
  sourcemap: isDev,
  minify: !isDev,
  treeShaking: true,
  define: {
    'process.env.NODE_ENV': isDev ? '"development"' : '"production"',
  },
};

if (isDev) {
  const ctx = await esbuild.context(buildOptions);
  await ctx.watch();
  console.log('Watching for changes...');
} else {
  await esbuild.build(buildOptions);
  console.log('Build complete!');
}

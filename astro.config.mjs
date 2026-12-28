import { defineConfig } from 'astro/config';
import { checkForBuild } from './src/lib/dunnigan-catalog.mjs';

// The list of Jim Dunnigan's shelves is read before every build: an invented sample item or a missing picture stops it.
const dunniganGuard = {
  name: 'dunnigan-guard',
  hooks: {
    'astro:config:setup': ({ command }) => {
      if (command !== 'build') return;
      try {
        checkForBuild({ samples: process.argv.includes('--samples') });
      } catch (error) {
        console.error(`Build stopped. ${error.message}`);
        process.exit(1);
      }
    },
  },
};

export default defineConfig({
  site: 'https://lerugray.github.io',
  integrations: [dunniganGuard],
});

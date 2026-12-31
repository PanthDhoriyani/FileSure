import { defineConfig } from 'vitepress';

export default defineConfig({
  title: 'FileSure AI Development Journal',
  description: 'Complete record of AI-assisted FileSure development',
  appearance: true,
  cleanUrls: true,
  lastUpdated: false,
  themeConfig: {
    nav: [
      { text: 'Overview', link: '/' },
      { text: 'Working Log (chat.md)', link: '/conversation' },
    ],
    sidebar: [
      {
        text: 'FileSure Journal',
        items: [
          { text: 'Overview', link: '/' },
          { text: 'Development Working Log', link: '/conversation' },
        ],
      },
    ],
    search: {
      provider: 'local',
    },
    outline: {
      level: [2, 3],
      label: 'On this page',
    },
    socialLinks: [
      { icon: 'github', link: 'https://github.com/PanthDhoriyani/FileSure' },
    ],
    footer: {
      message:
        'Unmodified copy of chat.md — preserved as a development working log (not a full verbatim transcript).',
      copyright: 'FileSure AI Development Journal',
    },
  },
});

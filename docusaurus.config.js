export default {
  title: 'GovCon360 Docs',
  tagline: 'Project documentation',
  url: 'http://localhost:3000',
  baseUrl: '/',
  onBrokenLinks: 'throw',
  markdown: {format: 'detect', mermaid: true, hooks: {onBrokenMarkdownLinks: 'throw'}},
  themes: ['@docusaurus/theme-mermaid'],
  presets: [['classic', {
    docs: {routeBasePath: '/', sidebarPath: './sidebars.js'},
    blog: false,
    theme: {customCss: './src/css/custom.css'},
  }]],
  themeConfig: {
    colorMode: {respectPrefersColorScheme: true},
    navbar: {title: 'GovCon360', logo: {alt: 'GovCon360 — Powered by Nirvana Logic', src: 'img/govcon360-logo.svg', width: 190, height: 40}, items: [
      {to: '/setup', label: 'Setup', position: 'left'},
      {to: '/architecture', label: 'Architecture', position: 'left'},
      {to: '/api', label: 'API', position: 'left'},
    ]},
    prism: {additionalLanguages: ['powershell', 'bash']},
  },
};

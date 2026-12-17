// Local SVGs keep each navigation target a single link in GitHub Markdown.
// Only trusted labels from this file and validated numeric counts enter the SVGs.
const projects = {
  geo:     ['GeoVoya', '项目仓库', 'repo', '#e0f5ef', '#a8ded1', '#09624e', '#123830', '#22594d', '#8be8cc'],
  life:    ['LifeOS', '日程示例', 'calendar', '#e4f3ff', '#b3d8fb', '#105693', '#112f4c', '#234c73', '#9bd6ff'],
  meow:    ['花狮选课猫', '前端仓库', 'repo', '#ffeaef', '#f5c0cc', '#a52b4d', '#411e2c', '#6b3245', '#ffb4c7'],
  courses: ['ECNU 课栈', '课栈网站', 'globe', '#e9f0ff', '#bdd0f7', '#3055a7', '#192c4e', '#334c78', '#adcaff'],
  mind:    ['MindFlow', '项目仓库', 'repo', '#f1eaff', '#d4c2fa', '#6741ac', '#302248', '#51386f', '#d8baff'],
}

const icons = {
  repo: '<path d="M5 4a2 2 0 0 1 2-2h12v15H7a2 2 0 0 0 0 4h12v-4M5 4v15M10 2v8l2.5-1.8L15 10V2"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 2v6m10-6v6M3 11h18M8 16l2.5 2L16 14"/>',
  week: '<rect x="2" y="4" width="20" height="16" rx="3"/><path d="M2 10h20M9 10v10m6-10v10"/>',
  globe: '<circle cx="12" cy="12" r="9.5"/><ellipse cx="12" cy="12" rx="4" ry="9.5"/><path d="M2.5 12h19"/>',
  commit: '<circle cx="12" cy="12" r="5.25"/><path d="M1 12h5.75m10.5 0H23"/>',
  merge: '<circle cx="6" cy="4.5" r="2.5"/><circle cx="6" cy="19.5" r="2.5"/><circle cx="18.5" cy="15" r="2.5"/><path d="M6 7v10M6 7q2 8 10 8"/>',
}

function button(key, secondary, count) {
  const [project, action, symbol, bg, border, ink, nightBg, nightBorder, nightInk] = projects[key]
  const isPR = key === 'courses'
  const measured = secondary && key !== 'life'
  const width = secondary ? 130 : 116
  const label = !secondary ? action : key === 'life' ? '周课表示例' : isPR ? '已合并 PR' : '提交记录'
  const icon = !secondary ? symbol : key === 'life' ? 'week' : isPR ? 'merge' : 'commit'
  const description = !measured ? label : count + (isPR ? ' 个已合并 PR' : key === 'meow' ? ' 次前端提交' : ' 次提交')
  const alt = project + ' · ' + description
  const file = 'assets/links/' + key + (secondary ? '-activity' : '-open') + '.svg'
  const long = String(count).length > 3
  const badgeWidth = long ? 42 : 28
  const badgeX = width - badgeWidth - 8
  const caption = measured && long ? (isPR ? '已合并' : '提交') : label
  const textX = measured ? (badgeX + 29) / 2 : secondary ? 66 : 59
  const badge = measured ? [
    '  <rect class="counter" x="' + badgeX + '" y="15" width="' + badgeWidth + '" height="20" rx="10"/>',
    '  <text class="accent" x="' + (badgeX + badgeWidth / 2) + '" y="29.5" font-size="12" font-weight="700">' + count + '</text>',
  ] : [
    '  <path d="M' + (width - 22) + ' 29l8-8m-7 0h7v7" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>',
  ]
  const svg = [
    '<svg xmlns="http://www.w3.org/2000/svg" width="' + width + '" height="44" viewBox="0 0 ' + width + ' 44">',
    '  <title>' + alt + '</title>',
    '  <style>',
    '    svg { color: ' + (secondary ? '#344254' : ink) + ' }',
    '    text { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif; text-anchor: middle; fill: currentColor }',
    '    .face { fill: ' + (secondary ? '#f6f8fa' : bg) + '; stroke: ' + (secondary ? '#d5dce4' : border) + ' }',
    '    .accent { color: ' + ink + ' } .counter { fill: ' + bg + ' }',
    '    @media (prefers-color-scheme: dark) {',
    '      svg { color: ' + (secondary ? '#dce4ee' : nightInk) + ' }',
    '      .face { fill: ' + (secondary ? '#181f29' : nightBg) + '; stroke: ' + (secondary ? '#343d49' : nightBorder) + ' }',
    '      .accent { color: ' + nightInk + ' } .counter { fill: ' + nightBg + ' }',
    '    }',
    '  </style>',
    '  <rect class="face" x=".5" y="6.5" width="' + (width - 1) + '" height="37" rx="11"/>',
    '  <g transform="translate(11 16.5) scale(.7083)" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + icons[icon] + '</g>',
    '  <text x="' + textX + '" y="30" font-size="' + (measured ? 13 : 13.5) + '" font-weight="600">' + caption + '</text>',
    ...badge,
    '</svg>',
    '',
  ].join('\n')
  const image = '<img src="./' + file + '" width="' + width + '" height="44" alt="' + alt + '">'
  return { file, svg, image }
}

export function projectButtons(counts) {
  const images = {}
  const files = {}
  for (const key of Object.keys(projects)) {
    images[key] = [false, true].map(secondary => {
      const { image, file, svg } = button(key, secondary, counts[key])
      files[file] = svg
      return image
    })
  }
  return { images, files }
}

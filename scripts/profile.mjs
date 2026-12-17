import { execFileSync } from 'node:child_process'
import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { setTimeout as delay } from 'node:timers/promises'
import { projectButtons } from './buttons.mjs'

const account = 'HaoJiu0726'
const profile = account + '/' + account
const counters = {
  commits: ['commits'],
  merged: ['issues'],
  meow: ['commits', 'Boyuan-IT-Club/Meowpick-Frontend'],
  geo: ['commits', 'Redmoon-2333/GeoVoya'],
  mind: ['commits', 'Redmoon-2333/MindFlow'],
  courses: ['issues', 'BetterECNU/SharedCourses'],
  hotel: ['issues', 'yigu9181/YiSuHotel'],
}

export function queryFor(key) {
  const [type, repository] = counters[key]
  const scope = repository ? 'repo:' + repository : '-repo:' + profile
  const pr = type === 'issues' ? ' is:pr is:merged' : ''
  return 'author:' + account + ' is:public ' + scope + pr
}

function search(key) {
  const [type] = counters[key]
  // Only request the result count. It also covers searches with over 1,000 hits.
  const raw = execFileSync('gh', [
    'api', '--hostname', 'github.com', '--method', 'GET', 'search/' + type,
    '-f', 'q=' + queryFor(key), '-F', 'per_page=1',
    '--jq', '{total_count, incomplete_results}',
  ], { encoding: 'utf8', timeout: 25000 })
  return JSON.parse(raw)
}

export function checkedCount(result) {
  if (result.incomplete_results !== false || !Number.isSafeInteger(result.total_count)
      || result.total_count < 0) throw Error('Incomplete GitHub search')
  return result.total_count
}

async function fetchCount(key) {
  for (let attempt = 0; ; attempt++) {
    try {
      return checkedCount(search(key))
    } catch (error) {
      if (attempt >= 2) throw error
      await delay(4000 * (attempt + 1))
    }
  }
}

function linked(key, label) {
  const type = counters[key][0] === 'issues' ? 'pullrequests' : 'commits'
  return '[' + label + '](https://github.com/search?q=' + encodeURIComponent(queryFor(key)) + '&type=' + type + ')'
}

function replaceBlock(text, key, value) {
  const start = '<!-- ' + key + ' -->'
  const end = '<!-- /' + key + ' -->'
  if (text.split(start).length !== 2 || text.split(end).length !== 2 || text.indexOf(start) >= text.indexOf(end)) {
    throw Error('Expected one intact ' + key + ' section')
  }
  return text.slice(0, text.indexOf(start) + start.length) + value + text.slice(text.indexOf(end))
}

export function render(readme, details, counts, now) {
  const { commits, merged, geo, meow, mind, courses, hotel } = counts
  // Avoid publishing an all-zero or inconsistent snapshot on auth/index failures.
  if (!Object.keys(counters).every(key => Number.isSafeInteger(counts[key]) && counts[key] >= 0)
      || !commits || !merged || geo + meow + mind > commits || courses + hotel > merged) {
    throw Error('Inconsistent public totals')
  }
  const { images, files } = projectButtons(counts)
  for (const key of ['commits', 'merged']) {
    readme = replaceBlock(readme, key, String(counts[key]))
  }
  for (const key of ['geo', 'meow', 'mind', 'courses']) {
    readme = replaceBlock(readme, key, images[key][1])
  }
  const month = new Intl.DateTimeFormat('zh-CN', {
    year: 'numeric', month: 'long', timeZone: 'Asia/Shanghai',
  }).format(now)
  // A monthly verification keeps the public schedule active during quiet periods.
  const summary = [
    '',
    '公开仓库默认分支共 ' + linked('commits', commits + ' 次提交') + '。其中选课猫前端 ' + meow +
      ' 次，GeoVoya ' + geo + ' 次，MindFlow ' + mind + ' 次，其他项目 ' + (commits - meow - geo - mind) + ' 次。',
    '',
    '我发起的 PR 中有 ' + linked('merged', merged + ' 个已合并') + '。其中 ECNU 课栈 ' + courses +
      ' 个，YiSuHotel ' + hotel + ' 个' + (merged > courses + hotel ? '，其他项目 ' + (merged - courses - hotel) + ' 个' : '') + '。',
    '',
    '<sub>每小时核对 GitHub 公开记录，不含主页仓库。提交包含合并提交，与 PR 分开计数。最近核对月份为 ' + month + '。</sub>',
    '',
  ].join('\n')
  return { readme, details: replaceBlock(details, 'summary', summary), files }
}

async function main() {
  const counts = {}
  for (const key of Object.keys(counters)) counts[key] = await fetchCount(key)
  const read = name => readFileSync(name, 'utf8').replaceAll('\r\n', '\n')
  const before = { readme: read('README.md'), details: read('Contributions.md') }
  const result = render(before.readme, before.details, counts, new Date())
  console.log('Public activity', counts)
  if (result.readme !== before.readme) writeFileSync('README.md', result.readme)
  if (result.details !== before.details) writeFileSync('Contributions.md', result.details)
  for (const [file, svg] of Object.entries(result.files)) {
    if (read(file) !== svg) writeFileSync(file, svg)
  }
}

if (resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await main()

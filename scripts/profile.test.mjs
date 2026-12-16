import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { queryFor, checkedCount, render } from './profile.mjs'

const values = { commits: 147, merged: 12, meow: 70, geo: 50, mind: 3, courses: 4, hotel: 5 }
const date = new Date('2027-01-31T16:01:00Z')
const readme = readFileSync('README.md', 'utf8')
const details = readFileSync('Contributions.md', 'utf8')

test('count the author across public projects, excluding the profile', () => {
  assert.equal(queryFor('commits'), 'author:HaoJiu0726 is:public -repo:HaoJiu0726/HaoJiu0726')
  assert.equal(queryFor('merged'), queryFor('commits') + ' is:pr is:merged')
  assert.match(queryFor('courses'), /is:public repo:BetterECNU\/SharedCourses is:pr is:merged$/)
  assert.match(queryFor('geo'), /is:public repo:Redmoon-2333\/GeoVoya$/)
  assert.equal(checkedCount({total_count: 1234, incomplete_results: false}), 1234)
})

test('fail closed for bad data or edited markers', () => {
  for (const result of [{}, {total_count: 5, incomplete_results: true}, {total_count: -1, incomplete_results: false}]) {
    assert.throws(() => checkedCount(result))
  }
  for (const patch of [{ commits: 0 }, { merged: 1 }, { meow: 'invalid' }]) {
    assert.throws(() => render(readme, details, {...values, ...patch}, date))
  }
  assert.throws(() => render(readme + '<!-- geo -->', details, values, date))
  assert.throws(() => render(readme, '', values, date))
})

test('refresh both documents and keep the next run clean', () => {
  const result = render(readme, details, values, date)
  for (const key of ['commits', 'merged', 'geo', 'meow', 'mind', 'courses']) {
    assert.ok(result.readme.includes('<!-- ' + key + ' -->' + values[key] + '<!-- /' + key + ' -->'))
  }
  assert.match(result.details, /其他项目 24 次/)
  assert.match(result.details, /其他项目 3 个/)
  assert.match(result.details, /2027年2月/)
  assert.deepEqual(render(result.readme, result.details, values, date), result)
  const next = render(result.readme, result.details, {...values, merged: 13, commits: 148}, date)
  assert.match(next.details, /其他项目 25 次/)
  assert.match(next.details, /其他项目 4 个/)
})

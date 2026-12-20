import { badgen } from 'badgen'
import type { TestEvent } from 'node:test/reporters'

// Consume the full event stream before writing the badge.
const coverageBadge = async function * (events: AsyncIterable<TestEvent>) {
  let totals
  for await (const event of events) {
    if (event.type === 'test:coverage') totals = event.data.summary.totals
  }
  if (!totals?.totalLineCount) throw new Error('No lines were measured.')
  const svg = badgen({
    label: 'line coverage',
    status: `${Number(totals.coveredLinePercent.toFixed(2))}%`,
    color: 'blue',
    style: 'flat'
  })
  yield svg.trimEnd().split('\n').map(line => line.trimEnd()).join('\n') + '\n'
}

export default coverageBadge

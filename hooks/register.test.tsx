import { expect, mock, test } from 'claude-code/testing'

const BACKDROP = {
  plugin: 'snefnug',
  component: 'Backdrop',
  requestId: 'backdrop',
  props: { scene: 'snow', plugin: 'snefnug', glass: { blur: 0, opacity: 0.4 } },
} as const

const SNOW_COMMAND = {
  command: 'snow',
  args: '',
  origin: { kind: 'composer' },
  presentation: { isFullscreen: false, columns: 80 },
} as const

test('snow is set at start, drawn on desktop, and /snow turns it off and on', async ($, on) => {
  const calls: string[] = []
  mock.store(on)
  on('command.register', () => ({ value: { command: 'snow' } }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('theme.set', () => {
    calls.push('set')
    return { value: { isDrawn: true, requestId: 'backdrop' } }
  })
  on('theme.clear', () => {
    calls.push('clear')
    return { value: { isDrawn: false, reason: 'cleared' } }
  })

  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  expect(calls).toEqual(['set'])

  const ui = await $.ui.mount({ ...BACKDROP, surface: 'desktop' })
  expect(await ui.find({ type: 'Svg' })).toBeDefined()
  await ui.unmount()

  await $.command.run(SNOW_COMMAND)
  expect(calls).toEqual(['set', 'clear'])

  // Off is remembered: a new session draws no snow.
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  expect(calls).toEqual(['set', 'clear'])

  await $.command.run(SNOW_COMMAND)
  expect(calls).toEqual(['set', 'clear', 'set'])
})

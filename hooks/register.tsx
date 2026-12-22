import type { EngineInterface, Register, ThemeSetArgs } from 'claude-code'

import { SNOW } from './snow'

// No blur: blurring moving snow behind the panels costs far more than the snow.
const LOOK: ThemeSetArgs = {
  backdrop: { scene: 'snow', glass: { blur: 0, opacity: 0.4 } },
}

const isOn = async ($: EngineInterface) => (await $.store.get('isOff')) !== true

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await $.command.register({
      name: 'snow',
      description: 'Turn the snowfall on or off',
      immediate: true,
    })

    if (await isOn($)) {
      await $.theme.set(LOOK)
    }

    return next(e)
  })

  on('command.run', { command: 'snow' }, async $ => {
    const wasOn = await isOn($)
    await $.store.set('isOff', wasOn)

    if (wasOn) {
      await $.theme.clear()
      return { text: 'Snow is off.', isTextDisplayOnly: true }
    }

    const set = await $.theme.set(LOOK)
    return {
      text: set.isDrawn ? 'Snow is on.' : `Snow is on, but this app is not drawing it: ${set.reason}`,
      isTextDisplayOnly: true,
    }
  })

  on('ui.render', { component: 'Backdrop' }, ($, e, next) => {
    if (e.surface !== 'desktop' || e.props.plugin !== 'snefnug') {
      return next(e)
    }

    const { Svg } = $.ui.resolve(e)
    return <Svg source={SNOW} alt="Quiet snowfall" isInteractive />
  })
}

import {
  ANIMATION_TYPES,
  animateThemeChange,
  type AnimationType,
} from '@/utils/theme-transition'

const button = document.createElement('button')
const applyChange = vi.fn()
const animate = vi.fn()
const run = (animationType: AnimationType) =>
  animateThemeChange(button, applyChange, { animationType, duration: 100 })

function mockBrowser() {
  document.startViewTransition = vi.fn((change: () => void) => ({
    ready: Promise.resolve(change()),
  })) as unknown as typeof document.startViewTransition
  document.documentElement.animate = animate
}

beforeEach(() => vi.clearAllMocks())
const removeTransition = () =>
  Reflect.deleteProperty(document, 'startViewTransition')
afterEach(() => void removeTransition())

it('o círculo cresce do botão sobre a tela nova', async () => {
  mockBrowser()
  await run('circle-spread')
  expect(applyChange).toHaveBeenCalledOnce()
  const [{ clipPath }, options] = animate.mock.calls[0]
  expect(clipPath[0]).toBe('circle(0px at 0px 0px)')
  expect(options).toMatchObject({
    duration: 100,
    pseudoElement: '::view-transition-new(root)',
  })
})

it.each(ANIMATION_TYPES)('%s troca o tema uma vez', async (animationType) => {
  mockBrowser()
  await run(animationType)
  expect(applyChange).toHaveBeenCalledOnce()
  expect(animate.mock.calls.length > 0).toBe(animationType !== 'none')
})

it('troca direto quando o navegador não suporta a animação', async () => {
  mockBrowser()
  removeTransition()
  await run('circle-spread')
  expect(applyChange).toHaveBeenCalledOnce()
  expect(animate).not.toHaveBeenCalled()
})

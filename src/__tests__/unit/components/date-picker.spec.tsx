import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { DatePicker } from '@/app/(Authenticated)/solicitacoes/nova/[tipo]/_components/date-picker'

afterEach(() => vi.useRealTimers())

it('em dezembro deixa reservar no ano seguinte, sem trocar o dia escolhido', async () => {
  vi.useFakeTimers({ toFake: ['Date'], now: new Date('2026-12-25T15:00:00Z') })
  const onChange = vi.fn()
  render(
    <DatePicker
      label="Data da aula"
      value=""
      onChange={onChange}
      minimumDays={7}
    />,
  )

  await userEvent.click(screen.getByLabelText('Data da aula'))
  const enabledDays = [...document.querySelectorAll('td button:enabled')]
  await userEvent.click(enabledDays[0])

  expect(onChange).toHaveBeenCalledWith('2027-01-04')
})

import {
  addDays,
  getDateError,
  getToday,
  isBookableDate,
  toIsoDate,
} from '@/modules/reservations/reservation-dates'

const TODAY = '2026-03-02'

describe('datas de reserva', () => {
  it('usa o dia do campus, não o dia em UTC', () => {
    expect(getToday(new Date('2026-03-03T01:30:00Z'))).toBe('2026-03-02')
  })

  it('converte a data local do calendário sem trocar o dia', () => {
    expect(toIsoDate(new Date(2026, 2, 9))).toBe('2026-03-09')
  })

  it('soma dias atravessando o mês', () => {
    expect(addDays('2026-02-27', 3)).toBe('2026-03-02')
  })

  it('aceita exatamente o prazo mínimo de 7 dias e recusa 6', () => {
    expect(isBookableDate('2026-03-09', { today: TODAY, minimumDays: 7 })).toBe(
      true,
    )
    expect(
      isBookableDate('2026-03-09', { today: '2026-03-03', minimumDays: 7 }),
    ).toBe(false)
  })

  it.each([
    ['sábado', '2026-03-14'],
    ['domingo', '2026-03-15'],
    ['feriado de Tiradentes', '2026-04-21'],
    ['feriado de Natal', '2026-12-25'],
    ['data inexistente', '2026-02-31'],
    ['texto qualquer', 'amanhã'],
    ['vazio', ''],
  ])('recusa %s', (_, date) => {
    expect(getDateError(date, { today: TODAY, minimumDays: 7 })).toEqual(
      expect.any(String),
    )
  })
})

import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it } from 'vitest'
import { RecipeBuilder } from '../src/tasks/Task3Recipe'

afterEach(cleanup)

const errors = () => Array.from(document.querySelectorAll('.error')).map((e) => e.textContent)
const names = () =>
  screen.getAllByPlaceholderText(/^Інгредієнт \d$/).map((i) => (i as HTMLInputElement).value)
const amounts = () =>
  screen.getAllByPlaceholderText('Кількість').map((i) => (i as HTMLInputElement).value)
const addBtn = () => screen.getByRole('button', { name: '+ Інгредієнт' }) as HTMLButtonElement
const btn = (name: string) => screen.getByRole('button', { name }) as HTMLButtonElement

async function addRows(user: ReturnType<typeof userEvent.setup>, list: [string, string][]) {
  for (let i = 0; i < list.length; i++) {
    if (i > 0) await user.click(addBtn())
    await user.type(screen.getByPlaceholderText(`Інгредієнт ${i + 1}`), list[i][0])
    await user.type(screen.getAllByPlaceholderText('Кількість')[i], list[i][1])
  }
}

describe('Завдання 3. Конструктор рецепту', () => {
  it('спочатку один рядок інгредієнта; «✕» і «↑» вимкнені', () => {
    render(<RecipeBuilder />)
    expect(names()).toEqual([''])
    expect(btn('Видалити 1').disabled).toBe(true)
    expect(btn('Вгору 1').disabled).toBe(true)
  })

  it('порожня форма: назва, складність, інгредієнт — три помилки, результату немає', async () => {
    const user = userEvent.setup()
    render(<RecipeBuilder />)
    await user.click(btn('Зберегти рецепт'))
    expect(errors()).toEqual(['Вкажіть назву', 'Оцініть складність', 'Заповніть назву та кількість'])
    expect(screen.queryByTestId('result')).toBeNull()
  })

  it('складність через Controller: клік по зірці обирає оцінку, помилка зникає', async () => {
    const user = userEvent.setup()
    render(<RecipeBuilder />)
    await user.click(btn('Зберегти рецепт'))
    await user.click(screen.getByRole('radio', { name: '4 з 5' }))
    expect(screen.getByRole('radio', { name: '4 з 5' }).getAttribute('aria-checked')).toBe('true')
    expect(errors()).not.toContain('Оцініть складність')
  })

  it('«+ Інгредієнт» додає рядки, але не більше 8', async () => {
    const user = userEvent.setup()
    render(<RecipeBuilder />)
    for (let i = 0; i < 7; i++) await user.click(addBtn())
    expect(names()).toHaveLength(8)
    expect(addBtn().disabled).toBe(true)
  })

  it('видалення рядка посередині не «перемішує» значення', async () => {
    const user = userEvent.setup()
    render(<RecipeBuilder />)
    await addRows(user, [['Борошно', '200 г'], ['Цукор', '50 г'], ['Яйця', '2 шт']])
    await user.click(btn('Видалити 2'))
    expect(names()).toEqual(['Борошно', 'Яйця'])
    expect(amounts()).toEqual(['200 г', '2 шт'])
  })

  it('«↑» переміщує інгредієнт вище', async () => {
    const user = userEvent.setup()
    render(<RecipeBuilder />)
    await addRows(user, [['Борошно', '200 г'], ['Молоко', '300 мл']])
    await user.click(btn('Вгору 2'))
    expect(names()).toEqual(['Молоко', 'Борошно'])
    expect(amounts()).toEqual(['300 мл', '200 г'])
  })

  it('незаповнений другий рядок — помилка саме біля нього', async () => {
    const user = userEvent.setup()
    render(<RecipeBuilder />)
    await user.type(screen.getByPlaceholderText('Назва страви'), 'Млинці')
    await user.click(screen.getByRole('radio', { name: '2 з 5' }))
    await addRows(user, [['Борошно', '200 г']])
    await user.click(addBtn())
    await user.click(btn('Зберегти рецепт'))
    expect(errors()).toEqual(['Заповніть назву та кількість'])
    const row2 = screen.getByPlaceholderText('Інгредієнт 2').closest('div')!.parentElement!
    expect(within(row2).getByText('Заповніть назву та кількість')).toBeTruthy()
  })

  it('правильний рецепт: результат з назвою, складністю й інгредієнтами в порядку', async () => {
    const user = userEvent.setup()
    render(<RecipeBuilder />)
    await user.type(screen.getByPlaceholderText('Назва страви'), 'Млинці')
    await user.click(screen.getByRole('radio', { name: '2 з 5' }))
    await addRows(user, [['Борошно', '200 г'], ['Молоко', '300 мл'], ['Яйця', '2 шт']])
    await user.click(btn('Зберегти рецепт'))
    const result = await screen.findByTestId('result')
    expect(within(result).getByText('Млинці')).toBeTruthy()
    expect(within(result).getByText('Складність: 2 / 5')).toBeTruthy()
    expect(within(result).getAllByRole('listitem').map((li) => li.textContent)).toEqual([
      'Борошно — 200 г',
      'Молоко — 300 мл',
      'Яйця — 2 шт',
    ])
  })
})

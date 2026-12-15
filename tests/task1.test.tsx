import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Signup } from '../src/tasks/Task1Signup'

afterEach(cleanup)

const field = (placeholder: string) => screen.getByPlaceholderText(placeholder)
const submit = () => screen.getByRole('button', { name: 'Зареєструватися' })
const errors = () => Array.from(document.querySelectorAll('.error')).map((e) => e.textContent)

async function fill(user: ReturnType<typeof userEvent.setup>, values: Record<string, string>) {
  for (const [placeholder, value] of Object.entries(values)) {
    await user.clear(field(placeholder))
    if (value) await user.type(field(placeholder), value)
  }
}

const VALID = {
  "Ім'я": 'Анна',
  Email: 'anna@knu.edu.ua',
  Вік: '20',
  Пароль: 'react2026',
  'Повторіть пароль': 'react2026',
}

describe('Завдання 1. Реєстрація', () => {
  it('порожня форма: п\'ять повідомлень, onSubmit не викликається', async () => {
    const user = userEvent.setup()
    const onRegister = vi.fn()
    render(<Signup onRegister={onRegister} />)
    await user.click(submit())
    expect(errors()).toEqual([
      "Вкажіть ім'я",
      'Вкажіть email',
      'Вкажіть вік',
      'Вкажіть пароль',
      'Повторіть пароль',
    ])
    expect(onRegister).not.toHaveBeenCalled()
  })

  it('режим onTouched: помилка після виходу з поля, зникає під час введення', async () => {
    const user = userEvent.setup()
    render(<Signup />)
    await user.click(field("Ім'я"))
    expect(errors()).toEqual([])
    await user.tab() // вийшли з поля
    expect(errors()).toEqual(["Вкажіть ім'я"])
    await user.type(field("Ім'я"), 'Анна')
    expect(errors()).not.toContain("Вкажіть ім'я") // виправили — помилка зникла одразу
  })

  it('правила: мінімальна довжина, формат email, вік, пароль, збіг паролів', async () => {
    const user = userEvent.setup()
    render(<Signup />)
    await fill(user, { ...VALID, "Ім'я": 'А', Email: 'anna@', Вік: '15', Пароль: '1234567', 'Повторіть пароль': '7654321' })
    await user.click(submit())
    expect(errors()).toEqual([
      'Мінімум 2 символи',
      'Некоректний email',
      'Від 16 років',
      'Мінімум 8 символів',
      'Паролі не збігаються',
    ])
  })

  it('вік більше 100 — «Не більше 100»', async () => {
    const user = userEvent.setup()
    render(<Signup />)
    await fill(user, { ...VALID, Вік: '101' })
    await user.click(submit())
    expect(errors()).toEqual(['Не більше 100'])
  })

  it('паролі не збігаються — після виправлення помилка зникає', async () => {
    const user = userEvent.setup()
    render(<Signup />)
    await fill(user, { ...VALID, 'Повторіть пароль': 'react2025' })
    await user.click(submit())
    expect(errors()).toEqual(['Паролі не збігаються'])
    await fill(user, { 'Повторіть пароль': 'react2026' })
    expect(errors()).toEqual([])
  })

  it('правильні дані: onSubmit отримує об\'єкт (вік — число) і показує привітання', async () => {
    const user = userEvent.setup()
    const onRegister = vi.fn()
    render(<Signup onRegister={onRegister} />)
    await fill(user, VALID)
    await user.click(submit())
    expect(onRegister).toHaveBeenCalledTimes(1)
    expect(onRegister.mock.calls[0][0]).toEqual({
      name: 'Анна',
      email: 'anna@knu.edu.ua',
      age: 20,
      password: 'react2026',
      confirm: 'react2026',
    })
    expect(screen.getByText('Вітаємо, Анна! Акаунт anna@knu.edu.ua створено.')).toBeTruthy()
  })
})

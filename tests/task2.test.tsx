import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { Consultation } from '../src/tasks/Task2Consultation'

// fetch, відповіддю якого керує тест: respond(true) — успіх, respond(false) — HTTP 500
let respond: (ok: boolean) => void
let fetchMock: ReturnType<typeof vi.fn>

beforeEach(() => {
  fetchMock = vi.fn(
    () =>
      new Promise((resolve) => {
        respond = (ok) => resolve({ ok, status: ok ? 200 : 500, json: async () => ({}) })
      }),
  )
  vi.stubGlobal('fetch', fetchMock)
})
afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

const errors = () => Array.from(document.querySelectorAll('.error')).map((e) => e.textContent)
const submitBtn = () => screen.getByRole('button', { name: /Записатися|Надсилаю…/ })
const message = () => screen.getByPlaceholderText('Ваше питання')
const checkbox = () => screen.getByRole('checkbox', { name: 'Надіслати відповідь на email' })
const body = () => JSON.parse(String((fetchMock.mock.calls[0] as unknown[])[1] && (fetchMock.mock.calls[0][1] as RequestInit).body))

async function fillValid(user: ReturnType<typeof userEvent.setup>) {
  await user.selectOptions(screen.getByLabelText('Тема'), 'react')
  await user.type(message(), 'Як працює useFieldArray?')
}

describe('Завдання 2. Запис на консультацію', () => {
  it('порожня форма: «Оберіть тему», «Опишіть питання», запит не надсилається', async () => {
    const user = userEvent.setup()
    render(<Consultation />)
    await user.click(submitBtn())
    expect(errors()).toEqual(['Оберіть тему', 'Опишіть питання'])
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('лічильник символів оновлюється під час введення', async () => {
    const user = userEvent.setup()
    render(<Consultation />)
    expect(screen.getByTestId('counter').textContent).toBe('0 / 200')
    await user.type(message(), 'Привіт')
    expect(screen.getByTestId('counter').textContent).toBe('6 / 200')
  })

  it('більше 200 символів — «Не більше 200 символів»', async () => {
    const user = userEvent.setup()
    render(<Consultation />)
    await user.selectOptions(screen.getByLabelText('Тема'), 'career')
    await user.click(message())
    await user.paste('а'.repeat(201))
    await user.click(submitBtn())
    expect(errors()).toEqual(['Не більше 200 символів'])
  })

  it('«Є незбережені зміни» з\'являється лише після змін', async () => {
    const user = userEvent.setup()
    render(<Consultation />)
    expect(screen.queryByText('Є незбережені зміни')).toBeNull()
    await user.type(message(), 'Т')
    expect(screen.getByText('Є незбережені зміни')).toBeTruthy()
  })

  it('галочка показує поле Email; воно обов\'язкове й перевіряє формат', async () => {
    const user = userEvent.setup()
    render(<Consultation />)
    expect(screen.queryByPlaceholderText('Email')).toBeNull()
    await user.click(checkbox())
    await fillValid(user)
    await user.click(submitBtn())
    expect(errors()).toEqual(['Вкажіть email'])
    await user.type(screen.getByPlaceholderText('Email'), 'anna@')
    await user.click(submitBtn())
    expect(errors()).toEqual(['Некоректний email'])
    await user.click(checkbox())
    expect(screen.queryByPlaceholderText('Email')).toBeNull()
  })

  it('приховане поле Email не потрапляє в дані запиту', async () => {
    const user = userEvent.setup()
    render(<Consultation />)
    await user.click(checkbox())
    await user.type(screen.getByPlaceholderText('Email'), 'anna@knu.edu.ua')
    await user.click(checkbox())
    await fillValid(user)
    await user.click(submitBtn())
    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(body()).toEqual({ topic: 'react', message: 'Як працює useFieldArray?', needEmail: false })
  })

  it('з галочкою email надсилається разом із заявкою', async () => {
    const user = userEvent.setup()
    render(<Consultation />)
    await fillValid(user)
    await user.click(checkbox())
    await user.type(screen.getByPlaceholderText('Email'), 'anna@knu.edu.ua')
    await user.click(submitBtn())
    expect(body()).toEqual({
      topic: 'react',
      message: 'Як працює useFieldArray?',
      needEmail: true,
      email: 'anna@knu.edu.ua',
    })
  })

  it('під час відправлення кнопка вимкнена й показує «Надсилаю…»; успіх → «Заявку прийнято!»', async () => {
    const user = userEvent.setup()
    render(<Consultation />)
    await fillValid(user)
    await user.click(submitBtn())
    expect(submitBtn().textContent).toBe('Надсилаю…')
    expect((submitBtn() as HTMLButtonElement).disabled).toBe(true)
    respond(true)
    expect(await screen.findByText('Заявку прийнято!')).toBeTruthy()
  })

  it('«Нова заявка» повертає порожню форму', async () => {
    const user = userEvent.setup()
    render(<Consultation />)
    await fillValid(user)
    await user.click(submitBtn())
    respond(true)
    await user.click(await screen.findByRole('button', { name: 'Нова заявка' }))
    expect((message() as HTMLTextAreaElement).value).toBe('')
    expect(screen.queryByText('Є незбережені зміни')).toBeNull()
    expect(screen.getByTestId('counter').textContent).toBe('0 / 200')
  })

  it('помилка сервера: повідомлення, форма зберігає дані, кнопка знову активна', async () => {
    const user = userEvent.setup()
    render(<Consultation />)
    await fillValid(user)
    await user.click(submitBtn())
    respond(false)
    expect(await screen.findByText('Не вдалося надіслати заявку. Спробуйте ще раз')).toBeTruthy()
    expect((message() as HTMLTextAreaElement).value).toBe('Як працює useFieldArray?')
    expect(submitBtn().textContent).toBe('Записатися')
    expect((submitBtn() as HTMLButtonElement).disabled).toBe(false)
  })
})

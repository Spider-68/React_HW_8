import { useState } from "react";
import { useForm } from "react-hook-form";

export interface SignupData {
  name: string;
  email: string;
  age: number;
  password: string;
  confirm: string;
}

interface SignupProps {
  onRegister?: (data: SignupData) => void; // для тестів; у застосунку не передається
}

export function Signup({ onRegister }: SignupProps) {
  const [user, setUser] = useState<SignupData | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SignupData>({ mode: "onTouched" });

  function onSubmit(data: SignupData) {
    onRegister?.(data);
    setUser(data);
  }

  if (user) {
    return (
      <p className="success">
        Вітаємо, {user.name}! Акаунт {user.email} створено.
      </p>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="card" noValidate>
      <h2>Реєстрація</h2>

      <input
        placeholder="Ім'я"
        {...register("name", {
          required: "Вкажіть ім'я",
          minLength: { value: 2, message: "Мінімум 2 символи" },
        })}
      />
      {errors.name && <p className="error">{errors.name.message}</p>}

      <input
        placeholder="Email"
        {...register("email", {
          required: "Вкажіть email",
          pattern: { value: /^\S+@\S+\.\S+$/, message: "Некоректний email" },
        })}
      />
      {errors.email && <p className="error">{errors.email.message}</p>}

      <input
        type="number"
        placeholder="Вік"
        {...register("age", {
          valueAsNumber: true,
          required: "Вкажіть вік",
          min: { value: 16, message: "Від 16 років" },
          max: { value: 100, message: "Не більше 100" },
        })}
      />
      {errors.age && <p className="error">{errors.age.message}</p>}

      <input
        type="password"
        placeholder="Пароль"
        {...register("password", {
          required: "Вкажіть пароль",
          minLength: { value: 8, message: "Мінімум 8 символів" },
        })}
      />
      {errors.password && <p className="error">{errors.password.message}</p>}

      <input
        type="password"
        placeholder="Повторіть пароль"
        {...register("confirm", {
          required: "Повторіть пароль",
          validate: (value, formValues) =>
            value === formValues.password || "Паролі не збігаються",
        })}
      />
      {errors.confirm && <p className="error">{errors.confirm.message}</p>}

      <button className="btn">Зареєструватися</button>
    </form>
  );
}

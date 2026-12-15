import { useState } from "react";
import { useForm, Controller, useFieldArray } from "react-hook-form";
import { StarRating } from "../components/StarRating";

interface Ingredient {
  name: string;
  amount: string;
}

export interface Recipe {
  title: string;
  difficulty: number;
  ingredients: Ingredient[];
}

const MAX_INGREDIENTS = 8;
const EMPTY: Ingredient = { name: "", amount: "" };

export function RecipeBuilder() {
  const [saved, setSaved] = useState<Recipe | null>(null);
  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<Recipe>({
    defaultValues: { title: "", difficulty: 0, ingredients: [EMPTY] },
  });

  const { fields, append, remove, move } = useFieldArray({
    control,
    name: "ingredients",
  });

  return (
    <div className="w-full max-w-md space-y-4">
      <form onSubmit={handleSubmit(setSaved)} className="card" noValidate>
        <h2>Конструктор рецепту</h2>

        <input
          placeholder="Назва страви"
          {...register("title", { required: "Вкажіть назву" })}
        />
        {errors.title && <p className="error">{errors.title.message}</p>}

        <p className="hint">Складність</p>
        <Controller
          control={control}
          name="difficulty"
          rules={{ validate: (value) => value > 0 || "Оцініть складність" }}
          render={({ field }) => (
            <StarRating
              label="Складність"
              value={field.value}
              onChange={field.onChange}
              onBlur={field.onBlur}
            />
          )}
        />
        {errors.difficulty && (
          <p className="error">{errors.difficulty.message}</p>
        )}

        <p className="hint">Інгредієнти</p>
        {fields.map((field, i) => (
          <div key={field.id}>
            <div className="row">
              <input
                placeholder={`Інгредієнт ${i + 1}`}
                {...register(`ingredients.${i}.name`, { required: true })}
              />
              <input
                placeholder="Кількість"
                className="max-w-28"
                {...register(`ingredients.${i}.amount`, { required: true })}
              />
              <button
                type="button"
                className="btn-light"
                aria-label={`Вгору ${i + 1}`}
                disabled={i === 0}
                onClick={() => move(i, i - 1)}
              >
                ↑
              </button>
              <button
                type="button"
                className="btn-light"
                aria-label={`Видалити ${i + 1}`}
                disabled={fields.length === 1}
                onClick={() => remove(i)}
              >
                ✕
              </button>
            </div>
            {errors.ingredients?.[i] && (
              <p className="error mt-1">Заповніть назву та кількість</p>
            )}
          </div>
        ))}

        <button
          type="button"
          className="btn-light"
          disabled={fields.length >= MAX_INGREDIENTS}
          onClick={() => append(EMPTY)}
        >
          + Інгредієнт
        </button>
        <button className="btn">Зберегти рецепт</button>
      </form>

      {saved && (
        <section data-testid="result" className="card">
          <h3 className="font-semibold">{saved.title}</h3>
          <p>Складність: {saved.difficulty} / 5</p>
          <ol className="list-decimal pl-6">
            {saved.ingredients.map((ing, i) => (
              <li key={i}>
                {ing.name} — {ing.amount}
              </li>
            ))}
          </ol>
        </section>
      )}
    </div>
  );
}

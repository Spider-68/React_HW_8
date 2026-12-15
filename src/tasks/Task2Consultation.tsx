import { useForm, useWatch, type Control } from "react-hook-form";
import { sendRequest } from "../api";

interface RequestForm {
  topic: string;
  message: string;
  needEmail: boolean;
  email: string;
}

const TOPICS = [
  { value: "react", label: "React" },
  { value: "typescript", label: "TypeScript" },
  { value: "career", label: "Кар'єра в IT" },
];

const MAX = 200;

// Лічильник символів — окремий компонент
function MessageCounter({ control }: { control: Control<RequestForm> }) {
  const message = useWatch({ control, name: "message" });
  return (
    <p data-testid="counter" className="hint text-right">
      {message.length} / {MAX}
    </p>
  );
}

export function Consultation() {
  const {
    register,
    control,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isDirty, isSubmitting, isSubmitSuccessful },
  } = useForm<RequestForm>({
    defaultValues: { topic: "", message: "", needEmail: false },
    shouldUnregister: true,
  });

  const needEmail = useWatch({ control, name: "needEmail" });

  async function onSubmit(data: RequestForm) {
    try {
      await sendRequest(data);
    } catch {
      setError("root.server", {
        message: "Не вдалося надіслати заявку. Спробуйте ще раз",
      });
    }
  }

  if (isSubmitSuccessful) {
    return (
      <div className="success flex items-center justify-between">
        Заявку прийнято!
        <button type="button" className="btn-light" onClick={() => reset()}>
          Нова заявка
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="card" noValidate>
      <h2>Запис на консультацію</h2>

      <select
        aria-label="Тема"
        {...register("topic", { required: "Оберіть тему" })}
      >
        <option value="">Оберіть тему…</option>
        {TOPICS.map((t) => (
          <option key={t.value} value={t.value}>
            {t.label}
          </option>
        ))}
      </select>
      {errors.topic && <p className="error">{errors.topic.message}</p>}

      <textarea
        rows={4}
        placeholder="Ваше питання"
        {...register("message", {
          required: "Опишіть питання",
          maxLength: { value: MAX, message: "Не більше 200 символів" },
        })}
      />
      <MessageCounter control={control} />
      {errors.message && <p className="error">{errors.message.message}</p>}

      <label className="check">
        <input type="checkbox" {...register("needEmail")} /> Надіслати відповідь
        на email
      </label>
      {needEmail && (
        <input
          placeholder="Email"
          {...register("email", {
            required: "Вкажіть email",
            pattern: { value: /^\S+@\S+\.\S+$/, message: "Некоректний email" },
          })}
        />
      )}
      {errors.email && <p className="error">{errors.email.message}</p>}

      {isDirty && <p className="hint">Є незбережені зміни</p>}
      {errors.root?.server && (
        <p className="error">{errors.root.server.message}</p>
      )}

      <button className="btn" disabled={isSubmitting}>
        {isSubmitting ? "Надсилаю…" : "Записатися"}
      </button>
    </form>
  );
}

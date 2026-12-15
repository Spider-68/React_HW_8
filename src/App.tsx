import { useState } from "react";
import { Signup } from "./tasks/Task1Signup";
import { Consultation } from "./tasks/Task2Consultation";
import { RecipeBuilder } from "./tasks/Task3Recipe";

const tabs = [
  { title: "1. Реєстрація", render: () => <Signup /> },
  { title: "2. Запис на консультацію", render: () => <Consultation /> },
  { title: "3. Конструктор рецепту", render: () => <RecipeBuilder /> },
];

export default function App() {
  const [tab, setTab] = useState(0);

  return (
    <main className="mx-auto max-w-3xl p-6">
      <h1 className="text-2xl font-bold">Практика: форми з React Hook Form</h1>
      <nav className="mt-4 flex gap-2">
        {tabs.map((t, i) => (
          <button
            key={t.title}
            onClick={() => setTab(i)}
            className={
              "rounded-lg px-3 py-1.5 text-sm " +
              (i === tab
                ? "bg-slate-900 text-white"
                : "bg-slate-100 hover:bg-slate-200")
            }
          >
            {t.title}
          </button>
        ))}
      </nav>
      <section key={tab} className="mt-6">
        {tabs[tab].render()}
      </section>
    </main>
  );
}

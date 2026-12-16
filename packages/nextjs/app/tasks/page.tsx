"use client";

import { useState } from "react";
import { Address } from "@scaffold-ui/components";
import type { NextPage } from "next";
import { useAccount } from "wagmi";
import { useScaffoldReadContract, useScaffoldWriteContract, useTargetNetwork } from "~~/hooks/scaffold-eth";

const TasksPage: NextPage = () => {
  const { address: connectedAddress } = useAccount();
  const { targetNetwork } = useTargetNetwork();

  // Данные формы
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [executor, setExecutor] = useState("");
  const [filter, setFilter] = useState<"all" | "active" | "completed">("all");
  const [notification, setNotification] = useState<{
    message: string;
    type: "success" | "error";
  } | null>(null);

  // Подключение к контракту
  const { writeContractAsync, isPending } = useScaffoldWriteContract("TaskChain");

  const { data: tasks, isLoading } = useScaffoldReadContract({
    contractName: "TaskChain",
    functionName: "getTasks",
    watch: true,
  });

  // Создание задачи
  const handleCreateTask = async () => {
    if (!title.trim()) {
      setNotification({
        message: "Введите название задачи.",
        type: "error",
      });
      return;
    }

    if (!/^0x[a-fA-F0-9]{40}$/.test(executor)) {
      setNotification({
        message: "Введите корректный адрес исполнителя.",
        type: "error",
      });
      return;
    }

    try {
      await writeContractAsync({
        functionName: "createTask",
        args: [title.trim(), description.trim(), executor as `0x${string}`],
      });

      setTitle("");
      setDescription("");
      setExecutor("");

      setNotification({
        message: "Задача успешно создана!",
        type: "success",
      });
    } catch (error) {
      console.error("Ошибка создания задачи:", error);
      setNotification({
        message: "Не удалось создать задачу. Проверьте транзакцию.",
        type: "error",
      });
    }
  };

  // Изменение статуса задачи
  const handleToggleStatus = async (taskId: bigint) => {
    try {
      await writeContractAsync({
        functionName: "toggleTaskStatus",
        args: [taskId],
      });

      setNotification({
        message: "Статус задачи успешно изменён!",
        type: "success",
      });
    } catch (error) {
      console.error("Ошибка изменения статуса:", error);
      setNotification({
        message: "Не удалось изменить статус задачи.",
        type: "error",
      });
    }
  };

  // Удаление задачи
  const handleDeleteTask = async (taskId: bigint) => {
    const confirmed = window.confirm("Вы действительно хотите удалить эту задачу?");

    if (!confirmed) return;

    try {
      await writeContractAsync({
        functionName: "deleteTask",
        args: [taskId],
      });

      setNotification({
        message: "Задача успешно удалена!",
        type: "success",
      });
    } catch (error) {
      console.error("Ошибка удаления задачи:", error);
      setNotification({
        message: "Не удалось удалить задачу.",
        type: "error",
      });
    }
  };

  console.log("Задачи из блокчейна:", tasks);

  const visibleTasks = tasks?.filter(task => !task.isDeleted) ?? [];
  const totalTasks = visibleTasks.length;
  const activeTasks = visibleTasks.filter(task => !task.isCompleted).length;
  const completedTasks = visibleTasks.filter(task => task.isCompleted).length;

  return (
    <div className="flex flex-col items-center grow pt-10 px-5">
      <h1 className="text-4xl font-bold mb-2">TaskChain</h1>

      <p className="text-lg opacity-70 mb-4">Децентрализованный журнал выполнения задач</p>

      {/* Уведомления */}
      {notification && (
        <div
          role="alert"
          className={`alert ${notification.type === "success" ? "alert-success" : "alert-error"} w-full max-w-xl mb-6`}
        >
          <span>{notification.message}</span>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => setNotification(null)}
            aria-label="Закрыть уведомление"
          >
            ✕
          </button>
        </div>
      )}

      {/* Подключённый кошелёк */}
      <div className="bg-base-200 rounded-xl p-6 text-center w-full max-w-xl">
        <h2 className="text-xl font-bold mb-3">Ваш кошелёк</h2>

        {connectedAddress ? <Address address={connectedAddress} chain={targetNetwork} /> : <p>Подключите MetaMask</p>}
      </div>

      {/* Форма создания задачи */}
      <div className="bg-base-200 rounded-xl p-6 w-full max-w-xl mt-8">
        <h2 className="text-2xl font-bold mb-5 text-center">Создать задачу</h2>

        <input
          type="text"
          placeholder="Название задачи"
          className="input input-bordered w-full mb-3"
          value={title}
          onChange={e => setTitle(e.target.value)}
        />

        <textarea
          placeholder="Описание задачи (необязательно)"
          className="textarea textarea-bordered w-full mb-3"
          value={description}
          onChange={e => setDescription(e.target.value)}
        />

        <input
          type="text"
          placeholder="Адрес исполнителя (0x...)"
          className="input input-bordered w-full mb-4"
          value={executor}
          onChange={e => setExecutor(e.target.value)}
        />

        <button className="btn btn-primary w-full" onClick={handleCreateTask} disabled={isPending}>
          {isPending ? "Подтвердите транзакцию в MetaMask..." : "Создать задачу"}
        </button>
      </div>

      {/* Список задач */}
      <div className="w-full max-w-4xl mt-10 mb-10 px-4">
        <h2 className="text-2xl font-bold mb-5 text-center">Список задач</h2>

        <div className="grid grid-cols-3 gap-3 mb-6">
          <div className="bg-base-200 rounded-xl p-4 text-center">
            <p className="text-3xl font-bold">{totalTasks}</p>
            <p className="text-sm opacity-70">Всего задач</p>
          </div>

          <div className="bg-base-200 rounded-xl p-4 text-center">
            <p className="text-3xl font-bold text-warning">{activeTasks}</p>
            <p className="text-sm opacity-70">Активные</p>
          </div>

          <div className="bg-base-200 rounded-xl p-4 text-center">
            <p className="text-3xl font-bold text-success">{completedTasks}</p>
            <p className="text-sm opacity-70">Выполненные</p>
          </div>
        </div>

        {/* Фильтры */}
        <div className="flex flex-wrap justify-center gap-3 mb-6">
          <button
            className={`btn btn-sm ${filter === "all" ? "btn-primary" : "btn-outline"}`}
            onClick={() => setFilter("all")}
          >
            Все
          </button>

          <button
            className={`btn btn-sm ${filter === "active" ? "btn-primary" : "btn-outline"}`}
            onClick={() => setFilter("active")}
          >
            Активные
          </button>

          <button
            className={`btn btn-sm ${filter === "completed" ? "btn-primary" : "btn-outline"}`}
            onClick={() => setFilter("completed")}
          >
            Выполненные
          </button>
        </div>

        {isLoading ? (
          <p className="text-center opacity-70">Загрузка задач...</p>
        ) : visibleTasks.length === 0 ? (
          <div className="bg-base-200 rounded-xl p-8 text-center">
            <p className="text-lg font-medium">Задач пока нет</p>
            <p className="opacity-60 mt-2">Создайте первую задачу, чтобы начать работу.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {visibleTasks
              .filter(task => {
                if (filter === "active") return !task.isCompleted;
                if (filter === "completed") return task.isCompleted;
                return true;
              })
              .map(task => (
                <div key={task.id.toString()} className="bg-base-200 rounded-xl p-5 shadow-sm">
                  <div className="flex items-center justify-between gap-3 mb-3">
                    <span className="text-sm opacity-60">Задача #{task.id.toString()}</span>

                    <span className={`badge ${task.isCompleted ? "badge-success" : "badge-warning"}`}>
                      {task.isCompleted ? "Выполнена" : "Не выполнена"}
                    </span>
                  </div>

                  <h3 className="text-xl font-bold">{task.title}</h3>

                  <p className="mt-2 opacity-70">{task.description || "Без описания"}</p>

                  <div className="text-sm mt-4">
                    <p className="mb-2">Автор:</p>
                    <Address address={task.author} />
                  </div>

                  <div className="text-sm mt-3">
                    <p className="mb-2">Исполнитель:</p>
                    <Address address={task.executor} />
                  </div>

                  {connectedAddress?.toLowerCase() === task.executor.toLowerCase() && (
                    <button
                      className="btn btn-primary btn-sm w-full mt-4"
                      onClick={() => handleToggleStatus(task.id)}
                      disabled={isPending}
                    >
                      {isPending ? "Ожидание..." : "Изменить статус"}
                    </button>
                  )}

                  {connectedAddress?.toLowerCase() === task.author.toLowerCase() && (
                    <button
                      className="btn btn-error btn-sm w-full mt-2"
                      onClick={() => handleDeleteTask(task.id)}
                      disabled={isPending}
                    >
                      Удалить задачу
                    </button>
                  )}
                </div>
              ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default TasksPage;

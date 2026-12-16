"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Address } from "@scaffold-ui/components";
import type { NextPage } from "next";
import { hardhat } from "viem/chains";
import { useAccount, useWatchContractEvent } from "wagmi";
import { BugAntIcon, MagnifyingGlassIcon } from "@heroicons/react/24/outline";
import deployedContracts from "~~/contracts/deployedContracts";
import { useScaffoldReadContract, useScaffoldWriteContract, useTargetNetwork } from "~~/hooks/scaffold-eth";

const isAddress = (v: string) => /^0x[a-fA-F0-9]{40}$/.test(v);

const Home: NextPage = () => {
  const { address: connectedAddress } = useAccount();
  const [events, setEvents] = useState<{ id: string; teacher: string; student: string; grade: number; time: string }[]>(
    [],
  );
  const { targetNetwork } = useTargetNetwork();
  useWatchContractEvent({
    address: deployedContracts[hardhat.id].GradesManager.address,
    abi: deployedContracts[hardhat.id].GradesManager.abi,
    eventName: "GradeSet",
    onLogs(logs) {
      console.log("GradeSet event:", logs);

      setEvents(prev => {
        const existingIds = new Set(prev.map(ev => ev.id));

        const newEvents = logs
          .filter(log => {
            const id = `${log.transactionHash}-${log.logIndex}`;
            if (existingIds.has(id)) return false;

            existingIds.add(id);
            return true;
          })
          .map(log => ({
            id: `${log.transactionHash}-${log.logIndex}`,
            teacher: String(log.args.by),
            student: String(log.args.student),
            grade: Number(log.args.grade),
            time: new Date().toLocaleString("ru-RU"),
          }));

        return [...prev, ...newEvents];
      });
    },
  });
  const { data: myGrade, refetch: refetchMy } = useScaffoldReadContract({
    contractName: "GradesManager",
    functionName: "getMyGrade",
    account: connectedAddress,
    watch: true,
  });

  // READ: оценка другого студента
  const [lookupAddr, setLookupAddr] = useState("");

  const lookupArgs = useMemo(() => [isAddress(lookupAddr) ? lookupAddr : undefined] as const, [lookupAddr]);

  const { data: lookedUpGrade, refetch: refetchLookup } = useScaffoldReadContract({
    contractName: "GradesManager",
    functionName: "getGrade",
    args: lookupArgs,
    watch: true,
  });

  // WRITE: выставление оценки
  const [studentAddr, setStudentAddr] = useState("");
  const [gradeVal, setGradeVal] = useState("");
  const [errMsg, setErrMsg] = useState<string | null>(null);

  const { writeContractAsync, isPending } = useScaffoldWriteContract("GradesManager");
  const canSubmit = useMemo(() => {
    const n = Number(gradeVal);
    return isAddress(studentAddr) && Number.isFinite(n) && n >= 0 && n <= 100 && !isPending;
  }, [studentAddr, gradeVal, isPending]);

  async function setGrade() {
    try {
      setErrMsg(null);

      if (!isAddress(studentAddr)) {
        throw new Error("Введите корректный адрес студента (0x...)");
      }

      const n = Number(gradeVal);

      if (!Number.isFinite(n) || n < 0 || n > 100) {
        throw new Error("Оценка должна быть 0..100");
      }

      await writeContractAsync({
        functionName: "setGrade",
        args: [studentAddr as `0x${string}`, n],
      });

      setGradeVal("");
      refetchMy?.();
      refetchLookup?.();
    } catch (e: any) {
      setErrMsg(e?.shortMessage || e?.message || "Transaction failed");
    }
  }
  return (
    <div className="flex flex-col items-center grow pt-10 px-5">
      <h1 className="text-4xl font-bold mb-2">Grades Manager</h1>
      <h2 className="text-xl mb-6">Чтение и запись оценок</h2>

      <div className="mb-8 text-center">
        <p className="font-medium">Подключённый адрес:</p>
        <Address address={connectedAddress} chain={targetNetwork} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full max-w-4xl">
        <div className="bg-base-200 rounded-xl p-6">
          <h3 className="text-xl font-bold mb-3">Моя оценка</h3>
          <p className="text-3xl font-bold">{myGrade === undefined ? "Загрузка..." : myGrade.toString()}</p>
        </div>

        <div className="bg-base-200 rounded-xl p-6">
          <h3 className="text-xl font-bold mb-3">Проверить оценку студента</h3>
          <input
            className="input input-bordered w-full"
            placeholder="Адрес студента (0x...)"
            value={lookupAddr}
            onChange={e => setLookupAddr(e.target.value)}
          />
          <p className="mt-3">Оценка: {lookedUpGrade === undefined ? "Введите адрес" : lookedUpGrade.toString()}</p>
        </div>

        <div className="bg-base-200 rounded-xl p-6 md:col-span-2">
          <h3 className="text-xl font-bold mb-3">Выставить / обновить оценку</h3>

          <input
            className="input input-bordered w-full mb-3"
            placeholder="Адрес студента (0x...)"
            value={studentAddr}
            onChange={e => setStudentAddr(e.target.value)}
          />

          <input
            className="input input-bordered w-full mb-3"
            type="number"
            min="0"
            max="100"
            placeholder="Оценка от 0 до 100"
            value={gradeVal}
            onChange={e => setGradeVal(e.target.value)}
          />

          {errMsg && <p className="text-error mb-3">{errMsg}</p>}

          <button className="btn btn-primary w-full" onClick={setGrade} disabled={!canSubmit}>
            {isPending ? "Подтвердите в MetaMask..." : "Сохранить оценку"}
          </button>
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-6 mt-12 mb-10">
        <div className="bg-base-200 rounded-xl p-6 text-center">
          <BugAntIcon className="h-8 w-8 mx-auto mb-2" />
          <Link href="/debug" className="link">
            Debug Contracts
          </Link>
        </div>

        <div className="bg-base-200 rounded-xl p-6 text-center">
          <MagnifyingGlassIcon className="h-8 w-8 mx-auto mb-2" />
          <Link href="/blockexplorer" className="link">
            Block Explorer
          </Link>
        </div>
      </div>

      {/* История выставления оценок */}
      <div className="bg-base-100 rounded-3xl p-6 shadow mt-10 w-full max-w-4xl">
        <h2 className="text-xl font-semibold mb-3">История выставления оценок</h2>

        {events.length === 0 && <p className="opacity-70">Пока нет событий</p>}

        {events.map((ev, i) => (
          <div key={i} className="border-b border-base-300 py-2 text-sm">
            <p>
              <b>{ev.teacher}</b> поставил <b>{ev.grade}</b> студенту <b>{ev.student}</b>
            </p>
            <p className="opacity-60">{ev.time}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Home;

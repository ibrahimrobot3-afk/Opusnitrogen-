import { useEffect, useMemo, useRef, useState } from "react";
import {
  Activity,
  Cpu,
  HardDrive,
  Play,
  RotateCcw,
  Shield,
  Sparkles,
  Terminal,
  X,
  Zap,
} from "lucide-react";
import { CircuitBoardMaker } from "./CircuitBoardMaker";
import type { FlameMode } from "./types";

interface StarkFoundryModalProps {
  open: boolean;
  initialTab?: "iqbal" | "pcb" | "os";
  onClose: () => void;
  onSynthesizePrompt: (
    prompt: string,
    mode: FlameMode,
    options?: { forceCouncil?: boolean }
  ) => void;
}

type FoundryTab = "iqbal" | "pcb" | "os";
type OutputTarget = "deep" | "multifile" | "artifact" | "council";

interface IqbalMission {
  id: string;
  title: string;
  tag: string;
  summary: string;
  prompt: string;
}

const IQBAL_MISSIONS: IqbalMission[] = [
  {
    id: "distributed-raft",
    title: "Distributed Raft Consensus Engine",
    tag: "Systems · Rust / TS",
    summary: "Leader election, log replication, snapshots, and linearizable read-index under network partitions.",
    prompt:
      "Design and implement a production-grade Distributed Raft Consensus Engine in TypeScript (or Rust) covering leader election, randomized heartbeat timeouts, AppendEntries log compaction, snapshotting, cluster membership changes, and linearizable key-value state machine tests.",
  },
  {
    id: "flight-ekf",
    title: "Drone Flight Controller + Kalman Filter",
    tag: "Embedded · C++20 / DSP",
    summary: "1kHz quaternion EKF sensor fusion fusing dual-IMU + barometer + GPS into cascaded PID motor mixing.",
    prompt:
      "Architect a 1kHz real-time Autonomous Drone Flight Controller in C++20 including an Extended Kalman Filter (quaternion attitude + velocity fusion), cascaded rate/attitude PID loops with anti-windup, DShot ESC mixer, and flight-safety failsafe state machine.",
  },
  {
    id: "bytecode-vm",
    title: "Custom Bytecode Compiler + Register VM",
    tag: "Compilers · Zero Deps",
    summary: "Lexer, Pratt parser, AST type checker, register bytecode emitter, and mark-sweep garbage collector.",
    prompt:
      "Build a complete zero-dependency programming language compiler and register-based Bytecode Virtual Machine in TypeScript: tokenizer, Pratt expression parser, static type checker, peephole optimizer, bytecode disassembler, and tri-color mark-and-sweep GC.",
  },
  {
    id: "zk-crypto-vault",
    title: "Zero-Knowledge Encrypted Auth & Vault",
    tag: "Security · WebCrypto",
    summary: "OPAQUE-style zero-knowledge password auth, Argon2id key stretching, AES-GCM & audit log.",
    prompt:
      "Design a Zero-Knowledge End-to-End Encrypted Secrets Vault architecture: client-side key hierarchy (Argon2id -> HKDF -> AES-GCM/XChaCha20), zero-knowledge challenge-response login protocol, tamper-evident hash-chained audit logs, and full reference code.",
  },
  {
    id: "liquid-sim",
    title: "Interactive Liquid-Glass Physics & Circuit Lab",
    tag: "Opus Nitrogen · HTML5",
    summary: "Flagship interactive 60fps HTML5 Canvas hardware + orbital telemetry workbench in Liquid Glass.",
    prompt:
      "Build a flagship interactive Blue Liquid-Glass HTML5 Canvas Engineering Lab featuring real-time N-body orbital & PID control simulation, live oscilloscope waveform probes, interactive signal bus routing, and real-time performance telemetry.",
  },
];

interface OsTargetConfig {
  id: string;
  name: string;
  arch: string;
  cores: number;
  ramMiB: number;
  entry: string;
  toolchain: string;
  qemuCmd: string;
}

const OS_TARGETS: OsTargetConfig[] = [
  {
    id: "x86_64",
    name: "x86_64 (UEFI / Multiboot2)",
    arch: "x86_64-unknown-none",
    cores: 4,
    ramMiB: 512,
    entry: "GDT + 4-Level PML4 Paging + APIC",
    toolchain: "Rust no_std / C23 + NASM + LLD",
    qemuCmd: "qemu-system-x86_64 -drive format=raw,file=stark_os.img -m 512M -serial stdio",
  },
  {
    id: "riscv64",
    name: "RISC-V RV64GC (OpenSBI)",
    arch: "riscv64gc-unknown-none-elf",
    cores: 4,
    ramMiB: 512,
    entry: "Sv39 MMU + PLIC + CLINT Timer",
    toolchain: "Rust no_std / Clang + OpenSBI",
    qemuCmd: "qemu-system-riscv64 -machine virt -bios default -kernel stark_os.elf -nographic",
  },
  {
    id: "arm64",
    name: "ARM64 AArch64 (Cortex-A72)",
    arch: "aarch64-unknown-none",
    cores: 4,
    ramMiB: 1024,
    entry: "EL2->EL1 Drop + TTBR0/1 + GICv3",
    toolchain: "aarch64-elf-gcc / Rust + U-Boot",
    qemuCmd: "qemu-system-aarch64 -machine virt -cpu cortex-a72 -kernel stark_os.bin -nographic",
  },
  {
    id: "cortexm7",
    name: "ARM Cortex-M7 Hard-RTOS",
    arch: "thumbv7em-none-eabihf",
    cores: 1,
    ramMiB: 1,
    entry: "SysTick 1kHz + PendSV Context Switch + MPU",
    toolchain: "arm-none-eabi-gcc / Rust RTIC",
    qemuCmd: "openocd -f interface/stlink.cfg -f target/stm32h7x.cfg -c 'program stark_rtos.elf verify reset'",
  },
];

const OS_SUBSYSTEMS = [
  { id: "bootloader", label: "Stage-2 Bootloader & linker.ld", defaultOn: true },
  { id: "paging", label: "Virtual Memory & Slab Allocator", defaultOn: true },
  { id: "scheduler", label: "Preemptive SMP Task Scheduler", defaultOn: true },
  { id: "interrupts", label: "IDT / APIC / PLIC Interrupt Vectors", defaultOn: true },
  { id: "drivers", label: "UART + NVMe + VirtIO Block Drivers", defaultOn: true },
  { id: "syscalls", label: "Ring-3 ELF64 Loader & Syscall ABI", defaultOn: true },
  { id: "shell", label: "VFS & Interactive Kernel Shell", defaultOn: true },
];

export function StarkFoundryModal({
  open,
  initialTab = "iqbal",
  onClose,
  onSynthesizePrompt,
}: StarkFoundryModalProps) {
  const [tab, setTab] = useState<FoundryTab>(initialTab);
  const [selectedMissionId, setSelectedMissionId] = useState<string>(IQBAL_MISSIONS[0].id);
  const [iqbalPrompt, setIqbalPrompt] = useState<string>(IQBAL_MISSIONS[0].prompt);
  const [outputTarget, setOutputTarget] = useState<OutputTarget>("deep");
  const [promptError, setPromptError] = useState<string | null>(null);

  // OS Kernel Forge state
  const [osTargetId, setOsTargetId] = useState<string>(OS_TARGETS[0].id);
  const osTarget = useMemo(
    () => OS_TARGETS.find((t) => t.id === osTargetId) ?? OS_TARGETS[0],
    [osTargetId]
  );
  const [enabledSubsystems, setEnabledSubsystems] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(OS_SUBSYSTEMS.map((s) => [s.id, s.defaultOn]))
  );
  const [booted, setBooted] = useState(false);
  const [booting, setBooting] = useState(false);
  const [bootStartedAt, setBootStartedAt] = useState<number>(0);
  const [shellCmd, setShellCmd] = useState("");
  const [terminalLines, setTerminalLines] = useState<string[]>([
    "MARK-VII KERNEL FORGE READY",
    "Select target ISA & subsystems, then click 'Boot Kernel' or run 'boot' below.",
  ]);
  const termEndRef = useRef<HTMLDivElement | null>(null);
  const bootTimersRef = useRef<Array<ReturnType<typeof setTimeout>>>([]);

  const clearBootTimers = () => {
    for (const t of bootTimersRef.current) clearTimeout(t);
    bootTimersRef.current = [];
  };

  useEffect(() => {
    if (open) {
      setTab(initialTab);
      setPromptError(null);
    } else {
      clearBootTimers();
    }
  }, [open, initialTab]);

  useEffect(() => () => clearBootTimers(), []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  useEffect(() => {
    termEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [terminalLines]);

  if (!open) return null;

  const activeSubsCount = OS_SUBSYSTEMS.filter((s) => enabledSubsystems[s.id]).length;
  const kernelReservedMiB = osTarget.ramMiB <= 4 ? 1 : 24 + activeSubsCount * 3;
  const freeRamMiB = Math.max(0, osTarget.ramMiB - kernelReservedMiB);

  const handleRunIqbal = () => {
    const task = iqbalPrompt.trim();
    if (!task) {
      setPromptError("Please enter a task brief or pick one of the engineering missions on the left.");
      return;
    }
    setPromptError(null);

    if (outputTarget === "multifile") {
      onClose();
      onSynthesizePrompt(
        `Deliver a complete, zero-stub multi-file software system using \`// filename: <path>\` headers, edge-case guards, and tests:\n\n${task}`,
        "iqbal"
      );
      return;
    }
    if (outputTarget === "artifact") {
      onClose();
      onSynthesizePrompt(
        `Build a flagship interactive Blue Liquid-Glass HTML5 Simulator Artifact inside <opus_artifact> for this engineering system:\n\n${task}`,
        "iqbal"
      );
      return;
    }
    if (outputTarget === "council") {
      onClose();
      onSynthesizePrompt(task, "iqbal", { forceCouncil: true });
      return;
    }
    onClose();
    onSynthesizePrompt(task, "iqbal");
  };

  const handleBootKernel = () => {
    clearBootTimers();
    setBooting(true);
    setBooted(false);
    const activeSubs = OS_SUBSYSTEMS.filter((s) => enabledSubsystems[s.id]).map((s) => s.label);
    const bootSeq: string[] = [
      `[0.0000] STARK-KERNEL v7.5 (${osTarget.arch}) initializing...`,
      enabledSubsystems.bootloader
        ? `[0.0041] Stage-2 bootloader verified · Entry: ${osTarget.entry}`
        : `[0.0041] Direct payload jump (Stage-2 bootloader bypassed)`,
      enabledSubsystems.paging
        ? `[0.0112] MMU active: ${osTarget.ramMiB} MiB mapped (${kernelReservedMiB} MiB kernel, ${freeRamMiB} MiB free)`
        : `[0.0112] Flat physical addressing mode (${osTarget.ramMiB} MiB identity map)`,
      enabledSubsystems.interrupts
        ? `[0.0189] Interrupt controller online · IRQ vectors installed`
        : `[0.0189] Polling-only trap vector mode`,
      enabledSubsystems.scheduler
        ? `[0.0254] Preemptive SMP Scheduler calibrated across ${osTarget.cores} core(s)`
        : `[0.0254] Cooperative single-thread loop active`,
      enabledSubsystems.drivers
        ? `[0.0320] Drivers loaded: UART0, NVMe/VirtIO-Blk, Framebuffer`
        : `[0.0320] Minimal UART0 console only (storage drivers disabled)`,
      `[0.0410] Active subsystems (${activeSubs.length}/${OS_SUBSYSTEMS.length}): ${activeSubs.join(" | ") || "Core Minimal"}`,
      `Kernel boot complete. Type 'help', 'uname -a', 'memmap', 'free', 'ps', 'irq', 'ls /dev', 'neofetch', or 'reboot'.`,
    ];

    setTerminalLines([]);
    bootSeq.forEach((line, i) => {
      const tid = setTimeout(() => {
        setTerminalLines((prev) => [...prev, line]);
        if (i === bootSeq.length - 1) {
          setBooting(false);
          setBooted(true);
          setBootStartedAt(Date.now());
        }
      }, i * 115);
      bootTimersRef.current.push(tid);
    });
  };

  const runShellCommand = (raw: string) => {
    const cmd = raw.trim();
    if (!cmd) return;
    setShellCmd("");

    if (cmd === "clear") {
      setTerminalLines([]);
      return;
    }
    if (cmd === "boot" || cmd === "reboot") {
      handleBootKernel();
      return;
    }
    if (cmd === "shutdown" || cmd === "halt") {
      clearBootTimers();
      setBooting(false);
      setBooted(false);
      setTerminalLines((prev) => [...prev, `root@stark-os:~# ${cmd}`, "[ACPI] System halted cleanly."]);
      return;
    }

    if (!booted) {
      setTerminalLines((prev) => [
        ...prev,
        `$ ${cmd}`,
        "Kernel is not booted yet. Click 'Boot Kernel' above or type 'boot' first.",
      ]);
      return;
    }

    let out: string[] = [];
    if (cmd === "help") {
      out = [
        "Commands: help, boot, reboot, shutdown, uname -a, memmap, free, ps, irq, ls /dev, cat /proc/cpuinfo, uptime, echo <msg>, neofetch, dmesg, clear",
      ];
    } else if (cmd === "uname -a") {
      out = [`StarkOS 7.5.0-mark7 #1 ${enabledSubsystems.scheduler ? "SMP PREEMPT" : "UP"} ${osTarget.arch} StarkKernel`];
    } else if (cmd === "free") {
      out = [
        `Total: ${osTarget.ramMiB} MiB | Kernel/Slab: ${kernelReservedMiB} MiB | Available: ${freeRamMiB} MiB | Paging: ${enabledSubsystems.paging ? "ON" : "FLAT"}`,
      ];
    } else if (cmd === "memmap") {
      out = [
        enabledSubsystems.bootloader
          ? "0x00000000_00000000 - 0x00000000_000FFFFF  [1 MiB]   Stage-2 Bootloader"
          : "0x00000000_00000000 - 0x00000000_000FFFFF  [1 MiB]   Firmware Vector Table",
        `0x00000000_00100000 - 0x00000000_01FFFFFF  [${kernelReservedMiB} MiB]  Kernel Text/Rodata/BSS`,
        enabledSubsystems.paging
          ? `0x00000000_02000000 - 0x00000000_1FFFFFFF  [${freeRamMiB} MiB] Slab & Frame Pool (Virtual Paged)`
          : `0x00000000_02000000 - 0x00000000_1FFFFFFF  [${freeRamMiB} MiB] Flat Physical Pool`,
      ];
    } else if (cmd === "ps") {
      out = ["PID   CORE  STATE     NAME", "  0   0     RUNNING   kernel_idle"];
      if (enabledSubsystems.shell) out.push("  1   0     RUNNING   init_stark_shell");
      if (enabledSubsystems.scheduler) out.push("  2   1     READY     smp_balancer_daemon");
      if (enabledSubsystems.drivers) out.push("  3   1     SLEEP     nvme_virtio_worker");
      if (enabledSubsystems.syscalls) out.push("  4   2     READY     ring3_elf64_supervisor");
    } else if (cmd === "irq") {
      out = enabledSubsystems.interrupts
        ? [
            `IRQ#0  Timer/${osTarget.id === "riscv64" ? "CLINT" : "APIC"}   48210 ticks`,
            "IRQ#4  UART0_TX_RX     318 events",
            ...(enabledSubsystems.drivers ? ["IRQ#11 VirtIO-NVMe     109 events"] : []),
          ]
        : ["Interrupt vectors disabled in current subsystem profile (polling mode)."];
    } else if (cmd === "ls /dev") {
      const devs = ["ttyS0", "null", "zero", "random"];
      if (enabledSubsystems.drivers) devs.push("nvme0n1", "vda", "fb0");
      if (enabledSubsystems.syscalls) devs.push("syscall0");
      out = [devs.join("  ")];
    } else if (cmd === "cat /proc/cpuinfo") {
      out = [
        `architecture : ${osTarget.arch}`,
        `cores online : ${osTarget.cores}`,
        `boot mode    : ${osTarget.entry}`,
        `toolchain    : ${osTarget.toolchain}`,
      ];
    } else if (cmd === "uptime") {
      const secs = Math.max(1, Math.round((Date.now() - bootStartedAt) / 1000));
      out = [`up ${secs}s · load avg: 0.08, 0.04, 0.01 · ${activeSubsCount} subsystems active`];
    } else if (cmd.startsWith("echo ")) {
      out = [cmd.slice(5)];
    } else if (cmd === "neofetch") {
      out = [
        `OS: StarkOS 7.5 (${osTarget.name})`,
        `Arch: ${osTarget.arch} (${osTarget.cores} cores)`,
        `Toolchain: ${osTarget.toolchain}`,
        `Subsystems: ${activeSubsCount}/${OS_SUBSYSTEMS.length} enabled`,
        `Memory: ${kernelReservedMiB} MiB / ${osTarget.ramMiB} MiB`,
      ];
    } else if (cmd === "dmesg") {
      out = [
        "[0.0041] DTB/ACPI hardware probe verified",
        "[0.0195] Serial console UART0 @ 115200 8N1 active",
        `[0.0380] Active subsystems verified: ${activeSubsCount} module(s), 0 errors`,
      ];
    } else {
      out = [`stark-sh: unknown command '${cmd}'. Type 'help' for commands.`];
    }
    setTerminalLines((prev) => [...prev, `root@stark-os:~# ${cmd}`, ...out]);
  };

  const triggerOsSynthesis = (asArtifact: boolean) => {
    const subs = OS_SUBSYSTEMS.filter((s) => enabledSubsystems[s.id])
      .map((s) => s.label)
      .join(", ");
    const prompt = asArtifact
      ? `Build a flagship interactive Blue Liquid-Glass Custom OS Desktop & Kernel Simulator Artifact targeting ${osTarget.name}. Include an animated bare-metal boot sequence, floating translucent liquid-glass windows, interactive kernel shell (ps, memmap, irq, uname, neofetch, ls /dev), live CPU/Memory page-table visualizer, and Virtual File System explorer.\n\nEnabled Kernel Subsystems: ${subs}`
      : `Build a complete, zero-stub multi-file custom operating system kernel targeting ${osTarget.name} (${osTarget.arch}) using ${osTarget.toolchain}.\nEnabled subsystems: ${subs}.\nDeliver complete drop-in files with // filename headers:\n1. Bootloader / assembly entry (${osTarget.entry})\n2. linker.ld memory layout script\n3. Core kernel main, virtual paging/frame allocator, interrupts, scheduler, UART driver, and interactive shell\n4. Makefile & exact QEMU verification command (${osTarget.qemuCmd}).`;
    onClose();
    onSynthesizePrompt(prompt, asArtifact ? "build" : "code");
  };

  return (
    <div
      className="opus-modal-backdrop fixed inset-0 z-50 flex flex-col bg-[#09090b] text-zinc-100"
      style={{
        backgroundImage:
          "radial-gradient(65% 50% at 15% 10%, rgba(59, 130, 246, 0.08), transparent 68%), radial-gradient(55% 45% at 88% 25%, rgba(161, 161, 170, 0.05), transparent 68%), radial-gradient(60% 50% at 50% 95%, rgba(39, 39, 42, 0.4), transparent 70%)",
      }}
      role="dialog"
      aria-modal="true"
      aria-label="Iqbal & Hardware R&D Foundry"
    >
      {/* Top Dark Obsidian Glass Header */}
      <div className="opus-modal-in mx-auto mt-3 flex w-[calc(100%-24px)] max-w-6xl items-center justify-between gap-3 rounded-[24px] border border-white/12 bg-zinc-900/85 px-4 py-2.5 backdrop-blur-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.1),0_12px_32px_rgba(0,0,0,0.6)]">
        <div className="flex items-center gap-3 min-w-0">
          <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-zinc-600/80 bg-zinc-800/90 text-sky-300 shadow-[0_0_14px_rgba(56,189,248,0.15)]">
            <Zap className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h2 className="text-sm sm:text-base font-bold tracking-wide text-white truncate">
                Iqbal Engineering, PCB &amp; OS Foundry
              </h2>
              <span className="hidden md:inline-flex items-center gap-1 rounded-full border border-white/15 bg-zinc-800 px-2.5 py-0.5 text-[10px] font-semibold tracking-wider text-zinc-200 uppercase">
                <Shield className="h-3 w-3" />
                Hardware &amp; Systems Lab
              </span>
            </div>
            <p className="text-[11px] text-zinc-400 truncate">
              Open anytime via + Menu, /iqbal command, Alt+Click opusAi mark, or Ctrl+Shift+X
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Exit Foundry"
          className="opus-press grid h-9 w-9 place-items-center rounded-full border border-white/15 bg-zinc-800/80 text-zinc-300 hover:bg-zinc-700 hover:text-white shrink-0"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Mode Switcher */}
      <div className="mx-auto mt-3 flex w-[calc(100%-24px)] max-w-6xl items-center justify-between gap-3 flex-wrap">
        <div className="opus-menu-stagger inline-flex flex-wrap items-center gap-1.5 rounded-2xl border border-white/12 bg-zinc-900/90 p-1 backdrop-blur-xl">
          <button
            type="button"
            onClick={() => setTab("iqbal")}
            className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition-all whitespace-nowrap ${
              tab === "iqbal"
                ? "bg-zinc-100 text-zinc-950 shadow-[0_4px_14px_rgba(0,0,0,0.45)]"
                : "text-zinc-400 hover:text-white"
            }`}
          >
            <Zap className="h-3.5 w-3.5" />
            <span>Iqbal Tech · Free</span>
          </button>
          <button
            type="button"
            onClick={() => setTab("pcb")}
            className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition-all whitespace-nowrap ${
              tab === "pcb"
                ? "bg-zinc-100 text-zinc-950 shadow-[0_4px_14px_rgba(0,0,0,0.45)]"
                : "text-zinc-400 hover:text-white"
            }`}
          >
            <Cpu className="h-3.5 w-3.5" />
            <span>Circuit Maker · Opus Nitrogen</span>
          </button>
          <button
            type="button"
            onClick={() => setTab("os")}
            className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition-all whitespace-nowrap ${
              tab === "os"
                ? "bg-zinc-100 text-zinc-950 shadow-[0_4px_14px_rgba(0,0,0,0.45)]"
                : "text-zinc-400 hover:text-white"
            }`}
          >
            <Terminal className="h-3.5 w-3.5" />
            <span>Custom OS &amp; Kernel Forge</span>
          </button>
        </div>

        <div className="flex items-center gap-2 text-[11px] font-mono text-zinc-300 tabular-nums">
          <Activity className="h-3.5 w-3.5 text-emerald-400" />
          <span>100% FREE TIER · GEMINI 4 FLASH HIGH THINKING</span>
        </div>
      </div>

      {/* Main Foundry Workspace */}
      <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-4 overflow-y-auto px-3 sm:px-4 py-4">
        {tab === "iqbal" ? (
          <div className="opus-menu-up grid grid-cols-1 lg:grid-cols-12 gap-4">
            {/* Left Mission Selector */}
            <div className="lg:col-span-5 flex flex-col gap-3 rounded-[24px] border border-white/12 bg-zinc-900/80 p-4 backdrop-blur-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_16px_36px_rgba(0,0,0,0.55)]">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-zinc-100">
                  /iqbal Advanced Tech Mode
                </span>
                <span className="rounded-full border border-emerald-500/35 bg-emerald-500/10 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-300">
                  100% Free Tier
                </span>
              </div>
              <p className="text-xs leading-relaxed text-zinc-400">
                Built for super-complex engineering, math, architecture, hardware, and full-stack tasks — routed free on Gemini 4 Flash at High Thinking and explained clearly.
              </p>

              <div className="opus-menu-stagger space-y-2 pt-1">
                {IQBAL_MISSIONS.map((mission) => {
                  const active = mission.id === selectedMissionId;
                  return (
                    <button
                      key={mission.id}
                      type="button"
                      onClick={() => {
                        setSelectedMissionId(mission.id);
                        setIqbalPrompt(mission.prompt);
                        setPromptError(null);
                      }}
                      className={`w-full rounded-2xl border p-3 text-left transition-all ${
                        active
                          ? "border-zinc-300/60 bg-zinc-800/95 shadow-[0_0_16px_rgba(255,255,255,0.06)]"
                          : "border-white/10 bg-zinc-950/60 hover:bg-zinc-800/60"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-white">{mission.title}</span>
                        <span className="rounded-full border border-white/10 bg-zinc-800 px-2 py-0.5 text-[10px] font-mono text-zinc-200 shrink-0">
                          {mission.tag}
                        </span>
                      </div>
                      <p className="mt-1 text-[11px] leading-snug text-zinc-400">
                        {mission.summary}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Right Super-Complex Task Brief & Launchers */}
            <div className="lg:col-span-7 flex flex-col gap-3">
              <div className="flex flex-1 flex-col gap-3 rounded-[24px] border border-white/12 bg-zinc-900/90 p-4 backdrop-blur-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_16px_36px_rgba(0,0,0,0.55)]">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
                  <div>
                    <div className="text-xs font-bold uppercase tracking-wider text-zinc-100">
                      Complex Task Brief
                    </div>
                    <div className="mt-0.5 text-[11px] text-zinc-400">
                      Press <span className="font-mono text-zinc-200">Ctrl+Enter</span> (or <span className="font-mono text-zinc-200">Cmd+Enter</span>) to run, or type <span className="font-mono text-zinc-200">/iqbal &lt;task&gt;</span> in chat.
                    </div>
                  </div>
                  <span className="rounded-full border border-white/12 bg-zinc-800 px-2.5 py-1 text-[10px] font-mono text-zinc-200">
                    Model: Gemini 4 Flash (Free) · 65K
                  </span>
                </div>

                {/* Output Mode Selector */}
                <div className="opus-menu-stagger flex flex-wrap items-center gap-1.5">
                  {(
                    [
                      ["deep", "Engineering Deep Dive"],
                      ["multifile", "Multi-File Software System"],
                      ["artifact", "Interactive Simulator Artifact"],
                      ["council", "Free Model Council Check"],
                    ] as const
                  ).map(([key, label]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setOutputTarget(key)}
                      className={`opus-press rounded-full px-3 py-1 text-[11px] font-semibold whitespace-nowrap ${
                        outputTarget === key
                          ? "bg-zinc-100 text-zinc-950"
                          : "border border-white/12 bg-zinc-950/60 text-zinc-400 hover:text-white"
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                <textarea
                  value={iqbalPrompt}
                  onChange={(e) => {
                    setIqbalPrompt(e.target.value);
                    if (promptError) setPromptError(null);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
                      e.preventDefault();
                      handleRunIqbal();
                    }
                  }}
                  rows={8}
                  placeholder="Describe any complex engineering system, distributed algorithm, custom compiler, circuit architecture, or OS kernel..."
                  className="flex-1 min-h-[195px] w-full resize-none rounded-2xl border border-white/12 bg-black/60 p-3.5 text-sm leading-relaxed text-zinc-100 placeholder:text-zinc-500 outline-none focus:border-zinc-400"
                />

                {promptError && (
                  <div className="opus-chip-pop rounded-xl border border-rose-500/40 bg-rose-500/15 px-3 py-2 text-xs text-rose-300">
                    {promptError}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[11px] font-mono">
                  <div className="rounded-xl border border-white/10 bg-zinc-950/70 px-3 py-2">
                    <div className="text-zinc-500">COST TIER</div>
                    <div className="font-bold text-emerald-400">100% FREE</div>
                  </div>
                  <div className="rounded-xl border border-white/10 bg-zinc-950/70 px-3 py-2">
                    <div className="text-zinc-500">REASONING</div>
                    <div className="font-bold text-zinc-100">HIGH THINKING</div>
                  </div>
                  <div className="rounded-xl border border-white/10 bg-zinc-950/70 px-3 py-2">
                    <div className="text-zinc-500">OUTPUT FORMAT</div>
                    <div className="font-bold text-zinc-200 uppercase">{outputTarget}</div>
                  </div>
                </div>
              </div>

              <div className="opus-action-bar rounded-[24px] border border-white/12 bg-zinc-900/90 p-4 backdrop-blur-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] flex flex-col sm:flex-row gap-2.5">
                <button
                  type="button"
                  onClick={handleRunIqbal}
                  className="flex-1 inline-flex items-center justify-center gap-2 rounded-full bg-zinc-100 py-2.5 px-4 text-xs font-bold text-zinc-950 shadow-[0_4px_16px_rgba(0,0,0,0.45)] hover:bg-white"
                >
                  <Zap className="h-3.5 w-3.5" />
                  <span>Run in /iqbal Mode (Free)</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const task = iqbalPrompt.trim();
                    if (!task) {
                      setPromptError("Please enter a task brief first.");
                      return;
                    }
                    onClose();
                    onSynthesizePrompt(
                      `Build a flagship interactive Blue Liquid-Glass HTML5 Simulator Artifact for this complex system:\n\n${task}`,
                      "iqbal"
                    );
                  }}
                  className="flex-1 inline-flex items-center justify-center gap-2 rounded-full border border-white/15 bg-zinc-800/80 py-2.5 px-4 text-xs font-semibold text-zinc-100 hover:bg-zinc-700"
                >
                  <Sparkles className="h-3.5 w-3.5 text-zinc-200" />
                  <span>Build Interactive Simulator Artifact</span>
                </button>
              </div>
            </div>
          </div>
        ) : tab === "pcb" ? (
          <div className="opus-menu-up">
            <CircuitBoardMaker
              variant="foundry"
              onSynthesizePrompt={(prompt, mode) => {
                onClose();
                onSynthesizePrompt(prompt, mode);
              }}
            />
          </div>
        ) : (
          <div className="opus-menu-up grid grid-cols-1 lg:grid-cols-12 gap-4">
            {/* Left Architecture & Subsystems */}
            <div className="lg:col-span-5 flex flex-col gap-3 rounded-[24px] border border-white/12 bg-zinc-900/80 p-4 backdrop-blur-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_16px_36px_rgba(0,0,0,0.55)]">
              <div className="text-xs font-bold uppercase tracking-wider text-zinc-200">
                1. Target Silicon &amp; Boot Architecture
              </div>
              <div className="opus-menu-stagger grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2">
                {OS_TARGETS.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => {
                      clearBootTimers();
                      setBooting(false);
                      setBooted(false);
                      setOsTargetId(t.id);
                    }}
                    className={`rounded-2xl border p-3 text-left transition-all ${
                      t.id === osTargetId
                        ? "border-zinc-300/60 bg-zinc-800/95 shadow-[0_0_16px_rgba(255,255,255,0.06)]"
                        : "border-white/10 bg-zinc-950/60 hover:bg-zinc-800/60"
                    }`}
                  >
                    <div className="text-xs font-bold text-white">{t.name}</div>
                    <div className="mt-0.5 text-[11px] font-mono text-zinc-400">{t.entry}</div>
                  </button>
                ))}
              </div>

              <div className="pt-2 text-xs font-bold uppercase tracking-wider text-zinc-200">
                2. Kernel Subsystems ({activeSubsCount}/{OS_SUBSYSTEMS.length})
              </div>
              <div className="space-y-1.5">
                {OS_SUBSYSTEMS.map((sub) => (
                  <label
                    key={sub.id}
                    className="flex items-center justify-between rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-xs cursor-pointer hover:border-white/25"
                  >
                    <span className="text-zinc-200">{sub.label}</span>
                    <input
                      type="checkbox"
                      checked={Boolean(enabledSubsystems[sub.id])}
                      onChange={(e) =>
                        setEnabledSubsystems((prev) => ({
                          ...prev,
                          [sub.id]: e.target.checked,
                        }))
                      }
                      className="accent-zinc-200"
                    />
                  </label>
                ))}
              </div>
            </div>

            {/* Right Live Kernel Console + Telemetry + Build Actions */}
            <div className="lg:col-span-7 flex flex-col gap-3">
              {/* Telemetry Tiles */}
              <div className="grid grid-cols-3 gap-2 font-mono text-xs tabular-nums">
                <div className="rounded-2xl border border-white/12 bg-zinc-900/85 px-3 py-2.5">
                  <div className="text-[10px] text-zinc-500">KERNEL STATUS</div>
                  <div className={`font-bold ${booted ? "text-emerald-400" : booting ? "text-sky-300" : "text-zinc-300"}`}>
                    {booted ? "ONLINE (RING 0)" : booting ? "BOOTING…" : "HALTED"}
                  </div>
                </div>
                <div className="rounded-2xl border border-white/12 bg-zinc-900/85 px-3 py-2.5">
                  <div className="text-[10px] text-zinc-500">MEMORY POOL</div>
                  <div className="font-bold text-zinc-100">
                    {freeRamMiB} / {osTarget.ramMiB} MiB
                  </div>
                </div>
                <div className="rounded-2xl border border-white/12 bg-zinc-900/85 px-3 py-2.5">
                  <div className="text-[10px] text-zinc-500">SMP / PAGING</div>
                  <div className="font-bold text-zinc-100">
                    {osTarget.cores}C · {enabledSubsystems.paging ? "MMU ON" : "FLAT"}
                  </div>
                </div>
              </div>

              <div className="flex flex-col flex-1 rounded-[24px] border border-white/12 bg-zinc-900/90 p-4 backdrop-blur-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_16px_36px_rgba(0,0,0,0.55)]">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-white/10">
                  <div className="flex items-center gap-2">
                    <HardDrive className="h-4 w-4 text-zinc-300" />
                    <span className="text-xs font-bold font-mono text-white">
                      SERIAL CONSOLE · ttyS0 ({osTarget.arch})
                    </span>
                  </div>

                  <div className="opus-action-bar flex items-center gap-2">
                    <button
                      type="button"
                      disabled={booting}
                      onClick={handleBootKernel}
                      className="inline-flex items-center gap-1.5 rounded-full bg-zinc-100 px-3.5 py-1.5 text-xs font-bold text-zinc-950 shadow-md hover:bg-white disabled:opacity-50"
                    >
                      <Play className="h-3 w-3" />
                      <span>{booting ? "Booting…" : booted ? "Reboot Kernel" : "Boot Kernel"}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        clearBootTimers();
                        setBooting(false);
                        setBooted(false);
                        setTerminalLines(["MARK-VII KERNEL FORGE // CONSOLE CLEARED — click 'Boot Kernel' or run 'boot'."]);
                      }}
                      aria-label="Reset console"
                      className="grid h-7 w-7 place-items-center rounded-full border border-white/15 bg-zinc-800 text-zinc-300 hover:text-white"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                {/* Terminal Log Output */}
                <div className="my-3 h-[215px] overflow-y-auto rounded-xl border border-white/10 bg-black/75 p-3 font-mono text-[11px] leading-relaxed text-zinc-200 space-y-1">
                  {terminalLines.map((line, i) => (
                    <div
                      key={`${i}-${line}`}
                      className={
                        line.startsWith("root@stark-os")
                          ? "text-emerald-400 font-semibold"
                          : line.startsWith("[")
                          ? "text-zinc-300"
                          : "text-zinc-200"
                      }
                    >
                      {line}
                    </div>
                  ))}
                  <div ref={termEndRef} />
                </div>

                {/* Quick Command Pills + Input */}
                <div className="space-y-2">
                  <div className="flex flex-wrap gap-1.5">
                    {["boot", "neofetch", "uname -a", "memmap", "free", "ps", "irq", "ls /dev", "uptime"].map(
                      (c) => (
                        <button
                          key={c}
                          type="button"
                          onClick={() => runShellCommand(c)}
                          className="opus-press rounded-full border border-white/12 bg-zinc-800/80 px-2.5 py-0.5 text-[10px] font-mono text-zinc-300 hover:bg-zinc-700 hover:text-white"
                        >
                          {c}
                        </button>
                      )
                    )}
                  </div>

                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      runShellCommand(shellCmd);
                    }}
                    className="flex items-center gap-2"
                  >
                    <span className="font-mono text-xs text-emerald-400 shrink-0">
                      {booted ? "root@stark-os:~#" : "preboot$"}
                    </span>
                    <input
                      type="text"
                      value={shellCmd}
                      onChange={(e) => setShellCmd(e.target.value)}
                      placeholder={
                        booted
                          ? "Enter command (help, free, ps, memmap, neofetch, reboot)..."
                          : "Type 'boot' or click 'Boot Kernel' above..."
                      }
                      className="flex-1 rounded-xl border border-white/12 bg-black/60 px-3 py-1.5 text-xs font-mono text-white outline-none focus:border-zinc-400"
                    />
                  </form>
                </div>
              </div>

              {/* Synthesis Buttons */}
              <div className="opus-action-bar rounded-[24px] border border-white/12 bg-zinc-900/90 p-4 backdrop-blur-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] flex flex-col sm:flex-row gap-2.5">
                <button
                  type="button"
                  onClick={() => triggerOsSynthesis(false)}
                  className="flex-1 inline-flex items-center justify-center gap-2 rounded-full bg-zinc-100 py-2.5 px-4 text-xs font-bold text-zinc-950 shadow-[0_4px_16px_rgba(0,0,0,0.45)] hover:bg-white"
                >
                  <Zap className="h-3.5 w-3.5" />
                  <span>Build Multi-File Kernel &amp; Makefile</span>
                </button>
                <button
                  type="button"
                  onClick={() => triggerOsSynthesis(true)}
                  className="flex-1 inline-flex items-center justify-center gap-2 rounded-full border border-white/15 bg-zinc-800/80 py-2.5 px-4 text-xs font-semibold text-zinc-100 hover:bg-zinc-700"
                >
                  <Sparkles className="h-3.5 w-3.5 text-zinc-200" />
                  <span>Launch Obsidian OS Desktop</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Cpu,
  Download,
  FileCode2,
  GitBranch,
  Grid,
  Layers,
  Loader2,
  Move,
  Plus,
  RotateCw,
  Sparkles,
  Trash2,
  Wrench,
  Zap,
} from "lucide-react";
import type { FlameMode } from "./types";

export interface PcbComponentItem {
  id: string;
  ref: string;
  name: string;
  mpn: string;
  footprint: string;
  rail: string;
  currentMa: number;
  tempC: number;
  bus: string;
  category?: "mcu" | "power" | "usb" | "sensor" | "xtal" | "cap" | "res" | "fet" | "conn" | "led";
  x: number;
  y: number;
  w: number;
  h: number;
  rotation?: 0 | 90 | 180 | 270;
  pins: number;
  role: string;
}

export interface PcbTraceItem {
  id: string;
  from: string;
  to: string;
  layer: "top" | "bottom" | "power" | "gnd";
  net: string;
  width: number;
}

export interface PcbBoardState {
  id: string;
  name: string;
  subtitle: string;
  layersCount: number;
  widthMm: number;
  heightMm: number;
  voltageIn: string;
  stackup: string;
  notes?: string;
  components: PcbComponentItem[];
  traces: PcbTraceItem[];
}

export interface DrcIssue {
  id: string;
  severity: "error" | "warning";
  message: string;
  compId?: string;
}

const STARTER_BOARDS: PcbBoardState[] = [
  {
    id: "arc-core-h7",
    name: "ARC-CORE H7 Flight & Telemetry Board",
    subtitle: "STM32H743VIT6 · Dual IMU · CAN-FD · Synchronous Buck · USB-C",
    layersCount: 4,
    widthMm: 68,
    heightMm: 48,
    voltageIn: "5V–28V DC → 5.0V / 3.3V",
    stackup: "L1: F.Cu (Sig) | L2: Solid GND | L3: PWR (3V3/5V) | L4: B.Cu (Sig)",
    components: [
      {
        id: "u1",
        ref: "U1",
        name: "ARM Cortex-M7 MCU",
        mpn: "STM32H743VIT6",
        footprint: "LQFP-100",
        rail: "3.3V Core",
        currentMa: 195,
        tempC: 44.2,
        bus: "SPI 48MHz",
        category: "mcu",
        x: 0.5,
        y: 0.48,
        w: 0.19,
        h: 0.27,
        rotation: 0,
        pins: 100,
        role: "480MHz dual-precision FPU primary compute & sensor fusion controller",
      },
      {
        id: "c1",
        ref: "C1",
        name: "100nF MLCC Decoupling",
        mpn: "GRM155R71C104KA88",
        footprint: "0402",
        rail: "3.3V Core",
        currentMa: 0,
        tempC: 30.1,
        bus: "Decoupling",
        category: "cap",
        x: 0.36,
        y: 0.41,
        w: 0.055,
        h: 0.045,
        rotation: 0,
        pins: 2,
        role: "High-frequency bypass capacitor placed <1.5mm from VDD pins",
      },
      {
        id: "u2",
        ref: "U2",
        name: "Synchronous Buck PMIC",
        mpn: "TPS54331DR",
        footprint: "SOIC-8",
        rail: "5.0V / 3.3V",
        currentMa: 420,
        tempC: 51.8,
        bus: "Buck 1.2MHz",
        category: "power",
        x: 0.21,
        y: 0.28,
        w: 0.12,
        h: 0.15,
        rotation: 0,
        pins: 8,
        role: "High-efficiency step-down DC-DC regulator with soft-start & OVP",
      },
      {
        id: "u3",
        ref: "U3",
        name: "6-Axis Aerospace IMU",
        mpn: "BMI088",
        footprint: "LGA-16",
        rail: "3.3V Clean",
        currentMa: 18,
        tempC: 37.4,
        bus: "SPI 48MHz",
        category: "sensor",
        x: 0.78,
        y: 0.3,
        w: 0.11,
        h: 0.14,
        rotation: 0,
        pins: 16,
        role: "Vibration-immune gyroscope + accelerometer on isolated analog ground",
      },
      {
        id: "u4",
        ref: "U4",
        name: "CAN-FD Transceiver",
        mpn: "TCAN1044VDRQ1",
        footprint: "SOIC-8",
        rail: "5.0V Bus",
        currentMa: 45,
        tempC: 39.1,
        bus: "CAN-FD 5Mbps",
        category: "conn",
        x: 0.79,
        y: 0.72,
        w: 0.12,
        h: 0.14,
        rotation: 0,
        pins: 8,
        role: "Automotive-grade ±58V fault-protected CAN-FD telemetry bus",
      },
      {
        id: "j1",
        ref: "J1",
        name: "USB-C PD & SWD Debug",
        mpn: "TYPE-C-31-M-12",
        footprint: "USB-C 16P",
        rail: "5V VBUS",
        currentMa: 500,
        tempC: 34.0,
        bus: "USB-C 90Ω",
        category: "usb",
        x: 0.15,
        y: 0.72,
        w: 0.12,
        h: 0.19,
        rotation: 0,
        pins: 16,
        role: "90Ω impedance-matched USB 2.0 + ESD protection diode array",
      },
      {
        id: "y1",
        ref: "Y1",
        name: "25MHz HSE XTAL",
        mpn: "ABM8-25.000MHZ",
        footprint: "SMD-3225",
        rail: "HSE_OSC",
        currentMa: 2,
        tempC: 32.6,
        bus: "SPI 48MHz",
        category: "xtal",
        x: 0.38,
        y: 0.75,
        w: 0.08,
        h: 0.1,
        rotation: 0,
        pins: 4,
        role: "±10ppm low-jitter crystal clock with 12pF NPO load capacitors",
      },
    ],
    traces: [
      { id: "t1", from: "j1", to: "u2", layer: "power", net: "+VBUS_5V", width: 3.4 },
      { id: "t2", from: "u2", to: "c1", layer: "power", net: "+3V3_CORE", width: 3.0 },
      { id: "t3", from: "c1", to: "u1", layer: "power", net: "+3V3_CORE", width: 3.0 },
      { id: "t4", from: "j1", to: "u1", layer: "top", net: "USB_DP_DM_90R", width: 2.0 },
      { id: "t5", from: "y1", to: "u1", layer: "top", net: "HSE_25M_CLK", width: 1.6 },
      { id: "t6", from: "u1", to: "u3", layer: "top", net: "SPI1_IMU_BUS", width: 1.8 },
      { id: "t7", from: "u1", to: "u4", layer: "bottom", net: "FDCAN1_TX_RX", width: 2.0 },
      { id: "t8", from: "j1", to: "u1", layer: "gnd", net: "GND", width: 2.6 },
    ],
  },
  {
    id: "esp32-s3-sensor",
    name: "ESP32-S3 USB-C Environmental Hub",
    subtitle: "Wi-Fi/BLE MCU · BME680 · OLED Header · LiPo Charger",
    layersCount: 4,
    widthMm: 54,
    heightMm: 36,
    voltageIn: "5V USB-C / 3.7V LiPo → 3.3V LDO",
    stackup: "L1: Top Sig | L2: Solid GND | L3: 3V3 PWR | L4: Bot Sig",
    components: [
      {
        id: "u1",
        ref: "U1",
        name: "ESP32-S3-WROOM-1",
        mpn: "ESP32-S3-WROOM-1-N16R8",
        footprint: "SMD-41P",
        rail: "3.3V",
        currentMa: 260,
        tempC: 46.5,
        bus: "SPI 48MHz",
        category: "mcu",
        x: 0.56,
        y: 0.45,
        w: 0.22,
        h: 0.34,
        rotation: 0,
        pins: 41,
        role: "Dual-core 240MHz Wi-Fi/BLE 5 SoC with 16MB Flash & antenna keepout",
      },
      {
        id: "c1",
        ref: "C1",
        name: "100nF + 10uF Bypass",
        mpn: "CL05B104KO5NNNC",
        footprint: "0402",
        rail: "3.3V",
        currentMa: 0,
        tempC: 31.0,
        bus: "Decoupling",
        category: "cap",
        x: 0.4,
        y: 0.44,
        w: 0.06,
        h: 0.05,
        rotation: 0,
        pins: 2,
        role: "Input bulk + local ceramic decoupling for RF TX bursts",
      },
      {
        id: "j1",
        ref: "J1",
        name: "USB-C 16-Pin Receptacle",
        mpn: "USB4105-GF-A",
        footprint: "USB-C 16P",
        rail: "5V VBUS",
        currentMa: 500,
        tempC: 33.2,
        bus: "USB-C 90Ω",
        category: "usb",
        x: 0.14,
        y: 0.5,
        w: 0.11,
        h: 0.22,
        rotation: 0,
        pins: 16,
        role: "Native USB-JTAG + 5V input with 5.1k CC pulldowns",
      },
      {
        id: "u2",
        ref: "U2",
        name: "500mA Low-Noise LDO",
        mpn: "AP2112K-3.3TRG1",
        footprint: "SOT-23-5",
        rail: "3.3V",
        currentMa: 310,
        tempC: 43.0,
        bus: "Buck 1.2MHz",
        category: "power",
        x: 0.29,
        y: 0.27,
        w: 0.09,
        h: 0.11,
        rotation: 0,
        pins: 5,
        role: "3.3V regulated rail with 65dB PSRR for clean sensor analog",
      },
      {
        id: "u3",
        ref: "U3",
        name: "VOC + Pressure Sensor",
        mpn: "BME680",
        footprint: "LGA-8",
        rail: "3.3V",
        currentMa: 12,
        tempC: 35.8,
        bus: "I2C 400kHz",
        category: "sensor",
        x: 0.84,
        y: 0.3,
        w: 0.09,
        h: 0.12,
        rotation: 0,
        pins: 8,
        role: "Gas, humidity, barometric & temperature sensor isolated from heat",
      },
      {
        id: "d1",
        ref: "D1",
        name: "Status RGB NeoPixel",
        mpn: "SK6812MINI-E",
        footprint: "SMD-3528",
        rail: "3.3V",
        currentMa: 20,
        tempC: 32.0,
        bus: "PWM",
        category: "led",
        x: 0.84,
        y: 0.74,
        w: 0.07,
        h: 0.09,
        rotation: 0,
        pins: 4,
        role: "Single-wire status telemetry LED",
      },
    ],
    traces: [
      { id: "s1", from: "j1", to: "u2", layer: "power", net: "+5V_VBUS", width: 3.2 },
      { id: "s2", from: "u2", to: "c1", layer: "power", net: "+3V3", width: 2.8 },
      { id: "s3", from: "c1", to: "u1", layer: "power", net: "+3V3", width: 2.8 },
      { id: "s4", from: "j1", to: "u1", layer: "top", net: "USB_DP_DM", width: 2.0 },
      { id: "s5", from: "u1", to: "u3", layer: "top", net: "I2C0_SDA_SCL", width: 1.6 },
      { id: "s6", from: "u1", to: "d1", layer: "bottom", net: "GPIO48_LED", width: 1.5 },
      { id: "s7", from: "j1", to: "u1", layer: "gnd", net: "GND", width: 2.5 },
    ],
  },
  {
    id: "mini-arc-pdu",
    name: "MINI-ARC Smart GaN Power Unit",
    subtitle: "100V GaN Half-Bridge · INA226 Telemetry · Isolated Drivers · 2oz Copper",
    layersCount: 4,
    widthMm: 74,
    heightMm: 52,
    voltageIn: "12V–60V High-Current → 24V / 5V",
    stackup: "L1: 2oz Top | L2: Solid GND | L3: 2oz Bus | L4: Sense/Ctrl",
    components: [
      {
        id: "u1",
        ref: "Q1",
        name: "100V GaN Power Stage",
        mpn: "EPC2218-GAN",
        footprint: "WLCSP-12",
        rail: "48V Bus",
        currentMa: 4000,
        tempC: 61.5,
        bus: "GaN Gate",
        category: "fet",
        x: 0.52,
        y: 0.34,
        w: 0.17,
        h: 0.2,
        rotation: 0,
        pins: 12,
        role: "Zero-reverse-recovery GaN FETs with Kelvin gate return",
      },
      {
        id: "u2",
        ref: "U2",
        name: "Isolated Half-Bridge Driver",
        mpn: "LMG1210RVRT",
        footprint: "WQFN-19",
        rail: "5V Boot",
        currentMa: 85,
        tempC: 45.1,
        bus: "GaN Gate",
        category: "power",
        x: 0.24,
        y: 0.35,
        w: 0.13,
        h: 0.18,
        rotation: 0,
        pins: 19,
        role: "50MHz ultra-fast 200V GaN driver with dead-time lock",
      },
      {
        id: "u3",
        ref: "U3",
        name: "16-Bit Current/Power Monitor",
        mpn: "INA226AIDGSR",
        footprint: "VSSOP-10",
        rail: "3.3V",
        currentMa: 4,
        tempC: 36.2,
        bus: "CAN-FD 5Mbps",
        category: "mcu",
        x: 0.78,
        y: 0.68,
        w: 0.12,
        h: 0.14,
        rotation: 0,
        pins: 10,
        role: "0.1% Kelvin-sensed shunt power telemetry & over-current trip alert",
      },
      {
        id: "c1",
        ref: "C1",
        name: "100nF Sense Decoupling",
        mpn: "C0402C104K4RAC",
        footprint: "0402",
        rail: "3.3V",
        currentMa: 0,
        tempC: 31.2,
        bus: "Decoupling",
        category: "cap",
        x: 0.65,
        y: 0.68,
        w: 0.055,
        h: 0.045,
        rotation: 0,
        pins: 2,
        role: "Supply bypass capacitor next to INA226 VBUS/VS",
      },
      {
        id: "l1",
        ref: "L1",
        name: "Shielded Power Inductor",
        mpn: "XAL1010-472ME",
        footprint: "10x10mm",
        rail: "48V SW",
        currentMa: 3800,
        tempC: 57.0,
        bus: "Buck 1.2MHz",
        category: "power",
        x: 0.45,
        y: 0.72,
        w: 0.15,
        h: 0.2,
        rotation: 0,
        pins: 2,
        role: "4.7µH ultra-low DCR molded composite power choke",
      },
    ],
    traces: [
      { id: "g1", from: "u2", to: "u1", layer: "top", net: "GAN_HI_LO_GATE", width: 2.2 },
      { id: "g2", from: "u1", to: "l1", layer: "power", net: "SW_NODE_HIGH_I", width: 4.5 },
      { id: "g3", from: "l1", to: "u3", layer: "power", net: "VOUT_SENSE", width: 3.6 },
      { id: "g4", from: "c1", to: "u3", layer: "top", net: "VCC_BYPASS", width: 1.8 },
      { id: "g5", from: "u2", to: "u3", layer: "bottom", net: "I2C_ALERT_BUS", width: 1.8 },
      { id: "g6", from: "u2", to: "u1", layer: "gnd", net: "GND", width: 3.0 },
    ],
  },
];

const PART_LIBRARY: Array<{
  label: string;
  category: NonNullable<PcbComponentItem["category"]>;
  prefix: string;
  name: string;
  mpn: string;
  footprint: string;
  rail: string;
  currentMa: number;
  bus: string;
  w: number;
  h: number;
  pins: number;
  role: string;
}> = [
  {
    label: "MCU",
    category: "mcu",
    prefix: "U",
    name: "RP2040 Dual ARM MCU",
    mpn: "RP2040-QFN56",
    footprint: "QFN-56",
    rail: "3.3V",
    currentMa: 90,
    bus: "SPI 48MHz",
    w: 0.13,
    h: 0.17,
    pins: 56,
    role: "Dual Cortex-M0+ controller with programmable I/O state machines",
  },
  {
    label: "Buck/LDO",
    category: "power",
    prefix: "U",
    name: "3.3V 2A Sync Buck",
    mpn: "TPS62825DMQT",
    footprint: "QFN-8",
    rail: "3.3V",
    currentMa: 250,
    bus: "Buck 1.2MHz",
    w: 0.1,
    h: 0.12,
    pins: 8,
    role: "High-efficiency 2.4V–5.5V to 3.3V step-down converter",
  },
  {
    label: "USB-C",
    category: "usb",
    prefix: "J",
    name: "USB-C 16P Port",
    mpn: "TYPE-C-31-M-12",
    footprint: "USB-C 16P",
    rail: "5V VBUS",
    currentMa: 500,
    bus: "USB-C 90Ω",
    w: 0.11,
    h: 0.17,
    pins: 16,
    role: "USB 2.0 + CC1/CC2 5.1k power delivery interface",
  },
  {
    label: "IMU Sensor",
    category: "sensor",
    prefix: "U",
    name: "6-Axis IMU",
    mpn: "ICM-42688-P",
    footprint: "LGA-14",
    rail: "3.3V",
    currentMa: 8,
    bus: "SPI 48MHz",
    w: 0.09,
    h: 0.11,
    pins: 14,
    role: "High-precision 3-axis gyro + 3-axis accelerometer",
  },
  {
    label: "100nF Cap",
    category: "cap",
    prefix: "C",
    name: "100nF MLCC Capacitor",
    mpn: "CL05B104KO5NNNC",
    footprint: "0402",
    rail: "3.3V",
    currentMa: 0,
    bus: "Decoupling",
    w: 0.055,
    h: 0.045,
    pins: 2,
    role: "Local ceramic bypass / decoupling capacitor",
  },
  {
    label: "Resistor",
    category: "res",
    prefix: "R",
    name: "5.1kΩ 1% Resistor",
    mpn: "RC0402FR-075K1L",
    footprint: "0402",
    rail: "Signal",
    currentMa: 1,
    bus: "I2C 400kHz",
    w: 0.055,
    h: 0.045,
    pins: 2,
    role: "Pull-up / current-limiting precision SMD resistor",
  },
  {
    label: "Crystal",
    category: "xtal",
    prefix: "Y",
    name: "16MHz Crystal",
    mpn: "ABM8G-16.000MHZ",
    footprint: "SMD-3225",
    rail: "OSC",
    currentMa: 2,
    bus: "SPI 48MHz",
    w: 0.075,
    h: 0.09,
    pins: 4,
    role: "Low-ESR reference crystal oscillator",
  },
  {
    label: "Status LED",
    category: "led",
    prefix: "D",
    name: "Emerald Status LED",
    mpn: "LTST-C191KGKT",
    footprint: "0603",
    rail: "3.3V",
    currentMa: 10,
    bus: "PWM",
    w: 0.06,
    h: 0.048,
    pins: 2,
    role: "Diagnostic heartbeat indicator LED",
  },
];

function computeBoardDrc(board: PcbBoardState): DrcIssue[] {
  const issues: DrcIssue[] = [];
  const comps = board.components;

  if (comps.length === 0) {
    issues.push({
      id: "empty",
      severity: "error",
      message: "Board has zero components placed.",
    });
    return issues;
  }

  for (const c of comps) {
    const rw = c.rotation === 90 || c.rotation === 270 ? c.h : c.w;
    const rh = c.rotation === 90 || c.rotation === 270 ? c.w : c.h;
    if (c.x - rw / 2 < 0.02 || c.x + rw / 2 > 0.98 || c.y - rh / 2 < 0.02 || c.y + rh / 2 > 0.98) {
      issues.push({
        id: `edge-${c.id}`,
        severity: "error",
        message: `${c.ref} (${c.mpn}) violates 1.2mm board edge clearance.`,
        compId: c.id,
      });
    }
  }

  for (let i = 0; i < comps.length; i++) {
    const a = comps[i];
    const aw = a.rotation === 90 || a.rotation === 270 ? a.h : a.w;
    const ah = a.rotation === 90 || a.rotation === 270 ? a.w : a.h;
    for (let j = i + 1; j < comps.length; j++) {
      const b = comps[j];
      const bw = b.rotation === 90 || b.rotation === 270 ? b.h : b.w;
      const bh = b.rotation === 90 || b.rotation === 270 ? b.w : b.h;
      const overlapX = Math.abs(a.x - b.x) < (aw + bw) * 0.48;
      const overlapY = Math.abs(a.y - b.y) < (ah + bh) * 0.48;
      if (overlapX && overlapY) {
        issues.push({
          id: `overlap-${a.id}-${b.id}`,
          severity: "error",
          message: `Courtyard collision between ${a.ref} and ${b.ref}. Drag one apart.`,
          compId: b.id,
        });
      }
    }
  }

  const mcus = comps.filter((c) => c.category === "mcu" || /^U1$/i.test(c.ref) || /mcu|soc|esp|stm|rp2040/i.test(c.name));
  const caps = comps.filter((c) => c.category === "cap" || /^C/i.test(c.ref));
  if (mcus.length > 0 && caps.length === 0) {
    issues.push({
      id: "missing-decoupling",
      severity: "warning",
      message: `${mcus[0].ref} has no decoupling capacitor (100nF 0402 recommended <2mm from VDD).`,
      compId: mcus[0].id,
    });
  }

  const hasGnd = board.traces.some((t) => t.layer === "gnd" || /gnd/i.test(t.net));
  if (!hasGnd && board.traces.length > 0) {
    issues.push({
      id: "missing-gnd",
      severity: "warning",
      message: "No explicit GND return trace routed yet (relying on L2 copper pour).",
    });
  }

  for (const tr of board.traces) {
    if (tr.layer === "power" && tr.width < 2.2) {
      issues.push({
        id: `thin-pwr-${tr.id}`,
        severity: "warning",
        message: `Power trace "${tr.net}" (${tr.width.toFixed(1)}px) is narrow for high current.`,
      });
    }
  }

  return issues;
}

function downloadTextFile(filename: string, content: string, mime = "text/plain;charset=utf-8") {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function generateKiCadPcb(board: PcbBoardState): string {
  const fps = board.components
    .map((c) => {
      const mmX = (c.x * board.widthMm).toFixed(2);
      const mmY = (c.y * board.heightMm).toFixed(2);
      return `  (footprint "${c.footprint}" (layer "F.Cu")
    (at ${mmX} ${mmY} ${c.rotation || 0})
    (fp_text reference "${c.ref}" (at 0 -2.5) (layer "F.SilkS"))
    (fp_text value "${c.mpn}" (at 0 2.5) (layer "F.Fab"))
  )`;
    })
    .join("\n");

  const compMap = new Map(board.components.map((c) => [c.id, c]));
  const segs = board.traces
    .map((t) => {
      const c1 = compMap.get(t.from);
      const c2 = compMap.get(t.to);
      if (!c1 || !c2) return "";
      const x1 = (c1.x * board.widthMm).toFixed(2);
      const y1 = (c1.y * board.heightMm).toFixed(2);
      const x2 = (c2.x * board.widthMm).toFixed(2);
      const y2 = (c2.y * board.heightMm).toFixed(2);
      const layer = t.layer === "bottom" ? "B.Cu" : t.layer === "power" ? "In2.Cu" : t.layer === "gnd" ? "In1.Cu" : "F.Cu";
      return `  (segment (start ${x1} ${y1}) (end ${x2} ${y2}) (width ${(t.width * 0.18).toFixed(2)}) (layer "${layer}") (net "${t.net}"))`;
    })
    .filter(Boolean)
    .join("\n");

  return `(kicad_pcb (version 20240108) (generator opus_circuit_maker)
  (general (thickness 1.6))
  (paper "A4")
  (title_block (title "${board.name}") (comment 1 "${board.subtitle}"))
  (gr_rect (start 0 0) (end ${board.widthMm} ${board.heightMm}) (layer "Edge.Cuts") (width 0.15))
${fps}
${segs}
)
`;
}

function generateBomCsv(board: PcbBoardState): string {
  const rows = [
    ["Ref", "Name", "MPN", "Footprint", "Rail", "Current_mA", "Bus", "Pins", "Notes"].join(","),
    ...board.components.map((c) =>
      [c.ref, c.name, c.mpn, c.footprint, c.rail, c.currentMa, c.bus, c.pins, c.role]
        .map((v) => `"${String(v).replace(/"/g, '""')}"`)
        .join(",")
    ),
  ];
  return rows.join("\n");
}

function generateBoardSvg(board: PcbBoardState): string {
  const w = 680;
  const h = 440;
  const pad = 28;
  const bw = w - pad * 2;
  const bh = h - pad * 2;
  const compMap = new Map(board.components.map((c) => [c.id, c]));

  const traceSvg = board.traces
    .map((tr) => {
      const c1 = compMap.get(tr.from);
      const c2 = compMap.get(tr.to);
      if (!c1 || !c2) return "";
      const x1 = pad + c1.x * bw;
      const y1 = pad + c1.y * bh;
      const x2 = pad + c2.x * bw;
      const y2 = pad + c2.y * bh;
      const mx = x1 + (x2 - x1) * 0.55;
      const stroke =
        tr.layer === "power"
          ? "#facc15"
          : tr.layer === "gnd"
          ? "#38bdf8"
          : tr.layer === "bottom"
          ? "#a1a1aa"
          : "#34d399";
      return `<polyline points="${x1},${y1} ${mx},${y1} ${mx},${y2} ${x2},${y2}" fill="none" stroke="${stroke}" stroke-width="${tr.width}" stroke-linecap="round" stroke-linejoin="round" opacity="0.88" />`;
    })
    .join("\n");

  const compSvg = board.components
    .map((c) => {
      const rw = c.rotation === 90 || c.rotation === 270 ? c.h : c.w;
      const rh = c.rotation === 90 || c.rotation === 270 ? c.w : c.h;
      const cx = pad + c.x * bw;
      const cy = pad + c.y * bh;
      const cw = rw * bw;
      const ch = rh * bh;
      return `<g>
        <rect x="${cx - cw / 2}" y="${cy - ch / 2}" width="${cw}" height="${ch}" rx="6" fill="#18181b" stroke="#d4d4d8" stroke-width="1.5" />
        <text x="${cx}" y="${cy - 2}" fill="#ffffff" font-family="monospace" font-size="11" font-weight="700" text-anchor="middle">${c.ref}</text>
        <text x="${cx}" y="${cy + 11}" fill="#a1a1aa" font-family="monospace" font-size="9" text-anchor="middle">${c.footprint}</text>
      </g>`;
    })
    .join("\n");

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}">
  <rect width="${w}" height="${h}" fill="#09090b" />
  <rect x="${pad}" y="${pad}" width="${bw}" height="${bh}" rx="16" fill="#111418" stroke="#52525b" stroke-width="2" />
  ${traceSvg}
  ${compSvg}
</svg>`;
}

interface CircuitBoardMakerProps {
  variant?: "workspace" | "foundry";
  onSynthesizePrompt?: (prompt: string, mode: FlameMode) => void;
}

export function CircuitBoardMaker({
  variant = "workspace",
  onSynthesizePrompt,
}: CircuitBoardMakerProps) {
  const [board, setBoard] = useState<PcbBoardState>(() => structuredClone(STARTER_BOARDS[0]));
  const [selectedCompId, setSelectedCompId] = useState<string>(STARTER_BOARDS[0].components[0].id);
  const [viewMode, setViewMode] = useState<"pcb" | "schematic">("pcb");
  const [tool, setTool] = useState<"select" | "route">("select");
  const [routeLayer, setRouteLayer] = useState<PcbTraceItem["layer"]>("top");
  const [routeFromId, setRouteFromId] = useState<string | null>(null);
  const [snapGrid, setSnapGrid] = useState(true);
  const [layers, setLayers] = useState({
    top: true,
    bottom: true,
    power: true,
    gnd: true,
    silkscreen: true,
    flow: true,
  });

  const [aiPrompt, setAiPrompt] = useState("");
  const [aiGenerating, setAiGenerating] = useState(false);
  const [aiStatus, setAiStatus] = useState<string | null>(null);
  const [drcChecked, setDrcChecked] = useState(false);

  const dragRef = useRef<{ compId: string; dx: number; dy: number } | null>(null);
  const pcbCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const scopeCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const selectedComp = useMemo(
    () => board.components.find((c) => c.id === selectedCompId) ?? board.components[0] ?? null,
    [board.components, selectedCompId]
  );

  const drcIssues = useMemo(() => computeBoardDrc(board), [board]);
  const drcErrors = drcIssues.filter((d) => d.severity === "error").length;

  const powerStats = useMemo(() => {
    const totalMa = board.components.reduce((acc, c) => acc + (c.currentMa || 0), 0);
    const maxTempC = board.components.reduce((acc, c) => Math.max(acc, c.tempC || 30), 25);
    const watts = ((totalMa / 1000) * 3.8).toFixed(2);
    return { totalMa, maxTempC, watts };
  }, [board.components]);

  const loadPreset = (presetId: string) => {
    const found = STARTER_BOARDS.find((b) => b.id === presetId) ?? STARTER_BOARDS[0];
    const cloned = structuredClone(found);
    setBoard(cloned);
    setSelectedCompId(cloned.components[0]?.id || "");
    setRouteFromId(null);
    setDrcChecked(false);
    setAiStatus(null);
  };

  const createBlankBoard = () => {
    const blank: PcbBoardState = {
      id: `custom-${Date.now()}`,
      name: "Custom User PCB v1.0",
      subtitle: "4-Layer FR-4 · User Designed Hardware",
      layersCount: 4,
      widthMm: 60,
      heightMm: 42,
      voltageIn: "5V USB-C → 3.3V",
      stackup: "L1: F.Cu | L2: Solid GND | L3: PWR | L4: B.Cu",
      components: [
        {
          id: "u1",
          ref: "U1",
          name: "RP2040 Dual ARM MCU",
          mpn: "RP2040-QFN56",
          footprint: "QFN-56",
          rail: "3.3V",
          currentMa: 90,
          tempC: 39.0,
          bus: "SPI 48MHz",
          category: "mcu",
          x: 0.5,
          y: 0.5,
          w: 0.14,
          h: 0.18,
          rotation: 0,
          pins: 56,
          role: "Primary microcontroller",
        },
        {
          id: "c1",
          ref: "C1",
          name: "100nF MLCC Capacitor",
          mpn: "CL05B104KO5NNNC",
          footprint: "0402",
          rail: "3.3V",
          currentMa: 0,
          tempC: 30.0,
          bus: "Decoupling",
          category: "cap",
          x: 0.36,
          y: 0.5,
          w: 0.055,
          h: 0.045,
          rotation: 0,
          pins: 2,
          role: "VDD bypass capacitor",
        },
      ],
      traces: [
        { id: "tr1", from: "c1", to: "u1", layer: "power", net: "+3V3", width: 2.8 },
      ],
    };
    setBoard(blank);
    setSelectedCompId("u1");
    setRouteFromId(null);
    setDrcChecked(false);
    setAiStatus(null);
  };

  const handleAddPart = (tpl: (typeof PART_LIBRARY)[number]) => {
    const existingCount = board.components.filter((c) => c.ref.startsWith(tpl.prefix)).length;
    const ref = `${tpl.prefix}${existingCount + 1}`;
    const id = `cmp_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`;
    const newPart: PcbComponentItem = {
      id,
      ref,
      name: tpl.name,
      mpn: tpl.mpn,
      footprint: tpl.footprint,
      rail: tpl.rail,
      currentMa: tpl.currentMa,
      tempC: 33.5,
      bus: tpl.bus,
      category: tpl.category,
      x: 0.22 + ((board.components.length * 0.11) % 0.56),
      y: 0.24 + ((board.components.length * 0.13) % 0.52),
      w: tpl.w,
      h: tpl.h,
      rotation: 0,
      pins: tpl.pins,
      role: tpl.role,
    };
    setBoard((prev) => ({
      ...prev,
      components: [...prev.components, newPart],
    }));
    setSelectedCompId(id);
    setDrcChecked(false);
  };

  const handleRotateSelected = () => {
    if (!selectedComp) return;
    setBoard((prev) => ({
      ...prev,
      components: prev.components.map((c) =>
        c.id === selectedComp.id
          ? { ...c, rotation: (((c.rotation || 0) + 90) % 360) as 0 | 90 | 180 | 270 }
          : c
      ),
    }));
    setDrcChecked(false);
  };

  const handleDeleteSelected = () => {
    if (!selectedComp) return;
    setBoard((prev) => {
      const remaining = prev.components.filter((c) => c.id !== selectedComp.id);
      return {
        ...prev,
        components: remaining,
        traces: prev.traces.filter((t) => t.from !== selectedComp.id && t.to !== selectedComp.id),
      };
    });
    setSelectedCompId((prev) => {
      const next = board.components.find((c) => c.id !== prev);
      return next?.id || "";
    });
    setDrcChecked(false);
  };

  const handleGenerateAiPcb = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = aiPrompt.trim();
    if (!clean || aiGenerating) return;
    setAiGenerating(true);
    setAiStatus("Synthesizing PCB blueprint with Gemini 4 Flash (Free)...");
    try {
      const res = await fetch("/api/opus/generate-pcb", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: clean }),
      });
      const json = (await res.json().catch(() => ({}))) as {
        pcb?: {
          name?: string;
          subtitle?: string;
          layersCount?: number;
          widthMm?: number;
          heightMm?: number;
          voltageIn?: string;
          stackup?: string;
          notes?: string;
          components?: Array<Partial<PcbComponentItem>>;
          traces?: Array<Partial<PcbTraceItem>>;
        };
        error?: string;
      };
      if (!res.ok || !json.pcb || !Array.isArray(json.pcb.components)) {
        throw new Error(json.error || `PCB generation failed (${res.status})`);
      }

      const raw = json.pcb;
      const normalizedComps: PcbComponentItem[] = (raw.components || []).map((c, idx) => ({
        id: String(c.id || `c_${idx + 1}`),
        ref: String(c.ref || `U${idx + 1}`),
        name: String(c.name || "Component"),
        mpn: String(c.mpn || "GENERIC"),
        footprint: String(c.footprint || "SMD"),
        rail: String(c.rail || "3.3V"),
        currentMa: Number(c.currentMa) || 10,
        tempC: Number(c.tempC) || 35,
        bus: String(c.bus || "SPI 48MHz"),
        category: c.category || "mcu",
        x: Math.min(0.9, Math.max(0.1, Number(c.x) || 0.2 + idx * 0.1)),
        y: Math.min(0.88, Math.max(0.12, Number(c.y) || 0.35)),
        w: Math.min(0.26, Math.max(0.05, Number(c.w) || 0.11)),
        h: Math.min(0.32, Math.max(0.045, Number(c.h) || 0.12)),
        rotation: 0,
        pins: Number(c.pins) || 8,
        role: String(c.role || "Generated hardware block"),
      }));

      const compIds = new Set(normalizedComps.map((c) => c.id));
      const normalizedTraces: PcbTraceItem[] = (raw.traces || [])
        .filter((t) => t.from && t.to && compIds.has(String(t.from)) && compIds.has(String(t.to)))
        .map((t, idx) => ({
          id: `ai_tr_${idx + 1}`,
          from: String(t.from),
          to: String(t.to),
          layer: t.layer === "bottom" || t.layer === "power" || t.layer === "gnd" ? t.layer : "top",
          net: String(t.net || "SIG"),
          width: Math.min(5, Math.max(1.4, Number(t.width) || 2)),
        }));

      const nextBoard: PcbBoardState = {
        id: `ai-${Date.now()}`,
        name: raw.name || "AI Designed PCB",
        subtitle: raw.subtitle || clean.slice(0, 72),
        layersCount: Number(raw.layersCount) || 4,
        widthMm: Number(raw.widthMm) || 68,
        heightMm: Number(raw.heightMm) || 48,
        voltageIn: raw.voltageIn || "5V USB-C → 3.3V",
        stackup: raw.stackup || "L1: F.Cu | L2: GND | L3: PWR | L4: B.Cu",
        notes: raw.notes,
        components: normalizedComps,
        traces: normalizedTraces,
      };
      setBoard(nextBoard);
      setSelectedCompId(normalizedComps[0]?.id || "");
      setDrcChecked(true);
      setAiStatus(`Generated "${nextBoard.name}" (${normalizedComps.length} parts, ${normalizedTraces.length} routed nets) — 100% free.`);
      setAiPrompt("");
    } catch (err) {
      setAiStatus(err instanceof Error ? err.message : "Could not generate circuit.");
    } finally {
      setAiGenerating(false);
    }
  };

  // Canvas PCB / Schematic drawing loop
  useEffect(() => {
    const canvas = pcbCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    const draw = (ms: number) => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(320, Math.floor(rect.width));
      const h = Math.max(240, Math.floor(rect.height));
      if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
        canvas.width = w * dpr;
        canvas.height = h * dpr;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      const pad = 22;
      const bw = w - pad * 2;
      const bh = h - pad * 2;

      if (viewMode === "schematic") {
        // Blueprint schematic grid
        ctx.fillStyle = "#081428";
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = "rgba(96, 165, 250, 0.12)";
        ctx.lineWidth = 1;
        for (let gx = 0; gx < w; gx += 20) {
          ctx.beginPath();
          ctx.moveTo(gx, 0);
          ctx.lineTo(gx, h);
          ctx.stroke();
        }
        for (let gy = 0; gy < h; gy += 20) {
          ctx.beginPath();
          ctx.moveTo(0, gy);
          ctx.lineTo(w, gy);
          ctx.stroke();
        }
      } else {
        const boardGrad = ctx.createLinearGradient(pad, pad, pad + bw, pad + bh);
        boardGrad.addColorStop(0, "rgba(22, 26, 33, 0.98)");
        boardGrad.addColorStop(0.5, "rgba(15, 18, 24, 0.99)");
        boardGrad.addColorStop(1, "rgba(10, 12, 16, 1)");
        ctx.beginPath();
        ctx.roundRect(pad, pad, bw, bh, 14);
        ctx.fillStyle = boardGrad;
        ctx.fill();
        ctx.lineWidth = 1.6;
        ctx.strokeStyle = "rgba(161, 161, 170, 0.36)";
        ctx.stroke();

        ctx.strokeStyle = "rgba(255, 255, 255, 0.055)";
        ctx.lineWidth = 1;
        const stepX = bw / Math.max(12, Math.round(board.widthMm / 4));
        const stepY = bh / Math.max(8, Math.round(board.heightMm / 4));
        for (let gx = pad + stepX; gx < pad + bw; gx += stepX) {
          ctx.beginPath();
          ctx.moveTo(gx, pad + 4);
          ctx.lineTo(gx, pad + bh - 4);
          ctx.stroke();
        }
        for (let gy = pad + stepY; gy < pad + bh; gy += stepY) {
          ctx.beginPath();
          ctx.moveTo(pad + 4, gy);
          ctx.lineTo(pad + bw - 4, gy);
          ctx.stroke();
        }

        const holes = [
          [pad + 14, pad + 14],
          [pad + bw - 14, pad + 14],
          [pad + 14, pad + bh - 14],
          [pad + bw - 14, pad + bh - 14],
        ];
        for (const [hx, hy] of holes) {
          ctx.beginPath();
          ctx.arc(hx, hy, 6.2, 0, Math.PI * 2);
          ctx.fillStyle = "rgba(250, 204, 21, 0.85)";
          ctx.fill();
          ctx.beginPath();
          ctx.arc(hx, hy, 3.1, 0, Math.PI * 2);
          ctx.fillStyle = "#09090b";
          ctx.fill();
        }
      }

      const compMap = new Map(board.components.map((c) => [c.id, c]));
      const tSec = ms * 0.001;

      board.traces.forEach((tr, idx) => {
        if (viewMode === "pcb") {
          if (tr.layer === "top" && !layers.top) return;
          if (tr.layer === "bottom" && !layers.bottom) return;
          if (tr.layer === "power" && !layers.power) return;
          if (tr.layer === "gnd" && !layers.gnd) return;
        }
        const c1 = compMap.get(tr.from);
        const c2 = compMap.get(tr.to);
        if (!c1 || !c2) return;
        const x1 = pad + c1.x * bw;
        const y1 = pad + c1.y * bh;
        const x2 = pad + c2.x * bw;
        const y2 = pad + c2.y * bh;
        const midX = x1 + (x2 - x1) * 0.55;

        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(midX, y1);
        ctx.lineTo(midX, y2);
        ctx.lineTo(x2, y2);

        const traceColor =
          tr.layer === "power"
            ? "rgba(250, 204, 21, 0.82)"
            : tr.layer === "gnd"
            ? "rgba(56, 189, 248, 0.78)"
            : tr.layer === "bottom"
            ? "rgba(161, 161, 170, 0.72)"
            : "rgba(52, 211, 153, 0.85)";

        ctx.strokeStyle = traceColor;
        ctx.lineWidth = viewMode === "schematic" ? 1.8 : tr.width;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.stroke();

        if (viewMode === "schematic") {
          ctx.fillStyle = "#93c5fd";
          ctx.font = "600 9px ui-monospace, Menlo, monospace";
          ctx.textAlign = "center";
          ctx.fillText(tr.net, midX, (y1 + y2) / 2 - 4);
        } else if (layers.flow) {
          const p = (tSec * 0.65 + idx * 0.23) % 1;
          const d1 = Math.abs(midX - x1);
          const d2 = Math.abs(y2 - y1);
          const d3 = Math.abs(x2 - midX);
          const total = Math.max(1, d1 + d2 + d3);
          const dist = p * total;
          let px = x1;
          let py = y1;
          if (dist <= d1) {
            px = x1 + (midX - x1) * (dist / Math.max(1, d1));
          } else if (dist <= d1 + d2) {
            px = midX;
            py = y1 + (y2 - y1) * ((dist - d1) / Math.max(1, d2));
          } else {
            px = midX + (x2 - midX) * ((dist - d1 - d2) / Math.max(1, d3));
            py = y2;
          }
          ctx.beginPath();
          ctx.arc(px, py, 3.1, 0, Math.PI * 2);
          ctx.fillStyle = "#ffffff";
          ctx.shadowColor = traceColor;
          ctx.shadowBlur = 9;
          ctx.fill();
          ctx.shadowBlur = 0;
        }
      });

      const errorCompIds = new Set(drcIssues.map((d) => d.compId).filter(Boolean));

      board.components.forEach((comp) => {
        const rw = comp.rotation === 90 || comp.rotation === 270 ? comp.h : comp.w;
        const rh = comp.rotation === 90 || comp.rotation === 270 ? comp.w : comp.h;
        const cx = pad + comp.x * bw;
        const cy = pad + comp.y * bh;
        const cw = rw * bw;
        const ch = rh * bh;
        const left = cx - cw / 2;
        const top = cy - ch / 2;
        const isSel = selectedComp?.id === comp.id;
        const isRouteStart = routeFromId === comp.id;
        const hasDrcWarn = drcChecked && errorCompIds.has(comp.id);

        if (viewMode === "pcb") {
          const pinCountSide = Math.min(8, Math.max(1, Math.floor(comp.pins / 12) + 1));
          ctx.fillStyle = "rgba(250, 204, 21, 0.82)";
          for (let i = 0; i < pinCountSide; i++) {
            const py = top + ((i + 0.5) / pinCountSide) * ch - 1.75;
            ctx.fillRect(left - 3.5, py, 3.5, 3.5);
            ctx.fillRect(left + cw, py, 3.5, 3.5);
          }
        }

        ctx.beginPath();
        ctx.roundRect(left, top, cw, ch, viewMode === "schematic" ? 3 : 6);
        ctx.fillStyle =
          viewMode === "schematic"
            ? isSel
              ? "rgba(37, 99, 235, 0.28)"
              : "rgba(15, 23, 42, 0.85)"
            : isSel
            ? "rgba(45, 49, 58, 0.98)"
            : "rgba(22, 24, 29, 0.96)";
        ctx.fill();
        ctx.lineWidth = isSel || isRouteStart || hasDrcWarn ? 2.1 : 1.2;
        ctx.strokeStyle = hasDrcWarn
          ? "#f87171"
          : isRouteStart
          ? "#38bdf8"
          : isSel
          ? "#f4f4f5"
          : viewMode === "schematic"
          ? "rgba(96, 165, 250, 0.55)"
          : "rgba(161, 161, 170, 0.38)";
        if (isSel || isRouteStart) {
          ctx.shadowColor = isRouteStart ? "rgba(56,189,248,0.5)" : "rgba(255,255,255,0.35)";
          ctx.shadowBlur = 11;
        }
        ctx.stroke();
        ctx.shadowBlur = 0;

        if (layers.silkscreen || viewMode === "schematic") {
          ctx.fillStyle = isSel ? "#ffffff" : "#e4e4e7";
          ctx.font = "600 10.5px ui-monospace, Menlo, monospace";
          ctx.textAlign = "center";
          ctx.fillText(comp.ref, cx, cy - 1.5);
          ctx.fillStyle = viewMode === "schematic" ? "#93c5fd" : "#a1a1aa";
          ctx.font = "500 8.5px ui-monospace, Menlo, monospace";
          ctx.fillText(comp.footprint.split(" ")[0], cx, cy + 9.5);
        }
      });

      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafId);
  }, [board, layers, selectedComp, viewMode, routeFromId, drcChecked, drcIssues]);

  // Oscilloscope probe
  useEffect(() => {
    const canvas = scopeCanvasRef.current;
    if (!canvas || !selectedComp) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    const drawScope = (ms: number) => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(200, Math.floor(rect.width));
      const h = Math.max(70, Math.floor(rect.height));
      if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
        canvas.width = w * dpr;
        canvas.height = h * dpr;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      ctx.strokeStyle = "rgba(255, 255, 255, 0.1)";
      ctx.lineWidth = 1;
      for (let x = 0; x < w; x += 28) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.moveTo(0, h / 2);
      ctx.lineTo(w, h / 2);
      ctx.stroke();

      const t = ms * 0.004;
      ctx.beginPath();
      ctx.strokeStyle = "#34d399";
      ctx.lineWidth = 1.8;
      for (let x = 0; x < w; x++) {
        const phase = x * 0.08 + t;
        let yVal = 0;
        if (/buck|gan|power/i.test(selectedComp.bus)) {
          yVal = Math.sin(phase * 1.4) * 0.25 + (Math.sin(phase * 0.45) > 0.2 ? 0.55 : -0.55);
        } else if (/usb|mipi/i.test(selectedComp.bus)) {
          yVal = Math.sin(phase * 1.9) * Math.cos(phase * 0.35) * 0.75;
        } else if (/decoupling/i.test(selectedComp.bus)) {
          yVal = 0.4 + Math.sin(phase * 3) * 0.05;
        } else {
          yVal = Math.sign(Math.sin(phase * 1.2 + Math.sin(phase * 0.22) * 1.4)) * 0.65;
        }
        const py = h / 2 - yVal * (h * 0.34);
        if (x === 0) ctx.moveTo(x, py);
        else ctx.lineTo(x, py);
      }
      ctx.stroke();
      rafId = requestAnimationFrame(drawScope);
    };

    rafId = requestAnimationFrame(drawScope);
    return () => cancelAnimationFrame(rafId);
  }, [selectedComp]);

  const toBoardNorm = (clientX: number, clientY: number) => {
    const canvas = pcbCanvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    const pad = 22;
    const bw = Math.max(1, rect.width - pad * 2);
    const bh = Math.max(1, rect.height - pad * 2);
    return {
      nx: (clientX - rect.left - pad) / bw,
      ny: (clientY - rect.top - pad) / bh,
    };
  };

  const findHitComp = (nx: number, ny: number) =>
    [...board.components].reverse().find((c) => {
      const rw = c.rotation === 90 || c.rotation === 270 ? c.h : c.w;
      const rh = c.rotation === 90 || c.rotation === 270 ? c.w : c.h;
      return Math.abs(nx - c.x) <= Math.max(0.04, rw * 0.6) && Math.abs(ny - c.y) <= Math.max(0.04, rh * 0.6);
    });

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const pos = toBoardNorm(e.clientX, e.clientY);
    if (!pos) return;
    const hit = findHitComp(pos.nx, pos.ny);

    if (tool === "route") {
      if (!hit) {
        setRouteFromId(null);
        return;
      }
      setSelectedCompId(hit.id);
      if (!routeFromId) {
        setRouteFromId(hit.id);
      } else if (routeFromId !== hit.id) {
        const fromComp = board.components.find((c) => c.id === routeFromId);
        const netLabel =
          routeLayer === "gnd"
            ? "GND"
            : routeLayer === "power"
            ? "+3V3_PWR"
            : `${fromComp?.ref || "U"}_${hit.ref}`;
        const width = routeLayer === "power" ? 3.2 : routeLayer === "gnd" ? 2.6 : 1.9;
        setBoard((prev) => ({
          ...prev,
          traces: [
            ...prev.traces,
            {
              id: `tr_${Date.now().toString(36)}`,
              from: routeFromId,
              to: hit.id,
              layer: routeLayer,
              net: netLabel,
              width,
            },
          ],
        }));
        setRouteFromId(null);
        setDrcChecked(false);
      }
      return;
    }

    if (hit) {
      setSelectedCompId(hit.id);
      dragRef.current = {
        compId: hit.id,
        dx: pos.nx - hit.x,
        dy: pos.ny - hit.y,
      };
      e.currentTarget.setPointerCapture(e.pointerId);
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!dragRef.current || tool !== "select") return;
    const pos = toBoardNorm(e.clientX, e.clientY);
    if (!pos) return;
    let nextX = Math.min(0.94, Math.max(0.06, pos.nx - dragRef.current.dx));
    let nextY = Math.min(0.94, Math.max(0.06, pos.ny - dragRef.current.dy));
    if (snapGrid) {
      nextX = Math.round(nextX * 40) / 40;
      nextY = Math.round(nextY * 32) / 32;
    }
    const targetId = dragRef.current.compId;
    setBoard((prev) => ({
      ...prev,
      components: prev.components.map((c) =>
        c.id === targetId ? { ...c, x: nextX, y: nextY } : c
      ),
    }));
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (dragRef.current) {
      dragRef.current = null;
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    }
  };

  const triggerPcbSynthesis = (asArtifact: boolean) => {
    if (!onSynthesizePrompt) return;
    const compList = board.components
      .map((c) => `- ${c.ref}: ${c.name} (${c.mpn}, ${c.footprint}, Rail: ${c.rail})`)
      .join("\n");
    const prompt = asArtifact
      ? `Build an interactive Liquid-Glass HTML5 Canvas PCB & Circuit Simulator Artifact for "${board.name}" (${board.layersCount}-Layer, ${board.widthMm}x${board.heightMm}mm, ${board.voltageIn}). Include toggleable F.Cu/B.Cu/PWR/GND/Silkscreen layers, animated signal flow, live oscilloscope waveforms, and DRC checker.\n\nComponents:\n${compList}`
      : `Design the complete manufacturable hardware package for "${board.name}" (${board.layersCount}-layer PCB, ${board.widthMm}×${board.heightMm} mm, stackup: ${board.stackup}):\n1. Complete schematic netlist & KiCad S-expression summary\n2. Verified BOM table with real MPNs, footprints, and decoupling caps\n3. DRC & signal integrity checklist\n4. Complete C/Rust HAL firmware for the MCU.\n\nComponents:\n${compList}`;
    onSynthesizePrompt(prompt, asArtifact ? "build" : "code");
  };

  const isFoundry = variant === "foundry";
  const cardCls = isFoundry
    ? "rounded-[22px] border border-white/12 bg-zinc-900/85 p-4 backdrop-blur-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_14px_32px_rgba(0,0,0,0.5)] text-zinc-100"
    : "flame-glass rounded-[22px] p-4 text-(--ink)";
  const subBtnCls = isFoundry
    ? "border border-white/12 bg-zinc-950/70 text-zinc-300 hover:bg-zinc-800 hover:text-white"
    : "border border-(--hairline) bg-(--surface) text-(--muted) hover:bg-(--field) hover:text-(--ink)";

  return (
    <div className={isFoundry ? "space-y-4" : "mx-auto w-full max-w-[1160px] flex-1 overflow-y-auto px-4 sm:px-6 py-5 space-y-4 text-(--ink)"}>
      {!isFoundry && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="flame-prose text-2xl sm:text-3xl font-semibold tracking-tight">
              Circuit Board Maker
            </h1>
            <p className="mt-1 text-sm text-(--muted)">
              Interactive PCB &amp; schematic designer — drag components, route copper nets, run DRC, export KiCad/BOM, or generate boards free with Gemini.
            </p>
          </div>
          <span className="opus-chip-pop inline-flex items-center gap-1.5 rounded-full border border-emerald-500/35 bg-emerald-500/12 px-3 py-1 text-xs font-semibold text-emerald-600 dark:text-emerald-300">
            <Zap className="h-3.5 w-3.5" />
            100% Free Tier CAD
          </span>
        </div>
      )}

      {/* AI Circuit Co-Designer + Starter Selector */}
      <div className={`${cardCls} space-y-3`}>
        <form onSubmit={handleGenerateAiPcb} className="flex flex-col sm:flex-row gap-2">
          <input
            type="text"
            value={aiPrompt}
            onChange={(e) => setAiPrompt(e.target.value)}
            placeholder="Describe any PCB to auto-design free (e.g. 'USB-C PD 20V trigger + ESP32-S3 BMS telemetry board')…"
            className={`min-w-0 flex-1 rounded-xl border px-3.5 py-2 text-xs outline-none ${
              isFoundry
                ? "border-white/15 bg-black/55 text-white placeholder:text-zinc-500 focus:border-zinc-400"
                : "border-(--hairline) bg-(--surface) text-(--ink) placeholder:text-(--muted) focus:border-(--accent)"
            }`}
          />
          <button
            type="submit"
            disabled={aiGenerating || !aiPrompt.trim()}
            className="flame-send opus-press inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold whitespace-nowrap shrink-0 disabled:opacity-45"
          >
            {aiGenerating ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
            <span>{aiGenerating ? "Designing PCB…" : "Auto-Design PCB Free"}</span>
          </button>
        </form>

        {aiStatus && (
          <div className="opus-chip-pop text-xs text-emerald-500 dark:text-emerald-300 font-medium">
            {aiStatus}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="opus-menu-stagger flex flex-wrap items-center gap-1.5">
            {STARTER_BOARDS.map((bp) => (
              <button
                key={bp.id}
                type="button"
                onClick={() => loadPreset(bp.id)}
                className={`opus-press rounded-full px-3 py-1 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  board.id === bp.id
                    ? isFoundry
                      ? "bg-zinc-100 text-zinc-950"
                      : "bg-(--accent) text-(--accent-ink)"
                    : subBtnCls
                }`}
              >
                {bp.name.split(" ").slice(0, 2).join(" ")}
              </button>
            ))}
            <button
              type="button"
              onClick={createBlankBoard}
              className={`opus-press inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold whitespace-nowrap shrink-0 ${subBtnCls}`}
            >
              <Plus className="h-3 w-3" />
              <span>Blank Board</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => setDrcChecked(true)}
            className={`opus-press inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold whitespace-nowrap shrink-0 ${
              drcChecked && drcErrors === 0
                ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-500 dark:text-emerald-300"
                : drcChecked && drcErrors > 0
                ? "border-rose-500/40 bg-rose-500/15 text-rose-500 dark:text-rose-300"
                : subBtnCls
            }`}
          >
            {drcChecked ? (
              drcErrors === 0 ? <CheckCircle2 className="h-3.5 w-3.5" /> : <AlertTriangle className="h-3.5 w-3.5" />
            ) : (
              <Wrench className="h-3.5 w-3.5" />
            )}
            <span>
              {drcChecked
                ? drcErrors === 0
                  ? `DRC Clean (${drcIssues.length} notes)`
                  : `${drcErrors} Error · ${drcIssues.length - drcErrors} Warn`
                : "Run Live DRC"}
            </span>
          </button>
        </div>
      </div>

      {/* Main Editor Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left Canvas + Toolbar */}
        <div className={`lg:col-span-8 ${cardCls} flex flex-col gap-3`}>
          {/* CAD Tools + View Switch */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setTool("select");
                  setRouteFromId(null);
                }}
                className={`opus-press inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold whitespace-nowrap shrink-0 ${
                  tool === "select"
                    ? "bg-(--accent) text-(--accent-ink)"
                    : subBtnCls
                }`}
              >
                <Move className="h-3.5 w-3.5" />
                <span>Move / Probe</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setTool("route");
                  setRouteFromId(null);
                }}
                className={`opus-press inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold whitespace-nowrap shrink-0 ${
                  tool === "route"
                    ? "bg-sky-500 text-slate-950"
                    : subBtnCls
                }`}
              >
                <GitBranch className="h-3.5 w-3.5" />
                <span>{routeFromId ? "Pick 2nd Part…" : "Route Net"}</span>
              </button>

              {tool === "route" && (
                <div className="opus-chip-pop inline-flex items-center gap-1 rounded-lg border border-(--hairline) bg-(--field) p-0.5">
                  {(["top", "bottom", "power", "gnd"] as const).map((ly) => (
                    <button
                      key={ly}
                      type="button"
                      onClick={() => setRouteLayer(ly)}
                      className={`rounded-md px-2 py-0.5 text-[11px] font-semibold uppercase ${
                        routeLayer === ly ? "bg-(--accent) text-(--accent-ink)" : "text-(--muted)"
                      }`}
                    >
                      {ly}
                    </button>
                  ))}
                </div>
              )}

              <button
                type="button"
                onClick={() => setSnapGrid((g) => !g)}
                className={`opus-press inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium whitespace-nowrap shrink-0 ${
                  snapGrid ? "bg-(--accent)/18 text-(--accent)" : subBtnCls
                }`}
              >
                <Grid className="h-3.5 w-3.5" />
                <span>Snap</span>
              </button>
            </div>

            <div className="inline-flex items-center gap-1 rounded-xl border border-(--hairline) bg-(--field) p-0.5">
              <button
                type="button"
                onClick={() => setViewMode("pcb")}
                className={`rounded-lg px-2.5 py-1 text-xs font-semibold ${
                  viewMode === "pcb" ? "bg-(--surface) text-(--ink) shadow-xs" : "text-(--muted)"
                }`}
              >
                PCB 2D
              </button>
              <button
                type="button"
                onClick={() => setViewMode("schematic")}
                className={`rounded-lg px-2.5 py-1 text-xs font-semibold ${
                  viewMode === "schematic" ? "bg-(--surface) text-(--ink) shadow-xs" : "text-(--muted)"
                }`}
              >
                Schematic Net
              </button>
            </div>
          </div>

          {/* Part Insertion Bar */}
          <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
            <span className="font-semibold opacity-75 mr-1">Add Part:</span>
            {PART_LIBRARY.map((tpl) => (
              <button
                key={tpl.label}
                type="button"
                onClick={() => handleAddPart(tpl)}
                className={`opus-press inline-flex items-center gap-1 rounded-lg px-2 py-1 font-medium whitespace-nowrap shrink-0 ${subBtnCls}`}
              >
                <Plus className="h-3 w-3" />
                <span>{tpl.label}</span>
              </button>
            ))}
          </div>

          {/* Interactive Board Canvas */}
          <div className="relative h-[320px] sm:h-[360px] w-full overflow-hidden rounded-2xl border border-white/12 bg-[#09090b]">
            <canvas
              ref={pcbCanvasRef}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              className={`h-full w-full touch-none ${tool === "route" ? "cursor-crosshair" : "cursor-grab active:cursor-grabbing"}`}
            />
            <div className="pointer-events-none absolute bottom-2.5 left-3 right-3 flex items-center justify-between gap-2 text-[10px] font-mono text-zinc-300">
              <span className="rounded-full border border-white/12 bg-black/70 px-2.5 py-1 backdrop-blur-md">
                {tool === "route"
                  ? routeFromId
                    ? "Click destination component to finish trace"
                    : "Click first component to start routing copper trace"
                  : "Drag any component to reposition · Click to inspect & probe"}
              </span>
              <span className="hidden sm:inline rounded-full border border-white/12 bg-black/70 px-2.5 py-1 backdrop-blur-md tabular-nums">
                {board.widthMm}×{board.heightMm}mm · {board.layersCount}L
              </span>
            </div>
          </div>

          {/* Layer toggles & DRC feed */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="inline-flex items-center gap-1 font-semibold opacity-75">
                <Layers className="h-3.5 w-3.5" />
                Layers:
              </span>
              {(
                [
                  ["top", "F.Cu"],
                  ["bottom", "B.Cu"],
                  ["power", "PWR"],
                  ["gnd", "GND"],
                  ["silkscreen", "Silk"],
                  ["flow", "Signal Flow"],
                ] as const
              ).map(([k, label]) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setLayers((prev) => ({ ...prev, [k]: !prev[k] }))}
                  className={`opus-press rounded-full px-2.5 py-0.5 font-medium ${
                    layers[k] ? "bg-(--accent) text-(--accent-ink)" : subBtnCls
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
            <span className="font-mono opacity-75 tabular-nums">
              Power: {powerStats.totalMa} mA (~{powerStats.watts}W) · Peak {powerStats.maxTempC.toFixed(1)}°C
            </span>
          </div>

          {drcChecked && drcIssues.length > 0 && (
            <div className="opus-menu-up space-y-1.5 rounded-xl border border-amber-500/30 bg-amber-500/10 p-2.5 text-xs">
              {drcIssues.map((issue) => (
                <button
                  key={issue.id}
                  type="button"
                  onClick={() => issue.compId && setSelectedCompId(issue.compId)}
                  className="flex w-full items-center gap-2 text-left hover:underline"
                >
                  <AlertTriangle
                    className={`h-3.5 w-3.5 shrink-0 ${
                      issue.severity === "error" ? "text-rose-400" : "text-amber-400"
                    }`}
                  />
                  <span>{issue.message}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right Probe + CAD Exports */}
        <div className="lg:col-span-4 flex flex-col gap-3">
          {selectedComp ? (
            <div className={`${cardCls} space-y-3`}>
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wider">
                  Probe · {selectedComp.ref}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={handleRotateSelected}
                    title="Rotate 90°"
                    className={`opus-press grid h-7 w-7 place-items-center rounded-lg ${subBtnCls}`}
                  >
                    <RotateCw className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={handleDeleteSelected}
                    title="Delete component"
                    className={`opus-press grid h-7 w-7 place-items-center rounded-lg hover:text-rose-400 ${subBtnCls}`}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs">
                <label className="space-y-1">
                  <span className="text-[10px] uppercase opacity-70">Designator</span>
                  <input
                    value={selectedComp.ref}
                    onChange={(e) => {
                      const val = e.target.value;
                      setBoard((prev) => ({
                        ...prev,
                        components: prev.components.map((c) =>
                          c.id === selectedComp.id ? { ...c, ref: val } : c
                        ),
                      }));
                    }}
                    className="w-full rounded-lg border border-(--hairline) bg-(--field) px-2 py-1 font-mono text-xs outline-none"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-[10px] uppercase opacity-70">MPN</span>
                  <input
                    value={selectedComp.mpn}
                    onChange={(e) => {
                      const val = e.target.value;
                      setBoard((prev) => ({
                        ...prev,
                        components: prev.components.map((c) =>
                          c.id === selectedComp.id ? { ...c, mpn: val } : c
                        ),
                      }));
                    }}
                    className="w-full rounded-lg border border-(--hairline) bg-(--field) px-2 py-1 font-mono text-xs outline-none"
                  />
                </label>
              </div>

              <div>
                <div className="text-sm font-bold">{selectedComp.name}</div>
                <p className="mt-0.5 text-xs opacity-75 leading-relaxed">{selectedComp.role}</p>
              </div>

              <div className="grid grid-cols-3 gap-2 text-center font-mono tabular-nums text-[11px]">
                <div className="rounded-xl border border-(--hairline) bg-(--field) p-2">
                  <div className="text-[10px] opacity-65">RAIL</div>
                  <div className="font-bold text-amber-400 truncate">{selectedComp.rail}</div>
                </div>
                <div className="rounded-xl border border-(--hairline) bg-(--field) p-2">
                  <div className="text-[10px] opacity-65">CURRENT</div>
                  <div className="font-bold">{selectedComp.currentMa} mA</div>
                </div>
                <div className="rounded-xl border border-(--hairline) bg-(--field) p-2">
                  <div className="text-[10px] opacity-65">ROT / PINS</div>
                  <div className="font-bold">{selectedComp.rotation || 0}° · {selectedComp.pins}p</div>
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-between text-[10px] font-mono opacity-75">
                  <span className="inline-flex items-center gap-1">
                    <Activity className="h-3 w-3 text-emerald-400" />
                    SCOPE: {selectedComp.bus}
                  </span>
                  <span className="text-emerald-400">LIVE</span>
                </div>
                <div className="h-[76px] w-full overflow-hidden rounded-xl border border-white/12 bg-[#09090b]">
                  <canvas ref={scopeCanvasRef} className="h-full w-full" />
                </div>
              </div>
            </div>
          ) : (
            <div className={cardCls}>Select or add a component to inspect &amp; probe waveforms.</div>
          )}

          {/* CAD Export & AI Hardware Synthesis */}
          <div className={`${cardCls} space-y-2.5`}>
            <div className="flex items-center gap-2 text-xs font-bold">
              <Cpu className="h-4 w-4 text-(--accent)" />
              <span>Manufacturing Exports &amp; Firmware</span>
            </div>

            <div className="grid grid-cols-3 gap-1.5">
              <button
                type="button"
                onClick={() =>
                  downloadTextFile(`${board.id || "board"}.kicad_pcb`, generateKiCadPcb(board))
                }
                className={`opus-press inline-flex items-center justify-center gap-1 rounded-xl py-2 px-2 text-[11px] font-semibold whitespace-nowrap ${subBtnCls}`}
              >
                <FileCode2 className="h-3.5 w-3.5" />
                <span>KiCad</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  downloadTextFile(`${board.id || "board"}-bom.csv`, generateBomCsv(board), "text/csv;charset=utf-8")
                }
                className={`opus-press inline-flex items-center justify-center gap-1 rounded-xl py-2 px-2 text-[11px] font-semibold whitespace-nowrap ${subBtnCls}`}
              >
                <Download className="h-3.5 w-3.5" />
                <span>BOM CSV</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  downloadTextFile(`${board.id || "board"}.svg`, generateBoardSvg(board), "image/svg+xml;charset=utf-8")
                }
                className={`opus-press inline-flex items-center justify-center gap-1 rounded-xl py-2 px-2 text-[11px] font-semibold whitespace-nowrap ${subBtnCls}`}
              >
                <Download className="h-3.5 w-3.5" />
                <span>SVG</span>
              </button>
            </div>

            {onSynthesizePrompt && (
              <div className="space-y-2 pt-1">
                <button
                  type="button"
                  onClick={() => triggerPcbSynthesis(false)}
                  className="flame-send opus-press w-full rounded-xl py-2.5 px-3 text-xs font-semibold"
                >
                  Generate Full Schematic, BOM &amp; HAL Firmware
                </button>
                <button
                  type="button"
                  onClick={() => triggerPcbSynthesis(true)}
                  className={`opus-press w-full rounded-xl py-2 px-3 text-xs font-semibold ${subBtnCls}`}
                >
                  Build Interactive 60fps Circuit Artifact
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

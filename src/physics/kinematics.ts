export type ModuleId = 1 | 2 | 3;
export type GalileoLawView = 1 | 2 | 3;
export type Language = 'bn' | 'en';
export type PlanetId = 'earth' | 'moon' | 'mars' | 'jupiter';
export type Module3Mode = 'meeting' | 'balloon';

export interface PlanetPreset {
  id: PlanetId;
  g: number; // m/s^2
  nameBn: string;
  nameEn: string;
  shortBn: string;
  shortEn: string;
}

export const PLANET_PRESETS: PlanetPreset[] = [
  { id: 'earth', g: 9.8, nameBn: 'পৃথিবী', nameEn: 'Earth', shortBn: 'পৃথিবী', shortEn: 'Earth' },
  { id: 'moon', g: 1.63, nameBn: 'চাঁদ', nameEn: 'Moon', shortBn: 'চাঁদ', shortEn: 'Moon' },
  { id: 'mars', g: 3.72, nameBn: 'মঙ্গল', nameEn: 'Mars', shortBn: 'মঙ্গল', shortEn: 'Mars' },
  { id: 'jupiter', g: 24.79, nameBn: 'বৃহস্পতি', nameEn: 'Jupiter', shortBn: 'বৃহস্পতি', shortEn: 'Jupiter' },
];

export interface SimulationParams {
  // Module 1
  m1LawView: GalileoLawView; // 1: Equal Fall & Vacuum Tube, 2: v ∝ t (v = gt), 3: h ∝ t² (h = ½gt²)
  m1Height: number; // 20 - 125 m
  m1Planet: PlanetId;
  m1ShowStrobe: boolean;
  m1LeftEvacuated: boolean; // Toggle to pump out left tube air too if user wants

  // Module 2
  m2Velocity: number; // 5 - 50 m/s
  m2Planet: PlanetId;
  m2ShowVectors: boolean;
  m2ShowStrobe: boolean;

  // Module 3
  m3Mode: Module3Mode;
  m3Height: number; // 20 - 150 m
  m3Velocity: number; // 10 - 50 m/s
  m3Planet: PlanetId;
  m3ShowVectors: boolean;
}

export const DEFAULT_PARAMS: SimulationParams = {
  m1LawView: 1,
  m1Height: 80,
  m1Planet: 'earth',
  m1ShowStrobe: true,
  m1LeftEvacuated: false,

  m2Velocity: 29.4,
  m2Planet: 'earth',
  m2ShowVectors: true,
  m2ShowStrobe: true,

  m3Mode: 'meeting',
  m3Height: 80,
  m3Velocity: 30,
  m3Planet: 'earth',
  m3ShowVectors: true,
};

export function getGravity(planet: PlanetId): number {
  const found = PLANET_PRESETS.find((p) => p.id === planet);
  return found ? found.g : 9.8;
}

// ============================================================================
// MODULE 1: Galileo's Falling Bodies & Vacuum Tube (Exact Analytical Kinematics)
// ============================================================================

/**
 * Exact analytical quadratic air-drag kinematics from rest:
 * dv/dt = g * (1 - (v / vt)^2)
 * v(t) = vt * tanh(g * t / vt)
 * h(t) = (vt^2 / g) * ln(cosh(g * t / vt))
 *
 * Inverse time to fall height H:
 * t_land = (vt / g) * acosh(exp(g * H / vt^2))
 */
function safeLnCosh(x: number): number {
  const ax = Math.abs(x);
  if (ax > 20) {
    return ax - Math.LN2;
  }
  return Math.log(Math.cosh(ax));
}

function solveQuadraticDragTime(H: number, g: number, vt: number): number {
  const u = (g * H) / (vt * vt);
  if (u > 20) {
    // acosh(e^u) ≈ u + ln(2) for large u
    return (vt / g) * (u + Math.LN2);
  }
  return (vt / g) * Math.acosh(Math.exp(u));
}

export interface StrobeInterval {
  second: number;
  hStart: number;
  hEnd: number;
  deltaH: number;
  oddRatio: number; // 1, 3, 5, 7...
  velocityAtEnd: number;
  reached: boolean;
}

export interface Module1Snapshot {
  t: number;
  H: number;
  g: number;
  tVacLand: number;
  tAirCoinLand: number;
  tAirFeatherLand: number;
  maxDuration: number;

  // Vacuum tube (right tube)
  vacCoinFall: number;
  vacFeatherFall: number;
  vacVelocity: number;
  vacLanded: boolean;

  // Air-filled tube (left tube; behaves as vacuum if leftEvacuated is true)
  airCoinFall: number;
  airCoinVelocity: number;
  airCoinLanded: boolean;

  airFeatherFall: number;
  airFeatherVelocity: number;
  airFeatherLanded: boolean;
  featherFlutterX: number; // -1 to 1 normalized horizontal flutter
  featherFlutterAngle: number; // radians

  // Galileo consecutive second intervals (1 : 3 : 5 : 7 ...)
  intervals: StrobeInterval[];
  currentSecondIndex: number; // 1-based current second of vacuum fall
  nthSecondDistance: number; // h_n = 0.5 * g * (2n - 1)
}

export function computeModule1(
  t: number,
  H: number,
  g: number,
  leftEvacuated: boolean
): Module1Snapshot {
  const clampedT = Math.max(0, t);
  const tVacLand = Math.sqrt((2 * H) / g);

  // Scale terminal velocities cleanly with sqrt(g / 9.8) so air chamber stays physically consistent
  const gScale = Math.sqrt(g / 9.8);
  const vtCoin = 44 * gScale; // heavy gold coin: minimal air drag
  const vtFeather = 4.6 * gScale; // light feather: strong drag, reaches low terminal speed

  const tAirCoinLand = leftEvacuated ? tVacLand : solveQuadraticDragTime(H, g, vtCoin);
  const tAirFeatherLand = leftEvacuated ? tVacLand : solveQuadraticDragTime(H, g, vtFeather);

  // Keep scrubber duration bounded so user sees vacuum finish + feather flutter visibly
  // Cap air-feather wait slightly if planet is Moon so feather still finishes cleanly
  const maxDuration = Math.max(tVacLand, tAirFeatherLand);

  // Vacuum tube bodies (identical)
  const vacT = Math.min(clampedT, tVacLand);
  const vacFall = Math.min(H, 0.5 * g * vacT * vacT);
  const vacVelocity = g * vacT;
  const vacLanded = clampedT >= tVacLand - 1e-4;

  // Left tube coin
  let airCoinFall: number;
  let airCoinVelocity: number;
  const airCoinLanded = clampedT >= tAirCoinLand - 1e-4;
  if (leftEvacuated) {
    airCoinFall = vacFall;
    airCoinVelocity = vacVelocity;
  } else {
    const tc = Math.min(clampedT, tAirCoinLand);
    airCoinFall = Math.min(H, ((vtCoin * vtCoin) / g) * safeLnCosh((g * tc) / vtCoin));
    airCoinVelocity = vtCoin * Math.tanh((g * tc) / vtCoin);
  }

  // Left tube feather
  let airFeatherFall: number;
  let airFeatherVelocity: number;
  const airFeatherLanded = clampedT >= tAirFeatherLand - 1e-4;
  let featherFlutterX = 0;
  let featherFlutterAngle = 0;

  if (leftEvacuated) {
    airFeatherFall = vacFall;
    airFeatherVelocity = vacVelocity;
  } else {
    const tf = Math.min(clampedT, tAirFeatherLand);
    airFeatherFall = Math.min(H, ((vtFeather * vtFeather) / g) * safeLnCosh((g * tf) / vtFeather));
    airFeatherVelocity = vtFeather * Math.tanh((g * tf) / vtFeather);
    if (!airFeatherLanded && tf > 0.02) {
      const env = Math.min(1, tf * 2.5);
      featherFlutterX = env * Math.sin(tf * 3.1);
      featherFlutterAngle = env * 0.34 * Math.cos(tf * 3.1);
    }
  }

  // Build consecutive second intervals for strobe visualization (1 : 3 : 5 : 7 ...)
  const fullSeconds = Math.floor(tVacLand);
  const intervals: StrobeInterval[] = [];
  for (let n = 1; n <= fullSeconds; n++) {
    const hStart = 0.5 * g * (n - 1) * (n - 1);
    const hEnd = 0.5 * g * n * n;
    intervals.push({
      second: n,
      hStart,
      hEnd,
      deltaH: hEnd - hStart,
      oddRatio: 2 * n - 1,
      velocityAtEnd: g * n,
      reached: clampedT >= n - 1e-4,
    });
  }

  const currentSecondIndex = Math.max(1, Math.min(Math.ceil(Math.max(vacT, 0.001)), Math.max(1, Math.ceil(tVacLand))));
  const nthSecondDistance = 0.5 * g * (2 * currentSecondIndex - 1);

  return {
    t: clampedT,
    H,
    g,
    tVacLand,
    tAirCoinLand,
    tAirFeatherLand,
    maxDuration,
    vacCoinFall: vacFall,
    vacFeatherFall: vacFall,
    vacVelocity,
    vacLanded,
    airCoinFall,
    airCoinVelocity,
    airCoinLanded,
    airFeatherFall,
    airFeatherVelocity,
    airFeatherLanded,
    featherFlutterX,
    featherFlutterAngle,
    intervals,
    currentSecondIndex,
    nthSecondDistance,
  };
}

// ============================================================================
// MODULE 2: Vertically Thrown Object Upwards
// ============================================================================

export type Module2Phase = 'ready' | 'ascending' | 'peak' | 'descending' | 'landed';

export interface Module2Snapshot {
  t: number;
  u: number;
  g: number;
  hMax: number;
  tUp: number;
  tTotal: number;
  h: number;
  v: number;
  a: number;
  phase: Module2Phase;
  isAtPeak: boolean;
}

export function computeModule2(t: number, u: number, g: number): Module2Snapshot {
  const tUp = u / g;
  const tTotal = (2 * u) / g;
  const hMax = (u * u) / (2 * g);
  const clampedT = Math.max(0, Math.min(t, tTotal));

  const rawH = u * clampedT - 0.5 * g * clampedT * clampedT;
  const h = clampedT >= tTotal - 1e-5 ? 0 : Math.max(0, rawH);
  const v = clampedT >= tTotal - 1e-5 ? -u : u - g * clampedT;
  const isAtPeak = Math.abs(clampedT - tUp) <= Math.max(0.025, tTotal * 0.006);

  let phase: Module2Phase;
  if (clampedT <= 1e-4) {
    phase = 'ready';
  } else if (clampedT >= tTotal - 1e-4) {
    phase = 'landed';
  } else if (isAtPeak) {
    phase = 'peak';
  } else if (v > 0) {
    phase = 'ascending';
  } else {
    phase = 'descending';
  }

  return {
    t: clampedT,
    u,
    g,
    hMax,
    tUp,
    tTotal,
    h: isAtPeak ? hMax : h,
    v: isAtPeak ? 0 : v,
    a: -g,
    phase,
    isAtPeak,
  };
}

// ============================================================================
// MODULE 3: Mid-Air Meeting & Rising Balloon Drop
// ============================================================================

export type MeetingState = 'ascending_meet' | 'peak_meet' | 'descending_meet' | 'no_meet';

export interface Module3MeetingSnapshot {
  mode: 'meeting';
  t: number;
  H: number;
  uB: number;
  g: number;
  tLandA: number;
  tPeakB: number;
  hMaxB: number;
  tLandB: number;
  maxDuration: number;

  // Meeting analysis
  tMeet: number;
  hMeet: number;
  canMeet: boolean;
  uMinRequired: number;
  meetingState: MeetingState;
  vAAtMeet: number;
  vBAtMeet: number;
  distanceFallenA: number;

  // Instantaneous states at time t
  hA: number;
  vA: number;
  aLanded: boolean;
  hB: number;
  vB: number;
  bLanded: boolean;
  hasMet: boolean;
  isAtMeeting: boolean;
}

export interface Module3BalloonSnapshot {
  mode: 'balloon';
  t: number;
  H: number;
  uBalloon: number;
  g: number;
  tPeak: number;
  inertiaRise: number;
  hPeak: number;
  tGround: number;
  vImpact: number;
  balloonAltitudeAtImpact: number;
  maxDuration: number;

  // Instantaneous states at time t
  hBalloon: number;
  hStone: number;
  vStone: number;
  stoneLanded: boolean;
  isAtPeak: boolean;
  stonePhase: 'ready' | 'inertia_rise' | 'peak' | 'falling' | 'landed';
}

export type Module3Snapshot = Module3MeetingSnapshot | Module3BalloonSnapshot;

export function computeModule3Meeting(
  t: number,
  H: number,
  uB: number,
  g: number
): Module3MeetingSnapshot {
  const tLandA = Math.sqrt((2 * H) / g);
  const tPeakB = uB / g;
  const hMaxB = (uB * uB) / (2 * g);
  const tLandB = (2 * uB) / g;

  const tMeet = H / uB;
  const hMeetRaw = H - 0.5 * g * tMeet * tMeet;
  const uMinRequired = Math.sqrt((g * H) / 2);
  const canMeet = hMeetRaw >= -1e-4 && tMeet <= tLandA + 1e-4 && tMeet <= tLandB + 1e-4;
  const hMeet = canMeet ? Math.max(0, hMeetRaw) : hMeetRaw;

  const vAAtMeet = -g * tMeet;
  const vBAtMeet = uB - g * tMeet;

  let meetingState: MeetingState;
  if (!canMeet) {
    meetingState = 'no_meet';
  } else if (Math.abs(vBAtMeet) < 0.2) {
    meetingState = 'peak_meet';
  } else if (vBAtMeet > 0) {
    meetingState = 'ascending_meet';
  } else {
    meetingState = 'descending_meet';
  }

  const maxDuration = Math.max(tLandA, tLandB);
  const clampedT = Math.max(0, Math.min(t, maxDuration));

  const aLanded = clampedT >= tLandA - 1e-4;
  const hA = aLanded ? 0 : Math.max(0, H - 0.5 * g * clampedT * clampedT);
  const vA = aLanded ? -g * tLandA : -g * clampedT;

  const bLanded = clampedT >= tLandB - 1e-4;
  const hB = bLanded ? 0 : Math.max(0, uB * clampedT - 0.5 * g * clampedT * clampedT);
  const vB = bLanded ? -uB : uB - g * clampedT;

  const hasMet = canMeet && clampedT >= tMeet - 1e-3;
  const isAtMeeting = canMeet && Math.abs(clampedT - tMeet) <= Math.max(0.03, maxDuration * 0.008);

  return {
    mode: 'meeting',
    t: clampedT,
    H,
    uB,
    g,
    tLandA,
    tPeakB,
    hMaxB,
    tLandB,
    maxDuration,
    tMeet,
    hMeet,
    canMeet,
    uMinRequired,
    meetingState,
    vAAtMeet,
    vBAtMeet,
    distanceFallenA: H - Math.max(0, hMeet),
    hA,
    vA,
    aLanded,
    hB,
    vB,
    bLanded,
    hasMet,
    isAtMeeting,
  };
}

export function computeModule3Balloon(
  t: number,
  H: number,
  uBalloon: number,
  g: number
): Module3BalloonSnapshot {
  const tPeak = uBalloon / g;
  const inertiaRise = (uBalloon * uBalloon) / (2 * g);
  const hPeak = H + inertiaRise;
  const tGround = (uBalloon + Math.sqrt(uBalloon * uBalloon + 2 * g * H)) / g;
  const vImpact = -Math.sqrt(uBalloon * uBalloon + 2 * g * H);
  const balloonAltitudeAtImpact = H + uBalloon * tGround;
  const maxDuration = tGround;

  const clampedT = Math.max(0, Math.min(t, maxDuration));
  const hBalloon = H + uBalloon * clampedT;
  const stoneLanded = clampedT >= tGround - 1e-4;
  const hStone = stoneLanded
    ? 0
    : Math.max(0, H + uBalloon * clampedT - 0.5 * g * clampedT * clampedT);
  const vStone = stoneLanded ? vImpact : uBalloon - g * clampedT;
  const isAtPeak = Math.abs(clampedT - tPeak) <= Math.max(0.025, maxDuration * 0.007);

  let stonePhase: Module3BalloonSnapshot['stonePhase'];
  if (clampedT <= 1e-4) {
    stonePhase = 'ready';
  } else if (stoneLanded) {
    stonePhase = 'landed';
  } else if (isAtPeak) {
    stonePhase = 'peak';
  } else if (vStone > 0) {
    stonePhase = 'inertia_rise';
  } else {
    stonePhase = 'falling';
  }

  return {
    mode: 'balloon',
    t: clampedT,
    H,
    uBalloon,
    g,
    tPeak,
    inertiaRise,
    hPeak,
    tGround,
    vImpact,
    balloonAltitudeAtImpact,
    maxDuration,
    hBalloon,
    hStone: isAtPeak ? hPeak : hStone,
    vStone: isAtPeak ? 0 : vStone,
    stoneLanded,
    isAtPeak,
    stonePhase,
  };
}

export function getModuleMaxDuration(moduleId: ModuleId, params: SimulationParams): number {
  if (moduleId === 1) {
    const g = getGravity(params.m1Planet);
    const snap = computeModule1(0, params.m1Height, g, params.m1LeftEvacuated);
    return params.m1LawView === 1 ? snap.maxDuration : snap.tVacLand;
  }
  if (moduleId === 2) {
    const g = getGravity(params.m2Planet);
    return computeModule2(0, params.m2Velocity, g).tTotal;
  }
  const g = getGravity(params.m3Planet);
  if (params.m3Mode === 'meeting') {
    return computeModule3Meeting(0, params.m3Height, params.m3Velocity, g).maxDuration;
  }
  return computeModule3Balloon(0, params.m3Height, params.m3Velocity, g).maxDuration;
}

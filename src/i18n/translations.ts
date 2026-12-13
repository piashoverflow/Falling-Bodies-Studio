import { Language } from '../physics/kinematics';

export interface StudioStrings {
  studioTitle: string;
  studioShortTitle: string;
  reset: string;
  langToggleLabel: string;
  telemetryToggleShow: string;
  telemetryToggleHide: string;
  tabs: {
    m1Short: string;
    m2Short: string;
    m3Short: string;
    m1Full: string;
    m2Full: string;
    m3Full: string;
  };
  controls: {
    title: string;
    playback: string;
    play: string;
    pause: string;
    replay: string;
    slowMo: string;
    speed: string;
    timeScrub: string;
    gravityEnv: string;
    dropHeight: string;
    launchVelocity: string;
    balloonVelocity: string;
    releaseHeight: string;
    buildingHeight: string;
    strobeToggle: string;
    strobeDesc: string;
    leftTubeToggle: string;
    leftTubeAir: string;
    leftTubeVacuum: string;
    vectorToggle: string;
    freezePeak: string;
    jumpToMeet: string;
    jumpToPeak: string;
    problemMode: string;
    modeMeeting: string;
    modeBalloon: string;
    scrubHint: string;
    galileoExpView: string;
    law1Tab: string;
    law2Tab: string;
    law3Tab: string;
    law1Formula: string;
    law2Formula: string;
    law3Formula: string;
    law1Sub: string;
    law2Sub: string;
    law3Sub: string;
  };
  telemetry: {
    title: string;
    liveClock: string;
    liveEquations: string;
    galileoLawsTitle: string;
    law1: string;
    law2: string;
    law3: string;
    oddRatioTitle: string;
    secCol: string;
    intervalCol: string;
    totalCol: string;
    ratioCol: string;
    vacuumTube: string;
    airTube: string;
    coin: string;
    feather: string;
    impactSync: string;
    impactDelay: string;
    falling: string;
    landed: string;
    ready: string;
    ascending: string;
    atPeak: string;
    descending: string;
    inertiaRise: string;
    maxHeight: string;
    ascentTime: string;
    totalFlight: string;
    returnSpeed: string;
    instHeight: string;
    instVelocity: string;
    instAccel: string;
    peakMisconception: string;
    algebraicSolver: string;
    meetTime: string;
    meetHeight: string;
    fallenFromRoof: string;
    velAAtMeet: string;
    velBAtMeet: string;
    meetAscending: string;
    meetAtPeak: string;
    meetDescending: string;
    noMidAirMeet: string;
    minSpeedHint: string;
    balloonFormula: string;
    inertiaGain: string;
    stonePeakAlt: string;
    groundHitTime: string;
    impactVelocity: string;
    balloonFinalAlt: string;
    bodyA: string;
    bodyB: string;
    balloon: string;
    stone: string;
  };
  canvas: {
    airTubeTitle: string;
    vacuumTubeTitle: string;
    pressureAir: string;
    pressureVac: string;
    sensorPlate: string;
    simultaneousHit: string;
    strobeScale: string;
    launchTower: string;
    htGraphTitle: string;
    vtGraphTitle: string;
    heightAxis: string;
    velocityAxis: string;
    timeAxis: string;
    peakLabel: string;
    gConstantNote: string;
    meetingPoint: string;
    roofLabel: string;
    groundLabel: string;
    inertiaZone: string;
    releaseLine: string;
    dragToScrub: string;
    noMeetCanvas: string;
    ascendingTag: string;
    descendingTag: string;
    peakTag: string;
    law2TowerTitle: string;
    law2VtTitle: string;
    law2SlopeNote: string;
    law2Speedometer: string;
    law3TowerTitle: string;
    law3HtTitle: string;
    law3Ht2Title: string;
    law3SlopeNote: string;
    timeSquaredAxis: string;
    distanceFallenAxis: string;
    heavyBall: string;
  };
}

export const TRANSLATIONS: Record<Language, StudioStrings> = {
  bn: {
    studioTitle: 'পড়ন্ত বস্তুর সূত্র ও নিক্ষিপ্ত বস্তুর গতি স্টুডিও',
    studioShortTitle: 'পড়ন্ত ও নিক্ষিপ্ত বস্তু স্টুডিও',
    reset: 'রিসেট',
    langToggleLabel: 'English',
    telemetryToggleShow: 'লাইভ টেলিমেট্রি',
    telemetryToggleHide: 'টেলিমেট্রি লুকান',
    tabs: {
      m1Short: 'মডিউল ১: পড়ন্ত বস্তু ও বায়ুশূন্য নল',
      m2Short: 'মডিউল ২: খাড়া উপরের দিকে নিক্ষেপ',
      m3Short: 'মডিউল ৩: মধ্যাকাশে মিলন ও বেলুন',
      m1Full: 'মডিউল ১: গ্যালিলিওর পড়ন্ত বস্তুর সূত্র ও বায়ুশূন্য নল',
      m2Full: 'মডিউল ২: খাড়া উপরের দিকে নিক্ষিপ্ত বস্তুর গতি',
      m3Full: 'মডিউল ৩: পড়ন্ত ও নিক্ষিপ্ত বস্তুর মধ্যাকাশে মিলন',
    },
    controls: {
      title: 'নিয়ন্ত্রণ প্যানেল',
      playback: 'সিমুলেশন নিয়ন্ত্রণ',
      play: 'চালু করুন',
      pause: 'থামান',
      replay: 'পুনরায় ফেলুন',
      slowMo: 'স্লো-মোশন (0.25×)',
      speed: 'গতিবেগ',
      timeScrub: 'সময় স্লাইডার (t)',
      gravityEnv: 'অভিকর্ষজ ত্বরণ পরিবেশ (g)',
      dropHeight: 'পতনের উচ্চতা (H)',
      launchVelocity: 'নিক্ষেপণ বেগ (u)',
      balloonVelocity: 'বেলুনের উর্ধ্বগতি বেগ (u)',
      releaseHeight: 'মুক্তির উচ্চতা (H)',
      buildingHeight: 'ছাদের উচ্চতা (H)',
      strobeToggle: 'স্ট্রোবোস্কোপিক ফ্ল্যাশ ও ১:৩:৫:৭ ব্যান্ড',
      strobeDesc: 'প্রতি সেকেন্ডে অতিক্রান্ত দূরত্বের স্তর দেখান',
      leftTubeToggle: 'বাম নলের মাধ্যম',
      leftTubeAir: 'বায়ুপূর্ণ (1 atm)',
      leftTubeVacuum: 'বায়ুশূন্য (0 Pa)',
      vectorToggle: 'বেগ ও ত্বরণ ভেক্টর দেখান',
      freezePeak: 'সর্বোচ্চ উচ্চতায় থামান (v = 0)',
      jumpToMeet: 'মিলন বিন্দুতে যান',
      jumpToPeak: 'পাথরের সর্বোচ্চ বিন্দুতে যান',
      problemMode: 'সমস্যার ধরন নির্বাচন',
      modeMeeting: 'ছাদ বনাম ভূমি নিক্ষেপ',
      modeBalloon: 'উর্ধ্বগামী বেলুন পতন',
      scrubHint: 'গ্রাফে ক্লিক বা ড্র্যাগ করে সময় পরিবর্তন করুন',
      galileoExpView: 'গ্যালিলিওর ৩টি সূত্রের পরীক্ষামূলক দৃশ্য',
      law1Tab: '১ম সূত্র: সমত্বরণ (বায়ুশূন্য নল)',
      law2Tab: '২য় সূত্র: v ∝ t (বেগ-সময়)',
      law3Tab: '৩য় সূত্র: h ∝ t² (দূরত্ব-সময়²)',
      law1Formula: 'u = 0, বায়ুশূন্য ⇒ h₁ = h₂ (a = g)',
      law2Formula: 'v ∝ t  ⇒  v = gt  (v/t = g)',
      law3Formula: 'h ∝ t²  ⇒  h = ½gt²  (h/t² = ½g)',
      law1Sub: 'ভর নির্বিশেষে সব বস্তু সমান সময়ে সমান পথ অতিক্রম করে',
      law2Sub: 'প্রতি সেকেন্ডে বেগ সমান হারে (+g) বৃদ্ধি পায়',
      law3Sub: 'অতিক্রান্ত দূরত্ব সময়ের বর্গের সমানুপাতিক (1:3:5:7)',
    },
    telemetry: {
      title: 'লাইভ টেলিমেট্রি ও সমীকরণ',
      liveClock: 'অতিবাহিত সময়',
      liveEquations: 'লাইভ সমীকরণ যাচাইকারী',
      galileoLawsTitle: 'গ্যালিলিওর পড়ন্ত বস্তুর সূত্রাবলি',
      law1: '১ম সূত্র: বায়ুশূন্য স্থানে সব বস্তু সমান সময়ে সমান দূরত্ব অতিক্রম করে।',
      law2: '২য় সূত্র: প্রাপ্ত বেগ সময়ের সমানুপাতিক (v ∝ t ⇒ v = gt)।',
      law3: '৩য় সূত্র: অতিক্রান্ত দূরত্ব সময়ের বর্গের সমানুপাতিক (h ∝ t²)।',
      oddRatioTitle: 'প্রতি সেকেন্ডে দূরত্বের অনুপাত (1 : 3 : 5 : 7)',
      secCol: 'সেকেন্ড',
      intervalCol: 'ব্যবধান (Δh)',
      totalCol: 'মোট (h)',
      ratioCol: 'অনুপাত',
      vacuumTube: 'বায়ুশূন্য নল',
      airTube: 'বায়ুপূর্ণ নল',
      coin: 'স্বর্ণমুদ্রা',
      feather: 'পালক',
      impactSync: 'একই মিলিসেকেন্ডে স্পর্শ (Δt = 0.000 s)',
      impactDelay: 'বায়ুর বাধায় পালক পিছিয়ে',
      falling: 'পতনশীল',
      landed: 'ভূমি স্পর্শ',
      ready: 'প্রস্তুত',
      ascending: 'উর্ধ্বগামী (v > 0)',
      atPeak: 'সর্বোচ্চ উচ্চতা (v = 0)',
      descending: 'নিম্নগামী (v < 0)',
      inertiaRise: 'জড়তার কারণে উর্ধ্বগমন',
      maxHeight: 'সর্বোচ্চ উচ্চতা (Hmax)',
      ascentTime: 'উত্থানকাল (tup)',
      totalFlight: 'মোট বিচরণকাল (T)',
      returnSpeed: 'প্রত্যাবর্তন বেগ',
      instHeight: 'তাৎক্ষণিক উচ্চতা (h)',
      instVelocity: 'তাৎক্ষণিক বেগ (v)',
      instAccel: 'ত্বরণ (a = -g)',
      peakMisconception: 'সর্বোচ্চ উচ্চতায় v = 0 হলেও অভিকর্ষজ ত্বরণ g শূন্য নয়; এটি সর্বদা নিচের দিকে ক্রিয়াশীল।',
      algebraicSolver: 'গাণিতিক সমাধান কার্ড',
      meetTime: 'মিলনের সময় (t_meet)',
      meetHeight: 'ভূমি থেকে মিলন উচ্চতা',
      fallenFromRoof: 'ছাদ থেকে পতন দূরত্ব',
      velAAtMeet: 'মিলনে A বস্তুর বেগ',
      velBAtMeet: 'মিলনে B বস্তুর বেগ',
      meetAscending: 'B বস্তু উর্ধ্বগামী অবস্থায় A-এর সাথে মিলিত হয়',
      meetAtPeak: 'B বস্তু ঠিক সর্বোচ্চ উচ্চতায় A-এর সাথে মিলিত হয়',
      meetDescending: 'B বস্তু সর্বোচ্চ বিন্দু পেরিয়ে নামার পথে মিলিত হয়',
      noMidAirMeet: 'মধ্যাকাশে মিলন সম্ভব নয় (A আগেই ভূমিতে পড়ে)',
      minSpeedHint: 'মধ্যাকাশে মিলনের জন্য ন্যূনতম বেগ',
      balloonFormula: 'সমীকরণ: -H = u·t - ½gt²',
      inertiaGain: 'জড়তাজনিত অতিরিক্ত উচ্চতা (Δh)',
      stonePeakAlt: 'পাথরের সর্বোচ্চ উচ্চতা',
      groundHitTime: 'ভূমিতে পৌঁছাতে মোট সময়',
      impactVelocity: 'ভূমি স্পর্শকালে বেগ',
      balloonFinalAlt: 'তখন বেলুনের উচ্চতা',
      bodyA: 'বস্তু A (ছাদ থেকে পতন)',
      bodyB: 'বস্তু B (ভূমি থেকে নিক্ষেপ)',
      balloon: 'উর্ধ্বগামী বেলুন',
      stone: 'মুক্ত পাথর',
    },
    canvas: {
      airTubeTitle: 'বায়ুপূর্ণ নল',
      vacuumTubeTitle: 'বায়ুশূন্য নল',
      pressureAir: 'P = 101.3 kPa (বায়ু আছে)',
      pressureVac: 'P = 0 Pa (বায়ুশূন্য)',
      sensorPlate: 'সেন্সর প্লেট',
      simultaneousHit: 'একসাথে স্পর্শ!',
      strobeScale: 'দূরত্ব অনুপাত (1:3:5:7)',
      launchTower: 'লঞ্চ টাওয়ার ও ভেক্টর',
      htGraphTitle: 'উচ্চতা বনাম সময় (h-t লেখচিত্র)',
      vtGraphTitle: 'বেগ বনাম সময় (v-t লেখচিত্র)',
      heightAxis: 'উচ্চতা h (m)',
      velocityAxis: 'বেগ v (m/s)',
      timeAxis: 'সময় t (s)',
      peakLabel: 'সর্বোচ্চ উচ্চতা (v = 0)',
      gConstantNote: 'g ≠ 0 (সর্বদা নিম্নমুখী)',
      meetingPoint: 'মিলন বিন্দু',
      roofLabel: 'ছাদ (H)',
      groundLabel: 'ভূমি (0 m)',
      inertiaZone: 'জড়তাজনিত উত্থান (+Δh)',
      releaseLine: 'মুক্তি বিন্দু (H)',
      dragToScrub: 'সময় দেখতে গ্রাফে ড্র্যাগ করুন',
      noMeetCanvas: 'মধ্যাকাশে মিলন নেই',
      ascendingTag: 'উর্ধ্বগামী মিলন',
      descendingTag: 'নিম্নগামী মিলন',
      peakTag: 'শীর্ষ বিন্দুতে মিলন',
      law2TowerTitle: '২য় সূত্র পরীক্ষা: মুক্ত পতন ও বেগ ভেক্টর',
      law2VtTitle: 'বেগ বনাম সময় (v–t মূলবিন্দুগামী সরলরেখা)',
      law2SlopeNote: 'ঢাল = Δv/Δt = g (ধ্রুবক)',
      law2Speedometer: 'তাৎক্ষণিক বেগ',
      law3TowerTitle: '৩য় সূত্র পরীক্ষা: স্ট্রোবোস্কোপিক স্তর (1:3:5:7)',
      law3HtTitle: 'অতিক্রান্ত দূরত্ব বনাম সময় (h–t পরাবৃত্ত)',
      law3Ht2Title: 'অতিক্রান্ত দূরত্ব বনাম সময়² (h–t² সরলরেখা)',
      law3SlopeNote: 'ঢাল = h/t² = ½g (ধ্রুবক)',
      timeSquaredAxis: 'সময়ের বর্গ t² (s²)',
      distanceFallenAxis: 'পতন দূরত্ব h (m)',
      heavyBall: 'ভারী গোলক',
    },
  },
  en: {
    studioTitle: 'Falling Bodies & Vertically Thrown Objects Studio',
    studioShortTitle: 'Falling & Thrown Motion Studio',
    reset: 'Reset',
    langToggleLabel: 'বাংলা',
    telemetryToggleShow: 'Live Telemetry',
    telemetryToggleHide: 'Hide Telemetry',
    tabs: {
      m1Short: 'Module 1: Galileo & Vacuum Tube',
      m2Short: 'Module 2: Vertical Throw Upwards',
      m3Short: 'Module 3: Mid-Air Meet & Balloon',
      m1Full: "Module 1: Galileo's Falling Bodies & Vacuum Tube",
      m2Full: 'Module 2: Vertically Thrown Object Upwards',
      m3Full: 'Module 3: Mid-Air Meeting & Balloon Drop Lab',
    },
    controls: {
      title: 'Control Dock',
      playback: 'Simulation Playback',
      play: 'Play',
      pause: 'Pause',
      replay: 'Drop Again',
      slowMo: 'Slow-Mo (0.25×)',
      speed: 'Playback Speed',
      timeScrub: 'Time Scrubber (t)',
      gravityEnv: 'Gravity Environment (g)',
      dropHeight: 'Drop Tower Height (H)',
      launchVelocity: 'Initial Velocity (u)',
      balloonVelocity: 'Balloon Ascent Speed (u)',
      releaseHeight: 'Release Altitude (H)',
      buildingHeight: 'Building Roof Height (H)',
      strobeToggle: 'Stroboscopic Flash & 1:3:5:7 Bands',
      strobeDesc: 'Shade consecutive 1-second distance intervals',
      leftTubeToggle: 'Left Tube Medium',
      leftTubeAir: 'Air-Filled (1 atm)',
      leftTubeVacuum: 'Vacuum (0 Pa)',
      vectorToggle: 'Show Velocity & Gravity Vectors',
      freezePeak: 'Freeze at Maximum Height (v = 0)',
      jumpToMeet: 'Jump to Meeting Point',
      jumpToPeak: 'Jump to Stone Peak',
      problemMode: 'Problem Scenario',
      modeMeeting: 'Roof Drop vs Ground Throw',
      modeBalloon: 'Rising Balloon Drop',
      scrubHint: 'Click or drag directly on graphs to scrub time',
      galileoExpView: "Galileo's 3 Laws Experimental View",
      law1Tab: '1st Law: Vacuum Equal Fall',
      law2Tab: '2nd Law: v ∝ t (Velocity–Time)',
      law3Tab: '3rd Law: h ∝ t² (Distance–Time²)',
      law1Formula: 'u = 0, Vacuum ⇒ h₁ = h₂ (a = g)',
      law2Formula: 'v ∝ t  ⇒  v = gt  (v/t = g)',
      law3Formula: 'h ∝ t²  ⇒  h = ½gt²  (h/t² = ½g)',
      law1Sub: 'All bodies fall equal distances in equal time regardless of mass',
      law2Sub: 'Velocity increases linearly by +g every second from rest',
      law3Sub: 'Distance fallen scales with time squared (odd ratio 1:3:5:7)',
    },
    telemetry: {
      title: 'Live Telemetry & Equations',
      liveClock: 'Elapsed Time',
      liveEquations: 'Live Equation Verifier',
      galileoLawsTitle: "Galileo's Laws of Free Fall",
      law1: '1st Law: In vacuum, all bodies fall with identical acceleration g regardless of mass.',
      law2: '2nd Law: Velocity gained is proportional to time (v ∝ t ⇒ v = gt).',
      law3: '3rd Law: Distance fallen is proportional to time squared (h ∝ t²).',
      oddRatioTitle: 'Consecutive-Second Ratio (1 : 3 : 5 : 7)',
      secCol: 'Sec',
      intervalCol: 'Interval (Δh)',
      totalCol: 'Total (h)',
      ratioCol: 'Ratio',
      vacuumTube: 'Vacuum Tube',
      airTube: 'Air-Filled Tube',
      coin: 'Gold Coin',
      feather: 'Feather',
      impactSync: 'Exact simultaneous impact (Δt = 0.000 s)',
      impactDelay: 'Feather slowed by aerodynamic drag',
      falling: 'Falling',
      landed: 'Landed',
      ready: 'Ready',
      ascending: 'Ascending (v > 0)',
      atPeak: 'Maximum Height (v = 0)',
      descending: 'Descending (v < 0)',
      inertiaRise: 'Inertia Ascent (v > 0)',
      maxHeight: 'Max Height (Hmax)',
      ascentTime: 'Ascent Time (tup)',
      totalFlight: 'Total Flight (T)',
      returnSpeed: 'Return Speed',
      instHeight: 'Instant Height (h)',
      instVelocity: 'Instant Velocity (v)',
      instAccel: 'Acceleration (a = -g)',
      peakMisconception: 'Even when v = 0 at maximum height, gravitational acceleration g remains constant and downward.',
      algebraicSolver: 'Live Algebraic Solver',
      meetTime: 'Meeting Time (t_meet)',
      meetHeight: 'Meeting Height (h_meet)',
      fallenFromRoof: 'Distance Fallen from Roof',
      velAAtMeet: 'Velocity of A at Meeting',
      velBAtMeet: 'Velocity of B at Meeting',
      meetAscending: 'Body B meets Body A while still ascending',
      meetAtPeak: 'Body B meets Body A right at its peak',
      meetDescending: 'Body B meets Body A after passing its peak',
      noMidAirMeet: 'No mid-air meeting (Body A lands first)',
      minSpeedHint: 'Minimum launch speed for mid-air meeting',
      balloonFormula: 'Equation: -H = u·t - ½gt²',
      inertiaGain: 'Inertia Rise Above Release (Δh)',
      stonePeakAlt: 'Stone Peak Altitude',
      groundHitTime: 'Total Time to Ground',
      impactVelocity: 'Ground Impact Velocity',
      balloonFinalAlt: 'Balloon Altitude at Impact',
      bodyA: 'Body A (Roof Drop)',
      bodyB: 'Body B (Ground Throw)',
      balloon: 'Rising Balloon',
      stone: 'Released Stone',
    },
    canvas: {
      airTubeTitle: 'Air-Filled Tube',
      vacuumTubeTitle: 'Evacuated Vacuum Tube',
      pressureAir: 'P = 101.3 kPa (Air Drag)',
      pressureVac: 'P = 0 Pa (Vacuum)',
      sensorPlate: 'Sensor Plate',
      simultaneousHit: 'Simultaneous Impact!',
      strobeScale: 'Interval Bands (1:3:5:7)',
      launchTower: 'Launch Tower & Vectors',
      htGraphTitle: 'Height vs Time (h-t Curve)',
      vtGraphTitle: 'Velocity vs Time (v-t Curve)',
      heightAxis: 'Height h (m)',
      velocityAxis: 'Velocity v (m/s)',
      timeAxis: 'Time t (s)',
      peakLabel: 'Peak Hmax (v = 0)',
      gConstantNote: 'g ≠ 0 (Always Downward)',
      meetingPoint: 'Meeting Point',
      roofLabel: 'Roof (H)',
      groundLabel: 'Ground (0 m)',
      inertiaZone: 'Inertia Rise (+Δh)',
      releaseLine: 'Release Height (H)',
      dragToScrub: 'Drag on graph to scrub time',
      noMeetCanvas: 'No Mid-Air Intersection',
      ascendingTag: 'Meets Ascending',
      descendingTag: 'Meets Descending',
      peakTag: 'Meets at Peak',
      law2TowerTitle: '2nd Law Lab: Free Fall & Linear Velocity Growth',
      law2VtTitle: 'Velocity vs Time (v–t Straight Line Through Origin)',
      law2SlopeNote: 'Slope = Δv/Δt = g (Constant)',
      law2Speedometer: 'Instant Speed',
      law3TowerTitle: '3rd Law Lab: Stroboscopic Intervals (1:3:5:7)',
      law3HtTitle: 'Distance Fallen vs Time (h–t Parabola)',
      law3Ht2Title: 'Distance Fallen vs Time² (h–t² Linear Proof)',
      law3SlopeNote: 'Slope = h/t² = ½g (Constant)',
      timeSquaredAxis: 'Time Squared t² (s²)',
      distanceFallenAxis: 'Distance Fallen h (m)',
      heavyBall: 'Heavy Sphere',
    },
  },
};

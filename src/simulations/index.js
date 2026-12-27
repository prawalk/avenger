import { lazy } from 'react';

export const SIMULATION_REGISTRY = {
  'black-panther': lazy(() =>
    import('./heroes/BlackPantherSim').then((m) => ({ default: m.BlackPantherSim }))
  ),
  'captain-america': lazy(() =>
    import('./heroes/CaptainAmericaSim').then((m) => ({ default: m.CaptainAmericaSim }))
  ),
  'iron-man': lazy(() =>
    import('./heroes/IronManSim').then((m) => ({ default: m.IronManSim }))
  ),
  loki: lazy(() =>
    import('./heroes/LokiSim').then((m) => ({ default: m.LokiSim }))
  ),
  'doctor-strange': lazy(() =>
    import('./heroes/DoctorStrangeSim').then((m) => ({ default: m.DoctorStrangeSim }))
  ),
  thor: lazy(() =>
    import('./heroes/ThorSim').then((m) => ({ default: m.ThorSim }))
  ),
  'scarlet-witch': lazy(() =>
    import('./heroes/ScarletWitchSim').then((m) => ({ default: m.ScarletWitchSim }))
  ),
  hulk: lazy(() =>
    import('./heroes/HulkSim').then((m) => ({ default: m.HulkSim }))
  ),
  wolverine: lazy(() =>
    import('./heroes/WolverineSim').then((m) => ({ default: m.WolverineSim }))
  ),
  'shang-chi': lazy(() =>
    import('./heroes/ShangChiSim').then((m) => ({ default: m.ShangChiSim }))
  ),
  'spider-man': lazy(() =>
    import('./heroes/SpiderManSim').then((m) => ({ default: m.SpiderManSim }))
  ),
  hawkeye: lazy(() =>
    import('./heroes/HawkeyeSim').then((m) => ({ default: m.HawkeyeSim }))
  ),
  'black-widow': lazy(() =>
    import('./heroes/BlackWidowSim').then((m) => ({ default: m.BlackWidowSim }))
  ),
  'ant-man': lazy(() =>
    import('./heroes/AntManSim').then((m) => ({ default: m.AntManSim }))
  ),
  vision: lazy(() =>
    import('./heroes/VisionSim').then((m) => ({ default: m.VisionSim }))
  ),
  'captain-marvel': lazy(() =>
    import('./heroes/CaptainMarvelSim').then((m) => ({ default: m.CaptainMarvelSim }))
  ),
  daredevil: lazy(() =>
    import('./heroes/DaredevilSim').then((m) => ({ default: m.DaredevilSim }))
  ),
  'winter-soldier': lazy(() =>
    import('./heroes/WinterSoldierSim').then((m) => ({ default: m.WinterSoldierSim }))
  ),
  'sam-wilson': lazy(() =>
    import('./heroes/SamWilsonSim').then((m) => ({ default: m.SamWilsonSim }))
  ),
  'moon-knight': lazy(() =>
    import('./heroes/MoonKnightSim').then((m) => ({ default: m.MoonKnightSim }))
  ),
  'star-lord': lazy(() =>
    import('./heroes/StarLordSim').then((m) => ({ default: m.StarLordSim }))
  ),
  deadpool: lazy(() =>
    import('./heroes/DeadpoolSim').then((m) => ({ default: m.DeadpoolSim }))
  ),
};

import { useEffect, useState } from 'react';
import { api } from '../api';
import { useApp, usePageReader } from '../state';
import { useFetch } from '../useFetch';
import type { MapData } from '../types';
import DepartmentCard from '../components/DepartmentCard';
import FloorMap from '../components/FloorMap';

export default function MapPage() {
  const { language: l, focusDept, setFocusDept } = useApp();
  const { data, error, reload } = useFetch<MapData>(api.map, 'map');
  const [floor, setFloor] = useState(focusDept?.floor ?? 0);
  useEffect(() => { if (focusDept) setFloor(focusDept.floor); }, [focusDept]);
  const hi = l === 'hi';

  usePageReader(focusDept ? (hi ? `${focusDept.name_hi}, ब्लॉक ${focusDept.block}, ${focusDept.floor_label}, ${focusDept.landmark_hi}` : `${focusDept.name}, Block ${focusDept.block}, ${focusDept.floor_label}, ${focusDept.landmark}`) : (data ? (hi ? 'किसी कमरे का नाम बोलें या चुनें।' : 'Pick a room, or ask for a department to see it on the map.') : null));
  if (!data) return (
    <div className="space-y-3">
      <p className="text-lg">{error ? (hi ? 'नक्शा उपलब्ध नहीं है।' : 'Map not available right now.') : '…'}</p>
      {error && <>
        <p className="text-sm text-plum/70">{hi ? 'जाँचें कि बैकएंड चल रहा है और आप http://localhost:5173 खोल रहे हैं।' : 'Check that the backend is running and that you opened http://localhost:5173 (other ports can be blocked by CORS).'}</p>
        <button onClick={reload} className="btn-plum">{hi ? 'फिर कोशिश करें' : 'Try again'}</button>
      </>}
    </div>
  );
  const rooms = data.rooms.filter((r) => r.floor === floor);
  return (
    <div>
      <h2 className="mb-1 text-2xl font-extrabold text-teal-800">{hi ? 'अस्पताल का नक्शा' : 'Hospital Map'}</h2>
      <p className="mb-3 text-sm text-slate-500">{hi ? 'नमूना (सिम्युलेटेड) नक्शा' : 'Simulated sample floor plan. Tap a room to highlight it.'}</p>
      <div className="mb-3 flex flex-wrap gap-2" role="tablist">
        {data.floors.map((f) => (
          <button key={f.floor} role="tab" aria-selected={floor === f.floor} onClick={() => setFloor(f.floor)}
            className={`rounded-xl px-4 py-3 font-bold ${floor === f.floor ? 'bg-teal-700 text-white' : 'bg-white ring-2 ring-teal-200'}`}>
            {hi ? ({ 0: 'भूतल', 1: 'पहली मंज़िल', 2: 'दूसरी मंज़िल' } as Record<number, string>)[f.floor] : f.label}
          </button>
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <FloorMap data={data} floor={floor} highlightId={focusDept?.floor === floor ? focusDept.id : null} onSelect={setFocusDept} />
          <p className="mt-2 text-sm text-slate-500">{hi ? 'नीली बिंदीदार रेखा आपका रास्ता है। पीला कमरा आपकी मंज़िल है।' : 'The blue dashed line is your route. The yellow room is your destination.'}</p>
        </div>
        <div className="space-y-3">
          {focusDept && <DepartmentCard d={focusDept} language={l} />}
          <div className="rounded-2xl bg-white p-3 ring-1 ring-slate-200">
            <p className="mb-2 font-bold">{hi ? 'इस मंज़िल के कमरे' : 'Rooms on this floor'}</p>
            <ul className="space-y-1">
              {rooms.map((r) => (
                <li key={r.id}><button onClick={() => setFocusDept(r)} className="w-full rounded-lg px-2 py-2 text-left font-semibold hover:bg-teal-50">{hi ? r.name_hi : r.name}</button></li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

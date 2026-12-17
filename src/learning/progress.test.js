import { act, renderHook } from "@testing-library/react";
import { activityStats } from "./activity";
import { activityDay, cacheCloudProgress, getBaseline, getProgress, PROGRESS_KINDS, recordPractice, rememberLearning, setProgress, setProgressOwner, syncState, useProgressState } from "./progressStore";
import { mergeProgress } from "./mergeProgress";
import { startProgressSync } from "./progressSync";
import { importPreviousProgress } from "./importPrevious";
import { createBackup, restoreBackup } from "./storage";

const empty = () => Object.fromEntries(PROGRESS_KINDS.map(kind => [kind, null]));
const dsa = {xp:10,problems:{a:{seen:true,watched:true}},days:[],predict:{right:0,total:0},radarBest:0,last:"a"};
const tick = async () => { for(let i=0;i<20;i++) await Promise.resolve(); };
let stop;
beforeEach(() => { localStorage.clear(); setProgressOwner(null); jest.useFakeTimers(); });
afterEach(() => { stop?.(); stop = null; setProgressOwner(null); jest.useRealTimers(); jest.restoreAllMocks(); });

test("each account and the guest have independent caches; stale callbacks cannot write across accounts", () => {
  setProgress("dsa",dsa);
  setProgressOwner("alice");
  expect(getProgress("dsa")).toBeNull();
  const {result,unmount}=renderHook(()=>useProgressState("dsa",dsa));
  const updateAlice=result.current[1];
  act(()=>setProgressOwner("bob"));
  act(()=>updateAlice({...dsa,xp:500}));
  recordPractice(Date.now(), "alice");
  expect(getProgress("dsa")).toBeNull();
  expect(getProgress("activity")).toBeNull();
  act(()=>result.current[1]({...dsa,xp:25}));
  expect(getProgress("dsa").xp).toBe(25);
  unmount();
  setProgressOwner("alice"); expect(getProgress("dsa")).toBeNull();
  setProgressOwner(null); expect(getProgress("dsa").xp).toBe(10);
});

test("navigation remembers the destination but does not earn a streak; repeated practice counts once", () => {
  rememberLearning("/java/simulator?chapter=runtime","Java runtime");
  expect(getProgress("activity").days).toEqual([]);
  recordPractice(); recordPractice();
  expect(getProgress("activity").days).toHaveLength(1);
  expect(activityStats(getProgress("activity")).current).toBe(1);
  rememberLearning("https://example.com","Unsafe");
  expect(getProgress("activity").recent).toHaveLength(1);
});

test("streaks handle midnight in the account timezone, gaps, yesterday grace, longest streak and year boundaries", () => {
  expect(activityDay(Date.parse("2026-12-10T20:00:00Z"),"Asia/Kolkata")).toBe("2026-12-11");
  const activity={timeZone:"UTC",days:["2026-12-28","2026-12-29","2026-12-31","2027-01-01"],recent:[]};
  expect(activityStats(activity,Date.parse("2027-01-02T12:00Z"))).toMatchObject({current:2,longest:2,activeDays:4,todayDone:false});
  expect(activityStats(activity,Date.parse("2027-01-03T12:00Z")).current).toBe(0);
});

test("three-way merge preserves disjoint edits and intentional removals across devices", () => {
  const remote={...dsa,xp:35,problems:{...dsa.problems,b:{mastered:true}}};
  const local={...dsa,xp:20,problems:{...dsa.problems,c:{watched:true}}};
  const merged=mergeProgress("dsa",remote,dsa,local);
  expect(merged.xp).toBe(45); expect(Object.keys(merged.problems)).toEqual(["a","b","c"]);
  expect(mergeProgress("guide",{reviewed:["a","b"]},{reviewed:["a"]},{reviewed:[]})).toEqual({reviewed:["b"]});
});

test("older checkpoints never overwrite a newer step on another device", () => {
  const settings={authenticated:true,quantity:2,duplicate:false,transactional:true,dependencyPresent:true};
  const newer={runtime:{position:4,settings,updatedAt:300}};
  const older={runtime:{position:2,settings,updatedAt:200}};
  expect(mergeProgress("simulator",newer,null,older)).toEqual(newer);
});

test("a changed local record stays complete when its cloud baseline has disappeared", () => {
  const local = { ...dsa, xp: 30 };
  expect(mergeProgress("dsa", null, dsa, local)).toEqual(local);
});

test("a backup includes pending in-memory work and a successful restore replaces it", () => {
  setProgress("dsa", dsa);
  const backup = createBackup();
  const { result, unmount } = renderHook(() => useProgressState("dsa", dsa));
  jest.spyOn(Storage.prototype, "setItem").mockImplementationOnce(() => { throw new Error("quota"); });
  act(() => result.current[1]({ ...dsa, xp: 35 }));
  expect(createBackup().data.dsa.xp).toBe(35);
  act(() => restoreBackup(backup));
  expect(result.current[0].xp).toBe(dsa.xp);
  unmount();
});

test("a first failed quiz on another device cannot erase a passed quiz or completed lab", () => {
  const common = {xp:0,concepts:{},days:[],last:null,games:{}};
  const remote={...common,bosses:{spring:{best:5,won:true,perfect:true}},labs:{beans:{missions:["a","b"],done:true}}};
  const local={...common,bosses:{spring:{best:1,won:false,perfect:false}},labs:{beans:{missions:["a"],done:false}}};
  const result=mergeProgress("java",remote,null,local);
  expect(result.bosses.spring).toEqual(remote.bosses.spring);
  expect(result.labs.beans).toEqual(remote.labs.beans);
});

test("queued progress saves on login and in-flight edits remain pending until acknowledged", async () => {
  setProgressOwner("alice"); setProgress("dsa",dsa);
  let acknowledge;
  const save=jest.fn(()=>new Promise(resolve=>{acknowledge=resolve;}));
  stop=startProgressSync("alice",{load:async()=>empty(),save});
  await tick(); expect(save).toHaveBeenCalledTimes(1);
  setProgress("dsa",{...dsa,xp:20});
  acknowledge(dsa); await tick();
  expect(getProgress("dsa").xp).toBe(20); expect(getBaseline("dsa").xp).toBe(10);
  jest.advanceTimersByTime(800); await tick(); expect(save).toHaveBeenCalledTimes(2);
  acknowledge({...dsa,xp:20}); await tick();
  expect(getBaseline("dsa").xp).toBe(20); expect(syncState().state).toBe("saved");
});

test("switching accounts during a request cannot hydrate the new account with the old account's data", async () => {
  setProgressOwner("alice"); let resolve;
  stop=startProgressSync("alice",{load:()=>new Promise(done=>{resolve=done;}),save:jest.fn()});
  setProgressOwner("bob"); resolve({...empty(),dsa}); await tick();
  expect(getProgress("dsa")).toBeNull(); expect(getBaseline("dsa")).toBeNull();
});

test("configuration errors show an honest error without an automatic request loop", async () => {
  setProgressOwner("alice"); setProgress("dsa",dsa);
  cacheCloudProgress("dsa",dsa,null,"alice");
  const load=jest.fn(async()=>{throw {code:"permission-denied"};});
  stop=startProgressSync("alice",{load,save:jest.fn()}); await tick();
  expect(syncState().state).toBe("error");
  jest.advanceTimersByTime(120000); await tick(); expect(load).toHaveBeenCalledTimes(1);
  expect(getProgress("dsa")).toEqual(dsa);
});

test("previous guest progress is claimed once, without being copied into a second account", () => {
  setProgress("dsa", dsa);
  setProgressOwner("alice"); importPreviousProgress();
  expect(getProgress("dsa")).toEqual(dsa);
  expect(getProgress("dsa", null)).toBeNull();
  setProgressOwner("bob"); importPreviousProgress();
  expect(getProgress("dsa")).toBeNull();
});

test("an interrupted import restores original account and guest values before a retry", () => {
  setProgress("dsa", dsa);
  setProgressOwner("alice");
  const original = Storage.prototype.removeItem;
  jest.spyOn(Storage.prototype, "removeItem").mockImplementation(function(key) {
    if (key === "rm.dsa.progress.v1") throw new Error("blocked");
    return original.call(this, key);
  });
  expect(() => importPreviousProgress()).toThrow("could not be added");
  expect(getProgress("dsa")).toBeNull();
  expect(getProgress("dsa", null)).toEqual(dsa);
});

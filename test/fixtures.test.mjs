import { readFile } from 'node:fs/promises';
import test from 'node:test';
import assert from 'node:assert/strict';

const read = async name => JSON.parse(await readFile(new URL('../fixtures/' + name, import.meta.url), 'utf8'));

const circuit = await read('circuit.json');
const snapshot = await read('minute-83.json');
test('机柜的候选路径、现场阀和管段来源可以校对', () => {
  const segments = new Map(circuit.segments.map(s => [s.id, s]));
  for (const rack of circuit.racks) {
    assert(rack.paths.flat().every(s => segments.has(s)));
    assert(rack.minLpm <= rack.normalLpm);
    for (const path of rack.paths) assert.equal(new Set(path.map(id => segments.get(id).pump)).size, 1);
  }
  assert(circuit.segments.every(s => circuit.valves.some(v => v.id === s.valve)));
});
test('漏绳记录覆盖两条相交的候选区段', () => {
  const wet = snapshot.observations.find(o => o.kind === 'wet');
  const tray = circuit.trays.find(r => r.rope === wet.device);
  assert.equal(tray.positions.filter(p => wet.cm + wet.errorCm >= p.fromCm && wet.cm - wet.errorCm <= p.toCm).length, 2);
  assert(snapshot.observations.some(o => o.quality === 'calibrating'));
});
const extra = await read('return-loop.json');
test('附加运行资料中的设备和时间可相互核对', () => {
  const reboot = extra.observations.find(item => item.kind === 'sensor-boot');
  const late = extra.observations.find(item => item.t > reboot.t && item.boot < reboot.boot);
  assert.equal(late.device, reboot.device);
  assert(late.lpm > 0);
  const inventory = extra.observations.find(item => item.device === extra.reserve.id);
  assert(inventory.usableKj[0] > extra.reserve.reserveKj);
});

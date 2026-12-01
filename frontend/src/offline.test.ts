import { beforeEach, describe, expect, it } from 'vitest';
import { matchDepartment, offlineReply } from './offline';
import type { Department } from './types';
import { voiceMessage } from './voice';

const dept = (id: number, name: string, keywords: string[]): Department => ({
  id, name, name_hi: name, kind: 'department', block: 'B', floor: 2, floor_label: 'Second Floor',
  landmark: 'near the lift', landmark_hi: 'लिफ्ट के पास', description: '', keywords,
  map_x: 0, map_y: 0, map_w: 10, map_h: 10,
});
const DEPTS = [dept(9, 'Cardiology', ['cardiology', 'heart', 'हृदय']), dept(10, 'ENT', ['ent', 'ear'])];

describe('offline matching', () => {
  beforeEach(() => localStorage.clear());
  it('matches English keywords', () => expect(matchDepartment('where is cardiology', DEPTS)?.id).toBe(9));
  it('matches Hindi keywords', () => expect(matchDepartment('हृदय विभाग कहाँ है', DEPTS)?.id).toBe(9));
  it('does not match short keyword inside a longer word', () => expect(matchDepartment('I want to enter', DEPTS)).toBeNull());
  it('uses cached departments offline', () => {
    localStorage.setItem('cv_cache_departments', JSON.stringify(DEPTS));
    const r = offlineReply('heart doctor', 'en');
    expect(r.department?.id).toBe(9);
    expect(r.reply).toContain('Offline mode');
  });
  it('gives a safe message when nothing is cached', () => {
    expect(offlineReply('hello', 'en').department).toBeNull();
  });
});

describe('voice error messages', () => {
  it('explains denied microphone and offers typing', () => {
    expect(voiceMessage('not-allowed', 'en')).toContain('type');
  });
  it('ignores aborted', () => expect(voiceMessage('aborted', 'en')).toBeNull());
});

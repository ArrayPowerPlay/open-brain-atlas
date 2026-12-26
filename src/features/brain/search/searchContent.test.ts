/**
 * Tests for finding regions by what they do or where they are.
 */
import { describe, expect, it } from 'vitest';
import { searchContent } from './searchContent.ts';

const idsOf = (query: string) => searchContent(query).map(({ id }) => id);

describe('searchContent', () => {
  it.each([
    ['memory', 'hippocampus'],
    ['memories', 'hippocampus'],
    ['trí nhớ', 'hippocampus'],
    ['tri nho', 'hippocampus'],
    ['KÝ ỨC', 'hippocampus'],
    ['tri nho', 'cingulate-cortex'],
    ['emotion', 'amygdala'],
    ['cam xuc', 'amygdala'],
    ['breathing', 'medulla'],
    ['thăng bằng', 'cerebellum'],
    ['thang bang', 'cerebellum'],
    ['vision', 'occipital-lobe'],
    ['giấc ngủ', 'pons'],
    ['mem', 'hippocampus'],
    ['motor', 'thalamus'],
    ['speech', 'frontal-lobe'],
    ['learning', 'basal-ganglia'],
    ['spatial', 'cingulate-cortex'],
    ['nhiệt độ', 'insula'],
    ['vị trí', 'parietal-lobe'],
    ['hô hấp', 'medulla'],
  ])('%j finds the %s', (query, expected) => {
    expect(idsOf(query)).toContain(expected);
  });

  it('tells why a region matches, with the same sentence in both languages', () => {
    const match = searchContent('blood pressure').find(({ id }) => id === 'hypothalamus');
    expect(match?.reason.en).toBe('Influences heart rate, blood pressure, appetite and how you respond to stress.');
    expect(match?.reason.vi).toContain('huyết áp');
  });

  it('starts with regions that have the word in their summary, and gives the shortest sentence that fits', () => {
    const matches = searchContent('memory');
    expect(matches.slice(0, 3).map(({ id }) => id).sort()).toEqual(['cingulate-cortex', 'hippocampus', 'temporal-lobe']);
    expect(matches.find(({ id }) => id === 'hippocampus')?.reason.en).toBe('Helps form new memories of events and facts.');
  });

  it.each(['memory', 'memories', 'trí nhớ', 'tri nho', 'ký ức'])('puts the hippocampus first for %j, as its summary is about little else', (query) => {
    expect(idsOf(query)[0]).toBe('hippocampus');
  });

  it('puts what a region does before where it is', () => {
    const matches = searchContent('cerebellum');
    const kinds = matches.map(({ kind }) => kind);
    expect(kinds).toContain('function');
    expect(kinds).toContain('location');
    expect(kinds.lastIndexOf('function')).toBeLessThan(kinds.indexOf('location'));
  });

  it('takes accents seriously when they are typed', () => {
    // "thở" is breathing; without its accent it could also be "thời" or "thông".
    const reasons = searchContent('thở').map(({ reason }) => reason.vi);
    expect(reasons.length).toBeGreaterThan(0);
    for (const reason of reasons) expect(reason).toMatch(/thở/i);
  });

  it('finds nothing for an empty, a very short or an unknown query', () => {
    for (const query of ['', ' ', 'm', 'xyz', 'memory xyz']) expect(searchContent(query)).toEqual([]);
  });
});

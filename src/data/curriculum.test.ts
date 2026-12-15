import { describe, expect, it } from 'vitest';
import { chapters, specialTopics, toolbox, volumes } from './curriculum';

describe('curriculum', () => {
  it('keeps the seven-volume, 43-chapter structure', () => {
    expect(volumes).toHaveLength(7);
    expect(chapters).toHaveLength(43);
    expect(toolbox).toHaveLength(5);

    volumes.forEach((volume, index) => {
      expect(volume.number).toBe(index + 1);
      expect(volume.chapters.length).toBeGreaterThan(0);
    });
  });

  it('numbers chapters continuously from L1 to L43', () => {
    expect(chapters.map((chapter) => chapter.code)).toEqual(
      Array.from({ length: 43 }, (_, index) => `L${index + 1}`),
    );
  });

  it('uses unique, stable slugs', () => {
    const slugs = chapters.map((chapter) => chapter.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    expect(slugs.every((slug) => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug))).toBe(true);
  });

  it('marks the three extended chapters', () => {
    expect(chapters.filter((chapter) => chapter.extended).map((chapter) => chapter.code)).toEqual([
      'L30',
      'L36',
      'L41',
    ]);
  });

  it('keeps L9 as the only existing sample', () => {
    expect(chapters.filter((chapter) => chapter.status === 'sample').map((chapter) => chapter.code)).toEqual([
      'L9',
    ]);
  });

  it('tracks the first lesson framework as a draft', () => {
    expect(chapters.filter((chapter) => chapter.status === 'draft').map((chapter) => chapter.code)).toEqual([
      'L1',
    ]);
  });

  it('gives L1 a linked two-level outline for the written section', () => {
    const firstLesson = chapters.find((chapter) => chapter.code === 'L1');

    expect(firstLesson?.sections?.map((section) => section.title)).toEqual([
      '黑体辐射',
      '光电效应',
      '原子稳定性与分立光谱',
      '低温比热',
      '康普顿散射',
      '旧量子论的边界',
    ]);
    expect(
      firstLesson?.sections?.filter((section) => section.anchor).map((section) => section.anchor),
    ).toEqual(['1-黑体辐射']);
  });

  it('keeps special topics linked to existing chapters without changing chapter numbering', () => {
    const periodicTable = specialTopics.find((topic) => topic.slug === 'periodic-table');
    const chapterCodes = new Set(chapters.map((chapter) => chapter.code));

    expect(periodicTable).toBeDefined();
    expect(periodicTable?.volume).toBe(4);
    expect(periodicTable?.relatedChapters).toEqual(['L9', 'L11', 'L20', 'L23', 'L39']);
    expect(periodicTable?.relatedChapters.every((code) => chapterCodes.has(code))).toBe(true);
    expect(chapters).toHaveLength(43);
  });
});

import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

import { project } from '../config/project.ts';

/**
 * Decision D-041: a closed data set is not downloaded on a schedule, and a daily one is.
 * The switch lives in two files; this keeps them from disagreeing.
 */
describe('how the data are kept up to date', () => {
  const workflow = readFileSync(join(process.cwd(), '.github', 'workflows', 'daily.yml'), 'utf-8');
  const scheduled = workflow.split('\n').some((line) => /^\s*schedule:/.test(line));

  it('runs daily.yml on a schedule only while the data set is updated daily', () => {
    expect(scheduled).toBe(project.actualizacion === 'diaria');
  });

  it('names the next legislature only once the current one has an end date', () => {
    if (project.siguienteLegislatura) {
      expect(project.legislatura.fin).toBeDefined();
      expect(project.siguienteLegislatura.constitucion > (project.legislatura.fin ?? '')).toBe(true);
    }
  });

  it('closes the data set only after the legislature is over', () => {
    if (project.actualizacion === 'cerrada') expect(project.legislatura.fin).toBeDefined();
  });
});

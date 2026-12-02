import { describe, it, expect } from 'vitest';
import { ProcessDefinition } from '#shared/types/processDefinition';
import { processDefinitionFormatter } from 'utils/processDefinition';

describe('Process Definition utils', () => {
  it('should generate name for process definitions, if name is not provided', () => {
    const testProcessDefinitions: Array<ProcessDefinition> = [
      {
        id: 'someId1',
      },
      {
        id: 'someId2',
      },
    ] as Array<ProcessDefinition>;
    const result = processDefinitionFormatter(testProcessDefinitions);

    expect(result).toStrictEqual([
      {
        id: 'someId1',
        name: 'Process definition 1',
      },
      {
        id: 'someId2',
        name: 'Process definition 2',
      },
    ]);
  });
});

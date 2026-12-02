import { describe, it, expect } from 'vitest';
import { ProcessDefinition } from '#shared/types/processDefinition';
import { Form } from '#web-components/components/Form/types';
import ProcessDefinitionsReducer, {
  getProcessDefinitionFormClean,
  getProcessDefinitionFormSuccess,
  getProcessDefinitionSuccess,
  getProcessDefinitionsSuccess,
  getGroupedProcessDefinitionsSuccess,
  ProcessDefinitionsState,
} from '../slice';

describe('ProcessDefinitions slice', () => {
  const initialState: ProcessDefinitionsState = {
    list: [],
    groupData: {
      groups: [],
      ungrouped: [],
    },
    form: null,
    current: null,
    formData: null,
  };
  it('getProcessDefinitionFormSuccess action should set form ', () => {
    expect(ProcessDefinitionsReducer(initialState, getProcessDefinitionFormSuccess({ _id: 'someFormId' } as Form)))
      .toMatchObject({ ...initialState, form: { _id: 'someFormId' } });
  });
  it('getProcessDefinitionSuccess action should set current process', () => {
    expect(
      ProcessDefinitionsReducer(
        initialState,
        getProcessDefinitionSuccess({ id: 'someProcessId' } as ProcessDefinition),
      ),
    ).toMatchObject({ ...initialState, current: { id: 'someProcessId' } });
  });
  it('getProcessDefinitionFormClean action should clear form and current process', () => {
    expect(ProcessDefinitionsReducer(
      { ...initialState, form: {} as Form, current: {} as ProcessDefinition },
      getProcessDefinitionFormClean(),
    ))
      .toMatchObject({ ...initialState, form: null, current: null });
  });

  it('getProcessDefinitionsSuccess action should set list', () => {
    const list = [{ id: 'p1', name: 'Process 1' }] as ProcessDefinition[];
    expect(ProcessDefinitionsReducer(initialState, getProcessDefinitionsSuccess(list)))
      .toMatchObject({ ...initialState, list });
  });

  it('getGroupedProcessDefinitionsSuccess action should set groupData', () => {
    const groupData = { groups: [{ name: 'Group 1', processes: [] }], ungrouped: [] } as any;
    expect(ProcessDefinitionsReducer(initialState, getGroupedProcessDefinitionsSuccess(groupData)))
      .toMatchObject({ ...initialState, groupData });
  });
});

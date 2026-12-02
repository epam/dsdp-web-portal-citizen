import { describe, it, expect } from 'vitest';
import { RootState } from 'store/rootReducer';
import * as selectors from '../selectors';

describe('userTask selectors', () => {
  const mockState = {
    userTask: {
      data: { id: '1', name: 'Task 1', data: { var1: 'val1' } },
      form: { components: [{ key: 'c1' }] },
    },
    asyncAction: {
      asyncActionMap: {
        'userTask/getTask': { isLoading: false, errors: [{ message: 'Get Error' }] },
        'userTask/completeTask': { isLoading: true, errors: [{ message: 'Complete Error', type: 'VALIDATION' }] },
        'userTask/signTask': { errors: [{ message: 'Sign Error', type: 'VALIDATION' }] },
        'userTask/saveTask': { isLoaded: true },
      },
    },
  } as unknown as RootState;

  it('selects task data', () => {
    expect(selectors.selectUserTask(mockState)).toEqual(mockState.userTask.data);
    expect(selectors.selectUserTaskForm(mockState)).toEqual(mockState.userTask.form);
    expect(selectors.selectFormVariables(mockState)).toEqual({ var1: 'val1' });
  });

  it('selects loading and error states', () => {
    // isLoading is true because completeTask is loading
    expect(selectors.selectUserTaskIsLoading(mockState)).toBe(true);
    expect(selectors.selectUserTaskError(mockState)).toEqual({ message: 'Get Error' });
    expect(selectors.selectUserTaskValidationErrors(mockState)).toEqual([
      { message: 'Complete Error', type: 'VALIDATION' },
    ]);
    expect(selectors.selectSignUserTaskValidationErrors(mockState)).toEqual([
      { message: 'Sign Error', type: 'VALIDATION' },
    ]);
    expect(selectors.selectSaveUserTaskDataSuccess(mockState)).toBe(true);
  });

  it('selects loaded states', () => {
    // selectUserTaskIsLoaded returns true if getTask isLoaded
    const loadedState = {
      ...mockState,
      asyncAction: {
        asyncActionMap: {
          ...mockState.asyncAction.asyncActionMap,
          'userTask/getTask': { isLoaded: true },
        },
      },
    } as unknown as RootState;
    expect(selectors.selectUserTaskIsLoaded(loadedState)).toBe(true);
  });
});

import {
  vi, describe, it, expect,
} from 'vitest';
import React, { act } from 'react';

import { getCommonReduxMockState } from 'utils/testUtils';
import { getProcessInstancesRequest } from 'store/processInstances';
import { getProcessInstancesHistoryRequest } from 'store/processInstancesHistory';
import {
  portalRender as render,
  screen,
  fireEvent,
} from '#shared/utils/testUtils';

import ProcessInstanceListPage from '../ProcessInstanceListPage';

vi.mock('react-i18next', async (importOriginal) => {
  const reactI18n: typeof import('react-i18next') = await importOriginal();
  const t = (arg: string) => arg;
  return {
    ...reactI18n,
    useTranslation: () => ({
      t,
      i18n: {
        t,
        options: { nsSeparator: ':' },
      },
    }),
  };
});

const mockState = getCommonReduxMockState({
  processInstances: {
    list: [],
    filterParams: {},
  },
  processInstancesHistory: {
    list: [],
    filterParams: {},
  },
});

describe('ProcessInstanceListPage', () => {
  describe('initial render', () => {
    it('should get initial data for active table', () => {
      const dispatchMock = vi.fn();
      render(<ProcessInstanceListPage />, { preloadedState: mockState, dispatchMock });

      expect(dispatchMock).toHaveBeenCalledWith(expect.objectContaining({
        type: getProcessInstancesRequest.type,
      }));
    });

    it('should get initial data for history table', async () => {
      const dispatchMock = vi.fn();
      render(<ProcessInstanceListPage />, {
        preloadedState: mockState,
        dispatchMock,
        locationSettings: {
          search: 'tab=ended',
        },
      });
      const endedTab = screen.getByTitle('components.tabs.closed');

      act(() => {
        fireEvent.click(endedTab);
      });

      expect(dispatchMock).toHaveBeenCalledWith(expect.objectContaining({
        type: getProcessInstancesHistoryRequest.type,
      }));
    });
  });
});

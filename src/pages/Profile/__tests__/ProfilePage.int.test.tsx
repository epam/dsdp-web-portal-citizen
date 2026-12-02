import React from 'react';
import {
  vi, describe, it, expect, beforeEach, afterEach,
} from 'vitest';
import { getCommonReduxMockState } from 'utils/testUtils';
import {
  getSettingsRequest,
  getSettingsClean,
  deactivateChannelRequest,
} from 'store/settings';
import { ROUTES } from 'constants/routes';
import { ChannelType } from 'types/settings';
import {
  portalRender,
  screen,
  fireEvent,
} from '#shared/utils/testUtils';
import { ERROR_TYPE } from '#shared/types/common';

import ProfilePage from '../ProfilePage';

// Mock StandardLayout
vi.mock('components/Layouts/Standard', () => ({
  default: ({ children, title, isLoading }: { children: React.ReactNode; title: string; isLoading: boolean }) => (
    <div data-xpath="standard-layout">
      <div data-xpath="layout-title">{title}</div>
      <div data-xpath="layout-loading">{isLoading ? 'loading' : 'not-loading'}</div>
      {children}
    </div>
  ),
}));

// Mock UserInfo
vi.mock('#web-components/components/UserInfo', () => ({
  default: (
    {
      name, fullName, hasStamp, data,
    }:
    { name?: string; fullName?: string; hasStamp?: boolean; data: Array<{ label: string; value: string }> },
  ) => (
    <div data-xpath="entity-info">
      <div data-xpath="entity-title">{fullName || name}</div>
      {hasStamp && <div data-xpath="has-stamp">Can sign applications</div>}
      {data.map((item, index) => (
        <div key={item.label} data-xpath={`entity-data-${index}`}>
          <span>
            {item.label}
            :
          </span>
          <span>{item.value}</span>
        </div>
      ))}
    </div>
  ),
}));

// Mock FlashMessage
vi.mock('#web-components/components/FlashMessage', () => ({
  default: ({ status, title, message }: { status: string; title?: string; message: string }) => (
    <div data-xpath={`flash-message-${status}`}>
      {title && <div data-xpath="flash-title">{title}</div>}
      <div data-xpath="flash-message">{message}</div>
    </div>
  ),
  ViewType: {
    plain: 'plain',
  },
}));

// Mock ChannelItem
vi.mock('../components/ChannelItem', () => ({
  default: ({
    label,
    channel,
    placeholder,
    isActive,
    onEdit,
    onActivate,
    onDeactivate,
  }: {
    label: string;
    channel?: string;
    placeholder?: React.ReactNode;
    isActive: boolean;
    onEdit?: () => void;
    onActivate: () => void;
    onDeactivate: () => void;
  }) => (
    <div data-xpath={`channel-item-${label}`}>
      <div data-xpath="channel-label">{label}</div>
      {channel ? (
        <div data-xpath="channel-value">{channel}</div>
      ) : (
        <div data-xpath="channel-placeholder">{placeholder}</div>
      )}
      <div data-xpath="channel-active">{isActive ? 'active' : 'inactive'}</div>
      {onEdit && <button onClick={onEdit}>Edit</button>}
      <button onClick={onActivate}>Activate</button>
      <button onClick={onDeactivate}>Deactivate</button>
    </div>
  ),
}));

// Mock ModalDiactivateChannel
vi.mock('../components/ModalDiactivateChannel', () => ({
  default: ({
    channel,
    isOpen,
    onOpenChange,
    onSubmit,
  }: {
    channel?: string;
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
    onSubmit: () => void;
  }) => {
    if (!isOpen) return null;
    return (
      <div data-xpath="modal-deactivate">
        <div data-xpath="modal-channel">{channel}</div>
        <button onClick={() => onOpenChange(false)}>Cancel</button>
        <button onClick={onSubmit}>Confirm</button>
      </div>
    );
  },
}));

// Mock CreditCardList
vi.mock('#web-components-regional', () => ({
  CreditCardList: () => <div data-xpath="credit-card-list" />,
}));

// Mock InlineButton
vi.mock('#web-components/components/InlineButton', () => ({
  default: ({ children, onLinkClick }: { children: React.ReactNode; onLinkClick: () => void }) => (
    <button onClick={onLinkClick}>{children}</button>
  ),
}));

// Mock react-i18next
vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => key,
    i18n: { language: 'en' },
  }),
  initReactI18next: {
    type: '3rdParty',
    init: vi.fn(),
  },
}));

// Mock react-router
const mockNavigate = vi.fn();
vi.mock('react-router', async () => {
  const actual = await vi.importActual('react-router');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
    Link: ({ children, to, className }: any) => (
      <a href={to.pathname} className={className}>{children}</a>
    ),
  };
});

// Mock environment variables
global.ENVIRONMENT_VARIABLES = {
  region: 'ua',
} as any;

const mockCurrentUser = {
  name: 'Test User',
  fullName: 'Test Full Name',
  user: {
    pin: '1234567890',
  },
  certificate: {
    structureData: {
      voen: '12345678',
      structureName: 'Test Organization',
      position: 'Test Position',
      hasStamp: true,
    },
  },
};

const mockSettingsEmail = {
  channel: ChannelType.EMAIL,
  activated: true,
  address: 'test@example.com',
};

const mockSettingsDiia = {
  channel: ChannelType.DIIA,
  activated: true,
};

const createMockState = (
  currentUser = mockCurrentUser,
  settingsEmail = mockSettingsEmail,
  settingsDiia = mockSettingsDiia,
  isLoading = false,
  error: string | null = null,
) => {
  const state = getCommonReduxMockState({
    currentUser: {
      info: currentUser,
    },
    settings: {
      settings: {
        settingsId: 'test-settings-id',
        channels: [
          ...(settingsEmail ? [settingsEmail] : []),
          ...(settingsDiia ? [settingsDiia] : []),
        ],
      },
      isLoading,
      error: error ? { message: error, code: 'ERROR', type: ERROR_TYPE.CRITICAL } : null,
    },
  });

  if (error) {
    const actionName = getSettingsRequest.type.replace(/Request$/, '');
    (state.asyncAction.asyncActionMap as any)[actionName] = {
      isLoading: false,
      isLoaded: true,
      errors: [{ message: error, code: 'ERROR', type: ERROR_TYPE.GLOBAL }],
    };
  }

  return state;
};

describe('ProfilePage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockNavigate.mockClear();
    global.ENVIRONMENT_VARIABLES = {
      region: 'ua',
    } as any;
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  describe('initial render', () => {
    it('should dispatch getSettingsRequest on mount', () => {
      const dispatchMock = vi.fn();
      const mockState = createMockState();

      portalRender(<ProfilePage />, {
        preloadedState: mockState,
        dispatchMock,
      });

      expect(dispatchMock).toHaveBeenCalledWith(
        expect.objectContaining({
          type: getSettingsRequest.type,
        }),
      );
    });

    it('should dispatch getSettingsClean on unmount', () => {
      const dispatchMock = vi.fn();
      const mockState = createMockState();

      const { unmount } = portalRender(<ProfilePage />, {
        preloadedState: mockState,
        dispatchMock,
      });

      dispatchMock.mockClear();
      unmount();

      expect(dispatchMock).toHaveBeenCalledWith(
        expect.objectContaining({
          type: getSettingsClean.type,
        }),
      );
    });

    it('should render page title', () => {
      const mockState = createMockState();

      portalRender(<ProfilePage />, {
        preloadedState: mockState,
      });

      expect(screen.getByTestId('layout-title')).toHaveTextContent('profile.title');
    });

    it('should show loading state', () => {
      const mockState = createMockState(mockCurrentUser, mockSettingsEmail, mockSettingsDiia, true);

      portalRender(<ProfilePage />, {
        preloadedState: mockState,
      });

      expect(screen.getByTestId('layout-loading')).toHaveTextContent('loading');
    });

    it('should render user information', () => {
      const mockState = createMockState();

      portalRender(<ProfilePage />, {
        preloadedState: mockState,
      });

      expect(screen.getByTestId('entity-title')).toHaveTextContent('Test Full Name');
    });

    it('should use name when fullName is not available', () => {
      const userWithoutFullName = { ...mockCurrentUser, fullName: '' };
      const mockState = createMockState(userWithoutFullName);

      portalRender(<ProfilePage />, {
        preloadedState: mockState,
      });

      expect(screen.getByTestId('entity-title')).toHaveTextContent('Test User');
    });
  });

  describe('flash messages', () => {
    it('should not render info flash message when no error', () => {
      const mockState = createMockState();

      portalRender(<ProfilePage />, {
        preloadedState: mockState,
      });

      // Info flash message is commented out in the component
      expect(screen.queryByTestId('flash-message-info')).not.toBeInTheDocument();
    });

    it('should render error flash message when getSettingsError exists', () => {
      const mockState = createMockState(mockCurrentUser, mockSettingsEmail, mockSettingsDiia, false, 'Error occurred');

      portalRender(<ProfilePage />, {
        preloadedState: mockState,
      });

      expect(screen.getByTestId('flash-message-error')).toBeInTheDocument();
      expect(screen.getByTestId('flash-title')).toHaveTextContent('errors:notification.default.title');
    });

    it('should not render error flash message when no error', () => {
      const mockState = createMockState();

      portalRender(<ProfilePage />, {
        preloadedState: mockState,
      });

      expect(screen.queryByTestId('flash-message-error')).not.toBeInTheDocument();
    });
  });

  describe('Email channel', () => {
    it('should render Email channel item', () => {
      const mockState = createMockState();

      portalRender(<ProfilePage />, {
        preloadedState: mockState,
      });

      expect(screen.getByText('profile.settings.email')).toBeInTheDocument();
    });

    it('should show email address when available', () => {
      const mockState = createMockState();

      portalRender(<ProfilePage />, {
        preloadedState: mockState,
      });

      const channelValue = screen.getByTestId('channel-value');
      expect(channelValue).toHaveTextContent('test@example.com');
    });

    it('should show placeholder button when email is not set', () => {
      const mockState = createMockState(mockCurrentUser, null, mockSettingsDiia);

      portalRender(<ProfilePage />, {
        preloadedState: mockState,
      });

      expect(screen.getByTestId('channel-placeholder')).toBeInTheDocument();
    });

    it('should navigate to create email when create button clicked', () => {
      const mockState = createMockState(mockCurrentUser, null, mockSettingsDiia);

      portalRender(<ProfilePage />, {
        preloadedState: mockState,
      });

      const createButton = screen.getByText('profile.settings.enterEmailAddress');
      fireEvent.click(createButton);

      expect(mockNavigate).toHaveBeenCalledWith(ROUTES.PROFILE_EDIT);
    });

    it('should navigate to edit email when edit button clicked', () => {
      const mockState = createMockState();

      portalRender(<ProfilePage />, {
        preloadedState: mockState,
      });

      const editButton = screen.getByText('Edit');
      fireEvent.click(editButton);

      expect(mockNavigate).toHaveBeenCalledWith(ROUTES.PROFILE_EDIT, { state: { isEditEmail: true } });
    });

    it('should navigate to activate email when activate button clicked', () => {
      const mockState = createMockState(
        mockCurrentUser,
        { ...mockSettingsEmail, activated: false },
        mockSettingsDiia,
      );

      portalRender(<ProfilePage />, {
        preloadedState: mockState,
      });

      const activateButtons = screen.getAllByText('Activate');
      const emailActivateButton = activateButtons[activateButtons.length - 1];
      fireEvent.click(emailActivateButton);

      expect(mockNavigate).toHaveBeenCalledWith('/profile/email/confirm', { state: { address: 'test@example.com' } });
    });

    it('should open deactivate modal when email deactivate button clicked', () => {
      const mockState = createMockState();

      portalRender(<ProfilePage />, {
        preloadedState: mockState,
      });

      const deactivateButtons = screen.getAllByText('Deactivate');
      const emailDeactivateButton = deactivateButtons[deactivateButtons.length - 1];
      fireEvent.click(emailDeactivateButton);

      // Modal should be visible now
      const modal = screen.queryByTestId('modal-deactivate');
      expect(modal).toBeInTheDocument();
      expect(screen.getByTestId('modal-channel')).toHaveTextContent('test@example.com');
    });
  });

  describe('deactivate modal', () => {
    it('should not render modal when closed', () => {
      const mockState = createMockState();

      portalRender(<ProfilePage />, {
        preloadedState: mockState,
      });

      expect(screen.queryByTestId('modal-deactivate')).not.toBeInTheDocument();
    });

    it('should close modal when cancel clicked', () => {
      const mockState = createMockState();

      portalRender(<ProfilePage />, {
        preloadedState: mockState,
      });

      // Open modal
      const deactivateButton = screen.getAllByText('Deactivate')[0];
      fireEvent.click(deactivateButton);

      expect(screen.queryByTestId('modal-deactivate')).toBeInTheDocument();

      // Close modal
      const cancelButton = screen.getByText('Cancel');
      fireEvent.click(cancelButton);

      expect(screen.queryByTestId('modal-deactivate')).not.toBeInTheDocument();
    });

    it('should dispatch deactivateChannelRequest when confirm clicked', () => {
      const dispatchMock = vi.fn();
      const mockState = createMockState();

      portalRender(<ProfilePage />, {
        preloadedState: mockState,
        dispatchMock,
      });

      dispatchMock.mockClear();

      // Open modal for email
      const deactivateButtons = screen.getAllByText('Deactivate');
      fireEvent.click(deactivateButtons[deactivateButtons.length - 1]);

      // Confirm deactivation
      const confirmButton = screen.getByText('Confirm');
      fireEvent.click(confirmButton);

      expect(dispatchMock).toHaveBeenCalledWith(
        expect.objectContaining({
          type: deactivateChannelRequest.type,
          payload: expect.objectContaining({
            channel: ChannelType.EMAIL,
          }),
        }),
      );
    });

    it('should close modal after confirming deactivation', () => {
      const mockState = createMockState();

      portalRender(<ProfilePage />, {
        preloadedState: mockState,
      });

      // Open modal
      const deactivateButton = screen.getAllByText('Deactivate')[0];
      fireEvent.click(deactivateButton);

      expect(screen.queryByTestId('modal-deactivate')).toBeInTheDocument();

      // Confirm
      const confirmButton = screen.getByText('Confirm');
      fireEvent.click(confirmButton);

      expect(screen.queryByTestId('modal-deactivate')).not.toBeInTheDocument();
    });
  });

  describe('error handling', () => {
    it('should show error flash message when settings error exists', () => {
      const mockState = createMockState(mockCurrentUser, mockSettingsEmail, mockSettingsDiia, false, 'Error occurred');

      portalRender(<ProfilePage />, {
        preloadedState: mockState,
      });

      expect(screen.getByTestId('flash-message-error')).toBeInTheDocument();
      expect(screen.getByTestId('flash-title')).toHaveTextContent('errors:notification.default.title');
    });
  });
});

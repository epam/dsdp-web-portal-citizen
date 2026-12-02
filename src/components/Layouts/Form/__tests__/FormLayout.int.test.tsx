import React from 'react';
import {
  describe, it, expect, vi, beforeEach, afterEach,
} from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { ROUTES } from 'constants/routes';
import { NAVIGATION_CODE, NAVIGATION_PATH } from '#web-components/components/Form/constants';
import { FORMIO_EVENT, FormSubmission } from '#web-components/components/Form/types';
import FormLayout from '../FormLayout';

vi.mock('react-redux', async (importOriginal) => {
  const original = await importOriginal<typeof import('react-redux')>('react-redux');
  return {
    ...original,
    useSelector: vi.fn().mockImplementation(() => ({ id: 'user-1', name: 'John Doe' })),
  };
});

vi.mock('react-i18next', async (importOriginal) => {
  const original = await importOriginal<typeof import('react-i18next')>('react-i18next');
  return {
    ...original,
    useTranslation: () => ({
      t: (k: string) => k,
      i18n: {
        language: 'en',
        getFixedT: () => (k: string) => k,
        getResourceBundle: vi.fn(),
        on: vi.fn(),
        off: vi.fn(),
      },
    }),
  };
});

vi.mock('#web-components/exports/formio', () => {
  const Formio = {
    use: vi.fn(),
    setBaseUrl: vi.fn(),
    getBaseUrl: vi.fn(() => 'http://localhost'),
  };
  return { Formio };
});

vi.mock('#web-components/components/Grid', () => {
  return {
    default: ({ children, ...rest }: any) => <div data-xpath="grid" {...rest}>{children}</div>,
  };
});

const mockNavigate = vi.fn();

vi.mock('react-router', async (importOriginal) => {
  const original = await importOriginal<typeof import('react-router')>('react-router');
  return {
    ...original,
    useNavigate: () => mockNavigate,
    MemoryRouter: original.MemoryRouter,
    NavLink: ({ children, ...props }: any) => <a {...props}>{children}</a>,
  };
});

// Spy on prepareNavigationPath but still run the real implementation
const prepareNavigationPathSpy = vi.fn();
vi.mock('#web-components/utils', async (importOriginal) => {
  const original = await importOriginal<any>('#web-components/utils');
  const real = original.prepareNavigationPath;
  return {
    ...original,
    prepareNavigationPath: (...args: any[]) => {
      const result = real(...args);
      prepareNavigationPathSpy(...args);
      return result;
    },
  };
});

vi.mock('#web-components/components/Form', () => {
  function MockForm(props: any) {
    const { onCustomEvent } = props;

    const triggerCodeNavigation = () => {
      const formSubmission: FormSubmission<{
        [NAVIGATION_CODE]: string;
        componentKey: string;
        editgridKey: Array<{ id: string }>;
      }> = {
        data: {
          [NAVIGATION_CODE]: '/user/{id}',
          componentKey: 'editgridKey',
          editgridKey: [{ id: '12345' }],
        },
      };
      onCustomEvent?.({
        type: FORMIO_EVENT.NAVIGATION,
        data: formSubmission,
      });
    };

    const triggerPathNavigation = () => {
      const formSubmission: FormSubmission<{
        [NAVIGATION_PATH]: string;
      }> = {
        data: {
          [NAVIGATION_PATH]: '/profile',
        },
      };
      onCustomEvent?.({
        type: FORMIO_EVENT.NAVIGATION,
        data: formSubmission,
      });
    };

    const triggerOtherEvent = () => {
      onCustomEvent?.({
        type: 'some-other-event',
        data: { data: {} },
      });
    };

    return (
      <div data-xpath="mock-form">
        <button type="button" onClick={triggerCodeNavigation}>code-nav</button>
        <button type="button" onClick={triggerPathNavigation}>path-nav</button>
        <button type="button" onClick={triggerOtherEvent}>other</button>
      </div>
    );
  }

  MockForm.FormioModule = {};
  return { default: MockForm, FormioModule: {} };
});

vi.mock('components/Layouts/Standard', () => {
  return {
    default: ({
      title, titleVariant, isLoading, backLink, error, children,
    }: any) => (
      <div data-xpath="standard-layout">
        <div data-xpath="title">{title}</div>
        <div data-xpath="title-variant">{titleVariant}</div>
        <div data-xpath="is-loading">{String(isLoading)}</div>
        <div data-xpath="backlink-path">{backLink?.path}</div>
        <div data-xpath="has-error">{error ? 'yes' : 'no'}</div>
        {children}
      </div>
    ),
  };
});

describe('FormLayout', () => {
  beforeEach(() => {
    mockNavigate.mockClear();
    prepareNavigationPathSpy.mockClear();
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it('renders StandardLayout with expected basic props and children', () => {
    render(
      <MemoryRouter>
        <FormLayout
          title="Test Title"
          isLoading={false}
          error={undefined}
          components={[]}
        />
      </MemoryRouter>,
    );

    expect(screen.getByTestId('standard-layout')).toBeInTheDocument();
    expect(screen.getByTestId('title').textContent).toBe('Test Title');
    expect(screen.getByTestId('title-variant').textContent).toBe('h2');
    expect(screen.getByTestId('is-loading').textContent).toBe('false');
    expect(screen.getByTestId('backlink-path').textContent).toBe(ROUTES.CARD_LIST);
    expect(screen.getByTestId('mock-form')).toBeInTheDocument();
  });

  it('navigates using NAVIGATION_CODE with placeholder replacement and calls with correct args', () => {
    render(
      <MemoryRouter>
        <FormLayout
          title="Title"
          isLoading={false}
          components={[]}
        />
      </MemoryRouter>,
    );

    fireEvent.click(screen.getByText('code-nav'));

    expect(mockNavigate).toHaveBeenCalledTimes(1);
    expect(mockNavigate).toHaveBeenCalledWith('/user/12345');
    expect(prepareNavigationPathSpy).toHaveBeenCalledTimes(1);

    const [formDataArg, pathArg, propertyPathArg] = prepareNavigationPathSpy.mock.calls[0];
    expect(pathArg).toBe('/user/{id}');
    expect(propertyPathArg).toBe('editgridKey[0]');
    expect(formDataArg?.data?.[NAVIGATION_CODE]).toBe('/user/{id}');
    expect(formDataArg?.data?.componentKey).toBe('editgridKey');
    expect(formDataArg?.data?.editgridKey?.[0]?.id).toBe('12345');
  });

  it('navigates using NAVIGATION_PATH direct path and calls prepareNavigationPath with correct args', () => {
    render(
      <MemoryRouter>
        <FormLayout
          title="Title"
          isLoading={false}
          components={[]}
        />
      </MemoryRouter>,
    );

    fireEvent.click(screen.getByText('path-nav'));

    expect(mockNavigate).toHaveBeenCalledTimes(1);
    expect(mockNavigate).toHaveBeenCalledWith('/profile');

    // prepareNavigationPath should receive (formData, path) without propertyPath
    expect(prepareNavigationPathSpy).toHaveBeenCalledTimes(1);
    const [formDataArg, pathArg, propertyPathArg] = prepareNavigationPathSpy.mock.calls[0];
    expect(pathArg).toBe('/profile');
    expect(propertyPathArg).toBeUndefined();
    expect(formDataArg?.data?.[NAVIGATION_PATH]).toBe('/profile');
  });

  it('does not navigate for non-navigation custom events', () => {
    render(
      <MemoryRouter>
        <FormLayout
          title="Title"
          isLoading={false}
          components={[]}
        />
      </MemoryRouter>,
    );

    fireEvent.click(screen.getByText('other'));

    expect(mockNavigate).not.toHaveBeenCalled();
    expect(prepareNavigationPathSpy).not.toHaveBeenCalled();
  });
});

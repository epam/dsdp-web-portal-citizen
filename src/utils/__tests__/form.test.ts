import {
  describe, it, expect, afterEach,
} from 'vitest';
import { DOCUMENTS_MANAGEMENT_API_ALPHA, DOCUMENTS_MANAGEMENT_API_APPENDIX } from 'constants/baseUrl';
import { fileUrlTransformer } from '../form';

describe('form utils', () => {
  describe('fileUrlTransformer', () => {
    afterEach(() => {
      delete ENVIRONMENT_VARIABLES.mode;
    });

    it('returns original component if not a file component', () => {
      const comp = { type: 'textfield', key: 'name' } as any;
      expect(fileUrlTransformer()(comp)).toBe(comp);
    });

    it('returns original component if file component has different url', () => {
      const comp = { type: 'file', key: 'file', url: '/other' } as any;
      expect(fileUrlTransformer()(comp)).toBe(comp);
    });

    it('transforms url if it matches appendix', () => {
      const comp = { type: 'file', key: 'file', url: `/${DOCUMENTS_MANAGEMENT_API_APPENDIX}` } as any;
      const transformed = fileUrlTransformer()(comp) as any;
      expect(transformed.url).toBe(`/${DOCUMENTS_MANAGEMENT_API_ALPHA}`);
      expect(transformed).not.toBe(comp);
    });

    it('transforms url to the legacy endpoint in drdp mode', () => {
      ENVIRONMENT_VARIABLES.mode = 'drdp';
      const comp = { type: 'file', key: 'file', url: `/${DOCUMENTS_MANAGEMENT_API_APPENDIX}` } as any;
      const transformed = fileUrlTransformer('process-1', 'task-1')(comp) as any;
      expect(transformed.url).toBe(`/${DOCUMENTS_MANAGEMENT_API_APPENDIX}/process-1/task-1/file`);
    });

    it('keeps the v1alpha url in drdp mode when process instance or task id is missing', () => {
      ENVIRONMENT_VARIABLES.mode = 'drdp';
      const comp = { type: 'file', key: 'file', url: `/${DOCUMENTS_MANAGEMENT_API_APPENDIX}` } as any;
      expect((fileUrlTransformer()(comp) as any).url).toBe(`/${DOCUMENTS_MANAGEMENT_API_ALPHA}`);
    });

    it('keeps the v1alpha url in a non drdp mode', () => {
      ENVIRONMENT_VARIABLES.mode = 'dsdp';
      const comp = { type: 'file', key: 'file', url: `/${DOCUMENTS_MANAGEMENT_API_APPENDIX}` } as any;
      expect((fileUrlTransformer('process-1', 'task-1')(comp) as any).url)
        .toBe(`/${DOCUMENTS_MANAGEMENT_API_ALPHA}`);
    });
  });
});

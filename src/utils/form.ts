import { FileComponent, FormComponent } from '#web-components/components/Form/types';
import { isFileComponent } from '#web-components/utils';
import { DOCUMENTS_MANAGEMENT_API_ALPHA, DOCUMENTS_MANAGEMENT_API_APPENDIX } from 'constants/baseUrl';
import { isDrdpMode } from './portalMode';

export const fileApplicationIdTransformer = (applicationId: string) => (comp: FormComponent): FormComponent => {
  if (!isFileComponent(comp.type)) {
    return comp;
  }
  return { ...comp, applicationId } as FormComponent;
};

export const fileUrlTransformer = (
  processInstanceId?: string,
  taskId?: string,
) => (comp: FormComponent): FormComponent => {
  if (!isFileComponent(comp.type)) {
    return comp;
  }
  const typedComponent = comp as FileComponent;
  if (typedComponent.url !== `/${DOCUMENTS_MANAGEMENT_API_APPENDIX}`) {
    return comp;
  }

  if (isDrdpMode() && processInstanceId && taskId) {
    return {
      ...typedComponent,
      url: `/${DOCUMENTS_MANAGEMENT_API_APPENDIX}/${processInstanceId}/${taskId}/${typedComponent.key}`,
    };
  }

  return {
    ...typedComponent,
    url: `/${DOCUMENTS_MANAGEMENT_API_ALPHA}`,
  };
};

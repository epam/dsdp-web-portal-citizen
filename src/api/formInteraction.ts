import { FORM_PROVIDER_API_APPENDIX } from 'constants/baseUrl';
import { Form } from '#web-components/components/Form/types';
import { api } from '.';

export const getForm = (formKey: string) => {
  return api.get$<Form>(`${FORM_PROVIDER_API_APPENDIX}/${formKey}`);
};

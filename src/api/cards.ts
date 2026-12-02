import { CARDS_API_APPENDIX } from 'constants/baseUrl';
import { Form } from '#web-components/components/Form/types';
import { api } from '.';

export interface CardMetaDto {
  id: string;
  name: string;
  description?: string | null;
  icon?: string | null;
}

export const getCardList = () => {
  return api.get$<CardMetaDto[]>(`${CARDS_API_APPENDIX}/meta`);
};

export const getCard = (cardId: string) => {
  return api.get$<Form>(`${CARDS_API_APPENDIX}/${cardId}`);
};

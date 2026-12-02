import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useParams } from 'react-router';
import FormLayout from 'components/Layouts/Form';
import {
  getCardClean, getCardRequest, selectCard, selectCardError, selectCardLoading,
} from 'store/cards';
import { REGULATION_NS } from '#shared/constants/common';
import { useTranslation } from 'react-i18next';

interface Params {
  cardId: string;
}

function CardPage() {
  const dispatch = useDispatch();
  const params = useParams() as unknown as Params;
  const card = useSelector(selectCard);
  const error = useSelector(selectCardError);
  const isLoading = useSelector(selectCardLoading);
  const { t } = useTranslation('pages');

  useEffect(() => {
    dispatch(getCardRequest(params.cardId));

    return () => {
      dispatch(getCardClean());
    };
  }, [dispatch, params.cardId]);
  return (
    <FormLayout
      title={card?.title ? t(`${REGULATION_NS}:${card.title}`) : ''}
      isLoading={isLoading}
      components={card?.components || []}
      error={error}
      backLinkTitle={t('cardPage.backLink')}
    />
  );
}

export default CardPage;

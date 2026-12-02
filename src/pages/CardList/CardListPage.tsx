import React, { useEffect, useCallback } from 'react';
import { makeStyles, useMediaQuery, useTheme } from '@material-ui/core';
import { useTranslation } from 'react-i18next';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router';
import StandardLayout from 'components/Layouts/Standard';
import { MenuEmptyListPlaceholder } from '#web-components/components/MenuPanel';
import { ROUTES } from 'constants/routes';
import { REGULATION_NS } from '#shared/constants/common';
import PublicTileCard from 'components/PublicTileCard';
import ShieldedLeafImage from 'assets/shielded-leaf.png';
import { API_URL } from 'constants/baseUrl';
import {
  getCardListRequest,
  selectCardList,
  selectCardListLoading,
} from 'store/cards';
import styles from './CardListPage.styles';

const useStyles = makeStyles(styles, { name: 'CardListPage' });

export default function CardListPage() {
  const classes = useStyles();
  const { t } = useTranslation('pages');
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const list = useSelector(selectCardList);
  const isLoading = useSelector(selectCardListLoading);
  const theme = useTheme();
  const isLowerThanTabletL = useMediaQuery(theme.breakpoints.down('tabletL'));

  useEffect(() => {
    dispatch(getCardListRequest());
  }, [dispatch]);

  const handleClick = useCallback((id: string) => {
    navigate(ROUTES.CARD.replace(':cardId', id));
  }, [navigate]);

  const localizedList = list.map((el) => ({
    ...el,
    name: t(`${REGULATION_NS}:${el.name}`),
    description: el.description ? t(`${REGULATION_NS}:${el.description}`) : '',
  }));

  return (
    <StandardLayout
      title={t('cardList.title')}
      isLoading={isLoading}
      description={t('cardList.description')}
    >
      <div className={classes.cardsContainer}>
        {!!list.length && (
          localizedList.map((card) => (
            <PublicTileCard
              imageSrc={card.icon ? `${API_URL}${card.icon}` : ShieldedLeafImage}
              className={classes.card}
              key={card.id}
              layout={isLowerThanTabletL ? 'vertical' : 'horizontal'}
              item={{
                id: card.id,
                title: card.name,
                description: card.description,
              }}
              onClick={() => handleClick(card.id)}
              classes={{ rootHorizontalMobile: classes.rootHorizontalMobile }}
            />
          ))
        )}
      </div>
      {
        (!isLoading && !list.length) && (
          <MenuEmptyListPlaceholder
            message={t('cardList.list.emptyPlaceholder.message')}
            description={t('cardList.list.emptyPlaceholder.description')}
          />
        )
      }
    </StandardLayout>
  );
}

import React, { useEffect } from 'react';
import {
  createBrowserRouter,
  createRoutesFromElements,
  Outlet,
  Route,
  RouterProvider,
  useMatch,
  useRouteError,
} from 'react-router';
import { useDispatch, useSelector } from 'react-redux';
import { ROUTES } from 'constants/routes';
import useAuthentication from 'hooks/useAuthentication';
import Home from 'pages/Home';
import NotFoundPage from 'pages/NotFound';
import TaskPage from 'pages/Task';
import ProcessInstanceList from 'pages/ProcessInstanceList';
import Forbidden from 'pages/Forbidden';
import StartForm from 'pages/StartForm';
import ProfilePage from 'pages/Profile';
import ProfileEditPage from 'pages/ProfileEdit';
import NotificationList from 'pages/NotificationList';
import { ROLES } from 'constants/roles';
import { selectCurrentUserIsDirector } from 'store/currentUser';
import { X_PATH } from 'constants/xPath';
import {
  onboardingProcessRequest,
  selectOnboardingProcessStatusChecked,
  onboardingProcessRequestSuccess,
} from 'store/onboarding';
import ProfileConfirmChannel from 'pages/ProfileConfirmChannel';
import CardList from 'pages/CardList';
import CardPage from 'pages/Card';
import FormPage from 'pages/Form';
import Notifications from 'components/Notifications';
import ServiceDescription from 'pages/ServiceDescription';
import ArticleDescription from 'pages/ArticleDescription';
import NewsListPage from 'pages/NewsList';
import ServiceCatalogPage from 'pages/ServiceCatalog';
import ServiceGroupPage from 'pages/ServiceGroup';
import GuidesListPage from 'pages/GuidesList';
import GuideDescriptionPage from 'pages/GuideDescription';
import MyDataPage from 'pages/MyData';
import TermsAndConditionsPage from 'pages/TermsAndConditions';
import PublicError from 'pages/PublicError';
import useRouteData from 'hooks/useRouteData';
import usePreviewNavigationBlocker from 'hooks/usePreviewNavigationBlocker';
import NavigationListener from '#shared/utils/NavigationListener';
import ContactUsPage from 'pages/ContactUs';
import SearchPage from 'pages/Search';
import AboutUsPage from 'pages/AboutUs';
import DelegationsSetAccessPage from 'pages/DelegationsSetAccessPage';
import DelegationsPage from 'pages/Delegations/DelegationsPage';
import AddEmployeePage from 'pages/AddEmployeePage/AddEmployeePage';
import DelegationsAppLogPage from 'pages/DelegationsAppLogPage';
import Loader from '#web-components/components/Loader2';
import PublicLayout from 'components/Layouts/Public';
import AiChatWidget from 'components/AiChat';
import PrivateRoute from './PrivateRoute';

const DelegationsPrivateRoute: React.FC = () => {
  const isCurrentUserDirector = useSelector(selectCurrentUserIsDirector);
  return <PrivateRoute roles={[ROLES.CITIZEN]} isForbidden={!isCurrentUserDirector} />;
};

const RootLayout: React.FC = () => {
  const dispatch = useDispatch();
  const { initialized, error, hasUnregisteredRealmRole } = useAuthentication();
  const isOnbordingStatusChecked = useSelector(selectOnboardingProcessStatusChecked);
  const isUnregistered = hasUnregisteredRealmRole;
  const onStartForm = useMatch(ROUTES.PROCESS_START_FORM);
  const onboardingIsNeeded = isUnregistered && !onStartForm;
  const showLoader = !initialized || (onboardingIsNeeded && !isOnbordingStatusChecked);
  const routeData = useRouteData();

  usePreviewNavigationBlocker();

  useEffect(() => {
    if (onboardingIsNeeded && !isOnbordingStatusChecked) {
      dispatch(onboardingProcessRequest());
    }
  }, [dispatch, onboardingIsNeeded, isOnbordingStatusChecked]);

  useEffect(() => {
    if (onStartForm) {
      dispatch(onboardingProcessRequestSuccess());
    }
  }, [dispatch, onStartForm]);

  if (showLoader) {
    return <Loader show data-xpath={X_PATH.loader} />;
  }

  if (error && routeData?.private) {
    return <PublicError />;
  }

  return (
    <>
      <Notifications />
      <Loader show={false} data-xpath={X_PATH.loader} />
      <NavigationListener />
      <Outlet />
      <AiChatWidget />
    </>
  );
};

const BubbleError = () => {
  const error = useRouteError();
  throw error;
};

const router = createBrowserRouter(createRoutesFromElements(
  <Route element={<RootLayout />} errorElement={<BubbleError />}>
    <Route element={<PublicLayout />}>
      <Route path={ROUTES.HOME} element={<Home />} />
      <Route path={ROUTES.SERVICE_DESCRIPTION} element={<ServiceDescription />} />
      <Route path={ROUTES.NEWS_LIST} element={<NewsListPage />} />
      <Route path={ROUTES.ARTICLE_DESCRIPTION} element={<ArticleDescription />} />
      <Route path={ROUTES.SERVICE_GROUP} element={<ServiceGroupPage />} />
      <Route path={ROUTES.SERVICE_CATALOG} element={<ServiceCatalogPage />} />
      <Route path={ROUTES.GUIDES_LIST} element={<GuidesListPage />} />
      <Route path={ROUTES.GUIDE_DESCRIPTION} element={<GuideDescriptionPage />} />
      <Route path={ROUTES.MY_DATA} element={<MyDataPage />} />
      <Route path={ROUTES.TERMS} element={<TermsAndConditionsPage />} />
      <Route path={ROUTES.CONTACT_US} element={<ContactUsPage />} />
      <Route path={ROUTES.SEARCH} element={<SearchPage />} />
      <Route path={ROUTES.ABOUT_US} element={<AboutUsPage />} />
    </Route>
    <Route handle={{ private: true }} element={<PrivateRoute roles={[ROLES.CITIZEN]} />}>
      <Route path={ROUTES.NOTIFICATION_LIST} element={<NotificationList />} />
      <Route path={ROUTES.PROCESS_START_FORM} element={<StartForm />} />
      <Route path={ROUTES.USER_TASK} element={<TaskPage />} />
      <Route path={ROUTES.PROCESS_INSTANCE_LIST} element={<ProcessInstanceList />} />
      <Route path={ROUTES.PROFILE} element={<ProfilePage />} />
      <Route path={ROUTES.PROFILE_EDIT} element={<ProfileEditPage />} />
      <Route path={ROUTES.PROFILE_CONFIRM_CHANNEL} element={<ProfileConfirmChannel />} />
      <Route path={ROUTES.CARD_LIST} element={<CardList />} />
      <Route path={ROUTES.CARD} element={<CardPage />} />
      <Route path={ROUTES.FORM} element={<FormPage />} />
      <Route path="*" element={<NotFoundPage />} />
    </Route>
    <Route handle={{ private: true }} element={<DelegationsPrivateRoute />}>
      <Route path={ROUTES.DELEGATIONS} element={<DelegationsPage />} />
      <Route path={ROUTES.DELEGATIONS_ADD_EMPLOYEE} element={<AddEmployeePage />} />
      <Route path={ROUTES.DELEGATIONS_SET_ACCESS} element={<DelegationsSetAccessPage />} />
      <Route path={ROUTES.DELEGATIONS_APPLICATION_LOG} element={<DelegationsAppLogPage />} />
    </Route>
    <Route element={<PrivateRoute roles={['*']} />}>
      <Route path={ROUTES.FORBIDDEN} element={<Forbidden />} />
    </Route>
  </Route>,

));

const Routes: React.FC = () => {
  return <RouterProvider router={router} />;
};

export default Routes;

/* eslint-disable no-underscore-dangle */
import React, {
  useCallback, useEffect, useMemo, useState, forwardRef, ForwardedRef, useRef,
} from 'react';
import { useTranslation } from 'react-i18next';
import { useDispatch, useSelector } from 'react-redux';
import { useParams, NavLink as RouterNavLink, useNavigate } from 'react-router';
import { Box, makeStyles } from '@material-ui/core';
import fp from 'lodash/fp';

import {
  completeTaskClean,
  getTaskClean,
  selectUserTaskError,
  selectUserTaskForm,
  selectSignUserTaskValidationErrors,
  signTaskClean,
  selectFormVariables,
  saveTaskRequest,
  selectSaveUserTaskDataSuccess,
} from 'store/userTask';
import { FormEvalContext, FormSubmission } from 'types/form';
import { ROUTES, TAB_ROUTES } from 'constants/routes';
import StandardLayout from 'components/Layouts/Standard';
import { X_PATH } from 'constants/xPath';
import { selectCurrentUserInfo } from 'store/currentUser';
import useQuery from 'hooks/useQuery';
import {
  getApplicationStepStatusClean,
  getApplicationStepStatusRequest,
  processNextApplicationStepRequest,
  submitApplicationStepRequest,
} from 'store/applications/slice';
import {
  selectIsSignInProgress,
  selectStepDataIsLoading,
  selectStepFormEvalContext,
  selectStepSignatureData,
  selectStepSubmissionData,
  selectSubmitApplicationStepIsLoading,
  selectSubmitApplicationStepIsLoaded,
  selectSubmitApplicationStepValidationErrors,
  selectApplicationStepStatusError,
  selectCurrentStep,
  selectStepIsLoaded,
} from 'store/applications';
import { fileUrlTransformer, fileApplicationIdTransformer } from 'utils/form';
import { ApplicationStepStatus, ApplicationStepType, PaymentStep } from 'api/serviceManagement';
import {
  paymentFailedNotificationErrorProps,
  taskSuspendedErrorProps,
  tryAgainNotificationErrorProps,
} from 'constants/errorProps';
import { notify } from 'reapop';
import CountdownTimer from '#web-components/components/CountdownTimer';
import Modal from '#web-components/components/Modal';
import FlashMessage from '#web-components/components/FlashMessage';
import {
  ButtonComponent,
  FORMIO_EVENT,
} from '#web-components/components/Form/types';
import {
  filterComponents,
  findComponents,
  prepareFileSubmission,
  isNavigationButton,
  isNotCustomButton,
  prepareNavigationPath,
} from '#web-components/utils';
import { Formio } from '#web-components/exports/formio';
import PaymentWidget from '#web-components/components/PaymentWidget';
import Typography from '#web-components/components/Typography';
import Form, {
  FormioModule,
} from '#web-components/components/Form';
import RouterPrompt from '#shared/utils/RouterPrompt';
import Grid from '#web-components/components/Grid';
import { ErrorInfo } from '#shared/types/common';
import { getEvalContext, getResourceBundlesFromNamespaces } from '#shared/utils/common';
import { FORM_RENDERER_NS, REGULATION_NS, SERVER_MESSAGES_NS } from '#shared/constants/common';
import { getLocalizedMessage } from '#shared/utils/formData';

import { FormInstance } from '#web-components/types/form';
import { NAVIGATION_CODE, NAVIGATION_PATH } from '#web-components/components/Form/constants';
import FlashMessageIcon from '#web-components/components/FlashMessageIcon2';
import AzSignatureWidget from '#web-components-regional/components/AzSignatureWidget';
import SignatureWidget from '#web-components-regional/components/SignatureWidget';
import AzPaymentWidget, { PaymentWidgetStep } from '#web-components-regional/components/PaymentWidget';
import styles from './TaskPage.styles';

const useStyles = makeStyles(styles, { name: 'TaskPage' });

const validationMessagesProps = {
  flashMessagesProps: {
    iconsComponent: FlashMessageIcon,
    xpathConfig: {
      messageBlock: X_PATH.validationMessage,
      titleBlock: X_PATH.validationMessageTitle,
    },
  },
};

const SIGN_WIDGET_XPATH_CONFIG = {
  changeKeyButton: X_PATH.changeKeyButton,
  signButton: X_PATH.signButton,
};

Formio.use(FormioModule);
Formio.setBaseUrl(ENVIRONMENT_VARIABLES?.apiUrl || window.location.origin);

interface Params {
  stepId: string;
  applicationId: string;
}

enum PaymentStatus {
  success = 'succeeded',
}

type PaymentTaskData = Record<string, unknown> & {
  __paymentIntent?: {
    clientSecret: string,
    amount: number,
    currency: string,
    id: string,
    publishableKey: string,
  }
};

const TIME_LIMITED_PAYMENT_STEPS = [
  PaymentWidgetStep.Step2,
  PaymentWidgetStep.Step3,
  PaymentWidgetStep.Polling,
];
const PROMPT_PAYMENT_STEPS = [
  PaymentWidgetStep.Step1,
  PaymentWidgetStep.Step2,
  PaymentWidgetStep.Step3,
];

const SuperMemoizedForm = React.memo(Form);

function TaskPage(_props: unknown, forwardedRef: ForwardedRef<Formio>) {
  const classes = useStyles();
  const formRef = useRef<FormInstance>();
  const { t, i18n } = useTranslation('pages');
  const dispatch = useDispatch();
  const params = useParams() as unknown as Params;
  const form = useSelector(selectUserTaskForm);

  const signDetails = useSelector(selectStepSignatureData);
  const stepEvalContext = useSelector(selectStepFormEvalContext);
  const isSigningInProgress = useSelector(selectIsSignInProgress);
  const step = useSelector(selectCurrentStep);

  const isSuspended = step?.status === ApplicationStepStatus.suspended;
  const suspendedError = isSuspended ? taskSuspendedErrorProps() : undefined;

  const isSignNeeded = !!signDetails;
  const isFormSignStep = step?.type === ApplicationStepType.formSignature;
  // For now we don't have payment tasks implementation in steps DTO
  const taskSubmissionData = useSelector(selectStepSubmissionData);
  const isPaymentTask = !!(taskSubmissionData?.data as PaymentTaskData)?.__paymentIntent;
  const query = useQuery();
  const isPaymentStep = step?.type === ApplicationStepType.payment;
  const paymentStepDetails = isPaymentStep ? (step as PaymentStep).details : undefined;
  const paymentServiceUrl = ENVIRONMENT_VARIABLES?.apiUrl || window.location.origin;
  const navigate = useNavigate();
  const paymentStatus = query.get('redirect_status');
  const paymentResult = useMemo(() => Object.fromEntries(query), [query]);

  const preparedComponents = useMemo(() => {
    if (isSignNeeded || isFormSignStep || isPaymentTask || isPaymentStep) {
      return filterComponents<ButtonComponent>(
        form?.components || [],
        (component) => !(component?.type === 'button' && isNotCustomButton(component.action)),
      );
    }
    return form?.components || [];
  }, [isSignNeeded, isFormSignStep, isPaymentTask, isPaymentStep, form?.components]);

  const paymentIntentData = (taskSubmissionData?.data as PaymentTaskData)?.__paymentIntent;
  const formVariables = useSelector(selectFormVariables);

  const preparedTaskData = useMemo(() => {
    const { data } = prepareFileSubmission(preparedComponents, { data: formVariables });
    return data;
  }, [formVariables, preparedComponents]);

  const isStepDataLoading = useSelector(selectStepDataIsLoading);
  const isSubmitting = useSelector(selectSubmitApplicationStepIsLoading);
  const isStepLoading = isStepDataLoading || isSubmitting;
  const isStepLoaded = useSelector(selectStepIsLoaded);
  const isSaveDraftSuccess = useSelector(selectSaveUserTaskDataSuccess);
  const isStepCompleted = useSelector(selectSubmitApplicationStepIsLoaded);
  const userInfo = useSelector(selectCurrentUserInfo);
  const error = useSelector(selectUserTaskError);
  const stepError = useSelector(selectApplicationStepStatusError);
  const validationErrors = useSelector(selectSubmitApplicationStepValidationErrors);
  const signValidationErrors = useSelector(selectSignUserTaskValidationErrors);
  const [paymentErrors, setPaymentErrors] = useState<ErrorInfo[]>([]);
  const [paymentWidgetLoading, setPaymentWidgetLoading] = useState(false);
  const [signWidgetLoading, setSignWidgetLoading] = useState(false);
  const [isFormDirty, setIsFormDirty] = useState(false);
  const [isSessionExpired, setIsSessionExpired] = useState(false);
  const [paymentWidgetStep, setPaymentWidgetStep] = useState<PaymentWidgetStep>(PaymentWidgetStep.Loading);
  const isPaymentTimeLimited = isPaymentStep && TIME_LIMITED_PAYMENT_STEPS.includes(paymentWidgetStep);
  const isPaymentLeaveGuarded = isPaymentStep && PROMPT_PAYMENT_STEPS.includes(paymentWidgetStep);

  const componentsTransformer = useMemo(() => {
    return fp.compose(
      fileUrlTransformer(params.applicationId, params.stepId),
      fileApplicationIdTransformer(params.applicationId),
    );
  }, [params.applicationId, params.stepId]);

  const formEvalContext = useMemo(() => getEvalContext<FormEvalContext>(
    ENVIRONMENT_VARIABLES.language,
    ENVIRONMENT_VARIABLES.supportedLanguages,
    {
      formVariables: stepEvalContext,
      currentUser: userInfo,
    },
  ), [userInfo, stepEvalContext]);

  const completeTask = useCallback((formData: FormSubmission) => {
    dispatch(submitApplicationStepRequest({
      applicationId: params.applicationId,
      stepId: params.stepId,
      data: formData.data,
    }));
  }, [dispatch, params.applicationId, params.stepId]);

  const handleSubmit = useCallback((submission: FormSubmission) => {
    completeTask(submission);
  }, [completeTask]);

  const handleSignText = useCallback((signature: string) => {
    dispatch(submitApplicationStepRequest({
      applicationId: params.applicationId,
      stepId: params.stepId,
      data: preparedTaskData,
      signature,
    }));
  }, [dispatch, params.applicationId, params.stepId, preparedTaskData]);

  const handleSignNavigation = useCallback((actionCode: string) => {
    completeTask({
      data: {
        ...preparedTaskData,
        [NAVIGATION_CODE]: actionCode,
      },
    });
  }, [completeTask, preparedTaskData]);

  useEffect(() => {
    dispatch(getApplicationStepStatusRequest({
      applicationId: params.applicationId,
      stepId: params.stepId,
    }));
  }, [dispatch, params.applicationId, params.stepId]);

  useEffect(() => {
    return function cleanup() {
      dispatch(completeTaskClean());
      dispatch(getTaskClean());
      dispatch(signTaskClean());
      dispatch(getApplicationStepStatusClean());
    };
  }, [dispatch]);

  useEffect(() => {
    if (validationErrors.length > 0 || signValidationErrors.length > 0) {
      window.scrollTo({ top: 0, left: 0, behavior: 'smooth' });
    }
  }, [validationErrors, signValidationErrors]);

  const handleClickSave = useCallback((data: Record<string, unknown>) => {
    if (formRef.current) {
      const formioInstance = formRef.current;
      const isValid = formioInstance.checkValidity(formioInstance.data, true);
      if (isValid) {
        dispatch(saveTaskRequest({
          taskId: params.stepId,
          data,
        }));
      }
    }
  }, [dispatch, params.stepId]);

  const handleCustomEvent = useCallback((data: { type: string, data: FormSubmission; }) => {
    const { type, data: formData } = data as {
      type: string,
      data: FormSubmission<{
        [NAVIGATION_CODE]: string,
        componentKey: string,
        pathname: string
      }>
    };
    if (type === FORMIO_EVENT.NAVIGATION) {
      if (formData.data[NAVIGATION_PATH]) {
        navigate(prepareNavigationPath(formData, formData.data[NAVIGATION_PATH]));
      } else {
        completeTask(formData);
      }
    }
    if (type === FORMIO_EVENT.SAVE) {
      handleClickSave(formData.storageData || {});
    }
  }, [completeTask, handleClickSave, navigate]);

  const handleDirtyChange = useCallback((status?: boolean) => {
    setIsFormDirty(!!status);
  }, []);

  const handleSessionExpire = useCallback(() => {
    setIsSessionExpired(true);
  }, []);
  const handleSessionExpiredStartAgain = useCallback(() => {
    navigate(0);
  }, [navigate]);
  const handleSessionExpiredBackToServices = useCallback(() => {
    navigate(ROUTES.PROCESS_INSTANCE_LIST, { state: { forceLeave: true } });
  }, [navigate]);
  const handlePaymentCancel = useCallback(() => {
    navigate(ROUTES.PROCESS_INSTANCE_LIST);
  }, [navigate]);

  const handlePaymentError = useCallback((message: string) => {
    setPaymentErrors([{ message }]);
  }, []);
  const handleConfirmPaymentStart = useCallback(() => {
    setPaymentErrors([]);
  }, []);
  const handleFormReady = useCallback((instance: FormInstance) => {
    formRef.current = instance;
  }, []);

  const handleNextApplicationStep = useCallback(() => {
    dispatch(processNextApplicationStepRequest({
      applicationId: params.applicationId,
    }));
  }, [dispatch, params.applicationId]);

  const handlePaymentWidgetError = useCallback(() => {
    const { message, componentProps: { title } } = tryAgainNotificationErrorProps();
    dispatch(notify({ title: t(title), message: t(message), status: 'error' }));
  }, [dispatch, t]);

  const handlePaymentFailed = useCallback(() => {
    const { message, componentProps: { title } } = paymentFailedNotificationErrorProps();
    dispatch(notify({ title: t(title), message: t(message), status: 'error' }));
    navigate(TAB_ROUTES.PROCESS_INSTANCE_LIST_ENDED);
  }, [dispatch, navigate, t]);

  useEffect(() => {
    if (
      paymentStatus === PaymentStatus.success
      && isStepLoaded
      && !isStepLoading
      && !error
      && !validationErrors.length
      && !isStepCompleted
    ) {
      completeTask({
        data: preparedTaskData,
      });
    }
  }, [
    completeTask,
    error,
    isStepLoaded,
    isStepLoading,
    paymentResult,
    paymentStatus,
    preparedTaskData,
    validationErrors.length,
    isStepCompleted,
  ]);
  useEffect(() => {
    if (paymentStatus && paymentStatus !== PaymentStatus.success) {
      setPaymentErrors([{ message: paymentStatus }]);
    }
  }, [paymentStatus]);
  useEffect(() => {
    // after saving draft we need to reset the form state
    if (isSaveDraftSuccess) {
      if (formRef.current) {
        formRef.current.setPristine(true);
        setIsFormDirty(false);
      }
    }
  }, [isSaveDraftSuccess]);
  const formI18n = useMemo(() => ({
    bundle: getResourceBundlesFromNamespaces(
      i18n,
      [FORM_RENDERER_NS, REGULATION_NS],
      ENVIRONMENT_VARIABLES.supportedLanguages,
    ),
    t: i18n.getFixedT(i18n.language, [FORM_RENDERER_NS, SERVER_MESSAGES_NS, REGULATION_NS]),
    language: i18n.language,
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }), [i18n, i18n.language]);

  const prepareFormValidationErrors = useMemo(() => {
    return validationErrors.concat(signValidationErrors, paymentErrors).map(
      (validationError) => {
        if (validationError.details) {
          return { ...validationError, message: getLocalizedMessage(validationError.details, i18n, form) };
        }
        return validationError;
      },
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [form, i18n.language, signValidationErrors, validationErrors]);

  const pageTitle = useMemo(() => {
    if (isSignNeeded || isFormSignStep) {
      return t('task.signTitle');
    }
    if (isPaymentStep) {
      return t('task.paymentTitle');
    }
    return form?.title ? t(`${REGULATION_NS}:${form.title}`) : t('task.title');
  }, [form?.title, isSignNeeded, isFormSignStep, isPaymentStep, t]);

  return (
    <StandardLayout
      title={pageTitle}
      titleVariant="h2"
      description={isPaymentTimeLimited ? t('task.paymentDescription') : undefined}
      isLoading={isStepLoading || paymentWidgetLoading || signWidgetLoading}
      backLink={{
        path: ROUTES.PROCESS_INSTANCE_LIST,
        title: t('task.backLinkCaption'),
        RouterNavLink,
      }}
      error={error || stepError || suspendedError}
    >
      {isPaymentTimeLimited && (
        <Box className={classes.timerAnchor}>
          <CountdownTimer className={classes.timer} onExpire={handleSessionExpire} />
        </Box>
      )}
      <Modal
        isOpen={isSessionExpired}
        onOpenChange={() => {}}
        disableBackdropClick
        disableEscapeKeyDown
        title={t('task.sessionExpiredTitle')}
        submitText={t('task.sessionExpiredStartAgain')}
        cancelText={t('task.sessionExpiredBackToServices')}
        onSubmit={handleSessionExpiredStartAgain}
        onClose={handleSessionExpiredBackToServices}
      >
        {t('task.sessionExpiredText')}
      </Modal>
      <RouterPrompt
        enabled={isFormDirty || !!isSigningInProgress || isPaymentLeaveGuarded}
        baseName=""
        okText={t('components:routerPrompt.okText')}
        cancelText={t('components:routerPrompt.cancelText')}
        text={t('components:routerPrompt.text')}
        title={t('components:routerPrompt.title')}
      />
      <Grid container>
        <Grid item xs={12} tabletL={8}>
          {
            !isSignNeeded && !isFormSignStep && !isPaymentStep && (
              <Box mb={4}>
                <FlashMessage
                  status="info"
                  message={t('domains:form.messages.mandatoryFields')}
                  iconsComponent={FlashMessageIcon}
                />
              </Box>
            )
          }
        </Grid>
      </Grid>
      <Grid container>
        <Grid item xs={12}>
          <SuperMemoizedForm
            formRef={forwardedRef}
            components={preparedComponents}
            onSubmit={handleSubmit}
            onCustomEvent={handleCustomEvent}
            submissionData={taskSubmissionData}
            validationErrors={prepareFormValidationErrors}
            readOnly={isSignNeeded || isFormSignStep}
            language={i18n.language}
            i18n={formI18n}
            validationMessagesProps={validationMessagesProps}
            evalContext={formEvalContext}
            onDirtyChange={handleDirtyChange}
            blackList={ENVIRONMENT_VARIABLES.emailBlacklist || []}
            fileMaxSize={ENVIRONMENT_VARIABLES.digitalDocumentsMaxFileSize}
            fileMaxTotalSize={ENVIRONMENT_VARIABLES.digitalDocumentsMaxTotalFileSize}
            onFormReady={handleFormReady}
            componentsTransformer={componentsTransformer}
          />
        </Grid>
      </Grid>
      <Grid container>
        <Grid item xs={12} tabletL={8}>
          {isSignNeeded && (
            <AzSignatureWidget
              isSigningInProgress={isSigningInProgress}
              signDetails={signDetails}
              i18n={i18n}
            />
          )}
          {isFormSignStep && (
            <SignatureWidget
              digitalSignatureInfo={(
                <>
                  <Typography gutterBottom variant="textSmallCompact">
                    {t('components:signWidget.digitalSignatureInfoLine1')}
                  </Typography>
                  <Typography variant="textSmallCompact">
                    {t('components:signWidget.digitalSignatureInfoLine2')}
                  </Typography>
                </>
              )}
              signWidgetUri={ENVIRONMENT_VARIABLES.signWidgetUrl || ''}
              signWidgetHeight={ENVIRONMENT_VARIABLES.signWidgetHeight}
              changeKeyButtonCaption={t('components:signWidget.changeKeyButton')}
              signButtonCaption={t('components:signWidget.signButton')}
              signDataTitle={t('components:signWidget.signDataTitle')}
              readKeyTitle={t('components:signWidget.readKeyTitle')}
              organizationCaption={t('components:signWidget.organization')}
              rnokppCaption={t('components:signWidget.rnokpp')}
              edrpouCaption={t('components:signWidget.edrpou')}
              xpathConfig={SIGN_WIDGET_XPATH_CONFIG}
              dataToSign={preparedTaskData}
              onSignText={handleSignText}
              onLoadingChange={setSignWidgetLoading}
              navigationButton={findComponents(
                form?.components || [],
                (component) => isNavigationButton(component.action),
              )}
              onNavigation={handleSignNavigation}
              errorButtonCaption={t('components:signWidget.errorButtonText')}
              qrCode={{
                title: t('components:signWidget.qrCode.title'),
                description: t('components:signWidget.qrCode.description'),
                timerText: t('components:signWidget.qrCode.timerText'),
                errorMessage: t('components:signWidget.qrCode.errorMessage'),
              }}
              infoMessage={(
                <Box mb={6} mt={8}>
                  <FlashMessage
                    status="info"
                    message={t('components:signWidget.sideBarContent')}
                  />
                </Box>
              )}
              i18n={{
                t: i18n.getFixedT(i18n.language, REGULATION_NS),
              }}
              mobile={{
                title: t('components:signWidget.mobile.title'),
                description: t('components:signWidget.mobile.description'),
                buttonText: t('components:signWidget.mobile.buttonText'),
                titleModal: t('components:signWidget.mobile.titleModal'),
              }}
            />
          )}
          {isPaymentTask
          && !isStepLoading
          && paymentStatus !== PaymentStatus.success && paymentIntentData?.clientSecret && (
            <PaymentWidget
              clientSecret={paymentIntentData.clientSecret}
              stripePublishableKey={paymentIntentData.publishableKey}
              onLoadingChange={setPaymentWidgetLoading}
              onError={handlePaymentError}
              buttonCaption={t('components:paymentWidget.pay')}
              onConfirm={handleConfirmPaymentStart}
            />
          )}
        </Grid>
        <Grid item xs={12}>
          {(isPaymentStep && paymentStepDetails) && (
            <AzPaymentWidget
              paymentServiceUrl={paymentServiceUrl ?? ''}
              paymentId={paymentStepDetails.paymentId}
              additionalInputSchema={paymentStepDetails.additionalInputSchema}
              provider={paymentStepDetails.provider}
              onSuccess={handleNextApplicationStep}
              onError={handlePaymentWidgetError}
              onCancel={handlePaymentCancel}
              onPaymentFailed={handlePaymentFailed}
              onStepChange={setPaymentWidgetStep}
              i18n={i18n}
              evalContext={formEvalContext}
            />
          )}
        </Grid>
      </Grid>
    </StandardLayout>
  );
}

export default forwardRef(TaskPage);
